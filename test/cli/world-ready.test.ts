// The research a file's tests share (World.ready, test/ready.ts): a copy is what was made, a change of one never
// reaches the next, two in use at once are two, and a world whose folder a test was told of stays where it is.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { head as headOf } from "../../src/core/git.ts";

const opts = { skip: !hasGit };
let made = 0;

async function lhotak(w = new World()): Promise<{ w: World; person: string }> {
  const { person } = await w.ready("lhotak", async () => {
    made++;
    await w.withTree("Lhotákovi");
    return { person: (await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--json"])).json.person.id as string };
  });
  return { w, person };
}

/** Every file of the research: its path, content and time (git's index names the files' inodes, so its content is left out). */
function all(dir: string): string[] {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name !== "index")
    .map((e) => path.join(e.parentPath, e.name))
    .map((f) => `${path.relative(dir, f)} ${Math.round(fs.statSync(f).mtimeMs / 10)} ${fs.readFileSync(f).toString("base64")}`)
    .sort();
}

test("a copy is what was made, in the same folder; nothing of the test before in it nor in strom's memory", opts, async () => {
  const first = await lhotak();
  const cwd = first.w.cwd;
  const whole = all(cwd);
  const head = headOf(cwd);
  await first.w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
  assert.notEqual(headOf(cwd), head);
  first.w.cleanup();

  const second = await lhotak();
  assert.equal(made, 1, "made once");
  assert.equal(second.w.cwd, cwd, "where the first one lay");
  assert.equal(second.person, first.person);
  assert.equal(headOf(cwd), head, "the last commit of this one, not the one remembered of the research before");
  assert.deepEqual(all(cwd), whole);
  const people = (await second.w.ok(["person", "list", "--json"])).json;
  assert.doesNotMatch(JSON.stringify(people), /Marie/u);
  assert.equal((await second.w.run(["verify"])).code, 0, "sealed and whole");
  second.w.cleanup();
});

test("two in use at once are two; a world told of its folder, or not as it began, is made anew", opts, async () => {
  const before = made;
  const a = await lhotak();
  const b = await lhotak();
  assert.equal(made, before + 1, "the second made anew");
  assert.notEqual(a.w.cwd, b.w.cwd);
  await a.w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
  assert.doesNotMatch(JSON.stringify((await b.w.ok(["person", "list", "--json"])).json), /Marie/u);
  a.w.cleanup();
  b.w.cleanup();

  const told = new World();
  const dir = told.dir;
  await lhotak(told);
  assert.equal(made, before + 2);
  assert.ok(told.cwd.startsWith(dir), "stays where the test was told it is");
  told.cleanup();

  const env = new World();
  env.env.LANG = "en_US.UTF-8";
  await lhotak(env);
  assert.equal(made, before + 3, "another environment: another research");
  env.cleanup();
});

test("what JSON would lose is refused, never given changed", opts, async () => {
  const w = new World();
  await assert.rejects(
    w.ready("a date", async () => ({ at: new Date(0) })),
    /not what JSON holds/u,
  );
  w.cleanup();
});
