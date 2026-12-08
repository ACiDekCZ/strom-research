// The test's stand-in of the window that shows the code of pairing the Strom app here (STROM_HERE_TEST_CODE) holds only
// in a test of its own (spec 174 U3, found by the check of 1207): an isolated strom of the loopback, run from the
// sources, with a settings folder that is not the person's own. A program with the bridge's token that starts a bridge
// of its own with these variables over the person's settings — the default folder, named outright or through a link —
// learns no code (no file written, the window's refusal instead); and an app a test paired is a test's alone: a bridge
// that is no such test answers its sealed requests 401 device.unpaired, while the test's own bridge still hears it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { deviceKey, fromB64url, openPair, openResponse, pairProof, responseBody, sealRequest } from "../../src/core/devices.ts";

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

test("the test's code of pairing the app here is never written over the person's settings, and an app a test paired is heard by no bridge that is no such test", { skip, timeout: 240_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotovi");
    await w.ok(["lang", "cs"]);
    const own = w.env.STROM_CONFIG_DIR!;
    // the person's default settings folder of this environment ($XDG_CONFIG_HOME/strom) is the World's own, by a link
    const xdg = path.join(w.dir, "xdg");
    fs.mkdirSync(xdg);
    fs.symlinkSync(own, path.join(xdg, "strom"));
    const codeFile = path.join(w.dir, "here-code.txt");
    const hook = { STROM_ISOLATED: "1", STROM_PHONE_TEST: "loopback", STROM_HERE_TEST_CODE: codeFile };

    const start = async (env: Record<string, string>): Promise<string> => ((await w.ok(["live", "start", "--json"], { env })).json as { url: string }).url;
    const stop = async (url: string, env: Record<string, string>): Promise<void> => {
      await w.ok(["live", "stop"], { env });
      await until("the bridge stopped", async () => !(await request("GET", `${url}/status`).then(() => true, () => false)), { ms: 10_000 });
    };

    // ——— the hook over the person's settings: no code anywhere ———
    const persons: [string, Record<string, string>][] = [
      ["the default folder (no STROM_CONFIG_DIR)", { ...hook, XDG_CONFIG_HOME: xdg, STROM_CONFIG_DIR: "" }],
      ["the default folder named outright", { ...hook, XDG_CONFIG_HOME: xdg, STROM_CONFIG_DIR: path.join(xdg, "strom") }],
      ["the folder the default leads to", { ...hook, XDG_CONFIG_HOME: xdg, STROM_CONFIG_DIR: own }],
    ];
    for (const [what, env] of persons) {
      const url = await start(env);
      const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Program" }), APP);
      assert.equal(asked.status, 409, `${what}: ${asked.text}`);
      assert.equal(asked.json.code, "pair.no-window", what);
      assert.match(asked.json.text, /okně/u, what);
      assert.ok(!fs.existsSync(codeFile), `${what}: the code written`);
      await stop(url, env);
    }

    // ——— a test of its own: paired by the code of its file, a test's app ———
    let url = await start(hook);
    const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Lhotův test" }), APP);
    assert.equal(asked.status, 200, asked.text);
    const pairId = asked.json.pairId as string;
    const key = deviceKey(fromB64url(asked.json.secret, 32)!, pairId);
    const code = fs.readFileSync(codeFile, "utf8").trim();
    const paired = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), code }), APP);
    assert.equal(paired.status, 200, paired.text);
    const id = openPair(key, pairId, paired.json)!.device.id;
    const stored = (JSON.parse(fs.readFileSync(path.join(own, "devices.json"), "utf8")) as { devices: { id: string; here?: boolean; test?: boolean }[] }).devices.find((d) => d.id === id);
    assert.equal(stored?.here, true);
    assert.equal(stored?.test, true, "marked as a test's");
    const rename = async (bridge: string, name: string): Promise<Answer & { s?: number }> => {
      const e = sealRequest(key, id, Date.now(), { m: "POST", tree: "", p: "device/rename", b: { name } });
      const got = await request("POST", `${bridge}/device/x`, JSON.stringify(e), { "Content-Type": "application/json" });
      if (got.status !== 200) return got;
      const inner = openResponse(key, id, e.n, got.json);
      assert.ok(inner, "the answer opens with K");
      return { ...got, s: inner.s, json: JSON.parse(responseBody(inner)!.toString("utf8")) };
    };
    const heard = await rename(url, "Lhotův test 2");
    assert.equal(heard.s, 200, heard.text);
    await stop(url, hook);

    // ——— bridges that are no such test: the test's app unheard ———
    const regular: [string, Record<string, string>][] = [
      ["a bridge without the test's variables", {}],
      ["a bridge with the variables over the person's settings", persons[0]![1]],
    ];
    for (const [what, env] of regular) {
      url = await start(env);
      const refused = await rename(url, "Lhotův program");
      assert.equal(refused.status, 401, `${what}: ${refused.text}`);
      assert.equal(refused.json.code, "device.unpaired", what);
      // the person still sees it and may take it off
      const listed = (await request("GET", `${url}/device/here`)).json.devices as { id: string }[];
      assert.deepEqual(listed.map((d) => d.id), [id], what);
      await stop(url, env);
    }

    // the test's own bridge hears it again; the person unpairs it
    url = await start(hook);
    const again = await rename(url, "Lhotův test 3");
    assert.equal(again.s, 200, again.text);
    const removed = await request("DELETE", `${url}/device/here/${id}`, undefined, APP);
    assert.equal(removed.status, 200, removed.text);
    const unknown = await request("DELETE", `${url}/device/here/${id}`, undefined, APP);
    assert.equal(unknown.status, 404, unknown.text);
    assert.equal(unknown.json.code, "device.unknown");
    assert.match(unknown.json.text, /není/u, "in the research's language");
    const noOrigin = await request("DELETE", `${url}/device/here/${id}`);
    assert.equal(noOrigin.status, 403, noOrigin.text);
    assert.equal(noOrigin.json.code, "app.only");
    assert.match(noOrigin.json.text, /jen aplikace Strom/u);
    const link = await request("POST", `${url}/conflict/X0001`, JSON.stringify({ take: "user" }), APP);
    assert.equal(link.status, 403, link.text);
    assert.equal(link.json.code, "decide.link");
    assert.match(link.json.text, /^X0001 se rozhoduje v terminálu/u);
    assert.match(link.json.error, /strom-research:\/\/conflict/u, "the agent's words stay");
    await stop(url, hook);
  } finally {
    await w.run(["live", "stop"]).catch(() => undefined);
    w.cleanup();
  }
});
