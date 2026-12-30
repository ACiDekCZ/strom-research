// More questions in one reading, the setting (spec 212 P2, K2.4–K2.6): read.together is off until the person turns it on
// — an agent never does, a paired phone only turns it off —; the menu and the consent say what it brings and costs and
// where the documentation is, and that it was not tried with another reader; /status readTogether and POST
// /settings/read-together (feature settings.readTogether). The agents are stand-ins.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { hasGit, readJsonFile } from "../helpers.ts";
import { readersWorld } from "../reader-stand-ins.ts";

const skip = !hasGit || process.platform === "win32";
const APP = "https://beta.stromapp.info";
const browser = { Origin: APP, "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site" };
const phone = { ...browser, "X-Strom-Device": "dv_0123456789abcdef" };
const AGENT = { env: { CLAUDECODE: "1" } };

type Answer = { status: number; body: any };
function once(url: string, method: string, body: unknown, headers: Record<string, string>): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { ...headers, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: text.startsWith("{") ? JSON.parse(text) : text }));
    });
    req.on("error", reject);
    req.end(data);
  });
}
/** The bridge's answer; the research busy with another write (503): asked again. */
async function request(url: string, method = "GET", body?: unknown, headers: Record<string, string> = browser): Promise<Answer> {
  const end = Date.now() + 20_000;
  for (;;) {
    const r = await once(url, method, body, headers);
    if (r.status !== 503 || Date.now() > end) return r;
    await new Promise((x) => setTimeout(x, 100));
  }
}

test("read.together: off by default, turned on by the person alone, off by anyone; what it brings and costs said with the documentation", { skip, timeout: 120_000 }, async () => {
  const { w } = await readersWorld();
  try {
    const tree = () => readJsonFile(path.join(w.cwd, "strom.json"));
    const value = async () => ((await w.ok(["config", "get", "read.together", "--json"])).json as any).value;
    assert.equal(await value(), "off");
    // an agent, and a variable of the environment, never
    for (const where of [["--for-tree"], []]) {
      const r = await w.run(["config", "set", "read.together", "on", ...where], AGENT);
      assert.equal(r.code, 4, r.out + r.err);
    }
    assert.equal(await value(), "off");
    assert.doesNotMatch(JSON.stringify(tree()), /together/u);
    // the app's environment does not stand for a phone's yes
    assert.equal((await w.run(["config", "set", "read.together", "on", "--for-tree"], { env: { STROM_FOR_APP: "1", STROM_VIA_DEVICE: "dv_1" } })).code, 4);
    await w.ok(["config", "set", "read.together", "on", "--for-tree"], { tty: true });
    assert.equal(await value(), "on");
    const said = await w.ok(["history"]);
    assert.match(said.out, /More questions in one reading|Víc otázek jedním čtením/u);
    await w.ok(["config", "set", "read.together", "off", "--for-tree"], AGENT);
    assert.equal(await value(), "off");
    // every research on this computer: this one's own off stays
    await w.ok(["config", "set", "read.together", "on"], { tty: true });
    assert.equal(await value(), "off");
    await w.ok(["config", "unset", "read.together", "--for-tree"], { tty: true });
    assert.equal(await value(), "on");
  } finally {
    w.cleanup();
  }
});

test("the menu: more questions in one reading beside the second reader — about it, untried with this reader, its documentation, then the yes", { skip, timeout: 120_000 }, async () => {
  const { w } = await readersWorld();
  try {
    // the last of the steps of the setup (test/cli/second-reader-bridge.test.ts): its number read from the list
    const n = /\[(\d+)\] {2}Druhý čtenář snímků +vypnuto/u.exec((await w.ok([], { tty: true, answers: ["8", "1", "0", "0", "0"] })).out)?.[1];
    assert.ok(n);
    const no = await w.ok([], { tty: true, answers: ["8", "1", n, "4", "", "0", "0", "0"] });
    assert.match(no.out, /Víc otázek jedním čtením: vypnuto/u);
    assert.match(no.out, /asi o šestinu dražší; celková úspora je malá nebo žádná\. Vyzkoušeno s agentem Claude, model Opus 5\.6, hloubka uvažování medium\.\s+U čtenáře tohoto výzkumu nevyzkoušeno\.\s+https:\/\/stromapp\.info\/cs\/doc\/R8\/#R8\.3\.8/u, no.out);
    assert.equal(((await w.ok(["config", "get", "read.together", "--json"])).json as any).value, "off");
    await w.ok([], { tty: true, answers: ["8", "1", n, "4", "a", "a", "0", "0", "0"] });
    assert.equal(((await w.ok(["config", "get", "read.together", "--json"])).json as any).value, "on");
  } finally {
    w.cleanup();
  }
});

test("the bridge: /status readTogether, turned on by the app on this computer alone, off from a phone too; the same value writes nothing; tried only with the reader it was tried with; an archive has none", { skip, timeout: 180_000 }, async () => {
  const { w } = await readersWorld();
  w.env.STROM_LIVE_POLL_MS = "100";
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = async () => (await request(`${url}/status`)).body;
    const until = async (what: (s: any) => boolean) => {
      const end = Date.now() + 20_000;
      while (!what(await status())) {
        assert.ok(Date.now() < end, "waited in vain");
        await new Promise((r) => setTimeout(r, 100));
      }
    };
    const s = await status();
    assert.ok(s.features.includes("settings.readTogether"));
    assert.deepEqual(s.readTogether, { on: false, max: 4, tried: false });
    const post = (body: unknown, headers: Record<string, string> = browser) => request(`${url}/settings/read-together`, "POST", body, headers);
    for (const bad of [{}, { on: "on" }, { on: true, more: 1 }, { auto: true }]) {
      const r = await post(bad);
      assert.deepEqual([r.status, r.body.code], [400, "settings.together.body"], JSON.stringify(r.body));
    }
    for (const [headers, reason] of [[phone, "device"], [{ Origin: APP }, "browser"]] as const) {
      const r = await post({ on: true }, headers);
      assert.deepEqual([r.status, r.body.code, r.body.reason], [403, "settings.together.raise", reason], JSON.stringify(r.body));
      assert.match(r.body.text, /only on the computer with the research/u);
    }
    const none = await post({ on: false });
    assert.deepEqual([none.status, none.body.head === none.body.parent], [200, true], JSON.stringify(none.body));
    const on = await post({ on: true });
    assert.equal(on.status, 200, JSON.stringify(on.body));
    assert.deepEqual(on.body.readTogether, { on: true, max: 4, tried: false });
    assert.notEqual(on.body.head, on.body.parent);
    await until((x) => x.readTogether.on === true);
    const off = await post({ on: false }, phone);
    assert.deepEqual([off.status, off.body.readTogether?.on], [200, false], JSON.stringify(off.body));

    // the reader it was tried with: the model an alias runs on here, and the effort set
    await w.ok(["config", "set", "model.vision", "claude-opus-5-6"], { tty: true });
    await w.ok(["config", "set", "model.effort", "medium"], { tty: true });
    await until((x) => x.readTogether.tried === true);
    await w.ok(["config", "set", "model.effort", "high"], { tty: true });
    await until((x) => x.readTogether.tried === false);
    const models = path.join(w.cwd, ".strom", "metrics", "models.json");
    fs.mkdirSync(path.dirname(models), { recursive: true });
    fs.writeFileSync(models, JSON.stringify({ aliases: { "claude opus": [{ key: "claude claude-opus-5-6", at: "2026-12-01T00:00:00.000Z" }] } }));
    await w.ok(["config", "set", "model.vision", "opus"], { tty: true });
    await w.ok(["config", "set", "model.effort", "medium"], { tty: true });
    await until((x) => x.readTogether.tried === true);
    await w.ok(["live", "stop"]);

    await w.ok(["mode", "archive"], { tty: true });
    const arch = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const a = (await request(`${arch.url}/status`)).body;
    assert.deepEqual([a.features.includes("settings.readTogether"), a.readTogether], [false, undefined]);
    const r = await request(`${arch.url}/settings/read-together`, "POST", { on: true });
    assert.deepEqual([r.status, r.body.code], [409, "settings.together.archive"], JSON.stringify(r.body));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("the setting has the name the Strom app and the documentation (R8.3.8) give it, in every place of a language", () => {
  const names = { cs: "Víc otázek jedním čtením", de: "Mehr Fragen in einem Durchgang", pl: "Więcej pytań w jednym odczycie" };
  for (const [lang, name] of Object.entries(names)) {
    const said = readJsonFile(path.join(import.meta.dirname, "..", "..", "assets", "lang", `${lang}.json`)) as Record<string, string>;
    assert.equal(said["log.setting.name.read.together"], name, lang);
    assert.equal(said["ui.settings.together"], `${name}: {state}`, lang);
    assert.ok(said["ui.together.raise"]!.startsWith(name), `${lang}: ${said["ui.together.raise"]}`);
  }
});
