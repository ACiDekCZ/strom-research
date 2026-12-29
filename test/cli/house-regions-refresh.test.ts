// The list of a region's sources renewed (spec 209 K4): only the part something changed of — strom's own sources, one
// that does not answer over days, a municipality or years not covered —, one task at a time, at most once in 30 days for
// a reason, never by age; and looked for again on the person's word (K5.2, K5.3). On a fixed clock; synthetic data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit, notBusy } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { recordAgentWeb } from "../../src/core/metrics.ts";
import { Tree } from "../../src/core/tree.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { houseSourceData, sourcesFor } from "../../src/core/housesources.ts";
import { raiseHouseTasks } from "../../src/core/houseauto.ts";
import { rankTasks } from "../../src/core/queue.ts";
import { kindsLacking, printOf, refusalSaid, regionLists, regionStates, shippedSources } from "../../src/core/regionsources.ts";
import type { Place, Session, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const LIVE = ["open", "doing", "parked", "waiting"];
const open = (w: World) => Tree.open(w.cwd, w.env);

/** A research with houses in Moravia (L0001, L0002), Bohemia (L0003) and Subcarpathia (L0004), the last known by its state alone. */
const FOUR: readonly (readonly [string, ...string[]])[] = [
  ["Lhota", "district:Vyškov"],
  ["Dolní Lhota", "district:okres Hodonín"],
  ["Horní Lhota", "district:Kolín"],
  ["Mała Lhota", "state:Podkarpackie", "state:Polsko"],
];
async function regions(w: World, towns = FOUR) {
  await w.withTree("Lhotákovi");
  let n = 0;
  for (const [name, ...j] of towns) {
    const id = (await w.ok(["place", "add", name, "--kind", "village", "--json"])).json.place.id as string;
    await w.ok(["place", "identify", id, "--lat", String(40 + n++ / 10), "--lon", "-3.7", ...j.flatMap((x) => ["--jurisdiction", x.normalize("NFD")]), "--why", "podle matriky"], AGENT);
  }
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const p1 = await person("Kapradin /Lhoták/");
  const p2 = await person("Mlhoslav /Lhoták/");
  const p3 = await person("Ozubec /Lhoták/");
  await w.ok(["family", "add", "--partner", p2, "--child", p1]);
  await w.ok(["family", "add", "--partner", p3, "--child", p2]);
  await w.ok(["config", "set", "main.person", p1, "--for-tree"]);
  const fact = (who: string, date: string, at: string, house: string) => w.ok(["event", "add", who, "RESI", "--date", date, "--place", at, "--house", house]);
  for (const [at, house] of towns.map((t, i) => [t[0], ["9", "3", "5", "7", "11"][i]!] as const)) {
    await fact(p2, "1870", at, house);
    await fact(p3, "1840", at, house);
  }
}

const raise = (w: World) => raiseHouseTasks(open(w));
const tasksOf = (w: World, key: string) => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin === `house-region:${key}`);
const live = (w: World, key: string) => tasksOf(w, key).filter((t) => LIVE.includes(t.state));
const listOf = (w: World, key: string) => regionLists(open(w)).find((l) => l.key === key)!;
const stateOf = (w: World, key: string) => regionStates(open(w)).regions.find((r) => r.key === key)!;
const queue = (w: World) => rankTasks(open(w), open(w).list<Task>("task")).map((r) => r.task.id);

/** A research whose houses are on and whose region Moravia has its list, on a clock that goes by days. */
async function withList(fn: (w: World, on: (day: number) => void) => Promise<void>, towns = FOUR.slice(0, 3)) {
  const w = new World();
  let clock: ReturnType<typeof fixedClock> | undefined;
  const on = (day: number) => {
    clock?.stop();
    clock = fixedClock(new Date(2026, 9, 1 + day, 12, 0, 0).getTime());
  };
  try {
    on(0);
    await regions(w, towns);
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raise(w);
    await made(w, "cz-moravia");
    await fn(w, on);
  } finally {
    clock?.stop();
    w.cleanup();
  }
}

/** The live task of a region done: every kind said. */
async function made(w: World, key: string) {
  const [t] = live(w, key);
  for (const k of kindsLacking(key, listOf(w, key))) await w.ok(["house", "sources", "add", "--region", key, "--kind", k, "--none", "--what", "hledáno v katalogu"], AGENT);
  await w.ok(["task", "done", t!.id, "--result", "hotovo"], USER);
}
const mark = (w: World, id: string, args: string[], how: object = AGENT) => w.run(["house", "sources", "mark", id, "--region", "cz-moravia", ...args], how);

test("a list is renewed where strom ships something else than it was made over, that part alone; twice in a row adds nothing, the age alone neither, nor the same reason within 30 days (K4.1, K4.4)", opts, () =>
  withList(async (w, on) => {
    // a year later, nothing changed: no reason
    on(400);
    raise(w);
    assert.equal(live(w, "cz-moravia").length, 0);
    assert.equal(tasksOf(w, "cz-moravia").length, 1);

    const [first, second] = shippedSources("cz-moravia").map((x) => x.item);
    const kept = [first!.what, second!.what];
    try {
      first!.what += " (nově i mapy)";
      const print = shippedSources("cz-moravia").map((x) => printOf(x.item)).find((p) => p.startsWith(`${first!.id}:`))!;
      raise(w);
      raise(w);
      const [t, ...more] = live(w, "cz-moravia");
      assert.equal(more.length, 0);
      assert.deepEqual(t!.refresh, { shipped: [print] });
      assert.equal(t!.what, "Prameny pro historii domů, doplnění: Morava");
      // the list holds: found, its municipalities and houses do not wait
      const s = stateOf(w, "cz-moravia");
      assert.deepEqual([s.state, s.refreshing, s.task], ["found", true, t!.id]);
      const town = open(w).list<Task>("task").find((x) => x.origin === "house:town:L0001")!;
      assert.ok(queue(w).includes(town.id), "not held by a renewal");
      const brief = (await w.ok(["brief", t!.id], AGENT)).out;
      assert.match(brief, /# Method: a part of a region's list of sources, renewed/u);
      assert.doesNotMatch(brief, /# Method: the sources of the history of houses in a region/u);
      assert.match(brief, new RegExp(`what strom ships of the region changed: ${first!.id} `, "u"));

      // done: that print is the list's; another change within 30 days waits, after them it comes
      await made(w, "cz-moravia");
      assert.ok(listOf(w, "cz-moravia").base!.includes(print));
      second!.what += " (nově do roku 1950)";
      on(420);
      raise(w);
      assert.equal(live(w, "cz-moravia").length, 0, "the same reason not sooner than after 30 days");
      on(431);
      raise(w);
      assert.equal(live(w, "cz-moravia").length, 1);
      // dropped by the person: the answer to that very change
      await w.ok(["task", "drop", live(w, "cz-moravia")[0]!.id, "--reason", "netřeba"], USER);
      on(500);
      raise(w);
      assert.equal(live(w, "cz-moravia").length, 0);
    } finally {
      [first!.what, second!.what] = kept as [string, string];
    }
  }));

test("what the person left out or wrote is no reason, and stays as it is through a renewal (K2.2, K4.1)", opts, () =>
  withList(async (w, on) => {
    const [first, second] = shippedSources("cz-moravia").map((x) => x.item);
    const kept = [first!.what, second!.what];
    await w.ok(["house", "sources", "add", "--region", "cz-moravia", "--kind", "pictures", "--what", "Sbírka pohlednic", "--url", "https://example.org/pohledy"], USER);
    assert.equal((await mark(w, first!.id, ["--off", "nic v něm není"], USER)).code, 0);
    const own = () => listOf(w, "cz-moravia").sources.filter((s) => s.origin === "user");
    const before = own();
    on(40);
    try {
      first!.what += " jinak";
      raise(w);
      assert.equal(live(w, "cz-moravia").length, 0);
      second!.what += " jinak";
      raise(w);
      assert.equal(live(w, "cz-moravia")[0]!.refresh!.shipped!.length, 1);
      await made(w, "cz-moravia");
      assert.deepEqual(own(), before);
    } finally {
      [first!.what, second!.what] = kept as [string, string];
    }
  }));

test("a source that does not answer: one outage renews nothing and it stays on the list; again after days it is gone and that part is looked for; a refusal is never that (K4.2)", opts, () =>
  withList(async (w, on) => {
    const id = shippedSources("cz-moravia").find((x) => x.parts.includes("town"))!.item.id;
    const listed = () => sourcesFor(open(w).get<Place>("L0001"), "town", undefined, open(w)).some((g) => g.items.some((x) => x.id === id));
    const refresh = () => {
      raise(w);
      return live(w, "cz-moravia").map((t) => t.refresh);
    };
    // refused: the pace, a ban, a service down for a while
    for (const why of ["403 Forbidden", "HTTP 429", "vrací 503"]) {
      const r = await mark(w, id, ["--gone", why]);
      assert.equal(r.code, 2, why);
      assert.match(r.err, /a refusal .* is no source gone/u);
    }
    assert.deepEqual([refusalSaid("stránka neodpovídá"), refusalSaid("domy čp. 4031"), refusalSaid("chyba 403.")], [undefined, undefined, "403"]);

    // one outage, said twice the same day and two days after: noted, on the list, no renewal
    on(10);
    for (const day of [10, 10, 12]) {
      on(day);
      const r = await mark(w, id, ["--gone", "neodpovídá"]);
      assert.equal(r.code, 0);
      assert.match(r.out, /no answer noted/u);
      assert.ok(listed());
      assert.deepEqual(refresh(), []);
    }
    // it answers again: forgotten
    assert.equal((await mark(w, id, ["--ok"], USER)).code, 0);
    on(20);
    await mark(w, id, ["--gone", "neodpovídá"]);
    assert.ok(listed());
    assert.deepEqual(refresh(), []);
    // days later still nothing there
    on(28);
    assert.match((await mark(w, id, ["--gone", "neodpovídá"])).out, /: gone/u);
    assert.ok(!listed());
    const s = listOf(w, "cz-moravia").sources.find((x) => x.of === id)!;
    assert.deepEqual(refresh(), [{ gone: [s.id] }]);
    assert.deepEqual(refresh(), [{ gone: [s.id] }], "a second run adds nothing");
    assert.match((await w.ok(["brief", live(w, "cz-moravia")[0]!.id], AGENT)).out, new RegExp(`no answer any more: ${id} `, "u"));
    // said once more meanwhile: as it is
    await mark(w, id, ["--gone", "neodpovídá"]);
    await made(w, "cz-moravia");
    on(100);
    assert.deepEqual(refresh(), [], "looked for: the same is no reason again");
  }));

test("strom's own refusal of a site in the session is no source gone; the region's own task settles a source at once (K4.2)", opts, async () => {
  const w = new World();
  try {
    await regions(w, FOUR.slice(0, 1));
    await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
    raise(w);
    const urlOf = (x: { where?: string }) => /https?:\/\/[^\s)>\]]+/u.exec(x.where ?? "")?.[0];
    const withUrl = shippedSources("cz-moravia").map((x) => x.item).find(urlOf)!;
    await w.ok(["session", "start", live(w, "cz-moravia")[0]!.id], AGENT);
    const session = open(w).list<Session>("session")[0]!.id;
    recordAgentWeb(w.cwd, { via: "web", host: new URL(urlOf(withUrl)!).hostname, tool: "WebFetch", decision: "deny", from: "hook", session } as never);
    const no = await mark(w, withUrl.id, ["--gone", "neotevřelo se"]);
    assert.equal(no.code, 2, no.out);
    const other = shippedSources("cz-moravia").map((x) => x.item).find((x) => !urlOf(x))!;
    assert.match((await mark(w, other.id, ["--gone", "neodpovídá"])).out, /: gone/u);
  } finally {
    w.cleanup();
  }
});

test("a municipality or years the list does not cover: said once, looked for by one task, then never by itself again (K4.3, K4.4)", opts, () =>
  withList(async (w, on) => {
    const gap = (args: string[], how: object = AGENT) => w.run(["house", "sources", "gap", "--region", "cz-moravia", ...args], how);
    assert.equal((await gap(["--why", "x"])).code, 2);
    assert.equal((await gap(["--place", "L0003", "--why", "x"])).code, 2, "another region's");
    assert.equal((await gap(["--years", "1700-1650", "--why", "x"])).code, 2);
    const none = await w.run(["house", "sources", "gap", "--region", "cz-bohemia", "--years", "1650", "--why", "x"], AGENT);
    assert.match(none.err, /no list made yet/u);

    on(5);
    assert.equal((await gap(["--place", "L0002", "--years", "1650-1700", "--why", "gruntovnice až od 1750"])).code, 0);
    raise(w);
    raise(w);
    const [t, ...more] = live(w, "cz-moravia");
    assert.equal(more.length, 0);
    assert.deepEqual([t!.refresh, t!.subject[0]], [{ gaps: ["e1"] }, "L0002"]);
    assert.match(t!.why, /obci nebo době, kterou seznam nepokrývá: Dolní Lhota, 1650–1700\./u);
    assert.match((await w.ok(["brief", t!.id], AGENT)).out, /not covered: L0002 Dolní Lhota, 1650–1700 — gruntovnice až od 1750/u);
    // the same, and what lies within it, is no second one
    assert.match((await gap(["--place", "L0002", "--years", "1660-1670", "--why", "x"])).out, /said already/u);
    await made(w, "cz-moravia");
    assert.equal(listOf(w, "cz-moravia").gaps![0]!.seen, listOf(w, "cz-moravia").done);
    assert.match((await gap(["--place", "L0002", "--years", "1650", "--why", "x"])).out, /looked for already/u);
    // another one: not sooner than after 30 days
    await gap(["--place", "L0001", "--why", "nic o obci"]);
    on(30);
    raise(w);
    assert.equal(live(w, "cz-moravia").length, 0);
    on(36);
    raise(w);
    assert.deepEqual(live(w, "cz-moravia").map((x) => x.refresh), [{ gaps: ["e2"] }]);
    // the briefs of the region's municipalities say how
    const town = open(w).list<Task>("task").find((x) => x.origin === "house:town:L0001")!;
    assert.match((await w.ok(["brief", town.id], AGENT)).out, /strom house sources gap --region cz-moravia --place L0001/u);
      }));

test("the person has a region's sources looked for (K5.2, K5.3): on top of the queue, no 30 days, with a live task no second one, houses off too, never by an agent alone; an unknown region and an archive refused", opts, () =>
  withList(async (w) => {
    const find = (key: string, args: string[] = ["--yes"], how: object = USER) => w.run(["house", "sources", "find", "--region", key, ...args], how);
    const needs = await w.run(["house", "sources", "find", "--region", "cz-moravia"], {});
    assert.match(needs.out + needs.err, /strom house sources find --region cz-moravia --yes/u);
    assert.equal(live(w, "cz-moravia").length, 0);
    const byAgent = await find("cz-moravia", ["--yes"], AGENT);
    assert.notEqual(byAgent.code, 0);
    assert.equal(live(w, "cz-moravia").length, 0);

    // the list found the same day: looked for again whole, first of all
    const said = await find("cz-moravia");
    assert.equal(said.code, 0, said.err);
    const [t] = live(w, "cz-moravia");
    assert.ok(t!.asked && !t!.refresh);
    assert.equal(queue(w)[0], t!.id);
    assert.deepEqual([stateOf(w, "cz-moravia").state, stateOf(w, "cz-moravia").done !== undefined], ["queued", true]);
    const count = open(w).list<Task>("task").length;
    // a second time, and a region whose first task waits: the live one, on top
    assert.equal((await find("cz-moravia")).code, 0);
    const bohemia = live(w, "cz-bohemia")[0]!;
    assert.equal((await find("Čechy")).code, 0);
    assert.equal(open(w).list<Task>("task").length, count);
    assert.equal(queue(w)[0], bohemia.id);
    assert.equal(live(w, "cz-bohemia").length, 1);
    assert.equal(open(w).list("session").length, 0, "no agent started");

    for (const key of ["cz-silesia", "neznámý kraj"]) {
      const no = await find(key);
      assert.equal(no.code, 2, key);
    }
    assert.equal((await w.run(["house", "sources", "find"], USER)).code, 2);

    // houses off: by the person's word still, and it goes to the agent
    await made(w, "cz-moravia");
    await w.ok(["config", "set", "houses", "off", "--for-tree"], USER);
    assert.equal((await find("cz-moravia")).code, 0);
    assert.equal(queue(w)[0], live(w, "cz-moravia")[0]!.id);
    assert.match((await w.ok(["house", "sources"], USER)).out, /cz-moravia/u);

    await w.ok(["mode", "archive"], USER);
    const left = open(w).list<Task>("task").length;
    assert.notEqual((await find("cz-bohemia")).code, 0);
    assert.equal(open(w).list<Task>("task").length, left);
  }));

/** The bridge asked as the app asks it. */
const app = (url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> =>
  notBusy(
    () =>
      new Promise((resolve, reject) => {
        const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
        const headers = { Origin: "https://stromapp.info", ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) };
        const req = http.request(url, { agent: false, method, headers }, (res) => {
          const parts: Buffer[] = [];
          res.on("data", (d: Buffer) => parts.push(d));
          res.on("end", () => resolve({ status: res.statusCode!, body: JSON.parse(Buffer.concat(parts).toString("utf8")) }));
        });
        req.on("error", reject);
        req.end(data);
      }),
  );

test("the regions in the app: /status houses.regions and POST /houses/regions, the houses off too; the codes; none in an archive (K5.1–K5.3)", opts, () =>
  withList(async (w) => {
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const status = async () => (await app(`${url}/status?app=3.40.0`)).body;
      const ask = (body: unknown) => app(`${url}/houses/regions`, "POST", body);
      const s = await status();
      assert.ok(s.features.includes("house.regions") && (BRIDGE_FEATURES as readonly string[]).includes("house.regions"));
      const { rev, ...said } = s.houses.regions;
      assert.match(rev, /^[0-9a-f]{16}$/u);
      const day = listOf(w, "cz-moravia").done;
      // how many sources of each are taken (spec 210 K2.3): as its list over the bridge has them, less the left out and the invalid
      const taken: Record<string, number> = {};
      for (const i of said.items) {
        taken[i.key] = (await app(`${url}/houses/sources?region=${i.key}`)).body.sources.filter((x: any) => !x.dropped && !x.invalid).length;
        assert.equal(i.sources, taken[i.key], i.key);
        delete i.sources;
      }
      assert.ok(taken["cz-moravia"]! > 0);
      assert.deepEqual(said, {
        items: [
          { key: "cz-moravia", name: "Morava", houses: 2, towns: 2, state: "found", base: "list", at: day },
          { key: "cz-bohemia", name: "Čechy", houses: 1, towns: 1, state: "queued", base: "list" },
          { key: "pl-podkarpackie", name: "Podkarpackie", houses: 1, towns: 1, state: "none", base: "guide" },
        ],
        unknown: { houses: 1, towns: 1 },
        estimate: { minutes: 20, measured: false },
      });
      assert.equal((await status()).houses.regions.rev, rev, "nothing changed: the same rev");

      for (const body of [{}, { regions: [] }, { regions: "cz-moravia" }, { regions: [1] }, { regions: [""] }, { regions: ["cz-moravia"], top: true }, { regions: Array.from({ length: 201 }, (_, i) => `x-${i}`) }]) {
        const r = await ask(body);
        assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [400, "house.body", undefined], JSON.stringify(body).slice(0, 80));
      }
      // one of them gone from the tree: named, nothing written of the others
      const gone = await ask({ regions: ["cz-moravia", "cz-silesia"] });
      assert.deepEqual([gone.status, gone.body.code, gone.body.reasonCode, gone.body.regions], [400, "house.body", "region.unknown", ["cz-silesia"]]);
      assert.equal(live(w, "cz-moravia").length, 0);
      assert.equal((await status()).head, s.head, "nothing written");

      // the houses off: the regions said still, and asked for
      await w.ok(["config", "set", "houses", "off", "--for-tree"], USER);
      const off = (await status()).houses;
      assert.deepEqual([off.on, off.regions.items.length], [false, 3]);
      const made = await ask({ regions: ["cz-moravia", "cz-bohemia", "cz-moravia"] });
      assert.equal(made.status, 200, JSON.stringify(made.body));
      assert.deepEqual(Object.keys(made.body).sort(), ["alive", "head", "parent", "queued", "regions"]);
      assert.deepEqual([made.body.queued, made.body.alive], [["cz-moravia"], ["cz-bohemia"]]);
      assert.notEqual(made.body.head, made.body.parent);
      assert.deepEqual(made.body.regions.items[0], { key: "cz-moravia", name: "Morava", houses: 2, towns: 2, state: "queued", base: "list", at: day, sources: taken["cz-moravia"] });
      assert.notEqual(made.body.regions.rev, rev);
      assert.deepEqual([live(w, "cz-moravia").length, live(w, "cz-bohemia").length], [1, 1]);
      assert.deepEqual(queue(w).slice(0, 2), [live(w, "cz-moravia")[0]!.id, live(w, "cz-bohemia")[0]!.id], "on top, in the order asked");
      const again = await ask({ regions: ["cz-moravia"] });
      assert.deepEqual([again.status, again.body.queued, again.body.alive], [200, [], ["cz-moravia"]]);
      assert.equal(live(w, "cz-moravia").length, 1);
      assert.equal(open(w).list("session").length, 0, "no agent started");

      await w.ok(["mode", "archive"], USER);
      const archive = await status();
      assert.ok(!archive.features.includes("house.regions") && !("regions" in archive.houses));
      const refused = await ask({ regions: ["cz-moravia"] });
      assert.deepEqual([refused.status, refused.body.code], [409, "house.archive"]);
    } finally {
      await w.run(["live", "stop"]);
    }
  }, [...FOUR, ["Neznámá Lhota"]]));

test("a part of a list renewed: found and refreshing in the app, the day of the list kept (K4.4, K5.1)", opts, () =>
  withList(async (w, on) => {
    on(1);
    await w.ok(["house", "sources", "gap", "--region", "cz-moravia", "--years", "1650-1700", "--why", "chybí"], AGENT);
    raise(w);
    assert.equal(live(w, "cz-moravia").length, 1);
    const { regionsBridge } = await import("../../src/core/houseregions.ts");
    const [m] = regionsBridge(open(w)).items;
    assert.deepEqual([m!.key, m!.state, m!.refreshing, m!.at], ["cz-moravia", "found", true, listOf(w, "cz-moravia").done]);
  }));
