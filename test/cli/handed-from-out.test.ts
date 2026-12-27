// Whom a value came from (spec 201 V3, 2.14): `_STROM_FROM` in the bridge's /tree.ged for an app that shows it — what a
// result brought or changed, while it says so and stands. The name is of a living helper: no file that goes out says it,
// and what the app sends back makes no change of it. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import type { Person } from "../../src/core/model.ts";
import { planSync, readGedcom } from "../../src/core/sync.ts";
import { APP_SHOWS_HANDOVER } from "../../src/core/stromapp.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { children, parseGedcomText, val } from "../../src/gedcom/parse.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { done, newAsk, putAside, type App, type Said } from "./handover-app.helpers.ts";
import { handedApp, resultZip } from "./handover-result.helpers.ts";

const opts = { timeout: 180_000 };
const R = "8b10f226-7a1d-47e6-879a-2ccc798549d8";
const FROM = "Karel Ukázkový";
const tree = (a: App) => Tree.open(a.root, a.w.env);

const ged = (a: App, version: string | undefined = APP_SHOWS_HANDOVER): Promise<string> =>
  new Promise((resolve, reject) =>
    http.get(`${a.url}/tree.ged${version ? `?app=${version}` : ""}`, { headers: { Origin: "https://beta.stromapp.info" } }, (r) => {
      let t = "";
      r.setEncoding("utf8");
      r.on("data", (c) => (t += c));
      r.on("end", () => resolve(t));
    }).on("error", reject));

/** The rich result taken in, all of it. */
async function taken(a: App): Promise<void> {
  const file = await putAside(a, resultZip(a.w));
  const plan = (await a.get(`handover/files/${file}/plan`)).json;
  const { status, json } = await a.sealed("accept", { ask: newAsk(), file, base: plan.base, take: plan.changes.map((x: Said) => x.key) });
  assert.equal(status, 200, JSON.stringify(json));
}

/** What carries the mark: the record, the tag it stands under, its three values. */
function marks(text: string): string[] {
  const out: string[] = [];
  for (const r of parseGedcomText(text).records) {
    for (const x of [r, ...r.children]) for (const m of children(x, "_STROM_FROM")) out.push([r.xref?.replaceAll("@", ""), x === r ? "" : x.tag, m.value, val(m, "_RESULT"), val(m, "_TASK")].join("|"));
  }
  return out;
}

const without = (text: string): string => text.replace(/^\d _STROM_FROM [^\n]*\n(?:\d (?:_RESULT|_TASK|CONC) [^\n]*\n)*/gmu, "");

const ALL = [
  "P0001|_STROM_SEARCHED", "P0002|BAPM", "P0002|BIRT", "P0002|OCCU", "P0022|BIRT", "P0022|NAME", "S0005|", "S0006|",
].map((x) => `${x}|${FROM}|1|T0001`);

test("the app is told whom a fact, a name, a source and a search came from: what a result brought or changed, while it says so and stands", opts, async () => {
  const a = await handedApp();
  try {
    assert.deepEqual(marks(await ged(a)), []);
    await taken(a);
    const text = await ged(a);
    assert.deepEqual(marks(text).sort(), ALL);
    assert.deepEqual(validateGedcom(text).filter((f) => /_STROM_FROM|_RESULT|_TASK/u.test(f.message)), []);
    // an app before it, or one that does not say its version: nothing
    for (const version of ["3.41.0", ""]) assert.doesNotMatch(await ged(a, version), /_STROM_FROM/u, version);

    // back from the app as it went, with the marks or without: the same, no change
    const plan = (t: string) => { const p = planSync(tree(a), readGedcom(t), "user"); return JSON.stringify({ ...p, at: undefined }); };
    assert.equal(plan(text), plan(without(text)));
    assert.doesNotMatch(plan(text), /_STROM_FROM|Karel/u);

    assert.equal((await a.sealed("undo", { ask: newAsk(), result: R })).status, 200);
    assert.deepEqual(marks(await ged(a)), []);
    await taken(a);
    assert.equal(marks(await ged(a)).length, ALL.length);
    // another value given here since: not theirs any more
    const trade = tree(a).get<Person>("P0002")!.events.find((e) => e.kind === "OCCU")!.id;
    await a.w.ok(["event", "edit", trade, "--value", "kolář", "--reason", "the entry says so"]);
    // (undone and taken in again: new numbers of its new ones)
    const now = marks(await ged(a)).map((x) => x.replace(/^(?:P002|S000)\d/u, "NEW"));
    assert.deepEqual([now.length, now.filter((x) => x.includes("OCCU")), now.filter((x) => x.startsWith("NEW")).length], [ALL.length - 1, [], 4]);
  } finally {
    await done(a);
  }
});

test("a long name with an emoji and a letter of two marks is whole over its lines; the person's own computer is nobody else", opts, async () => {
  const long = `Žofie ${"Lhotáková 👩‍👩‍👧 é́ 山田 ".repeat(30)}`.trim();
  const from = { name: long, result: 2, task: "T0001" };
  const own = await handedApp("own");
  try {
    const file = await putAside(own, resultZip(own.w, undefined, "own"));
    assert.equal((await own.sealed("accept", { ask: newAsk(), file, own: true })).status, 200);
    assert.deepEqual(marks(await ged(own)), []);
    const text = exportGedcom(tree(own), { for: "strom", handed: { fact: () => from, name: () => from, record: () => from } }).text;
    const names = marks(text).map((x) => x.split("|"));
    assert.ok(names.length > 5 && names.every(([, , name, n, task]) => name === long.normalize("NFC") && n === "2" && task === "T0001"));
    assert.ok(text.split("\n").every((l) => Buffer.byteLength(l) <= 255 && !l.includes("\uFFFD")));
  } finally {
    await done(own);
  }
});

test("through the app itself: it reads whom a value came from, its file sent back says nothing of it and brings no change", { ...opts, skip: !appSrc() }, async () => {
  const a = await handedApp();
  try {
    await taken(a);
    const parser: any = await appModule("ged-parser.ts");
    const exporter: any = await appModule("ged-exporter.ts");
    const text = await ged(a);
    const read = (t: string) => parser.convertToStrom(parser.parseGedcom(t)).data;
    const data = read(text);
    assert.equal(JSON.stringify(data).split("Karel Ukázkový").length - 1, ALL.length, "each of them, a search too");
    const research = { id: /^1 _STROM_TREE (.+)$/mu.exec(text)![1]!.trim(), head: a.head(), appTree: "treeA" };
    const out = (d: unknown): string => exporter.exportToGedcom(d, "Lhotákovi", { research, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content;
    const back = out(data);
    assert.doesNotMatch(back, /_STROM_FROM|Karel Ukázkový/u);
    assert.deepEqual(planSync(tree(a), readGedcom(back), "user").changes, []);
    // without the marks (an older strom's file) the app would send the same
    const plain = (t: string) => t.replace(/^\d (?:DATE|TIME|_AT|_EXPORTED|CHAN) .*$/gmu, "");
    assert.equal(plain(out(read(without(text)))), plain(back));
  } finally {
    await done(a);
  }
});

/** The words of a file that went out: a ZIP's entries unpacked. */
function words(file: string): string {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x04034b50) return b.toString("utf8");
  let out = "";
  for (let i = b.indexOf("PK\u0001\u0002"); i >= 0; i = b.indexOf("PK\u0001\u0002", i + 4)) {
    const at = b.readUInt32LE(i + 42);
    const from = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28);
    const data = b.subarray(from, from + b.readUInt32LE(i + 20));
    out += (b.readUInt16LE(i + 10) === 8 ? inflateRawSync(data) : data).toString("utf8");
  }
  return out;
}

test("no file that goes out says whom a value came from: every GEDCOM, a task handed over", opts, async () => {
  const a = await handedApp();
  try {
    await taken(a);
    assert.equal(marks(await ged(a)).length, ALL.length);
    await a.w.ok(["config", "set", "strom.version", APP_SHOWS_HANDOVER!]);
    const out = path.join(a.w.home, "out");
    fs.mkdirSync(out);
    const files: string[] = [];
    for (const kind of ["strom", "standard"])
      for (const living of ["full", "initials", "surname", "hidden", "omit"]) {
        files.push(path.join(out, `${kind}-${living}.ged`));
        await a.w.ok(["export", "gedcom", "--for", kind, "--living", living, "--out", files.at(-1)!]);
      }
    for (const kind of ["strom", "standard"])
      for (const more of [[], ["--extended"]]) {
        files.push(path.join(out, `${kind}-person${more.length}.ged`));
        await a.w.ok(["export", "gedcom", "--for", kind, "--person", "P0002", ...more, "--out", files.at(-1)!]);
      }
    await a.w.ok(["export", "gedcom", "--for", "both"]);
    for (const f of fs.readdirSync(path.join(a.root, "output"))) if (f.endsWith(".ged")) files.push(path.join(a.root, "output", f));
    assert.ok(files.length >= 16, String(files.length));
    for (const f of files) assert.deepEqual([path.basename(f), words(f).split("\n").filter((l) => /_STROM_FROM|Karel Ukázkový/u.test(l))], [path.basename(f), []]);
    // the task the result proposed, handed over to somebody else in its turn
    await a.w.ok(["task", "hand", "T0009", "--to", "Žofie Lhotáková", "--out", path.join(out, "ukol.zip"), "--yes"], { tty: true });
    assert.doesNotMatch(words(path.join(out, "ukol.zip")), /_STROM_FROM|Karel Ukázkový/u);
    await a.w.ok(["export", "gedcom", "--for", "both"]);
    for (const f of files) assert.doesNotMatch(words(f), /Karel Ukázkový|Žofie Lhotáková/u, path.basename(f));
  } finally {
    await done(a);
  }
});
