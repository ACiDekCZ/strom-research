// A check of a site answered in the Strom app (spec 175 K1): the app paired here says works / only to be viewed / does
// not work, with a note or none, through its sealed request (POST <token>/device/x, device/check/<T…>) — written as
// strom task wake T… --check [--answer] --expect writes it (givenIn app), the task back in the queue.
// Changed meanwhile elsewhere (expect): nothing written. The security regression: the bridge's token alone (an agent
// here) answers no check — the plain route refuses (check.link). The app's own state (device/me, K4.1): paired while its
// key holds, unpaired (taken back by the person): 401.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { deviceKey, fromB64url, openPair, openResponse, pairProof, responseBody, sealRequest, type DeviceRequest } from "../../src/core/devices.ts";

const skip = !hasGit || process.platform === "win32";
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

test("spec 175 K1, K4.1: the Strom app paired here answers a check of a site as the person; the token alone answers none; its state while paired", { skip, timeout: 240_000 }, async () => {
  const w = new World();
  const agent = { env: { CLAUDECODE: "1" } };
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    const url1 = "https://refusing.example.org/book/1";
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", url1]); // B0001
    await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "locate", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis"]); // T0001
    await w.ok(["task", "add", "Sňatek Anny Lhotákové", "--level", "locate", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis"]); // T0002
    await w.ok(["task", "add", "Úmrtí Václava Lhotáka", "--level", "locate", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis"]); // T0003
    await w.ok(["session", "start", "T0001"], agent);
    await w.ok(["search", "add", "Křty Lhota 1784–1820", "--method", "web", "--result", "inconclusive", "--note", "refusing.example.org refused automated access; tried instead: the parish's copy"], agent);
    await w.ok(["task", "wait", "T0001", "--check", url1, "--on", "Je kniha Lhota vidět i se snímky?"], agent);
    await w.ok(["task", "wait", "T0002", "--check", url1, "--on", "Jsou snímky sňatků Lhota vidět?"], agent);
    await w.ok(["task", "wait", "T0003", "--on", "Napsat faře v Lhotě"], agent);

    const codeFile = path.join(w.dir, "here-code.txt");
    const env = { STROM_ISOLATED: "1", STROM_PHONE_TEST: "loopback", STROM_HERE_TEST_CODE: codeFile };
    const url = ((await w.ok(["live", "start", "--json"], { env })).json as { url: string }).url;
    const status = (await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json;
    for (const f of ["task.check", "waiting.check", "here.state", "decide.here"]) assert.ok(status.features.includes(f), f);
    const item = status.waiting.find((x: { id: string }) => x.id === "T0001");
    assert.equal(item.kind, "check");
    assert.deepEqual(item.choices, ["works", "view", "no"]);

    // ——— the token alone (an agent here): no check, the way to the pairing said ———
    const plain = await request("POST", `${url}/waiting/T0001`, JSON.stringify({ do: "check", check: "works" }), APP);
    assert.equal(plain.status, 403, plain.text);
    assert.equal(plain.json.code, "check.link");
    assert.equal(plain.json.pair, "device/here");
    assert.match(plain.json.text, /\p{L}/u);
    // without the app's Origin: refused before it (the app's pages alone)
    assert.equal((await request("POST", `${url}/waiting/T0001`, JSON.stringify({ do: "check", check: "works" }), { "Content-Type": "application/json" })).status, 403);
    assert.equal((await w.ok(["task", "show", "T0001", "--json"])).json.task.state, "waiting");

    // ——— paired by the person's code ———
    const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Počítač Lhotáků" }), APP);
    assert.equal(asked.status, 200, asked.text);
    const pairId = asked.json.pairId as string;
    const key = deviceKey(fromB64url(asked.json.secret, 32)!, pairId);
    const typed = fs.readFileSync(codeFile, "utf8").trim();
    const paired = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), code: typed }), APP);
    assert.equal(paired.status, 200, paired.text);
    const id = openPair(key, pairId, paired.json)!.device.id;
    const x = async (r: Omit<DeviceRequest, "tree" | "m">): Promise<Sealed> => {
      const e = sealRequest(key, id, Date.now(), { m: "POST", tree: "", ...r });
      const got = await request("POST", `${url}/device/x`, JSON.stringify(e), { "Content-Type": "application/json" });
      if (got.status !== 200) return got;
      const inner = openResponse(key, id, e.n, got.json);
      assert.ok(inner, "the answer opens with K");
      const body = responseBody(inner);
      return { ...got, s: inner.s, data: body ? JSON.parse(body.toString("utf8")) : undefined };
    };

    // its own state (K4.1)
    const me = await x({ p: "device/me" });
    assert.equal(me.s, 200, JSON.stringify(me.data));
    assert.equal(me.data.device.id, id);
    assert.equal(me.data.device.name, "Počítač Lhotáků");
    assert.equal(me.data.device.kind, "computer");
    assert.match(me.data.device.pairedAt, /^\d{4}-\d\d-\d\dT/);

    // a body it does not take, a word that is no answer: nothing written
    for (const b of [{ check: "maybe" }, { check: "works", whom: "P1" }, { check: "works", text: "a\u0007b" }, { check: "works", text: "x".repeat(4001) }, {}]) {
      const bad = await x({ p: "device/check/T0001", b });
      assert.equal(bad.s, 400, JSON.stringify(b));
      assert.equal(bad.data.code, "device.body");
    }
    // changed meanwhile elsewhere: nothing written, the item's at now said
    const stale = await x({ p: "device/check/T0001", b: { check: "works", expect: "2000-01-01T00:00:00.000Z" } });
    assert.equal(stale.s, 409, JSON.stringify(stale.data));
    assert.equal(stale.data.code, "waiting.changed");
    assert.equal(stale.data.at, item.at);
    // a task that waits for no check, one that waits not at all
    const noCheck = await x({ p: "device/check/T3", b: { check: "works" } });
    assert.equal(noCheck.s, 409, JSON.stringify(noCheck.data));
    assert.equal(noCheck.data.code, "waiting.no-check");
    const none = await x({ p: "device/check/T0099", b: { check: "works" } });
    assert.equal(none.s, 404, JSON.stringify(none.data));
    assert.equal(none.data.code, "waiting.none");
    assert.equal((await w.ok(["task", "show", "T0001", "--json"])).json.task.state, "waiting");

    // answered: as the person's terminal writes it, given in the app
    const note = "Snímky jen v prohlížeči archivu, Lhota 1785".normalize("NFD");
    const done = await x({ p: "device/check/T0001", b: { check: "view", text: note, expect: item.at } });
    assert.equal(done.s, 200, JSON.stringify(done.data));
    assert.equal(done.data.task, "T0001");
    assert.equal(done.data.check, "view");
    assert.equal(done.data.state, "open");
    assert.match(done.data.head, /^[0-9a-f]{40}$/);
    const t = (await w.ok(["task", "show", "T0001", "--json"])).json.task;
    assert.equal(t.state, "open");
    const said = t.answers.at(-1);
    assert.equal(said.check, "view");
    assert.equal(said.answer, note.normalize("NFC"));
    assert.equal(said.givenIn, "app");
    // the app on this computer, as its decisions here: no device of the home network named (the gateway's names one)
    assert.equal(said.device, undefined);
    assert.equal(said.url, url1);
    // gone from What waits; answered again: it waits no more
    const after = (await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json;
    assert.ok(!after.waiting.some((x: { id: string }) => x.id === "T0001"));
    const again = await x({ p: "device/check/T0001", b: { check: "works" } });
    assert.equal(again.s, 404, JSON.stringify(again.data));
    // without a note, no expect
    const plainCheck = await x({ p: "device/check/T0002", b: { check: "no" } });
    assert.equal(plainCheck.s, 200, JSON.stringify(plainCheck.data));
    const t2 = (await w.ok(["task", "show", "T0002", "--json"])).json.task;
    assert.equal(t2.answers.at(-1).check, "no");
    assert.equal(t2.answers.at(-1).answer, undefined);

    // unpaired by the person: its state says so (401), nothing more answered
    assert.equal((await request("DELETE", `${url}/device/here/${id}`, undefined, APP)).status, 200);
    const gone = sealRequest(key, id, Date.now(), { m: "POST", tree: "", p: "device/me" });
    const meAfter = await request("POST", `${url}/device/x`, JSON.stringify(gone), { "Content-Type": "application/json" });
    assert.equal(meAfter.status, 401, meAfter.text);
    assert.equal(meAfter.json.code, "device.unpaired");
    await w.ok(["live", "stop"]);
    await until("the bridge stopped", async () => !(await request("GET", `${url}/status`).then(() => true, () => false)), { ms: 10_000 });
  } finally {
    await w.run(["live", "stop"]).catch(() => undefined);
    w.cleanup();
  }
});
