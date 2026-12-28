// A contradiction of a house read again on the person's word (spec 208 K2.4, K2.5; strom house reread, POST
// /houses/reread, features house.reread): offered only where a finding contradicts what was gone through with nothing
// found, never in an archive nor without an agent, the years required, one task however often asked, its reading only the
// source and the years given, what it found written beside the contradiction, nothing after it by itself, the
// contradiction settled by the person alone. Synthetic data only (made-up names), with diacritics, decomposed input and
// a name in Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { houseRows, houseView } from "../../src/core/houses.ts";
import { yearsOk, yearsWritten } from "../../src/core/housereread.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, Task } from "../../src/core/model.ts";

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
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: text.startsWith("{") ? JSON.parse(text) : text }));
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

const open = (w: World) => Tree.open(w.cwd, w.env);
const tasksOf = (w: World) => open(w).list<Task>("task").filter((t) => !t.retracted);
const readings = (w: World) => tasksOf(w).filter((t) => t.origin.startsWith("house-reread:"));

/**
 * Lhota 9 (A0001) of Ozubec Lhoták: the baptisms of the parish (S0001) read for 1790–95 with nothing found (p1), a
 * chronicle (p2) that said something; a contradiction of p1 (u1), a plain question (u2). Returned: the house.
 */
async function contradiction(w: World): Promise<string> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  await w.ok(["person", "add", "Ozubec /Lhoták/"]);
  await w.ok(["event", "add", "P0001", "BIRT", "--date", "1840", "--place", "Lhota", "--house", "9"]);
  await w.ok(["source", "add", "Křty farnosti Lhota".normalize("NFD"), "--kind", "other"]);
  await w.ok(["source", "add", "Кадастр Лхоты", "--kind", "other"]);
  const id = (await w.ok(["house", "add", "passed", "Lhota 9", "--what", "Křty farnosti Lhota", "--source", "S0001", "--found", "no", "--range", "targeted", "--years", "1790-95", "--json"])).json.house as string;
  await w.ok(["house", "add", "passed", id, "--what", "kronika obce", "--found", "yes"]);
  await w.ok(["house", "add", "unknown", id, "--against", "p1", "--text", "Кадастр jmenuje Žofii Lhotákovou v domě 1793", "--source", "S0002"]);
  await w.ok(["house", "add", "unknown", id, "--text", "Kdo dům stavěl?"]);
  return id;
}
const unknownOf = (w: World, id: string, u = "u1") => {
  const tree = open(w);
  return (houseView(tree, houseRows(tree).find((r) => r.id === id)!).unknown as Record<string, any>[]).find((x) => x.id === u)!;
};

test("the years a reading begins with: as written, a short second year, several; none said, none", () => {
  assert.deepEqual(yearsWritten("1790–1810"), { from: 1790, to: 1810 });
  assert.deepEqual(yearsWritten("1790–95"), { from: 1790, to: 1795 });
  assert.deepEqual(yearsWritten("1801, 1790 a 1795-1797"), { from: 1790, to: 1801 });
  assert.equal(yearsWritten("18. století"), undefined);
  assert.equal(yearsWritten(undefined), undefined);
  assert.deepEqual([yearsOk(1790, 1790), yearsOk(1810, 1790), yearsOk(1790.5, 1800), yearsOk("1790", 1800), yearsOk(1790, undefined)], [true, false, false, false, false]);
});

test("a contradiction offered to be read again, asked by the person in the terminal: one task, the source and the years alone, the house's own state as it was", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const id = await contradiction(w);
    const row = () => houseRows(open(w)).find((r) => r.id === id)!;
    const was = [row().state, row().task, row().researched];
    // offered with the years read before; a plain question has nothing of it
    assert.deepEqual(unknownOf(w, id).reread, { offer: true, years: { from: 1790, to: 1795 } });
    assert.ok(!("reread" in unknownOf(w, id, "u2")));

    // the years the contradiction itself is about first (house add unknown --against --years); said wrongly, refused
    const other = (await w.ok(["house", "add", "unknown", id, "--against", "p1", "--years", "1793", "--text", "Борис Лхотак v domě 1793", "--json"], AGENT)).json.item as string;
    assert.deepEqual([unknownOf(w, id, other).reread, unknownOf(w, id, other).years], [{ offer: true, years: { from: 1793, to: 1793 } }, undefined]);
    assert.notEqual((await w.run(["house", "add", "unknown", id, "--against", "p1", "--years", "za Josefa", "--text", "x"], AGENT)).code, 0);
    assert.notEqual((await w.run(["house", "add", "unknown", id, "--years", "1793", "--text", "x"], AGENT)).code, 0);
    const before = open(w).get<House>(id)!;

    // the person's alone; the years required, whole, in their order; nothing contradicted: nothing to read
    const ask = ["house", "reread", id, "--item", "u1", "--from", "1790", "--to", "1810"];
    assert.equal((await w.run([...ask, "--yes"], AGENT)).code, 4);
    const needs = await w.run([...ask, "--json"]);
    assert.notEqual(needs.code, 0);
    assert.match(needs.out + needs.err, new RegExp(`strom house reread ${id} --item u1 --from 1790 --to 1810 --yes`, "u"));
    assert.match((needs.out + needs.err).normalize("NFC"), /Přečíst znovu Křty farnosti Lhota: jen roky 1790–1810/u);
    for (const bad of [["--from", "1790"], ["--from", "1810", "--to", "1790"], ["--from", "1790", "--to", "95 let"], []])
      assert.match((await w.run(["house", "reread", id, "--item", "u1", ...bad, "--yes"])).err, /--from and --to/u);
    for (const none of ["u2", "u9"]) assert.match((await w.run(["house", "reread", id, "--item", none, "--from", "1790", "--to", "1810", "--yes", "--json"])).out, /house\.reread\.none/u);
    assert.equal(readings(w).length, 0);

    const made = (await w.ok([...ask, "--yes", "--json"])).json;
    assert.deepEqual([made.made, made.item, made.estimate], [true, "u1", { minutes: 15, measured: false }]);
    const t = open(w).get<Task>(made.task)!;
    assert.deepEqual([t.level, t.origin, t.reread, t.queueAt?.do, t.state], ["verify", `house-reread:${id}`, { unknown: "u1", from: 1790, to: 1810 }, "next", "open"]);
    assert.equal(t.what.normalize("NFC"), "Dům Lhota 9 přečíst znovu, 1790–1810: Křty farnosti Lhota");
    assert.match(t.why, /^Na pokyn člověka[\s\S]*Žofii Lhotákovou/u);
    assert.match(t.where[0]!.normalize("NFC"), /^S0001 Křty farnosti Lhota$/u);
    assert.deepEqual(validateRecord(t), []);
    // alive: its task and its state, nothing offered; asked again with other years: the same task, its years as they were
    assert.deepEqual(unknownOf(w, id).reread, { task: t.id, state: "queued" });
    const again = (await w.ok(["house", "reread", id, "--item", "u1", "--from", "1700", "--to", "1900", "--yes", "--json"])).json;
    assert.deepEqual([again.made, again.task], [false, t.id]);
    assert.deepEqual([readings(w).length, open(w).get<Task>(t.id)!.reread], [1, t.reread]);
    // the house itself: its record, its state and its research untouched
    assert.deepEqual(open(w).get<House>(id), before);
    assert.deepEqual([row().state, row().task, row().researched], was);
    // put aside: held; dropped: offered anew
    await w.ok(["task", "park", t.id, "--reason", "později"]);
    assert.deepEqual(unknownOf(w, id).reread, { task: t.id, state: "held" });
    await w.ok(["task", "drop", t.id, "--reason", "netřeba"]);
    assert.deepEqual(unknownOf(w, id).reread, { offer: true, years: { from: 1790, to: 1795 } });
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("a contradiction read again from the app: POST /houses/reread, its preview, the codes, the feature; never in an archive; the device as a request", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const id = await contradiction(w);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      assert.ok(status.features.includes("house.reread"));
      assert.ok((BRIDGE_FEATURES as readonly string[]).includes("house.reread"));
      const item = async () => ((await request(`${url}/houses/${id}`)).body.unknown as Record<string, any>[])[0]!;
      assert.deepEqual((await item()).reread, { offer: true, years: { from: 1790, to: 1795 } });

      const ask = (body: Record<string, unknown>) => request(`${url}/houses/reread`, "POST", body);
      const good = { house: id, unknown: "u1", from: 1790, to: 1810 };
      for (const body of [{ house: id, unknown: "u1" }, { ...good, to: undefined }, { ...good, from: 1811 }, { ...good, from: "1790" }, { ...good, to: 1810.5 }, { ...good, unknown: "p1" }, { ...good, top: "yes" }, { ...good, more: 1 }, { ...good, preview: false }]) {
        const r = await ask(body);
        assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [400, "house.body", undefined], JSON.stringify(body));
      }
      const none = await ask({ ...good, unknown: "u2" });
      assert.deepEqual([none.status, none.body.code, none.body.reasonCode], [400, "house.body", "house.reread.none"]);
      const nobody = await ask({ ...good, house: "Lhota|99" });
      assert.deepEqual([nobody.status, nobody.body.code], [404, "house.unknown"]);

      const { head } = (await request(`${url}/status`)).body;
      for (const body of [{ ...good, preview: true }, { house: id, unknown: "u1", preview: true }]) assert.deepEqual((await ask(body)).body, { preview: true, alive: false, estimate: { minutes: 15, measured: false } });
      assert.equal((await request(`${url}/status`)).body.head, head, "a preview writes nothing");

      const rev = (await request(`${url}/houses`)).body.rev;
      const made = await ask(good);
      assert.equal(made.status, 200, JSON.stringify(made.body));
      assert.deepEqual([made.body.made, made.body.parent], [true, head]);
      assert.deepEqual(made.body.house.unknown[0].reread, { task: made.body.task, state: "queued" });
      assert.notEqual((await request(`${url}/houses`)).body.rev, rev, "the houses' fingerprint says it changed");
      assert.equal((await ask({ ...good, preview: true })).body.alive, true);
      const again = await ask({ ...good, from: 1700, top: false });
      assert.deepEqual([again.status, again.body.made, again.body.task], [200, false, made.body.task]);
      assert.equal(readings(w).length, 1);

      const asked = deviceAllows("POST", "houses/request", { house: "A12" });
      assert.deepEqual(deviceAllows("POST", "houses/reread", good), { ...asked, path: "houses/reread" });

      // an archive: nothing offered, nothing said of its task, nothing asked
      await w.ok(["mode", "archive"], { tty: true });
      assert.ok(!("reread" in unknownOf(w, id)));
      assert.ok(!(await request(`${url}/status`)).body.features.includes("house.reread"));
      const refused = await ask(good);
      assert.deepEqual([refused.status, refused.body.code], [409, "house.archive"]);
      assert.match((await w.run(["house", "reread", id, "--item", "u1", "--from", "1790", "--to", "1810", "--yes"])).err, /an archive looks for nothing/u);
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the reading itself: its brief the source and the years alone, closed only with what it found, the contradiction and what was gone through as written, nothing after it by itself", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const id = await contradiction(w);
    const said = (r: { out: string; err: string }) => (r.out + r.err).normalize("NFC");
    const house = () => open(w).get<House>(id)!;
    const raw = () => house().unknown.find((u) => u.id === "u1")!;
    const result = (...more: string[]) => ["house", "reread", "result", id, "--item", "u1", ...more];
    const asWritten = () => ({ passed: house().passed, unknown: house().unknown.map(({ reads: _r, ...u }) => u) });
    const before = asWritten();
    const people = open(w).list("person").length;

    // without a reading asked for, no result: the agent never begins one
    assert.match(said(await w.run([...result("--found", "no", "--text", "nic"), "--json"], AGENT)), /house\.reread\.none/u);
    const task = (await w.ok(["house", "reread", id, "--item", "u1", "--from", "1790", "--to", "1810", "--yes", "--json"])).json.task as string;
    const all = tasksOf(w).length;

    const brief = (await w.ok(["brief", task], AGENT)).out.normalize("NFC");
    assert.match(brief, /Read again, on the person's word: the house A0001, Lhota 9/u);
    assert.match(brief, /the years: 1790–1810 — these alone/u);
    assert.match(brief, /the source: S0001 Křty farnosti Lhota — this alone/u);
    assert.match(brief, /Žofii Lhotákovou/u);
    assert.match(brief, /strom house reread result A0001 --item u1/u);
    assert.match(brief, /# Method: a source of a house read again/u);
    // its command sheet offers no new task, and its method takes the core's back
    assert.doesNotMatch(brief, /^\s*strom task add/mu);
    assert.match(brief, /No new task and no question/u);
    if (process.env.SHOW_BRIEF) fs.writeFileSync(process.env.SHOW_BRIEF, brief);

    await w.ok(["session", "start", task], AGENT);
    assert.equal(unknownOf(w, id).reread.state, "running");
    // asked again while it runs: the same one
    const again = (await w.ok(["house", "reread", id, "--item", "u1", "--from", "1790", "--to", "1810", "--yes", "--json"])).json;
    assert.deepEqual([again.made, again.task, readings(w).length], [false, task, 1]);
    // no task of its own from it, not closed without a result
    assert.match(said(await w.run(["task", "add", "další roky", "--about", "P0001", "--json"], AGENT)), /house\.reread\.only/u);
    assert.match(said(await w.run(["session", "close", "--done", "přečteno", "--next", "dál"], AGENT)), /what the reading found is not written/u);
    assert.equal(open(w).get<Task>(task)!.state === "done", false);
    // a result said wrongly
    for (const bad of [["--found", "yes", "--text", "x"], ["--found", "no"], ["--text", "x"], ["--found", "no", "--text", "x", "--years", "1780-1800"], ["--found", "no", "--text", "x", "--years", "kdysi"]]) assert.notEqual((await w.run(result(...bad), AGENT)).code, 0, bad.join(" "));
    assert.equal(raw().reads, undefined);

    // only a part read, nothing found; then found after all: one result a task
    await w.ok(result("--found", "no", "--years", "1790-1800", "--text", "přečteno celé, dům nikde"), AGENT);
    assert.deepEqual(raw().reads!.map((r) => [r.from, r.to, r.found, r.task]), [[1790, 1800, false, task]]);
    await w.ok(result("--found", "yes", "--text", "Křest Матвея, dům čp. 9, otec Čeněk Lhoták".normalize("NFD"), "--source", "S0001", "--locator", "fol. 12"), AGENT);
    const reads = raw().reads!;
    assert.deepEqual(reads.map((r) => [r.from, r.to, r.found, r.text, r.task, r.source, r.page]), [[1790, 1810, true, "Křest Матвея, dům čp. 9, otec Čeněk Lhoták".normalize("NFC"), task, "S0001", "fol. 12"]]);
    assert.deepEqual(validateRecord(house()), []);
    // what the source says of the house goes to the house: no task comes of that either
    await w.ok(["house", "add", "resident", id, "--name", "Čeněk Lhoták", "--role", "farmer", "--since", "1801", "--source", "S0001"], AGENT);
    await w.ok(["session", "close", "--done", "přečteno", "--next", "dál"], AGENT);
    assert.equal(open(w).get<Task>(task)!.state, "done");

    // the contradiction and what was gone through as they were; nothing after it by itself
    assert.deepEqual(asWritten().passed, before.passed);
    assert.deepEqual(asWritten().unknown, before.unknown);
    await w.ok(["plan"]);
    assert.deepEqual([tasksOf(w).length, open(w).list("person").length, tasksOf(w).filter((t) => t.state === "open" || t.state === "doing").map((t) => t.id)], [all, people, []]);
    // offered anew, with what was read; the raw fields only there
    const u = unknownOf(w, id);
    assert.deepEqual([u.reread.offer, u.reread.task, u.reread.state, u.reread.reads.length, u.reread.reads[0].task, u.reads], [true, undefined, undefined, 1, task, undefined]);
    assert.match((await w.ok(["house", "show", id])).out.normalize("NFC"), /přečteno znovu 1790–1810, nalezeno: Křest Матвея/u);

    // read a second time on the person's word: a second result beside the first; no result to a task that ended
    assert.match(said(await w.run([...result("--found", "no", "--text", "nic"), "--json"], AGENT)), /house\.reread\.none/u);
    const second = (await w.ok(["house", "reread", id, "--item", "u1", "--from", "1811", "--to", "1812", "--yes", "--json"])).json;
    assert.equal(second.made, true);
    assert.match((await w.ok(["brief", second.task], AGENT)).out, /read again 1790–1810: found/u);
    await w.ok(["session", "start", second.task], AGENT);
    await w.ok(result("--found", "no", "--text", "nic"), AGENT);
    await w.ok(["session", "close", "--done", "přečteno", "--next", "dál"], AGENT);
    assert.deepEqual(raw().reads!.map((r) => [r.task, r.found]), [[task, true], [second.task, false]]);

    // an archive: what was read stays, its tasks and the offer do not
    await w.ok(["mode", "archive"], { tty: true });
    const old = unknownOf(w, id).reread;
    assert.deepEqual([Object.keys(old), old.reads.map((r: Record<string, unknown>) => "task" in r)], [["reads"], [false, false]]);
  } finally {
    w.cleanup();
    clock.stop();
  }
});
