// Several houses of a municipality asked at once (spec 145 T18, the ⋯ of a municipality in the Strom app's window of
// houses): where they stand (strom house locate, POST /houses/locate), their history (strom house request with several
// houses or --town, POST /houses/request {houses, top?}), their stories (strom house story with several, POST
// /houses/story {houses}) — only the houses that need it, the others skipped with why, one alive given back; preview:
// true says what it would do and what it takes, nothing written. Synthetic data only (made-up names), with diacritics,
// decomposed input and a name in Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { houseRows, housesOfTask, houseWork, townOfTask } from "../../src/core/houses.ts";
import { houseStoryOf } from "../../src/core/housestory.ts";
import { runOrder } from "../../src/core/queue.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const UNATTENDED = { env: { AI_AGENT: "1", STROM_NONINTERACTIVE: "1" } };
const APP = "https://beta.stromapp.info";

interface Answer {
  status: number;
  body: any;
}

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
const live = (t: Task) => !t.retracted && (t.state === "open" || t.state === "doing" || t.state === "waiting");
const historyTasks = (w: World) => open(w).list<Task>("task").filter((t) => live(t) && houseWork(t) === "house");
const townTasks = (w: World) => open(w).list<Task>("task").filter((t) => live(t) && houseWork(t) === "town");
const locateTasks = (w: World) => open(w).list<Task>("task").filter((t) => live(t) && houseWork(t) === "look" && !!t.lookLocate);
const storyTasks = (w: World) => open(w).list<Task>("task").filter((t) => live(t) && houseStoryOf(t) !== undefined);

/**
 * Lhota (L0001): no. 9 and no. 14 of the Lhotáks (Ozubec and his son Mlhoslav in 9, Bodlák in 14), no. 21 of the Lhotas
 * (Kvído, another surname), no. 33 Борис Лхотак's (Cyrillic, another surname still), no. 30 a house the person added with
 * nobody of the tree in it. The history of the houses off: nothing by itself.
 */
async function village(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const ozubec = await person("Ozubec /Lhoták/");
  const mlhoslav = await person("Mlhoslav /Lhoták/");
  const bodlak = await person("Bodlák /Lhoták/".normalize("NFD"));
  const kvido = await person("Kvído /Lhota/");
  const boris = await person("Борис /Лхотак/");
  await w.ok(["family", "add", "--partner", ozubec, "--child", mlhoslav]);
  await w.ok(["family", "add", "--partner", bodlak, "--child", ozubec]);
  await w.ok(["config", "set", "main.person", mlhoslav, "--for-tree"]);
  const fact = async (who: string, kind: string, date: string, house: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", "Lhota", "--house", house]);
  await fact(ozubec, "BIRT", "1840", "9");
  await fact(mlhoslav, "BIRT", "1870", "9");
  await fact(bodlak, "BIRT", "1810", "14");
  await fact(kvido, "BIRT", "1850", "21");
  await fact(boris, "BIRT", "1860", "33");
  const h30 = (await w.ok(["house", "add", "L0001", "30", "--json"])).json.house.id as string;
  return { h30 };
}

const rowOf = (w: World, number: string) => houseRows(open(w), { on: true }).find((r) => r.place.id === "L0001" && r.house === number)!;
const refOf = (w: World, number: string) => rowOf(w, number).id ?? rowOf(w, number).key;

test("the history of several houses: only those that need it, grouped as the research groups them, the skeleton first; preview writes nothing; on top of the queue in the order asked", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h30 } = await village(w);
    const refs = ["9", "14", "21", "33"].map((n) => refOf(w, n));
    // an agent is refused; without a terminal --yes is asked for (the person's word, with the command that gives it)
    assert.notEqual((await w.run(["house", "request", "--town", "L0001", "--yes"], UNATTENDED)).code, 0);
    const needs = await w.run(["house", "request", "--town", "L0001", "--json"]);
    assert.notEqual(needs.code, 0);
    assert.match(`${needs.out}${needs.err}`, /house\.request/u);
    assert.match(`${needs.out}${needs.err}`, /strom house request --town L0001 --yes/u);
    assert.deepEqual(historyTasks(w), []);
    // --with goes with one house only
    assert.notEqual((await w.run(["house", "request", refs[0]!, refs[1]!, "--with", refs[2]!, "--yes"])).code, 0);

    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      for (const f of ["house.locate", "house.requestMany", "house.storyMany"]) {
        assert.ok(status.features.includes(f), f);
        assert.ok((BRIDGE_FEATURES as readonly string[]).includes(f), f);
      }
      // preview: the groups (the Lhotáks' two houses together, the Lhotas', the Лхотакs' each alone), one skeleton, the
      // person's house of nobody skipped — nothing written
      const head = (await request(`${url}/status`)).body.head;
      const preview = await request(`${url}/houses/request`, "POST", { houses: [...refs, h30, "nowhere|1"], preview: true });
      assert.equal(preview.status, 200, JSON.stringify(preview.body));
      assert.equal(preview.body.preview, true);
      assert.deepEqual(preview.body.groups, [[refs[0], refs[1]], [refs[2]], [refs[3]]]);
      assert.deepEqual([preview.body.tasks, preview.body.towns, preview.body.alive], [3, 1, []]);
      assert.deepEqual(preview.body.skipped, [
        { house: "nowhere|1", reasonCode: "house.unknown" },
        { house: h30, reasonCode: "house.unknown" },
      ]);
      assert.equal(preview.body.estimate.measured, false);
      assert.ok(preview.body.estimate.minutes > 0);
      assert.equal(preview.body.estimate.usd, undefined, "no price where none was measured");
      assert.deepEqual(historyTasks(w), []);
      assert.equal((await request(`${url}/status`)).body.head, head);

      // a strange body, too many houses
      for (const [body, code, reason] of [
        [{ houses: refs, more: 1 }, "house.body", undefined],
        [{ houses: refs, top: "yes" }, "house.body", undefined],
        [{ houses: Array.from({ length: 101 }, (_, i) => `lhota|${i + 1}`) }, "house.body", "house.many"],
      ] as const) {
        const r = await request(`${url}/houses/request`, "POST", body);
        assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [400, code, reason], JSON.stringify([body, r.body]));
      }

      // asked, on top of the queue: 21 first, then the Lhotáks' (9 asked with 14), then 33 — the skeleton before them all
      const asked = await request(`${url}/houses/request`, "POST", { houses: [refs[2], refs[0], refs[1], refs[3], h30], top: true });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      assert.ok(asked.body.head && asked.body.parent && asked.body.head !== asked.body.parent);
      assert.deepEqual(asked.body.skipped, [{ house: h30, reasonCode: "house.unknown" }]);
      const made = asked.body.tasks as { task: string; houses: string[]; made: boolean }[];
      assert.equal(made.length, 3);
      assert.ok(made.every((t) => t.made));
      const [t21, t9, t33] = made.map((m) => open(w).get<Task>(m.task)!);
      const numbers = (t: Task) => housesOfTask(t).map((id) => open(w).get<House>(id)!.house);
      assert.deepEqual([numbers(t21!), numbers(t9!), numbers(t33!)], [["21"], ["9", "14"], ["33"]]);
      for (const t of [t21!, t9!, t33!]) {
        assert.deepEqual([t.queueAt?.do, !!t.asked], ["next", true]);
        assert.deepEqual(validateRecord(t as never), []);
      }
      const [town] = townTasks(w);
      assert.ok(town);
      assert.deepEqual(asked.body.towns, [{ task: town!.id, town: "L0001" }]);
      assert.equal(townOfTask(town!), "L0001");
      const order = runOrder(open(w)).map((r) => r.task.id);
      const at = (id: string) => order.indexOf(id);
      assert.ok(at(town!.id) >= 0 && at(town!.id) < at(t21!.id), JSON.stringify(order));
      assert.ok(at(t21!.id) < at(t9!.id) && at(t9!.id) < at(t33!.id), JSON.stringify(order));

      // again: alive given back, none made
      const again = await request(`${url}/houses/request`, "POST", { houses: [refs[0], refs[3]], preview: true });
      assert.deepEqual([again.body.tasks, again.body.houses, again.body.alive.length], [0, [], 2]);
      const twice = await request(`${url}/houses/request`, "POST", { houses: [refs[0]] });
      assert.equal(twice.status, 200);
      assert.deepEqual(twice.body.tasks.map((t: any) => [t.task, t.made]), [[t9!.id, false]]);
      assert.equal(historyTasks(w).length, 3);

      // the device: the house's own routes, the new one too
      const story = deviceAllows("POST", "houses/story", { house: "A12" });
      assert.deepEqual(deviceAllows("POST", "houses/locate", { houses: ["A12"] }), { ...story, path: "houses/locate" });
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the history of a municipality's houses in the terminal: --town in the queue's own order, a skeleton begun not raised again", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await village(w);
    const out = (await w.ok(["house", "request", "--town", "Lhota", "--yes", "--json"])).json;
    assert.equal(out.asked, true);
    assert.equal(out.tasks.length, 3);
    assert.equal(out.towns.length, 1);
    assert.deepEqual(out.skipped.map((s: any) => s.reasonCode), ["house.unknown"]);
    const tasks = historyTasks(w);
    assert.equal(tasks.length, 3);
    // the queue's own order: none on top (the skeleton raised by them is, as for one house)
    assert.ok(tasks.every((t) => t.queueAt === undefined && t.asked), JSON.stringify(tasks.map((t) => [t.id, t.queueAt])));
    // again: those alive given back, none made
    const again = (await w.ok(["house", "request", "--town", "L0001", "--yes", "--json"])).json;
    assert.deepEqual(again.tasks.map((t: any) => t.made), [false, false, false]);
    assert.equal(historyTasks(w).length, 3);
    assert.equal(townTasks(w).length, 1);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("where houses stand: one task a municipality on top of the queue for the houses with no point good enough; preview; skipped as located; an archive refused", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h30 } = await village(w);
    const h9 = (await w.ok(["house", "add", "L0001", "9", "--json"])).json.house.id as string;
    await w.ok(["house", "add", "location", h9, "--lat", "49.81252", "--lon", "15.43199", "--how", "today-number", "--certainty", "high"], AGENT);
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const preview = await request(`${url}/houses/locate`, "POST", { houses: [h9, h30, refOf(w, "21")], preview: true });
      assert.equal(preview.status, 200, JSON.stringify(preview.body));
      assert.deepEqual([preview.body.houses, preview.body.tasks], [[h30, refOf(w, "21")], 1]);
      assert.deepEqual(preview.body.skipped, [{ house: h9, reasonCode: "house.located" }]);
      assert.equal(preview.body.estimate.measured, false);
      assert.deepEqual(locateTasks(w), []);
      // one house as {house}
      const one = await request(`${url}/houses/locate`, "POST", { house: h30, preview: true });
      assert.deepEqual([one.status, one.body.houses], [200, [h30]]);

      const asked = await request(`${url}/houses/locate`, "POST", { houses: [h9, h30, refOf(w, "21")] });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      assert.equal(asked.body.locate.length, 1);
      const [t] = locateTasks(w);
      assert.equal(asked.body.locate[0].task, t!.id);
      assert.equal(asked.body.locate[0].made, true);
      assert.equal(t!.queueAt?.do, "next");
      assert.equal(housesOfTask(t!).length, 2);
      assert.ok(housesOfTask(t!).includes(h30));
      assert.deepEqual(validateRecord(t as never), []);
      // again: alive, none made
      const again = await request(`${url}/houses/locate`, "POST", { houses: [h30], preview: true });
      assert.deepEqual([again.body.tasks, again.body.alive], [0, [h30]]);
    } finally {
      await w.run(["live", "stop"]);
    }
    // the terminal: --town, the rest of the municipality joins the task alive (not at work yet)
    const cli = (await w.ok(["house", "locate", "--town", "L0001", "--yes", "--json"])).json;
    assert.equal(cli.asked, true);
    assert.equal(locateTasks(w).length, 1);
    assert.ok(housesOfTask(locateTasks(w)[0]!).length >= 4, JSON.stringify(housesOfTask(locateTasks(w)[0]!)));
    // an agent is refused
    assert.notEqual((await w.run(["house", "locate", h30, "--yes"], UNATTENDED)).code, 0);
    // an archive: refused, nothing written
    await w.ok(["mode", "archive"], { tty: true });
    assert.notEqual((await w.run(["house", "locate", "--town", "L0001", "--yes"])).code, 0);
    const again = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      const r = await request(`${again.url}/houses/locate`, "POST", { houses: [h30] });
      assert.deepEqual([r.status, r.body.code], [409, "house.archive"], JSON.stringify(r.body));
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the stories of several houses: only those whose history was researched and with no story yet, on top of the queue in the order asked", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h30 } = await village(w);
    await w.ok(["config", "set", "stories", "no", "--for-tree"], { tty: true });
    // the history of the Lhotáks' houses (9 with 14) and of 21 researched by its agent
    await w.ok(["house", "request", "--town", "L0001", "--yes"]);
    for (const t of historyTasks(w).filter((x) => !housesOfTask(x).some((id) => open(w).get<House>(id)!.house === "33"))) {
      await w.ok(["session", "start", t.id], AGENT);
      for (const q of ["adresní místo", "pomístní jména", "ortofoto"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
      for (const a of housesOfTask(t)) {
        await w.ok(["house", "add", "passed", a, "--checklist", "--what", "prošlo: adresní místo, pomístní jména, ortofoto"], AGENT);
        await w.ok(["house", "add", "look", a, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
        await w.ok(["house", "add", "look-check", a, "--next", "none", "--text", "obrázek domu nikde"], AGENT);
      }
      await w.ok(["session", "close", "--done", "dům prošel", "--next", "další dům"], AGENT);
    }
    const id = (n: string) => rowOf(w, n).id!;
    const [h9, h14, h21, h33] = ["9", "14", "21", "33"].map(id) as [string, string, string, string];
    assert.deepEqual(storyTasks(w), []);
    // preview: 33 not researched yet, 30 neither (nobody of the tree), an unknown one
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const preview = await request(`${url}/houses/story`, "POST", { houses: [h21, h9, h14, h33, h30, "nowhere|1"], preview: true });
      assert.equal(preview.status, 200, JSON.stringify(preview.body));
      assert.deepEqual([preview.body.houses, preview.body.tasks], [[h21, h9, h14], 3]);
      assert.deepEqual(preview.body.skipped, [
        { house: "nowhere|1", reasonCode: "house.unknown" },
        { house: h33, reasonCode: "house.story.early" },
        { house: h30, reasonCode: "house.story.early" },
      ]);
      assert.deepEqual(storyTasks(w), []);
      const asked = await request(`${url}/houses/story`, "POST", { houses: [h21, h9, h14, h33] });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      assert.deepEqual(asked.body.tasks.map((t: any) => [t.house, t.made]), [[h21, true], [h9, true], [h14, true]]);
      const tasks = asked.body.tasks.map((t: any) => open(w).get<Task>(t.task)!);
      for (const t of tasks) assert.deepEqual([t.queueAt?.do, !!t.asked, t.level], ["next", true, "narrate"]);
      const order = runOrder(open(w)).map((r) => r.task.id);
      const pos = tasks.map((t: Task) => order.indexOf(t.id));
      assert.ok(pos[0] >= 0 && pos[0] < pos[1] && pos[1] < pos[2], JSON.stringify([order, pos]));
      // again: alive
      const again = await request(`${url}/houses/story`, "POST", { houses: [h9], preview: true });
      assert.deepEqual([again.body.tasks, again.body.alive], [0, [h9]]);
      // one house as before ({house}) unchanged
      const one = await request(`${url}/houses/story`, "POST", { house: h9 });
      assert.deepEqual([one.status, one.body.made], [200, false]);
    } finally {
      await w.run(["live", "stop"]);
    }
    // the terminal: --town, those alive given back, none made
    const cli = (await w.ok(["house", "story", "--town", "L0001", "--yes", "--json"])).json;
    assert.deepEqual(cli.tasks.map((t: any) => t.made), [false, false, false]);
    assert.equal(storyTasks(w).length, 3);
    // a house with nothing to ask: told so, nothing written
    const none = (await w.ok(["house", "story", h33, "--many", "--yes", "--json"])).json;
    assert.deepEqual([none.asked, none.skipped], [false, [{ house: h33, reasonCode: "house.story.early" }]]);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("1216: history done only by a task of its history; where houses stand skips one whose history waits and comes first; its why without a picture; an estimate in every answer", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await village(w);
    // 21: where it stands asked and found by its agent — a done task of its look, none of its history
    const first = (await w.ok(["house", "locate", refOf(w, "21"), "--many", "--yes", "--json"])).json;
    assert.equal(first.locate.length, 1);
    const located = open(w).get<Task>(first.locate[0].task)!;
    // N3: asked for itself, no search for a picture waits for it
    assert.doesNotMatch(located.why, /obrázk/u);
    assert.match(located.why, /^Vyžádáno: poloha domů/u);
    const h21 = rowOf(w, "21").id!;
    await w.ok(["session", "start", located.id], AGENT);
    await w.ok(["house", "add", "location", h21, "--lat", "49.81252", "--lon", "15.43199", "--how", "today-number", "--certainty", "high"], AGENT);
    await w.ok(["session", "close", "--done", "poloha nalezena", "--next", "nic"], AGENT);
    assert.equal(open(w).get<Task>(located.id)!.state, "done");
    assert.equal(rowOf(w, "21").state, "done", "the house's row done by its look alone");

    // N1: its history never researched — its story still early, and its history asked as any other (the two agree)
    const story = (await w.ok(["house", "story", h21, "--many", "--yes", "--json"])).json;
    assert.deepEqual(story.skipped, [{ house: h21, reasonCode: "house.story.early" }]);
    // N4: nothing to ask — the estimate still in the answer
    assert.deepEqual([story.asked, story.tasks, story.estimate], [false, [], { minutes: 0, measured: false }]);

    // N2: 9's history asked in the queue's own order — where 9 stands is left to it; 14 alone gets its task, first
    await w.ok(["house", "request", refOf(w, "9"), "--many", "--yes"]);
    const [history] = historyTasks(w);
    assert.ok(history && history.queueAt === undefined);
    const h9 = housesOfTask(history!)[0]!;
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      // spec 208 (feature house.lookTask): the row's task only of its place, said under a key of its own — its look stays
      // the state of its look, as an older app reads it; a house whose history is asked, or one with no task, has no key
      assert.ok(((await request(`${info.url}/status`)).body.features as string[]).includes("house.lookTask"));
      const listed = (await request(`${info.url}/houses`)).body.houses as Record<string, any>[];
      const by = (id: string) => listed.find((h) => h.id === id)!;
      assert.deepEqual([by(h21).state, by(h21).work, by(h21).lookTask, by(h21).look], ["done", "house", true, { status: null }]);
      assert.deepEqual([by(h9).state, by(h9).work, "lookTask" in by(h9), by(h9).look], ["queued", "house", false, { status: null }]);
      assert.ok(listed.every((h) => !("lookTask" in h) || (h.lookTask === true && h.work === "house" && h.task)));
      assert.equal((await request(`${info.url}/houses/${h21}`)).body.lookTask, true);
      assert.ok(listed.every((h) => !("researched" in h)), "no history of a house done: a place found is none");
      const plan = await request(`${info.url}/houses/request`, "POST", { houses: [h21], preview: true });
      assert.equal(plan.status, 200, JSON.stringify(plan.body));
      assert.deepEqual([plan.body.houses, plan.body.skipped, plan.body.tasks], [[h21], [], 1]);
      const preview = await request(`${info.url}/houses/locate`, "POST", { houses: [h9, refOf(w, "14")], preview: true });
      assert.equal(preview.status, 200, JSON.stringify(preview.body));
      assert.deepEqual(preview.body.skipped, [{ house: h9, reasonCode: "house.locate.history" }]);
      assert.deepEqual([preview.body.houses, preview.body.tasks], [[refOf(w, "14")], 1]);
      const asked = await request(`${info.url}/houses/locate`, "POST", { houses: [h9, refOf(w, "14")] });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      assert.equal(asked.body.locate.length, 1);
      assert.ok(!asked.body.locate[0].houses.includes(h9));
      const order = runOrder(open(w)).map((r) => r.task.id);
      assert.equal(order[0], asked.body.locate[0].task, JSON.stringify(order));
      // N4 over the bridge: every house located or left to its history — an empty answer with its estimate
      const none = await request(`${info.url}/houses/locate`, "POST", { houses: [h21, h9] });
      assert.equal(none.status, 200, JSON.stringify(none.body));
      assert.deepEqual([none.body.locate, none.body.estimate], [[], { minutes: 0, measured: false }]);
      const noHistory = await request(`${info.url}/houses/request`, "POST", { houses: ["nowhere|1"] });
      assert.equal(noHistory.status, 200, JSON.stringify(noHistory.body));
      assert.deepEqual([noHistory.body.tasks, noHistory.body.estimate?.minutes], [[], 0]);
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});
