// What the research of a house went through in time (spec 145 T35): its window written when a task of its history
// closes done (the family's time there with the holders and residents found, only ever widened, nothing later once it
// reaches the last hundred years), the brief keeping the agent to it, the person extending it one holder further
// (strom house extend, POST /houses/extend {house | houses, dir, top?, preview?}), the agent saying nothing further is
// that way (strom house add window-end), a house researched before its window computed when read. Synthetic data only
// (made-up names), with diacritics, decomposed input and a name in Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { archiveRow, houseRows, housesOfTask, houseWork, listRow, setHouse } from "../../src/core/houses.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const UNATTENDED = { env: { AI_AGENT: "1", STROM_NONINTERACTIVE: "1" } };
const APP = "https://beta.stromapp.info";

function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> {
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
const rowOf = (w: World, number: string) => houseRows(open(w), { on: true }).find((r) => r.place.id === "L0001" && r.house === number)!;
const refOf = (w: World, number: string) => rowOf(w, number).id ?? rowOf(w, number).key;
const liveHistory = (w: World, id: string) => open(w).list<Task>("task").find((t) => !t.retracted && houseWork(t) === "house" && housesOfTask(t).includes(id) && t.state !== "done" && t.state !== "dropped");

/**
 * Lhota (L0001): no. 9 of the Lhotáks (Ozubec 1840–1900, his son Mlhoslav 1870, Žofie decomposed 1845), no. 33 Борис
 * Лхотак's (1890), no. 21 of Kvído Lhota's (1850, never researched).
 */
async function village(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const ozubec = await person("Ozubec /Lhoták/");
  const mlhoslav = await person("Mlhoslav /Lhoták/");
  const zofie = await person("Žofie /Lhotáková/".normalize("NFD"));
  const kvido = await person("Kvído /Lhota/");
  const boris = await person("Борис /Лхотак/");
  await w.ok(["family", "add", "--partner", ozubec, "--partner", zofie, "--child", mlhoslav]);
  await w.ok(["config", "set", "main.person", mlhoslav, "--for-tree"]);
  const fact = async (who: string, kind: string, date: string, house: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", "Lhota", "--house", house]);
  await fact(ozubec, "BIRT", "1840", "9");
  await fact(ozubec, "DEAT", "1900", "9");
  await fact(zofie, "BIRT", "1845", "9");
  await fact(mlhoslav, "BIRT", "1870", "9");
  await fact(kvido, "BIRT", "1850", "21");
  await fact(boris, "BIRT", "1890", "33");
}

/** The task of a house's history worked by its agent: its list gone through, the items given, closed done. */
async function research(w: World, house: string, items: string[][]) {
  const t = liveHistory(w, house)!;
  assert.ok(t, `no task of the house ${house}`);
  await w.ok(["session", "start", t.id], AGENT);
  for (const q of ["adresní místo", "pomístní jména", "ortofoto"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
  await w.ok(["house", "add", "passed", house, "--checklist", "--what", "prošlo: adresní místo, pomístní jména, ortofoto"], AGENT);
  await w.ok(["house", "add", "look", house, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
  await w.ok(["house", "add", "look-check", house, "--next", "none", "--text", "obrázek domu nikde"], AGENT);
  for (const item of items) await w.ok(["house", "add", ...item], AGENT);
  await w.ok(["session", "close", "--done", "dům prošel", "--next", "další dům"], AGENT);
  return t;
}

const windowOf = async (w: World, ref: string) => (await w.ok(["house", "show", ref, "--json"])).json.house.window as Record<string, any> | undefined;

test("the window of a house: written at its research's close, kept by the brief, extended by the person one holder further, ended by the agent, computed for one researched before", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await village(w);
    await w.ok(["house", "request", refOf(w, "9"), "--yes"]);
    const h9 = rowOf(w, "9").id!;
    // not researched yet: no window, nothing to extend (house.unresearched, the command that researches it)
    assert.equal(await windowOf(w, h9), undefined);
    const early = await w.run(["house", "extend", h9, "--dir", "past", "--yes", "--json"]);
    assert.notEqual(early.code, 0);
    assert.match(early.out + early.err, /house\.unresearched/u);
    assert.match(early.out + early.err, new RegExp(`strom house request ${h9}`, "u"));

    // its brief: the family's time there, one holder before and one after, nothing further
    const first = liveHistory(w, h9)!;
    const brief = (await w.ok(["brief", first.id], AGENT)).out.normalize("NFC");
    assert.match(brief, /the family's time here: 1840–1900 \(the facts of the tree's people\)[^\n]*one holder before[^\n]*one after[^\n]*nothing earlier or later/u);
    assert.doesNotMatch(brief, /this task extends/u);

    // its research closed done: the holder before the family (1820) and a resident after it (1905–1912) widen it
    await research(w, h9, [
      ["holder", h9, "--name", "Ozubec Lhoták".normalize("NFD"), "--since", "1858", "--until", "1900", "--how", "inheritance"],
      ["holder", h9, "--name", "Bodlák Lhoták", "--since", "1820", "--until", "1858", "--how", "purchase"],
      ["resident", h9, "--name", "Ратибор Лхотак", "--role", "lodger", "--since", "1905", "--until", "1912"],
    ]);
    const stored = open(w).get<House>(h9)!.window!;
    assert.deepEqual([stored.from, stored.to, stored.past, stored.future, stored.task], [1820, 1912, undefined, undefined, first.id]);
    assert.deepEqual(validateRecord(open(w).get<House>(h9)!), []);
    assert.deepEqual(await windowOf(w, h9), { from: 1820, to: 1912, past: "more", future: "more" });

    // the person extends it: an agent is refused, without a terminal the yes is asked with the command that gives it
    assert.notEqual((await w.run(["house", "extend", h9, "--dir", "past", "--yes"], UNATTENDED)).code, 0);
    const needs = await w.run(["house", "extend", h9, "--dir", "past", "--json"]);
    assert.notEqual(needs.code, 0);
    assert.match(needs.out + needs.err, new RegExp(`strom house extend ${h9} --dir past --yes`, "u"));
    assert.notEqual((await w.run(["house", "extend", h9, "--dir", "sideways", "--yes"])).code, 0);
    const asked = (await w.ok(["house", "extend", h9, "--dir", "past", "--yes", "--json"])).json;
    assert.deepEqual([asked.house, asked.dir, asked.made, asked.asked], [h9, "past", true, true]);
    const ext = open(w).get<Task>(asked.task)!;
    assert.deepEqual([ext.extend, ext.origin, ext.subject, ext.level], ["past", `house:${h9}`, [h9], first.level]);
    assert.ok(ext.queueAt, "on top of the queue");
    assert.match(ext.what, /dál do minulosti/u);
    assert.match(ext.why, /1820–1912/u);
    assert.deepEqual((await windowOf(w, h9))!.extending, { dir: "past", status: "queued", task: ext.id });
    // asked again: its task alive given back, none made
    const again = (await w.ok(["house", "extend", h9, "--dir", "future", "--yes", "--json"])).json;
    assert.deepEqual([again.task, again.made, again.dir], [ext.id, false, "past"]);

    // its brief: only the one holder before 1820, nothing inside again, how to say nothing was found
    const eb = (await w.ok(["brief", ext.id], AGENT)).out.normalize("NFC");
    assert.match(eb, /this task extends what was studied \(1820–1912\) to the past: the one holder before 1820 and the residents of his time — nothing inside 1820–1912 again/u);
    assert.match(eb, new RegExp(`strom house add window-end ${h9} --dir past --text`, "u"));
    assert.doesNotMatch(eb, /the family's time here/u);

    // the agent finds nothing earlier: said with why, the window's past none — nothing further that way
    await w.ok(["session", "start", ext.id], AGENT);
    assert.equal((await windowOf(w, h9))!.extending.status, "running");
    await w.ok(["house", "add", "window-end", h9, "--dir", "past", "--text", "pozemková kniha prošla od založení".normalize("NFD")], AGENT);
    const ended = open(w).get<House>(h9)!;
    assert.deepEqual([ended.window!.past, ended.window!.from, ended.window!.to, ended.window!.task], ["none", 1820, 1912, ext.id]);
    assert.ok(ended.unknown.some((u) => u.text === "Nic staršího o domě nenalezeno: pozemková kniha prošla od založení"));
    // its list gone through as in every task of its history (the close's check unchanged)
    for (const q of ["pozemková kniha", "matrika podle čísla", "katastr"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
    await w.ok(["house", "add", "passed", h9, "--checklist", "--what", "prošlo: pozemková kniha před rokem 1820"], AGENT);
    await w.ok(["session", "close", "--done", "nic staršího", "--next", "další dům"], AGENT);
    const after = await windowOf(w, h9);
    assert.deepEqual(after, { from: 1820, to: 1912, past: "none", future: "more" });
    // past: nothing further (house.window.none); both: only the future left
    const none = await w.run(["house", "extend", h9, "--dir", "past", "--yes", "--json"]);
    assert.notEqual(none.code, 0);
    assert.match(none.out + none.err, /house\.window\.none/u);
    const both = (await w.ok(["house", "extend", h9, "--dir", "both", "--in-turn", "--yes", "--json"])).json;
    assert.deepEqual([both.dir, both.made], ["future", true]);
    assert.equal(open(w).get<Task>(both.task)!.extend, "future");
    assert.equal(open(w).get<Task>(both.task)!.queueAt, undefined, "in its own turn");

    // a house researched before its window was written: computed when read, never written — nothing further either way
    const t = open(w);
    t.withTreeLock(() => setHouse(t, h9, (x) => void delete x.window, "as before T35"));
    t.commit("as before T35");
    assert.deepEqual(await windowOf(w, h9), { from: 1820, to: 1912, past: "none", future: "none", extending: { dir: "future", status: "queued", task: both.task } });
    assert.equal(open(w).get<House>(h9)!.window, undefined);
    // its task waiting for the person (a question of the agent's): waiting, not queued
    await w.ok(["session", "start", both.task], AGENT);
    await w.ok(["task", "wait", both.task, "--on", "Která Lhota?"], AGENT);
    await w.ok(["session", "close", "--summary", "čeká na upřesnění", "--next", "upřesnit obec"], AGENT);
    assert.equal((await windowOf(w, h9))!.extending.status, "waiting");

    // no. 33 (Cyrillic): a resident up to the last hundred years — nothing later looked for
    await w.ok(["house", "request", refOf(w, "33"), "--yes"]);
    const h33 = rowOf(w, "33").id!;
    await research(w, h33, [["resident", h33, "--name", "Борис Лхотак", "--role", "farmer", "--since", "1890", "--until", "1950", "--died", "1950", "--url", "https://example.org/matrika"]]);
    assert.deepEqual(await windowOf(w, h33), { from: 1890, to: 1950, past: "more", future: "none" });
    const later = await w.run(["house", "extend", h33, "--dir", "future", "--yes", "--json"]);
    assert.match(later.out + later.err, /house\.window\.none/u);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the history of houses extended in the app: POST /houses/extend one house or several, preview, the codes; its features; the device as a request", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await village(w);
    await w.ok(["house", "request", refOf(w, "9"), "--yes"]);
    const h9 = rowOf(w, "9").id!;
    await research(w, h9, [["holder", h9, "--name", "Bodlák Lhoták", "--since", "1820", "--until", "1858", "--how", "purchase"]]);
    const k21 = refOf(w, "21");
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      for (const f of ["house.window", "house.extend"]) {
        assert.ok(status.features.includes(f), f);
        assert.ok((BRIDGE_FEATURES as readonly string[]).includes(f), f);
      }
      // the house whole: its window
      const detail = (await request(`${url}/houses/${encodeURIComponent(h9)}`)).body;
      assert.deepEqual(detail.window, { from: 1820, to: 1900, past: "more", future: "more" });
      assert.equal((await request(`${url}/houses/${encodeURIComponent(k21)}`)).body.window, undefined);

      // spec 208 (feature house.researched): where it stands looked for after its research — its last task is of its place,
      // its history stays said as gone through, in its row and whole; one never researched says nothing, an archive neither
      assert.ok(status.features.includes("house.researched"));
      const place = (await w.ok(["house", "locate", h9, "--many", "--yes", "--json"])).json.locate[0].task as string;
      await w.ok(["session", "start", place], AGENT);
      await w.ok(["house", "add", "location", h9, "--lat", "49.81252", "--lon", "15.43199", "--how", "today-number", "--certainty", "high"], AGENT);
      await w.ok(["session", "close", "--done", "poloha nalezena", "--next", "nic"], AGENT);
      const rows = (await request(`${url}/houses`)).body.houses as Record<string, any>[];
      const nine = rows.find((h) => h.id === h9)!;
      assert.deepEqual([nine.state, nine.lookTask, nine.researched], ["done", true, true]);
      assert.equal((await request(`${url}/houses/${h9}`)).body.researched, true);
      assert.ok(!("researched" in (await request(`${url}/houses/${encodeURIComponent(k21)}`)).body));
      assert.ok(!("researched" in listRow(archiveRow(rowOf(w, "9")))));

      // the body: dir past|future|both, nothing else
      for (const body of [{ house: h9 }, { house: h9, dir: "up" }, { house: h9, dir: "past", top: "yes" }, { house: h9, dir: "past", more: 1 }]) {
        const r = await request(`${url}/houses/extend`, "POST", body);
        assert.deepEqual([r.status, r.body.code], [400, "house.body"], JSON.stringify(body));
      }
      // not researched: 400 with its reasonCode; no such house: 404
      const early = await request(`${url}/houses/extend`, "POST", { house: k21, dir: "past" });
      assert.deepEqual([early.status, early.body.code, early.body.reasonCode], [400, "house.body", "house.unresearched"]);
      const unknown = await request(`${url}/houses/extend`, "POST", { house: "Lhota|99", dir: "past" });
      assert.deepEqual([unknown.status, unknown.body.code], [404, "house.unknown"]);

      // preview of several: nothing written
      const head = (await request(`${url}/status`)).body.head;
      const preview = await request(`${url}/houses/extend`, "POST", { houses: [h9, k21], dir: "both", preview: true });
      assert.equal(preview.status, 200);
      assert.deepEqual([preview.body.preview, preview.body.houses, preview.body.alive, preview.body.tasks], [true, [h9], [], 1]);
      assert.deepEqual(preview.body.skipped, [{ house: k21, reasonCode: "house.unresearched" }]);
      assert.equal(typeof preview.body.estimate.minutes, "number");
      assert.equal((await request(`${url}/status`)).body.head, head);

      // one house: its task on top of the queue, the house whole with its window extending
      const one = await request(`${url}/houses/extend`, "POST", { house: h9, dir: "future" });
      assert.equal(one.status, 200, JSON.stringify(one.body));
      assert.equal(one.body.made, true);
      assert.deepEqual(one.body.house.window.extending, { dir: "future", status: "queued", task: one.body.task });
      assert.ok(one.body.head && one.body.parent);
      assert.equal(open(w).get<Task>(one.body.task)!.extend, "future");
      // several: the alive one given back
      const many = await request(`${url}/houses/extend`, "POST", { houses: [h9, k21], dir: "past", top: true });
      assert.equal(many.status, 200);
      assert.deepEqual(many.body.tasks, [{ house: h9, task: one.body.task, dir: "future", made: false }]);
      assert.deepEqual(many.body.skipped, [{ house: k21, reasonCode: "house.unresearched" }]);

      // the device: as the history of a house asked for
      const asked = deviceAllows("POST", "houses/request", { house: "A12" });
      assert.deepEqual(deviceAllows("POST", "houses/extend", { house: "A12", dir: "past" }), { ...asked, path: "houses/extend" });
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});
