// Someone of a house's history who is a person of the tree (spec 145 T36, package 1221): a holder or a resident whose
// name and spouse, or years and a fact in the house, are one person's is linked to them — after the house's research
// and by the find — never a hypothesis of the family; by the surname alone it stays one, of two who could be nothing is
// linked. The user links any item to any person and takes it back (CLI, POST /houses/resident same, unlink): theirs is
// never changed by strom. What was written before: strom fixes house-people, with its undo. Synthetic data only
// (made-up names).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { houseRows, housesOfTask, houseWork } from "../../src/core/houses.ts";
import { itemsOfHouse, nameStems, peopleIndex, personCandidates, saidName } from "../../src/core/housepeople.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, HouseHolder, HouseResident, Hypothesis, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const APP = "https://beta.stromapp.info";

function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) });
        } catch {
          resolve({ status: res.statusCode ?? 0, body: text });
        }
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

const open = (w: World) => Tree.open(w.cwd, w.env);
const itemOf = (w: World, house: string, item: string): HouseHolder | HouseResident => {
  const h = open(w).get<House>(house)!;
  return [...h.holders, ...h.residents].find((x) => x.id === item)!;
};
const hypotheses = (w: World, item: string) => open(w).list<Hypothesis>("hypothesis").filter((x) => x.house?.item === item);
const live = (w: World, item: string) => hypotheses(w, item).filter((x) => !x.retracted);
const checks = (w: World) => open(w).list<Task>("task").filter((t) => t.origin?.startsWith("house-family:"));

/**
 * Lhota no. 9: Ozubec Lhoták the elder (1796–1865, wife Žofie née Vrbová), his son Ozubec (1818, wife Anna), Mlhoslav
 * (1822), two Hostivíts (1800, 1805), Борис Лхотак (1830). Its
 * research has one holder; the other items are added by the test itself.
 */
async function house(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  const person = async (name: string, ...more: string[]) => (await w.ok(["person", "add", name, ...more, "--json"])).json.person.id as string;
  const elder = await person("Ozubec /Lhoták/", "--sex", "M");
  const zofie = await person("Žofie /Vrbová/".normalize("NFD"), "--sex", "F");
  const younger = await person("Ozubec /Lhoták/", "--sex", "M");
  const anna = await person("Anna /Lhotová/", "--sex", "F");
  const mlhoslav = await person("Mlhoslav /Lhoták/", "--sex", "M");
  const first = await person("Hostivít /Lhoták/", "--sex", "M");
  const second = await person("Hostivít /Lhoták/", "--sex", "M");
  const boris = await person("Борис /Лхотак/", "--sex", "M");
  await w.ok(["family", "add", "--partner", elder, "--partner", zofie, "--child", younger, "--child", mlhoslav]);
  await w.ok(["family", "add", "--partner", younger, "--partner", anna]);
  await w.ok(["config", "set", "main.person", mlhoslav, "--for-tree"]);
  const fact = (who: string, kind: string, date: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", "Lhota", "--house", "9"]);
  await fact(elder, "BIRT", "1796");
  await fact(elder, "DEAT", "1865");
  await fact(younger, "BIRT", "1818");
  await fact(mlhoslav, "BIRT", "1822");
  await fact(first, "BIRT", "1800");
  await fact(second, "BIRT", "1805");
  await fact(boris, "BIRT", "1830");
  const row = houseRows(open(w), { on: true }).find((r) => r.place.id === "L0001" && r.house === "9")!;
  // the house researched: its one holder, the son by his wife, linked at the close by strom itself
  await w.ok(["house", "request", row.id ?? row.key, "--yes"]);
  const h = houseRows(open(w), { on: true }).find((r) => r.place.id === "L0001" && r.house === "9")!.id!;
  const t = open(w).list<Task>("task").find((x) => !x.retracted && houseWork(x) === "house" && housesOfTask(x).includes(h) && x.state !== "done")!;
  await w.ok(["session", "start", t.id], AGENT);
  for (const q of ["adresní místo", "pomístní jména", "ortofoto"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
  await w.ok(["house", "add", "passed", h, "--checklist", "--what", "prošlo: adresní místo, pomístní jména, ortofoto"], AGENT);
  await w.ok(["house", "add", "look", h, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
  await w.ok(["house", "add", "look-check", h, "--next", "none", "--text", "obrázek domu nikde"], AGENT);
  await w.ok(["house", "add", "holder", h, "--name", "Ozubec Lhoták ml., domkář, manžel Anny", "--since", "1858", "--until", "1870", "--how", "inheritance"], AGENT); // h1
  assert.equal(itemOf(w, h, "h1").person, undefined);
  await w.ok(["session", "close", "--done", "dům prošel", "--next", "další dům"], AGENT);
  assert.deepEqual([itemOf(w, h, "h1").person, itemOf(w, h, "h1").link?.by], [younger, "research"], "linked after the research");
  assert.deepEqual(hypotheses(w, "h1"), []);
  return { h, elder, zofie, younger, anna, mlhoslav, first, second, boris };
}

test("what the name of someone of a house says: the words of the name, st. and ml. none of them, the spouse in the case it is written, several people or somebody's child no name", () => {
  const st = saidName("Ozubec Lhoták st., domkář (manžel Žofie roz. Vrbové z Lhoty)".normalize("NFD"))!;
  assert.deepEqual([st.words, st.which, st.spouse], [["Ozubec", "Lhoták"], "elder", { given: ["Žofie"], born: ["Vrbové"] }]);
  assert.equal(saidName("Ozubec Lhoták ml.")!.which, "younger");
  assert.deepEqual(saidName("Борис Лхотак, муж Анны")!.spouse, { given: ["Анны"], born: [] });
  assert.equal(saidName("Děti Ozubce Lhotáka"), undefined);
  assert.equal(saidName("Manželka Ozubce Lhotáka"), undefined);
  assert.equal(saidName("Lhoták"), undefined);
  assert.equal(saidName("Ozubec Lhot[ák?]"), undefined, "a reading not sure tells nobody");
  assert.equal(saidName("Ozubec Lhoták, syn Ozubce")!.child, true);
  assert.equal(saidName("Ozubec Lhoták (snad P0007)")!.open, true);
  assert.deepEqual(saidName("Ozubec Lhoták († 3. 5. 1851)")!.died, [1851]);
  const same = (a: string, b: string) => [...nameStems(a)].some((x) => nameStems(b).has(x));
  for (const [a, b] of [["Annou", "Anna"], ["Karla", "Karel"], ["Анной", "Анна"], ["Žofie".normalize("NFD"), "Žofie"]]) assert.ok(same(a!, b!), `${a} ${b}`);
  assert.ok(!same("Anna", "Marie"));
});

test("a holder or resident who is a person of the tree is linked by the find, no hypothesis of the family; by the surname alone one; two who could be, a child, a word of the user left; the fix for what was written before, undone exactly", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const t = await house(w);
    const items = [
      ["holder", "Ozubec Lhoták st., domkář (manžel Žofie roz. Vrbové z Lhoty)".normalize("NFD"), "1850", "1858"], // h2: the elder by the wife
      ["resident", "Мария Лхотак", "1855", "1856"], // r1: by the surname alone
      ["resident", "Борис Лхотак", "1856", "1857"], // r2: the name, the years, the house
      ["resident", "Hostivít Lhoták", "1840", "1842"], // r3: two who could be
      ["resident", "Mlhoslav Lhoták, syn Mlhoslava", "1850", "1850"], // r4: somebody's son
      ["resident", "Mlhoslav Lhoták, nádeník", "1848", "1852"], // r5: the user's word before the fix
      ["resident", "Bodlák Lhoták", "1845", "1846"], // r6: by the surname alone
    ];
    for (const [list, name, since, until] of items) await w.ok(["house", "add", list!, t.h, "--name", name!, "--since", since!, "--until", until!, ...(list === "resident" ? ["--role", "other"] : ["--how", "purchase"])]);

    // the agent's preview says how many it would link, nothing written
    const seen = await w.run(["house", "family", "find", t.h, "--preview", "--json"], AGENT);
    assert.equal(seen.code, 0, seen.out + seen.err);
    assert.equal(seen.json.links, 3, seen.out);
    assert.equal(itemOf(w, t.h, "h2").person, undefined);

    const found = await w.ok(["house", "family", "find", t.h, "--yes", "--json"]);
    assert.deepEqual(found.json.links.map((l: any) => [l.item, l.person]).sort(), [["h2", t.elder], ["r2", t.boris], ["r5", t.mlhoslav]]);
    const h2 = itemOf(w, t.h, "h2");
    assert.equal(h2.person, t.elder, "the father by his wife, not the son of the same name");
    assert.equal(h2.link!.by, "research");
    assert.ok(h2.link!.why!.includes("spouse"));
    for (const item of ["h2", "r2", "r5"]) assert.deepEqual(hypotheses(w, item), [], `${item}: never a hypothesis`);
    for (const item of ["r1", "r3", "r4", "r6"]) assert.equal(itemOf(w, t.h, item).person, undefined, item);
    assert.equal(live(w, "r6").length, 1, "by the surname alone: a hypothesis as before");
    assert.equal(live(w, "r3").length, 1, "two who could be: unchanged");
    assert.deepEqual(validateRecord(open(w).get<House>(t.h)!), []);

    // the user takes one back: never linked by strom again, the other candidates stay
    await w.ok(["house", "family", "link", t.h, "--item", "r5", "--unlink"], { tty: true });
    assert.deepEqual(itemOf(w, t.h, "r5").unlinked!.persons, [t.mlhoslav]);
    const again = await w.ok(["house", "family", "find", t.h, "--yes", "--json"]);
    assert.ok(!(again.json.links ?? []).some((l: any) => l.item === "r5"));
    assert.equal(itemOf(w, t.h, "r5").person, undefined);
    // the user links one of the two: their word, only they take it back
    await w.ok(["house", "family", "link", t.h, "--item", "r3", "--person", t.second, "--same"], { tty: true });
    assert.deepEqual([itemOf(w, t.h, "r3").person, itemOf(w, t.h, "r3").link!.by], [t.second, "user"]);
    assert.equal(live(w, "r3").length, 0, "the hypothesis put aside");
    // an agent writing its own item anew (r7, linked by the user) keeps the link
    await w.ok(["house", "add", "resident", t.h, "--name", "Bodlák Lhoták", "--role", "other", "--since", "1845", "--until", "1846"], AGENT); // r7
    await w.ok(["house", "family", "link", t.h, "--item", "r7", "--person", t.first, "--same"], { tty: true });
    await w.ok(["house", "add", "resident", t.h, "--replaces", "r7", "--name", "Bodlák Lhoták, podruh", "--role", "lodger", "--since", "1845", "--until", "1847"], AGENT);
    assert.deepEqual([itemOf(w, t.h, "r7").name, itemOf(w, t.h, "r7").person, itemOf(w, t.h, "r7").link!.by], ["Bodlák Lhoták, podruh", t.first, "user"]);
    // neither is the agent's
    assert.equal((await w.run(["house", "family", "link", t.h, "--item", "r6", "--person", t.first, "--same"], AGENT)).code, 4);
    assert.equal((await w.run(["house", "family", "link", t.h, "--item", "r3", "--unlink"], AGENT)).code, 4);
    assert.equal(itemOf(w, t.h, "r3").person, t.second);

    // written before: the item with an open hypothesis and no link, as an older strom left it
    const tree = open(w);
    const old = structuredClone(tree.get<House>(t.h)!);
    const holder = old.holders.find((x) => x.id === "h2")!;
    delete holder.person;
    delete holder.link;
    const like = structuredClone(live(w, "r6")[0]!);
    like.id = "H0900";
    like.house = { ...like.house!, item: "h2", name: "Ozubec Lhoták st." };
    tree.withTreeLock(() => tree.putMany([old, like], [], { op: "test.old", targets: [t.h], summary: "as an older strom wrote it" }));

    const show = await w.ok(["fixes", "show", "house-people", "--json"]);
    assert.deepEqual(show.json.items.map((i: any) => [i.house, i.item, i.person, i.hypothesis]), [[t.h, "h2", t.elder, "H0900"]], "the user's r3 and r5 not offered");
    assert.equal((await w.run(["fixes", "run", "house-people"], AGENT)).code, 4, "the person's yes alone");
    assert.equal(itemOf(w, t.h, "h2").person, undefined);
    await w.ok(["fixes", "run", "house-people", "--lang", "en"], { tty: true, answers: ["1"] });
    assert.equal(itemOf(w, t.h, "h2").person, t.elder);
    assert.equal(live(w, "h2").length, 0);
    assert.deepEqual((await w.ok(["fixes", "show", "house-people", "--json"])).json.items, [], "nothing left the second time");
    await w.ok(["fixes", "undo", "house-people", "--lang", "en"], { tty: true });
    const undone = itemOf(w, t.h, "h2");
    assert.deepEqual([undone.person, undone.link], [undefined, undefined]);
    const { updated: _u, ...hyp } = open(w).get<Hypothesis>("H0900")!;
    const { updated: _v, ...was } = like;
    assert.deepEqual(hyp, was, "the hypothesis as it was");
    assert.equal(itemOf(w, t.h, "r3").person, t.second, "the user's word untouched by the undo");
    // undone by the person: the find does not link it by itself again
    await w.ok(["house", "family", "find", t.h, "--yes"]);
    assert.equal(itemOf(w, t.h, "h2").person, undefined);
    assert.equal((await w.run(["guard"])).code, 0);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("by the name, the municipality and the years alone nobody is linked, only a candidate; a spouse of another name rules the link out even with a fact in the house; a link strom made so before is taken back by the fix, listed whole, with its undo; the user's kept", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const t = await house(w);
    // Lhota without a number is all the tree knows of him
    const town = (await w.ok(["person", "add", "Bořislav /Lhoták/", "--sex", "M", "--json"])).json.person.id as string;
    await w.ok(["event", "add", town, "BIRT", "--date", "1820", "--place", "Lhota"]);
    const wife = (await w.ok(["person", "add", "Libuše /Lhotová/", "--sex", "F", "--json"])).json.person.id as string;
    await w.ok(["family", "add", "--partner", t.mlhoslav, "--partner", wife]);
    const add = (name: string) => w.ok(["house", "add", "resident", t.h, "--name", name, "--role", "other", "--since", "1850", "--until", "1852"]);
    await add("Mlhoslav Lhoták, nádeník"); // r1: a fact of his in the house
    await add("Mlhoslav Lhoták (manžel Marie)"); // r2: his wife is Libuše
    const rows = ["r3", "r4", "r5", "r6", "r7", "r8"];
    for (const r of rows) await add(`Bořislav Lhoták, podruh ${r}`.normalize("NFD"));
    const found = await w.ok(["house", "family", "find", t.h, "--yes", "--json"]);
    assert.deepEqual(found.json.links.map((l: any) => [l.item, l.person]), [["r1", t.mlhoslav]]);
    assert.deepEqual(itemOf(w, t.h, "r1").link!.why, ["name", "house", "town", "years"]);
    const candidates = (item: string) => {
      const tree = open(w);
      const row = houseRows(tree, { on: true }).find((r) => r.id === t.h)!;
      return personCandidates(peopleIndex(tree), row, itemsOfHouse(tree.get<House>(t.h)!).find((i) => i.id === item)!);
    };
    assert.deepEqual(candidates("r2").map((c) => c.person), [t.mlhoslav], "for the user to pick");
    assert.deepEqual(candidates("r3"), [{ person: town, why: ["name", "town", "years"] }]);
    assert.equal(live(w, "r3").length, 1, "possible family, as anyone not told for certain");
    assert.deepEqual((await w.ok(["fixes", "show", "house-people", "--json"])).json.items, [], "nor does the fix link them");
    // the user links one: theirs
    await w.ok(["house", "family", "link", t.h, "--item", "r8", "--person", town, "--same"], { tty: true });

    // as strom linked them once by the municipality: the hypothesis aside; r1 as before any link
    const before = rows.slice(0, 5).map((r) => live(w, r)[0]!);
    const was = { by: "research" as const, at: "2026-12-01", why: ["name", "town", "years"] };
    const tree = open(w);
    const old = structuredClone(tree.get<House>(t.h)!);
    for (const r of old.residents) {
      if (rows.slice(0, 5).includes(r.id)) Object.assign(r, { person: town, link: was });
      if (r.id === "r1") {
        delete r.person;
        delete r.link;
      }
    }
    const aside = before.map((x) => ({ ...structuredClone(x), house: { ...x.house!, aside: { person: town, at: x.updated } }, retracted: { at: x.updated, reason: "v domě je to on" } }));
    tree.withTreeLock(() => tree.putMany([old, ...aside], [], { op: "test.old", targets: [t.h], summary: "as strom linked them once" }));
    await w.ok(["house", "family", "find", t.h, "--without-check", "--preview"]);
    assert.equal(itemOf(w, t.h, "r3").person, town, "only the fix takes a link back");

    const show = await w.ok(["fixes", "show", "house-people", "--lang", "en"]);
    for (const r of ["r1", ...rows.slice(0, 5)]) assert.match(show.out, new RegExp(`${t.h} · ${r} `, "u"), `${r} listed`);
    assert.doesNotMatch(show.out, /· r[28] |… \d+ more/u);
    const items = (await w.ok(["fixes", "show", "house-people", "--json"])).json.items;
    assert.deepEqual(items.map((i: any) => [i.item, i.person, !!i.off]), [["r1", t.mlhoslav, false], ...rows.slice(0, 5).map((r) => [r, town, true])]);

    await w.ok(["fixes", "run", "house-people", "--lang", "en"], { tty: true, answers: ["1"] });
    assert.equal(itemOf(w, t.h, "r1").person, t.mlhoslav);
    for (const [k, r] of rows.slice(0, 5).entries()) {
      const { person, link, unlinked } = itemOf(w, t.h, r);
      assert.deepEqual([person, link, unlinked], [undefined, undefined, undefined], r);
      const { updated: _a, ...now } = live(w, r)[0]!;
      const { updated: _b, ...then } = before[k]!;
      assert.deepEqual(now, then, `${r}: the hypothesis open as it was`);
      assert.deepEqual(candidates(r).map((c) => c.person), [town]);
    }
    assert.deepEqual([itemOf(w, t.h, "r8").person, itemOf(w, t.h, "r8").link!.by], [town, "user"]);
    assert.deepEqual((await w.ok(["fixes", "show", "house-people", "--json"])).json.items, []);
    assert.match(open(w).readOps().find((o) => o.op === "housepeople.fix")!.summary, /linked to the tree: 1 in 1 houses; off the tree again: 5 in 1 houses/u);

    await w.ok(["fixes", "undo", "house-people", "--lang", "en"], { tty: true });
    assert.equal(itemOf(w, t.h, "r1").person, undefined);
    for (const r of rows.slice(0, 5)) {
      assert.deepEqual([itemOf(w, t.h, r).person, itemOf(w, t.h, r).link], [town, was], `${r}: the link as it was`);
      assert.equal(live(w, r).length, 0);
    }
    assert.equal(itemOf(w, t.h, "r8").link!.by, "user");
    assert.equal((await w.run(["guard"])).code, 0);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the app links a row to a person and takes it back: candidates, same, unlink over the bridge; the hypothesis and its check aside and open again; the user's word kept by the find and an agent's rewrite", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const t = await house(w);
    await w.ok(["house", "add", "resident", t.h, "--name", "Hostivít Lhoták", "--role", "other", "--since", "1840", "--until", "1842"]); // r1
    await w.ok(["house", "family", "find", t.h, "--yes"]);
    const before = live(w, "r1");
    assert.equal(before.length, 1);
    const check = checks(w)[0]!;
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      assert.ok(status.features.includes("house.residentSame"));
      assert.ok((BRIDGE_FEATURES as readonly string[]).includes("house.residentSame"));
      const post = (body: unknown) => request(`${url}/houses/resident`, "POST", body);
      const r1 = (b: any) => b.house.residents.find((x: any) => x.id === "r1");

      const got = r1({ house: (await request(`${url}/houses/${t.h}`)).body });
      assert.deepEqual(got.candidates.map((c: any) => c.person).sort(), [t.first, t.second].sort());
      assert.ok(got.candidates.every((c: any) => c.why.includes("name")));
      assert.equal(got.person, undefined);

      const both = await post({ house: t.h, row: "r1", person: t.second, same: true, relation: "sibling" });
      assert.deepEqual([both.status, both.body.code], [400, "house.body"]);
      const none = await post({ house: t.h, row: "r1", unlink: true });
      assert.deepEqual([none.status, none.body.reasonCode], [400, "house.row.unlinked"]);

      const linked = await post({ house: t.h, row: "r1", person: t.second, same: true });
      assert.equal(linked.status, 200, JSON.stringify(linked.body));
      assert.ok(linked.body.head && linked.body.parent);
      assert.deepEqual([r1(linked.body).person, r1(linked.body).link.by, r1(linked.body).family, r1(linked.body).candidates], [t.second, "user", undefined, undefined]);
      assert.equal(live(w, "r1").length, 0);
      assert.equal(open(w).get<Task>(check.id)!.state, "dropped", "nothing left to check");
      const other = await post({ house: t.h, row: "r1", person: t.first, same: true });
      assert.deepEqual([other.status, other.body.reasonCode], [400, "house.row.linked"]);

      // the find changes nothing of it
      await w.ok(["house", "family", "find", t.h, "--yes"]);
      assert.deepEqual([itemOf(w, t.h, "r1").person, itemOf(w, t.h, "r1").link!.by], [t.second, "user"]);

      const off = await post({ house: t.h, row: "r1", unlink: true });
      assert.equal(off.status, 200, JSON.stringify(off.body));
      assert.deepEqual([r1(off.body).person, r1(off.body).link], [undefined, undefined]);
      assert.deepEqual(r1(off.body).candidates.map((c: any) => c.person), [t.first], "whom the user took off is no candidate");
      const { updated: _a, ...now } = live(w, "r1")[0]!;
      const { updated: _b, ...then } = before[0]!;
      assert.deepEqual(now, then, "the hypothesis as it was");
      assert.equal(open(w).get<Task>(check.id)!.state, check.state);
      // the one left is alone now, and still strom does not link it: the user said a word here
      await w.ok(["house", "family", "find", t.h, "--yes"]);
      assert.equal(itemOf(w, t.h, "r1").person, undefined);
    } finally {
      await w.run(["live", "stop"]);
    }
    assert.ok(fs.existsSync(path.join(w.cwd, "strom.json")));
  } finally {
    w.cleanup();
    clock.stop();
  }
});
