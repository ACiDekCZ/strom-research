// What of its sources a house's research goes through (spec 210 K5.2–K5.5, K5.7): with nothing said by the state of the
// house, the person's choice to the word, the house alone or its people too; what is written of the house stays; each
// source of the task said how it went. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { houseBrief } from "../../src/core/houseauto.ts";
import { houseSourceStates, planScope } from "../../src/core/housescope.ts";
import { findHouse } from "../../src/core/houses.ts";
import { regionLists } from "../../src/core/regionsources.ts";
import { update } from "../../src/core/records.ts";
import type { House, Task } from "../../src/core/model.ts";
import { list, lists, on, seeded, src, towns } from "./house-regions-join.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const open = (w: World) => Tree.open(w.cwd, w.env);
const T = "L0001";
const TOWN = ["schaller", "sommer", "wolny", "vlastiveda", "kneifl"];

/** A house of the tree in Moravia, its municipality's skeleton done. */
async function village(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  await w.ok(["place", "identify", T, "--lat", "49.3", "--lon", "17.0", "--jurisdiction", "district:Vyškov".normalize("NFD"), "--why", "podle matriky"], AGENT);
  await w.ok(["person", "add", "Ozubec /Lhoták/"]);
  for (const n of ["9", "14"]) {
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", n]);
    await w.ok(["house", "add", T, n], USER);
  }
}

const states = (w: World, id = "A0001") => houseSourceStates(open(w), findHouse(open(w), id));
const state = (w: World, ref: string, id = "A0001") => states(w, id).find((s) => s.ref === ref)?.state;
const refs = (w: World, ...of: string[]) => states(w).filter((s) => of.includes(s.state) && s.by !== "hand" && s.part !== "special").map((s) => s.ref);
const tasks = (w: World) => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin.startsWith("house:A"));
const alive = (w: World) => tasks(w).find((t) => ["open", "doing", "parked", "waiting"].includes(t.state));
const request = (w: World, ...args: string[]) => w.run(["house", "request", "A0001", ...args, "--yes", "--json"], USER);

/** The house's task alive done by an agent: what is said of its sources, its list, its look. */
async function research(w: World, passed: string[][], extra: string[][] = []): Promise<void> {
  const t = alive(w)!;
  await w.ok(["session", "start", t.id], AGENT);
  for (const q of ["adresní místo", "pomístní jména", "ortofoto"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
  for (const p of passed) await w.ok(["house", "add", "passed", "A0001", ...p], AGENT);
  for (const e of extra) await w.ok(e, AGENT);
  const closed = await w.run(["session", "close", "--done", "dům prošel", "--next", "další"], AGENT);
  assert.equal(closed.code, 0, closed.out + closed.err);
  assert.equal(open(w).get<Task>(t.id)!.state, "done");
}

/** The skeleton's task out of the way, the skeleton done. */
async function skeleton(w: World): Promise<void> {
  await w.ok(["house", "add", "passed", "--town", T, "--checklist", "--of", states(w).filter((s) => s.part === "town" && s.by !== "hand").map((s) => s.ref).join(","), "--what", "prošlo"], AGENT);
  const tree = open(w);
  for (const t of tree.list<Task>("task").filter((x) => x.origin === `house:town:${T}`)) await w.ok(["task", "drop", t.id, "--reason", "hotovo"], USER);
  const rec = open(w).list<House>("house").find((h) => h.town && h.place === T)!;
  const t2 = open(w);
  t2.withTreeLock(() => t2.put({ ...rec, done: "2026-10-02" }, { op: "house.town", targets: [rec.id], summary: "skeleton done" }));
}

const LOOK = [["house", "add", "look", "A0001", "--text", "přízemní dům", "--certainty", "medium"], ["house", "add", "look-check", "A0001", "--next", "none", "--text", "obrázek domu nikde"]];

test("with nothing said: a house not researched is all of it; then only what came, then what was left, then nothing", opts, async () => {
  const w = new World();
  try {
    await village(w);
    assert.deepEqual(planScope(open(w), [findHouse(open(w), "A0001")]), {});
    const shown = (await w.ok(["house", "sources", "A0001"], AGENT)).out;
    assert.match(shown, /\[ruian\]/u);
    assert.match(shown, /How they stand with A0001: not researched yet/u);

    // 1. not researched yet: every source, the house and its people, as ever
    const first = await request(w);
    assert.equal(first.code, 0, first.err);
    assert.equal(alive(w)!.scope, undefined);
    const brief = houseBrief(open(w), alive(w)!)!;
    assert.match(brief, /## Sources to go through \(the list is yours/u);
    assert.doesNotMatch(brief, /The scope of this task/u);
    await skeleton(w);
    const all = states(w).filter((s) => s.part === "house" && s.by !== "hand").map((s) => s.ref);
    const [part, closed, left, unsaid, ...rest] = all as [string, string, string, string, ...string[]];
    await research(
      w,
      [
        ["--of", part, "--what", "Kronika", "--found", "no", "--range", "part", "--years", "1800-1850"],
        ["--of", closed, "--what", "Rejstřík", "--unavailable"],
        ["--checklist", "--of", rest.join(","), "--left", left, "--what", "prošlo: ostatní"],
      ],
      LOOK,
    );
    const closedLine = open(w).get<House>("A0001")!.passed.find((p) => p.unavailable)!;
    assert.deepEqual([closedLine.what, closedLine.found, closedLine.of], ["Rejstřík – nešlo otevřít", undefined, [closed]]);
    assert.deepEqual([state(w, part), state(w, closed), state(w, left), state(w, unsaid), state(w, rest[0]!)], ["part", "unavailable", "left", "unknown", "read"]);

    // 2. what came since: the person's own source of its region, nothing else — the house alone
    assert.equal(alive(w), undefined);
    const own = await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "topography", "--what", "Kronika Lhoty", "--url", "https://example.org/kronika", "--by", "agent", "--json"], USER);
    assert.equal(own.code, 0);
    assert.equal(alive(w), undefined, "a source added opens no house (K4.1)");
    assert.equal(state(w, "cz-moravia:s1"), "new");
    // nothing said: what came and what was left at once, as the Strom app asks for it (K5.1, K5.4)
    const both = planScope(open(w), [findHouse(open(w), "A0001")]);
    assert.equal(both.scope!.kind, "chosen");
    assert.deepEqual([...both.scope!.sources!].sort(), [part, closed, left, "cz-moravia:s1"].sort());
    assert.deepEqual(planScope(open(w), [findHouse(open(w), "A0001")], { kind: "unpassed" }), both);
    const fresh = await request(w, "--scope", "new");
    assert.equal(fresh.code, 0, fresh.err);
    assert.deepEqual(alive(w)!.scope, { kind: "new", sources: ["cz-moravia:s1"] });
    assert.deepEqual(fresh.json.scope, alive(w)!.scope);
    const only = houseBrief(open(w), alive(w)!)!;
    assert.match(only, /only the sources that came since the research/u);
    assert.match(only, /\[cz-moravia:s1\] \(new since the research\)/u);
    assert.match(only, /The house only/u);
    assert.doesNotMatch(only, /never again|\[wolny\]/u);
    assert.equal(only.split("[cz-moravia:s1]").length, 2, "of the municipality and of the house: one line");
    assert.doesNotMatch(only, new RegExp(`\\[${part}\\]`, "u"));
    await research(w, [["--of", "s1", "--what", "Kronika Lhoty", "--found", "no", "--range", "whole"], ["--checklist", "--what", "prošlo"]]);
    assert.equal(state(w, "cz-moravia:s1"), "read");

    // 3. nothing new: what was left, read in part, not opened — never what nobody said how much of it was read
    const again = await request(w);
    assert.equal(again.code, 0, again.err);
    assert.equal(alive(w)!.scope!.kind, "rest");
    assert.deepEqual([...alive(w)!.scope!.sources!].sort(), [part, closed, left].sort());
    const more = houseBrief(open(w), alive(w)!)!;
    assert.match(more, new RegExp(`\\[${part}\\] \\(read in part: 1800–1850 — the rest of it\\)`, "u"));
    assert.match(more, new RegExp(`\\[${closed}\\] \\(did not open`, "u"));
    assert.match(more, new RegExp(`\\[${left}\\] \\(left the last time\\)`, "u"));

    // each of them said, or the task does not close
    const t = alive(w)!;
    await w.ok(["session", "start", t.id], AGENT);
    await w.ok(["house", "add", "passed", "A0001", "--checklist", "--of", `${part},${closed}`, "--what", "prošlo"], AGENT);
    const early = await w.run(["session", "close", "--done", "x", "--next", "y"], AGENT);
    assert.notEqual(early.code, 0);
    assert.match(early.out + early.err, new RegExp(`${left}: how each source of this task went`, "u"));
    await w.ok(["house", "add", "passed", "A0001", "--of", left, "--what", "Mapa", "--found", "no", "--range", "whole"], AGENT);
    for (const q of ["kronika", "rejstřík", "mapa"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
    await w.ok(["session", "close", "--done", "x", "--next", "y"], AGENT);
    assert.equal(open(w).get<Task>(t.id)!.state, "done");

    // 4. all of it gone through: said so, no task, what is not known is only counted
    const had = tasks(w).length;
    const none = await request(w);
    assert.equal(none.code, 0, none.err);
    assert.deepEqual([none.json.asked, none.json.reasonCode, none.json.none, none.json.unknown], [false, "house.complete", "complete", refs(w, "unknown").length]);
    assert.ok(none.json.unknown > 0);
    assert.equal(tasks(w).length, had);
    assert.equal(alive(w), undefined);
    const nothing = await request(w, "--scope", "new");
    assert.equal(nothing.json.none, "new");
  } finally {
    w.cleanup();
  }
});

test("the person's choice to the word: chosen, everything again, the house alone or its people; what is written stays", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w);
    await skeleton(w);
    const all = states(w).filter((s) => s.part === "house" && s.by !== "hand").map((s) => s.ref);
    await research(w, [["--checklist", "--of", all.join(","), "--what", "prošlo"]], [
      ...LOOK,
      ["house", "add", "location", "A0001", "--lat", "49.31", "--lon", "17.01", "--how", "today-number", "--certainty", "medium"],
      ["house", "add", "event", "A0001", "--kind", "other", "--date", "1790", "--text", "první zmínka"],
    ]);
    const was = open(w).get<House>("A0001")!;

    // chosen: these alone, by the numbers of the list; none unknown, none by hand
    assert.equal((await request(w, "--source", "nic")).code, 2);
    const hand = states(w).find((s) => s.by === "hand");
    if (hand) assert.equal((await request(w, "--source", hand.ref)).code, 2);
    assert.equal((await request(w, "--scope", "all", "--source", "wolny")).code, 2);
    assert.equal((await request(w, "--house-only", "--with-people")).code, 2);
    const chosen = await request(w, "--source", `wolny,${all[0]}`, "--with-people");
    assert.equal(chosen.code, 0, chosen.err);
    assert.deepEqual(alive(w)!.scope, { kind: "chosen", sources: ["wolny", all[0]], people: true });
    const brief = houseBrief(open(w), alive(w)!)!;
    assert.match(brief, /only the sources the person chose/u);
    assert.match(brief, /The house and its people/u);
    const listed = [...brief.matchAll(/^ {2}- \[([^\]]+)\]/gmu)].map((m) => m[1]);
    assert.deepEqual(listed.sort(), ["wolny", all[0]!].sort());

    // asked again before it is at work: the last word holds; nothing said leaves it
    await request(w, "--scope", "all");
    assert.equal(tasks(w).filter((t) => t.state === "open").length, 1);
    assert.deepEqual(alive(w)!.scope, { kind: "all" });
    await request(w);
    assert.deepEqual(alive(w)!.scope, { kind: "all" });
    const whole = houseBrief(open(w), alive(w)!)!;
    assert.match(whole, /every source again/u);
    assert.match(whole, /this time every source again, as if none was/u);
    assert.doesNotMatch(whole, /never again/u);
    for (const r of [...all, "wolny"]) assert.ok(whole.includes(`[${r}]`), r);

    // its agent writes nothing over what is there; beside it, yes — and its own again
    const t = alive(w)!;
    await w.ok(["session", "start", t.id], AGENT);
    const point = await w.run(["house", "add", "location", "A0001", "--lat", "49.4", "--lon", "17.1", "--how", "other", "--certainty", "high"], AGENT);
    assert.equal(point.code, 2);
    assert.match(point.err, /house add unknown A0001/u);
    assert.equal((await w.run(["house", "add", "look", "A0001", "--text", "patrový dům", "--certainty", "high"], AGENT)).code, 2);
    await w.ok(["house", "add", "unknown", "A0001", "--text", "Podle mapy stál dům jinde (49.4, 17.1) než zapsaná poloha."], AGENT);
    const beside = await w.ok(["house", "add", "event", "A0001", "--kind", "other", "--date", "1820", "--text", "přestavba", "--json"], AGENT);
    const over = (id: string) => w.run(["house", "add", "event", "A0001", "--kind", "other", "--date", "1821", "--text", "jinak", "--replaces", id], AGENT);
    const refused = await over(was.timeline[0]!.id);
    assert.equal(refused.code, 2);
    assert.match(refused.err, /written before this task/u);
    assert.equal((await over(beside.json.item)).code, 0);
    // at work: another scope is not taken
    const late = await request(w, "--source", "wolny");
    assert.equal(late.json.kept, true);
    assert.deepEqual(alive(w)!.scope, { kind: "all" });
    const now = open(w).get<House>("A0001")!;
    assert.deepEqual([now.location, now.look, now.timeline[0]], [was.location, was.look, was.timeline[0]]);
    // the person's own hand is not held back
    await w.ok(["house", "add", "location", "A0001", "--lat", "49.32", "--lon", "17.02", "--how", "other"], USER);
    assert.equal(open(w).get<House>("A0001")!.location!.lat, 49.32);
  } finally {
    w.cleanup();
  }
});

test("a guess gives way to a surer point of the same research; a point of this task is set right", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w);
    await skeleton(w);
    await research(w, [["--checklist", "--what", "prošlo"]], [...LOOK, ["house", "add", "location", "A0001", "--lat", "49.31", "--lon", "17.01", "--how", "other", "--certainty", "guess"]]);
    await request(w, "--scope", "all");
    await w.ok(["session", "start", alive(w)!.id], AGENT);
    const at = (lat: string, certainty: string) => w.run(["house", "add", "location", "A0001", "--lat", lat, "--lon", "17.01", "--how", "other", "--certainty", certainty], AGENT);
    assert.equal((await at("49.33", "guess")).code, 2);
    assert.equal((await at("49.34", "high")).code, 0);
    assert.equal((await at("49.35", "high")).code, 0);
    assert.equal(open(w).get<House>("A0001")!.location!.lat, 49.35);
  } finally {
    w.cleanup();
  }
});

test("the Strom app that says no scope and many houses at once: as before", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w);
    await skeleton(w);
    const all = states(w).filter((s) => s.part === "house" && s.by !== "hand").map((s) => s.ref);
    await research(w, [["--checklist", "--of", all.join(","), "--what", "prošlo"]], LOOK);
    assert.equal((await request(w)).json.asked, false);
    const app = await w.run(["house", "request", "A0001", "--yes", "--json"], { tty: true, env: { STROM_FOR_APP: "1" } });
    assert.equal(app.code, 0, app.err);
    assert.equal(app.json.asked, true);
    assert.equal(alive(w)!.scope, undefined);
    assert.match(houseBrief(open(w), alive(w)!)!, /gone through already \(never again\)/u);
    const many = await w.run(["house", "request", "A0001", "A0002", "--scope", "all", "--yes"], USER);
    assert.equal(many.code, 2);
  } finally {
    w.cleanup();
  }
});

test("an old house: what names its source in words, by its address or not at all is unknown, never read and never new", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w);
    await skeleton(w);
    await research(w, [["--what", "WOLNÝ sv. 2".normalize("NFD")], ["--checklist", "--what", "prošlo: adresní místo"]], LOOK);
    // its skeleton done with no task of it left: by its day
    assert.ok(!open(w).list<Task>("task").some((t) => t.origin === `house:town:${T}` && t.state === "done"));
    // as an older strom left it: no IDs anywhere
    const tree = open(w);
    tree.withTreeLock(() => {
      for (const h of tree.list<House>("house")) tree.put({ ...h, passed: h.passed.map(({ of, left, task, ...p }) => p) }, { op: "house.item", targets: [h.id], summary: "older" });
    });
    assert.deepEqual([...new Set(states(w).filter((s) => TOWN.includes(s.ref) || s.part === "house").map((s) => s.state))], ["unknown"]);
    const none = await request(w);
    assert.equal(none.json.none, "complete");
  } finally {
    w.cleanup();
  }
});

test("lists of one region joined: what a house was gone through by under the old numbers is known under the new ones", opts, async () => {
  const w = new World();
  try {
    await towns(w, ["Podkarpackie", "Podkarpatské"]);
    const books = { kind: "topography" as const, by: "agent" as const };
    lists(w, {
      L0001: [list("pl-podkarpackie", "Podkarpackie", { done: "2026-11-02", sources: [src("s1", { ...books, what: "Mapy", url: "https://example.org/a" })] })],
      L0002: [list("pl-podkarpatske", "Podkarpatské", { done: "2026-11-05", sources: [src("s1", { ...books, what: "Kroniky", url: "https://example.org/b" }), src("s2", { ...books, what: "Mapy", url: "https://example.org/a" })] })],
    });
    const h = open(w).list<House>("house").find((x) => !x.town && x.place === "L0002")!;
    const t = open(w);
    const line = (id: string, of: string, extent: "whole" | "part") => ({ id, what: "x", of: [of], range: { extent }, origin: "research" as const, at: "2026-11-06" });
    update<House>(t, h.id, "house", (x) => ({ ...x, passed: [line("p1", "pl-podkarpatske:s1", "whole"), line("p2", "pl-podkarpatske:s2", "part")] }), { op: "house.item", summary: "x" });
    seeded(w, [{ key: "pl-podkarpackie", state: "done" }, { key: "pl-podkarpatske", state: "done" }]);
    await on(w);
    const one = regionLists(open(w)).find((l) => l.key.startsWith("pl-podkarpa"))!;
    assert.equal(one.sources.length, 2);
    const of = (what: string) => states(w, h.id).find((s) => s.ref === `${one.key}:${one.sources.find((x) => x.what === what)!.id}`)?.state;
    assert.deepEqual([of("Kroniky"), of("Mapy")], ["read", "part"]);
  } finally {
    w.cleanup();
  }
});

test("a source strom ships later than its first list says the day it came", () => {
  const raw = JSON.parse(fs.readFileSync(new URL("../../assets/housesources.json", import.meta.url), "utf8")) as object;
  const found: { id: string; added?: string }[] = [];
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== "object") return;
    const o = x as Record<string, unknown>;
    if (typeof o.id === "string" && typeof o.what === "string") found.push(o as { id: string; added?: string });
    Object.values(o).forEach(walk);
  };
  walk(raw);
  // the first list and what is on every country's: a source not among them needs its day ("added"), else a house
  // researched before never learns of it
  const first = ["topography", "fieldnames", "web", "pictures", "maps", "address", "ortho", "skeleton", "local", "registers", "same-kind", "water", "craft", "commons-near", "wikidata", "aerial", "material", "sources", "panorama", "schaller", "sommer", "geonames", "monuments", "sheets", "ruian", "zabaged", "sketch", "mills", "old-pictures", "ortho-cut", "ortho-1950", "franziszeum", "hofnamen", "haeuserbuch", "urkataster"];
  const none = [...new Set(found.filter((x) => !x.added).map((x) => x.id))].filter((id) => !first.includes(id));
  assert.deepEqual(none, []);
  for (const x of found) if (x.added) assert.match(x.added, /^2026-\d\d-\d\d$|^20(?:2[7-9]|[3-9]\d)-\d\d-\d\d$/u);
});

test("what a line of its own says of a source holds over the list that only names it at the end (spec 211 U4)", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w);
    await skeleton(w);
    const all = states(w).filter((s) => s.part === "house" && s.by !== "hand").map((s) => s.ref);
    const [closed, part, ...rest] = all as [string, string, ...string[]];
    await research(w, [
      ["--of", closed, "--what", "Rejstřík", "--unavailable"],
      ["--of", part, "--what", "Kronika", "--found", "no", "--range", "part", "--years", "1800-1850"],
      ["--checklist", "--of", all.join(","), "--what", "prošlo"],
    ], LOOK);
    assert.deepEqual([state(w, closed), state(w, part), state(w, rest[0]!)], ["unavailable", "part", "read"]);
    // the next task goes through them again: its list names one, a line of its own says the other
    await request(w);
    assert.deepEqual([...alive(w)!.scope!.sources!].sort(), [closed, part].sort());
    await research(w, [["--of", part, "--what", "Kronika", "--found", "no", "--range", "whole"], ["--checklist", "--of", `${closed},${part}`, "--what", "prošlo"]]);
    assert.deepEqual([state(w, closed), state(w, part)], ["read", "read"]);
  } finally {
    w.cleanup();
  }
});

test("a research of some sources alone looked at no other: what came and was not chosen stays new (spec 211 U4)", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w);
    await skeleton(w);
    await research(w, [["--checklist", "--what", "prošlo"]], LOOK);
    for (const n of ["Kronika Lhoty", "Paměti Lhoty"]) await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "topography", "--what", n, "--url", `https://example.org/${n.slice(0, 4)}`, "--by", "agent"], USER);
    assert.deepEqual(refs(w, "new").sort(), ["cz-moravia:s1", "cz-moravia:s2"]);
    await request(w, "--source", "cz-moravia:s1");
    await research(w, [["--of", "cz-moravia:s1", "--what", "Kronika Lhoty", "--found", "no", "--range", "whole"]]);
    assert.deepEqual([state(w, "cz-moravia:s1"), state(w, "cz-moravia:s2")], ["read", "new"]);
    assert.equal((await request(w)).code, 0);
    assert.deepEqual(alive(w)!.scope, { kind: "new", sources: ["cz-moravia:s2"] });

    // the first research of all with the sources chosen: nobody looked at the others
    const other = () => tasks(w).find((t) => t.subject.includes("A0002") && t.state === "open");
    await w.ok(["house", "request", "A0002", "--source", "cz-moravia:s1", "--yes"], USER);
    const t = other()!;
    assert.equal(t.scope!.kind, "chosen");
    const tree = open(w);
    tree.withTreeLock(() => update<Task>(tree, t.id, "task", (x) => ({ ...x, state: "done" as const }), { op: "task.close", summary: "test" }));
    const left = states(w, "A0002").filter((s) => s.by !== "hand" && s.part === "house" && s.ref !== "cz-moravia:s1");
    assert.ok(left.length > 0);
    assert.deepEqual([...new Set(left.map((s) => s.state))], ["new"]);
    assert.equal(state(w, "cz-moravia:s1", "A0002"), "unknown");
  } finally {
    w.cleanup();
  }
});

test("houses that share a task not begun yet: one asked for again with a scope leaves the others as they were asked for (spec 211 U4)", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await request(w, "--with", "A0002");
    const shared = alive(w)!;
    assert.deepEqual([shared.subject, shared.houses, shared.scope], [["A0001", "A0002"], ["A0002"], undefined]);
    // the task's own house: it stays, the other gets one of its own
    const first = await request(w, "--source", "ruian");
    assert.equal(first.code, 0, first.err);
    const now = tasks(w).filter((t) => t.state === "open");
    const [a, b] = ["A0001", "A0002"].map((h) => now.find((t) => t.subject.includes(h))!) as [Task, Task];
    assert.equal(now.length, 2);
    assert.deepEqual([a.id, a.subject, a.houses, a.scope], [shared.id, ["A0001"], undefined, { kind: "chosen", sources: ["ruian"], people: true }]);
    assert.deepEqual([b.subject, b.houses, b.scope, b.origin], [["A0002"], undefined, undefined, "house:A0002"]);
    assert.ok(b.asked);
    assert.match(a.what, /9/u);
    assert.doesNotMatch(a.what, /14/u);
    assert.match(b.what, /14/u);
    // the one that goes with it: that one apart, the task's own house as it was
    const v = new World();
    try {
      await village(v);
      await request(v, "--with", "A0002");
      const was = alive(v)!;
      const second = await v.run(["house", "request", "A0002", "--source", "ruian", "--yes", "--json"], USER);
      assert.equal(second.code, 0, second.err);
      const kept = open(v).get<Task>(was.id)!;
      assert.deepEqual([kept.subject, kept.houses, kept.scope], [["A0001"], undefined, undefined]);
      const its = open(v).get<Task>(second.json.task)!;
      assert.deepEqual([its.subject, its.scope], [["A0002"], { kind: "chosen", sources: ["ruian"], people: true }]);
      assert.doesNotMatch((await v.ok(["doctor"], USER)).out, /unknown field/u);
    } finally {
      v.cleanup();
    }
  } finally {
    w.cleanup();
  }
});
