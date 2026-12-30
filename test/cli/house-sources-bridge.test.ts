// The sources of a region and the scope of a house's research over the bridge (spec 210 K2.1–K2.6, K5.1–K5.7; features
// house.sources, house.request.scope, house.request.scope.link): the list read and changed by the person — at once, no
// task, no agent —, a change over another list refused, a house asked for by which of its sources, the link with the
// houses off, an older app as ever, nothing of it in an archive. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit, notBusy } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { findHouse } from "../../src/core/houses.ts";
import { houseSourceStates } from "../../src/core/housescope.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { LinkError, parseLink } from "../../src/core/links.ts";
import type { Task } from "../../src/core/model.ts";
import { list, lists, src } from "./house-regions-join.helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const REGION = "cz-moravia";
const open = (w: World) => Tree.open(w.cwd, w.env);

type Answer = { status: number; body: any };
const app = (url: string, method = "GET", body?: unknown): Promise<Answer> =>
  notBusy(
    () =>
      new Promise((resolve, reject) => {
        const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
        const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
          const parts: Buffer[] = [];
          res.on("data", (d: Buffer) => parts.push(d));
          res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(Buffer.concat(parts).toString("utf8")) }));
        });
        req.on("error", reject);
        req.end(data);
      }),
  );

/** Two houses of the tree in Moravia; `done`: the skeleton of their municipality is done. */
async function village(w: World, done: boolean): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  await w.ok(["place", "identify", "L0001", "--lat", "49.3", "--lon", "17.0", "--jurisdiction", "district:Vyškov", "--why", "podle matriky"], AGENT);
  await w.ok(["person", "add", "Ozubec /Lhoták/"]);
  for (const n of ["9", "14"]) {
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", n]);
    await w.ok(["house", "add", "L0001", n], USER);
  }
  if (!done) return;
  await w.ok(["house", "add", "passed", "--town", "L0001", "--checklist", "--of", states(w).filter((s) => s.part === "town" && s.by !== "hand").map((s) => s.ref).join(","), "--what", "prošlo"], AGENT);
  const t = open(w);
  t.withTreeLock(() => t.put({ ...t.list<any>("house").find((h) => h.town), done: "2026-10-02" }, { op: "house.town", targets: [], summary: "skeleton done" }));
}
const states = (w: World, id = "A0001") => houseSourceStates(open(w), findHouse(open(w), id));
const houseTasks = (w: World) => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin.startsWith("house:A"));
const alive = (w: World) => houseTasks(w).find((t) => ["open", "doing", "parked", "waiting"].includes(t.state));

/** The house's task done by an agent: one source in part, one not opened, one left, one gone through by hand not said. */
async function researched(w: World): Promise<{ part: string; closed: string; left: string }> {
  const t = alive(w)!;
  await w.ok(["session", "start", t.id], AGENT);
  for (const q of ["adresní místo", "pomístní jména", "ortofoto"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
  const [part, closed, left, ...rest] = states(w).filter((s) => s.part === "house" && s.by !== "hand").map((s) => s.ref) as [string, string, string, ...string[]];
  await w.ok(["house", "add", "passed", "A0001", "--of", part, "--what", "Kronika", "--found", "no", "--range", "part", "--years", "1800-1850"], AGENT);
  await w.ok(["house", "add", "passed", "A0001", "--of", closed, "--what", "Rejstřík", "--unavailable"], AGENT);
  await w.ok(["house", "add", "passed", "A0001", "--checklist", "--of", rest.join(","), "--left", left, "--what", "prošlo: ostatní"], AGENT);
  await w.ok(["house", "add", "look", "A0001", "--text", "přízemní dům", "--certainty", "medium"], AGENT);
  await w.ok(["house", "add", "look-check", "A0001", "--next", "none", "--text", "obrázek domu nikde"], AGENT);
  await w.ok(["session", "close", "--done", "dům prošel", "--next", "další"], AGENT);
  return { part, closed, left };
}

const bridged = async (w: World, run: (url: string) => Promise<void>) => {
  try {
    await run(((await w.ok(["live", "start", "--json"])).json as { url: string }).url);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
};

test("the list of a region over the bridge: read, added to, set right, left out, taken back, deleted — at once, no task, no agent; the codes", opts, async () => {
  const w = new World();
  await village(w, false);
  await bridged(w, async (url) => {
    const status = async () => (await app(`${url}/status?app=3.40.0`)).body;
    const get = async (region = REGION) => app(`${url}/houses/sources?region=${encodeURIComponent(region)}`);
    const post = (body: unknown) => app(`${url}/houses/sources`, "POST", body);
    const tasks = () => open(w).list<Task>("task").length;
    const s0 = await status();
    for (const f of ["house.sources", "house.request.scope", "house.request.scope.link"]) assert.ok(s0.features.includes(f) && (BRIDGE_FEATURES as readonly string[]).includes(f), f);

    // read: the shipped list, English, each with an address or where it is in words
    const first = await get();
    assert.equal(first.status, 200, JSON.stringify(first.body));
    const { rev, region, sources } = first.body;
    assert.match(rev, /^[0-9a-f]{16}-[0-9a-f]{8}$/u);
    assert.deepEqual([region.key, region.houses, region.towns, region.state], [REGION, 2, 1, "none"]);
    assert.equal(first.body.building, undefined);
    const item = s0.houses.regions.items.find((x: any) => x.key === REGION);
    assert.equal(item.sources, sources.length);
    for (const s of sources) {
      assert.deepEqual([s.origin, s.lang, s.can.url, s.can.text, s.can.delete, s.can.drop], ["supplied", "en", true, false, false, true]);
      assert.ok(!s.url || /^https?:\/\/[^\s@]+$/u.test(s.url), s.url);
      assert.ok(!(s.url && s.where));
    }
    assert.equal((await get("cz-nikde")).body.code, "region.unknown");
    assert.equal((await get("cz-nikde")).status, 404);
    assert.deepEqual([(await app(`${url}/houses/sources`)).status, (await app(`${url}/houses/sources`)).body.code], [400, "house.body"]);

    // added: the person's, at once — the queue and the terms of no site change
    const before = [tasks(), JSON.stringify(s0.archives ?? null)];
    const text = "Кроника Lhoty – ⟨script⟩ <b>nic</b> & „uvozovky“".normalize("NFD");
    const added = await post({ region: REGION, op: "add", kind: "topography", text, url: "https://kronika.example/lhota", years: "1785–1791" });
    assert.equal(added.status, 200, JSON.stringify(added.body));
    assert.deepEqual([added.body.row.text, added.body.row.url, added.body.row.years, added.body.row.who, added.body.row.origin, added.body.row.can.delete], [text.normalize("NFC"), "https://kronika.example/lhota", "1785–1791", "research", "person", true]);
    assert.notEqual(added.body.head, added.body.parent);
    assert.equal(added.body.list.rev, added.body.rev);
    assert.deepEqual((await get()).body, added.body.list);
    const s1 = await status();
    assert.notEqual(s1.houses.regions.rev, s0.houses.regions.rev);
    assert.equal(s1.houses.regions.items.find((x: any) => x.key === REGION).sources, sources.length + 1);
    assert.deepEqual([tasks(), JSON.stringify(s1.archives ?? null)], before);
    const id = added.body.row.id as string;

    // the same again: never a second one, never joined silently
    const twice = await post({ region: REGION, op: "add", kind: "aerial", text: "jiná slova", url: "http://www.kronika.example/lhota/" });
    assert.deepEqual([twice.status, twice.body.code, twice.body.id, twice.body.dropped], [409, "source.duplicate", id, false]);

    // set right over the list as read; over an older one refused with the one there is
    const edited = await post({ region: REGION, op: "edit", id, rev: added.body.rev, text: "Kronika Lhoty", years: "" });
    assert.equal(edited.status, 200, JSON.stringify(edited.body));
    assert.deepEqual([edited.body.row.text, edited.body.row.years], ["Kronika Lhoty", undefined]);
    const stale = await post({ region: REGION, op: "edit", id, rev: added.body.rev, text: "Jinak" });
    assert.deepEqual([stale.status, stale.body.code, stale.body.rev], [409, "source.changed", edited.body.rev]);
    // two at the same time over one list: one is written, the other told
    const both = await Promise.all(["A", "B"].map((x) => post({ region: REGION, op: "edit", id, rev: edited.body.rev, text: `Kronika ${x}` })));
    assert.deepEqual(both.map((x) => x.status).sort(), [200, 409], JSON.stringify(both.map((x) => x.body.code)));
    assert.equal(both.find((x) => x.status === 409)!.body.code, "source.changed");
    // the agent of the region's task writes in between: nothing of its is written over
    let now = (await get()).body;
    await w.ok(["house", "sources", "add", "--region", REGION, "--kind", "map", "--what", "Stará mapa", "--by", "hand"], AGENT).catch(async () => w.ok(["house", "sources", "add", "--region", REGION, "--kind", "aerial", "--what", "Stará mapa", "--by", "hand"], AGENT));
    const over = await post({ region: REGION, op: "drop", id, rev: now.rev });
    assert.deepEqual([over.status, over.body.code], [409, "source.changed"]);
    now = (await get()).body;
    assert.equal(now.rev, over.body.rev);
    const found = now.sources.find((s: any) => s.text === "Stará mapa");
    assert.deepEqual([found.origin, found.who, found.can.delete, found.can.text, found.can.url], ["found", "person", false, false, true]);
    // under the lock too: the command itself refuses another list
    const cmd = await w.run(["house", "sources", "remove", id, "--region", REGION, "--rev", "0123456789abcdef", "--json"], USER);
    assert.deepEqual([cmd.code === 0, cmd.json.code, cmd.json.details.rev.split("-")[0]], [false, "house.sources.changed", now.rev.split("-")[0]]);

    // a shipped one: its address set right and back again, left out with no reason, taken back
    const shipped = sources.find((s: any) => s.url);
    if (shipped) {
      const fixed = await post({ region: REGION, op: "fix", id: shipped.id, rev: now.rev, url: "https://nova.example/x", years: "1850" });
      assert.deepEqual([fixed.status, fixed.body.row.url, fixed.body.row.suppliedUrl, fixed.body.row.origin], [200, "https://nova.example/x", shipped.url, "supplied"], JSON.stringify(fixed.body).slice(0, 400));
      const back = await post({ region: REGION, op: "supplied-url", id: shipped.id, rev: fixed.body.rev });
      assert.deepEqual([back.body.row.url, back.body.row.suppliedUrl, back.body.row.years], [shipped.url, undefined, "1850"]);
    }
    now = (await get()).body;
    const readonly = await post({ region: REGION, op: "edit", id: sources[0].id, rev: now.rev, text: "jinak" });
    assert.deepEqual([readonly.status, readonly.body.code, readonly.body.reasonCode], [400, "house.body", "source.readonly"]);
    const dropped = await post({ region: REGION, op: "drop", id: sources[0].id, rev: now.rev });
    assert.equal(dropped.status, 200, JSON.stringify(dropped.body));
    assert.deepEqual([dropped.body.row.dropped.by, dropped.body.row.dropped.why], ["person", undefined]);
    const reason = await post({ region: REGION, op: "drop", id: found.id, rev: dropped.body.rev, why: "jen kopie" });
    assert.equal(reason.body.row.dropped.why, "jen kopie");
    assert.equal((await status()).houses.regions.items.find((x: any) => x.key === REGION).sources, sources.length);
    const restored = await post({ region: REGION, op: "restore", id: sources[0].id, rev: reason.body.rev });
    assert.equal(restored.body.row.dropped, undefined);
    const again = await post({ region: REGION, op: "restore", id: sources[0].id, rev: restored.body.rev });
    assert.deepEqual([again.status, again.body.rev, again.body.head === again.body.parent], [200, restored.body.rev, true]);

    // deleted: the person's own alone
    const no = await post({ region: REGION, op: "delete", id: found.id, rev: again.body.rev });
    assert.deepEqual([no.status, no.body.reasonCode], [400, "source.readonly"]);
    const gone = await post({ region: REGION, op: "delete", id, rev: again.body.rev });
    assert.deepEqual([gone.status, gone.body.row, gone.body.list.sources.some((s: any) => s.id === id)], [200, undefined, false]);
    const lost = await post({ region: REGION, op: "drop", id, rev: gone.body.rev });
    assert.deepEqual([lost.status, lost.body.code], [404, "source.gone"]);

    // what is refused writes nothing
    for (const [body, code, is] of [
      [{ region: "cz-nikde", op: "add", kind: "aerial", text: "x" }, 404, "region.unknown"],
      [{ op: "add", kind: "aerial", text: "x" }, 400, "house.body"],
      [{ region: REGION, op: "add", kind: "aerial", text: "x", url: "https://jmeno:heslo@archiv.example/" }, 400, "url.login"],
      [{ region: REGION, op: "add", kind: "aerial", text: "x", url: "javascript:alert(1)" }, 400, "url.scheme"],
      [{ region: REGION, op: "add", text: "x" }, 400, "kind.missing"],
    ] as const) {
      const r = await post(body);
      assert.deepEqual([r.status, r.body.reasonCode ?? r.body.code], [code, is], JSON.stringify(body));
    }
    assert.equal((await get()).body.rev, gone.body.rev);
    assert.equal(tasks(), before[0]);
    // the command keeps no address with a password either
    assert.notEqual((await w.run(["house", "sources", "add", "--region", REGION, "--kind", "aerial", "--what", "x", "--url", "https://jmeno:heslo@archiv.example/"], USER)).code, 0);
  });
});

test("a house asked for by its sources: the scope of its detail, the refusals, unpassed, chosen, all; a task waiting takes the new one, one at work stays; an older app as ever", opts, async () => {
  const w = new World();
  await village(w, true);
  await w.ok(["config", "set", "houses", "on", "--for-tree"], USER);
  for (const t of houseTasks(w)) await w.ok(["task", "drop", t.id, "--reason", "test"], USER);
  await bridged(w, async (url) => {
    const scope = async () => (await app(`${url}/houses/A0001`)).body.scope;
    const ask = (body: Record<string, unknown>) => app(`${url}/houses/request`, "POST", { house: "A0001", ...body });

    // not researched yet: all of it, as it always was
    const s = await scope();
    assert.equal(s.region.key, REGION);
    assert.equal(s.default, "all");
    assert.equal(s.counts.new, s.sources.filter((x: any) => x.unpassed).length);
    assert.ok(s.counts.person > 0 && s.sources.some((x: any) => x.who === "person" && !x.unpassed));
    const n = s.sources.filter((x: any) => x.who === "research").length;
    assert.ok(Math.abs(s.estimate.base.minutes + n * s.estimate.perSource.minutes - s.estimate.base.minutes * 3) < 2, JSON.stringify(s.estimate));
    assert.ok(!("usd" in s.estimate.base) && s.estimate.measured === false);
    // no list of houses has it
    assert.ok((await app(`${url}/houses`)).body.houses.every((h: any) => !("scope" in h)));

    for (const [body, code, is] of [
      [{ scope: { kind: "selected", sources: [] } }, 400, "scope.empty"],
      [{ scope: { kind: "selected" } }, 400, "scope.empty"],
      [{ scope: { kind: "new" } }, 400, "house.body"],
      [{ scope: "all" }, 400, "house.body"],
      [{ scope: { kind: "all", sources: ["x"] } }, 400, "house.body"],
      [{ scope: { kind: "selected", sources: Array.from({ length: 201 }, (_, i) => `x${i}`) } }, 400, "house.body"],
      [{ what: "all" }, 400, "house.body"],
    ] as const) {
      const r = await ask(body);
      assert.deepEqual([r.status, r.body.code], [code, is], JSON.stringify(body).slice(0, 80));
    }
    const gone = await ask({ scope: { kind: "selected", sources: ["neni", s.sources[0].id, "xx-nikde:s4"] } });
    assert.deepEqual([gone.status, gone.body.code, gone.body.sources], [409, "scope.gone", ["neni", "xx-nikde:s4"]]);
    const hand = s.sources.find((x: any) => x.who === "person").id;
    const person = await ask({ scope: { kind: "selected", sources: [hand] } });
    assert.deepEqual([person.status, person.body.reasonCode, person.body.sources], [400, "scope.person", [hand]]);
    assert.equal((await app(`${url}/houses/request`, "POST", { houses: ["A0001"], scope: { kind: "all" } })).status, 400);
    assert.equal(alive(w), undefined, "a refusal asks for nothing");

    const first = await ask({});
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.deepEqual([first.body.state, first.body.kept, alive(w)!.scope], ["queued", undefined, undefined]);
    const { part, closed, left } = await researched(w);

    // left of it: in part, not opened, left — what "unpassed" takes, nothing else
    const own = await app(`${url}/houses/sources`, "POST", { region: REGION, op: "add", kind: "topography", text: "Kronika Lhoty", url: "https://kronika.example/lhota" });
    const after = await scope();
    assert.equal(after.default, "unpassed");
    const newId = `${REGION}:${own.body.row.id}`;
    const byId = Object.fromEntries(after.sources.map((x: any) => [x.id, x]));
    assert.deepEqual([byId[part].state, byId[closed].state, byId[left].state, byId[newId].state], ["partial", "failed", "left", "new"]);
    assert.equal(byId[newId].lang, undefined);
    const wanted = after.sources.filter((x: any) => x.unpassed).map((x: any) => x.id).sort();
    for (const id of [part, closed, left, newId]) assert.ok(wanted.includes(id), id);
    assert.deepEqual([after.counts.partial, after.counts.failed, after.counts.left, after.counts.new], [1, 1, 1, wanted.length - 3]);

    const rest = await ask({ scope: { kind: "unpassed" }, what: "house" });
    assert.equal(rest.status, 200, JSON.stringify(rest.body));
    assert.deepEqual([[...alive(w)!.scope!.sources!].sort(), alive(w)!.scope!.kind, alive(w)!.scope!.people], [wanted, "chosen", undefined]);
    const task = alive(w)!.id;
    // its task waits: it takes the new choice, no second task
    const chosen = await ask({ scope: { kind: "selected", sources: [newId] }, what: "people" });
    assert.deepEqual([chosen.body.task, chosen.body.kept, alive(w)!.scope], [task, undefined, { kind: "chosen", sources: [newId], people: true }]);
    // at work: it stays as it is
    await w.ok(["session", "start", task], AGENT);
    assert.equal((await scope()).running, true);
    const kept = await ask({ scope: { kind: "all" } });
    assert.deepEqual([kept.status, kept.body.kept, alive(w)!.scope!.kind], [200, true, "chosen"]);
    await w.ok(["house", "add", "passed", "A0001", "--checklist", "--of", wanted.join(","), "--what", "prošlo"], AGENT);
    await w.run(["session", "close", "--done", "dům prošel", "--next", "další"], AGENT);
    for (const t of houseTasks(w)) if (alive(w)?.id === t.id) await w.ok(["task", "drop", t.id, "--reason", "test"], USER);

    // every one gone through: nothing is left to ask for; all again is
    const none = await scope();
    if (none.default === "none") {
      const nothing = await ask({ scope: { kind: "unpassed" } });
      assert.deepEqual([nothing.status, nothing.body.code], [409, "scope.nothing"]);
    } else assert.fail(JSON.stringify(none.counts));
    const all = await ask({ scope: { kind: "all" }, what: "house" });
    assert.equal(all.status, 200, JSON.stringify(all.body));
    assert.equal(alive(w)!.scope!.kind, "all");
    // an older app names neither: the whole research, as it always was
    await w.ok(["task", "drop", alive(w)!.id, "--reason", "test"], USER);
    const old = await ask({});
    assert.deepEqual([old.status, "kept" in old.body, alive(w)!.scope], [200, false, undefined]);
  });
});

test("the houses off: the link carries the choice and the estimate counts it, the refusals come first, too many for a link said; an archive has nothing of it", opts, async () => {
  const w = new World();
  await village(w, true);
  await w.ok(["config", "set", "houses", "off", "--for-tree"], USER);
  await bridged(w, async (url) => {
    const ask = (body: Record<string, unknown>) => app(`${url}/houses/request`, "POST", { house: "A0001", ...body });
    const s = (await app(`${url}/houses/A0001`)).body.scope;
    const ids = s.sources.filter((x: any) => x.who === "research").map((x: any) => x.id) as string[];
    const whole = await ask({});
    assert.equal(whole.status, 403);
    assert.doesNotMatch(whole.body.link, /scope|sources|what/u);
    const some = await ask({ scope: { kind: "selected", sources: ids.slice(0, 2) }, what: "people" });
    assert.deepEqual([some.status, some.body.code], [403, "house.link"]);
    const link = parseLink(some.body.link) as any;
    assert.deepEqual([link.do, link.sources, link.what, link.scope], ["search", ids.slice(0, 2).join(","), "people", undefined]);
    assert.ok(some.body.estimate.minutes < whole.body.estimate.minutes, JSON.stringify([some.body.estimate, whole.body.estimate]));
    const all = parseLink((await ask({ scope: { kind: "all" }, what: "house" })).body.link) as any;
    assert.deepEqual([all.scope, all.what, all.sources], ["all", "house", undefined]);
    assert.equal((await ask({ scope: { kind: "selected", sources: ["neni"] } })).body.code, "scope.gone");
    // more than a link carries: said, never cut
    lists(w, { L0001: [list(REGION, "Morava", { country: "CZ", sources: Array.from({ length: 180 }, (_, i) => src(`s${i + 1}`, { kind: "topography", by: "agent", what: `Kronika ${i + 1}`, url: `https://kronika.example/${i + 1}` })) })] });
    const many = (await app(`${url}/houses/A0001`)).body.scope.sources.filter((x: any) => x.id.startsWith(`${REGION}:`)).map((x: any) => x.id);
    assert.ok(many.length > 100, String(many.length));
    const long = await ask({ scope: { kind: "selected", sources: many } });
    assert.deepEqual([long.status, long.body.code, long.body.reasonCode], [400, "house.body", "scope.long"]);
    assert.equal(alive(w), undefined);

    await w.ok(["mode", "archive"], USER);
    const status = (await app(`${url}/status?app=3.40.0`)).body;
    for (const f of ["house.sources", "house.request.scope", "house.request.scope.link"]) assert.ok(!status.features.includes(f), f);
    assert.equal((await app(`${url}/houses/A0001`)).body.scope, undefined);
    for (const r of [await app(`${url}/houses/sources?region=${REGION}`), await app(`${url}/houses/sources`, "POST", { region: REGION, op: "add", kind: "aerial", text: "x" })]) assert.deepEqual([r.status, r.body.code], [409, "house.archive"]);
  });
});

test("the link of a house by its sources: fixed words and IDs alone; the terminal says which, asks, and the task has them; a source gone since is said and nothing asked for", opts, async () => {
  const T = "0f6e1c2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
  const L = (q: string) => `strom-research://house?tree=${T}&do=search&house=A0001${q}`;
  assert.deepEqual(parseLink(L("&sources=schaller,cz-moravia%3As3&what=house")), { action: "house", tree: T, do: "search", house: "A0001", sources: "schaller,cz-moravia:s3", what: "house" });
  assert.deepEqual(parseLink(L("&scope=unpassed")), { action: "house", tree: T, do: "search", house: "A0001", scope: "unpassed" });
  for (const no of ["&scope=nic", "&scope=", "&what=vse", "&sources=", "&sources=a,,b", "&sources=--yes", "&sources=a%20b", "&sources=%3Bls", "&scope=all&sources=schaller", `&sources=${Array.from({ length: 201 }, (_, i) => `x${i}`).join(",")}`]) assert.throws(() => parseLink(L(no)), LinkError, no.slice(0, 40));

  const w = new World();
  try {
    await village(w, true);
    w.agentsHere("claude");
    await w.ok(["config", "set", "houses", "off", "--for-tree"], USER);
    const id = open(w).config.id;
    const link = (q: string, answers: string[]) => w.run(["link", "open", `strom-research://house?tree=${id}&do=search&house=A0001${q}`], { tty: true, answers });
    const [one, two] = states(w).filter((s) => s.part === "house" && s.by !== "hand").map((s) => s.ref) as [string, string];
    const gone = await link("&sources=neni", ["", ""]);
    assert.match(gone.out + gone.err, /pramen/iu);
    assert.equal(alive(w), undefined);
    const no = await link(`&sources=${one},${two}&what=people`, ["n", ""]);
    assert.equal(alive(w), undefined, no.out + no.err);
    const yes = await link(`&sources=${one},${two}&what=people`, ["y", "n", ""]);
    assert.deepEqual(alive(w)?.scope, { kind: "chosen", sources: [one, two], people: true }, yes.out + yes.err);
  } finally {
    w.cleanup();
  }
});
