// A family tree of many changes (found with 28 229 people: 142 013 changes, "Maximum call stack size exceeded" after
// two minutes, nothing written). The same here with few people: a strom with a small stack takes only a few thousand
// arguments in a call, so a list as long as the tree given as arguments fails there at any speed of the computer.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { addFamily, addPerson } from "../../src/core/actions.ts";
import type { Family } from "../../src/core/model.ts";
import { familiesAsChild, familiesAsPartner } from "../../src/core/people.ts";

const STACK = "--stack-size=140";
const CLI = path.resolve(import.meta.dirname, "../../src/cli.ts");
const PEOPLE = 500;
const FACTS = 34;
/** Each person and each of their facts. */
const CHANGES = PEOPLE * (FACTS + 1);

const ged = () =>
  [
    "0 HEAD", "1 SOUR PROBE", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
    ...Array.from({ length: PEOPLE }, (_, i) => [
      `0 @I${i + 1}@ INDI`, `1 NAME Osoba${i + 1} /Lhoták/`, "1 SEX M",
      ...Array.from({ length: FACTS }, (_, k) => [`1 OCCU řemeslo ${k}`, `2 DATE ${1700 + k}`]).flat(),
    ]).flat(),
    "0 TRLR", "",
  ].join("\n");

test("more changes than a call takes arguments: shown, written whole, nothing new the second time, checked and taken back", { skip: !hasGit }, async () => {
  // (what the test stands on: so many arguments are too many for that stack)
  const probe = spawnSync(process.execPath, [STACK, "-e", `const a = new Array(${CHANGES}).fill(1); try { [].push(...a); } catch { process.exit(7); }`]);
  assert.equal(probe.status, 7, "the stack is small enough for the changes to be too many");
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Lhotákovi", "--mode", "archive"]);
  w.cwd = w.treeDir("Lhotákovi");
  const file = path.join(w.dir, "long.ged");
  fs.writeFileSync(file, ged());
  const strom = (...args: string[]) => {
    const r = spawnSync(process.execPath, [STACK, CLI, ...args], { cwd: w.cwd, env: w.env, encoding: "utf8", maxBuffer: 1 << 28 });
    assert.equal(r.status, 0, `strom ${args.join(" ")}\n${r.stdout.slice(-500)}\n${r.stderr.slice(-2000)}`);
    return r.stdout;
  };

  // shown first: a line for each change
  const shown = strom("sync", file);
  assert.equal(shown.match(/^ {2}\+ |→/gmu)!.length >= CHANGES, true, shown.slice(0, 500));
  // written: each of them said, every person with every fact
  const written = strom("sync", file, "--apply");
  assert.match(written, new RegExp(`Zapsáno ${CHANGES} změn`, "u"));
  const people = fs.readdirSync(path.join(w.cwd, "data", "persons")).map((f) => JSON.parse(fs.readFileSync(path.join(w.cwd, "data", "persons", f), "utf8")) as { events: unknown[] });
  assert.deepEqual([people.length, new Set(people.map((p) => p.events.length))], [PEOPLE, new Set([FACTS])]);
  // the very same file: nothing new
  assert.deepEqual((JSON.parse(strom("sync", file, "--apply", "--json")) as { changes: unknown[] }).changes, []);
  // what reads the log of it all
  strom("check");
  strom("recent");
  // and taken back
  strom("sync", "undo", "I0001");
  assert.equal((JSON.parse(strom("stats", "--json")) as { persons: number }).persons ?? 0, 0);
  w.cleanup();
});

test("families added one after another are everybody's relatives at once, the same as read anew — whatever else is written between them", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  const tree = Tree.open(w.cwd, w.env);
  tree.withTreeLock(() => {
    const man = (given: string) => addPerson(tree, { name: `${given} /Lhoták/`, sex: "M" }).id;
    const p = Array.from({ length: 9 }, (_, i) => man(`Osoba${i}`));
    const same = (when: string) => {
      const anew = Tree.open(w.cwd, w.env);
      for (const id of p)
        for (const families of [familiesAsChild, familiesAsPartner])
          assert.deepEqual(families(tree, id).map((f) => [f.id, f.children.length]), families(anew, id).map((f) => [f.id, f.children.length]), `${when}: ${id}`);
    };
    same("none yet");
    const given = familiesAsPartner(tree, p[0]!);
    const first = addFamily(tree, { partners: [p[0]!], children: [p[1]!] });
    assert.deepEqual(given, [], "a list given before stays as it was");
    same("one");
    addFamily(tree, { partners: [p[0]!], children: [p[2]!] });
    addFamily(tree, { partners: [p[1]!], children: [p[3]!, p[4]!] });
    same("two more, not looked at between them");
    p.push(man("Osoba9"));
    addFamily(tree, { partners: [p[2]!], children: [p[9]!] });
    same("a person between");
    tree.put({ ...tree.get<Family>(first.id)!, children: [] }, { op: "family.edit", targets: [first.id], summary: `${first.id} without its child` });
    same("a family changed");
    addFamily(tree, { partners: [p[5]!], children: [p[1]!] });
    same("and one more after it");
    // refused by what was just added, as ever
    assert.throws(() => addFamily(tree, { partners: [p[6]!], children: [p[1]!] }), /already has birth parents/u);
  });
  w.cleanup();
});
