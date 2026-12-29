// The region of a municipality its record leaves open (spec 209 K1.4): the research's own map of its places
// (history/places.json) before its point, never against the record or the point; a region above it by its name alone, in
// its kind or in its text; a region said in more languages, its keys of an older strom kept. Made-up names only.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { raiseHouseTasks } from "../../src/core/houseauto.ts";
import { regionLists, regionsOfPlace } from "../../src/core/regionsources.ts";
import { placeRegions, regionSlug } from "../../src/core/sourceregion.ts";
import type { Place, Task } from "../../src/core/model.ts";
import { create, update } from "../../src/core/records.ts";

let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());
const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const open = (w: World) => Tree.open(w.cwd, w.env);

const recs: Record<string, unknown> = {
  S: { id: "S", type: "place", kind: "country", names: [{ name: "Polska" }] },
  M: { id: "M", type: "place", kind: "state", names: [{ name: "Małopolskie".normalize("NFD") }], parent: "S" },
  P: { id: "P", type: "place", kind: "state", names: [{ name: "Podkarpackie" }], parent: "S" },
  T: { id: "T", type: "place", kind: "town", names: [{ name: "Podkarpackie" }], parent: "S" },
  D: { id: "D", type: "place", kind: "country", names: [{ name: "Deutschland" }] },
  H: { id: "H", type: "place", kind: "state", names: [{ name: "Hessen" }], parent: "D" },
  J: { id: "J", type: "place", kind: "state", names: [{ name: "長野県" }], parent: "N" },
  N: { id: "N", type: "place", kind: "country", names: [{ name: "日本" }] },
};
const tree = { get: (id: string) => recs[id] } as unknown as Tree;
const place = (name: string, o: object = {}) => ({ id: "L0001", type: "place", names: [{ name }], jurisdictions: [], ...o }) as unknown as Place;
const said = (p: Place, known: Parameters<typeof placeRegions>[2] = [], t = tree) => {
  const r = placeRegions(t, p, known);
  return `${r.regions.map((x) => x.key).join()} ${r.sure ? "sure" : "unsure"} ${r.by}`;
};

test("a region above the municipality by its name alone, by its kind or in the text of the place; a name that may be a district is not sure", () => {
  for (const [p, want] of [
    [place("Lhota", { parent: "P" }), "pl-podkarpackie sure data"],
    [place("Lhota", { parent: "M" }), "pl-malopolskie sure data"],
    [place("Lhota", { parent: "J" }), "jp-長野県 sure data"],
    // its point lies in the box of another region of the country: its record goes before it
    [place("Lhota", { parent: "H", coords: { lat: 50.5, lon: 9 } }), "de-hessen sure data"],
    [place("Lhota, Hessen, Deutschland", { coords: { lat: 50.5, lon: 9 } }), "de-hessen,by unsure data"],
    [place("Lhota, województwo podkarpackie, Polska".normalize("NFD")), "pl-podkarpackie sure data"],
    [place("Lhota, powiat lhotecki, Podkarpackie, Polska"), "pl-podkarpackie sure data"],
    [place("Lhota, Podkarpackie, Polska"), "pl-podkarpackie unsure data"],
    // a region strom ships is known as one
    [place("Lhota, Małopolskie, Polska".normalize("NFD")), "pl-malopolskie sure data"],
    [place("Lhota, powiat lhotecki, Polska"), "pl sure data"],
    [place("Lhota, Polska"), "pl sure data"],
    // a town of the name is no region
    [place("Lhota", { parent: "T" }), "pl sure data"],
  ] as const)
    assert.equal(said(p), want, JSON.stringify(p));
  // known as a region by a list: sure; the whole country's list there is: that one holds
  assert.equal(said(place("Lhota, Podkarpackie, Polska"), [{ key: "pl-podkarpackie", name: "Podkarpackie", country: "PL" }]), "pl-podkarpackie sure data");
  assert.equal(said(place("Lhota, Podkarpackie, Polska"), [{ key: "pl", name: "Polsko", country: "PL" }]), "pl sure data");
});

test("the words for a region are in no key, in any language; a key written with one, or without its country, stays that region's", () => {
  for (const n of ["Woiwodschaft Lhota", "województwo Lhota", "vojvodství Lhota", "Воеводство Lhota", "Kanton Lhota"]) assert.equal(regionSlug(n), "lhota", n);
  const at = (state: string) => place("Lhota", { jurisdictions: [{ kind: "state", name: state }, { kind: "state", name: "Polska" }] });
  assert.equal(said(at("Woiwodschaft Podlachien")), "pl-podlachien sure data");
  const old = { key: "pl-woiwodschaft-podlachien", name: "Woiwodschaft Podlachien", country: "PL" };
  assert.equal(said(at("Podlachien"), [old]), `${old.key} sure data`);
  assert.equal(said(at("Podlachien"), [{ ...old, name: "woiwodschaft podlachien", bare: true }]), `${old.key} sure data`);
  assert.equal(said(at("Podkarpackie"), [{ key: "podkarpackie", name: "Podkarpackie" }]), "podkarpackie sure data");
  assert.equal(said(place("Lhota", { jurisdictions: [{ kind: "state", name: "Podkarpackie" }] }), [{ key: "pl-podkarpackie", name: "Podkarpackie", country: "PL" }]), "pl-podkarpackie sure data");
});

const BORDER = { lat: 49.61, lon: 15.12 }; // in the boxes of Bohemia and of Moravia
const today = (id: string, country: string, more: object = {}) => ({ at: "2026-11-01", regions: [{ id }, { id: "at-habsburg", to: 1918 }, { id: country, from: 1918 }], ...more });

test("the map of the places before the point (item of the data): sure where it agrees, never against the record or the point; none, broken or odd says nothing", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const names = ["Lhota", "Dolní Lhota", "Horní Lhota"];
    const t = open(w);
    t.withTreeLock(() => {
      for (const name of names) create<Place>(t, "place", { names: [{ name }], jurisdictions: [], coords: { ...BORDER } } as never, (id) => `+${id}`);
    });
    const file = path.join(w.cwd, "history", "places.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    let n = 0;
    const map = (places: unknown, raw?: string) => {
      fs.writeFileSync(file, raw ?? JSON.stringify({ places }));
      fs.utimesSync(file, 1000 + ++n, 1000 + n);
    };
    const reader = open(w);
    const of = (id: string, tr = reader) => said(tr.get<Place>(id)!, [], tr);
    const both = "cz-bohemia,cz-moravia unsure position";
    assert.equal(of("L0001"), both, "no map");
    // read again by the same reader once it changed
    map({ Lhota: today("cz-moravia", "cz-czechia"), ["Dolní Lhota".normalize("NFD")]: today("cz-bohemia", "cz-czechia") });
    assert.equal(of("L0001"), "cz-moravia sure map");
    assert.equal(of("L0002"), "cz-bohemia sure map");
    assert.equal(of("L0003"), both, "not on the map");
    // two regions, a region of the past, one of another country, not located: nothing sure
    for (const e of [
      { at: "2026-11-01", regions: [{ id: "cz-moravia" }, { id: "cz-bohemia" }, { id: "cz-czechia" }] },
      { at: "2026-11-01", regions: [{ id: "cz-moravia", to: 1742 }, { id: "pl-poland", from: 1945 }] },
      { at: "2026-11-01", regions: [{ id: "cz-moravia" }, { id: "pl-poland" }] },
      { at: "2026-11-01", regions: [], state: "none" },
      { at: "2026-11-01", regions: "cz-moravia" },
      { regions: [null, { id: 5 }, {}] },
      null,
      7,
    ]) {
      map({ Lhota: e });
      assert.match(of("L0001"), /^cz-bohemia,cz-moravia unsure/u, JSON.stringify(e));
    }
    for (const raw of ["", "{", "null", "[]", '{"places":null}', '{"places":[1]}', '{"places":"x"}']) {
      map(undefined, raw);
      assert.equal(of("L0001"), both, raw);
    }
    fs.rmSync(file);
    fs.mkdirSync(file);
    assert.equal(of("L0001"), both, "a folder in its place");
    fs.rmdirSync(file);

    // the record goes first; the point against the map leaves it open, never the other region for sure
    map({ Lhota: today("cz-moravia", "cz-czechia"), "Dolní Lhota": today("cz-moravia", "cz-czechia") });
    const u = open(w);
    u.withTreeLock(() => {
      update<Place>(u, "L0001", "place", (p) => ({ ...p, jurisdictions: [{ kind: "district", name: "Kolín", recordsets: [] }] }), { op: "place.edit", summary: "x" });
      update<Place>(u, "L0002", "place", (p) => ({ ...p, coords: { lat: 50, lon: 14 } }), { op: "place.edit", summary: "x" });
    });
    assert.equal(of("L0001", open(w)), "cz-bohemia sure data");
    assert.match(of("L0002", open(w)), /^cz-bohemia unsure/u);
  } finally {
    w.cleanup();
  }
});

test("a land of the map that ended still says where the municipality lies: the one that ended last, never of two that ended together, never where another holds or strom knows not every land of the country", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const t = open(w);
    t.withTreeLock(() => {
      create<Place>(t, "place", { names: [{ name: "Lhota" }], jurisdictions: [], coords: { ...BORDER } } as never, (id) => `+${id}`);
      // a point in the box of the shipped region of a country strom knows a part of
      create<Place>(t, "place", { names: [{ name: "Dolní Lhota" }], jurisdictions: [], coords: { lat: 50, lon: 20 } } as never, (id) => `+${id}`);
    });
    const file = path.join(w.cwd, "history", "places.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const reader = open(w);
    let n = 0;
    const of = (name: string, regions: object[]) => {
      fs.writeFileSync(file, JSON.stringify({ places: { [name]: { at: "2026-11-01", regions } } }));
      fs.utimesSync(file, 1000 + ++n, 1000 + n);
      return said(reader.get<Place>(name === "Lhota" ? "L0001" : "L0002")!, [], reader);
    };
    const state = [{ id: "at-habsburg", to: 1918 }, { id: "cz-czechoslovakia", from: 1918, to: 1992 }, { id: "cz-czechia", from: 1993 }];
    const both = "cz-bohemia,cz-moravia unsure position";
    assert.equal(of("Lhota", [{ id: "cz-moravia", to: 1949 }, ...state]), "cz-moravia sure map");
    assert.equal(of("Lhota", [{ id: "cz-bohemia", to: 1742 }, { id: "cz-moravia", from: 1742, to: 1918 }, ...state]), "cz-moravia sure map");
    // one land in two spans: the last of them counts
    assert.equal(of("Lhota", [{ id: "cz-bohemia", to: 1938 }, { id: "cz-moravia", to: 1940 }, { id: "cz-bohemia", from: 1945, to: 1948 }, ...state]), "cz-bohemia sure map");
    // together; another holds; one strom does not know holds; the state of today is none of the country's
    assert.equal(of("Lhota", [{ id: "cz-bohemia", to: 1949 }, { id: "cz-moravia", to: 1949 }, ...state]), both);
    assert.equal(of("Lhota", [{ id: "cz-bohemia", to: 1949 }, { id: "cz-moravia" }, ...state]), "cz-moravia sure map");
    assert.equal(of("Lhota", [{ id: "cz-moravia", to: 1949 }, { id: "cz-lhotecko", from: 1949 }, ...state]), both);
    assert.equal(of("Lhota", [{ id: "cz-moravia", to: 1742 }, { id: "de-germany" }]).split(" ").slice(1).join(" "), "unsure position");
    // strom knows a part of the country alone: a land of the past may be another one's today
    assert.doesNotMatch(of("Dolní Lhota", [{ id: "pl-malopolska", to: 1795 }, { id: "pl-poland", from: 1919 }]), /sure map/u);
    // its point against it leaves it open
    const u = open(w);
    u.withTreeLock(() => update<Place>(u, "L0001", "place", (p) => ({ ...p, coords: { lat: 50, lon: 14 } }), { op: "place.edit", summary: "x" }));
    fs.writeFileSync(file, JSON.stringify({ places: { Lhota: { at: "2026-11-01", regions: [{ id: "cz-moravia", to: 1949 }, ...state] } } }));
    assert.equal(said(open(w).get<Place>("L0001")!, [], open(w)), "cz-bohemia unsure position");
  } finally {
    w.cleanup();
  }
});

test("a district that lay in two lands: the map tells which of them, then the point; never a third one, both without the map", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const t = open(w);
    const spots = { Lhota: { lat: 49.75, lon: 16.4 }, "Dolní Lhota": { lat: 50.3, lon: 16.2 }, "Horní Lhota": undefined };
    t.withTreeLock(() => {
      for (const [name, coords] of Object.entries(spots)) create<Place>(t, "place", { names: [{ name }], jurisdictions: [{ kind: "district", name: "Svitavy", recordsets: [] }], ...(coords ? { coords } : {}) } as never, (id) => `+${id}`);
    });
    const file = path.join(w.cwd, "history", "places.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const reader = open(w);
    let n = 0;
    const all = (regions?: object[], raw?: string) => {
      if (regions || raw !== undefined) fs.writeFileSync(file, raw ?? JSON.stringify({ places: Object.fromEntries(Object.keys(spots).map((k) => [k, { at: "2026-11-01", regions }])) }));
      if (fs.existsSync(file)) fs.utimesSync(file, 1000 + ++n, 1000 + n);
      return ["L0001", "L0002", "L0003"].map((id) => said(reader.get<Place>(id)!, [], reader));
    };
    const both = "cz-bohemia,cz-moravia sure data";
    assert.deepEqual(all(), [both, both, both], "no map: both, wherever its point lies");
    assert.deepEqual(all(undefined, "{"), [both, both, both], "a broken one");
    assert.deepEqual(all([{ id: "cz-bohemia" }, { id: "cz-czechia" }]), Array(3).fill("cz-bohemia sure map"));
    assert.deepEqual(all([{ id: "cz-bohemia", to: 1949 }, { id: "cz-czechia" }]), Array(3).fill("cz-bohemia sure map"));
    // its point lies out of the land of the map: as the record says
    assert.deepEqual(all([{ id: "cz-moravia" }, { id: "cz-czechia" }]), ["cz-moravia sure map", both, "cz-moravia sure map"]);
    // the map knows the place and leaves its land open: the point where it lies in one of the two alone
    assert.deepEqual(all([{ id: "cz-czechia" }]), [both, "cz-bohemia sure position", both]);
    // both, a third land, another country: nothing the record does not say
    for (const regions of [[{ id: "cz-bohemia" }, { id: "cz-moravia" }], [{ id: "cz-silesia" }, { id: "cz-czechia" }], [{ id: "cz-silesia", to: 1949 }, { id: "cz-czechia" }], [{ id: "pl-poland" }], [{ id: "at-austria" }]])
      assert.deepEqual(all(regions), [both, both, both], JSON.stringify(regions));
  } finally {
    w.cleanup();
  }
});

/** Three municipalities of one region said in three ways, houses on. */
async function three(w: World, says = (state: string) => [`state:${state}`, "state:Polska"], records = false): Promise<void> {
  await w.withTree("Lhotákovi");
  for (const [i, state] of ["Podkarpackie", "Podlachien", "Malé Karpaty"].entries()) {
    const id = (await w.ok(["place", "add", `${["Lhota", "Dolní Lhota", "Horní Lhota"][i]}`, "--kind", "village", "--json"])).json.place.id as string;
    await w.ok(["place", "identify", id, "--lat", String(40 + i / 10), "--lon", "-3.7", ...says(state).flatMap((x) => ["--jurisdiction", x]), "--why", "podle matriky"], AGENT);
    if (records) await w.ok(["house", "add", id, "5"], USER);
  }
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const [p1, p2, p3] = [await person("Kapradin /Lhoták/"), await person("Mlhoslav /Lhoták/"), await person("Ozubec /Lhoták/")];
  await w.ok(["family", "add", "--partner", p2!, "--child", p1!]);
  await w.ok(["family", "add", "--partner", p3!, "--child", p2!]);
  await w.ok(["config", "set", "main.person", p1!, "--for-tree"]);
  for (const at of ["Lhota", "Dolní Lhota", "Horní Lhota"]) for (const [who, date] of [[p2!, "1870"], [p3!, "1840"]] as const) await w.ok(["event", "add", who, "RESI", "--date", date, "--place", at, "--house", "5"]);
}
const tasks = (w: World) => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin.startsWith("house-region:")).map((t) => `${t.origin.slice("house-region:".length)} ${t.state}`).sort();
const seeded = (w: World, keys: string[]) => {
  const t = open(w);
  t.withTreeLock(() => {
    for (const key of keys) create<Task>(t, "task", { level: "enrich", priority: 1, subject: [], state: "open", what: `Prameny: ${key}`, where: ["web"], why: "x", doneWhen: "x", origin: `house-region:${key}` } as never, (id) => `+${id}`);
  });
};

test("joined regions leave one task: the one of the joined region closed, or kept where it is the only one; none is made again", opts, async () => {
  const w = new World();
  try {
    await three(w);
    seeded(w, ["pl-podkarpackie", "pl-podlachien"]);
    await w.ok(["house", "sources", "region", "pl-podlachien", "--same-as", "pl-podkarpackie"], AGENT);
    assert.deepEqual(tasks(w), ["pl-podkarpackie open", "pl-podlachien dropped"]);
    const dropped = open(w).list<Task>("task").find((t) => t.state === "dropped")!;
    assert.match(dropped.result ?? "", /^Totéž území jako /u);
    for (const id of ["L0001", "L0002"]) assert.equal(regionsOfPlace(open(w), open(w).get<Place>(id)).regions[0]!.key, "pl-podkarpackie", id);
    // joined into one with no task and no list: the task there is goes on for both
    const u = open(w);
    const own = u.list<Task>("task").find((t) => t.origin === "house-region:pl-podkarpackie")!;
    u.withTreeLock(() => update<Task>(u, own.id, "task", (t) => ({ ...t, retracted: { at: "2026-12-01", reason: "x" } }) as never, { op: "task.edit", summary: "x" }));
    seeded(w, ["pl-male-karpaty"]);
    await w.ok(["house", "sources", "region", "pl-male-karpaty", "--same-as", "pl-podkarpackie"], AGENT);
    assert.deepEqual(tasks(w), ["pl-male-karpaty open", "pl-podlachien dropped"]);
    assert.equal(regionLists(open(w)).length, 1);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raiseHouseTasks(open(w));
    assert.deepEqual(tasks(w), ["pl-male-karpaty open", "pl-podlachien dropped"]);
  } finally {
    w.cleanup();
  }
});

test("a task an older strom made under its key is the region's: no second one, whatever its state", opts, async () => {
  const w = new World();
  try {
    await three(w);
    seeded(w, ["podkarpackie", "pl-woiwodschaft-podlachien"]);
    assert.equal(regionsOfPlace(open(w), open(w).get<Place>("L0001")).regions[0]!.key, "podkarpackie");
    assert.equal(regionsOfPlace(open(w), open(w).get<Place>("L0002")).regions[0]!.key, "pl-woiwodschaft-podlachien");
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raiseHouseTasks(open(w));
    raiseHouseTasks(open(w));
    assert.deepEqual(tasks(w), ["pl-male-karpaty open", "pl-woiwodschaft-podlachien open", "podkarpackie open"]);
  } finally {
    w.cleanup();
  }
});

test("municipalities recorded by their country alone: the brief asks for their region first; each settled, the task closes with no list of the country and the region gets its own; one that cannot be told: the country's list", opts, async () => {
  const w = new World();
  try {
    await three(w, () => ["state:Polska"]);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raiseHouseTasks(open(w));
    assert.deepEqual(tasks(w), ["pl open"]);
    const id = open(w).list<Task>("task").find((t) => t.origin === "house-region:pl")!.id;
    const brief = (await w.ok(["brief", id], AGENT)).out;
    assert.match(brief, /pl is a whole country: .*First the region of each, from its point or a source, never a guess: strom place verify L… --ok --jurisdiction "state:<region>"/u);
    await w.ok(["session", "start", id], AGENT);
    const settle = (place: string) => w.ok(["place", "verify", place, "--ok", "--jurisdiction", "state:Podkarpackie", "--why", "podle polohy"], AGENT);
    await settle("L0001");
    await settle("L0002");
    // one left in the country alone: its list whole, as any
    const early = await w.run(["session", "close", "--done", "hotovo", "--next", "—"], AGENT);
    assert.equal(early.code, 2);
    assert.match(early.err, /list of sources is not whole/u);
    await settle("L0003");
    await w.ok(["session", "close", "--done", "kraje zapsané", "--next", "—"], AGENT);
    raiseHouseTasks(open(w));
    assert.deepEqual(tasks(w), ["pl done", "pl-podkarpackie open"]);
    assert.deepEqual(regionLists(open(w)), [], "no list of the country");
    // a region of a known name is asked nothing of the kind
    const next = open(w).list<Task>("task").find((t) => t.origin === "house-region:pl-podkarpackie")!.id;
    assert.doesNotMatch((await w.ok(["brief", next], AGENT)).out, /is a whole country/u);
  } finally {
    w.cleanup();
  }
});

test("asked by the person with the houses off, a country's task settled hands the wish over to the region", opts, async () => {
  const w = new World();
  try {
    await three(w, () => ["state:Polska"], true);
    await w.ok(["house", "sources", "find", "--region", "pl", "--yes"], USER);
    const id = open(w).list<Task>("task").find((t) => t.origin === "house-region:pl")!.id;
    await w.ok(["session", "start", id], AGENT);
    for (const place of ["L0001", "L0002", "L0003"]) await w.ok(["place", "verify", place, "--ok", "--jurisdiction", "state:Podkarpackie", "--why", "podle polohy"], AGENT);
    await w.ok(["session", "close", "--done", "kraje zapsané", "--next", "—"], AGENT);
    assert.deepEqual(tasks(w), ["pl done", "pl-podkarpackie open"]);
  } finally {
    w.cleanup();
  }
});

test("a source by hand is not told as not opened yet: what an agent has not opened is its own alone; a service is given up only after an honest try", opts, async () => {
  const w = new World();
  try {
    await three(w);
    const add = (args: string[]) => w.ok(["house", "sources", "add", "--region", "pl-podkarpackie", ...args], AGENT);
    await add(["--kind", "pictures", "--what", "Pohlednice v muzeu", "--by", "hand"]);
    // at a site the site decides, not the word of the research (spec 211 K3.3)
    await add(["--kind", "field-names", "--what", "Pomístní jména", "--by", "hand", "--url", "https://example.org/jmena"]);
    await add(["--kind", "aerial", "--what", "Letecké snímky", "--url", "https://example.org/snimky", "--opened"]);
    const out = (await w.ok(["house", "sources", "--region", "pl-podkarpackie"], AGENT)).out;
    assert.match(out, /by hand: Pohlednice v muzeu$/mu);
    assert.match(out, /field-names: Pomístní jména — https:\/\/example\.org\/jmena \[not opened yet\]$/mu);
    assert.match(out, /Letecké snímky — .* \[opened \d{4}-\d\d-\d\d\]$/mu);
    // a shipped one the agent goes through and has not opened still says so
    assert.match((await w.ok(["house", "sources", "--region", "cz-moravia"], AGENT)).out, /not opened yet/u);
    seeded(w, ["pl-podkarpackie"]);
    const id = open(w).list<Task>("task").find((t) => t.origin === "house-region:pl-podkarpackie")!.id;
    const brief = (await w.ok(["brief", id], AGENT)).out.replace(/\s+/gu, " ");
    assert.match(brief, /only after a try with an address that surely exists, written exactly, with its diacritics, in two municipalities/u);
    // a long one is refused by nothing and cut by nothing
    const long = "Popis pramene území. ".repeat(20).trim();
    await add(["--kind", "topography", "--what", long, "--by", "hand"]);
    assert.equal(regionLists(open(w))[0]!.sources.find((s) => s.kind === "topography")!.what, long);
    assert.match((await w.ok(["help", "house", "sources", "add"], AGENT)).out, /about 250 characters/u);
  } finally {
    w.cleanup();
  }
});
