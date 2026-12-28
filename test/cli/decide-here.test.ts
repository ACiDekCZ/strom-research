// The Strom app on this computer paired with the bridge to decide what is the person's own (spec 174 U3): it asks
// (POST <token>/device/here), a window of the system shows a code (here a test's file: STROM_HERE_TEST_CODE), the app
// proves its key and says the code (POST <token>/device/here/pair); its sealed requests (POST <token>/device/x) decide a
// conflict by side, a hypothesis, several at once — written as strom conflict resolve / hypothesis decide --from-app
// write them; decided meanwhile: 409 with how it was decided. The security regression: a program with the bridge's
// token and no pairing (an agent here) decides nothing — the plain route refuses (decide.link), an envelope of its own
// is no device's (401), a pairing it starts itself never gives it the code (five wrong: gone). A paired app here is no
// device of the home network's gateway, nor the other way round; unpaired, it decides nothing more.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { update } from "../../src/core/records.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Hypothesis } from "../../src/core/model.ts";
import { b64url, deviceById, deviceKey, devicesList, fromB64url, hereDeviceById, openPair, openResponse, pairProof, responseBody, sealRequest, type DeviceRequest, type RequestEnvelope } from "../../src/core/devices.ts";

const skip = !hasGit;
const APP = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };

type Answer = { status: number; text: string; json: Record<string, any> };

function request(method: string, url: string, body?: string, headers: Record<string, string> = {}): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, agent: false, headers: { ...(body !== undefined ? { "Content-Length": String(Buffer.byteLength(body)) } : {}), ...headers } }, (res) => {
      const parts: Buffer[] = [];
      res.on("data", (c: Buffer) => parts.push(c));
      res.on("end", () => {
        const text = Buffer.concat(parts).toString("utf8");
        let json: Record<string, any> = {};
        try {
          json = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, text, json });
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

type Sealed = Answer & { s?: number; data?: any };

test("the Strom app here pairs by the code of a window and decides as the person; an agent with the bridge's token and no pairing decides nothing", { skip, timeout: 240_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Křest Jana Lhotáka 1885", "--kind", "baptism"]); // S1
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["event", "add", "P1", "CHR", "--date", "3 MAR 1885", "--place", "Lhota", "--cite", "S1"]);
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--cite", "S1"]); // P2
    await w.ok(["hypothesis", "add", "Čí syn je Jan?", "--about", "P1", "--variant", "A: syn Václava", "--variant", "B: syn Jakuba"]); // H1
    await w.ok(["hypothesis", "add", "Kde se Jan narodil?", "--about", "P1", "--variant", "A: v Lhotě", "--variant", "B: jinde"]); // H2
    await w.ok(["hypothesis", "add", "Kdy se Jan oženil?", "--about", "P1", "--variant", "A: 1910", "--variant", "B: 1911"]); // H3
    await w.ok(["hypothesis", "add", "Sloužil Jan v Lhotě?", "--about", "P1", "--variant", "A: ano", "--variant", "B: ne"]); // H4
    // as the check of the family of a house writes what it refuted (core/housefamily.ts familyResult)
    const tree = Tree.open(w.treeDir("Lhotákovi"), w.env);
    tree.withTreeLock(() => {
      update<Hypothesis>(tree, "H0004", "hypothesis", (h) => ({ ...h, proposal: { variant: "B", decision: "sloužil tam jiný Jan Lhoták", abandon: true, by: "agent-a", at: "2026-12-01T10:00:00.000Z" } }), { op: "hypothesis.propose", summary: "H0004 proposed to abandon" });
      tree.commit("H0004 proposed to abandon");
    });
    const given = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", given]);
    const sent = path.join(w.dir, "app.ged");
    fs.writeFileSync(sent, fs.readFileSync(given, "utf8").replace("2 DATE 3 MAR 1885", "2 DATE 4 MAR 1885").replace("1 NAME Anna /Lhotáková/", "1 NAME Anna /Lhotáčková/"));
    await w.ok(["sync", sent, "--apply"]);
    const open = () => (w.ok(["conflict", "list", "--json"]) as Promise<{ json: { conflicts: { id: string; state: string }[] } }>).then((r) => r.json.conflicts.filter((c) => c.state === "open").map((c) => c.id));
    const conflicts = await open();
    assert.equal(conflicts.length, 2, JSON.stringify(conflicts));
    const [x1, x2] = conflicts as [string, string];

    const codeFile = path.join(w.dir, "here-code.txt");
    const env = { STROM_ISOLATED: "1", STROM_PHONE_TEST: "loopback", STROM_HERE_TEST_CODE: codeFile };
    const bridge = (await w.ok(["live", "start", "--json"], { env })).json as { url: string };
    const url = bridge.url;
    const features = (await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json.features as string[];
    for (const f of ["decide.here", "decide.bulk", "decide.by", "decide.parents", "decide.person"]) assert.ok(features.includes(f), f);

    // ——— an agent with the token and no pairing ———
    for (const headers of [APP, { "Content-Type": "application/json" }]) {
      const plain = await request("POST", `${url}/conflict/${x1}`, JSON.stringify({ take: "user" }), headers);
      assert.equal(plain.status, 403, plain.text);
      assert.equal(plain.json.code, "decide.link");
      assert.equal(plain.json.pair, "device/here");
    }
    const fakeKey = crypto.randomBytes(32);
    const fake = sealRequest(fakeKey, "dv_aaaaaaaaaaaaaaaa", Date.now(), { m: "POST", p: `device/conflict/${x1}`, tree: "", b: { take: "user" } });
    const forged = await request("POST", `${url}/device/x`, JSON.stringify(fake), { "Content-Type": "application/json" });
    assert.equal(forged.status, 401, forged.text);
    assert.equal(forged.json.code, "device.unpaired");
    const noOrigin = await request("POST", `${url}/device/here`, "{}", { "Content-Type": "application/json" });
    assert.equal(noOrigin.status, 403, noOrigin.text);
    assert.equal(noOrigin.json.code, "app.only");
    // a pairing it starts itself (an Origin is anything a program says): its code never in an answer, a file of the
    // research or a log — guessed five times, gone
    const own = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Agent" }), APP);
    assert.equal(own.status, 200, own.text);
    assert.equal(own.json.tries, 5);
    const ownKey = deviceKey(fromB64url(own.json.secret, 32)!, own.json.pairId);
    const code = fs.readFileSync(codeFile, "utf8").trim();
    assert.match(code, /^\d{6}$/);
    assert.ok(!own.text.includes(code));
    for (const f of [path.join(w.treeDir("Lhotákovi"), ".strom")]) {
      const walk = (d: string): string[] => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
      for (const file of walk(f)) assert.ok(!fs.readFileSync(file, "latin1").includes(code), `the code in ${file}`);
    }
    const again = await request("POST", `${url}/device/here`, "{}", APP);
    assert.equal(again.status, 409, again.text);
    assert.equal(again.json.code, "pair.asking");
    assert.match(again.json.text, /čeká na kód/u);
    const badProof = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId: own.json.pairId, proof: b64url(crypto.randomBytes(32)), code }), APP);
    assert.equal(badProof.status, 403, badProof.text);
    assert.equal(badProof.json.code, "device.bad");
    const wrong = code === "000000" ? "111111" : "000000";
    for (let left = 4; left >= 1; left--) {
      const r = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId: own.json.pairId, proof: pairProof(ownKey, own.json.pairId), code: wrong }), APP);
      assert.equal(r.status, 403, r.text);
      assert.equal(r.json.code, "pair.code");
      assert.equal(r.json.left, left);
    }
    const fifth = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId: own.json.pairId, proof: pairProof(ownKey, own.json.pairId), code: wrong }), APP);
    assert.equal(fifth.status, 410, fifth.text);
    assert.equal(fifth.json.code, "pair.expired");
    // the right code now: too late, the pairing is gone
    const late = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId: own.json.pairId, proof: pairProof(ownKey, own.json.pairId), code }), APP);
    assert.equal(late.status, 410, late.text);
    assert.deepEqual(await open(), [x1, x2], "nothing decided");
    assert.deepEqual((await request("GET", `${url}/device/here`)).json.devices, []);

    // ——— the app here paired by the person's code ———
    const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Počítač Lhotáků".normalize("NFD") }), APP);
    assert.equal(asked.status, 200, asked.text);
    const pairId = asked.json.pairId as string;
    const key = deviceKey(fromB64url(asked.json.secret, 32)!, pairId);
    const typed = fs.readFileSync(codeFile, "utf8").trim();
    const paired = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), code: `${typed.slice(0, 3)} ${typed.slice(3)}` }), APP);
    assert.equal(paired.status, 200, paired.text);
    const said = openPair(key, pairId, paired.json)!;
    assert.ok(said, "the answer opens with K");
    assert.match(said.device.id, /^dv_/);
    assert.equal(said.device.kind, "computer");
    assert.equal(said.device.name, "Počítač Lhotáků");
    const id = said.device.id;
    // never a device of the home network's gateway (its rows), a device of the bridge's alone
    assert.equal(deviceById(w.env, id), undefined);
    assert.ok(!devicesList(w.env).some((d) => d.id === id));
    assert.ok(hereDeviceById({ ...w.env, ...env }, id));
    // paired by the test's stand-in of the window: a test's app, heard by no strom that is no such test
    assert.equal(hereDeviceById(w.env, id), undefined);
    const listed = (await request("GET", `${url}/device/here`)).json;
    assert.deepEqual(listed.devices.map((d: { id: string }) => d.id), [id]);
    assert.equal(listed.asking, false);
    const phones = (await w.ok(["phone", "list", "--json"])).json as { here?: { id: string }[] };
    assert.deepEqual(phones.here?.map((d) => d.id), [id]);

    const x = async (r: Omit<DeviceRequest, "tree" | "m">, envelope?: RequestEnvelope): Promise<Sealed> => {
      const e = envelope ?? sealRequest(key, id, Date.now(), { m: "POST", tree: "", ...r });
      const got = await request("POST", `${url}/device/x`, JSON.stringify(e), { "Content-Type": "application/json" });
      if (got.status !== 200) return got;
      const inner = openResponse(key, id, e.n, got.json);
      assert.ok(inner, "the answer opens with K");
      const body = responseBody(inner);
      return { ...got, s: inner.s, data: body ? JSON.parse(body.toString("utf8")) : undefined };
    };

    // a conflict by side, with a reason
    const first = sealRequest(key, id, Date.now(), { m: "POST", tree: "", p: `device/conflict/${x1}`, b: { take: "user", reasoning: "Podle matriky Lhota" } });
    const decided = await x({ p: "" }, first);
    assert.equal(decided.s, 200, JSON.stringify(decided.data));
    assert.equal(decided.data.decided, x1);
    assert.equal(decided.data.take, "user");
    assert.equal(decided.data.person, "P0001");
    assert.match(decided.data.head, /^[0-9a-f]{40}$/);
    const replay = await request("POST", `${url}/device/x`, JSON.stringify(first), { "Content-Type": "application/json" });
    assert.equal(replay.status, 409);
    assert.equal(replay.json.code, "device.clock");
    const record = (await w.ok(["conflict", "show", x1, "--json"])).json as Record<string, any>;
    const c = (record.conflict ?? record) as Record<string, any>;
    assert.equal(c.state, "resolved");
    assert.equal(c.decidedIn, "app");
    assert.match(String(c.reasoning), /Podle matriky Lhota/u);
    // decided meanwhile: how
    const twice = await x({ p: `device/conflict/${x1}`, b: { take: "research" } });
    assert.equal(twice.s, 409, JSON.stringify(twice.data));
    assert.equal(twice.data.code, "conflict.decided");
    assert.equal(twice.data.decided.by, "app");
    assert.match(twice.data.text, /už je rozhodnuto/u);
    // what the computer's terminal alone does
    const only = await x({ p: "device/hypothesis/H1", b: { support: "S1" } });
    assert.equal(only.s, 403, JSON.stringify(only.data));
    assert.equal(only.data.code, "device.computer-only");
    const unknown = await x({ p: "device/hypothesis/H9" , b: { variant: "A" } });
    assert.equal(unknown.s, 404, JSON.stringify(unknown.data));
    assert.equal(unknown.data.code, "record.none");

    // a hypothesis directly, none holds, with its reason
    const none = await x({ p: "device/hypothesis/H3", b: { abandon: true, decision: "Lhotáci se neženili v Lhotě" } });
    assert.equal(none.s, 200, JSON.stringify(none.data));
    assert.equal(none.data.state, "abandoned");

    // proposed that none holds, with the variant that speaks for it (a refuted hypothesis of a house): taken as proposed
    const h4x = await x({ p: "device/hypothesis/H4", b: { proposed: true } });
    assert.equal(h4x.s, 200, JSON.stringify(h4x.data));
    assert.deepEqual([h4x.data.state, h4x.data.variant], ["abandoned", undefined]);

    // several at once: one note for those that give no reason of their own
    const bulk = await x({ p: "device/decide", b: { items: [{ conflict: x2, take: "research" }, { hypothesis: "H1", variant: "A" }, { hypothesis: "H3", variant: "B" }], note: "Lhoták – podle matriky" } });
    assert.equal(bulk.s, 200, JSON.stringify(bulk.data));
    assert.equal(bulk.data.decided, 2);
    assert.equal(bulk.data.refused, 1);
    assert.deepEqual(bulk.data.results.map((r: { id: string; ok: boolean }) => [r.id, r.ok]), [[x2, true], ["H0001", true], ["H0003", false]]);
    assert.equal(bulk.data.results[2].code, "hypothesis.decided");
    assert.deepEqual(await open(), []);
    const h1 = (await w.ok(["hypothesis", "show", "H1", "--json"])).json as Record<string, any>;
    const h = (h1.hypothesis ?? h1) as Record<string, any>;
    assert.equal(h.chosen, "A");
    assert.match(String(h.decision), /Lhoták – podle matriky/u);
    // a decided one changed only by an app that says what it showed
    const changed = await x({ p: "device/hypothesis/H1", b: { variant: "B", was: "A" } });
    assert.equal(changed.s, 200, JSON.stringify(changed.data));

    // unpaired by the person: nothing more
    const removed = await request("DELETE", `${url}/device/here/${id}`, undefined, APP);
    assert.equal(removed.status, 200, removed.text);
    assert.deepEqual(removed.json.devices, []);
    const after = await request("POST", `${url}/device/x`, JSON.stringify(sealRequest(key, id, Date.now(), { m: "POST", tree: "", p: "device/hypothesis/H2", b: { variant: "A" } })), { "Content-Type": "application/json" });
    assert.equal(after.status, 401, after.text);
    await w.ok(["live", "stop"]);
    await until("the bridge stopped", async () => !(await request("GET", `${url}/status`).then(() => true, () => false)), { ms: 10_000 });
  } finally {
    await w.run(["live", "stop"]).catch(() => undefined);
    w.cleanup();
  }
});

test("a decision of the app here that waits for a send is not written once the app stopped waiting; one still waited for is written in its turn (1221 N2)", { skip, timeout: 120_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["hypothesis", "add", "Kde se Jan narodil?", "--about", "P1", "--variant", "A: v Lhotě", "--variant", "B: jinde"]); // H1
    await w.ok(["hypothesis", "add", "Kdy se Jan oženil?", "--about", "P1", "--variant", "A: 1910", "--variant", "B: 1911"]); // H2
    const codeFile = path.join(w.dir, "here-code.txt");
    const env = { STROM_ISOLATED: "1", STROM_PHONE_TEST: "loopback", STROM_HERE_TEST_CODE: codeFile, STROM_SYNC_ANSWER_MS: "300", STROM_LOCK_WAIT_MS: "20000", STROM_SYNC_RETRY_MS: "300", STROM_APP_WAIT_MS: "15000" };
    Object.assign(w.env, env);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Počítač" }), APP);
    assert.equal(asked.status, 200, asked.text);
    const pairId = asked.json.pairId as string;
    const key = deviceKey(fromB64url(asked.json.secret, 32)!, pairId);
    const paired = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), code: fs.readFileSync(codeFile, "utf8").trim() }), APP);
    assert.equal(paired.status, 200, paired.text);
    const id = openPair(key, pairId, paired.json)!.device.id;
    const sealed = (p: string, b: Record<string, unknown>) => sealRequest(key, id, Date.now(), { m: "POST", tree: "", p, b });
    const cwd = w.treeDir("Lhotákovi");
    const log = path.join(cwd, ".strom", "live.log");
    const said = (re: RegExp) => until(`live.log: ${re}`, () => re.test(fs.readFileSync(log, "utf8")), { ms: 15_000, every: 50 });
    const state = async (h: string) => {
      const r = (await w.ok(["hypothesis", "show", h, "--json"])).json as Record<string, any>;
      return (r.hypothesis ?? r) as Record<string, any>;
    };

    // a send of the app's being written (another strom holds the research meanwhile)
    const lock = path.join(cwd, ".strom", "tree.lock");
    const given = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", given]);
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "a test" }));
    try {
      const sync = request("POST", `${url}/sync`, fs.readFileSync(given, "utf8").replace(/(1 NAME Jan \/[^\n]*\n(?:[2-9].*\n)*)/u, "$11 OCCU mlynář\n"), APP);
      await until("the send holds the research", async () => {
        const r = await request("GET", `${url}/history/align`);
        return r.status === 503 && r.json.holding === "send";
      }, { ms: 15_000, every: 50 });
      // a decision the app stops waiting for while it waits: never written, said in live.log
      const left = http.request(`${url}/device/x`, { method: "POST", agent: false, headers: { "Content-Type": "application/json" } });
      left.on("error", () => {
        // aborted on purpose
      });
      left.end(JSON.stringify(sealed("device/hypothesis/H1", { variant: "A" })));
      await said(/decide H0001 of the Strom app here waits for its turn \(the send R/u);
      // another one the app waits for, behind it
      const second = sealed("device/hypothesis/H2", { variant: "B" });
      const waited = request("POST", `${url}/device/x`, JSON.stringify(second), { "Content-Type": "application/json" });
      await said(/decide H0002 of the Strom app here waits for its turn \(the send R\S+ being written, 1 before it\)/u);
      left.destroy();
      await said(/decide H0001 of the Strom app here was not written: the app stopped waiting/u);
      fs.rmSync(lock);
      const got = await waited;
      assert.equal(got.status, 200, got.text);
      const inner = openResponse(key, id, second.n, got.json);
      assert.ok(inner, "the answer opens with K");
      assert.equal(inner.s, 200, responseBody(inner)?.toString("utf8"));
      assert.ok([200, 202].includes((await sync).status));
    } finally {
      fs.rmSync(lock, { force: true });
    }
    assert.equal((await state("H2")).chosen, "B", "the decision still waited for: written in its turn");
    assert.equal((await state("H1")).chosen, undefined, "the decision the app stopped waiting for: never written");
    assert.equal((await state("H1")).state, "open");
  } finally {
    await w.run(["live", "stop"]).catch(() => undefined);
    w.cleanup();
  }
});
