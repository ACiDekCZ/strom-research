// strom sync (spec 195 K5.1): a story of a person or a couple written, changed or taken off in the Strom app. Written
// where none was: the research has it (strom person show, strom story show) and gives it back in its export; written
// over where the research's is as the app was given it: the user's text, the one before kept (strom story restore);
// changed on both sides, or no state the file stands on: the user's to pick; taken off as given: kept apart with the
// reason, one the research changed since only said with the command. A tree sent back unedited is nothing at all (a
// long story, an emoji at the cut, decomposed letters, another script). sync undo puts each back.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import type { Family, Person } from "../../src/core/model.ts";
import { compareVersions } from "../../src/core/update.ts";

const opts = { skip: !hasGit };
const PERSON = { tty: true };

const open = (w: World) => Tree.open(w.cwd, w.env);
const gitHead = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** What the research gives the Strom app (with the state it is of), as the app sends it back. */
const appFile = (w: World) => exportGedcom(open(w), { for: "strom", head: gitHead(w) }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM");
const stories = (changes: any[]): any[] => changes.filter((c) => c.kind.startsWith("story."));

/** A story past the GEDCOM's line (cut at 248 bytes), an emoji at the cut, a Greek word, given in decomposed letters. */
const LONG = `Václav převzal statek ve Lhotě po otci.\n\n${"Hospodařil na dvanácti korcích polí a louce u potoka, ".repeat(4)}🌳 Ελλάδα — ${"ž".repeat(3)}`.normalize("NFD");

/** Lhotákovi: Václav (a story of the research), Ludmila (none), their marriage (none). */
async function setUp(): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON); // P0001
  await w.ok(["event", "add", "P0001", "BIRT", "--date", "1871", "--place", "Lhota"], PERSON); // E0001
  await w.ok(["story", "set", "P0001", "--title", "Statek ve Lhotě", "--text", LONG, "--fact", "E0001"], PERSON);
  await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F"], PERSON); // P0002
  await w.ok(["family", "add", "--partner", "P0001", "--partner", "P0002"], PERSON); // F0001
  return w;
}

function send(w: World, name: string, text: string): string {
  const file = path.join(w.dir, name);
  fs.writeFileSync(file, text);
  return file;
}

/** The file with the _STORY of the person of this REFN, or of the one couple (F0001; a FAM has no REFN), replaced by these lines (none: taken off). */
function withStory(ged: string, refn: string, story: string[] | null): string {
  const recs = ged.split(/\n(?=0 )/u);
  const i = recs.findIndex((r) => (refn === "F0001" ? / FAM$/u.test(r.split("\n")[0]!) : r.split("\n").includes(`1 REFN ${refn}`)));
  assert.ok(i >= 0, `no record ${refn}`);
  const lines = recs[i]!.split("\n");
  const at = lines.findIndex((l) => l === "1 _STORY");
  let end = at;
  if (at >= 0) for (end = at + 1; end < lines.length && !/^[01] /u.test(lines[end]!); end++);
  const put = story ?? [];
  if (at >= 0) lines.splice(at, end - at, ...put);
  else lines.push(...put);
  recs[i] = lines.join("\n");
  return recs.join("\n");
}

/** As the app writes a story the user wrote (no status: the user's own), CONT lines for the line breaks. */
const appStory = (text: string, title?: string) => ["1 _STORY", "2 TYPE vypraveni", ...(title ? [`2 TITL ${title}`] : []), ...text.split("\n").map((l, i) => (i === 0 ? `2 TEXT ${l}` : `3 CONT ${l}`))];

test("a tree sent back unedited is nothing at all: a long story with an emoji at the cut, decomposed letters, another script", opts, async () => {
  const w = await setUp();
  try {
    const ged = appFile(w);
    assert.ok(/^3 CONC /mu.test(ged), "the long story is cut into CONC lines");
    assert.doesNotMatch(ged, /\uFFFD/u);
    const r = await w.ok(["sync", send(w, "same.ged", ged), "--json"]);
    assert.deepEqual(r.json.changes, [], JSON.stringify(r.json.changes));
    // the research's story is in NFC, as every record
    assert.equal(open(w).get<Person>("P0001")!.story!.text, LONG.normalize("NFC"));
  } finally {
    w.cleanup();
  }
});

test("a story written in the app where none was (a person, a couple): in the research (person show, story show), the user's, in its export; undone: gone", opts, async () => {
  const w = await setUp();
  try {
    const text = "Ludmila vedla hospodářství 🐄 po smrti muže.\nΠολύ εργατική.";
    let ged = withStory(appFile(w), "P0002", appStory(text, "Hospodyně"));
    ged = withStory(ged, "F0001", appStory("Svatba ve Lhotě v zimě."));
    const file = send(w, "new.ged", ged);
    const plan = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(stories(plan.json.changes).map((c) => [c.kind, c.action, c.person ?? c.family]), [["story.new", "add", "P0002"], ["story.new", "add", "F0001"]], JSON.stringify(plan.json.changes));
    const said = await w.ok(["sync", file]);
    assert.match(said.out, /Ludmila Lhotáková \[P0002\]: příběh — „Hospodyně: Ludmila vedla hospodářství 🐄 po smrti muže\. \/ Πολύ εργατική\.“ → zapíše se jako příběh/u, said.out);
    const done = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const st = open(w).get<Person>("P0002")!.story!;
    assert.deepEqual([st.title, st.text, st.status, st.by], ["Hospodyně", text, "final", "user"]);
    assert.equal(open(w).get<Family>("F0001")!.story!.text, "Svatba ve Lhotě v zimě.");
    const shown = await w.ok(["person", "show", "P0002"]);
    assert.match(shown.out, /story \d{4}-\d\d-\d\d\n {2}Hospodyně: Ludmila vedla hospodářství 🐄/u, shown.out);
    assert.match((await w.ok(["story", "show", "P0002"])).out, /Πολύ εργατική/u);
    // given back in the export, the same file again: nothing more
    assert.ok(appFile(w).includes("2 TEXT Ludmila vedla hospodářství 🐄 po smrti muže."));
    const again = await w.ok(["sync", send(w, "again.ged", appFile(w)), "--json"]);
    assert.deepEqual(again.json.changes, [], JSON.stringify(again.json.changes));
    assert.equal((await w.ok(["check"])).code, 0);
    await w.ok(["sync", "undo", done.json.input], PERSON);
    assert.equal(open(w).get<Person>("P0002")!.story, undefined);
    assert.equal(open(w).get<Family>("F0001")!.story, undefined);
  } finally {
    w.cleanup();
  }
});

test("the research's story written over in the app: the user's text, the research's facts kept, the one before apart (story restore puts it back); undone", opts, async () => {
  const w = await setUp();
  try {
    const before = open(w).get<Person>("P0001")!.story!;
    const file = send(w, "over.ged", withStory(appFile(w), "P0001", appStory("Václav byl sedlák.\nMěl tři syny.", "Statek")));
    const plan = await w.ok(["sync", file, "--json"]);
    const [c] = stories(plan.json.changes);
    assert.deepEqual([c.kind, c.action, c.story.was.title], ["story.changed", "correct", "Statek ve Lhotě"], JSON.stringify(plan.json.changes));
    assert.match((await w.ok(["sync", file])).out, /příběh — „Statek ve Lhotě: Václav převzal statek ve Lhotě po otci\. \/ .*“ → „Statek: Václav byl sedlák\. \/ Měl tři syny\.“ → přepíše se, předchozí příběh zůstane schovaný \(strom story restore\)/u);
    const done = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const p = open(w).get<Person>("P0001")!;
    assert.deepEqual([p.story!.title, p.story!.text, p.story!.by, p.story!.facts], ["Statek", "Václav byl sedlák.\nMěl tři syny.", "user", before.facts]);
    assert.equal(p.retractedStories?.length, 1);
    assert.equal(p.retractedStories![0]!.text, before.text);
    assert.match(p.retractedStories![0]!.retracted.reason, /přepsáno v aplikaci Strom/u);
    assert.match((await w.ok(["person", "show", "P0001", "--history"])).out, /story taken off \d{4}-\d\d-\d\d \(user\): přepsáno v aplikaci Strom/u);
    assert.match((await w.ok(["story", "show", "P0001", "--history"])).out, /^1\. \d{4}-\d\d-\d\d · přepsáno v aplikaci Strom: .* · Statek ve Lhotě$/mu);
    // undone: the research's as it was, nothing apart
    await w.ok(["sync", "undo", done.json.input], PERSON);
    const back = open(w).get<Person>("P0001")!;
    assert.equal(back.story!.text, before.text);
    assert.ok(!back.retractedStories?.length);
    // written over again, put back by hand: the user's kept apart in its place
    await w.ok(["sync", file, "--apply"], PERSON);
    await w.ok(["story", "restore", "P0001", "--reason", "starý text byl lepší"], PERSON);
    const restored = open(w).get<Person>("P0001")!;
    assert.equal(restored.story!.text, before.text);
    assert.deepEqual(restored.retractedStories?.map((x) => x.text), ["Václav byl sedlák.\nMěl tři syny."]);
    // an agent never takes a story off nor puts one back
    for (const cmd of [["story", "restore", "P0001"], ["story", "retract", "P0001"]]) {
      const r = await w.run([...cmd, "--json"], { env: { CLAUDECODE: "1" } });
      assert.notEqual(r.code, 0, r.out);
    }
  } finally {
    w.cleanup();
  }
});

test("an agent's sync: its preview (--json and text) says the story is written as a draft the user approves, as it is written; a person's unchanged", opts, async () => {
  const w = await setUp();
  try {
    const AGENT = { env: { CLAUDECODE: "1" } };
    await w.ok(["story", "approve", "P0001"], PERSON);
    assert.equal(open(w).get<Person>("P0001")!.story!.status, "final");
    // the app's file with a story marked done: no approval comes in with it
    let ged = withStory(appFile(w), "P0002", [...appStory("Ludmila vedla hospodářství 🐄.\nΠολύ εργατική.".normalize("NFD"), "Hospodyně"), "2 STAT hotovo"]);
    ged = withStory(ged, "P0001", appStory("Václav byl sedlák."));
    const file = send(w, "agent.ged", ged);
    // a person's preview: as before
    const mine = stories((await w.ok(["sync", file, "--json"], PERSON)).json.changes);
    assert.deepEqual(mine.map((c) => [c.kind, c.story.status ?? null]), [["story.changed", null], ["story.new", "final"]], JSON.stringify(mine));
    const mineText = (await w.ok(["sync", file], PERSON)).out;
    assert.match(mineText, /„Hospodyně: Ludmila .*“ → zapíše se jako příběh$/mu, mineText);
    assert.match(mineText, /„Václav byl sedlák\.“ → přepíše se, předchozí příběh zůstane schovaný \(strom story restore\)$/mu, mineText);
    // an agent's preview: a draft, said so
    const plan = stories((await w.ok(["sync", file, "--json"], AGENT)).json.changes);
    assert.deepEqual(plan.map((c) => [c.kind, c.action, c.person, c.story.status]), [["story.changed", "correct", "P0001", "draft"], ["story.new", "add", "P0002", "draft"]], JSON.stringify(plan));
    const said = (await w.ok(["sync", file], AGENT)).out;
    assert.match(said, /„Hospodyně: Ludmila .*Πολύ εργατική\.“ → zapíše se jako koncept příběhu – schválí ho uživatel$/mu, said);
    assert.match(said, /„Václav byl sedlák\.“ → přepíše se jako koncept – schválí ho uživatel; předchozí příběh zůstane schovaný \(strom story restore\)$/mu, said);
    assert.doesNotMatch(said, /zapíše se jako příběh$/mu, said);
    // what is written: as the preview said
    await w.ok(["sync", file, "--apply", "--json"], AGENT);
    const t = open(w);
    for (const c of plan) assert.equal(t.get<Person>(c.person)!.story!.status, c.story.status, c.person);
    assert.equal(t.get<Person>("P0002")!.story!.text, "Ludmila vedla hospodářství 🐄.\nΠολύ εργατική.");
  } finally {
    w.cleanup();
  }
});

test("changed on both sides, or no state the file stands on: the user's to pick, nothing written unpicked; picked: written", opts, async () => {
  const w = await setUp();
  try {
    const sent = withStory(appFile(w), "P0001", appStory("Václav byl sedlák."));
    await w.ok(["story", "set", "P0001", "--text", "Václav hospodařil ve Lhotě č. 12.", "--fact", "E0001"], PERSON);
    const file = send(w, "both.ged", sent);
    const plan = await w.ok(["sync", file, "--json"]);
    const [c] = stories(plan.json.changes);
    assert.deepEqual([c.kind, c.action], ["story.changed", "pick"], JSON.stringify(plan.json.changes));
    assert.match((await w.ok(["sync", file])).out, /příběh — .* → jen když se vybere \(--only\)|příběh — .*--only/u);
    await w.ok(["sync", file, "--apply"], PERSON);
    assert.equal(open(w).get<Person>("P0001")!.story!.text, "Václav hospodařil ve Lhotě č. 12.");
    // no state the file stands on (_STROM_HEAD gone): a story differing is the user's to pick too, none taken off
    const loose = send(w, "loose.ged", withStory(appFile(w), "P0001", appStory("Jiný text.")).replace(/^1 _STROM_HEAD .*\n/mu, ""));
    const lp = await w.ok(["sync", loose, "--json"]);
    assert.deepEqual(stories(lp.json.changes).map((x) => [x.kind, x.action]), [["story.changed", "pick"]], JSON.stringify(lp.json.changes));
    const off = send(w, "loose-off.ged", withStory(appFile(w), "P0001", null).replace(/^1 _STROM_HEAD .*\n/mu, ""));
    const lo = await w.ok(["sync", off, "--json"]);
    assert.deepEqual(stories(lo.json.changes).filter((x) => x.action !== "report"), [], JSON.stringify(lo.json.changes));
    // picked: written
    const n = String(c.n);
    await w.ok(["sync", file, "--apply", "--only", n], PERSON);
    assert.equal(open(w).get<Person>("P0001")!.story!.text, "Václav byl sedlák.");
  } finally {
    w.cleanup();
  }
});

test("a story taken off in the app: kept apart with the reason (as given); changed by the research since: only said with strom story retract", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["story", "set", "F0001", "--text", "Svatba ve Lhotě.", "--fact", "E0001"], PERSON);
    const given = appFile(w);
    const file = send(w, "off.ged", withStory(given, "P0001", null));
    const plan = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(stories(plan.json.changes).map((c) => [c.kind, c.action, c.person]), [["story.gone", "remove", "P0001"]], JSON.stringify(plan.json.changes));
    assert.match((await w.ok(["sync", file])).out, /příběh už v něm není — „Statek ve Lhotě: .*“ → stáhne se s důvodem/u);
    await w.ok(["sync", file, "--apply"], PERSON);
    const p = open(w).get<Person>("P0001")!;
    assert.equal(p.story, undefined);
    assert.match(p.retractedStories![0]!.retracted.reason, /odebráno v aplikaci Strom/u);
    assert.ok(!appFile(w).split(/\n(?=0 )/u).find((r) => r.split("\n").includes("1 REFN P0001"))!.includes("_STORY"), "not exported again");
    // the couple's story changed by the research since the app was given it, taken off there: said, kept
    await w.ok(["story", "set", "F0001", "--text", "Svatba ve Lhotě v zimě 1895.", "--fact", "E0001"], PERSON);
    const off = send(w, "off2.ged", withStory(given, "F0001", null));
    const plan2 = await w.ok(["sync", off, "--json"]);
    const said = stories(plan2.json.changes).filter((c) => c.family === "F0001");
    assert.deepEqual(said.map((c) => [c.kind, c.action, c.code]), [["story.gone", "report", "gone"]], JSON.stringify(plan2.json.changes));
    const text = (await w.ok(["sync", off])).out;
    assert.match(text, /^ {2}strom story retract F0001 --reason "odstraněno v aplikaci Strom"$/mu, text);
    await w.ok(["sync", off, "--apply"], PERSON);
    assert.equal(open(w).get<Family>("F0001")!.story!.text, "Svatba ve Lhotě v zimě 1895.");
    await w.ok(["story", "retract", "F0001", "--reason", "odebráno v aplikaci Strom"], PERSON);
    assert.equal(open(w).get<Family>("F0001")!.story, undefined);
  } finally {
    w.cleanup();
  }
});

/** The Strom app's own sources beside this repository (its parser and exporter), of at least this version. */
function appRepo(min: string, name = "strom-beta"): { repo: string; tsx: string; version: string } | undefined {
  let dir = path.resolve(import.meta.dirname, "..", "..");
  for (let i = 0; i < 5; i++, dir = path.dirname(dir)) {
    const repo = path.join(path.dirname(dir), name);
    const tsx = path.join(repo, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");
    if (!fs.existsSync(path.join(repo, "src", "ged-parser.ts")) || !fs.existsSync(tsx)) continue;
    const version = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")).version as string;
    return compareVersions(version, min) >= 0 ? { repo, tsx, version } : undefined;
  }
  return undefined;
}

/** The research's file through the app's own parser and exporter, an edit of its data between: its GEDCOM and its JSON. */
function throughApp(app: { repo: string; tsx: string }, w: World, given: string, edit = ""): { ged: string; json: string } {
  const script = path.join(w.dir, "app-story.ts");
  fs.writeFileSync(
    script,
    `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${JSON.stringify(path.join(app.repo, "src", "ged-parser.ts"))};
import { exportToGedcom } from ${JSON.stringify(path.join(app.repo, "src", "ged-exporter.ts"))};
import { STROM_DATA_VERSION } from ${JSON.stringify(path.join(app.repo, "src", "types.ts"))};
const [input, ged, json, edit] = process.argv.slice(2);
const text = fs.readFileSync(input!, "utf8");
const research = { id: /^1 _STROM_TREE (.+)$/m.exec(text)![1]!, head: /^1 _STROM_HEAD (.+)$/m.exec(text)![1]! };
const data: any = convertToStrom(parseGedcom(text)).data;
const byRefn = (refn: string) => Object.values(data.persons).find((x: any) => x.refn === refn) as any;
const couple = () => Object.values(data.partnerships)[0] as any;
new Function("data", "byRefn", "couple", edit!)(data, byRefn, couple);
fs.writeFileSync(ged!, exportToGedcom(data, "Lhotákovi", { research }).content);
fs.writeFileSync(json!, JSON.stringify({ ...data, version: STROM_DATA_VERSION, research }, null, 1));
`,
  );
  const tag = Math.random().toString(36).slice(2);
  const [ged, json] = [path.join(w.dir, `back-${tag}.ged`), path.join(w.dir, `back-${tag}.json`)];
  const r = spawnSync(app.tsx, [script, given, ged, json, edit], { cwd: app.repo, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return { ged, json };
}

const APP = appRepo("3.10.0-beta.11");

test(`the Strom app ${APP?.version ?? ""} itself (its parser and exporter): unedited nothing; a story written, written over and taken off there — through its GEDCOM and its JSON`, { skip: !hasGit || !APP, timeout: 240_000 }, async () => {
  const w = await setUp();
  try {
    const given = send(w, "given.ged", appFile(w));
    const plain = throughApp(APP!, w, given);
    for (const file of [plain.ged, plain.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(r.json.changes, [], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
      assert.doesNotMatch(fs.readFileSync(file, "utf8"), /\uFFFD/u);
    }
    const edited = throughApp(
      APP!,
      w,
      given,
      `byRefn("P0002").story = { text: "Ludmila vedla hospodářství 🐄.\\nΠολύ εργατική." };
       byRefn("P0001").story = { ...byRefn("P0001").story, title: "Statek", text: "Václav byl sedlák." };
       couple().story = { title: "Svatba", text: "Svatba ve Lhotě." };`,
    );
    for (const file of [edited.ged, edited.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(stories(r.json.changes).map((c) => [c.kind, c.action, c.person ?? c.family ?? c.partners?.join("+")]).sort(), [["story.changed", "correct", "P0001"], ["story.new", "add", "F0001"], ["story.new", "add", "P0002"]], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
      assert.equal(r.json.changes.length, 3, JSON.stringify(r.json.changes));
    }
    const off = throughApp(APP!, w, given, `delete byRefn("P0001").story;`);
    for (const file of [off.ged, off.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(stories(r.json.changes).map((c) => [c.kind, c.action, c.person]), [["story.gone", "remove", "P0001"]], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
    }
  } finally {
    w.cleanup();
  }
});
