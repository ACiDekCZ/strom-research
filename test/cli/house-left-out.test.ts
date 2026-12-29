// A source the person left out in the middle of an agent's research (spec 210 K2.6): nothing of it is written to a house
// any more, named by its ID or by its address alone; one whose address another source of the list has goes on, what the
// person writes too, what was written before stays. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { House } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const SITE = "https://www.archiv-lhota.example";
const OUT = `${SITE}/fotoarchiv/lhota?q=9`;

async function village(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  await w.ok(["place", "identify", "L0001", "--lat", "49.3", "--lon", "17.0", "--jurisdiction", "district:Vyškov", "--why", "podle matriky"], AGENT);
  await w.ok(["person", "add", "Ozubec /Lhoták/"]);
  await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", "9"]);
  await w.ok(["house", "add", "L0001", "9"], USER);
}
const source = (w: World, kind: string, what: string, url: string) => w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", kind, "--what", what, "--by", "agent", "--url", url], USER);
const off = (w: World, id: string, why: string) => w.ok(["house", "sources", "mark", id, "--region", "cz-moravia", "--off", why], USER);
const house = (w: World) => Tree.open(w.cwd, w.env).get<House>("A0001")!;
const add = (w: World, kind: string, args: string[], how: object = AGENT) => w.run(["house", "add", kind, "A0001", ...args], how);

test("a source left out between the reading and the writing: nothing of it is written, with --of or without; the rest of its site goes on", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await source(w, "land-registers", "Kronika Lhoty", `${SITE}/kronika/lhota`); // s1
    await source(w, "topography", "Místopis", `${SITE}/mistopis/svazek/7`); // s2
    await source(w, "pictures", "Fotoarchiv Lhota", OUT); // s3
    const holder = ["--name", "Mlhoslav /Lhoták/", "--since", "1790", "--until", "1810"];
    const before = await add(w, "event", ["--kind", "rebuilt", "--date", "1793", "--text", "dům stojí na snímku", "--url", OUT]);
    assert.equal(before.code, 0, before.err);
    const read = house(w);
    await off(w, "s3", "není k naší obci");

    await w.ok(["source", "add", "Fotoarchiv", "--url", `${OUT}&snimek=4`], AGENT);
    const refused: [string, string[]][] = [
      ["passed", ["--what", "fotoarchiv", "--of", "cz-moravia:s3", "--range", "whole", "--url", OUT]],
      ["passed", ["--what", "fotoarchiv", "--of", "s3", "--range", "whole"]],
      ["passed", ["--what", "fotoarchiv", "--url", OUT]],
      ["passed", ["--what", `fotoarchiv (${OUT.replace("https://www.", "")})`]],
      ["event", ["--kind", "rebuilt", "--date", "1801", "--text", "dům přestavěn", "--url", `http://archiv-lhota.example/fotoarchiv/lhota/?snimek=2&q=9`]],
      ["event", ["--kind", "rebuilt", "--date", "1801", "--text", "dům přestavěn", "--source", "S0001"]],
      ["holder", [...holder, "--url", OUT]],
      ["resident", ["--name", "Kapradin /Lhoták/", "--since", "1801", "--until", "1802", "--role", "owner", "--url", OUT]],
      ["look", ["--text", `přízemní dům, viz ${OUT}.`, "--certainty", "medium"]],
      ["look", ["--text", "přízemní dům", "--certainty", "medium", "--image", OUT]],
    ];
    for (const [kind, args] of refused) {
      const no = await add(w, kind, args);
      const what = `${kind} ${args.join(" ")}`;
      assert.notEqual(no.code, 0, what);
      assert.match(no.err, /the person left the source cz-moravia:s3 "Fotoarchiv Lhota" out of the list \("není k naší obci"\)/u, what);
      assert.match(no.err, /go on with another source: strom house sources A0001/u, what);
    }
    const left = await add(w, "passed", ["--what", "prošlo", "--checklist", "--of", "cz-moravia:s1", "--left", "cz-moravia:s3"]);
    assert.match(left.err, /no part of this research any more[^]*without it in --left/u);
    assert.deepEqual(house(w), read, "nothing written, what was written before stays");

    // the other sources of the same site, and what is of no source of the list
    for (const url of [`${SITE}/kronika/lhota/strana/5`, `${SITE}/mistopis/svazek/7`, `${SITE}/fotoarchiv/lhota?q=14`, `${SITE}/fotoarchiv`, "https://jinde.example/fotoarchiv/lhota?q=9"]) {
      const yes = await add(w, "event", ["--kind", "rebuilt", "--date", "1801", "--text", `psáno na ${url}`, "--url", url]);
      assert.equal(yes.code, 0, `${url}: ${yes.err}`);
    }
    assert.equal((await add(w, "passed", ["--what", "kronika", "--of", "s1", "--range", "whole", "--url", `${SITE}/kronika/lhota`])).code, 0);
    // the person writes what they want
    const own = await add(w, "event", ["--kind", "rebuilt", "--date", "1802", "--text", "podle fotoarchivu", "--url", OUT], USER);
    assert.equal(own.code, 0, own.err);
    // taken back onto the list: the agent's again
    await w.ok(["house", "sources", "mark", "s3", "--region", "cz-moravia", "--on"], USER);
    assert.equal((await add(w, "passed", ["--what", "fotoarchiv", "--of", "s3", "--range", "whole", "--url", OUT])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("an address a source on the list has too is not refused; a whole site left out never shuts another source's part of it", opts, async () => {
  const w = new World();
  try {
    await village(w);
    await source(w, "land-registers", "Kronika Lhoty", `${SITE}/sbirka`); // s1
    await source(w, "pictures", "Obrázky Lhoty", `${SITE}/sbirka?druh=obraz`); // s2
    await source(w, "topography", "Celý web", SITE); // s3
    await source(w, "numbering", "Čísla domů", "https://cisla.example"); // s4
    for (const id of ["s1", "s3", "s4"]) await off(w, id, "ne");
    const event = (url: string) => add(w, "event", ["--kind", "rebuilt", "--date", "1801", "--text", `psáno na ${url}`, "--url", url]);
    for (const url of [`${SITE}/sbirka?strana=2&druh=obraz`, `${SITE}/sbirka/5`, `${SITE}/zaznam/5`]) {
      const yes = await event(url);
      assert.equal(yes.code, 0, `${url}: ${yes.err}`);
    }
    for (const url of [SITE, `${SITE}/sbirka/`, "https://cisla.example/lhota/9"]) assert.match((await event(url)).err, /the person left the source/u, url);
    // the very same address on the list under another kind
    await source(w, "field-names", "Čísla i jména tratí", "https://cisla.example/"); // of the same address: joined or beside it
    assert.equal((await event("https://cisla.example/lhota/9")).code, 0);
    // one strom ships, by the address its list names
    await off(w, "monuments", "ne");
    assert.match((await event("https://www.pamatkovykatalog.cz/lhota-9")).err, /left the source monuments/u);
    assert.match((await add(w, "passed", ["--what", "památky", "--of", "monuments", "--range", "whole"])).err, /left the source monuments/u);
  } finally {
    w.cleanup();
  }
});
