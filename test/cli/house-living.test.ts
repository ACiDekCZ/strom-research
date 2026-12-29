// Nobody who may be living is written of a house by an agent (spec 210 K5.6): a holder or a resident whose time there
// reaches the last hundred years needs a documented death — in the tree, or in the item's own source. What the person
// writes, and what is written already, stays. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { deathRecorded, reachesLiving, yearsIn } from "../../src/core/houseliving.ts";
import { Tree } from "../../src/core/tree.ts";
import type { House, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };

test("the time of someone in a house: its years in any script, an end that is no year, else the date of its source", () => {
  const tree = { get: (id: string) => ({ S0001: { date: "1931-03" }, S0002: { date: "1880" }, S0003: {} })[id] } as unknown as Tree;
  const at = (x: object) => reachesLiving(tree, { name: "Ozubec Lhoták", ...x } as Parameters<typeof reachesLiving>[1], 2026);
  assert.deepEqual(yearsIn("12. 3. 1931 – 1935"), [1931, 1935]);
  assert.deepEqual([yearsIn("१९३१"), yearsIn("١٩٣١"), yearsIn("１９３１")], [[1931], [1931], [1931]]);
  for (const [x, want] of [
    [{ from: "1880", to: "1925" }, false],
    [{ from: "1880", to: "1926" }, true],
    [{ from: "1880", to: "po r. 1931" }, true],
    [{ from: "1930" }, true],
    [{ from: "1880" }, false],
    [{ from: "1880", to: "dosud" }, true],
    [{ from: "18. století", to: "19. století" }, false],
    [{}, false],
    [{ sources: [{ source: "S0001" }] }, true],
    [{ sources: [{ source: "S0002" }, { url: "https://example.org/1999" }] }, false],
    [{ sources: [{ source: "S0003" }] }, false],
    [{ from: "1880", sources: [{ source: "S0001" }] }, false],
  ] as const) assert.equal(at(x), want, JSON.stringify(x));
  const dead = (e: object) => deathRecorded({ events: [{ kind: "DEAT", citations: [], status: "probable", ...e }] } as unknown as Person);
  assert.deepEqual([dead({}), dead({ citations: [{ source: "S0001" }] }), dead({ origin: { by: "user" } }), dead({ citations: [{}], retracted: "x" }), dead({ citations: [{}], status: "disproven" }), dead({ kind: "RESI", citations: [{}] })], [false, true, true, false, false, false]);
});

test("an agent writes nobody who may be living of a house, new or in the place of another; the person writes whom they want", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["place", "add", "Lhota", "--kind", "village"]);
    const h = (await w.ok(["house", "add", "L0001", "9", "--json"], USER)).json.house?.id ?? "A0001";
    const p = (await w.ok(["person", "add", "Kapradin /Lhoták/", "--json"])).json.person.id as string;
    const src = (await w.ok(["source", "add", "Kniha zemřelých", "--json"])).json.source.id as string;
    const of = () => Tree.open(w.cwd, w.env).get<House>(h)!;
    const add = (kind: "holder" | "resident", name: string, args: string[], how: object = AGENT) => w.run(["house", "add", kind, h, "--name", name, ...args], how);
    const refused = async (kind: "holder" | "resident", args: string[], also?: RegExp) => {
      const r = await add(kind, "Ozubec Lhoták".normalize("NFD"), args);
      assert.equal(r.code, 2, `${args.join(" ")}: ${r.out}`);
      assert.match(r.err, /with no death recorded.*may be living — an agent never writes them/su);
      assert.match(r.err, /--died <year>/u);
      if (also) assert.match(r.err, also);
    };
    // closed or open, holder or resident, of the material taken over too
    await refused("holder", ["--since", "1905", "--until", "1938"]);
    await refused("resident", ["--since", "1930", "--role", "tenant"]);
    await refused("holder", ["--since", "1890", "--until", "dosud"]);
    await refused("holder", ["--since", "1905", "--until", "1938", "--person", p], new RegExp(`\\(${p}\\)`, "u"));
    assert.equal((of().holders ?? []).length + (of().residents ?? []).length, 0);
    // older: as before
    assert.equal((await add("holder", "Ozubec Lhoták", ["--since", "1880", "--until", "1905"])).code, 0);
    // …and not made longer in its place
    await refused("holder", ["--since", "1880", "--until", "1938", "--replaces", "h1"]);
    assert.equal(of().holders[0]!.to, "1905");
    // the item's own source says the death; never without one
    assert.match((await add("holder", "Bodlák Lhoták", ["--since", "1905", "--until", "1938", "--died", "1938"])).err, /goes with the source/u);
    assert.match((await add("holder", "Bodlák Lhoták", ["--since", "1905", "--until", "1938", "--died", "dávno", "--source", src])).err, /the year of the death/u);
    assert.equal((await add("holder", "Bodlák Lhoták", ["--since", "1905", "--until", "1938", "--died", "1938", "--source", src])).code, 0);
    assert.equal(of().holders.at(-1)!.died, "1938");
    assert.match((await w.ok(["house", "show", h], AGENT)).out, /†1938/u);
    // the tree has it with a source
    await w.ok(["event", "add", p, "DEAT", "--date", "1939", "--cite", src, "--status", "probable"], AGENT);
    assert.equal((await add("holder", "Kapradin Lhoták", ["--since", "1905", "--until", "1938", "--person", p])).code, 0);
    // the person's own, and what is there already
    assert.equal((await add("resident", "Žofie Lhotáková", ["--since", "1935", "--until", "1950", "--role", "tenant"], USER)).code, 0);
    assert.equal(of().residents.at(-1)!.origin, "user");
    assert.doesNotMatch((await w.ok(["doctor"], USER)).out, /house\.|unknown field/u);
  } finally {
    w.cleanup();
  }
});
