// The lists of one region written as one (spec 209 K4.4): ended by force at whichever file, the next start brings it to its
// end — one list, one task alive, what a task renews still of the municipalities it was made for; also what
// 1.48.0-beta.2 left, which wrote it one record after the other. What the person left out stays out however the other list
// says it, two copies of one list are read and written as one. On a fixed clock; made-up data only.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { inLists, ownItems, regionLists, regionRows, shippedSources } from "../../src/core/regionsources.ts";
import type { House, HouseRegion, Task } from "../../src/core/model.ts";
import { update } from "../../src/core/records.ts";
import { AGENT, list, lists, on, open, raise, records, regionTasks, seeded, src, tasks, towns, USER } from "./house-regions-join.helpers.ts";

let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());
const opts = { skip: !hasGit, timeout: 240_000 };
const SRC = path.resolve(import.meta.dirname, "../../src");
const NEW = "pl-podkarpackie";
const OLD = "pl-karpatenvorland";

const gap = (id: string, place: string) => ({ id, origin: "research" as const, at: "2026-11-04", place, why: `chybí ${place}` });
/** Two lists of one region made, each with a gap under the same number, a task for each; written as a strom before did, committed. */
async function two(w: World, committed = true): Promise<void> {
  await towns(w, ["Podkarpackie", "Karpatenvorland"]);
  const cards = { kind: "pictures" as const, what: "Pohlednice", url: "https://lhota.example.org/pohlednice", by: "agent" as const };
  lists(w, {
    L0001: [list(NEW, "Podkarpackie", { done: "2026-11-04", gaps: [gap("e1", "L0001")], sources: [src("s1", cards)] })],
    L0002: [list(OLD, "Karpatenvorland", { done: "2026-11-05", gaps: [gap("e1", "L0002")], sources: [src("s1", { ...cards, what: "Pohlednice · Лхота", url: "https://lhota.example.org/jinde" })] })],
  });
  seeded(w, [{ key: NEW, refresh: { gaps: ["e1"] } }, { key: OLD, refresh: { gaps: ["e1"] }, asked: "2026-11-06" } as never]);
  if (committed) commit(w, "an older strom");
}
const commit = (w: World, message: string) => {
  const t = open(w);
  t.withTreeLock(() => void t.commit(message));
};
const kept = (w: World) => open(w).list<House>("house").flatMap((h) => h.regions ?? []);
const live = (w: World) => regionTasks(w).filter((t) => !["done", "dropped"].includes(t.state));
/** One list with what both said, one task alive that renews the gaps of both by their municipalities; the next starts write nothing. */
function whole(w: World, at: string): void {
  raise(w);
  assert.deepEqual(kept(w).map((l) => [l.key, l.done, l.was, l.sources.map((s) => s.what), l.gaps?.map((g) => g.place)]), [[NEW, "2026-11-05", [OLD], ["Pohlednice", "Pohlednice · Лхота"], ["L0001", "L0002"]]], at);
  const l = kept(w)[0]!;
  assert.deepEqual(live(w).map((t) => [t.origin, (t.refresh?.gaps ?? []).map((id) => l.gaps!.find((g) => g.id === id)?.place).toSorted()]), [[`house-region:${OLD}`, ["L0001", "L0002"]]], at);
  assert.match(regionTasks(w).find((t) => t.state === "dropped")!.result ?? "", /^Totéž území jako /u, at);
  const once = records(w);
  raise(w);
  assert.equal(records(w), once, at);
}

test("joined and ended by force before any of its files: whole after the next start, or not begun and done then", opts, async () => {
  const w = new World();
  try {
    await two(w);
    const start = path.join(w.home, "start");
    fs.cpSync(w.cwd, start, { recursive: true });
    const code = (at: number) => `
      import fs from "node:fs";
      import { syncBuiltinESMExports } from "node:module";
      const { Tree } = await import(${JSON.stringify(path.join(SRC, "core/tree.ts"))});
      const { raiseHouseTasks } = await import(${JSON.stringify(path.join(SRC, "core/houseauto.ts"))});
      const real = fs.renameSync;
      let n = 0;
      fs.renameSync = (a, b) => {
        if (++n === ${at}) { fs.writeSync(1, String(b)); process.kill(process.pid, "SIGKILL"); }
        return real(a, b);
      };
      syncBuiltinESMExports();
      const tree = Tree.open(process.cwd(), process.env);
      tree.withTreeLock(() => { raiseHouseTasks(tree); tree.commit("start"); });`;
    const files: string[] = [];
    for (let at = 1; ; at++) {
      assert.ok(at < 60);
      fs.rmSync(w.cwd, { recursive: true, force: true });
      fs.cpSync(start, w.cwd, { recursive: true });
      const r = spawnSync(process.execPath, ["--input-type=module", "-e", code(at)], { cwd: w.cwd, env: { ...process.env, ...w.env, ...clock.env } as NodeJS.ProcessEnv, encoding: "utf8" });
      assert.ok(r.signal === "SIGKILL" || r.status === 0, r.stderr);
      const file = path.basename(r.stdout.replaceAll("\\", "/"));
      whole(w, `${at}: ${file || "to its end"}`);
      if (r.signal !== "SIGKILL") break;
      files.push(file);
    }
    for (const f of ["A0003.json", "A0004.json", "T0001.json", "T0002.json"]) assert.ok(files.includes(f), `${f} of ${files.join(" ")}`);
  } finally {
    w.cleanup();
  }
});

/** What 1.48.0-beta.2 wrote when it joined the two, each record its own operation, ended after so many of them. */
function beta2(w: World, steps: number): void {
  const t = open(w);
  const [to, from] = [NEW, OLD].map((key) => t.list<House>("house").find((h) => h.regions?.some((r) => r.key === key))!);
  const each = [
    () => update<House>(t, to!.id, "house", (h) => {
      const [l, o] = [h.regions![0]!, from!.regions![0]!];
      return { ...h, regions: [{ ...l, names: [o.name], was: [OLD], done: "2026-11-05", sources: [...l.sources, { ...o.sources[0]!, id: "s2" }], gaps: [...l.gaps!, { ...o.gaps![0]!, id: "e2" }] }] };
    }, { op: "house.region", summary: `${to!.id} ${NEW} joined with ${OLD}` }),
    () => update<House>(t, from!.id, "house", (h) => ({ ...h, regions: [] }), { op: "house.region", summary: `${from!.id} ${OLD} joined to ${NEW}` }),
    () => update<Task>(t, "T0001", "task", (x) => ({ ...x, state: "dropped", result: "Totéž území jako Podkarpackie." }), { op: "task.drop", summary: `T0001 dropped: one region with ${NEW}, its task or its list holds` }),
    () => update<Task>(t, "T0002", "task", (x) => ({ ...x, refresh: { gaps: ["e2", "e1"] } }), { op: "task.edit", summary: `T0002: what it renews, in the list of ${NEW}` }),
  ];
  t.withTreeLock(() => each.slice(0, steps).forEach((f) => f()));
}

test("what 1.48.0-beta.2 left when it was ended by force after any of its writes is brought to its end, committed since or not", opts, async () => {
  const w = new World();
  try {
    await two(w);
    const start = path.join(w.home, "start");
    fs.cpSync(w.cwd, start, { recursive: true });
    for (const steps of [1, 2, 3, 4])
      for (const committed of [false, true]) {
        fs.rmSync(w.cwd, { recursive: true, force: true });
        fs.cpSync(start, w.cwd, { recursive: true });
        beta2(w, steps);
        if (committed) commit(w, "the next command of beta.2");
        const at = `after ${steps}${committed ? ", committed" : ""}`;
        if (steps === 4) {
          const once = records(w);
          raise(w);
          assert.equal(records(w), once, `${at}: whole already, nothing written`);
        }
        whole(w, at);
      }
  } finally {
    w.cleanup();
  }
});

test("the log of 1.48.0-beta.2 says a task was set right and its record was not written: what the record says counts", opts, async () => {
  const w = new World();
  try {
    await two(w);
    beta2(w, 3);
    const file = path.join(w.cwd, "data", "tasks", "T0002.json");
    const before = fs.readFileSync(file, "utf8");
    const t = open(w);
    t.withTreeLock(() => void update<Task>(t, "T0002", "task", (x) => ({ ...x, refresh: { gaps: ["e2", "e1"] } }), { op: "task.edit", summary: `T0002: what it renews, in the list of ${NEW}` }));
    fs.writeFileSync(file, before);
    whole(w, "the log alone");
  } finally {
    w.cleanup();
  }
});

test("the part of a task 1.48.0-beta.2 dropped and nobody took over is told again when the other one is closed since", opts, async () => {
  const w = new World();
  try {
    await two(w);
    beta2(w, 3);
    const t = open(w);
    t.withTreeLock(() => void update<Task>(t, "T0002", "task", (x) => ({ ...x, state: "done", result: "x" }), { op: "task.done", summary: "T0002 done" }));
    raise(w);
    const at = (x: Task) => x.refresh?.gaps ?? [];
    assert.deepEqual(at(regionTasks(w).find((x) => x.id === "T0001")!), []);
  } finally {
    w.cleanup();
  }
});

test("half joined by 1.48.0-beta.2: a task somebody touched since stays theirs; the numbers of a list the history does not have: all that is left to look for", opts, async () => {
  const w = new World();
  try {
    await two(w, false);
    beta2(w, 2);
    for (const at = Date.now(); Date.now() < at + 3; );
    const t = open(w);
    t.withTreeLock(() => void update<Task>(t, "T0001", "task", (x) => ({ ...x, priority: 2 }), { op: "task.edit", summary: "T0001 priority" }));
    raise(w);
    const now = Object.fromEntries(regionTasks(w).map((x) => [x.id, x]));
    assert.deepEqual([now.T0001!.state, now.T0002!.state], ["open", "dropped"], "one alive: the touched one");
    const v = new World();
    try {
      await two(v, false);
      beta2(v, 2);
      raise(v);
      whole(v, "no history of the old list");
    } finally {
      v.cleanup();
    }
  } finally {
    w.cleanup();
  }
});

const OFF = { at: "2026-11-05", by: "user" as const, why: "jen reklamy" };
test("left out by the person: out in the joined list too, however the other list says it and whichever way they are joined; what the person saw and kept beside it stays", opts, async () => {
  const site = { kind: "cadastre" as const, url: "https://mapy.example.org/kat", by: "agent" as const };
  const theirs = [src("s1", { ...site, what: "Katastr", off: OFF }), src("s2", { kind: "topography", what: "Popis kraje", by: "hand", off: OFF }), src("s3", { kind: "pictures", what: "Pohlednice", url: site.url, by: "agent" })];
  const agents = [
    src("s1", { ...site, url: "http://www.mapy.example.org/kat/", what: "Старі карти", opened: "2026-11-06" }),
    src("s2", { kind: "topography", what: "POPIS  kraje".normalize("NFD"), years: "1850", by: "agent", opened: "2026-11-06" }),
    src("s3", { kind: "cadastre", what: "Jiné mapy", url: "https://jinde.example.org/kat", by: "agent" }),
  ];
  for (const turned of [false, true]) {
    const w = new World();
    try {
      await towns(w, ["Podkarpackie", "Karpatenvorland"]);
      const [a, b] = turned ? [agents, theirs] : [theirs, agents];
      lists(w, { L0001: [list(NEW, "Podkarpackie", { done: "2026-11-04", sources: a })], L0002: [list(OLD, "Karpatenvorland", { done: "2026-11-05", sources: b })] });
      await on(w);
      const l = regionLists(open(w))[0]!;
      const used = (["town", "house", "look"] as const).flatMap((p) => ownItems(l, p).map((x) => x.what));
      assert.deepEqual([...new Set(used)].toSorted(), ["Jiné mapy", "Pohlednice"], `turned ${turned}: the same kind at the same address or in the same words is out, nothing else`);
      assert.ok(l.sources.filter((s) => s.off).every((s) => s.off!.by === "user" && s.off!.why === OFF.why));
      assert.equal(l.sources.length, 6, "what each said of it is there");
    } finally {
      w.cleanup();
    }
  }
  // two at one address in the person's own list, one of them left out: the other was seen and stays
  const w = new World();
  try {
    await towns(w, ["Podkarpackie", "Karpatenvorland"]);
    const both = [src("s1", { ...site, what: "Katastr", off: OFF }), src("s2", { ...site, what: "Katastr, přehled" })];
    lists(w, { L0001: [list(NEW, "Podkarpackie", { sources: both })], L0002: [list(OLD, "Karpatenvorland", { sources: [src("s1", { ...site, what: "Katastr, přehled" }), src("s2", { ...site, what: "Mapy" })] })] });
    await on(w);
    assert.deepEqual(regionLists(open(w))[0]!.sources.map((s) => [s.what, !!s.off]), [["Katastr", true], ["Katastr, přehled", false], ["Mapy", true]]);
  } finally {
    w.cleanup();
  }
});

test("an address left out by the person is not written again by an agent, though the list has it once more under another kind: refused with the reason, the other row as it was; what the person kept stays usable", opts, async () => {
  const url = "https://mapy.example.org/kat";
  const w = new World();
  try {
    await towns(w, ["Podkarpackie", "Karpatenvorland"]);
    lists(w, {
      L0001: [list(NEW, "Podkarpackie", { done: "2026-11-04", sources: [src("s1", { kind: "cadastre", what: "Katastr", url, by: "agent" })] })],
      L0002: [list(OLD, "Karpatenvorland", { done: "2026-11-05", sources: [src("s1", { kind: "pictures", what: "Pohlednice", url, by: "agent", off: OFF })] })],
    });
    raise(w);
    const sources = () => regionLists(open(w))[0]!.sources;
    const add = (kind: string, what: string, how: object = AGENT) => w.run(["house", "sources", "add", "--region", NEW, "--kind", kind, "--what", what, "--by", "hand", "--url", "http://www.mapy.example.org/kat/"], how);
    const before = sources();
    assert.deepEqual(before.map((s) => [s.kind, !!s.off]), [["cadastre", false], ["pictures", true]]);
    // under the kind left out, or a third one: the address is the one left out
    for (const kind of ["pictures", "topography"]) {
      const no = await add(kind, "Obrázky".normalize("NFD"));
      assert.equal(no.code, 2, kind);
      assert.match(no.err, /Pohlednice.*mapy\.example\.org\/kat.*left out.*the person's word/u);
      assert.deepEqual(sources(), before, kind);
    }
    // what stands beside it is said anew as before
    const kept = await add("cadastre", "Katastr, 2. vydání");
    assert.equal(kept.code, 0, kept.err);
    assert.deepEqual(sources().map((s) => [s.id, s.kind, s.what, !!s.off]), [["s1", "cadastre", "Katastr, 2. vydání", false], ["s2", "pictures", "Pohlednice", true]]);
    // the person takes back their own, never writing over the other
    assert.equal((await add("pictures", "Pohlednice kraje", USER)).code, 0);
    assert.deepEqual(sources().map((s) => [s.id, s.kind, s.what, !!s.off]), [["s1", "cadastre", "Katastr, 2. vydání", false], ["s2", "pictures", "Pohlednice kraje", false]]);
    // two of one kind there, one of them left out: the one kept by its own words alone
    lists(w, { L0001: [list(NEW, "Podkarpackie", { sources: [src("s1", { kind: "cadastre", what: "Katastr", url, by: "agent", off: OFF }), src("s2", { kind: "cadastre", what: "Katastr, přehled", url, by: "agent" })] })], L0002: [] });
    const two = sources();
    for (const what of ["Katastr", "Mapy"]) assert.equal((await add("cadastre", what)).code, 2, what);
    assert.deepEqual(sources(), two);
    assert.equal((await add("cadastre", "Katastr,  PŘEHLED".normalize("NFD"))).code, 0);
    assert.deepEqual(sources().map((s) => [s.id, !!s.off, s.by]), [["s1", true, "agent"], ["s2", false, "hand"]]);
    // in the same words both: the one kept
    lists(w, { L0001: [list(NEW, "Podkarpackie", { sources: [src("s1", { kind: "cadastre", what: "Katastr", url, by: "agent", off: OFF }), src("s2", { kind: "cadastre", what: "Katastr", url, by: "agent" })] })], L0002: [] });
    assert.equal((await add("cadastre", "Katastr")).code, 0);
    assert.deepEqual(sources().map((s) => [s.id, !!s.off, s.by]), [["s1", true, "agent"], ["s2", false, "hand"]]);
  } finally {
    w.cleanup();
  }
});

test("a shipped source left out by the person: its address is not written by an agent as a source of the region's own either; one that stands and the person's own word as before", opts, async () => {
  const key = "pl-malopolskie";
  const address = (where = "") => /^[^\s/]+\.[^\s]+$/u.test(where);
  const [item, other] = shippedSources(key).map((x) => x.item).filter((x) => x.kind && address(x.where));
  const worded = shippedSources(key).map((x) => x.item).find((x) => x.kind && x.where && !address(x.where))!;
  assert.ok(item && other && worded, "shipped sources with an address, and one in words");
  const w = new World();
  try {
    await towns(w, ["Małopolskie"]);
    const sources = () => regionLists(open(w))[0]?.sources ?? [];
    const add = (kind: string, what: string, url: string | undefined, how: object = AGENT) => w.run(["house", "sources", "add", "--region", key, "--kind", kind, "--what", what, "--by", "hand", ...(url ? ["--url", url] : [])], how);
    for (const x of [item, worded]) await w.ok(["house", "sources", "mark", x.id, "--region", key, "--off", "není k věci"], USER);
    const before = sources();
    assert.deepEqual(before.map((s) => [s.of, s.off?.by]), [[item.id, "user"], [worded.id, "user"]]);
    // under its kind or another one, however the address is written
    for (const [kind, url] of [[item.kind!, `https://${item.where!}`], ["numbering", `http://www.${item.where!.replace(/^www\./u, "")}/`]] as const) {
      const no = await add(kind, "Po svém · Лхота".normalize("NFD"), url);
      assert.equal(no.code, 2, `${kind} ${no.out}`);
      assert.ok(no.err.includes(`${item.id} "${item.what}", ${item.where} (left out): the person's word`), no.err);
      assert.deepEqual(sources(), before, kind);
    }
    // the one with no address: in its words
    const no = await add(worded.kind!, worded.what.toUpperCase().normalize("NFD"), undefined);
    assert.equal(no.code, 2, no.out);
    assert.match(no.err, /\(left out\): the person's word/u);
    assert.deepEqual(sources(), before);
    // a shipped one that stands: a source of the region's own beside it, as before
    const beside = await add(other.kind!, "Vedle dodávaného", `https://${other.where!}`);
    assert.equal(beside.code, 0, beside.err);
    assert.deepEqual(sources().slice(2).map((s) => [s.of, s.what]), [[undefined, "Vedle dodávaného"]]);
    // the person's own: written, the shipped one left out still
    const own = await add(item.kind!, "Vlastní slova", `https://${item.where!}`, USER);
    assert.equal(own.code, 0, own.err);
    assert.deepEqual(sources().map((s) => [s.of, s.what, !!s.off]), [[item.id, undefined, true], [worded.id, undefined, true], [undefined, "Vedle dodávaného", false], [undefined, "Vlastní slova", false]]);
    // corrected before it was left out: the address it had on the list then
    await w.ok(["house", "sources", "add", "--region", key, "--of", other.id, "--url", "https://mapy.example.org/nove"], USER);
    await w.ok(["house", "sources", "mark", other.id, "--region", key, "--off", "není k věci"], USER);
    assert.equal((await add("numbering", "Jinak", "https://mapy.example.org/nove/")).code, 2);
    // what the agent wrote before and the person kept stays usable; taken back in, nothing is refused
    await w.ok(["house", "sources", "mark", other.id, "--region", key, "--on"], USER);
    assert.equal((await add("numbering", "Jinak", "https://mapy.example.org/nove/")).code, 0);
    await w.ok(["house", "sources", "mark", other.id, "--region", key, "--off", "není k věci"], USER);
    const kept = await add("numbering", "Jinak, 2. vydání", "https://mapy.example.org/nove");
    assert.equal(kept.code, 0, kept.err);
    assert.equal(sources().filter((s) => s.kind === "numbering").length, 1);
  } finally {
    w.cleanup();
  }
});

test("left out by the person under the other name: a shipped source at that address is out too, with a word of the research of it or none; two ways to set it right both stay", opts, async () => {
  const item = shippedSources("pl-malopolskie").map((x) => x.item).find((x) => x.kind && /^[^\s/]+\.[^\s]+$/u.test(x.where ?? ""))!;
  assert.ok(item, "a shipped source with an address");
  for (const said of [undefined, src("s1", { of: item.id, opened: "2026-11-06" }), src("s1", { of: item.id, what: "Nově popsáno", opened: "2026-11-06" })]) {
    const w = new World();
    try {
      await towns(w, ["Malopolsko", "Małopolskie"]);
      lists(w, {
        L0001: [list("pl-malopolsko", "Malopolsko", { done: "2026-11-05", sources: [src("s1", { kind: item.kind!, what: "Po svém", url: `https://${item.where!}`, by: "agent", off: OFF })] })],
        L0002: [list("pl-malopolskie", "Małopolskie", { done: "2026-11-05", sources: said ? [said] : [] })],
      });
      await on(w);
      const l = regionLists(open(w))[0]!;
      assert.equal(l.key, "pl-malopolskie");
      assert.equal(regionRows(l.key, l).rows.find((r) => r.id === item.id)!.off?.by, "user", JSON.stringify(said) ?? "nothing said of it");
      assert.equal(inLists(item, [l]), undefined);
      assert.ok(l.sources.every((s) => s.off), JSON.stringify(l.sources));
    } finally {
      w.cleanup();
    }
  }
  const w = new World();
  try {
    await towns(w, ["Małopolskie", "Małopolskie"]);
    const at = (what: string, o = {}) => src("s1", { of: item.id, what, ...o });
    lists(w, { L0001: [list("pl-malopolskie", "Małopolskie", { sources: [at("Jedním způsobem")] })], L0002: [list("pl-malopolskie", "Małopolskie", { sources: [at("Druhým způsobem", { off: OFF })] })] });
    await on(w);
    const l = regionLists(open(w))[0]!;
    assert.deepEqual(l.sources.map((s) => [s.of === item.id, s.what, !!s.off]), [[true, "Jedním způsobem", true], [false, "Druhým způsobem", true]]);
  } finally {
    w.cleanup();
  }
});

test("one list kept at two municipalities, each with something of its own: read as one, written as one at the next start or change, nothing of either lost", opts, async () => {
  const site = { kind: "cadastre" as const, url: "https://mapy.example.org/kat", by: "agent" as const };
  const copies = (key: string, name: string): Record<string, HouseRegion[]> => ({
    L0001: [list(key, name, { done: "2026-11-04", gaps: [gap("e1", "L0001")], sources: [src("s1", { ...site, what: "Katastr" }), src("s2", { kind: "pictures", what: "Pohlednice", by: "hand" })] })],
    L0002: [list(key, name, { done: "2026-11-05", names: ["Lhotecko"], gaps: [gap("e1", "L0002")], sources: [src("s1", { ...site, what: "Katastr, 2. vydání", years: "1850", opened: "2026-11-05" }), src("s2", { kind: "pictures", what: "Pohlednice", by: "hand", off: OFF })] })],
  });
  const all = (l: HouseRegion) => [l.done, l.sources.map((s) => [s.what, s.years, s.opened, !!s.off]), l.gaps!.map((g) => g.place)];
  const want = ["2026-11-05", [["Katastr", undefined, undefined, false], ["Pohlednice", undefined, undefined, true], ["Katastr, 2. vydání", "1850", "2026-11-05", false]], ["L0001", "L0002"]];
  for (const key of [NEW, OLD]) {
    const w = new World();
    try {
      await towns(w, ["Podkarpackie", key === NEW ? "Podkarpackie" : "Karpatenvorland"]);
      lists(w, copies(key, key === NEW ? "Podkarpackie" : "Karpatenvorland"));
      seeded(w, [{ key, refresh: { gaps: ["e1"] } }]);
      assert.deepEqual(all(regionLists(open(w))[0]!), want, "as it is read");
      assert.equal(kept(w).length, 2);
      // a change of the list before any start: of what is shown, the copies one with it
      const pick = regionLists(open(w))[0]!.sources[2]!.id;
      await w.ok(["house", "sources", "mark", pick, "--region", key, "--off", "x"], USER);
      await w.ok(["house", "sources", "mark", pick, "--region", key, "--on"], USER);
      assert.equal(kept(w).length, 1);
      raise(w);
      const l = kept(w)[0]!;
      assert.deepEqual(all(l), want);
      assert.ok(l.names?.includes("Lhotecko"));
      assert.deepEqual(live(w).map((t) => t.refresh!.gaps!.map((id) => l.gaps!.find((g) => g.id === id)!.place)), [["L0001", "L0002"]], "what a task renews is not told by one copy alone");
      const once = records(w);
      raise(w);
      assert.equal(records(w), once);
    } finally {
      w.cleanup();
    }
  }
  // the copies of the list that is joined, the old key first by its record
  const w = new World();
  try {
    await towns(w, ["Karpatenvorland", "Karpatenvorland", "Podkarpackie"]);
    lists(w, { ...copies(OLD, "Karpatenvorland"), L0003: [list(NEW, "Podkarpackie")] });
    await on(w);
    assert.equal(kept(w).length, 1);
    assert.equal(kept(w)[0]!.key, NEW);
    assert.deepEqual(all(kept(w)[0]!), want);
  } finally {
    w.cleanup();
  }
});

test("of the two commands for a name of two regions one is run: the other says it is one already and tells to join nothing", opts, async () => {
  const w = new World();
  try {
    await towns(w, ["Dolní Slezsko", "Horní Slezsko"]);
    lists(w, {
      L0001: [list("pl-polske-slezsko", "Polské Slezsko", { done: "2026-11-05" }), list("pl-lower-silesia", "Dolní Slezsko", { id: "g2", done: "2026-11-05" })],
      L0002: [list("pl-upper-silesia", "Horní Slezsko", { done: "2026-11-05" })],
    });
    const shown = (await w.ok(["house", "sources", "--json"], AGENT)).json.apart as { key: string; join: string[] }[];
    const both = shown.find((a) => a.key === "pl-polske-slezsko")!.join;
    assert.deepEqual(both.toSorted(), ["pl-polske-slezsko --same-as pl-lower-silesia", "pl-polske-slezsko --same-as pl-upper-silesia"]);
    const run = (join: string) => w.run(["house", "sources", "region", ...join.split(" ")], AGENT);
    assert.equal((await run(both.find((x) => x.endsWith("lower-silesia"))!)).code, 0);
    const before = records(w);
    const other = await run(both.find((x) => x.endsWith("upper-silesia"))!);
    assert.notEqual(other.code, 0);
    assert.match(other.err, /pl-polske-slezsko is joined with pl-lower-silesia \(Dolní Slezsko\) already/u);
    assert.doesNotMatch(other.err + other.out, /--same-as/u);
    // the one that was run: nothing to do, said so; by its name too
    for (const again of [["pl-polske-slezsko", "--same-as", "pl-lower-silesia"], ["Polské Slezsko".normalize("NFD"), "--same-as", "pl-lower-silesia"], ["pl-lower-silesia", "--same-as", "pl-polske-slezsko"]]) {
      const r = await w.ok(["house", "sources", "region", ...again], AGENT);
      assert.match(r.out, /pl-lower-silesia Dolní Slezsko: one region already/u);
    }
    // two regions strom ships are never told to be joined
    const two = await w.run(["house", "sources", "region", "pl-upper-silesia", "--same-as", "pl-lower-silesia"], AGENT);
    assert.notEqual(two.code, 0);
    assert.doesNotMatch(two.err + two.out, /--same-as/u);
    assert.equal(records(w), before);
    assert.equal(regionLists(open(w)).length, 2);
  } finally {
    w.cleanup();
  }
});
