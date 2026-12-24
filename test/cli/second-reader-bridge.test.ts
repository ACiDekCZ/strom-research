// The second reader of the scans in the bridge and the menu (spec 193): /status work.secondReader (feature
// settings.secondReader); POST /settings/second-reader — turned on by the Strom app on this computer alone, off from a
// phone too, an unchanged value writes nothing; GET /readers and the event read (feature readings.who) — who read an
// image, a report of an older strom an unknown reader, an archive never by whom; strom readings by who read. The agents
// are stand-ins, their PATH the world's own from the first command.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { readersWorld } from "../reader-stand-ins.ts";

const skip = !hasGit || process.platform === "win32";
const APP = "https://beta.stromapp.info";
const browser = { Origin: APP, "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site" };
const phone = { ...browser, "X-Strom-Device": "dv_0123456789abcdef" };
const HUMAN = { tty: true, answers: ["a"] };

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown, headers: Record<string, string> = browser): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { ...headers, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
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
    req.end(data);
  });
}

function listen(url: string): { events: { event: string; data: any }[]; close: () => void } {
  const events: { event: string; data: any }[] = [];
  let rest = "";
  const req = http.get(`${url}/events`, { headers: browser }, (res) => {
    res.setEncoding("utf8");
    res.on("data", (d) => {
      const blocks = (rest + d).split("\n\n");
      rest = blocks.pop() ?? "";
      for (const b of blocks) {
        const event = /^event: (.+)$/mu.exec(b)?.[1];
        const data = /^data: (.+)$/mu.exec(b)?.[1];
        if (event && data) events.push({ event, data: JSON.parse(data) });
      }
    });
  });
  req.on("error", () => undefined);
  return { events, close: () => req.destroy() };
}

async function until(what: () => boolean | Promise<boolean>, ms = 20_000): Promise<void> {
  const end = Date.now() + ms;
  while (!(await what())) {
    if (Date.now() > end) throw new Error("waited in vain");
    await new Promise((r) => setTimeout(r, 50));
  }
}

test("POST /settings/second-reader: turned on by the app on this computer alone, off from a phone too; the same value writes nothing; for one research or all; refused by field; an archive has none", { skip, timeout: 180_000 }, async () => {
  const { w, config } = await readersWorld();
  w.env.STROM_LIVE_POLL_MS = "100";
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = async () => (await request(`${url}/status`)).body;
    const s = await status();
    assert.ok(s.features.includes("settings.secondReader") && s.features.includes("readings.who"));
    assert.deepEqual([s.work.secondReader.mode, s.work.secondReader.verify, s.work.secondReader.from, s.work.secondReader.reader], ["off", "mode", "computer", undefined]);
    assert.equal(s.work.secondReader.first.agent, "claude");
    // who may read: said once, here or as the readers of a document
    const agents = s.work.secondReader.agents ?? s.accepts.read.choices.agents;
    const codex = agents.find((a: any) => a.id === "codex");
    assert.equal(codex.ready, true, JSON.stringify(agents));
    assert.equal(!!s.work.secondReader.agents, !s.accepts.read?.choices);

    const post = (body: unknown, headers: Record<string, string> = browser) => request(`${url}/settings/second-reader`, "POST", body, headers);
    const on = { mode: "always", agent: "codex", for: "all" };
    // a phone, what is no browser's fetch (an agent, a script): never turned on, nothing written
    for (const [headers, reason] of [[phone, "device"], [{ Origin: APP }, "browser"], [{ ...phone, "Sec-Fetch-Mode": "navigate" }, "device"]] as const)
      for (const body of [on, { mode: "smart", agent: "codex", for: "tree" }, { agent: "codex", for: "all" }, { verify: "always", for: "all" }]) {
        const r = await post(body, headers);
        assert.deepEqual([r.status, r.body.code, r.body.reason], [403, "settings.second.raise", reason], JSON.stringify(r.body));
        assert.equal(r.body.command, "strom agents second");
      }
    for (const bad of [{}, { for: "all" }, { mode: "always", agent: "codex" }, { mode: "on", for: "all" }, { ...on, more: 1 }, { ...on, for: "x" }, { ...on, agent: 1 }, { ...on, agent: "Čtenář" }, { ...on, model: "--yolo" }, { ...on, model: "gpt 6" }, { ...on, effort: "Vysoká" }, { verify: "smart", for: "all" }]) {
      const r = await post(bad);
      assert.deepEqual([r.status, r.body.code], [400, "settings.second.body"], JSON.stringify([bad, r.body]));
    }
    const nobody = await post({ mode: "smart", for: "all" });
    assert.deepEqual([nobody.status, nobody.body.code], [400, "settings.second.reader"], JSON.stringify(nobody.body));
    for (const [bad, field] of [[{ ...on, agent: "lhota" }, "agent"], [{ ...on, agent: "constructor" }, "agent"], [{ ...on, model: "gpt-lhota" }, "model"], [{ ...on, effort: "turbo" }, "effort"]] as const) {
      const r = await post(bad);
      assert.deepEqual([r.status, r.body.code, r.body.field], [400, "settings.second.with", field], JSON.stringify(r.body));
    }
    const grok = await post({ ...on, agent: "grok" });
    assert.deepEqual([grok.status, grok.body.code, grok.body.why], [409, "settings.second.ready", "missing"], JSON.stringify(grok.body));
    assert.equal(config().secondReader, undefined, "nothing written");

    // the app on this computer: kept in strom's settings, nothing of the research written
    const done = await post(on);
    assert.equal(done.status, 200, JSON.stringify(done.body));
    assert.deepEqual([done.body.secondReader.mode, done.body.secondReader.from, done.body.secondReader.reader], ["always", "computer", codex.default ? { agent: "codex", ...codex.default } : undefined]);
    assert.equal(done.body.parent, done.body.head);
    assert.equal(done.body.head, s.head);
    assert.equal(config().secondReader.mode, "always");
    await until(async () => (await status()).work.secondReader.mode === "always");
    assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8"), /the second reader of the scans set in the Strom app: always/u);
    // as it is already: nothing written
    const file = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
    const before = fs.readFileSync(file, "utf8");
    const same = await post(on);
    assert.deepEqual([same.status, same.body.parent], [200, same.body.head]);
    assert.equal(fs.readFileSync(file, "utf8"), before);

    // this research alone, then off from the phone: what holds here, the computer's value left as it is
    const own = await post({ mode: "smart", verify: "always", for: "tree" });
    assert.deepEqual([own.body.secondReader.mode, own.body.secondReader.verify, own.body.secondReader.from], ["smart", "always", "tree"], JSON.stringify(own.body));
    assert.equal(config().secondReader.mode, "always");
    const dev = await post({ mode: "off", for: "all" }, phone);
    assert.deepEqual([dev.status, dev.body.reason], [403, "device"], "a phone: off alone");
    const off = await post({ mode: "off" }, phone);
    assert.deepEqual([off.status, off.body.secondReader?.mode, off.body.secondReader?.from], [200, "off", "tree"], JSON.stringify(off.body));
    assert.equal(config().secondReader.mode, "always", "the other researches: as they were");
    // all of them: this research's own off taken away would read more — a phone never, the app here may
    const all = await post({ mode: "always", for: "all" });
    assert.deepEqual([all.body.secondReader.mode, all.body.secondReader.from], ["always", "computer"], JSON.stringify(all.body));
    const offAll = await post({ mode: "off" }, phone);
    assert.deepEqual([offAll.body.secondReader.mode, offAll.body.secondReader.from], ["off", "computer"], JSON.stringify(offAll.body));
    assert.equal(config().secondReader.mode, "off");
    // a page that is no Strom app: nothing (and the bridge takes a new secret)
    assert.equal((await post(on, { "Sec-Fetch-Mode": "cors", Origin: "https://example.org" })).status, 404);
    assert.equal(config().secondReader.mode, "off");
    await w.ok(["live", "stop"]);

    await w.ok(["mode", "archive"], { tty: true });
    const arch = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const a = (await request(`${arch.url}/status`)).body;
    assert.deepEqual([a.features.includes("settings.secondReader"), a.features.includes("readings.who"), a.work], [false, true, undefined]);
    const r = await request(`${arch.url}/settings/second-reader`, "POST", on);
    assert.deepEqual([r.status, r.body.code], [409, "settings.second.archive"], JSON.stringify(r.body));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("GET /readers and the event read: who read each image of a source, a report without its reader unknown, why the second did not; an archive only that it was read; strom readings by who read", { skip, timeout: 180_000 }, async () => {
  const { w, read } = await readersWorld();
  w.env.STROM_LIVE_POLL_MS = "100";
  try {
    await w.ok(["source", "add", "Křty Lhota 1850", "--recordset", "B1", "--image", "1", "--media", "M1", "--transcript", "Vojtěch Lhoták"]);
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const readers = (q: string, headers = browser) => request(`${url}/readers${q}`, "GET", undefined, headers);
    const none = await readers("?source=S0001");
    assert.deepEqual([none.status, none.body.source, none.body.images], [200, "S0001", [{ media: "M0001", label: none.body.images[0].label, readings: [] }]]);
    assert.match(none.body.images[0].label, /\p{L}+ 1$/u);
    for (const q of ["", "?source=S0001&media=M0001", "?source=M0001", "?media=../x", "?source=S0001&more=1", "?source=S0001&source=S0002", "?app=3.42.0", "?source=S0001&app=3.42.0&more=1"]) {
      const r = await readers(q);
      assert.deepEqual([r.status, r.body.code], [400, "readers.query"], q);
    }
    for (const q of ["?source=S0009", "?media=M0999"]) assert.deepEqual([(await readers(q)).status, (await readers(q)).body.code], [404, "readers.none"], q);

    // the first reading, a blind one by the second reader, then one its limit stopped: the first reader's instead
    const heard = listen(url);
    await until(() => heard.events.length > 0);
    const told = (n: number) =>
      until(() => heard.events.filter((e) => e.event === "read").length >= n).catch((e) => assert.fail(`${e} ${JSON.stringify(heard.events.filter((x) => x.event !== "hello"))}`));
    assert.equal((await read()).code, 0);
    await told(1);
    assert.deepEqual(heard.events.find((e) => e.event === "read")!.data, { media: ["M0001", "M0002"], sources: ["S0001"] });
    // …read by it alone, and once
    const only = async (...o: string[]) => (await w.ok(["readings", "B0001", ...o, "--json"])).json.images.map((i: any) => i.media);
    assert.deepEqual(await only("--only-agent", "claude"), ["M0001", "M0002"]);
    assert.deepEqual(await only("--once", "--only-agent", "any"), ["M0001", "M0002"]);
    assert.deepEqual(await only("--only-agent", "codex"), []);
    await w.ok(["agents", "second", "always", "--with", "codex", "--model", "gpt-lhota", "--effort", "high"], HUMAN);
    assert.equal((await read("--blind")).code, 0);
    await told(2);
    heard.close();
    const both = (await readers("?source=S0001")).body.images[0];
    assert.deepEqual(both.readings.map((r: any) => [r.kind, r.agent, r.model, r.effort]), [["first", "claude", both.readings[0].model, both.readings[0].effort], ["blind", "codex", "gpt-lhota", "high"]], JSON.stringify(both));
    assert.equal(both.second, undefined);
    assert.ok(both.readings.every((r: any) => Number.isFinite(Date.parse(r.at)) && typeof r.name === "string" && r.id));
    w.env.FAKE_CODEX = "You've hit your usage limit. Try again in 3 hours.";
    assert.equal((await read("--blind")).code, 0);
    const skipped = (await readers("?media=M0002", phone)).body;
    assert.equal(skipped.source, undefined);
    assert.deepEqual(skipped.images[0].second, { state: "skipped", why: "limit" }, JSON.stringify(skipped));
    assert.equal(skipped.images[0].readings.at(-1).agent, "claude");
    await until(async () => (await request(`${url}/status`)).body.work.secondReader.held?.why === "limit");

    // a report of an older strom: no Agent line — an unknown reader, never guessed
    const old = path.join(w.cwd, "notes", "readings", "2020-01-15-B0001-1.md");
    fs.writeFileSync(old, "# Reading B0001-1 · batch 1 of 1\nQuestion: Křty Lhotáků\n\n## Image 1 · M0001\nresult: nothing\nentries: žádný zápis Lhoták\n");
    const first = (await readers("?media=M0001")).body.images[0].readings[0];
    assert.deepEqual([first.id, first.kind, "agent" in first, "name" in first, "model" in first], ["2020-01-15-B0001-1", "first", false, false, false], JSON.stringify(first));

    // strom readings: who read, and only what somebody read
    assert.deepEqual(await only("--only-agent", "claude"), []);
    assert.deepEqual(await only("--once"), []);
    assert.match((await w.ok(["readings", "B0001", "--image", "1"])).out, /codex/u);
    assert.equal((await w.run(["readings", "B0001", "--only-agent", "lhota"])).code, 2);
    await w.ok(["live", "stop"]);

    // an archive: read and when, never by whom
    await w.ok(["mode", "archive"], { tty: true });
    const arch = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const a = (await request(`${arch.url}/readers?source=S0001`)).body.images[0];
    assert.ok(a.readings.length >= 4);
    for (const r of a.readings) assert.deepEqual(Object.keys(r).sort(), ["at", "id", "kind"]);
    assert.equal(a.second, undefined);
    assert.doesNotMatch((await w.ok(["readings", "B0001", "--image", "1"])).out + (await w.ok(["readings", "B0001", "--json"])).out, /codex|claude|gpt|opus/iu);
    assert.notEqual((await w.run(["readings", "B0001", "--only-agent", "codex"])).code, 0);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("the menu: the second reader is the last step of the setup, chosen by its number; 0 changes nothing; an archive has no such step", { skip, timeout: 120_000 }, async () => {
  const { w, config } = await readersWorld();
  try {
    const open = await w.ok([], { tty: true, answers: ["8", "1", "0", "0", "0"] });
    const row = /\[(\d+)\] {2}Druhý čtenář snímků +vypnuto\n\s*\[0\]/u.exec(open.out);
    assert.ok(row, `the last of the steps\n${open.out}`);
    const n = row[1]!;
    await w.ok([], { tty: true, answers: ["8", "1", n, "0", "0", "0"] });
    assert.equal(config().secondReader, undefined);
    const set = await w.ok([], { tty: true, answers: ["8", "1", n, "3", "2", "1", "a", "0", "0", "0"] });
    assert.equal(config().secondReader?.mode, "always", set.out);
    assert.equal(config().secondReader.agent, "codex");
    await w.ok([], { tty: true, answers: ["8", "1", n, "1", "0", "0", "0"] });
    assert.equal(config().secondReader.mode, "off");
    await w.ok(["mode", "archive"], { tty: true });
    assert.doesNotMatch((await w.ok([], { tty: true, answers: ["8", "1", "0", "0", "0"] })).out, /čtenář/iu);
  } finally {
    w.cleanup();
  }
});
