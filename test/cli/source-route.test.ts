// How a source of the houses' history is gone through (spec 211 K3.3, K4.4): by the site it is at, as its archive in the
// archives view, in every state of the person's settings — and strom run, the brief, the hook and net web --check open
// it alike. By hand for good: no site, the street panorama, the person's own source they keep. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { AGENT, MAIN, VIEWER, browserHere, file, hook, list, open, opts, shared, sign, stored } from "../signed-world.ts";
import { World } from "../helpers.ts";
import { archivesView } from "../../src/core/archivesview.ts";
import { agentBrowser, sessionBrowser } from "../../src/core/connector.ts";
import { regionSourcesOf, regionsBridge } from "../../src/core/houseregions.ts";
import { houseScopeInfo } from "../../src/core/housescopeview.ts";
import { houseSourceStates } from "../../src/core/housescope.ts";
import { findHouse } from "../../src/core/houses.ts";
import type { Task } from "../../src/core/model.ts";
import { sourceAsk } from "../../src/core/regionsourcesview.ts";
import { revokeWay } from "../../src/core/terms.ts";

const REGION = "cz-moravia";
const USER = { tty: true };
const COVERS = { covers: ["search", "pages", "images"] };
const SEARCH = `https://${MAIN}/hledat?q=Lhota`;
const put = (w: World, h: Record<string, unknown>) => fs.writeFileSync(file(w), JSON.stringify({ version: 1, archives: { [MAIN]: h, [VIEWER]: h } }));
const PAUSED = { paused: { at: "2026-11-12T10:00:00.000Z", answer: "403 Forbidden", ...COVERS } };

/** A house in Moravia asked for, and four sources of its region of the person's: at the archive, theirs to go through, in a reading room, at a site of no archive. */
async function village(): Promise<{ w: World; id: Record<"web" | "own" | "room" | "free", string>; house: Task }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  list(w);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  await w.ok(["place", "identify", "L0001", "--lat", "49.3", "--lon", "17.0", "--jurisdiction", "district:Vyškov", "--why", "podle matriky"], { env: AGENT });
  await w.ok(["person", "add", "Ozubec /Lhoták/"]);
  await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", "9"]);
  await w.ok(["house", "add", "L0001", "9"], USER);
  const add = async (what: string, ...more: string[]) => {
    await w.ok(["house", "sources", "add", "--region", REGION, "--kind", "aerial", "--what", what, ...more], USER);
    return regionSourcesOf(open(w), REGION)!.sources.find((x) => x.text === what)!.id;
  };
  const id = {
    web: await add("Snímky archivu", "--url", SEARCH),
    own: await add("Vlastní cesta", "--url", `https://${MAIN}/hledat?q=vlastni`, "--by", "hand"),
    room: await add("Kniha v badatelně ve Lhotě", "--by", "hand"),
    free: await add("Web spolku", "--url", "https://spolek.lhota-nova.example/domy"),
  };
  await w.ok(["house", "request", "A0001", "--yes"], USER);
  const house = open(w).list<Task>("task").find((t) => t.origin.startsWith("house:A"))!;
  return { w, id, house };
}

const inTree = (w: World, id: string) => regionSourcesOf(open(w), REGION)!.sources.find((x) => x.id === id)!;
const inHouse = (w: World, id: string) => {
  const tree = open(w);
  return houseScopeInfo(tree, findHouse(tree, "A0001"))!.sources.find((x) => x.id === `${REGION}:${id}` || x.id === id)!;
};
const way = ({ route, sign, why, covers, archive }: { route: string; sign?: string; why?: string; covers?: string[]; archive?: string }) => ({ route, sign, why, ...(covers ? { covers } : {}), archive });
const archive = (w: World) => archivesView({ env: { ...w.env, ...AGENT }, tree: open(w), shared: shared(w) }).rows.find((r) => r.item.key === "lhota")?.item;

test("a source has the way of its archive in every state; the run, the hook and net web --check open it alike", opts, async () => {
  const { w, id, house } = await village();
  try {
    browserHere(w);
    await w.ok(["session", "start", house.id], { env: AGENT });
    const was = JSON.stringify(stored(w));
    const cases: [string, { route: string; sign?: string; why?: string; covers?: string[] }, () => void][] = [
      ["its terms", { route: "manual", why: "terms" }, () => undefined],
      ["the person's consent", { route: "signed", ...COVERS }, () => sign(w, COVERS)],
      ["a consent of before, the images alone", { route: "signed", covers: ["images"] }, () => sign(w)],
      ["stopped", { route: "manual", sign: "paused", why: "refused" }, () => put(w, PAUSED)],
      ["ended", { route: "manual", sign: "lapsed", why: "terms" }, () => (sign(w, COVERS), list(w, { quote: "Nikdy.", byDefault: { way: "manual", why: "consent", says: "Nikdy." } }))],
      ["taken back", { route: "manual", why: "terms" }, () => (sign(w, COVERS), void revokeWay(w.env, [MAIN, VIEWER]))],
      ["a site of the browser", { route: "browser" }, () => (list(w, { browserOnly: undefined }), put(w, { way: "browser", by: "terminal", at: "2026-11-10T10:00:00.000Z" }))],
      ["by hand by the person", { route: "manual", why: "setting" }, () => (list(w, { browserOnly: undefined, refuses: undefined, byDefault: undefined }), put(w, { way: "manual", by: "terminal", at: "2026-11-10T10:00:00.000Z" }))],
    ];
    const revs = new Set<string>();
    for (const [name, is, change] of cases) {
      fs.writeFileSync(file(w), was);
      list(w);
      change();
      const row = archive(w)!;
      const x = inTree(w, id.web);
      assert.deepEqual(way(x), { sign: undefined, why: undefined, archive: "lhota", ...is }, name);
      assert.deepEqual([x.route, x.sign, x.archive], [row.route, row.paused ? "paused" : row.lapsed ? "lapsed" : undefined, row.key], name);
      assert.deepEqual(way(inHouse(w, id.web)), way(x), name);
      revs.add(regionSourcesOf(open(w), REGION)!.rev);
      assert.deepEqual(x.covers, row.signed?.covers, `${name}: the words of its archive`);
      const goes = (is.route === "signed" && is.covers?.length === 3) || is.route === "browser";
      assert.equal(inHouse(w, id.web).who, goes ? "research" : "person", name);
      assert.equal(!!inHouse(w, id.web).unpassed, goes, name);
      // the same in each place that decides
      const tree = open(w);
      const run = agentBrowser(tree, shared(w)).hosts.includes(MAIN) && sessionBrowser(tree, shared(w), tree.get<Task>(house.id)!).on;
      const c = JSON.parse((await w.ok(["net", "web", "--check", SEARCH, "--browser", "--json"], { env: AGENT })).out);
      const nav = await hook(w, "navigate", { url: SEARCH });
// (by hand by the person at an archive whose terms leave single pages open: its images are theirs, a page is read
      // within the web rule as ever — its source stays theirs and brings no browser)
      const gate = goes || name === "by hand by the person";
      assert.deepEqual([run, (c.data ?? c).allow, nav.ok], [goes, gate, gate], `${name}: ${nav.reason}`);
      const said = (await w.ok(["brief", house.id], { env: AGENT })).out.split("\n").find((l) => l.includes(id.web)) ?? "";
      assert.equal(/by hand/u.test(said), !goes, `${name}: ${said}`);
      // the person's own way, a place with no site, a site of no archive: the same whatever is set
      assert.deepEqual(way(inTree(w, id.own)), { route: "manual", sign: undefined, why: "source", archive: "lhota" }, name);
      assert.deepEqual(way(inTree(w, id.room)), { route: "manual", sign: undefined, why: "place", archive: undefined }, name);
      assert.equal(inHouse(w, id.own).who, "person", name);
      assert.equal(inHouse(w, id.free).who, "research", name);
      assert.equal(inTree(w, id.free).archive, undefined, name);
    }
    assert.ok(revs.size >= 5, "another way, another rev");
  } finally {
    w.cleanup();
  }
});

test("the rev follows the ways: /status and the list alike; a change of the list with the rev of before the way changed is taken", opts, async () => {
  const { w, id } = await village();
  try {
    const before = [regionSourcesOf(open(w), REGION)!.rev, regionsBridge(open(w)).rev];
    sign(w, COVERS);
    const after = [regionSourcesOf(open(w), REGION)!.rev, regionsBridge(open(w)).rev];
    assert.notEqual(after[0], before[0]);
    assert.notEqual(after[1], before[1]);
    sign(w);
    assert.notEqual(regionSourcesOf(open(w), REGION)!.rev.split("-")[1], after[0]!.split("-")[1], "what the consent covers is of the way");
    assert.equal(regionSourcesOf(open(w), REGION)!.rev.split("-")[0], after[0]!.split("-")[0], "and none of the list");
    sign(w, COVERS);
    await w.ok(["house", "sources", "edit", id.web, "--region", REGION, "--what", "Letecké snímky archivu", "--rev", before[0]!], USER);
    // the app's own write over the bridge goes by the list alone too
    const now = regionSourcesOf(open(w), REGION)!;
    const [list1, ways] = now.rev.split("-");
    const ask = (rev: string) => sourceAsk(REGION, now, { region: REGION, op: "edit", id: id.web, rev, text: "Snímky" });
    assert.ok("args" in ask(`${list1}-00000000`) && "args" in ask(now.rev), "another way alone");
    assert.deepEqual(ask(`0000000000000000-${ways}`), { refused: { code: 409, error: "the list of the region has changed: read it again", is: "source.changed", more: { rev: now.rev } } });
    assert.notEqual((await w.run(["house", "sources", "edit", id.web, "--region", REGION, "--what", "jinak", "--rev", before[0]!], USER)).code, 0, "another list than the one read");
  } finally {
    w.cleanup();
  }
});

test("asked for by its sources: one at a site let in is the research's, by hand again it is refused with its name", opts, async () => {
  const { w, id } = await village();
  try {
    const ask = () => w.run(["house", "request", "A0001", "--source", `${REGION}:${id.web}`, "--yes", "--json"], USER);
    sign(w, COVERS);
    const ok = await ask();
    assert.equal(ok.code, 0, ok.out + ok.err);
    put(w, PAUSED);
    const no = await ask();
    assert.notEqual(no.code, 0);
    assert.match(no.out + no.err, /house\.sources\.hand/u);
  } finally {
    w.cleanup();
  }
});

test("the street panorama, a reading room, a book stay by hand; the maps of the surveying archive go through the browser", opts, async () => {
  const { w } = await village();
  try {
    delete w.env.STROM_ARCHIVES_FILE; // strom's own list of archives, as it ships
    const sheets = () => {
      const tree = open(w);
      const x = houseSourceStates(tree, findHouse(tree, "A0001")).find((s) => /(?:^|:)sheets$/u.test(s.ref))!;
      return [x.by, x.way.route, x.way.why, x.way.archive];
    };
    assert.deepEqual(sheets(), ["hand", "manual", "browser", "cuzk-mapy"], "no browser of the agent's here");
    browserHere(w);
    assert.deepEqual(sheets(), ["agent", "browser", undefined, "cuzk-mapy"]);
    const tree = open(w);
    const { sourcesFor } = await import("../../src/core/housesources.ts");
    const look = sourcesFor(tree.get("L0001"), "look", undefined, tree).flatMap((g) => g.items).find((x) => x.id === "panorama")!;
    assert.deepEqual([look.by, look.way?.route, look.way?.why], ["hand", "manual", "panorama"]);
  } finally {
    w.cleanup();
  }
});
