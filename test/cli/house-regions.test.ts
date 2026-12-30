// The list of the sources of houses by region (spec 209): which region a municipality lies in — from its record, its
// point only where that says nothing, no country named in code —, the list of a region kept in the research (what was
// opened, what is not there, what the person wrote or left out), its task made once before the region's municipalities
// and houses, and its use in the briefs. Synthetic data only (made-up names), with diacritics, decomposed input and
// names in other scripts.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { recordAgentWeb } from "../../src/core/metrics.ts";
import { Tree } from "../../src/core/tree.ts";
import { assetPath } from "../../src/core/assets.ts";
import { houseSourceData, regionsOf, sourceChecklist, sourcesFor } from "../../src/core/housesources.ts";
import { countryOf, placeRegions, regionSlug, sourceUnits } from "../../src/core/sourceregion.ts";
import { raiseHouseTasks } from "../../src/core/houseauto.ts";
import { rankTasks } from "../../src/core/queue.ts";
import { create, update } from "../../src/core/records.ts";
import { inPart, kindsLacking, regionLists, regionRows, regionStates, shippedSources, type RegionList } from "../../src/core/regionsources.ts";
import { termsFor } from "../../src/core/terms.ts";
import { REGION_SOURCE_KINDS, type House, type Place, type Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const open = (w: World) => Tree.open(w.cwd, w.env);

const recs: Record<string, unknown> = {
  R0001: { id: "R0001", type: "repository", name: "Státní oblastní archiv v Praze" },
  R0002: { id: "R0002", type: "repository", name: "Moravský zemský archiv v Brně" },
  R0003: { id: "R0003", type: "repository", name: "Archiwum", country: "PL" },
  L0009: { id: "L0009", type: "place", names: [{ name: "Polsko" }] },
  L0008: { id: "L0008", type: "place", names: [{ name: "województwo małopolskie" }], parent: "L0009" },
};
const tree = { get: (id: string) => recs[id] } as unknown as Tree;
type J = [string, string, object?];
const place = (j: J[] = [], at?: [number, number], o: object = {}, name = "Lhota") =>
  ({ id: "L0001", type: "place", names: [{ name }], jurisdictions: j.map(([kind, n, more]) => ({ kind, name: n, ...more })), ...(at ? { coords: { lat: at[0], lon: at[1] } } : {}), ...o }) as unknown as Place;
const said = (p: Place, known: Parameters<typeof placeRegions>[2] = []) => {
  const r = placeRegions(tree, p, known);
  return `${r.regions.map((x) => x.key).join()} ${r.sure ? "sure" : "unsure"} ${r.by}`;
};

test("a municipality's region (K1.4): what its record says; its point decides only where that says nothing", () => {
  for (const [p, want] of [
    [place([["district", "Vyškov"]], [49.3, 16.6]), "cz-moravia sure data"],
    [place([["district", "Praha-východ".normalize("NFD")]]), "cz-bohemia sure data"],
    // the point lies in the box of Czechia: its record goes before it
    [place([["district", "powiat kłodzki"]], [50.4, 16.6]), "pl-klodzko sure data"],
    [place([["district", "powiat kłodzki".normalize("NFD")], ["state", "Dolnośląskie"]], [50.4, 16.6]), "pl-klodzko sure data"],
    [place([["state", "Śląskie"], ["state", "Polska"]], [50.09, 18.2]), "pl-upper-silesia sure data"],
    [place([["district", "Bílsko"], ["state", "Polsko"]]), "pl-upper-silesia sure data"],
    [place([["state", "Freistaat Sachsen"], ["state", "Německo"]], [50.7, 13.3]), "de-saxony sure data"],
    [place([["district", "Cham"]], [49.2, 12.7]), "by sure data"],
    [place([["state", "Österreich"]], [48.7, 16.5]), "at sure data"],
    // the state of its time is no country of today
    [place([["state", "Rakousko", { to: "1918" }], ["district", "Kolín"]]), "cz-bohemia sure data"],
    // a longer name that holds another's
    [place([["state", "Sachsen-Anhalt"], ["state", "Deutschland"]]), "de-sachsen-anhalt sure data"],
    [place([["state", "Baden-Württemberg"], ["state", "Německo"]]), "de-baden-wurttemberg sure data"],
    // the archive of its registers
    [place([["parish", "Lhota", { repository: "R0001" }]]), "cz-bohemia sure data"],
    [place([["parish", "Lhota", { repository: "R0002" }]]), "cz-bohemia,cz-moravia unsure data"],
    [place([["parish", "Lhota", { repository: "R0003" }]]), "pl sure data"],
    // the border: its record says both
    [place([["district", "Svitavy"]], [49.75, 16.4]), "cz-bohemia,cz-moravia sure data"],
    // a town two countries share, no country said
    [place([["district", "Těšín"]]), "cz-silesia,pl-upper-silesia unsure data"],
    // its country alone: its point tells its regions apart where it can
    [place([["state", "Česko"]], [50.0, 14.0]), "cz-bohemia sure position"],
    [place([["state", "Česko"]], [49.61, 15.12]), "cz-bohemia,cz-moravia unsure data"],
    [place([["state", "Česko"]]), "cz-bohemia,cz-moravia,cz-silesia unsure data"],
    // nothing but its point
    [place([], [50.0, 14.0]), "cz-bohemia sure position"],
    [place([], [50.4, 16.6]), "cz-bohemia,pl-klodzko,pl-lower-silesia unsure position"],
    [place(), " unsure none"],
  ] as const)
    assert.equal(said(p), want, JSON.stringify(p));
});

test("a region of any country without a change of code (K1.6): by the names of its record, in any language and script; one region under two names stays one", () => {
  for (const [p, want] of [
    [place([["state", "Małopolskie"], ["state", "Polska"]]), "pl-malopolskie sure data"],
    [place([["state", "województwo małopolskie".normalize("NFD")], ["state", "Poland"]]), "pl-malopolskie sure data"],
    [place([], undefined, { parent: "L0008" }), "pl-malopolskie sure data"],
    [place([["state", "Podkarpackie"], ["state", "Polska"]]), "pl-podkarpackie sure data"],
    [place([["state", "Львівська область"], ["state", "Україна"]]), "ua-львівська sure data"],
    [place([["state", "長野県"], ["state", "日本"]]), "jp-長野県 sure data"],
    [place([["state", "Pennsylvania"], ["state", "USA"]]), "us-pennsylvania sure data"],
    [place([["state", "España"]]), "es sure data"],
  ] as const)
    assert.equal(said(p), want, JSON.stringify(p));
  // a region that has its list already, named by the record in another language
  const known = [{ key: "pl-podkarpackie", name: "Podkarpackie", country: "PL", names: ["Podkarpatsko"] }];
  assert.equal(said(place([["state", "Podkarpatsko"], ["state", "Polsko"]]), known), "pl-podkarpackie sure data");
  assert.equal(countryOf("Rakousko"), "AT");
  assert.equal(countryOf("Česká republika".normalize("NFD")), "CZ");
  assert.equal(regionSlug("Kraj Vysočina"), "vysocina");
  // no country, no region named in code
  const code = ["sourceregion", "placelands", "regionsources", "housesources"].map((f) => fs.readFileSync(path.join(import.meta.dirname, "..", "..", "src", "core", `${f}.ts`), "utf8").replace(/^\s*(?:\/\/|\*|\/\*).*$/gmu, "")).join("\n");
  for (const word of ["Czech", "Bohemia", "Morav", "Poland", "Austria", "Bavaria", '"CZ"', '"cz', '"AT"', '"DE"', '"PL"']) assert.ok(!code.includes(word), word);
});

test("no Czech source for Kladsko, Polish Silesia or Saxony (K1.4): the general list or its own, though the point lies in the box of Czechia; not sure — each, and the brief says so", () => {
  for (const p of [place([["district", "powiat kłodzki"]], [50.4, 16.6]), place([["district", "Ratibor"]], [50.09, 18.2])]) {
    assert.deepEqual(regionsOf(p, undefined, tree), []);
    for (const part of ["town", "house", "special", "look"] as const) assert.deepEqual(sourcesFor(p, part, undefined, tree).map((g) => g.region ?? "general"), ["general"], part);
  }
  const saxony = place([["state", "Sasko"]], [50.7, 13.3]);
  assert.deepEqual(regionsOf(saxony, undefined, tree).map((r) => r.id), ["de-saxony"]);
  assert.deepEqual((["town", "house", "special", "look"] as const).map((part) => sourcesFor(saxony, part, undefined, tree).map((g) => g.region ?? "general").join()), ["Saxony", "Saxony", "general", "general"]);
  const brief = (p: Place) => sourceChecklist({ get: (id: string) => (id === "L0001" ? p : recs[id]) } as unknown as Tree, "L0001", "town").join("\n");
  const unsure = brief(place([], [50.4, 16.6]));
  assert.match(unsure, /its region is not sure \(Bohemia or Kladsko or Lower Silesia\)/u);
  assert.match(unsure, /strom place verify L0001 --ok --jurisdiction/u);
  assert.match(brief(place([["district", "Svitavy"]])), /lies on the border of Bohemia and Moravia: the sources of both are listed/u);
  assert.match(brief(place()), /its region is not known/u);
  assert.doesNotMatch(brief(place([["district", "Vyškov"]])), /not sure|not known|border of/u);
});

test("the data of the regions hold together: each has a country and a box, its lands inside it, a kind strom knows for every source told as one", () => {
  const data = houseSourceData();
  const keys = sourceUnits().map((u) => u.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const r of data.regions) {
    assert.match(r.country ?? "", /^[A-Z]{2}$/u, r.id);
    for (const part of ["town", "house", "special", "look"] as const) for (const x of r[part] ?? []) if (x.kind) assert.ok(REGION_SOURCE_KINDS.includes(x.kind), `${r.id} ${x.id}`);
    for (const l of r.lands ?? []) {
      assert.ok(l.bbox && l.bbox[0] < l.bbox[2] && l.bbox[1] < l.bbox[3], `${r.id} ${l.id}`);
      for (const lang of ["cs", "de", "pl"]) assert.ok(l.label?.[lang], `${l.id} ${lang}`);
    }
  }
  for (const key of ["cz-bohemia", "cz-moravia", "cz-silesia", "at", "by", "de-saxony", "pl-malopolskie"]) assert.ok(shippedSources(key).length, key);
  for (const key of ["pl-klodzko", "pl-lower-silesia", "pl-upper-silesia"]) assert.deepEqual(shippedSources(key), [], key);
});

test("Lesser Poland and Saxony (K7.1): shipped sources of the region, by its name in any language, a district or a town of it; what strom ships is a guide — the task of the region goes on, its addresses only where a program may go", () => {
  for (const [p, want] of [
    [place([["state", "Malé Polsko"]]), "pl-malopolskie sure data"],
    [place([["state", "Województwo małopolskie".normalize("NFD")]]), "pl-malopolskie sure data"],
    [place([["state", "Woiwodschaft Kleinpolen"], ["state", "Polen"]]), "pl-malopolskie sure data"],
    [place([["district", "powiat nowosądecki"]]), "pl-malopolskie sure data"],
    [place([["district", "Nowy Targ"], ["state", "Polsko"]]), "pl-malopolskie sure data"],
    // what lies beside it stays where it was
    [place([["district", "powiat żywiecki"], ["state", "Polska"]]), "pl-upper-silesia sure data"],
    [place([["state", "Śląskie"], ["state", "Polska"]], [50.0, 19.15]), "pl-upper-silesia sure data"],
    [place([["state", "Slovensko"]], [49.3, 20.3]), "sk sure data"],
    // its point alone never makes it sure
    [place([], [49.6, 20.6]), "pl-malopolskie unsure position"],
  ] as const)
    assert.equal(said(p), want, JSON.stringify(p));
  for (const key of ["pl-malopolskie", "de-saxony"]) {
    const items = shippedSources(key);
    assert.deepEqual(REGION_SOURCE_KINDS.filter((k) => !items.some((x) => x.item.kind === k)), key === "de-saxony" ? [] : ["land-registers"], `${key}: what it lacks the task looks for`);
    for (const { item, parts } of items) {
      assert.ok(item.what.length <= 420, `${key} ${item.id}: short`);
      for (const part of parts) if (item.kind) assert.ok(inPart(item.kind, part), `${key} ${item.id} in ${part}`);
      const host = /(?:^|\s)((?:[\p{L}\p{N}-]+\.)+[\p{L}]{2,})(?:\/|,|\s|$)/u.exec(item.where ?? "")?.[1];
      if (host && termsFor({}, host)?.browserOnly) assert.ok(item.by === "hand" || item.print, `${key} ${item.id}: by hand as it was made, or by its site (${host})`);
    }
    for (const part of ["town", "house"] as const) assert.ok(items.some((x) => x.parts.includes(part) && x.item.by === "agent"), `${key} ${part}`);
  }
  // at a site its own terms decide (test/cli/source-route.test.ts); a place with none is a person's
  for (const [id, by] of [["slownik", "agent"], ["wig", "agent"], ["address", "agent"], ["josephine", "hand"], ["registers", "hand"]] as const) assert.equal(shippedSources("pl-malopolskie").find((x) => x.item.id === id)?.item.by, by, id);
});

/** A research with houses in Moravia (L0001, L0002), Bohemia (L0003) and Subcarpathia (L0004), the last known by its state alone. */
const FOUR: readonly (readonly [string, ...string[]])[] = [
  ["Lhota", "district:Vyškov"],
  ["Dolní Lhota", "district:okres Hodonín"],
  ["Horní Lhota", "district:Kolín"],
  ["Mała Lhota", "state:Podkarpackie", "state:Polsko"],
];
async function regions(w: World, towns = FOUR) {
  await w.withTree("Lhotákovi");
  let n = 0;
  for (const [name, ...j] of towns) {
    const id = (await w.ok(["place", "add", name, "--kind", "village", "--json"])).json.place.id as string;
    await w.ok(["place", "identify", id, "--lat", String(40 + n++ / 10), "--lon", "-3.7", ...j.flatMap((x) => ["--jurisdiction", x.normalize("NFD")]), "--why", "podle matriky"], AGENT);
  }
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const p1 = await person("Kapradin /Lhoták/");
  const p2 = await person("Mlhoslav /Lhoták/");
  const p3 = await person("Ozubec /Lhoták/");
  await w.ok(["family", "add", "--partner", p2, "--child", p1]);
  await w.ok(["family", "add", "--partner", p3, "--child", p2]);
  await w.ok(["config", "set", "main.person", p1, "--for-tree"]);
  const fact = (who: string, date: string, at: string, house: string) => w.ok(["event", "add", who, "RESI", "--date", date, "--place", at, "--house", house]);
  for (const [at, house] of towns.map((t, i) => [t[0], ["9", "3", "5", "7"][i]!] as const)) {
    await fact(p2, "1870", at, house);
    await fact(p3, "1840", at, house);
  }
}

test("a region's list in the research (K1.3, K2.1–K2.3): what an agent did not open is not written as working, the person's word stays, the shipped file as it was", opts, async () => {
  const w = new World();
  const shipped = fs.readFileSync(assetPath("housesources.json"), "utf8");
  try {
    await regions(w);
    await w.ok(["house", "add", "L0001", "9"], USER);
    const add = (args: string[], how: object = AGENT) => w.run(["house", "sources", "add", "--region", "cz-moravia", ...args], how);
    // not opened: refused, with what to do; by hand it goes in without a day
    const no = await add(["--kind", "numbering", "--what", "číslování domů", "--url", "https://example.org/cisla"]);
    assert.equal(no.code, 2);
    assert.match(no.err, /example\.org was not opened in this session/u);
    assert.equal(regionLists(open(w)).length, 0);
    const hand = await add(["--kind", "numbering", "--what", "Číslování domů na Moravě", "--by", "hand", "--url", "https://example.org/cisla", "--years", "1771–1920"]);
    assert.equal(hand.code, 0, hand.err);
    const list = () => regionLists(open(w)).find((l) => l.key === "cz-moravia") as RegionList;
    assert.equal(list().name, "Morava");
    assert.deepEqual([list().sources[0]!.by, list().sources[0]!.opened, list().sources[0]!.years], ["hand", undefined, "1771–1920"]);
    assert.match(list().house, /^A/u);
    assert.equal(open(w).get<House>(list().house)!.town, true);
    // said again: the same line, no second one
    await add(["--kind", "numbering", "--what", "Číslování domů na Moravě podle krajů", "--by", "hand", "--url", "https://www.example.org/cisla/"]);
    assert.equal(list().sources.length, 1);
    assert.match(list().sources[0]!.what!, /podle krajů/u);

    // the person's: a source written, one left out — an agent changes neither
    assert.equal((await add(["--kind", "pictures", "--what", "Sbírka pohlednic", "--url", "https://example.org/pohledy"], USER)).code, 0);
    assert.equal(list().sources.find((s) => s.kind === "pictures")!.origin, "user");
    const over = await add(["--kind", "pictures", "--what", "Jiná sbírka", "--by", "hand", "--url", "https://example.org/pohledy"]);
    assert.equal(over.code, 2);
    assert.match(over.err, /the person's word/u);
    const mark = (id: string, args: string[], how: object = AGENT) => w.run(["house", "sources", "mark", id, "--region", "cz-moravia", ...args], how);
    assert.equal((await mark("wolny", ["--off", "nic v něm není"], USER)).code, 0);
    for (const args of [["--off", "x"], ["--on"], ["--gone", "x"], ["--ok"]]) assert.equal((await mark("wolny", args)).code, 2, args[0]);
    assert.equal((await add(["--of", "wolny", "--what", "Wolný znovu", "--by", "hand"])).code, 2);
    assert.ok(list().sources.find((s) => s.of === "wolny")!.off);
    // what of the shipped answers no more: in this list alone
    assert.equal((await mark("vlastiveda", ["--gone", "stránka neodpovídá"], USER)).code, 0);
    const town = sourcesFor(open(w).get<Place>("L0001"), "town", undefined, open(w));
    const ids = town.flatMap((g) => g.items.map((x) => x.id));
    assert.ok(!ids.includes("wolny") && !ids.includes("vlastiveda") && ids.includes("geonames"));
    // the other municipality of the region has the same; Bohemia keeps the shipped ones (K2.3)
    assert.deepEqual(sourcesFor(open(w).get<Place>("L0002"), "town", undefined, open(w)).flatMap((g) => g.items.map((x) => x.id)), ids);
    assert.ok(sourcesFor(open(w).get<Place>("L0003"), "town", undefined, open(w))[0]!.items.some((x) => x.id === "schaller"));
    assert.equal((await mark("wolny", ["--on"], USER)).code, 0);
    assert.ok(sourcesFor(open(w).get<Place>("L0001"), "town", undefined, open(w)).some((g) => g.items.some((x) => x.id === "wolny")));

    // nothing of a kind there: written as such; not over a source there is
    assert.equal((await add(["--kind", "numbering", "--none", "--what", "hledáno v katalogu"])).code, 2);
    const other = ["house", "sources", "add", "--region", "pl-podkarpackie"];
    await w.ok([...other, "--kind", "aerial", "--none", "--what", "hledáno na geoportálu"], AGENT);
    const shown = (await w.ok(["house", "sources", "--region", "Podkarpackie".normalize("NFD"), "--json"], AGENT)).json;
    assert.deepEqual([shown.region, shown.none[0].kind, shown.lacking.includes("aerial"), shown.lacking.includes("topography")], ["pl-podkarpackie", "aerial", false, true]);
    assert.match((await w.ok(["house", "sources", "--region", "pl-podkarpackie"], AGENT)).out, /aerial: not there — hledáno na geoportálu/u);
    // found after all: the note goes
    await w.ok([...other, "--kind", "aerial", "--what", "Letecké snímky", "--by", "hand"], AGENT);
    assert.deepEqual(regionRows("pl-podkarpackie", regionLists(open(w)).find((l) => l.key === "pl-podkarpackie")).none, []);

    // the overview: each region once, by its houses
    const all = regionStates(open(w));
    assert.deepEqual(all.regions.map((r) => r.key).sort(), ["cz-moravia", "pl-podkarpackie"]);
    assert.match((await w.ok(["house", "sources"], AGENT)).out, /cz-moravia Morava: no list of its own/u);
    assert.equal(fs.readFileSync(assetPath("housesources.json"), "utf8"), shipped);
    assert.doesNotMatch((await w.ok(["doctor"], USER)).out, /house\.regions|is required/u);
  } finally {
    w.cleanup();
  }
});

test("an agent whose pages strom sees: only a site opened in its session goes in as its own, with the day (K1.3); one region under two names is one list", opts, async () => {
  const w = new World();
  try {
    await regions(w);
    await w.ok(["house", "add", "L0004", "7"], USER);
    const t = (await w.ok(["task", "add", "Prameny", "--level", "enrich", "--where", "web", "--why", "test", "--done-when", "hotovo", "--json"], USER)).json.task.id as string;
    await w.ok(["session", "start", t], AGENT);
    const add = (url: string) => w.run(["house", "sources", "add", "--region", "pl-podkarpackie", "--kind", "cadastre", "--what", "Katastrální mapy", "--url", url, "--opened"], AGENT);
    assert.equal((await add("https://mapy.example.org/kat")).code, 2);
    const tree = open(w);
    const session = tree.list<{ id: string; state: string } & House>("session" as never).find((s) => (s as { state: string }).state === "open")!;
    recordAgentWeb(tree.root, { via: "web", tool: "WebFetch", session: session.id, url: "https://mapy.example.org/", from: "stream" } as never);
    const ok = await add("https://mapy.example.org/kat");
    assert.equal(ok.code, 0, ok.err);
    const l = regionLists(open(w))[0]!;
    assert.match(l.sources[0]!.opened ?? "", /^\d{4}-\d\d-\d\d$/u);

    // the same region said in another language: another key, joined, one list
    await w.ok(["place", "add", "Nová Lhota", "--kind", "village"]);
    await w.ok(["place", "identify", "L0005", "--lat", "41", "--lon", "-3.7", "--jurisdiction", "state:Lhotecko", "--jurisdiction", "state:Polsko", "--why", "podle matriky"], AGENT);
    assert.equal(placeRegions(open(w), open(w).get<Place>("L0005")).regions[0]!.key, "pl-lhotecko");
    await w.ok(["house", "add", "L0005", "1"], USER);
    await w.ok(["house", "sources", "add", "--region", "pl-lhotecko", "--kind", "pictures", "--what", "Pohlednice", "--by", "hand"], AGENT);
    assert.equal(regionLists(open(w)).length, 2);
    await w.ok(["house", "sources", "region", "pl-lhotecko", "--same-as", "pl-podkarpackie"], AGENT);
    const lists = regionLists(open(w));
    assert.deepEqual(lists.map((x) => [x.key, x.sources.length, x.names, x.was]), [["pl-podkarpackie", 2, ["Lhotecko"], ["pl-lhotecko"]]]);
    assert.deepEqual(regionStates(open(w)).regions.map((r) => [r.key, r.places]), [["pl-podkarpackie", ["L0004", "L0005"]]]);
    // a name of another list is refused, a shipped region is never joined to one of its own
    assert.equal((await w.run(["house", "sources", "region", "pl-podkarpackie", "--same-as", "cz-moravia"], AGENT)).code, 2);
  } finally {
    w.cleanup();
  }
});

// ── the task of a region ───────────────────────────────────────────────────────────────────────────────────────────

const LIVE = ["open", "doing", "parked", "waiting"];
const tasksOf = (w: World, prefix = "house-region:") => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin.startsWith(prefix));
const regionTasks = (w: World) => tasksOf(w).map((t) => t.origin.slice("house-region:".length));
const raise = (w: World) => {
  const tree = open(w);
  return raiseHouseTasks(tree);
};
/** The queue as an agent gets it: IDs in their order. */
const queue = (w: World) => {
  const tree = open(w);
  return rankTasks(tree, tree.list<Task>("task")).map((r) => r.task.id);
};
const townTask = (w: World, place: string) => tasksOf(w, `house:town:${place}`)[0]!;
/** What an agent says of every kind of a region that has nothing yet, then the task closed. */
async function listed(w: World, key: string, how = AGENT) {
  const list = regionLists(open(w)).find((l) => l.key === key);
  for (const k of kindsLacking(key, list)) await w.ok(["house", "sources", "add", "--region", key, "--kind", k, "--none", "--what", "hledáno v katalogu"], how);
}

test("houses on: one task for each region with no list, the most houses first; its municipalities and houses behind it, the family research and other regions not; done once, a second run adds nothing (K1.1, K2.3, K3.1, K3.3)", opts, async () => {
  const w = new World();
  try {
    await regions(w);
    // off: nothing (K3.2)
    raise(w);
    assert.deepEqual(regionTasks(w), []);
    const family = (await w.ok(["task", "add", "Křest", "--level", "locate", "--where", "Lhota", "--why", "chybí", "--done-when", "nalezen", "--json"], USER)).json.task.id as string;
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raise(w);
    // two municipalities of Moravia: one list, before Bohemia with one (three groups of houses at once)
    const keys = regionTasks(w);
    assert.equal(keys[0], "cz-moravia");
    assert.equal(new Set(keys).size, keys.length);
    const [first] = tasksOf(w);
    assert.equal(first!.what, "Prameny pro historii domů: Morava");
    assert.deepEqual([...first!.subject].sort(), ["L0001", "L0002"]);
    const second = tasksOf(w)[1]!;
    const count = open(w).list<Task>("task").length;
    raise(w);
    assert.equal(open(w).list<Task>("task").length, count, "a second run adds nothing");
    // the research of the family first, then the regions, their municipalities, their houses
    const q = queue(w);
    assert.deepEqual(q.slice(0, 3), [family, first!.id, second.id]);
    for (const p of ["L0001", "L0002"]) assert.ok(q.indexOf(townTask(w, p).id) > q.indexOf(first!.id), p);

    // the person asks for a house: its region right before it, not at the end of the queue
    await w.ok(["task", "order", townTask(w, "L0001").id, "--next"], USER);
    const asked = queue(w);
    assert.equal(asked.indexOf(first!.id) + 1, asked.indexOf(townTask(w, "L0001").id), asked.join());
    assert.ok(asked.indexOf(first!.id) < asked.indexOf(family));

    // at work: its municipalities wait, a house of the other region too for its own list — one region at a time —, the family not
    await w.ok(["session", "start", first!.id], AGENT);
    const during = queue(w);
    assert.ok(during.includes(family) && !during.includes(townTask(w, "L0001").id) && !during.includes(townTask(w, "L0002").id) && !during.includes(second.id), during.join());

    // closed only once each kind is said (K1.2)
    const early = await w.run(["session", "close", "--done", "hotovo", "--next", "—"], AGENT);
    assert.equal(early.code, 2);
    assert.match(early.err, /list of sources is not whole/u);
    assert.match(early.err, /numbering \(how houses were numbered there/u);
    await listed(w, "cz-moravia");
    for (const q of ["registr adres", "topografie", "číslování"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
    await w.ok(["session", "close", "--done", "seznam hotový", "--next", "—"], AGENT);
    const list = regionLists(open(w)).find((l) => l.key === "cz-moravia")!;
    assert.match(list.done ?? "", /^\d{4}-\d\d-\d\d$/u);
    assert.equal(list.base!.length, shippedSources("cz-moravia").length);
    raise(w);
    assert.equal(regionTasks(w).filter((k) => k === "cz-moravia").length, 1);
    assert.ok(queue(w).includes(townTask(w, "L0001").id));

    // dropped by the person: the answer; its houses go on with what strom ships
    await w.ok(["task", "drop", second.id, "--reason", "netřeba"], USER);
    raise(w);
    assert.equal(regionTasks(w).filter((k) => k === second.origin.slice("house-region:".length)).length, 1);
    // off again: a region's task alive is held, nothing written
    raise(w);
    await w.ok(["config", "set", "houses", "off", "--for-tree"], USER);
    for (const t of tasksOf(w).filter((x) => LIVE.includes(x.state))) assert.ok(!queue(w).includes(t.id));
  } finally {
    w.cleanup();
  }
});

test("a region's task that did not come out: the municipalities and houses go on with the shipped sources; houses on in a research with done ones — a list for each region, nothing done opened again (K2.3, K3.1, K3.3)", opts, async () => {
  const w = new World();
  try {
    await regions(w);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raise(w);
    const first = tasksOf(w)[0]!;
    const town = townTask(w, "L0001").id;
    await w.ok(["session", "start", first.id], AGENT);
    assert.ok(!queue(w).includes(town));
    await w.ok(["session", "close", "--summary", "nepřipojeno", "--next", "znovu", "--continue"], AGENT);
    const q = queue(w);
    assert.ok(q.includes(town) && q.includes(first.id), q.join());
    assert.ok(q.indexOf(town) < q.indexOf(first.id), "tried once, it goes after them");
    assert.equal(regionLists(open(w)).length, 0);
    assert.ok(sourcesFor(open(w).get<Place>("L0001"), "town", undefined, open(w))[0]!.items.some((x) => x.id === "wolny"));

    // closed by an older strom, which knows no lists: made again, once
    update<Task>(open(w), first.id, "task", (x) => ({ ...x, state: "done" }), { op: "task.done", summary: "x" });
    raise(w);
    raise(w);
    assert.deepEqual(tasksOf(w).filter((t) => t.origin === first.origin).map((t) => t.state), ["done", "open"]);
  } finally {
    w.cleanup();
  }
  const old = new World();
  try {
    // researched by an older strom: skeletons and houses done, no list, no task of a region
    await regions(old);
    await old.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raise(old);
    for (const t of tasksOf(old)) await old.ok(["task", "done", t.id, "--result", "x"], USER);
    for (const t of tasksOf(old, "house:").sort((a, b) => (a.origin.includes("town") ? -1 : 1))) await old.ok(["task", "done", t.id, "--result", "hotovo"], USER);
    const strip = open(old);
    for (const h of strip.list<House>("house").filter((x) => x.regions)) update<House>(strip, h.id, "house", ({ regions: _r, ...x }) => x as House, { op: "house.set", summary: "x" });
    for (const t of tasksOf(old)) update<Task>(strip, t.id, "task", (x) => ({ ...x, retracted: { at: "2026-01-01", why: "x" } }) as never, { op: "task.set", summary: "x" });
    const before = open(old);
    const kept = JSON.stringify([before.list<Task>("task").filter((t) => t.origin.startsWith("house:")), before.list<House>("house")]);
    raise(old);
    const now = open(old);
    assert.ok(regionTasks(old).includes("cz-moravia"));
    assert.equal(new Set(regionTasks(old)).size, regionTasks(old).length);
    const all = JSON.parse(JSON.stringify([now.list<Task>("task").filter((t) => t.origin.startsWith("house:")), now.list<House>("house")])) as [Task[], House[]];
    const was = JSON.parse(kept) as [Task[], House[]];
    for (const t of was[0]) assert.deepEqual(all[0].find((x) => x.id === t.id), t);
    for (const h of was[1]) assert.deepEqual(all[1].find((x) => x.id === h.id), h);
  } finally {
    old.cleanup();
  }
});

function createRegion(w: World, key: string): string {
  const had = tasksOf(w).find((t) => t.origin.endsWith(key));
  return had?.id ?? create<Task>(open(w), "task", { level: "enrich", priority: 1, subject: [], state: "open", what: "x", where: ["x"], why: "x", doneWhen: "x", origin: `house-region:${key}` } as never, (id) => `+${id}`).id;
}

test("the brief of a region's task (K1.2, K2.1, K6.1) and of its municipalities, houses and their look after it (K1.5)", opts, async () => {
  const w = new World();
  try {
    await regions(w);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raise(w);
    const t = tasksOf(w).find((x) => x.origin.endsWith("cz-moravia"))!;
    const brief = (await w.ok(["brief", t.id], AGENT)).out;
    assert.match(brief, /# Method: the sources of the history of houses in a region/u);
    assert.match(brief, /## The region cz-moravia \(Morava\)/u);
    assert.match(brief, /its municipalities in the research: (?:L0001 Lhota, L0002 Dolní Lhota|L0002 Dolní Lhota, L0001 Lhota)/u);
    assert.match(brief, /\[wolny\] topography: /u);
    assert.match(brief, /not opened yet/u);
    assert.match(brief, /nothing said of: .*numbering/u);
    assert.match(brief, /A list permits nothing/u);
    assert.match(brief, /strom house sources add/u);
    assert.doesNotMatch(brief, /# Method: the history of a house\n|house add look-check/u);

    // a region of a country strom ships nothing of: made from nothing, by the names of its record
    const pl = createRegion(w, "pl-podkarpackie");
    const bare = (await w.ok(["brief", pl], AGENT)).out;
    assert.match(bare, /strom ships no source of this region/u);
    assert.doesNotMatch(bare, /Bohemia|\bČechy\b/u);
    // one strom ships a list of (K7.1): the list a guide, the task checks and completes it
    const guided = (await w.ok(["brief", createRegion(w, "pl-malopolskie")], AGENT)).out;
    assert.match(guided, /strom ships it, for this research it is checked, corrected and completed here/u);
    assert.match(guided, /by hand: .*Słownik geograficzny/u);
    assert.match(guided, /nothing said of: land-registers/u);

    // found by the region's task and by a house's: in the brief of every municipality and house there
    await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "numbering", "--what", "Číslování podle krajského úřadu", "--by", "hand"], AGENT);
    await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "aerial", "--what", "Snímky z roku 1938", "--by", "hand"], AGENT);
    await w.ok(["house", "sources", "mark", "wolny", "--region", "cz-moravia", "--gone", "neodpovídá"], USER);
    const house = open(w).list<House>("house").find((h) => !h.town && h.place === "L0002")!;
    const tree = open(w);
    for (const [ref, work] of [["L0001", "town"], ["L0002", "town"], ["L0002", "house"]] as const) {
      const lines = sourceChecklist(tree, ref, work).join("\n");
      assert.match(lines, /by hand: Číslování podle krajského úřadu/u, work);
      assert.doesNotMatch(lines, /Wolny,/u);
      assert.match(lines, /strom house sources add --region cz-moravia --kind/u);
    }
    assert.match(sourceChecklist(tree, "L0002", "look").join("\n"), /Snímky z roku 1938/u);
    assert.doesNotMatch(sourceChecklist(tree, "L0003", "house").join("\n"), /krajského úřadu/u);
    const of = (await w.ok(["brief", tasksOf(w, `house:${house.id}`)[0]!.id], AGENT)).out;
    assert.match(of, /Číslování podle krajského úřadu/u);
  } finally {
    w.cleanup();
  }
});

test("the terms of a site stay as they are (K6.1): a list of a region writes none and allows none", opts, async () => {
  const w = new World();
  try {
    await regions(w);
    await w.ok(["house", "add", "L0001", "9"], USER);
    const files = () => fs.readdirSync(w.env.STROM_CONFIG_DIR!, { recursive: true }).map(String).sort().join();
    const before = files();
    const conf = JSON.stringify(open(w).config);
    await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "aerial", "--what", "Snímky", "--url", "https://nove.example.org/", "--by", "hand"], AGENT);
    assert.equal(files(), before);
    assert.equal(JSON.stringify(open(w).config), conf);
  } finally {
    w.cleanup();
  }
});

test("an archive: no task of a region, its list only read, nothing said of an agent", opts, async () => {
  const w = new World();
  try {
    await regions(w);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "aerial", "--what", "Snímky z roku 1938", "--by", "hand"], USER);
    for (const t of tasksOf(w)) update<Task>(open(w), t.id, "task", (x) => ({ ...x, retracted: { at: "2026-01-01", why: "x" } }) as never, { op: "task.set", summary: "x" });
    await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    raise(w);
    assert.deepEqual(regionTasks(w), []);
    for (const args of [["house", "sources"], ["house", "sources", "--region", "cz-moravia"]]) {
      const said = (await w.ok(args, USER)).out;
      assert.doesNotMatch(said, /agent|(?<!\p{L})AI(?!\p{L})|umělá inteligence|\bmodel/iu, said);
    }
    assert.match((await w.ok(["house", "sources", "--region", "cz-moravia"], USER)).out, /Snímky z roku 1938/u);
    const no = await w.run(["house", "sources", "add", "--region", "cz-moravia", "--kind", "aerial", "--what", "Jiné", "--by", "hand"], USER);
    assert.equal(no.code, 2, no.out);
  } finally {
    w.cleanup();
  }
});

test("Austria and Bavaria the same way (K2.1); a municipality on the border: a task of each of the two, it waits for both; one whose region is not known: none, and it waits for nothing (K1.4)", opts, async () => {
  const w = new World();
  try {
    await regions(w, [["Lhota", "state:Niederösterreich", "state:Österreich"], ["Dolní Lhota", "state:Bayern"], ["Horní Lhota", "district:Svitavy"]]);
    await w.ok(["place", "add", "Lhotka", "--kind", "village"]);
    for (const [who, date] of [["P0002", "1875"], ["P0003", "1845"]] as const) await w.ok(["event", "add", who, "RESI", "--date", date, "--place", "Lhotka", "--house", "2"]);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    // each municipality's skeleton is made as the ones before are done (at most a few at once)
    for (let i = 0; i < 4; i++) {
      raise(w);
      for (const t of tasksOf(w, "house:").filter((x) => LIVE.includes(x.state) && !x.origin.startsWith("house:town:L0003") && !x.origin.startsWith("house:town:L0004"))) update<Task>(open(w), t.id, "task", (x) => ({ ...x, state: "done" }), { op: "task.done", summary: "x" });
    }
    raise(w);
    const keys = regionTasks(w);
    assert.equal(new Set(keys).size, keys.length);
    assert.deepEqual([...keys].sort(), ["at", "by", "cz-bohemia", "cz-moravia"], tasksOf(w, "house").map((t) => `${t.origin} ${t.state}`).join("; "));
    for (const k of keys) assert.ok(shippedSources(k).length, k);
    const q = queue(w);
    const [border, nowhere] = [townTask(w, "L0003").id, townTask(w, "L0004").id];
    for (const k of ["cz-bohemia", "cz-moravia"]) assert.ok(q.indexOf(tasksOf(w).find((t) => t.origin.endsWith(k))!.id) < q.indexOf(border), `${k}: ${q.join()}`);
    await w.ok(["session", "start", tasksOf(w).find((t) => t.origin.endsWith("cz-moravia"))!.id], AGENT);
    const during = queue(w);
    assert.ok(!during.includes(border) && during.includes(nowhere), during.join());
  } finally {
    w.cleanup();
  }
});
