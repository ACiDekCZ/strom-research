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
  assert.equal(said(at("Woiwodschaft Karpatenvorland")), "pl-karpatenvorland sure data");
  const old = { key: "pl-woiwodschaft-karpatenvorland", name: "Woiwodschaft Karpatenvorland", country: "PL" };
  assert.equal(said(at("Karpatenvorland"), [old]), `${old.key} sure data`);
  assert.equal(said(at("Karpatenvorland"), [{ ...old, name: "woiwodschaft karpatenvorland", bare: true }]), `${old.key} sure data`);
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
      { at: "2026-11-01", regions: [{ id: "cz-moravia", to: 1742 }, { id: "cz-czechia" }] },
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

/** Three municipalities of one region said in three ways, houses on. */
async function three(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  for (const [i, state] of ["Podkarpackie", "Karpatenvorland", "Malé Karpaty"].entries()) {
    const id = (await w.ok(["place", "add", `${["Lhota", "Dolní Lhota", "Horní Lhota"][i]}`, "--kind", "village", "--json"])).json.place.id as string;
    await w.ok(["place", "identify", id, "--lat", String(40 + i / 10), "--lon", "-3.7", "--jurisdiction", `state:${state}`, "--jurisdiction", "state:Polska", "--why", "podle matriky"], AGENT);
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
    seeded(w, ["pl-podkarpackie", "pl-karpatenvorland"]);
    await w.ok(["house", "sources", "region", "pl-karpatenvorland", "--same-as", "pl-podkarpackie"], AGENT);
    assert.deepEqual(tasks(w), ["pl-karpatenvorland dropped", "pl-podkarpackie open"]);
    const dropped = open(w).list<Task>("task").find((t) => t.state === "dropped")!;
    assert.match(dropped.result ?? "", /^Totéž území jako /u);
    for (const id of ["L0001", "L0002"]) assert.equal(regionsOfPlace(open(w), open(w).get<Place>(id)).regions[0]!.key, "pl-podkarpackie", id);
    // joined into one with no task and no list: the task there is goes on for both
    const u = open(w);
    const own = u.list<Task>("task").find((t) => t.origin === "house-region:pl-podkarpackie")!;
    u.withTreeLock(() => update<Task>(u, own.id, "task", (t) => ({ ...t, retracted: { at: "2026-12-01", reason: "x" } }) as never, { op: "task.edit", summary: "x" }));
    seeded(w, ["pl-male-karpaty"]);
    await w.ok(["house", "sources", "region", "pl-male-karpaty", "--same-as", "pl-podkarpackie"], AGENT);
    assert.deepEqual(tasks(w), ["pl-karpatenvorland dropped", "pl-male-karpaty open"]);
    assert.equal(regionLists(open(w)).length, 1);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raiseHouseTasks(open(w));
    assert.deepEqual(tasks(w), ["pl-karpatenvorland dropped", "pl-male-karpaty open"]);
  } finally {
    w.cleanup();
  }
});

test("a task an older strom made under its key is the region's: no second one, whatever its state", opts, async () => {
  const w = new World();
  try {
    await three(w);
    seeded(w, ["podkarpackie", "pl-woiwodschaft-karpatenvorland"]);
    assert.equal(regionsOfPlace(open(w), open(w).get<Place>("L0001")).regions[0]!.key, "podkarpackie");
    assert.equal(regionsOfPlace(open(w), open(w).get<Place>("L0002")).regions[0]!.key, "pl-woiwodschaft-karpatenvorland");
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raiseHouseTasks(open(w));
    raiseHouseTasks(open(w));
    assert.deepEqual(tasks(w), ["pl-male-karpaty open", "pl-woiwodschaft-karpatenvorland open", "podkarpackie open"]);
  } finally {
    w.cleanup();
  }
});
