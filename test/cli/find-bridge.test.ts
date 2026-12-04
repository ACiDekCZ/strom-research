// The research searched from the Strom app (spec 165 U3; the app's ZADANI_VYZKUM_fulltext-hledani.md): GET /find in the
// shape of strom find --json — the hits in the order of the groups, at most limit of each type with the whole count in
// groups, a house with its key as GET /houses gives it and its history said timeline, a task waiting for the person
// said so, nothing taken back, the files only when they have the text; 400 find.query | find.type; what was searched
// for never written. The links open&show= and open&grep=: only an ID, only one line of text, anything else the
// terminal alone. Made-up names only (Lhoták, Lhota); any script, any accent.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { masked } from "../../src/core/live.ts";
import { findAsk } from "../../src/core/find.ts";
import { linkText, parseLink } from "../../src/core/links.ts";

const skip = !hasGit || process.platform === "win32";
const opts = { skip, timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AGENT = { env: { CLAUDECODE: "1" } };

function get(url: string): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    http
      .get(url, { agent: false, headers: { Origin: APP } }, (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (text += d));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
      })
      .on("error", reject);
  });
}

test("bridge: GET /find — groups in order, limit of each type, a house's key and history, a waiting task, nothing taken back, files; 400; never in the log", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M"]);
    await w.ok(["event", "add", "P1", "OCCU", "--value", "mlynář v Lhotě"]);
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F"]); // P2
    await w.ok(["event", "add", "P2", "OCCU", "--value", "dcera mlynáře"]);
    await w.ok(["person", "add", "Petr /Lhoták/", "--sex", "M"]); // P3, taken back
    await w.ok(["event", "add", "P3", "OCCU", "--value", "mlynář"]);
    await w.ok(["person", "retract", "P3", "--reason", "zkouška"]);
    await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
    await w.ok(["house", "add", "L0001", "12", "--name", "U Mlýna"]); // A0001
    await w.ok(["house", "add", "event", "A0001", "--kind", "fire", "--date", "1832", "--text", "Mlýn vyhořel, mlynář ho postavil znovu.", "--certainty", "medium"], AGENT);
    await w.ok(["task", "add", "Mlýnská kniha Lhoty", "--level", "locate", "--where", "Lhota", "--why", "mlynář", "--done-when", "kniha", "--about", "P1"]); // T1
    await w.ok(["task", "wait", "T1", "--on", "Odpověď archivu o mlýnské knize"]);
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "mlyn.md"), "Mlynář Lhoták\nmlýn a mlynář\njinak nic\n");

    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const s = (await get(`${url}/status?app=3.36.0`)).body;
    assert.ok(s.features.includes("find"));

    const all = await get(`${url}/find?q=mlynar`);
    assert.equal(all.status, 200, JSON.stringify(all.body));
    assert.deepEqual(all.body.groups, [
      { type: "person", total: 2 },
      { type: "house", total: 1 },
      { type: "task", total: 1 },
    ]);
    assert.equal(all.body.total, 4);
    assert.deepEqual(all.body.files, { count: 1, lines: 2 });
    assert.ok(!all.body.hits.some((h: { id: string }) => h.id === "P0003"), "a person taken back is never found");
    const house = all.body.hits.find((h: { type: string }) => h.type === "house");
    const houses = (await get(`${url}/houses`)).body;
    const row = (houses.houses ?? houses.items ?? houses).find?.((x: { id?: string }) => x.id === "A0001");
    assert.ok(row, JSON.stringify(houses).slice(0, 300));
    assert.equal(house.house, row.key, "the house's key as GET /houses gives it");
    assert.equal(house.field, "timeline");
    assert.match(house.snippet, /Mlýn vyhořel/u);
    assert.doesNotMatch(house.snippet, /</u, "no HTML");
    const task = all.body.hits.find((h: { type: string }) => h.type === "task");
    assert.deepEqual([task.id, task.waiting], ["T0001", true]);
    assert.deepEqual(
      all.body.hits.map((h: { type: string }) => h.type),
      ["person", "person", "house", "task"],
      "in the order of the groups",
    );

    // the app's types, at most one of each: the whole count in groups
    const one = (await get(`${url}/find?q=${encodeURIComponent("mlýnář")}&type=person,task&limit=1`)).body;
    assert.deepEqual(one.groups, [
      { type: "person", total: 2 },
      { type: "task", total: 1 },
    ]);
    assert.deepEqual(one.hits.map((h: { id: string }) => h.id), ["P0001", "T0001"]);
    // a text in quotation marks, one argument; decomposed input; no file: no files key
    const phrase = (await get(`${url}/find?q=${encodeURIComponent('"mlyn vyhorel" lhota'.normalize("NFD"))}`)).body;
    assert.deepEqual(phrase.hits.map((h: { id: string }) => h.id), ["A0001"]);
    assert.equal(phrase.files, undefined);
    assert.deepEqual((await get(`${url}/find?q=nikde`)).body, { total: 0, hits: [], groups: [] });

    for (const [q, code] of [
      ["", "find.query"],
      ["q=", "find.query"],
      ["q=%20%20", "find.query"],
      [`q=${"a".repeat(201)}`, "find.query"],
      ["q=mlyn%0Avodni", "find.query"],
      ["q=mlyn&limit=0", "find.query"],
      ["q=mlyn&limit=51", "find.query"],
      ["q=mlyn&type=person,people", "find.type"],
    ] as const) {
      const r = await get(`${url}/find?${q}`);
      assert.deepEqual([r.status, r.body.code], [400, code], q);
    }
    assert.match((await get(`${url}/find?q=mlyn&type=people`)).body.params.types, /^person, family, house/u);
    assert.equal((await get(`${url}/find?q=${"ž".repeat(200)}`)).status, 200, "200 characters, not bytes");

    await w.ok(["live", "stop"]);
    const logs = fs.readdirSync(path.join(w.cwd, ".strom"), { recursive: true }).map(String).filter((f) => /live.*\.log$|\.log$/u.test(f));
    assert.ok(logs.includes("live.log"), logs.join(", "));
    for (const f of logs) assert.doesNotMatch(fs.readFileSync(path.join(w.cwd, ".strom", f), "utf8"), /mlyn|ml%C3%BD|vyhorel/iu, f);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("bridge: GET /find in an archive: no sessions, lessons or tasks", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M"]);
    await w.ok(["event", "add", "P1", "OCCU", "--value", "mlynář"]);
    await w.ok(["task", "add", "Mlýnská kniha", "--level", "locate", "--where", "Lhota", "--why", "mlynář", "--done-when", "kniha", "--about", "P1"]);
    await w.ok(["mode", "archive"], { tty: true });
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const r = (await get(`${url}/find?q=mlynar`)).body;
    assert.deepEqual(r.groups, [{ type: "person", total: 1 }]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("findAsk and masked: what the app asks read, what was searched never in the log", () => {
  const ask = (s: string) => findAsk(new URLSearchParams(s));
  assert.deepEqual(ask(`q=${encodeURIComponent("Ло́та".normalize("NFD"))}&type=house,input&limit=5`), { q: "Ло́та".normalize("NFC"), types: ["house", "input"], limit: 5 });
  assert.equal((ask("q=mlyn") as { limit: number }).limit, 20);
  assert.equal((ask("q=mlyn&type=") as { types: string[] }).types.length > 10, true, "no type: every one");
  assert.equal((ask("q=mlyn&limit=1e1") as { code: string }).code, "find.query");
  const token = "0123456789abcdef0123456789abcdef";
  assert.equal(masked(`/${token}/find?q=ml%C3%BDn&type=house&limit=20`), "/…/find?q=…&type=house&limit=20");
});

test("the link open: a record shown (show=), the research's files searched (grep=); anything else the terminal alone", () => {
  const id = "0b6c2a8e-1f4d-4c3a-9e7b-2d5f8a1c3e90";
  const open = (q: string) => parseLink(`strom-research://open?tree=${id}${q}`);
  assert.deepEqual(open(""), { action: "open", tree: id });
  assert.deepEqual(open("&show=a0003"), { action: "open", tree: id, show: "A0003" });
  assert.deepEqual(open("&show=T0815"), { action: "open", tree: id, show: "T0815" });
  const text = '"mlýn vyhořel" Лгота';
  const g = open(`&grep=${encodeURIComponent(text.normalize("NFD"))}`);
  assert.deepEqual(g, { action: "open", tree: id, grep: text.normalize("NFC") });
  assert.deepEqual(parseLink(linkText(g as Exclude<typeof g, { action: "menu" }>)), g, "written again: the same");
  for (const bad of ["&show=E1", "&show=P1;rm", "&show=../x", "&grep=a%0Ab", "&grep=%1B[31m", `&grep=${"x".repeat(201)}`, "&grep=%20"])
    assert.deepEqual(open(bad), { action: "open", tree: id }, bad);
  assert.deepEqual(open(`&grep=${"ž".repeat(200)}`), { action: "open", tree: id, grep: "ž".repeat(200) });
});

test("the link open&show= and open&grep= in the terminal: the record, the files, then the research's menu", { skip }, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "mlyn.md"), "-v mlýn vyhořel\n");
    const tree = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
    const shown = await w.run(["link", "open", `strom-research://open?tree=${tree}&show=P0001`], { tty: true, answers: ["0"] });
    assert.match(shown.out, /Josef Lhoták/u);
    const grep = await w.run(["link", "open", `strom-research://open?tree=${tree}&grep=${encodeURIComponent('"-v mlýn"')}`], { tty: true, answers: ["0"] });
    assert.match(grep.out, /notes\/mlyn\.md:1/u, "the text as one argument, never an option");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
