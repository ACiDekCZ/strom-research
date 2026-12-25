// strom export gedcom --living (spec 151 K2.1): a file going out with the living protected — each mode, written as
// output/tree-<mode>.ged out of the history or with --out outside the research folder, never into it; without the
// option output/tree.ged as it always was (and untouched by a protected export); the setting gedcom.living for a file
// going out and beside the full ones; the header's mark, and strom sync refusing such a file as a source of changes,
// strom intake keeping it as material only; the sentence of a full file (K3.1) at the export and at strom pack.
// Verification of 151 (findings 1, 3): --out into the research through another case of its name or a link refused
// as well; the living judged on a fixed clock (the year of 2026), never on today's.
// "Leave out the living" (spec 151 P2): --living omit — no living person in the file, no link to them, each kind of
// couple as the Strom app's omitLivingPersons makes it; the sentence of how many living the output holds (P2.5); the
// file read by the Strom app's importer with no "?" or family more and its mark (where the app is on this computer).

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { UI } from "../../src/cli/ui.ts";

const opts = { skip: !hasGit };
// who is living goes by the year of "now": 18 Nov 2026 for every test here
const clock = fixedClock();
after(() => clock.stop());

async function family(): Promise<World> {
  const w = new World();
  await w.ready("family", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Čeněk /Lhoták/", "--sex", "M", "--born", "1890", "--died", "1960"]); // P0001
    await w.ok(["person", "add", "Ľubomír /Lhoták/", "--sex", "M", "--born", "14 FEB 1950", "--born-place", "Lhota"]); // P0002
    await w.ok(["person", "add", "Věra /Lhotová/", "--sex", "F", "--born", "1952"]); // P0003
    await w.ok(["person", "add", "Hedvika /Lhotová/", "--sex", "F", "--born", "1978"]); // P0004
    await w.ok(["person", "add", "Tereza /Lhotová/", "--sex", "F", "--born", "1950", "--died", "2001"]); // P0005
    await w.ok(["family", "add", "--partner", "P0001", "--child", "P0002"]);
    await w.ok(["family", "add", "--partner", "P0002", "--partner", "P0003", "--child", "P0004"]);
    await w.ok(["event", "add", "F0002", "MARR", "--date", "12 JUL 1975", "--place", "Lhota"]);
  });
  return w;
}

const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" });

test("strom export gedcom --living: each mode out of the history; output/tree.ged as it was", opts, async () => {
  const w = await family();
  // a death withdrawn is no death (it is never in the file): Tereza is living
  const death = (await w.ok(["person", "show", "P0005", "--json"])).json.person.events.find((e: { kind: string }) => e.kind === "DEAT").id as string;
  await w.ok(["event", "retract", death, "--reason", "zapsána omylem"]);

  const full = await w.ok(["export", "gedcom"]);
  // the person's language (the research's: Czech here)
  assert.match(full.out, /Obsahuje všechny údaje žijících osob – pro vlastní zálohu nebo přenos, ne ke sdílení\./u);
  assert.match(full.out, /strom export gedcom --living/);
  const out = path.join(w.cwd, "output");
  const tree = fs.readFileSync(path.join(out, "tree.ged"), "utf8");
  const strom = fs.readFileSync(path.join(out, "tree-strom.ged"), "utf8");
  assert.doesNotMatch(tree + strom, /_STROM_PRIVACY/u);
  assert.match(tree, /1 NAME Hedvika \/Lhotová\//u);
  const head = git(w.cwd, "rev-parse", "HEAD");

  for (const mode of ["initials", "surname", "hidden"]) {
    const r = await w.ok(["export", "gedcom", "--living", mode, "--json"]);
    const files = (r.json as { files: { file: string; living: { mode: string; count: number } }[] }).files;
    assert.deepEqual(files.map((f) => path.relative(w.cwd, f.file)).sort(), [path.join("output", `tree-${mode}.ged`), path.join("output", `tree-strom-${mode}.ged`)].sort());
    for (const f of files) {
      assert.deepEqual(f.living, { mode, count: 4 }, mode);
      const text = fs.readFileSync(f.file, "utf8");
      assert.match(text, new RegExp(`^1 _STROM_PRIVACY ${mode}\\n2 _LIVING 4$`, "mu"));
      assert.doesNotMatch(text, /_STROM_TREE|_STROM_HEAD|_STROM_LINKS/u, mode);
      // the dead as he was; the living never named but by the mode
      assert.match(text, /1 NAME Čeněk \/Lhoták\//u, mode);
      assert.doesNotMatch(text, /Hedvika|Věra|Ľubomír|Tereza|14 FEB|JUL 1975|Lhota\n/u, mode);
      assert.equal((text.match(/^0 @[^@]+@ INDI$/gmu) ?? []).length, 5, mode);
      assert.equal((text.match(/^0 @[^@]+@ FAM$/gmu) ?? []).length, 2, mode);
    }
    const std = fs.readFileSync(path.join(out, `tree-${mode}.ged`), "utf8");
    if (mode === "initials") {
      assert.match(std, /1 NAME H\. \/L\.\/\n1 SEX F\n1 BIRT\n2 DATE 1978/u);
      // both partners living and protected: that they married, never when (spec 166 B3)
      assert.match(std, /^1 MARR\n0 /mu);
      assert.doesNotMatch(std, /1975/u);
    }
    if (mode === "surname") assert.match(std, /1 NAME Žijící osoba \/Lhotová\//u);
    if (mode === "hidden") assert.match(std, /1 NAME Žijící osoba \/\//u);
  }
  // never in the history (once .gitignore keeps them out, nothing else committed); the full files untouched
  assert.deepEqual(git(w.cwd, "log", "--format=%s", `${head.trim()}..HEAD`).trim().split("\n"), ["The files with the living protected stay out of the history"]);
  assert.doesNotMatch(git(w.cwd, "log", "--name-only", "--format="), /tree-(?:strom-)?(?:initials|surname|hidden)\.ged/u);
  assert.equal(git(w.cwd, "ls-files", "output/*.ged").trim(), "output/tree.ged");
  assert.equal(git(w.cwd, "status", "--porcelain").trim(), "");
  assert.equal(fs.readFileSync(path.join(out, "tree.ged"), "utf8"), tree);
  assert.equal(fs.readFileSync(path.join(out, "tree-strom.ged"), "utf8"), strom);
  // the history's tree.ged is the full one
  assert.match(git(w.cwd, "show", "HEAD:output/tree.ged"), /Hedvika/u);

  // a bare --living: initials; an agent reads English
  const bare = await w.ok(["export", "gedcom", "--for", "standard", "--living"], { env: { CLAUDECODE: "1" } });
  assert.match(bare.out, /tree-initials\.ged/u);
  assert.match(bare.out, /The output includes 4 living people: initials \+ birth year/u);
  assert.doesNotMatch(bare.out, /Contains all details/u);
  assert.match((await w.ok(["export", "gedcom", "--for", "standard", "--living"])).out, /Ve výstupu jsou 4 žijící osoby: iniciály \+ rok narození/u);
  // the app's names of the modes
  assert.match((await w.ok(["export", "gedcom", "--for", "standard", "--living", "minimal"])).out, /tree-surname\.ged/u);
  w.cleanup();
});

test("strom export gedcom --living: --out outside the research folder, never into it; a mode it does not know refused", opts, async () => {
  const w = await family();
  const away = path.join(w.dir, "na plochu", "lhotakovi.ged");
  fs.mkdirSync(path.dirname(away));
  await w.ok(["export", "gedcom", "--living", "--for", "standard", "--out", away]);
  assert.match(fs.readFileSync(away, "utf8"), /1 _STROM_PRIVACY initials/u);
  for (const inside of [path.join(w.cwd, "lhotakovi.ged"), path.join(w.cwd, "output", "tree.ged"), path.join(w.cwd, "notes", "x.ged")]) {
    const r = await w.run(["export", "gedcom", "--living", "surname", "--for", "standard", "--out", inside, "--json"]);
    assert.equal(r.code, 2, inside);
    assert.equal(JSON.parse(r.out).code, "export.living.in-tree");
    assert.ok(!fs.existsSync(inside) || inside.endsWith("tree.ged"), inside);
  }
  // its own file in output/ by --out too
  await w.ok(["export", "gedcom", "--living", "hidden", "--for", "standard", "--out", path.join(w.cwd, "output", "tree-hidden.ged")]);
  const bad = await w.run(["export", "gedcom", "--living", "blur", "--json"]);
  assert.equal(bad.code, 2);
  assert.equal(JSON.parse(bad.out).code, "export.living.mode");
  assert.equal(git(w.cwd, "status", "--porcelain").trim(), "");
  w.cleanup();
});

test("strom export gedcom --living --out: into the research through another case of its name or a link refused too", opts, async () => {
  const w = await family();
  const refused = async (out: string) => {
    const r = await w.run(["export", "gedcom", "--living", "--for", "standard", "--out", out, "--json"]);
    assert.equal(r.code, 2, out);
    assert.equal(JSON.parse(r.out).code, "export.living.in-tree", out);
    assert.ok(!fs.existsSync(out), out);
  };
  // another case of the research's folder: the same folder where the disk does not tell case apart
  const upper = path.join(path.dirname(w.cwd), path.basename(w.cwd).toUpperCase());
  if (upper !== w.cwd && fs.existsSync(upper)) {
    await refused(path.join(upper, "z2.ged"));
    await refused(path.join(upper, "NOTES", "z2.ged"));
  }
  // a link to the research's folder, and one to a folder inside it
  const link = path.join(w.dir, "odkaz na Lhotákovi");
  const inner = path.join(w.dir, "odkaz na poznámky");
  fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
  let linked = true;
  try {
    fs.symlinkSync(w.cwd, link, process.platform === "win32" ? "junction" : "dir");
    fs.symlinkSync(path.join(w.cwd, "notes"), inner, process.platform === "win32" ? "junction" : "dir");
  } catch {
    linked = false; // no links on this disk (Windows without the right): nothing to check
  }
  if (linked) {
    await refused(path.join(link, "z3.ged"));
    await refused(path.join(link, "nová složka", "z4.ged"));
    await refused(path.join(inner, "z5.ged"));
    // its own file in output/ through the link stays allowed
    await w.ok(["export", "gedcom", "--living", "initials", "--for", "standard", "--out", path.join(link, "output", "tree-initials.ged")]);
  }
  // a folder beside the research, whose name begins with it, is outside
  const beside = path.join(path.dirname(w.cwd), `${path.basename(w.cwd)} kopie`, "lhota.ged");
  fs.mkdirSync(path.dirname(beside));
  await w.ok(["export", "gedcom", "--living", "--for", "standard", "--out", beside]);
  assert.match(fs.readFileSync(beside, "utf8"), /1 _STROM_PRIVACY initials/u);
  assert.equal(git(w.cwd, "status", "--porcelain").trim(), "");
  w.cleanup();
});

test("the setting gedcom.living: a file going out by it, a protected one beside the full ones; full as before", opts, async () => {
  const w = await family();
  await w.ok(["export", "gedcom"]);
  const tree = fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8");
  await w.ok(["config", "set", "gedcom.living", "surname", "--for-tree"]);
  const both = await w.ok(["export", "gedcom", "--for", "standard"]);
  assert.match(both.out, /tree\.ged/u);
  assert.match(both.out, /tree-surname\.ged/u);
  assert.match(both.out, /Obsahuje všechny údaje žijících osob/u);
  // the full file as without the setting (but its date)
  const same = (t: string) => t.replace(/^1 DATE .*$/mu, "");
  assert.equal(same(fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8")), same(tree));
  assert.match(fs.readFileSync(path.join(w.cwd, "output", "tree-surname.ged"), "utf8"), /1 _STROM_PRIVACY surname/u);
  // --out by the setting; --living full: all details
  const away = path.join(w.dir, "ven.ged");
  await w.ok(["export", "gedcom", "--for", "standard", "--out", away]);
  assert.match(fs.readFileSync(away, "utf8"), /1 _STROM_PRIVACY surname/u);
  await w.ok(["export", "gedcom", "--for", "standard", "--out", away, "--living", "full"]);
  assert.doesNotMatch(fs.readFileSync(away, "utf8"), /_STROM_PRIVACY/u);
  // a bare --living by the setting
  assert.match((await w.ok(["export", "gedcom", "--for", "standard", "--living"])).out, /tree-surname\.ged/u);
  assert.equal(git(w.cwd, "ls-files", "output/*.ged").trim(), "output/tree.ged");
  w.cleanup();
});

test("a file going out protects the living with initials by default, as the Strom app's outputs (spec 166 K1.7)", opts, async () => {
  const w = await family();
  const away = path.join(w.dir, "ven.ged");
  // config get says what holds while nothing is set: both, never "full" alone (1204-vyzkum-165-find-n1, finding 2)
  assert.equal((await w.ok(["config", "get", "gedcom.living"])).out.trim(), "initials (a file going out) · full (output/)");
  const said = (await w.ok(["config", "get", "gedcom.living", "--json"])).json as { value: string; source: string };
  assert.deepEqual([said.value, said.source], ["initials (a file going out) · full (output/)", "default"]);
  // nothing set: --out outside the research folder initials, the files of output/ full, nothing beside them
  const r = await w.ok(["export", "gedcom", "--for", "standard", "--out", away]);
  const file = fs.readFileSync(away, "utf8");
  assert.match(file, /1 _STROM_PRIVACY initials/u);
  assert.doesNotMatch(file, /Hedvika/u);
  assert.doesNotMatch(r.out, /Obsahuje všechny údaje žijících osob/u);
  await w.ok(["export", "gedcom", "--for", "standard"]);
  assert.match(fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8"), /1 NAME Hedvika \/Lhotová\//u);
  assert.equal(fs.existsSync(path.join(w.cwd, "output", "tree-initials.ged")), false);
  // all details only when asked: --living full, or the setting full
  await w.ok(["export", "gedcom", "--for", "standard", "--out", away, "--living", "full"]);
  assert.match(fs.readFileSync(away, "utf8"), /1 NAME Hedvika \/Lhotová\//u);
  await w.ok(["config", "set", "gedcom.living", "full", "--for-tree"]);
  await w.ok(["export", "gedcom", "--for", "standard", "--out", away]);
  assert.doesNotMatch(fs.readFileSync(away, "utf8"), /_STROM_PRIVACY/u);
  // --out into the research folder: as before (full, nothing set), never refused
  await w.ok(["config", "unset", "gedcom.living", "--for-tree"]);
  const inside = path.join(w.cwd, "notes", "copy.ged");
  fs.mkdirSync(path.dirname(inside), { recursive: true });
  await w.ok(["export", "gedcom", "--for", "standard", "--out", inside]);
  assert.match(fs.readFileSync(inside, "utf8"), /1 NAME Hedvika \/Lhotová\//u);
  w.cleanup();
});

test("a protected file is never a source of changes: strom sync refuses it, strom intake keeps it as material only", opts, async () => {
  const w = await family();
  await w.ok(["export", "gedcom", "--living", "--for", "strom"]);
  const file = path.join(w.cwd, "output", "tree-strom-initials.ged");
  const away = path.join(w.dir, "chraneny.ged");
  fs.copyFileSync(file, away);
  const before = git(w.cwd, "rev-parse", "HEAD");
  const r = await w.run(["sync", away, "--json"]);
  assert.equal(r.code, 2, r.out + r.err);
  const said = JSON.parse(r.out) as { code: string; message: string };
  assert.equal(said.code, "tree.protected");
  assert.match(said.message, /initials \+ birth year/u);
  assert.match((await w.run(["sync", away])).err, /chraneny\.ged je soubor s ochranou žijících \(iniciály \+ rok narození\): údaje 3 žijících osob v něm chybí — nikdy zdroj změn/u);
  // the Strom app's JSON marked so: the same
  const json = path.join(w.dir, "chraneny.json");
  fs.writeFileSync(json, JSON.stringify({ version: 1, privacy: "initials", persons: [{ id: "a", firstName: "H.", lastName: "L." }] }));
  assert.equal(JSON.parse((await w.run(["sync", json, "--json"])).out).code, "tree.protected");
  assert.equal(git(w.cwd, "rev-parse", "HEAD"), before);
  // as material: kept, not taken into the tree
  const people = ((await w.ok(["person", "list", "--json"])).json as unknown[]).length;
  const intake = await w.ok(["intake", away]);
  assert.match(intake.out, /soubor s ochranou žijících \(iniciály \+ rok narození\) — uložen jako materiál, do stromu nepřevzat/u);
  assert.equal(((await w.ok(["person", "list", "--json"])).json as unknown[]).length, people);
  w.cleanup();
});

test("strom pack says a full file carries the living", opts, async () => {
  const w = await family();
  const r = await w.ok(["pack", "--out", path.join(w.dir, "lhotakovi.zip")]);
  assert.match(r.out, /Obsahuje všechny údaje žijících osob – pro vlastní zálohu nebo přenos, ne ke sdílení\./u);
  w.cleanup();
});

test("the mode hidden named as the Strom app names it, in every language (151 K1.2): hide names, never names hidden", opts, async () => {
  const app = { en: "hide names", cs: "skrýt jména", de: "Namen ausblenden", pl: "ukryj imiona i nazwiska" };
  assert.equal(UI["ui.living.mode.hidden"], app.en);
  for (const lang of ["cs", "de", "pl"] as const) {
    const catalog = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "..", "assets", "lang", `${lang}.json`), "utf8")) as Record<string, string>;
    assert.equal(catalog["ui.living.mode.hidden"], app[lang], lang);
    assert.ok(catalog["ui.error.export.living.mode.hint"]!.includes(`hidden (${app[lang]})`), lang);
  }
  const w = await family();
  assert.match((await w.ok(["export", "gedcom", "--living", "hidden"])).out, /Ve výstupu jsou 3 žijící osoby: skrýt jména/u);
  const wrong = await w.run(["export", "gedcom", "--living", "skryté"], { env: { STROM_LANG: "de" } });
  assert.match(wrong.out + wrong.err, /hidden \(Namen ausblenden\)/u);
});

/** A family of every kind of couple: the dead grandparents with a living son and a dead one; the dead son's living wife
 * and their dead child; his living second wife, no child. */
async function omitFamily(): Promise<World> {
  const w = new World();
  await w.ready("omitFamily", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Čeněk /Lhoták/", "--sex", "M", "--born", "1890", "--died", "1960"]); // P0001
    await w.ok(["person", "add", "Anna /Lhotová/", "--sex", "F", "--born", "1895", "--died", "1970"]); // P0002
    await w.ok(["person", "add", "Ľubomír /Lhoták/", "--sex", "M", "--born", "1950"]); // P0003
    await w.ok(["person", "add", "Kašpar /Lhoták/", "--sex", "M", "--born", "1920", "--died", "1990"]); // P0004
    await w.ok(["person", "add", "Věra /Lhotová/", "--sex", "F", "--born", "1935"]); // P0005
    await w.ok(["person", "add", "Hugo /Lhoták/", "--sex", "M", "--born", "1960", "--died", "1975"]); // P0006
    await w.ok(["person", "add", "Lucie /Lhotová/", "--sex", "F", "--born", "1940"]); // P0007
    await w.ok(["family", "add", "--partner", "P0001", "--partner", "P0002", "--child", "P0004", "--child", "P0003"]);
    await w.ok(["family", "add", "--partner", "P0004", "--partner", "P0005", "--child", "P0006"]);
    await w.ok(["family", "add", "--partner", "P0004", "--partner", "P0007"]);
    await w.ok(["event", "add", "F0001", "MARR", "--date", "1915", "--place", "Lhota"]);
    await w.ok(["event", "add", "F0002", "MARR", "--date", "1958"]);
    await w.ok(["event", "add", "F0003", "MARR", "--date", "1985"]);
  });
  return w;
}

test("strom export gedcom --living initials: the year of a marriage with a dead partner stays, of two living none (spec 166 B3)", opts, async () => {
  const w = await omitFamily();
  await w.ok(["family", "add", "--partner", "P0003", "--partner", "P0007"]);
  await w.ok(["event", "add", "F0004", "MARR", "--date", "3 APR 1992"]);
  await w.ok(["export", "gedcom", "--for", "standard", "--living", "initials"]);
  const text = fs.readFileSync(path.join(w.cwd, "output", "tree-initials.ged"), "utf8");
  const fam = (id: string) => /^0 @F\d+@ FAM\n(?:[1-9] .*\n)*/mu.exec(text.slice(text.indexOf(`0 @${id}@ FAM`)))![0];
  assert.match(fam("F0002"), /^1 MARR\n2 DATE 1958$/mu);
  assert.match(fam("F0003"), /^1 MARR\n2 DATE 1985$/mu);
  assert.match(fam("F0004"), /^1 MARR$/mu);
  assert.doesNotMatch(text, /1992|APR/u);
  w.cleanup();
});

test("strom export gedcom --living omit: the living not in the file, each kind of couple; the count of the living said", opts, async () => {
  const w = await omitFamily();
  await w.ok(["export", "gedcom"]);
  const tree = fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8");
  const r = await w.ok(["export", "gedcom", "--living", "omit", "--json"]);
  const files = (r.json as { files: { file: string; stats: { persons: number; families: number }; living: { mode: string; count: number } }[] }).files;
  assert.deepEqual(files.map((f) => path.relative(w.cwd, f.file)).sort(), [path.join("output", "tree-omit.ged"), path.join("output", "tree-strom-omit.ged")].sort());
  for (const f of files) {
    assert.deepEqual(f.living, { mode: "omit", count: 3 });
    assert.deepEqual([f.stats.persons, f.stats.families], [4, 2]);
    const text = fs.readFileSync(f.file, "utf8");
    assert.match(text, /^1 _STROM_PRIVACY omit\n2 _LIVING 3$/mu);
    assert.doesNotMatch(text, /_STROM_TREE|_STROM_HEAD|_STROM_LINKS/u);
    assert.deepEqual([...text.matchAll(/^0 @(P\d+)@ INDI$/gmu)].map((m) => m[1]), ["P0001", "P0002", "P0004", "P0006"].filter((p) => text.includes(`@${p}@ INDI`)));
    assert.equal((text.match(/^0 @[^@]+@ INDI$/gmu) ?? []).length, 4);
    assert.doesNotMatch(text, /@P0003@|@P0005@|@P0007@|@F0003@|Ľubomír|Věra|Lucie|1985|1958/u);
    // the dead couple whole (its marriage and place), the dead child with his dead father alone
    assert.match(text, /^0 @F0001@ FAM\n1 HUSB @P0001@\n1 WIFE @P0002@\n1 CHIL @P0004@\n/mu);
    assert.match(text, /1 MARR\n2 DATE 1915\n2 PLAC Lhota/u);
    assert.match(text, /^0 @F0002@ FAM\n1 HUSB @P0004@\n1 CHIL @P0006@(?:\n2 [A-Z_]+ .*)*\n0 /mu);
    assert.equal((text.match(/^0 @[^@]+@ FAM$/gmu) ?? []).length, 2);
    // every line pointing at a record that is there
    const xrefs = new Set([...text.matchAll(/^0 (@[^@]+@)/gmu)].map((m) => m[1]));
    for (const m of text.matchAll(/^\d+ [A-Z0-9_]+ (@[^@\s]+@)$/gmu)) assert.ok(xrefs.has(m[1]), m[1]);
  }
  // output/tree.ged as it was; the protected files out of the history
  assert.equal(fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8"), tree);
  assert.equal(git(w.cwd, "ls-files", "output/*.ged").trim(), "output/tree.ged");
  assert.equal(git(w.cwd, "status", "--porcelain").trim(), "");
  // the sentence (spec 151 P2.5): none living in the file, how many left out — the person's language, an agent's English
  assert.match((await w.ok(["export", "gedcom", "--for", "standard", "--living", "omit"])).out, /Ve výstupu je 0 žijících osob: vynechat žijící \(vynechány 3 žijící osoby\)/u);
  const en = await w.ok(["export", "gedcom", "--for", "standard", "--living", "omit"], { env: { CLAUDECODE: "1" } });
  assert.match(en.out, /The output includes 0 living people: leave out the living \(3 living people left out\)/u);
  // the setting: a file going out by it, a protected one beside the full ones
  await w.ok(["config", "set", "gedcom.living", "omit", "--for-tree"]);
  const away = path.join(w.dir, "bez žijících.ged");
  await w.ok(["export", "gedcom", "--for", "standard", "--out", away]);
  assert.match(fs.readFileSync(away, "utf8"), /^1 _STROM_PRIVACY omit$/mu);
  // strom sync never takes it back
  assert.equal(JSON.parse((await w.run(["sync", away, "--json"])).out).code, "tree.protected");
  w.cleanup();
});

// the Strom app that reads "omit" (its 151 P2): the beta's folder, else the app's
const APPS = ["strom-beta", "strom"].map((d) => path.resolve(import.meta.dirname, "..", "..", "..", d));
const app = APPS.find((d) => fs.existsSync(path.join(d, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx")) && fs.existsSync(path.join(d, "src", "__tests__", "living-omit.test.ts")));

test("strom export gedcom --living omit: the Strom app imports it with no \"?\" or family more, and knows it protected", { skip: !hasGit || !app }, async () => {
  const w = await omitFamily();
  const out: Record<string, unknown>[] = [];
  for (const forWhom of ["standard", "strom"]) {
    const file = path.join(w.dir, `omit-${forWhom}.ged`);
    await w.ok(["export", "gedcom", "--for", forWhom, "--living", "omit", "--out", file]);
    const script = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "strom-omit-")), "rt.ts");
    fs.writeFileSync(
      script,
      `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${JSON.stringify(path.join(app!, "src", "ged-parser.ts"))};
const parsed = parseGedcom(fs.readFileSync(process.argv[2], "utf8"));
const conv = convertToStrom(parsed);
const all = Object.values(conv.data.persons) as any[];
const persons = all.filter((p) => !p.isPlaceholder);
const unions = Object.values(conv.data.partnerships) as any[];
console.log(JSON.stringify({
  dropped: [...parsed.droppedTags.entries()],
  names: persons.map((p) => p.firstName).sort(),
  placeholders: all.length - persons.length,
  partnerships: unions.length,
  small: unions.filter((u) => [u.person1Id, u.person2Id].filter((id) => !conv.data.persons[id]?.isPlaceholder).length + u.childIds.length < 2).length,
  privacy: conv.privacy ?? (conv.data as any).privacy ?? null,
}));
`,
    );
    const r = spawnSync(path.join(app!, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx"), [script, file], { cwd: app, encoding: "utf8", shell: process.platform === "win32" });
    assert.equal(r.status, 0, r.stderr);
    out.push(JSON.parse(r.stdout.trim().split("\n").pop()!));
  }
  for (const o of out) {
    assert.deepEqual(o.dropped, []);
    assert.deepEqual(o.names, ["Anna", "Čeněk", "Hugo", "Kašpar"].sort());
    // the one "?" is Hugo's other parent (the file's one family of one known parent); no family of the living, none empty
    assert.equal(o.placeholders, 1);
    assert.equal(o.partnerships, 2);
    assert.equal(o.small, 0);
    assert.deepEqual(o.privacy, { mode: "omit", living: 3 });
  }
  w.cleanup();
});

// 1219 (N4 of the full verification of 3.39/1.44): who is living in a person's family tree is judged on the whole tree,
// never on the cut alone — a great-aunt and her husband without a date of their own, dead by their daughter born 1860
// (outside the cut), stay in the file; the Strom app judged the cut alone and left them out as living (2 people fewer)
test("strom export gedcom --person --living omit: the living judged on the whole tree — the people of the cut dated by someone outside it stay", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1900", "--died", "1970"]); // P0001 the person
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1870", "--died", "1940"]); // P0002 father
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M", "--born", "1840", "--died", "1900"]); // P0003 grandfather
    await w.ok(["person", "add", "Ondřej /Lhoták/", "--sex", "M", "--born", "1810", "--died", "1880"]); // P0004 great-grandfather
    await w.ok(["person", "add", "Anna /Lhotová/", "--sex", "F"]); // P0005 great-aunt, no date
    await w.ok(["person", "add", "Karel /Lhota/", "--sex", "M"]); // P0006 her husband, no date
    await w.ok(["person", "add", "Eva /Lhotová/", "--sex", "F", "--born", "1860", "--died", "1930"]); // P0007 their daughter
    await w.ok(["person", "add", "Ľudmila /Lhotová/", "--sex", "F", "--born", "1990"]); // P0008 living daughter of the person
    await w.ok(["family", "add", "--partner", "P0004", "--child", "P0003", "--child", "P0005"]);
    await w.ok(["family", "add", "--partner", "P0003", "--child", "P0002"]);
    await w.ok(["family", "add", "--partner", "P0002", "--child", "P0001"]);
    await w.ok(["family", "add", "--partner", "P0005", "--partner", "P0006", "--child", "P0007"]);
    await w.ok(["family", "add", "--partner", "P0001", "--child", "P0008"]);
    const out = path.join(w.dir, "rodokmen.ged");
    await w.ok(["export", "gedcom", "--person", "P0001", "--depth", "none", "--living", "omit", "--for", "standard", "--out", out]);
    const text = fs.readFileSync(out, "utf8");
    const ids = [...text.matchAll(/^0 @(P\d+)@ INDI$/gmu)].map((m) => m[1]).sort();
    // the great-aunt and her husband in (dead by Eva, 1860 − 12), Eva outside the cut, the living daughter left out
    assert.deepEqual(ids, ["P0001", "P0002", "P0003", "P0004", "P0005", "P0006"]);
    assert.match(text, /Anna/u);
    assert.doesNotMatch(text, /Ľudmila|Eva|1990/u);
    assert.match(text, /^1 _STROM_PRIVACY omit\n2 _LIVING 1$/mu);
  } finally {
    w.cleanup();
  }
});

test("strom export gedcom --living: the texts of the dead name the living as the file does; the full file to the byte as it was (B078)", opts, async () => {
  const w = await family();
  try {
    // Hedvika (P0004) and Ľubomír (P0002) living, Tereza (P0005) and Čeněk (P0001) dead; a dead namesake of Věra (P0003)
    await w.ok(["person", "add", "Věra /Lhotová/", "--sex", "F", "--born", "1850", "--died", "1911"]); // P0006
    const pad = "Rolník ve Lhotě, dům u rybníka. ".repeat(7).trim();
    await w.ok(["note", "add", "P0001", `${pad} Vyprávěla Hedvika Lhotová, dopis Hedvice Lhotové, H. Lhotová (P0004); kmotra Věra Lhotová; Hedvika to ví.`]);
    await w.ok(["source", "add", "Paměti, které sepsala Hedvika Lhotová", "--kind", "family-memory", "--form", "authored", "--transcript", "Já, Hedvika Lhotová, píši. H. Lhotová", "--translation", "Ich, Hedvika Lhotová", "--lang", "cs"]);
    await w.ok(["event", "add", "P0001", "OCCU", "--value", "mlynář", "--cite", "S0001", "--quote", "děd Hedviky Lhotové", "--with", "witness:Lubomír Lhoták", "--note", "řekl Ľubomír Lhoták"]);
    await w.ok(["story", "set", "P0001", "--title", "Děd Hedviky Lhotové", "--text", "Čeněk Lhoták byl mlynář.\n\nHedvika Lhotová má jeho hodinky.", "--fact", "E0001"]);
    await w.ok(["export", "gedcom"]);
    const own = (f: string) => fs.readFileSync(path.join(w.cwd, "output", f), "utf8");
    const joined = (text: string) => text.replace(/\n\d+ CONC /gu, "").replace(/\n\d+ CONT ?/gu, "\n");
    const before = { std: own("tree.ged"), strom: own("tree-strom.ged") };
    assert.match(joined(before.std), /Vyprávěla Hedvika Lhotová, dopis Hedvice Lhotové, H\. Lhotová \(P0004\); kmotra Věra Lhotová/u);

    for (const mode of ["initials", "surname", "hidden", "omit"]) {
      await w.ok(["export", "gedcom", "--living", mode]);
      for (const f of [`tree-${mode}.ged`, `tree-strom-${mode}.ged`]) {
        const text = joined(own(f));
        assert.doesNotMatch(text, /Hedvi[kc]\p{L}* Lhotov|Ľubomír Lhoták|Lubomír Lhoták|H\. Lhotová \(|\(P0004\)/u, f);
        // the dead namesake and a given name alone stay
        assert.match(text, /kmotra Věra Lhotová; Hedvika to ví\./u, f);
        for (const l of own(f).split("\n")) assert.ok(Buffer.byteLength(l) <= 255, `${f}: ${l}`);
      }
    }
    const initials = joined(own("tree-initials.ged"));
    assert.match(initials, /Vyprávěla H\. L\., dopis H\. L\., H\. L\.; kmotra/u);
    assert.match(initials, /1 TITL Paměti, které sepsala \[H\. L\.\]\n/u);
    assert.match(initials, /1 TEXT Já, \[H\. L\.\], píši\. H\. Lhotová\n/u);
    assert.match(initials, /Překlad:\nIch, \[H\. L\.\]\n/u);
    assert.match(initials, /4 TEXT (?:[^\n]* — )?děd \[H\. L\.\]\n/u);
    assert.match(joined(own("tree-strom-initials.ged")), /2 TITL Děd H\. L\.\n/u);
    assert.match(joined(own("tree-omit.ged")), /Vyprávěla žijící osoba \(vynechána\), dopis žijící osoba \(vynechána\)/u);

    // the full files as they were, the protected exports beside them
    assert.equal(own("tree.ged"), before.std);
    assert.equal(own("tree-strom.ged"), before.strom);

    // a person's file: the living outside the cut are none in its texts either
    const cut = path.join(w.dir, "cut.ged");
    await w.ok(["export", "gedcom", "--person", "P0006", "--for", "standard", "--out", cut]);
    assert.doesNotMatch(fs.readFileSync(cut, "utf8"), /Hedvi/u);
    await w.ok(["note", "add", "P0006", "Fotku má Hedvika Lhotová (P0004)."]);
    await w.ok(["export", "gedcom", "--person", "P0006", "--for", "standard", "--out", cut]);
    assert.match(fs.readFileSync(cut, "utf8"), /1 NOTE Fotku má žijící osoba \(vynechána\)\.\n/u);
  } finally {
    w.cleanup();
  }
});
