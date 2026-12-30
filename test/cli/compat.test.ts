// A research goes on with every newer strom: the trees that published releases
// wrote (test/fixtures/releases, made by make-tree.ts with each release's own
// code) are opened, checked, exported and written to by the strom of today —
// and data of an older schema are brought forward, step by step, logged.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, fakeConnector, hasGit, readJsonFile } from "../helpers.ts";
import { Tree, VERSION } from "../../src/core/tree.ts";
import { migrate } from "../../src/core/migrate.ts";
import { verifyFast } from "../../src/core/integrity.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { SCHEMA_VERSION, type House, type Person, type Place } from "../../src/core/model.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { update } from "../../src/core/records.ts";
import { archiveLevel, archivesFile } from "../../src/core/terms.ts";
import { floorNotes } from "../../src/core/floor.ts";

const releases = path.join(import.meta.dirname, "..", "fixtures", "releases");
const hasTar = spawnSync("tar", ["--version"]).status === 0;

/** The world a release left: its user's home and config, where they are now. */
function unpack(archive: string): World {
  const w = new World();
  const r = spawnSync("tar", ["-xzf", archive, "-C", w.dir]);
  assert.equal(r.status, 0, String(r.stderr));
  const home = path.join(w.dir, "home");
  Object.assign(w.env, { HOME: home, USERPROFILE: home, STROM_CONFIG_DIR: path.join(w.dir, "config") });
  const file = path.join(w.dir, "config", "config.json");
  fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), home: w.home }, null, 2));
  w.cwd = w.treeDir("Novákovi");
  return w;
}

for (const archive of fs.existsSync(releases) ? fs.readdirSync(releases).filter((f) => f.endsWith(".tar.gz")).sort() : []) {
  const version = archive.replace(/\.tar\.gz$/, "");
  test(`a research of strom ${version} goes on with this one`, { skip: !hasGit || !hasTar }, async () => {
    const w = unpack(path.join(releases, archive));
    const schema = (readJsonFile(path.join(w.cwd, "strom.json")) as { schema?: number }).schema ?? 1;
    // What it recorded reads as it was written — brought forward first when its schema is older, said in the
    // research's language.
    const first = await w.ok(["check"]);
    assert.match(first.out, /^ok — data souhlasí|(^|\n)0 chyb,/, first.out);
    // each step by its own sentence: the ones of the schemas after the tree's, none of those it had
    const steps: Record<number, RegExp> = {
      2: /^Data rodokmenu jsou převedená pro tuto verzi stromu \(operace každého uložení ve vlastním malém souboru; ve výzkumu se nic nezměnilo\)\.$/m,
      3: /^Data rodokmenu jsou převedená pro tuto verzi stromu \(soubory stromu aplikace Strom lze uchovat u materiálu; ve výzkumu se nic nezměnilo\)\.$/m,
      4: /^Data rodokmenu jsou převedená pro tuto verzi stromu \(domy rodokmenu se ukládají jako vlastní záznamy; ve výzkumu se nic nezměnilo\)\.$/m,
    };
    assert.equal(Object.keys(steps).length, SCHEMA_VERSION - 1, "a sentence for each step");
    for (const [to, brought] of Object.entries(steps))
      if (schema < Number(to)) assert.match(first.err, brought, first.err);
      else assert.doesNotMatch(first.err, brought, `schema ${to} the tree had: nothing to bring forward`);
    assert.doesNotMatch(first.err, /schema \d/);
    // its history says it so too (found on Mac: "schema 2: the operations…" in a Czech history)
    const said = (await w.ok(["status"])).out;
    if (schema < SCHEMA_VERSION) assert.match(said, /Data rodokmenu jsou převedená pro tuto verzi stromu/, said);
    assert.doesNotMatch(said, /schema \d/);
    const jan = (await w.ok(["person", "show", "P1", "--json"])).json;
    assert.match(JSON.stringify(jan), /25 JUN 1905/);
    assert.match((await w.ok(["source", "show", "S1"])).out, /Joannes filius Josephi Novák/);
    assert.match((await w.ok(["story", "show", "P1"])).out, /pokřtěn roku 1905/);
    assert.match((await w.ok(["task", "list", "--state", "all"])).out, /Oddavky Josefa a Marie/);
    assert.match((await w.ok(["session", "list"])).out, /rejstřík prohledán/);
    // The orientation, the brief, the files for the Strom app and any program.
    await w.ok([]);
    await w.ok(["export", "gedcom"]);
    for (const f of ["tree.ged", "tree-strom.ged"]) {
      const ged = fs.readFileSync(path.join(w.cwd, "output", f), "utf8");
      assert.deepEqual(validateGedcom(ged).filter((x) => x.level === "error"), [], f);
    }
    // It goes on: new records, a session on the task it left.
    await w.ok(["person", "add", "Anna /Nováková/", "--sex", "F"]);
    await w.ok(["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "S1"]);
    await w.ok(["session", "start", "T1"]);
    await w.ok(["session", "close", "--continue", "--summary", "kniha prošla", "--next", "oddavky v jiné farnosti"]);
    assert.match((await w.ok(["check"])).out, /^ok — data souhlasí|(^|\n)0 chyb,/);
    const tree = Tree.open(w.cwd, w.env);
    assert.equal(tree.config.schema, SCHEMA_VERSION);
    assert.equal(tree.list<Person>("person").length, 4);
    w.cleanup();
  });
}

test("a tree of an older schema is brought forward — step by step, logged, sealed; an older strom refuses a newer one", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/", "--sex", "M"]);
  const root = w.cwd;
  const tree = Tree.open(root, w.env);
  const target = SCHEMA_VERSION + 1;
  // A step that rewrites a record, as a real one would (a renamed field, a value of a list that changed).
  const steps = [{ to: target, what: "names in upper case", run: (t: Tree) => t.withTreeLock(() => {
    const p = t.get<Person>("P0001")!;
    t.put({ ...p, names: p.names.map((n) => ({ ...n, surname: n.surname?.toUpperCase() })) }, { op: "person.edit", targets: [p.id], summary: "P0001 surname in upper case" });
  }) }];
  assert.throws(() => migrate(tree, [], target), /a migration is missing/);
  assert.deepEqual(migrate(tree, steps, target), [`schema ${target}: names in upper case`]);
  assert.equal(readJsonFile(path.join(root, "strom.json")).schema, target);
  assert.equal(readJsonFile(path.join(root, "strom.json")).migratedWith, VERSION, "the strom that raised the schema, for an older one to name");
  assert.equal(verifyFast(tree).findings.filter((f) => f.level === "error").length, 0, "logged and sealed: nothing unexplained");
  const log = spawnSync("git", ["log", "-1", "--format=%s"], { cwd: root, encoding: "utf8" }).stdout;
  assert.match(log, new RegExp(`Data brought to schema ${target}: names in upper case`));
  assert.deepEqual(migrate(tree, steps, target), [], "once");
  // This strom is the older one for that tree now: it refuses, and says who wrote it and what to do.
  const r = await w.run(["person", "list"]);
  assert.equal(r.code, 1);
  assert.match(r.err, new RegExp(`Tento rodokmen zapsal strom ${VERSION.replace(/\./g, "\\.")}, novější než tento strom`));
  w.cleanup();
});

test("a connector built for a newer contract: what this strom does not know is left out, the rest runs; a newer version of the contract asks for an update", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  const dir = await fakeConnector(w, "novejsi");
  const file = path.join(dir, "connector.json");
  const m = readJsonFile(file);
  fs.writeFileSync(file, JSON.stringify({ ...m, can: [...m.can, "transcribe"], routes: ["direct", "courier"] }, null, 2));
  const show = await w.ok(["connector", "show", "novejsi"]);
  assert.match(show.out, /newer\s+can transcribe, route courier — from a newer contract, left out here \(strom update runs them\)/);
  assert.match((await w.ok(["fetch", "novejsi", "--find", "Týnec"])).out, /Týnec N 1784-1820/, "the rest runs");
  fs.writeFileSync(file, JSON.stringify({ ...m, interface: 2 }, null, 2));
  const newer = await w.run(["connector", "show", "novejsi"]);
  assert.notEqual(newer.code, 0);
  assert.match(newer.err, /written for version 2 of the contract — this strom runs 1\n→ a newer strom runs it: strom update/);
  w.cleanup();
});

test("the first run of another strom — a newer one, or an older one back from a beta: what it taught the agents outside the trees gets this version's text, its channel kept", { skip: !hasGit }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["agents", "install", "--all"]);
  const skill = path.join(w.env.HOME!, ".claude", "skills", "strom", "SKILL.md");
  const now = fs.readFileSync(skill, "utf8");
  // What an older strom wrote, and the version it ran as.
  fs.writeFileSync(skill, "---\nname: strom\ndescription: old\n---\nold text\n");
  const cfg = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  fs.writeFileSync(cfg, JSON.stringify({ ...readJsonFile(cfg), lastVersion: "0.9.0" }));
  await w.ok(["config", "where"]);
  assert.equal(fs.readFileSync(skill, "utf8"), now);
  assert.equal(readJsonFile(cfg).lastVersion, VERSION);
  assert.equal(readJsonFile(cfg).lastChannel, "stable");
  // Not the same version again: the text stays as the user may have it.
  fs.writeFileSync(skill, "mine\n");
  await w.ok(["config", "where"]);
  assert.equal(fs.readFileSync(skill, "utf8"), "mine\n");
  // An older version than the one that ran last (back from a beta): this version's text again, its channel said.
  fs.writeFileSync(cfg, JSON.stringify({ ...readJsonFile(cfg), lastVersion: "99.0.0-beta.1", lastChannel: "beta" }));
  await w.ok(["config", "where"]);
  assert.equal(fs.readFileSync(skill, "utf8"), now);
  assert.equal(readJsonFile(cfg).lastVersion, VERSION);
  assert.equal(readJsonFile(cfg).lastChannel, "stable");
  w.cleanup();
});

test("a research and settings of strom 1.47.0 with an archive by hand whose book is on a site of terms not known: by hand as it was, the way back offered now, the person's level counts, the archive as it was (B096)", { skip: !hasGit || !hasTar }, async () => {
  const w = unpack(path.join(releases, "1.47.0.tar.gz"));
  try {
    const host = "katalog.example.org";
    await w.ok(["recordset", "edit", "B0001", "--url", `https://${host}/apu/7`]); // its archive R0001 is by hand there
    const settings = (r: object) => fs.writeFileSync(archivesFile(w.env), JSON.stringify({ archives: { [host]: r }, pending: [] }, null, 2) + "\n");
    const level = () => archiveLevel(w.env, { url: `https://${host}/apu/7`, tree: Tree.open(w.cwd, w.env), readOnly: true }).level;
    const asked = () => floorNotes(w.env, { tree: Tree.open(w.cwd, w.env) }).filter((n) => n.ask).map((n) => [n.host, n.by, n.holds.map((h) => (h.by === "tree" ? [h.repository, h.recordset] : h.by))]);
    settings({ floor: "manual", floorBy: "strom", floorAt: "2026-12-15T10:00:00.000Z" });
    assert.equal(level(), "manual");
    assert.deepEqual(asked(), [[host, "strom", [["R0001", "B0001"]]]]);
    settings({ floor: "manual", floorBy: "person", floorAt: "2026-12-15T10:00:00.000Z" });
    assert.equal(level(), "manual", "the person's own level stays");
    assert.deepEqual(asked(), []);
    settings({ floor: "restricted", floorBy: "person", floorAt: "2026-12-15T10:00:00.000Z" });
    assert.equal(level(), "restricted");
    assert.deepEqual(asked(), []);
    assert.equal((readJsonFile(path.join(w.cwd, "data", "repositories", "R0001.json")) as { automation?: string }).automation, "manual");
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("a house of a research of strom 1.47.0 (spec 208): what was gone through without its range stays as written, nothing supposed of it; a contradiction beside it; a skeleton done stays closed", { skip: !hasGit || !hasTar }, async () => {
  const w = unpack(path.join(releases, "1.47.0.tar.gz"));
  try {
    const at = "2026-12-20";
    await w.ok(["place", "add", "Lhota", "--kind", "village"]);
    const place = Tree.open(w.cwd, w.env).list<Place>("place").find((p) => p.names[0]!.name === "Lhota")!.id;
    await w.ok(["event", "add", "P1", "RESI", "--date", "1950", "--place", "Lhota", "--house", "9"]);
    await w.ok(["house", "add", "name", "Lhota", "9", "--name", "U Lhotáků"], { tty: true });
    await w.ok(["house", "add", "manual", "--town", place, "--what", "Památkový katalog"], { tty: true });
    // the records as 1.47.0 wrote them: no range, nothing of a contradiction
    const all = () => Tree.open(w.cwd, w.env).list<House>("house");
    const file = (h: House) => path.join(w.cwd, "data", "houses", `${h.id}.json`);
    const house = all().find((h) => !h.town)!;
    const town = all().find((h) => h.town)!;
    const passed: House["passed"] = [{ id: "p1", origin: "research", at, what: "Matrika Lhota", found: false }, { id: "p2", origin: "import", at, what: "Kronika" }, { id: "p3", origin: "research", at, what: "prošlo: Schaller", checklist: true }];
    const write = (id: string, fields: Partial<House>) => {
      const tree = Tree.open(w.cwd, w.env);
      tree.withTreeLock(() => update<House>(tree, id, "house", (h) => ({ ...h, ...fields }), { op: "house.item", summary: id }));
    };
    write(house.id, { passed, unknown: [{ id: "u1", origin: "research", at, text: "Kdo stavěl?" }] });
    write(town.id, { done: at, passed: [passed[2]!] });
    const bytes = () => [house, town].map((h) => fs.readFileSync(file(h), "utf8"));
    const before = bytes();
    const tasks = Tree.open(w.cwd, w.env).list("task").length;
    const show = (await w.ok(["house", "show", house.id])).out;
    assert.match(show, /p1 Matrika Lhota · nic nenalezeno/u);
    assert.doesNotMatch(show, /přečten|čteno|rozsah/u);
    await w.ok([]);
    await w.ok(["house", "sources", house.id]);
    await w.ok(["export", "gedcom"]);
    assert.deepEqual(bytes(), before);
    assert.equal(Tree.open(w.cwd, w.env).list("task").length, tasks);
    await w.ok(["house", "add", "unknown", house.id, "--against", "p1", "--text", "Pozemková kniha má dům už roku 1795"], { env: { CLAUDECODE: "1" } });
    const now = Tree.open(w.cwd, w.env).get<House>(house.id)!;
    assert.deepEqual(now.passed, passed);
    assert.match(now.unknown[1]!.text, /„Matrika Lhota“/u);
    assert.deepEqual(validateRecord(now), []);
  } finally {
    w.cleanup();
  }
});
