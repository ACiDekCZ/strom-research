// The names of lineages the person gave by hand in the Strom app (spec 207; core/lineages.ts, quality/lineage-names.json):
// the gate of the Strom file (APP_READS_LINE_NAMES), the names taken by strom sync (1 _STROM_LINE_NAME on a person,
// 1 _STROM_LINE_NAMES Y in the header) and given back as they were, through the app's own reader and writer too; kept
// across a merge, gone with a person taken back, taken back with the sync; never in a task handed over nor telling of
// somebody living; the bridge's feature.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { Tree } from "../../src/core/tree.ts";
import { Settings } from "../../src/core/config.ts";
import { cleanLineName, lineNames } from "../../src/core/lineages.ts";
import { history } from "../../src/core/live.ts";
import { APP_READS_LINE_NAMES, APP_READS_LINE_NAMES_BETA, appReadsLineNames } from "../../src/core/stromapp.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { parseGedcomText } from "../../src/gedcom/parse.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { app, newAsk, openedFrom, putAside, recipient, type App } from "./handover-app.helpers.ts";
import { get } from "./sync.helpers.ts";

const opts = { skip: !hasGit };
const bridged = { skip: !hasGit || process.platform === "win32" };
const APP = "3.42.0-beta.11";
const BETA = { STROM_APP_URL: "https://beta.stromapp.info/run/", STROM_APP_VERSION: APP };
const file = (w: World) => path.join(w.cwd, "quality", "lineage-names.json");
const open = (w: World) => Tree.open(w.cwd, w.env);
const now = (w: World) => Object.fromEntries(lineNames(open(w)));

/** Names that break where a line is cut badly: emoji of several characters, combining marks, CJK, "@", a decomposed accent. */
const HARD = [
  "Lhotákovi z Lhoty",
  "👨‍👩‍👧‍👦".repeat(14),
  `${"ẹ̈́".repeat(30)} z Lhoty`,
  "林家族の人々".repeat(9),
  "@Lhotákovi@ @@ z Lhoty@",
  "Лготаковы 🇨🇿🏴󠁧󠁢󠁳󠁣󠁴󠁿 из Лготы",
];

async function given(w: World, name = "given.ged"): Promise<string> {
  const out = path.join(w.dir, name);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out]);
  return fs.readFileSync(out, "utf8");
}

async function family(w: World): Promise<string> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P1
  await w.ok(["person", "add", "Radoslav /Lhoták/", "--sex", "M"]); // P2
  await w.ok(["person", "add", "Иван /Лготак/", "--sex", "M"]); // P3
  await w.ok(["family", "add", "--partner", "P1", "--child", "P2"]);
  return given(w);
}

/** The research's Strom file as the Strom app gives it back, with the names of `names` (the header's mark with `said`). */
function asApp(text: string, names: Record<string, string>, said = true, version = APP): string {
  let t = text.replace(/^1 SOUR STROM_RESEARCH\r?\n2 VERS .*\r?\n2 NAME .*\r?\n/m, `1 SOUR STROM\n2 VERS ${version}\n2 NAME Strom\n`);
  t = t.replace(/^1 _STROM_LINE_NAMES? .*\r?\n(?:2 CONC .*\r?\n)*/gm, "");
  if (said) t = t.replace(/^(1 _STROM_TREE .*\r?\n)/m, "$11 _STROM_LINE_NAMES Y\n");
  for (const [id, name] of Object.entries(names)) {
    const at = new RegExp(`^(1 REFN ${id}\\r?\\n)`, "m");
    assert.match(t, at, id);
    t = t.replace(at, (m) => `1 _STROM_LINE_NAME ${name.replace(/@/g, "@@")}\n${m}`);
  }
  return t;
}

async function synced(w: World, text: string, name: string): Promise<any> {
  const f = path.join(w.dir, name);
  fs.writeFileSync(f, text);
  return (await w.ok(["sync", f, "--apply", "--json"])).json;
}
const changes = (r: any) => (r.changes ?? []).map((c: any) => [c.kind, c.person, c.text]);

test("the gate: the app from 3.42.0, its beta from 3.42.0-beta.11, an unknown version never", () => {
  const prod = new Settings({ STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  assert.deepEqual([APP_READS_LINE_NAMES, APP_READS_LINE_NAMES_BETA], ["3.42.0", APP]);
  for (const v of [undefined, "3.41.0", "3.41.9", APP]) assert.equal(appReadsLineNames(prod, v), false, String(v));
  for (const v of ["3.42.0", "3.43.1"]) assert.equal(appReadsLineNames(prod, v), true, v);
  for (const v of [undefined, "3.41.0", "3.42.0-beta.10"]) assert.equal(appReadsLineNames(beta, v), false, String(v));
  for (const v of [APP, "3.42.0", "3.43.0-beta.1"]) assert.equal(appReadsLineNames(beta, v), true, v);
});

test("the Strom file: the header's mark always, each name on its person after SEX and _STROM_LINE; cut into lines and joined it is the same; never in the standard file", opts, async () => {
  const w = new World();
  await family(w);
  const tree = open(w);
  const none = exportGedcom(tree, { for: "strom", lineNames: new Map() }).text;
  assert.match(none, /^1 _STROM_LINE_NAMES Y$/m);
  assert.doesNotMatch(none, /_STROM_LINE_NAME /);
  const t = exportGedcom(tree, { for: "strom", lines: new Map([["P0001", "FOUNDER" as const]]), lineNames: new Map([["P0001", "Lhotákovi z Lhoty"]]) }).text;
  assert.match(t, /1 SEX M\r?\n1 _STROM_LINE FOUNDER\r?\n1 _STROM_LINE_NAME Lhotákovi z Lhoty\r?\n1 REFN P0001/);
  // every length before the cut, so that it falls inside each of the characters
  for (const hard of HARD)
    for (let pad = 0; pad < 24; pad++) {
      const name = cleanLineName(`${"x".repeat(pad)}${hard}`);
      const text = exportGedcom(tree, { for: "strom", lineNames: new Map([["P0002", name]]) }).text;
      const back = parseGedcomText(text).records.filter((r) => r.tag === "INDI").flatMap((r) => r.children.filter((c) => c.tag === "_STROM_LINE_NAME").map((c) => c.value));
      assert.deepEqual(back, [name]);
      assert.deepEqual(validateGedcom(text).filter((f) => f.level === "error" || /_STROM_LINE/u.test(f.message)), []);
    }
  assert.doesNotMatch(exportGedcom(tree, { lineNames: new Map([["P0001", "x"]]) }).text, /_STROM_LINE/);
  assert.doesNotMatch(exportGedcom(tree, { for: "strom" }).text, /_STROM_LINE/);
  w.cleanup();
});

test("sync: a name given, changed and taken off in the app; a file without the mark changes nothing; a tree with no name no change; undone as before", opts, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  const text = await family(w);
  assert.match(text, /^1 _STROM_LINE_NAMES Y$/m, "said with no name too");
  assert.deepEqual(changes(await synced(w, asApp(text, {}), "none.ged")), []);
  assert.equal(fs.existsSync(file(w)), false, "nothing written for a tree without a name");
  const person = JSON.stringify(open(w).get("P0002"));
  let r = await synced(w, asApp(text, { P0002: "Lhotákovi  z\u0301 Lhoty", P0003: "Лготаковы" }), "first.ged");
  assert.deepEqual(changes(r), [["lineage.name", "P0002", "Lhotákovi ź Lhoty"], ["lineage.name", "P0003", "Лготаковы"]]);
  assert.deepEqual(readJsonFile(file(w)), { lineNames: { P0002: "Lhotákovi ź Lhoty", P0003: "Лготаковы" } });
  assert.match((await w.ok(["check"])).out, /^ok/, "sealed, logged");
  // given back, and the round trip is nothing
  const again = await given(w);
  assert.match(again, /1 SEX M\r?\n(?:1 _STROM_SEX_ORIGIN .*\r?\n)?1 _STROM_LINE_NAME Lhotákovi ź Lhoty\r?\n1 REFN P0002/);
  const names = { P0002: "Lhotákovi ź Lhoty", P0003: "Лготаковы" };
  assert.deepEqual(changes(await synced(w, asApp(again, names), "same.ged")), []);
  // an older app: no mark, its file says nothing of them
  assert.deepEqual(changes(await synced(w, asApp(again, {}, false, "3.41.0"), "older.ged")), []);
  assert.deepEqual(now(w), names);
  // one changed, one taken off; the plan says both
  const f = path.join(w.dir, "changed.ged");
  fs.writeFileSync(f, asApp(again, { P0002: "Staří (Lhotákovi) \"od lípy\"" }));
  const plan = (await w.ok(["sync", f])).out;
  assert.match(plan, /Název rodu u Radoslav Lhoták \[P0002\]: Staří \(Lhotákovi\) "od lípy" → zapíše se/);
  assert.match(plan, /Název rodu u Иван Лготак \[P0003\] zrušen \(dosud: Лготаковы\) → zapíše se/);
  r = await synced(w, fs.readFileSync(f, "utf8"), "changed.ged");
  assert.deepEqual(now(w), { P0002: "Staří (Lhotákovi) \"od lípy\"" });
  await w.ok(["sync", "undo", r.input]);
  assert.deepEqual(now(w), names);
  assert.match((await w.ok(["check"])).out, /^ok/);
  const said = history(w.cwd, open(w)).map((h) => h.text.join("\n")).join("\n");
  assert.match(said, /Název rodu u Radoslav Lhoták \[P0002\]: Staří \(Lhotákovi\) "od lípy"/);
  assert.match(said, /Název rodu u Иван Лготак \[P0003\] zrušen/);
  assert.match(said, /Název rodu vrácen, jak byl: Radoslav Lhoták/);
  assert.equal(JSON.stringify(open(w).get("P0002")), person, "no value nor proof of the person: their record as it was");
  w.cleanup();
});

test("two devices: what another gave since the app loaded the tree stays; an undo leaves a newer name alone", opts, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  const text = await family(w);
  const r = await synced(w, asApp(text, { P0001: "Lhotákovi" }), "one.ged");
  // the second device loaded before that: its own name is news, the other one no taking off
  await synced(w, asApp(text, { P0003: "Лготаковы" }), "two.ged");
  assert.deepEqual(now(w), { P0001: "Lhotákovi", P0003: "Лготаковы" });
  await synced(w, asApp(await given(w), { P0001: "Lhotákovi z mlýna", P0003: "Лготаковы" }), "three.ged");
  await w.ok(["sync", "undo", r.input]);
  assert.deepEqual(now(w), { P0001: "Lhotákovi z mlýna", P0003: "Лготаковы" });
  w.cleanup();
});

test("a name damaged on the way: mended from the one the research has, else not read and said — never a renaming", opts, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  await synced(w, asApp(await family(w), { P0001: "Rod 🌳 Lhotákovi" }), "first.ged");
  const text = await given(w);
  assert.deepEqual(changes(await synced(w, asApp(text, { P0001: "Rod \uFFFD\uFFFD Lhotákovi" }), "mended.ged")).filter((c: any) => c[0] === "lineage.name"), []);
  const r = await synced(w, asApp(text, { P0001: "Jiní \uFFFD\uFFFD lidé", P0002: "Nov\uFFFD" }), "damaged.ged");
  const said = r.changes.filter((c: any) => c.kind === "lineage.name");
  assert.deepEqual(said.map((c: any) => [c.person, c.action, c.code]), [["P0001", "report", "lineage.damaged"], ["P0002", "report", "lineage.damaged"]]);
  assert.deepEqual(now(w), { P0001: "Rod 🌳 Lhotákovi" });
  assert.match((await w.ok(["sync", path.join(w.dir, "damaged.ged")])).out, /nepřečten, poškozené znaky/);
  w.cleanup();
});

test("a merge: the name goes to the one merged into, their own stands; a person taken back has none; the next sync is no change", opts, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  await family(w);
  for (const n of ["Petr", "Pavel", "Josef"]) await w.ok(["person", "add", `${n} /Lhoták/`, "--sex", "M"]); // P4–P6
  await synced(w, asApp(await given(w), { P0002: "Od lípy", P0003: "Лготаковы", P0004: "Ze mlýna", P0005: "Od rybníka" }), "named.ged");
  await w.ok(["person", "merge", "P0006", "P0005", "--reason", "the same man"]); // P5 → P6 with no name
  await w.ok(["person", "merge", "P0002", "P0004", "--reason", "the same man"]); // P4 → P2 with its own
  await w.ok(["person", "retract", "P0003", "--reason", "misread"]);
  assert.deepEqual(now(w), { P0002: "Od lípy", P0006: "Od rybníka" });
  const text = await given(w);
  assert.equal((text.match(/_STROM_LINE_NAME /g) ?? []).length, 2);
  assert.deepEqual(changes(await synced(w, asApp(text, { P0002: "Od lípy", P0006: "Od rybníka" }), "same.ged")), []);
  // taken off the one merged into: the merged person's does not come back
  await synced(w, asApp(text, { P0006: "Od rybníka" }), "off.ged");
  assert.deepEqual(now(w), { P0006: "Od rybníka" });
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("through the app itself: its reader and its writer keep each name, nothing else of the person changes; taken off there, it is off here", { skip: opts.skip || !appSrc() }, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  await family(w);
  for (let i = 4; i <= HARD.length; i++) await w.ok(["person", "add", `Petr${i} /Lhoták/`, "--sex", "M"]);
  const parser: any = await appModule("ged-parser.ts");
  const exporter: any = await appModule("ged-exporter.ts");
  const read = (text: string): any => parser.convertToStrom(parser.parseGedcom(text)).data;
  const head = async () => (await w.ok(["status", "--json"])) && /^1 _STROM_HEAD (.+)$/mu.exec(await given(w))![1]!.trim();
  const out = async (d: any): Promise<string> => {
    const text = await given(w);
    const research = { id: /^1 _STROM_TREE (.+)$/mu.exec(text)![1]!.trim(), head: await head(), appTree: "treeA" };
    return asVersion(exporter.exportToGedcom(d, "Lhotákovi", { research, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content);
  };
  const asVersion = (t: string) => t.replace(/^(1 SOUR STROM\r?\n2 VERS ).*$/mu, `$1${APP}`);
  const data = read(await given(w));
  assert.deepEqual(changes(await synced(w, await out(data), "none.ged")), [], "no name: no change");
  const keyOf = (d: any, id: string) => (Object.values(d.persons) as any[]).find((p) => p.refn === id).id;
  const want = Object.fromEntries(HARD.map((n, i) => [`P000${i + 1}`, cleanLineName(n)]));
  data.lineageOverrides = { ...data.lineageOverrides, names: Object.fromEntries(Object.entries(want).map(([id, n]) => [keyOf(data, id), n])) };
  const r = await synced(w, await out(data), "names.ged");
  assert.deepEqual(changes(r), Object.entries(want).map(([id, n]) => ["lineage.name", id, n]));
  assert.deepEqual(now(w), want);
  // back in the app: the same names on the same people
  const back = read(await given(w));
  assert.deepEqual(back.lineageOverrides.names, Object.fromEntries(Object.entries(want).map(([id, n]) => [keyOf(back, id), n])));
  assert.deepEqual(changes(await synced(w, await out(back), "same.ged")), []);
  delete back.lineageOverrides.names[keyOf(back, "P0002")];
  assert.deepEqual(changes(await synced(w, await out(back), "off.ged")), [["lineage.name", "P0002", ""]]);
  assert.equal(now(w).P0002, undefined);
  w.cleanup();
});

test("a protected file: no name on somebody living, nor one telling a surname or a byname only the living bear; the rest stays", opts, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1800"]); // P1
  await w.ok(["person", "add", "Karel /Zkouškovský/", "--sex", "M", "--born", "1990"]); // P2, living
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M", "--born", "1830"]); // P3
  await w.ok(["person", "add", "Petr /Lhoták/", "--sex", "M", "--born", "1860"]); // P4
  await synced(w, asApp(await given(w), { P0001: "Lhotákovi z Lhoty", P0002: "Od lípy", P0003: "Zkouškovští a Lhotákovi", P0004: "Potomci Karla Zkouškovského" }), "named.ged");
  assert.equal(Object.keys(now(w)).length, 4);
  for (const living of ["initials", "hidden", "omit"]) {
    const out = path.join(w.dir, `${living}.ged`);
    await w.ok(["export", "gedcom", "--living", living, "--for", "strom", "--images-for", "none", "--out", out]);
    const t = fs.readFileSync(out, "utf8");
    assert.deepEqual(t.match(/_STROM_LINE_NAME .*/g)?.map((x) => x.trim()), ["_STROM_LINE_NAME Lhotákovi z Lhoty"], living);
    assert.doesNotMatch(t, /Zkouškovsk|Zkouškovšt/u, living);
  }
  w.cleanup();
});

/** Every file of a package, packed ones opened too, as one text. */
const allOf = (f: string): string => readZip(f).map((e) => `${e.name}\n${readEntry(f, e).toString("utf8")}`).join("\n");

test("a task handed over and its result carry no name of a lineage; the result taken in and undone leaves the names here as they are", { ...bridged, timeout: 240_000 }, async () => {
  const [a, there] = await Promise.all([app({ env: { STROM_TEST_HANDOVER_QUICK: "60000" } }), recipient()]);
  const nameHere = async (x: App, name: string) => {
    const { setLineName } = await import("../../src/core/lineages.ts");
    const tree = Tree.open(x.root, x.w.env);
    setLineName(tree, "P0002", name, "sync");
    tree.commit?.("names");
  };
  const names = (x: App) => Object.fromEntries(lineNames(Tree.open(x.root, x.w.env)));
  try {
    await nameHere(a, "Jménorodu Doma");
    const handed = await a.job((await a.sealed("hand", await a.hand({ fromName: "Kateřina Lhotáková" }))).json.job);
    assert.equal(handed.state, "done", JSON.stringify(handed));
    const pack = path.join(a.desk, a.files()[0]!);
    assert.doesNotMatch(allOf(pack), /Jménorodu|lineage-names|_STROM_LINE_NAME/u);
    const b = await openedFrom(there, fs.readFileSync(pack));
    assert.deepEqual(names(b), {});
    await nameHere(b, "Jménorodu Jinde");
    const job = await b.job((await b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0001", done: false, left: "Chybí matrika." }] })).json.job);
    assert.equal(job.state, "done", JSON.stringify(job));
    assert.doesNotMatch(allOf(path.join(b.desk, job.file.name)), /Jménorodu|lineage-names|_STROM_LINE_NAME/u);
    const put = await putAside(a, fs.readFileSync(path.join(b.desk, job.file.name)));
    const plan = (await a.get(`handover/files/${put}/plan`)).json;
    const r = await a.sealed("accept", { ask: newAsk(), file: put, base: plan.base, take: plan.changes.map((c: any) => c.key) });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(names(a), { P0002: "Jménorodu Doma" });
    assert.equal((await a.sealed("undo", { ask: newAsk(), result: job.result })).status, 200);
    assert.deepEqual(names(a), { P0002: "Jménorodu Doma" });
  } finally {
    a.w.cleanup();
    there.w.cleanup();
  }
});

test("the bridge: /status lists lineage.names; /tree.ged gives the names to an app that keeps them, the mark with none too", bridged, async () => {
  const w = new World();
  Object.assign(w.env, BETA);
  const text = await family(w);
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    assert.match((await get(`${info.url}/tree.ged?app=${APP}`)).body, /^1 _STROM_LINE_NAMES Y$/m);
    await synced(w, asApp(text, { P0002: "Lhotákovi z Lhoty" }), "named.ged");
    const status = JSON.parse((await get(`${info.url}/status`)).body);
    assert.ok(status.features.includes("lineage.names"), JSON.stringify(status.features));
    assert.match((await get(`${info.url}/tree.ged?app=${APP}`)).body, /1 _STROM_LINE_NAME Lhotákovi z Lhoty\r?\n1 REFN P0002/);
    assert.doesNotMatch((await get(`${info.url}/tree.ged?app=3.42.0-beta.10`)).body, /_STROM_LINE_NAME/);
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});
