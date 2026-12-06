// Managing the history (spec 171 U3): the person plans a region's or a place's history (strom history plan, POST
// /history/plan) — also while only what is planned is looked for (experiments.historyMode planned), also after dropping
// one; a task the person dropped is never raised again by itself (gaps too); events deleted, restored and hidden many at
// once (a region's or a place's whole catalog — not looked for again); the tasks at their regions and places in GET
// /history, the queue's task linked to its region or place; historyMode and each place's history by itself through the
// bridge.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridgeOpts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { CLAUDECODE: "1" };
const APP = "https://beta.stromapp.info";
const NAMES = ["--name-cs", "Lhotsko", "--name-en", "Lhota Land", "--name-de", "Lhotaland"];
const KEY = "p-4962n-1507e";
type Info = { pid: number; port: number; token: string; url: string };

function ask(url: string, opt: { method?: string; body?: string } = {}): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { Origin: APP };
    if (opt.body !== undefined) headers["Content-Type"] = "text/plain; charset=utf-8";
    const req = http.request(url, { agent: false, method: opt.method ?? "GET", headers }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let body: any = text;
        try {
          body = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body });
      });
    });
    req.on("error", reject);
    req.end(opt.body);
  });
}
const post = (url: string, body: unknown) => ask(url, { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

const regionFile = (w: World) => path.join(w.home, "shared", "history", "regions", "cz-lhota.json");
const placeFile = (w: World) => path.join(w.home, "shared", "history", "places", `${KEY}.json`);
const SOURCE = { title: "Dějiny Lhotska", url: "https://example.org/lhotsko", checked: "2026-10-01", quote: "1866", sha: "0".repeat(64) };

/** The region's events (each [n, year]) as a session writes them, finished or not. */
function regionEvents(w: World, years: number[], done = false): void {
  const c = readJsonFile(regionFile(w));
  c.events = years.map((y, i) => ({ id: `cz-lhota-${String(i + 1).padStart(4, "0")}`, from: y, to: y, kind: "other", text: { cs: "Událost", en: "Event", de: "Ereignis" }, source: SOURCE, by: "x", at: "2026-10-01T00:00:00Z" }));
  c.next = years.length + 1;
  if (done) c.done = { at: "2026-10-02T00:00:00Z", tree: "x" };
  else delete c.done;
  fs.writeFileSync(regionFile(w), JSON.stringify(c));
}

/** Jan Lhoták born 1850 at Lhota (L0001, coordinates; in cz-lhota from 1800), died 1925 there; the history on. */
async function world(): Promise<{ w: World; stop: () => void }> {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village", "--lat", "49.62", "--lon", "15.07"]);
  await w.ok(["research", "new", "Předci Jana Lhotáka", "--new-person", "Jan /Lhoták/", "--sex", "M", "--born", "1850", "--born-place", "Lhota"]);
  await w.ok(["event", "add", "P0001", "DEAT", "--date", "1925", "--place", "Lhota"]);
  await w.ok(["config", "set", "experiments.history", "on"], { tty: true, answers: ["a"] });
  await w.ok(["history", "region", "cz-lhota", ...NAMES]);
  await w.ok(["history", "map", "Lhota", "--region", "cz-lhota:1800-"]);
  // the research's own tasks out of the way: the history's alone
  for (const t of await tasks(w)) if (!t.origin.startsWith("history:") && t.state === "open") await w.ok(["task", "drop", t.id, "--reason", "zkouška"]);
  return { w, stop: clock.stop };
}

async function tasks(w: World): Promise<Task[]> {
  return (await w.ok(["task", "list", "--state", "all", "--full", "--json", "--limit", "500"])).json.tasks;
}
const ofRegion = async (w: World, what = "region") => (await tasks(w)).filter((t) => t.origin === `history:${what}:cz-lhota`);
const living = (ts: Task[]) => ts.filter((t) => ["open", "doing", "parked", "waiting"].includes(t.state));

test("history plan: planned mode raises no region; the person plans it (an agent never), kept when it lives; a task the person dropped is never raised again — planned again it is; finished: history.done, --redo looks again", opts, async () => {
  const { w, stop } = await world();
  try {
    // only what is planned: anyone may turn it on (it looks for less); nothing raised
    await w.ok(["config", "set", "experiments.historyMode", "planned", "--for-tree"], { env: AGENT });
    assert.equal(readJsonFile(path.join(w.cwd, "strom.json")).experimentsHistoryMode, "planned");
    await w.ok(["frontier", "--apply"]);
    assert.deepEqual(living(await ofRegion(w)), [], "planned: no region raised");
    // back to auto is the person's
    assert.equal((await w.run(["config", "set", "experiments.historyMode", "auto", "--for-tree"], { env: AGENT })).code, 4);
    // planned by the person: one task, kept when it lives
    assert.equal((await w.run(["history", "plan", "--region", "cz-lhota"], { env: AGENT })).code, 4, "the person's word");
    assert.equal((await w.run(["history", "plan"])).code, 2);
    assert.equal((await w.run(["history", "plan", "--region", "cz-lhota", "--place", "L0001"])).code, 2);
    const p1 = await w.ok(["history", "plan", "--region", "cz-lhota", "--json"]);
    assert.equal(p1.json.planned, true);
    assert.equal(p1.json.what, "region");
    const again = await w.ok(["history", "plan", "--region", "cz-lhota", "--json"]);
    assert.deepEqual([again.json.planned, again.json.task], [false, p1.json.task]);
    assert.match((await w.ok(["history", "plan", "--region", "cz-lhota"])).out, /už ve frontě jsou/u, "said in the research language");
    // dropped by the person: marked so, never raised again — in auto either
    await w.ok(["task", "drop", p1.json.task, "--reason", "nechci"]);
    assert.equal((await tasks(w)).find((t) => t.id === p1.json.task)!.droppedBy, "person");
    await w.ok(["config", "set", "experiments.historyMode", "auto", "--for-tree"], { tty: true, answers: ["a"] });
    await w.ok(["frontier", "--apply"]);
    await w.ok(["frontier", "--apply"]);
    assert.deepEqual(living(await ofRegion(w)), [], "dropped by the person: not raised again");
    // planned again: a new task, first of the whole queue
    const p2 = await w.ok(["history", "plan", "--region", "cz-lhota", "--first", "--json"]);
    assert.equal(p2.json.planned, true);
    assert.notEqual(p2.json.task, p1.json.task);
    assert.equal((await tasks(w)).find((t) => t.id === p2.json.task)!.queueAt?.do, "next");
    // woken: the mark goes with the drop
    await w.ok(["task", "drop", p2.json.task, "--reason", "nechci"]);
    await w.ok(["task", "wake", p2.json.task, "--reason", "přece"]);
    assert.equal((await tasks(w)).find((t) => t.id === p2.json.task)!.droppedBy, undefined);
    await w.ok(["task", "done", p2.json.task, "--result", "hotovo"]);
    // finished: refused without --redo, looked for again with it
    regionEvents(w, [1848, 1866, 1921], true);
    const done = await w.run(["history", "plan", "--region", "cz-lhota", "--json"]);
    assert.equal(done.code, 2);
    assert.equal(done.json.code, "history.done");
    const redo = await w.ok(["history", "plan", "--region", "cz-lhota", "--redo", "--json"]);
    assert.equal(redo.json.planned, true);
    assert.equal(readJsonFile(regionFile(w)).done, undefined, "looked for again");
    // a region not of the tree, an unknown place
    assert.equal((await w.run(["history", "plan", "--region", "cz-jinde", "--json"])).json.code, "history.region");
    assert.equal((await w.run(["history", "plan", "--place", "L0099", "--json"])).json.code, "history.place");
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    stop();
    w.cleanup();
  }
});

test("history gaps: a gaps task the person dropped is not raised again; planned with --gaps it is (its years open again)", opts, async () => {
  const { w, stop } = await world();
  try {
    // finished with nothing 1867–1920: a gap
    regionEvents(w, [1848, 1866, 1921], true);
    await w.ok(["frontier", "--apply"]);
    const gaps = living(await ofRegion(w, "gaps"));
    assert.equal(gaps.length, 1, "a gaps task raised");
    await w.ok(["task", "drop", gaps[0]!.id, "--reason", "nechci"]);
    await w.ok(["frontier", "--apply"]);
    assert.deepEqual(living(await ofRegion(w, "gaps")), [], "dropped by the person: not raised again");
    const p = await w.ok(["history", "plan", "--region", "cz-lhota", "--gaps", "--json"]);
    assert.deepEqual([p.json.planned, p.json.what], [true, "gaps"]);
    assert.equal(living(await ofRegion(w, "gaps")).length, 1);
    assert.equal((await w.run(["history", "plan", "--place", "L0001", "--gaps"])).code, 2, "--gaps only with --region");
  } finally {
    stop();
    w.cleanup();
  }
});

test("history delete|restore|hide many: events named, a region's whole (not looked for again), all back; the person's — an agent never; refused ones said, the rest done", opts, async () => {
  const { w, stop } = await world();
  try {
    regionEvents(w, [1848, 1866, 1921], true);
    const status = async () => (await w.ok(["history", "status", "--app", "--json"])).json;
    assert.equal((await w.run(["history", "delete", "cz-lhota-0001", "cz-lhota-0002"], { env: AGENT })).code, 4);
    assert.equal((await w.run(["history", "delete"])).code, 2, "nothing named");
    assert.equal((await w.run(["history", "delete", "cz-lhota-0001", "--region", "cz-lhota"])).code, 2, "events or a whole, never both");
    assert.equal((await w.run(["history", "restore", "--all", "cz-lhota-0001"])).code, 2);
    const d = await w.ok(["history", "delete", "cz-lhota-0001", "cz-lhota-0002", "cz-lhota-0099", "--json"]);
    assert.deepEqual(d.json.done, ["cz-lhota-0001", "cz-lhota-0002"]);
    assert.deepEqual(d.json.refused, [{ event: "cz-lhota-0099", code: "history.event" }]);
    assert.equal((await status()).deleted.length, 2);
    assert.match((await w.ok(["history", "restore", "--all"])).out, /Obnoveno: 2 události/u);
    assert.equal((await status()).deleted.length, 0);
    // the list from stdin (the bridge's way)
    const fromList = await w.ok(["history", "hide", "--events-from", "-", "--tree", "--json"], { stdin: "cz-lhota-0001\ncz-lhota-0003\n" });
    assert.deepEqual(fromList.json.done, ["cz-lhota-0001", "cz-lhota-0003"]);
    assert.equal((await w.run(["history", "hide", "cz-lhota-0001", "cz-lhota-0002", "--person", "P0001"])).code, 2, "several: --place or --tree");
    await w.ok(["history", "show", "cz-lhota-0001", "cz-lhota-0003", "--tree"]);
    assert.equal((await status()).hidden.length, 0);
    // the region's whole: every tree on this computer; its catalog stays finished, its task never raised again, nor
    // its years (the gaps there were stay as they were)
    await w.ok(["frontier", "--apply"]);
    const gapsBefore = living(await ofRegion(w, "gaps")).map((t) => [t.id, t.where]);
    // the whole with nobody to ask (a script, a pipe): nothing deleted without --yes, said in the person's language
    // with the command that does it (1206 finding 1: it deleted everything at once)
    const unasked = await w.run(["history", "delete", "--region", "cz-lhota", "--json"]);
    assert.equal(unasked.code, 3, unasked.out);
    assert.equal(unasked.json.code, "history.delete.yes");
    assert.equal(unasked.json.hint, "strom history delete --region cz-lhota --yes");
    const said = await w.run(["history", "delete", "--region", "cz-lhota"]);
    assert.equal(said.code, 3);
    assert.match(said.err, /smazání 3 událostí najednou se nejdřív potvrzuje/u);
    assert.match(said.err, /strom history delete --region cz-lhota --yes/u);
    assert.equal((await status()).deleted.length, 0, "nothing deleted");
    // an agent: the person's (4), as it was; in the person's terminal asked with the number — no keeps everything
    assert.equal((await w.run(["history", "delete", "--region", "cz-lhota", "--yes"], { env: AGENT })).code, 4);
    const no = await w.ok(["history", "delete", "--region", "cz-lhota"], { tty: true, answers: ["n"] });
    assert.match(no.out, /Smazat 3 události regionu/u);
    assert.equal((await status()).deleted.length, 0, "no: nothing deleted");
    const all = await w.ok(["history", "delete", "--region", "cz-lhota", "--yes", "--json"]);
    assert.equal(all.json.done.length, 3);
    assert.ok(readJsonFile(regionFile(w)).done, "finished as it was");
    await w.ok(["frontier", "--apply"]);
    assert.deepEqual(living(await ofRegion(w)), [], "a deleted catalog is not looked for again");
    assert.deepEqual(living(await ofRegion(w, "gaps")).map((t) => [t.id, t.where]), gapsBefore, "nor its years");
    // a place's own catalog: its events gone, never a region's that falls on it
    await w.ok(["history", "plan", "--place", "L0001"]);
    const pc = readJsonFile(placeFile(w));
    pc.events = [1868, 1900].map((y, i) => ({ id: `${KEY}-${String(i + 1).padStart(4, "0")}`, from: y, to: y, kind: "other", text: { cs: "Požár", en: "Fire", de: "Brand" }, source: SOURCE, by: "x", at: "2026-10-01T00:00:00Z" }));
    pc.next = 3;
    fs.writeFileSync(placeFile(w), JSON.stringify(pc));
    await w.ok(["history", "restore", "--all"]);
    assert.equal((await w.run(["history", "delete", "--place", "L0001"])).code, 3, "a place's whole: --yes too");
    const place = await w.ok(["history", "delete", "--place", "L0001", "--yes", "--json"]);
    assert.deepEqual(place.json.done, [`${KEY}-0001`, `${KEY}-0002`]);
    assert.equal((await status()).deleted.length, 2, "the region's events restored stay");
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    stop();
    w.cleanup();
  }
});

test("bridge: history planned and dropped from the app — tasks at the region, the queue's link, dropped kept; bulk delete, restore and hide; historyMode and each place's history by itself; place direct", bridgeOpts, async () => {
  const { w, stop } = await world();
  try {
    regionEvents(w, [1848, 1866, 1921]);
    const info = (await w.ok(["live", "start", "--json"])).json as Info;
    const s = (await ask(`${info.url}/status`)).body;
    for (const f of ["history.tasks", "history.plan", "history.drop.keep", "history.delete.bulk", "history.hide.bulk", "experiments.historyMode", "experiments.historyPlaces.on", "history.place.direct"]) assert.ok(s.features.includes(f), f);
    assert.equal(s.experiments.historyMode, "auto");
    assert.equal(typeof s.experiments.historyPlaces, "boolean");

    // the mode both ways from the app, this research's strom.json
    for (const mode of ["planned", "auto"]) {
      const r = await post(`${info.url}/experiments`, { historyMode: mode });
      assert.equal(r.status, 200, JSON.stringify(r.body));
      assert.deepEqual(r.body.experiments, { historyMode: mode });
      assert.equal(readJsonFile(path.join(w.cwd, "strom.json")).experimentsHistoryMode, mode);
    }
    assert.equal((await post(`${info.url}/experiments`, { historyMode: "sometimes" })).body.code, "experiments.body");
    await post(`${info.url}/experiments`, { historyMode: "planned" });
    // each place's history by itself: on from the app, this research alone
    const on = await post(`${info.url}/experiments`, { historyPlaces: true });
    assert.equal(on.status, 200, JSON.stringify(on.body));
    assert.equal(readJsonFile(path.join(w.cwd, "strom.json")).experimentsHistoryPlaces, "on");
    assert.equal((await ask(`${info.url}/status`)).body.experiments.historyPlaces, true);

    // planned from the app: the queue's item linked to its region; at the region in GET /history
    const url = `${info.url}/history/plan`;
    for (const bad of [{}, { region: "cz-lhota", place: "L0001" }, { region: "cz lhota" }, { place: "Lhota" }, { region: "cz-lhota", what: "kinds" }, { region: "cz-lhota", first: "yes" }]) {
      const r = await post(url, bad);
      assert.equal(r.status, 400, JSON.stringify(bad));
      assert.equal(r.body.code, "history.body");
    }
    assert.equal((await post(url, { region: "cz-jinde" })).status, 404);
    const plan = await post(url, { region: "cz-lhota" });
    assert.equal(plan.status, 200, JSON.stringify(plan.body));
    assert.equal(plan.body.planned, true);
    assert.deepEqual(plan.body.task.history, { what: "region", region: "cz-lhota" });
    assert.ok(plan.body.head && plan.body.parent);
    const task = plan.body.task.id;
    let h = (await ask(`${info.url}/history`)).body;
    assert.equal(h.regions["cz-lhota"].tasks[0].id, task);
    assert.equal(h.regions["cz-lhota"].tasks[0].what, "region");
    assert.equal(h.regions["cz-lhota"].trees, 1);
    const kept = await post(url, { region: "cz-lhota" });
    assert.deepEqual([kept.status, kept.body.planned, kept.body.task.id], [200, false, task]);
    // first from the queue: the region says it too
    assert.equal((await post(`${info.url}/queue/${task}`, { do: "next" })).status, 200);
    assert.equal((await ask(`${info.url}/history`)).body.regions["cz-lhota"].first, true);
    // dropped in the app: the person's, said at the region, not raised again in auto either
    assert.equal((await post(`${info.url}/queue/${task}`, { do: "drop" })).status, 200);
    await post(`${info.url}/experiments`, { historyMode: "auto" });
    await w.ok(["frontier", "--apply"]);
    h = (await ask(`${info.url}/history`)).body;
    assert.equal(h.regions["cz-lhota"].tasks, undefined);
    assert.equal(h.regions["cz-lhota"].dropped.id, task);
    const back = await post(url, { region: "cz-lhota", first: true });
    assert.equal(back.body.planned, true);
    assert.equal((await ask(`${info.url}/history`)).body.regions["cz-lhota"].first, true, "first of the queue");

    // the place's history straight from the app: first of the whole queue, linked to its place's key
    const place = await post(`${info.url}/history/place`, { place: "L0001" });
    assert.equal(place.status, 200, JSON.stringify(place.body));
    assert.equal(place.body.task.history.what, "place");
    assert.equal(place.body.task.history.place, "L0001");
    assert.equal(place.body.task.history.key, "Lhota");
    assert.ok(fs.existsSync(placeFile(w)), "its catalog");
    assert.equal((await post(`${info.url}/history/place`, { place: "L0099" })).status, 404);
    h = (await ask(`${info.url}/history`)).body;
    assert.equal(h.places["Lhota"].tasks[0].what, "place");

    // bulk: events, all back, a region's whole; hide many in the tree
    const del = `${info.url}/history/delete`;
    for (const bad of [{ events: [] }, { events: "cz-lhota-0001" }, { events: ["cz lhota"] }, { all: true }, { region: "cz-lhota", do: "restore" }, { events: ["cz-lhota-0001"], region: "cz-lhota" }]) {
      const r = await post(del, bad);
      assert.equal(r.status, 400, JSON.stringify(bad));
    }
    const two = await post(del, { events: ["cz-lhota-0001", "cz-lhota-0002", "cz-lhota-0099"] });
    assert.equal(two.status, 200, JSON.stringify(two.body));
    assert.deepEqual(two.body.done, ["cz-lhota-0001", "cz-lhota-0002"]);
    assert.deepEqual(two.body.refused, [{ event: "cz-lhota-0099", code: "history.event" }]);
    assert.equal(two.body.deleted.length, 2);
    const restored = await post(del, { all: true, do: "restore" });
    assert.deepEqual([restored.body.done.length, restored.body.deleted.length], [2, 0]);
    const hide = await post(`${info.url}/history/hide`, { events: ["cz-lhota-0001", "cz-lhota-0003"], tree: true });
    assert.equal(hide.status, 200, JSON.stringify(hide.body));
    assert.deepEqual(hide.body.done, ["cz-lhota-0001", "cz-lhota-0003"]);
    assert.equal(hide.body.hidden.length, 2);
    assert.equal((await post(`${info.url}/history/hide`, { events: ["cz-lhota-0001"], tree: true, do: "show" })).body.hidden.length, 1);
    const region = await post(del, { region: "cz-lhota" });
    assert.equal(region.body.done.length, 3);
    // nothing new of a person: the history's answer carries regions, places and tasks
    assert.doesNotMatch(JSON.stringify((await ask(`${info.url}/history`)).body.regions), /Lhoták/u);
  } finally {
    await w.run(["live", "stop"]);
    stop();
    w.cleanup();
  }
});

test("bridge: a history first is the queue's next — right after the one at work, own next in GET /queue, /status and GET /history, its usual place again by default; the history's refusals in the research's language; a place no region holds is planned only once it has one (1206 findings N1–N3)", bridgeOpts, async () => {
  const { w, stop } = await world();
  try {
    // two tasks of the research besides the history's, one of them at work
    const add = async (title: string) => (await w.ok(["task", "add", title, "--level", "locate", "--where", "farnost Lhota", "--why", "zkouška", "--done-when", "hotovo", "--json"])).json.task.id as string;
    const atWork = await add("Křest Jana Lhotáka");
    const other = await add("Oddací zápis Lhotákových");
    await w.ok(["task", "start", atWork]);
    await w.ok(["place", "add", "Lhotka", "--kind", "village"]);
    const info = (await w.ok(["live", "start", "--json"])).json as Info;
    const queue = async () => (await ask(`${info.url}/queue`)).body.items as { id: string; pos?: number; own?: string }[];
    const statusQueue = async () => (await ask(`${info.url}/status`)).body.queue as { id: string; pos?: number; own?: string }[];
    const at = (items: { id: string; pos?: number; own?: string }[], id: string) => items.find((x) => x.id === id);
    /** The task right after the one at work, said so in GET /queue, /status and GET /history alike. */
    const isNext = async (id: string, where: (h: any) => any) => {
      for (const items of [await queue(), await statusQueue()]) {
        assert.equal(at(items, atWork)?.pos, 1, "the one at work first");
        assert.deepEqual([at(items, id)?.pos, at(items, id)?.own], [2, "next"], "right after it");
        assert.ok(at(items, other)!.pos! > 2, "before the rest of the queue");
      }
      assert.equal(where((await ask(`${info.url}/history`)).body).tasks[0].own, "next", "GET /history the same");
    };
    const region = (h: any) => h.regions["cz-lhota"];

    // N1: planned first from the app — the queue's next
    const plan = await post(`${info.url}/history/plan`, { region: "cz-lhota", first: true });
    assert.equal(plan.status, 200, JSON.stringify(plan.body));
    const task = plan.body.task.id as string;
    assert.equal(plan.body.task.own, "next");
    await isNext(task, region);
    // back to its usual place: its own turn gone, after the other task again
    assert.equal((await post(`${info.url}/queue/${task}`, { do: "default" })).status, 200);
    let items = await queue();
    assert.equal(at(items, task)!.own, undefined);
    assert.ok(at(items, task)!.pos! > at(items, other)!.pos!, "its usual place, after the research's own");
    assert.equal(region((await ask(`${info.url}/history`)).body).tasks[0].own, undefined);
    // the person card's first (strom history first) and the queue's next: the same
    const first = await post(`${info.url}/history/first`, { region: "cz-lhota" });
    assert.equal(first.status, 200, JSON.stringify(first.body));
    await isNext(task, region);
    assert.equal((await post(`${info.url}/queue/${task}`, { do: "default" })).status, 200);
    assert.equal((await post(`${info.url}/queue/${task}`, { do: "next" })).status, 200);
    await isNext(task, region);
    // a place planned first: the queue's next too (the newest next before the older)
    const place = await post(`${info.url}/history/plan`, { place: "L0001", first: true });
    assert.equal(place.status, 200, JSON.stringify(place.body));
    assert.equal(place.body.task.own, "next");
    await isNext(place.body.task.id, (h) => h.places["Lhota"]);

    // N3: a place no region holds yet — refused, no task made; the place card's search needs none
    const placeTasks = async () => (await tasks(w)).filter((t) => t.origin.startsWith("history:place:")).length;
    const before = await placeTasks();
    const none = await post(`${info.url}/history/plan`, { place: "L0002" });
    assert.deepEqual([none.status, none.body.code, none.body.params?.place], [404, "history.region", "L0002"], JSON.stringify(none.body));
    assert.equal(none.body.error, "Místo Lhotka zatím nepatří k žádnému regionu; dějiny se naplánují až po přiřazení regionu.");
    const cli = await w.run(["history", "plan", "--place", "L0002", "--json"]);
    assert.notEqual(cli.code, 0);
    assert.equal(JSON.parse(cli.out).code, "history.region");
    assert.match(JSON.parse(cli.out).hint, /strom history assign "Lhotka" --region/u, "the hint: assign it a region");
    assert.equal(await placeTasks(), before, "no task made");

    // N2: each refusal of the history in the research's language, error and text alike
    const czech = (r: { status: number; body: any }, status: number, code: string, sentence: RegExp) => {
      assert.deepEqual([r.status, r.body.code], [status, code], JSON.stringify(r.body));
      assert.match(r.body.error, sentence, code);
      assert.equal(r.body.text, r.body.error, `${code}: text in the research's language too`);
    };
    czech(none, 404, "history.region", /^Místo Lhotka/u);
    czech(await post(`${info.url}/history/plan`, {}), 400, "history.body", /^Požadavku nebylo rozumět/u);
    czech(await post(`${info.url}/history/first`, { region: "cz lhota" }), 400, "history.body", /^Požadavku nebylo rozumět/u);
    czech(await post(`${info.url}/history/plan`, { region: "cz-jinde" }), 404, "history.region", /^K regionu cz-jinde nepatří žádné místo stromu/u);
    czech(await post(`${info.url}/history/plan`, { place: "L0099" }), 404, "history.place", /^Místo L0099 ve výzkumu není/u);
    assert.equal((await post(`${info.url}/queue/${task}`, { do: "drop" })).status, 200);
    regionEvents(w, [1866], true);
    czech(await post(`${info.url}/history/plan`, { region: "cz-lhota" }), 409, "history.done", /^Dějiny – Lhotsko – jsou už nalezené/u);
    czech(await post(`${info.url}/history/first`, { region: "cz-lhota" }), 409, "history.done", /^Dějiny – Lhotsko – jsou už nalezené/u);
    await w.ok(["history", "region", "cz-lhotsko-stare", "--name-cs", "Staré Lhotsko", "--name-en", "Old Lhota Land", "--name-de", "Alt-Lhotaland"]);
    await w.ok(["history", "map", "Lhota", "--region", "cz-lhota:1800-", "--region", "cz-lhotsko-stare:1700-1750"]);
    czech(await post(`${info.url}/history/plan`, { region: "cz-lhotsko-stare" }), 409, "history.nobody", /^V regionu Staré Lhotsko v jeho letech nikdo ze stromu nežil/u);
    await w.ok(["history", "skip", "--region", "cz-lhotsko-stare"]);
    czech(await post(`${info.url}/history/plan`, { region: "cz-lhotsko-stare", redo: true }), 409, "history.skipped", /^Dějiny – Staré Lhotsko – se v tomto výzkumu nehledají/u);
    await w.ok(["config", "set", "experiments.history", "off", "--for-tree"]);
    const off = await post(`${info.url}/history/plan`, { region: "cz-lhota", redo: true });
    czech(off, 409, "history.off", /^Hledání událostí dějin se zapíná jen v terminálu/u);
    assert.ok(off.body.link, "with the link that turns it on");
    items = await queue();
    assert.ok(items.length > 0);
  } finally {
    await w.run(["live", "stop"]);
    stop();
    w.cleanup();
  }
});
