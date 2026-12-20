// What the Strom app's house page asks of the research (spec 145 T31): a house asked for in its own turn (POST
// /houses/request top: false, strom house request --in-turn), a house whose municipality is no place record yet asked
// with it (town: "add", --add-town: the place made from the facts' text, never one of a name written already), where a
// house stands not found — a task by hand for the person with the research's steps (summary.locate, locateTask,
// locateSteps, the item of What waits), closed by the person's point, made for the houses an older strom left without
// one —, and a queued house's place in the queue (queuePos). Synthetic data only (made-up names), with diacritics,
// decomposed input and a non-Latin script.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { update } from "../../src/core/records.ts";
import { forHouse, houseRows, LOCATE_HAND_PREFIX, recordOf } from "../../src/core/houses.ts";
import { raiseHouseTasks } from "../../src/core/houseauto.ts";
import { LinkError, parseLink } from "../../src/core/links.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, Place, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AGENT = { env: { CLAUDECODE: "1" } };

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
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
const hands = (w: World, house: string) => open(w).list<Task>("task").filter((t) => t.origin === `${LOCATE_HAND_PREFIX}${house}`);

/**
 * The Lhotáks: Lhota (L0001) no. 9 and 12; Lhotka (decomposed in the facts) no. 5 and Лгота no. 2 with no place record;
 * Lhotice no. 3, two place records of that name (which one the facts mean is the person's to say).
 */
async function lhotaks(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
  await w.ok(["place", "add", "Lhotice", "--kind", "village"]); // L0002
  await w.ok(["place", "add", "Lhotice", "--kind", "hamlet"]); // L0003
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const p1 = await person("Kapradin /Lhoták/");
  const p2 = await person("Mlhoslav /Lhoták/");
  const fact = async (who: string, kind: string, date: string, place: string, house: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", place, "--house", house]);
  await fact(p1, "BIRT", "1900", "Lhota", "9");
  await fact(p2, "RESI", "1870", "Lhota", "12");
  await fact(p2, "BIRT", "1850", "Lhotka".normalize("NFD"), "5");
  await fact(p1, "RESI", "1920", "Лгота", "2");
  await fact(p2, "DEAT", "1910", "Lhotice", "3");
}

test("a house asked for from the app (spec 145 T31 Z1, Z2, Z4): top false in its own turn, town add makes its municipality a place from the facts (none of a name written already), the link carries town=add, queuePos as the queue ranks", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  await lhotaks(w);
  const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
  try {
    const status = (await request(`${url}/status?app=3.28.0`)).body;
    for (const f of ["house.request.top", "house.request.town", "house.locate.notFound", "house.queuePos"]) assert.ok(status.features.includes(f), f);
    const placesBefore = open(w).list<Place>("place").length;

    // the setting off: the link to the terminal carries town=add, the estimate counts the new municipality's skeleton
    const link = await request(`${url}/houses/request`, "POST", { house: "lhotka|5", town: "add" });
    assert.equal(link.status, 403, JSON.stringify(link.body));
    assert.deepEqual(parseLink(link.body.link), { action: "house", tree: open(w).config.id, do: "search", house: "lhotka|5", town: "add" });
    assert.equal(link.body.estimate.minutes, 30 + 20);
    assert.throws(() => parseLink(link.body.link.replace("town=add", "town=L0001")), LinkError);
    assert.equal(open(w).list<Place>("place").length, placesBefore, "nothing written");

    await w.ok(["config", "set", "houses", "on", "--for-tree"], { tty: true });

    // the body exact: top a boolean, town "add" alone
    for (const body of [
      { house: "lhota|9", top: "no" },
      { house: "lhota|9", town: "L0001" },
      { house: "lhota|9", town: true },
    ]) {
      const r = await request(`${url}/houses/request`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "house.body"], JSON.stringify([body, r.body]));
    }

    // top: false — its task in its own turn, never on top; the default (true) on top
    const inTurn = await request(`${url}/houses/request`, "POST", { house: "lhota|9", top: false });
    assert.equal(inTurn.status, 200, JSON.stringify(inTurn.body));
    const t9 = open(w).get<Task>(inTurn.body.task)!;
    assert.notEqual(t9.queueAt?.do, "next", JSON.stringify(t9.queueAt));
    assert.ok(t9.asked, "asked by the person all the same");
    const t12 = await request(`${url}/houses/request`, "POST", { house: "lhota|12", top: true });
    assert.equal(open(w).get<Task>(t12.body.task)!.queueAt?.do, "next");

    // no place record of its municipality: 400 house.town without town "add"
    const no = await request(`${url}/houses/request`, "POST", { house: "lhotka|5" });
    assert.deepEqual([no.status, no.body.code, no.body.reasonCode], [400, "house.body", "house.town"], JSON.stringify(no.body));
    // two places of that name written already: which one the facts mean is the person's — nothing made
    const same = await request(`${url}/houses/request`, "POST", { house: "lhotice|3", town: "add" });
    assert.deepEqual([same.status, same.body.code, same.body.reasonCode], [400, "house.body", "house.town.same"], JSON.stringify(same.body));
    assert.equal(open(w).list<Place>("place").length, placesBefore);
    // a house the research knows nothing of stays 404 (the app sends its changes first)
    assert.equal((await request(`${url}/houses/request`, "POST", { house: "nowhere|1", town: "add" })).status, 404);

    // town "add": the place made from the facts' text (NFC), its skeleton and the house's task on top
    const made = await request(`${url}/houses/request`, "POST", { house: "lhotka|5", town: "add" });
    assert.equal(made.status, 200, JSON.stringify(made.body));
    assert.match(made.body.place, /^L\d+$/u);
    const place = open(w).get<Place>(made.body.place)!;
    assert.equal(place.names[0]!.name, "Lhotka".normalize("NFC"));
    assert.deepEqual(validateRecord(place), []);
    assert.equal(made.body.house.place.id, made.body.place);
    assert.match(made.body.town, /^T\d+$/u, "its municipality's skeleton");
    assert.equal(open(w).get<Task>(made.body.task)!.queueAt?.do, "next");
    // asked again: the place is there, not made twice
    const twice = await request(`${url}/houses/request`, "POST", { house: "lhotka|5", town: "add" });
    assert.equal(twice.status, 200, JSON.stringify(twice.body));
    assert.equal(twice.body.place, undefined);
    assert.equal(open(w).list<Place>("place").filter((p) => p.names.some((n) => n.name === "Lhotka")).length, 1);

    // the terminal: --add-town with a non-Latin script, --in-turn; both one house alone
    const cyr = (await w.ok(["house", "request", "лгота|2", "--add-town", "--in-turn", "--yes", "--json"])).json;
    assert.equal(open(w).get<Place>(cyr.place)!.names[0]!.name, "Лгота");
    assert.notEqual(open(w).get<Task>(cyr.task)!.queueAt?.do, "next");
    for (const args of [
      ["house", "request", "lhota|9", "lhota|12", "--in-turn", "--yes"],
      ["house", "request", "lhota|9", "lhota|12", "--add-town", "--yes"],
    ]) {
      const r = await w.run(args);
      assert.notEqual(r.code, 0, args.join(" "));
    }

    // queuePos: each row queued with its task, as the queue ranks it (1 = next) — /queue's pos of the same task
    const list = (await request(`${url}/houses`)).body.houses as { key: string; state: string; task?: string; queuePos?: number }[];
    const queued = list.filter((h) => h.state === "queued" && h.task);
    assert.ok(queued.length >= 3, JSON.stringify(list));
    const q = (await request(`${url}/queue?from=0&count=100&kind=house`)).body;
    const pos = new Map((q.items as { id: string; pos?: number }[]).map((i) => [i.id, i.pos]));
    for (const h of queued) assert.equal(h.queuePos, pos.get(h.task!), JSON.stringify(h));
    for (const h of list.filter((x) => x.state !== "queued")) assert.equal(h.queuePos, undefined);
    const at = (key: string) => list.find((h) => h.key === key)!.queuePos!;
    assert.ok(at("lhota|12") < at("lhota|9"), "the one on top before the one in its turn");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
    clock.stop();
  }
});

test("where a house stands not found (spec 145 T31 Z3): a task by hand for the person with the research's steps, in GET /houses and What waits; the person's point closes it; the houses an older strom left get one, never again once dropped", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  await lhotaks(w);
  const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
  try {
    // --steps only with --none
    assert.notEqual((await w.run(["house", "add", "location", "lhota|9", "--lat", "49.6", "--lon", "15.1", "--how", "other", "--certainty", "high", "--steps", "x"], AGENT)).code, 0);
    const steps = "Stará katastrální mapa obce: parcela čp. 9, pak její místo dnes".normalize("NFD");
    const out = await w.ok(["house", "add", "location", "lhota|9", "--none", "--text", "Adresáře a katastr prošly, číslo nenalezeno.", "--steps", steps, "--json"], AGENT);
    const a9 = houseRows(open(w)).find((r) => r.key === "lhota|9")!.id!;
    assert.match(out.out, /T\d+/u);
    const [hand, ...more] = hands(w, a9);
    assert.ok(hand, "a task by hand");
    assert.equal(more.length, 0);
    assert.equal(hand!.state, "waiting");
    assert.equal(hand!.wait?.human, true, "the person's alone: no agent takes it");
    assert.equal(hand!.wait?.note, steps.normalize("NFC"));
    assert.equal(open(w).get<House>(a9)!.locationSearch?.steps, steps.normalize("NFC"));
    assert.ok(!forHouse(hand!), "no task of a house's research");
    assert.deepEqual(validateRecord(hand!), []);
    assert.deepEqual(validateRecord(open(w).get<House>(a9)!), []);
    // said again: the same task, its steps anew
    await w.ok(["house", "add", "location", "lhota|9", "--none", "--text", "Ani podruhé.", "--steps", "Mapa stabilního katastru", "--json"], AGENT);
    assert.deepEqual(hands(w, a9).map((t) => [t.id, t.wait?.note]), [[hand!.id, "Mapa stabilního katastru"]]);

    // the bridge: summary.locate notFound, its task, the steps; What waits: the house's key, houseDo locate
    const row = ((await request(`${url}/houses`)).body.houses as any[]).find((h) => h.key === "lhota|9");
    assert.deepEqual([row.summary.locate, row.summary.locateTask, row.summary.locateSteps], ["notFound", hand!.id, "Mapa stabilního katastru"]);
    const whole = (await request(`${url}/houses/lhota%7C9`)).body;
    assert.equal(whole.summary.locate, "notFound");
    const waits = (await request(`${url}/status/waiting`)).body.waiting as any[];
    const item = waits.find((i) => i.id === hand!.id);
    assert.ok(item, JSON.stringify(waits.map((i) => i.id)));
    assert.deepEqual([item.house, item.houseDo], ["lhota|9", "locate"]);

    // the person's point from the app: the task done, nothing more of it not found
    const point = await request(`${url}/houses/confirm`, "POST", { house: "lhota|9", what: "location", lat: 49.61, lon: 15.12 });
    assert.equal(point.status, 200, JSON.stringify(point.body));
    assert.equal(open(w).get<Task>(hand!.id)!.state, "done");
    const after = ((await request(`${url}/houses`)).body.houses as any[]).find((h) => h.key === "lhota|9");
    assert.deepEqual([after.summary.locate, after.summary.locateTask, after.summary.locateSteps], [undefined, undefined, undefined]);

    // an older strom: not found and no task by hand — made when the research raises its tasks (whatever the setting
    // houses says), once; the person's point untouched
    const tree = open(w);
    const a12 = tree.withTreeLock(() => recordOf(tree, houseRows(tree).find((r) => r.key === "lhota|12")!)).id;
    update<House>(tree, a12, "house", (h) => ({ ...h, locationSearch: { at: new Date().toISOString(), found: false, text: "Nic." } }), { op: "house.set", summary: "as an older strom left it" });
    assert.equal(hands(w, a12).length, 0);
    const raised = raiseHouseTasks(open(w));
    const repaired = hands(w, a12);
    assert.equal(repaired.length, 1);
    assert.ok(raised.includes(repaired[0]!.id));
    assert.ok(repaired[0]!.wait?.note, "the general note where no steps were given");
    raiseHouseTasks(open(w));
    assert.equal(hands(w, a12).length, 1, "never twice");
    assert.equal(open(w).get<House>(a9)!.location?.origin, "user", "the person's point untouched");
    // dropped by the person: not made again until the house is looked for again
    await w.ok(["task", "drop", repaired[0]!.id, "--reason", "Poloha se hledat nebude."], { tty: true });
    raiseHouseTasks(open(w));
    assert.deepEqual(hands(w, a12).map((t) => t.state), ["dropped"]);
    // the research's sure point closes one too
    await w.ok(["house", "add", "location", "lhota|12", "--none", "--text", "Znovu nic."], AGENT);
    const again = hands(w, a12).find((t) => t.state === "waiting")!;
    assert.ok(again, "looked for again: a new one");
    await w.ok(["house", "add", "location", "lhota|12", "--lat", "49.611", "--lon", "15.121", "--how", "other", "--certainty", "high", "--url", "https://example.org/mapa"], AGENT);
    assert.equal(open(w).get<Task>(again.id)!.state, "done");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
    clock.stop();
  }
});

test("the link house?do=search&town=add (spec 145 T31 Z2): a fixed value only; the municipality made a place from the facts with the house's task after the person's yes, none where a place of that name is written; without it one sentence", opts, async () => {
  const T = "0f6e1c2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
  const L = (q: string) => `strom-research://house?tree=${T}&do=search${q}`;
  assert.deepEqual(parseLink(L("&house=lhotka%7C5&town=add")), { action: "house", tree: T, do: "search", house: "lhotka|5", town: "add" });
  for (const bad of ["&house=lhotka%7C5&town=", "&house=lhotka%7C5&town=Lhotka", "&house=lhotka%7C5&town=L0001"]) assert.throws(() => parseLink(L(bad)), LinkError, bad);
  const w = new World();
  await lhotaks(w);
  const id = open(w).config.id;
  const link = (q: string, answers = ["", ""]) => w.run(["link", "open", `strom-research://house?tree=${id}&do=search${q}`], { tty: true, answers });
  const places = () => open(w).list<Place>("place").length;
  const before = places();
  // without town=add: one sentence, nothing written; two places of that name: the same
  for (const q of ["&house=lhotka%7C5", "&house=lhotice%7C3&town=add"]) {
    const r = await link(q);
    assert.doesNotMatch(r.out, /\d+ minut/u, r.out);
    assert.equal(places(), before, q);
  }
  // with it: asked, yes — the place from the facts' text, its skeleton and the house's task on top
  const yes = await link("&house=lhotka%7C5&town=add", ["y", ""]);
  assert.equal(yes.code, 0, yes.out + yes.err);
  const made = open(w).list<Place>("place").find((p) => p.names[0]?.name === "Lhotka");
  assert.ok(made, yes.out);
  const tasks = open(w).list<Task>("task").filter((t) => forHouse(t));
  assert.ok(tasks.some((t) => t.origin === `house:town:${made!.id}`), JSON.stringify(tasks.map((t) => t.origin)));
  assert.ok(tasks.some((t) => t.origin.startsWith("house:A") && t.queueAt?.do === "next"));
  w.cleanup();
});
