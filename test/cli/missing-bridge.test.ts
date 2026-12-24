// Many people a file of the Strom app lacks at once (spec neuplny-soubor): the one question in What waits — the
// terminal's menu and the bridge (feature waiting.missing): its item, its list, keep, each, undo, the refusals, what
// POST /sync and /status sends say of it; an app before it gets the sentence with the terminal's command; an archive.
// The files are as the app itself writes them (asApp). Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { asApp, copyOf, given, head, on, open, PERSON, send, waits, withoutPerson } from "./sync-delete-matrix.helpers.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { appAsksMissing } from "../../src/core/stromapp.ts";
import { Settings } from "../../src/core/config.ts";
import type { Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 300_000 };
const bridge = { ...opts, skip: opts.skip || process.platform === "win32" };
const APP = "https://beta.stromapp.info";
const PEOPLE = 40;
const pid = (n: number) => `P${String(n).padStart(4, "0")}`;
const newApp = (t: string) => t.replace("2 VERS 3.41.0", "2 VERS 3.42.0");
const file = (w: World) => newApp(given(w));
const less = (t: string, n: number) => Array.from({ length: n }, (_, i) => pid(PEOPLE - i)).reduce((x, id) => withoutPerson(id)(x), t);
const alive = (w: World) => open(w).list<Person>("person").filter((p) => !p.retracted && !p.mergedInto).length;
const removals = (w: World) => waits(w).filter((x) => x.fact === "PERSON").length;

let made: World | undefined;
async function people(): Promise<World> {
  if (!made) {
    const w = (made = new World());
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"], PERSON);
    const more = Array.from({ length: PEOPLE - 1 }, (_, i) => `0 @N${i + 2}@ INDI\n1 NAME Řehoř ${i + 2} /Lhotský/\n1 SEX M\n1 BIRT\n2 DATE ${1700 + i}`);
    await send(w, given(w).replace(/\n(?=0 TRLR)/u, `\n${more.join("\n")}\n`));
    assert.equal(alive(w), PEOPLE);
    // whether the 39 came of a family tree is another question
    await w.ok(["sync", "as-import", String(waitingFor(open(w))[0]!.item.input), "--own"], PERSON);
    assert.equal(waitingFor(open(w)).length, 0);
  }
  return copyOf(made);
}
test.after(() => made?.cleanup());

function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any; headers: http.IncomingHttpHeaders }> {
  const data = body === undefined ? undefined : Buffer.from(typeof body === "string" ? body : JSON.stringify(body), "utf8");
  return new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text || "{}"), headers: res.headers }));
    });
    req.setTimeout(120_000, () => req.destroy(new Error(`no answer: ${method} ${url}`)));
    req.on("error", reject);
    req.end(data);
  });
}

test("the app that asks so: 3.42.0, its beta from 3.42.0-beta.2; not an older one, nor one of no version", () => {
  const w = new World();
  try {
    const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
    const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
    assert.deepEqual(["3.42.0", "3.43.1", "3.41.0", undefined].map((v) => appAsksMissing(prod, v)), [true, true, false, false]);
    assert.deepEqual(["3.42.0", "3.42.0-beta.2", "3.42.0-beta.1", "3.41.0", undefined].map((v) => appAsksMissing(beta, v)), [true, true, false, false, false]);
  } finally {
    w.cleanup();
  }
});

test("the menu: how many of how many, some of them; later, kept all, one by one", opts, async () => {
  const w = await people();
  try {
    await send(w, less(file(w), 15));
    const items = waitingFor(open(w)).map((x) => x.item);
    assert.deepEqual(items.map((x) => [x.kind, x.what, x.count, x.of]), [["missing", "V souboru chybí 15 osob z 40", 15, 40]]);
    const at = async (answers: string[]) => (await w.ok([], { tty: true, answers })).out;
    const said = (await w.ok(["sync", "missing"])).out;
    assert.match(said, /V souboru chybí 15 osob z 40/u);
    assert.match(said, /--keep/u);
    const later = await at(["3", "1", "0", "0", "0"]);
    assert.match(later, /Nechat všechny/u);
    assert.match(later, /Projít jednotlivě/u);
    assert.match(later, /a další: 5/u);
    assert.equal(waitingFor(open(w)).length, 1, "0 leaves it waiting");
    await at(["3", "1", "2", "0", "0"]);
    assert.equal(removals(w), 15);
    await w.ok(["sync", "missing", "--undo"], PERSON);
    await at(["3", "1", "1", "0", "0"]);
    assert.deepEqual([removals(w), waitingFor(open(w)).length, alive(w)], [0, 0, PEOPLE]);
  } finally {
    w.cleanup();
  }
});

test("the bridge: a send says one question, its item and list, keep, each, undo, 400, 404, 409, 503; an app before it", bridge, async () => {
  const w = await people();
  Object.assign(w.env, { STROM_LOCK_WAIT_MS: "1500" });
  try {
    const text = less(file(w), 15);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const status = async (app = "3.42.0") => (await request(`${url}/status?app=${app}`)).body;
    const item = async (app?: string) => (await status(app)).waiting.filter((x: any) => String(x.id).startsWith("W-N-"));
    assert.ok((await status()).features.includes("waiting.missing"));
    const s = await request(`${url}/sync`, "POST", asApp(text));
    assert.equal(s.status, 200, JSON.stringify(s.body));
    const id = s.body.missing.id;
    assert.match(id, /^W-N-I\d{1,9}$/u);
    assert.deepEqual([s.body.missing, s.body.conflicts, s.body.applied], [{ id, count: 15, of: PEOPLE }, [], 1]);
    assert.deepEqual((await status()).sends.at(0).missing ?? (await status()).sends.at(-1).missing, { id, count: 15, of: PEOPLE });
    const [it] = await item();
    const { at, order: _o, group, ...rest } = it;
    assert.equal(group.key, "app");
    assert.ok(Number.isFinite(Date.parse(at)));
    assert.deepEqual(rest, { id, what: "V souboru chybí 15 osob z 40", on: "", kind: "missing", section: "decide", phase: "todo", actions: ["answer"], input: id.slice(4), day: at.slice(0, 10), count: 15, of: PEOPLE, samples: rest.samples });
    assert.ok(rest.samples.length === 3 && rest.samples.every((x: any) => /^P\d+$/u.test(x.id) && x.name.includes("Řehoř") && Object.keys(x).length === 2));
    // an app before it: the sentence with the terminal's command, never fifteen questions
    const [older, ...none] = await item("3.41.0");
    assert.deepEqual([older.kind, older.section, older.what, none.length], ["other", "other", `V souboru chybí 15 osob z 40: strom sync missing ${id.slice(4)}`, 0]);

    const p = await request(`${url}/waiting/${id}/preview`);
    assert.deepEqual([p.status, p.body.input, p.body.count, p.body.of, p.body.items.length, p.body.more], [200, id.slice(4), 15, PEOPLE, 15, undefined]);
    assert.equal((await request(`${url}/waiting/W-N-I9999/preview`)).body.code, "waiting.none");
    for (const body of [{}, { do: "all" }, { do: "keep", items: [pid(3)] }]) {
      const r = await request(`${url}/waiting/${id}`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "waiting.body"], JSON.stringify(body));
    }
    const other = await request(`${url}/waiting/W-N-I9999`, "POST", { do: "keep" });
    assert.deepEqual([other.status, other.body.code], [404, "waiting.none"]);
    const lock = path.join(w.cwd, ".strom", "tree.lock");
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "a test" }));
    try {
      for (const busy of [await request(`${url}/waiting/${id}`, "POST", { do: "keep" }), await request(`${url}/waiting/${id}/preview`)]) assert.deepEqual([busy.status, busy.body.code, busy.headers["retry-after"] !== undefined], [503, "research.busy", true]);
    } finally {
      fs.rmSync(lock);
    }

    let was = head(w);
    const keep = await request(`${url}/waiting/${id}`, "POST", { do: "keep" });
    assert.deepEqual([keep.status, keep.body], [200, { ok: true, kept: 15, undo: `strom sync missing ${id.slice(4)} --undo`, head: head(w), parent: was }]);
    assert.deepEqual([await item(), (await status()).sends.some((x: any) => x.missing), alive(w)], [[], false, PEOPLE]);
    const late = await request(`${url}/waiting/${id}`, "POST", { do: "each" });
    assert.deepEqual([late.status, late.body.code], [404, "waiting.none"]);
    const back = await request(`${url}/waiting/${id}`, "POST", { do: "undo" });
    assert.deepEqual([back.status, back.body.ok, (await item())[0].count], [200, true, 15]);
    was = head(w);
    const each = await request(`${url}/waiting/${id}`, "POST", { do: "each" });
    assert.deepEqual([each.status, each.body.asked, each.body.parent, removals(w)], [200, 15, was, 15]);
    const asked = (await status()).sends.find((x: any) => x.input === id.slice(4));
    assert.deepEqual([asked.missing, asked.conflicts?.length], [undefined, 15], "each of them the send's own question now");
    await w.ok(["conflict", "resolve", waits(w)[0]!.id, "--take", "research", "--reasoning", "Zůstává."], PERSON);
    const decided = await request(`${url}/waiting/${id}`, "POST", { do: "undo" });
    assert.deepEqual([decided.status, decided.body.code, removals(w)], [409, "missing.decided", 14]);
    assert.ok(open(w).readOps().filter((o) => o.op === "input.missing").every((o) => o.by === "user"));
    await w.ok(["live", "stop"]);
  } finally {
    w.cleanup();
  }
});

test("the bridge: the same file again while it waits says the question still; a research as an archive has it too", bridge, async () => {
  const w = await people();
  try {
    await w.ok(["mode", "archive"], PERSON);
    const text = less(file(w), 15);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const a = await request(`${url}/sync`, "POST", asApp(text));
    assert.equal(a.body.missing?.count, 15, JSON.stringify(a.body));
    const b = await request(`${url}/sync`, "POST", asApp(on(text, a.body.intake)));
    assert.deepEqual([b.status, b.body.changes, b.body.missing], [200, 0, a.body.missing], JSON.stringify(b.body));
    const { waiting } = (await request(`${url}/status?app=3.42.0`)).body;
    assert.deepEqual(waiting.map((x: any) => [x.kind, x.count]), [["missing", 15]]);
    const keep = await request(`${url}/waiting/${a.body.missing.id}`, "POST", { do: "keep" });
    assert.deepEqual([keep.status, keep.body.kept, alive(w)], [200, 15, PEOPLE]);
    const c = await request(`${url}/sync`, "POST", asApp(on(text, b.body.intake)));
    assert.deepEqual([c.status, c.body.missing, alive(w)], [200, undefined, PEOPLE], JSON.stringify(c.body));
    await w.ok(["live", "stop"]);
  } finally {
    w.cleanup();
  }
});
