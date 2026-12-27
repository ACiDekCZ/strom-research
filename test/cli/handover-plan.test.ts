// What taking in a result would do, as the Strom app reads it through the bridge (spec 201 V3, U5): GET
// handover/files/<sha256>/plan, the rest of its new ones, a scan out of the file. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { test } from "node:test";
import { appPlan, planMore, planPage } from "../../src/commands/acceptapp.ts";
import { app, done, ORIGIN, putAside, type Said } from "./handover-app.helpers.ts";
import { brings, handedApp, here, resultZip } from "./handover-result.helpers.ts";
import { handedWorld, offered } from "./task-accept.helpers.ts";
import { source } from "./task-cut.helpers.ts";

const sorts = (p: Said) => Object.fromEntries(["new", "changes", "same", "conflicts", "leads", "notes"].map((k) => [k, p[k].length]));

test("the plan says what comes, whose it is and what it rests on; its keys stay, nothing is written", async () => {
  const a = await handedApp();
  try {
    const file = await putAside(a, resultZip(a.w));
    const head = a.head();
    const { status, json: p } = await a.get(`handover/files/${file}/plan`);
    assert.equal(status, 200, JSON.stringify(p));
    assert.deepEqual(p.result, { id: "8b10f226-7a1d-47e6-879a-2ccc798549d8", n: 1, done: true, from: { name: "Karel Ukázkový", kind: "person" }, at: "2026-12-26T18:08:27.375Z" });
    assert.deepEqual(p.tasks, [{ id: "T0001", what: "Křest Vojtěcha Lhotáka", state: "handed" }]);
    assert.deepEqual([p.again, p.before, p.leftOut], [null, null, 0]);
    assert.deepEqual(p.counts, sorts(p));
    assert.deepEqual(p.new.map((x: Said) => [x.kind, x.title ?? x.person.name, x.field, x.value, x.scan]), [
      ["person", "Prokop Lhoták (*1853)", undefined, undefined, undefined],
      ["search", "Křest", undefined, undefined, undefined],
      ["source", "Křest Matěje", undefined, undefined, "M900001"],
      ["source", "Vyprávění", undefined, undefined, undefined],
      ["fact", "Matěj Lhoták", "baptism.date", "1820", "M900001"],
    ]);
    const rests = { source: { title: "Lhota N 1850–1870" }, scan: "M900001" };
    assert.deepEqual(p.new.at(-1).source, rests.source);
    const matej = { id: "P0002", name: "Matěj Lhoták" };
    const dorota = { id: "P0003", name: "Dorota Lhotáková" };
    const key = (x: Said) => (assert.match(x.key, /^[0-9a-f]{12}$/), x.key);
    assert.deepEqual(p.changes, [
      { n: 1, key: key(p.changes[0]), sort: "change", person: matej, field: "birth.date", now: "1820", proposed: "12. 3. 1821", ...rests, status: { now: "možné", proposed: "doložené" } },
      { n: 3, key: key(p.changes[1]), sort: "back", person: dorota, field: "birth", now: "1825", reason: "jiná Dorota" },
      { n: 5, key: key(p.changes[2]), sort: "task", person: matej, field: "task", proposed: "Dohledat svatbu Prokopa" },
    ]);
    assert.deepEqual(p.conflicts, [{ n: 2, key: key(p.conflicts[0]), why: "person", person: dorota, field: "death.date", now: "1890", proposed: "1891" }]);
    assert.deepEqual(p.same, [{ n: 4, key: key(p.same[0]), tree: { id: "P0021", name: "Prokop Lhoták", born: "1853", died: "1910" }, result: { name: "Prokop Lhoták", born: "1853" }, brings: { facts: 1, sources: 1 } }]);
    assert.deepEqual(p.leads.map((x: Said) => [x.title, x.why]), [["Matěj Lhoták (1820–1880), povolání 1845, mlynář", "noScan"]]);
    assert.deepEqual(p.notes.map((x: Said) => [x.text, x.from]), [["nalezeno", "Karel Ukázkový"]]);
    const all = ["new", "changes", "same", "conflicts", "leads", "notes"].flatMap((k) => p[k].map((x: Said) => x.key));
    assert.equal(new Set(all).size, all.length);
    // the same again, nothing changed: neither the research nor what an item is known by
    assert.deepEqual((await a.get(`handover/files/${file}/plan`)).json, p);
    assert.equal(a.head(), head);
    // nothing of the computer or of the one who sent it
    const text = JSON.stringify(p);
    for (const no of [a.root, a.w.home, "token", "http"]) assert.ok(!text.includes(no), no);
  } finally {
    await done(a);
  }
});

/** An image as the bridge gives it. */
const raw = (url: string): Promise<{ status: number; type: string; sniff: string; as: string; body: Buffer }> =>
  new Promise((resolve, reject) => {
    http.get(url, { agent: false, headers: { Origin: ORIGIN } }, (res) => {
      const parts: Buffer[] = [];
      res.on("data", (c: Buffer) => parts.push(c)).on("end", () => {
        const h = res.headers;
        resolve({ status: res.statusCode!, type: String(h["content-type"]), sniff: String(h["x-content-type-options"]), as: String(h["content-disposition"] ?? ""), body: Buffer.concat(parts) });
      });
    }).on("error", reject);
  });

test("a scan is read out of the file as the image it is; what is none is only saved, what is not of the file is refused", async () => {
  const a = await handedApp();
  try {
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), crypto.randomBytes(90_000)]);
    const sha = crypto.createHash("sha256").update(jpeg).digest("hex");
    const file = await putAside(a, resultZip(a.w, (p) => {
      const m = p.manifest.media[0]!;
      p.files.delete(String(m.file));
      Object.assign(m, { bytes: jpeg.length, sha256: sha, file: `media/${sha}.jpg` });
      Object.assign(p.of("M900001"), { sha, size: jpeg.length, file: `media/${sha.slice(0, 2)}/${sha.slice(2, 4)}/${sha}.jpg` });
      p.files.set(`media/${sha}.jpg`, jpeg);
    }));
    const got = await raw(`${a.url}/handover/files/${file}/scan/M900001`);
    assert.deepEqual([got.status, got.type, got.sniff, got.as], [200, "image/jpeg", "nosniff", ""]);
    assert.ok(got.body.equals(jpeg));
    assert.equal((await a.get(`handover/files/${file}/scan/M0001`)).json.code, "handover.no-scan");
    for (const no of ["P0001", "..%2Fstrom.json", "M1"]) assert.equal((await a.get(`handover/files/${file}/scan/${no}`)).json.code, "handover.body", no);
    assert.equal((await a.get(`handover/files/${file}/scan/M900001/x`)).status, 404);
    // words under the name of an image are no page of the bridge's
    const words = await putAside(a, resultZip(a.w));
    const no = await raw(`${a.url}/handover/files/${words}/scan/M900001`);
    assert.deepEqual([no.status, no.type, no.sniff, no.as], [200, "application/octet-stream", "nosniff", 'attachment; filename="M900001.jpg"']);
  } finally {
    await done(a);
  }
});

test("the new ones come by two hundred; of another plan than the app has none, but the plan as it is now", async () => {
  const a = await handedApp();
  try {
    const file = await putAside(a, resultZip(a.w, (p) => {
      for (let i = 0; i < 450; i++) brings(p, `S9001${String(i).padStart(2, "0").slice(-3).padStart(3, "0")}`.slice(0, 8), source(`Křest ${i}`, { recordset: "B0001" }));
    }));
    const { json: p } = await a.get(`handover/files/${file}/plan`);
    assert.deepEqual([p.new.length, p.newMore, p.counts.new], [200, p.counts.new - 200, 3 + 450], JSON.stringify(p).slice(0, 400));
    const at = (from: number, base = p.base) => a.get(`handover/files/${file}/plan/new?base=${base}&from=${from}`);
    const [two, three] = [(await at(200)).json, (await at(400)).json];
    assert.deepEqual([two.new.length, two.next, three.new.length, three.next], [200, 400, 53, null]);
    assert.equal(new Set([...p.new, ...two.new, ...three.new].map((x: Said) => x.key)).size, 453);
    const moved = await at(200, "00000000");
    assert.deepEqual([moved.status, moved.json.code, moved.json.params.plan.base, moved.json.params.plan.new.length], [409, "result.moved", p.base, 200]);
    for (const no of [`plan/new?base=${p.base}`, "plan/new?from=1", `plan/new?base=${p.base}&from=-1`]) assert.equal((await a.get(`handover/files/${file}/${no}`)).json.code, "handover.body", no);
  } finally {
    await done(a);
  }
});

test("a file that is not here, was written over, is a task or of another hand-over is refused by the app's codes", async () => {
  const a = await handedApp();
  try {
    assert.deepEqual([(await a.get(`handover/files/${"0".repeat(64)}/plan`)).json.code, (await a.get("handover/files/abc/plan")).json.code], ["handover.file-gone", "handover.body"]);
    const file = await putAside(a, resultZip(a.w));
    // an agent of this computer reaches the folder: what is not what the app sent is nobody's
    fs.writeFileSync(path.join(a.w.home, "shared", "handover-in", `${file}.zip`), resultZip(a.w, () => undefined, "person", "jiny.zip"));
    assert.equal((await a.get(`handover/files/${file}/plan`)).json.code, "handover.file-gone");
    const task = await putAside(a, fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "task-pack", "format-1", "person.zip")));
    const none = await a.get(`handover/files/${task}/plan`);
    assert.ok(none.status >= 400 && none.status < 500 && none.json.code, JSON.stringify(none));
    const others = await putAside(a, resultZip(a.w, (p) => void (p.manifest.handover.token = "x".repeat(43)), "person", "cizi.zip"));
    const no = await a.get(`handover/files/${others}/plan`);
    assert.deepEqual([no.status, no.json.code], [409, "handover.not-ours"]);
    // a refusal says nobody's name
    for (const name of ["Prokop", "Dorota", "Matěj"]) assert.ok(!JSON.stringify([none.json, no.json]).includes(name), name);
  } finally {
    await done(a);
  }
});

test("a long text is cut to whole characters and says so; too long an answer cuts the texts, never the items", async () => {
  const family = "👨‍👩‍👧‍👦";
  const x = await offered({ there: (r) => void (r.T0001!.result = `Řádek 1\nřádek 2\u0007 ${"ř".repeat(10)}`) });
  try {
    const plan = x.plan();
    plan.work.notes = [{ text: `${"語".repeat(3998)}${family}e\u0301` }];
    const none = { files: [], notes: [] };
    const p = appPlan(x.tree, plan, x.h.handover, none);
    const long = p.notes.find((y) => y.cut) as Said;
    assert.ok(long, JSON.stringify(p).slice(0, 600));
    const text = String(long.text);
    assert.ok([...text].length <= 4000 && text.endsWith("語…"), text.slice(-20));
    assert.equal((p.notes[0] as Said).text, `Řádek 1\nřádek 2  ${"ř".repeat(10)}`);
    // two thousand notes of three thousand letters: over 4 MB as they are
    const many = { ...plan, work: { ...plan.work, notes: Array.from({ length: 2000 }, (_, i) => ({ text: `${i} ${"ž".repeat(3000)}` })) } };
    const cut = appPlan(x.tree, many, x.h.handover, none);
    assert.equal(cut.notes.length, p.notes.length - 1 + 2000);
    assert.ok(Buffer.byteLength(JSON.stringify(planPage(cut))) <= 4 * 1024 * 1024);
    assert.throws(() => planMore(cut, "ffffffff", 0), { code: "result.moved" });
  } finally {
    await x.w.cleanup();
  }
});

test("a research whose task was taken back, or of a computer of one's own, is said so; the person's own has no lead", async () => {
  const made = await handedWorld("own", { back: { at: "2026-12-26T10:00:00Z", by: "user" } }, here);
  const a = await app({ made });
  try {
    const { json: p } = await a.get(`handover/files/${await putAside(a, resultZip(a.w, undefined, "own"))}/plan`);
    assert.deepEqual([p.result?.from, p.tasks?.[0].state, p.leads], [{ name: "notebook", kind: "computer" }, "open", []], JSON.stringify(p).slice(0, 300));
  } finally {
    await done(a);
  }
});
