// K072 (Windows, 1.42.0): an empty .git/index.lock a git that ended mid-way left (killed with the command that ran it)
// blocked every batch; the error's way was strom repair, which besides the lock returned the research to its sealed
// state and set aside the record the killed write had sealed. Now the next write takes a lock no git has held for 10
// minutes away by itself and commits that sealed work with its own; a young lock or a git at work still blocks, said
// as before with the way to wait; strom repair first frees only the lock and commits the sealed work, then the rest.

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { gitAtWork } from "../../src/core/gitprocs.ts";
import { LOCK_FREED_NOTE } from "../../src/cli/commit.ts";
import { LEFT_WORK_MESSAGE } from "../../src/core/repair.ts";

const git = (w: World, ...args: string[]) => spawnSync("git", args, { cwd: w.cwd, encoding: "utf8" });
const status = (w: World) => git(w, "status", "--porcelain", "--untracked-files=all", "--", "data", "strom.json", "history", "quality").stdout;
const lockOf = (w: World) => path.join(w.cwd, ".git", "index.lock");
const person = (w: World, id: string) => path.join(w.cwd, "data", "persons", `${id}.json`);
const quarantined = (w: World) => fs.existsSync(path.join(w.cwd, ".strom", "quarantine"));

/**
 * A research where a write sealed its record and its log, and its commit never came: the process killed in its git add,
 * git's empty lock left — the state of K072 (what was written stays, nothing taken back; git's index as before).
 */
async function leftByKilledCommit(t: TestContext, lockAgeMs: number): Promise<World> {
  const clock = fixedClock();
  const w = new World();
  t.after(() => {
    clock.stop();
    w.cleanup();
  });
  Object.assign(w.env, clock.env);
  await w.withTree();
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
  await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
  // the commit of P0002 undone, its record and log left in the folder as the killed write left them
  assert.equal(git(w, "reset", "-q", "HEAD~1").status, 0);
  assert.ok(fs.existsSync(person(w, "P0002")));
  assert.match(status(w), /^\?\? data\/persons\/P0002\.json$/m);
  fs.writeFileSync(lockOf(w), "");
  const at = new Date(Date.now() - lockAgeMs);
  fs.utimesSync(lockOf(w), at, at);
  return w;
}

const BATCH = ["batch", 'person add "Anna /Lhotová/" --sex F'];

test("K072: a lock no git has held for 10 minutes — the next batch takes it away by itself and commits the sealed work the killed write left, nothing set aside", { skip: !hasGit }, async (t) => {
  const w = await leftByKilledCommit(t, 20 * 60_000);
  const r = await w.run(BATCH);
  assert.equal(r.code, 0, `${r.out}\n${r.err}`);
  assert.equal(fs.existsSync(lockOf(w)), false, "the lock taken away");
  // the record the killed write sealed: in the history with the batch's own, nothing in the folder changed or removed
  assert.equal(status(w), "", "the folder whole in the history");
  assert.ok(fs.existsSync(person(w, "P0002")));
  assert.ok(fs.existsSync(person(w, "P0003")));
  assert.equal(git(w, "cat-file", "-e", "HEAD:data/persons/P0002.json").status, 0, "P0002 committed");
  assert.ok(git(w, "log", "-1", "--format=%B").stdout.includes(LOCK_FREED_NOTE));
  assert.equal(quarantined(w), false, "nothing set aside");
  // other files of .git as git keeps them: the research checks whole
  await w.ok(["verify"]);
  await w.ok(["check"]);
});

test("K072: a young lock still blocks the batch as before — the way is to wait, never strom repair; the sealed work stays", { skip: !hasGit }, async (t) => {
  const w = await leftByKilledCommit(t, 60_000);
  const r = await w.run([...BATCH, "--json"]);
  assert.notEqual(r.code, 0, r.out);
  assert.equal(r.json.code, "git.index-locked", r.out);
  assert.doesNotMatch(`${r.json.hint}`, /strom repair/u);
  assert.match(`${r.json.hint}`, /few minutes/u);
  // a person reads it in the research's language
  const cs = await w.run(BATCH);
  assert.match(cs.err, /za pár minut/u, cs.err);
  assert.doesNotMatch(cs.err, /strom repair/u, cs.err);
  assert.ok(fs.existsSync(lockOf(w)), "the lock left where it is");
  assert.ok(fs.existsSync(person(w, "P0002")), "the sealed work kept");
  assert.equal(fs.existsSync(person(w, "P0003")), false, "the batch taken back");
  // strom repair does not return it to the sealed state either: it stops on the lock, nothing set aside
  const rep = await w.run(["repair", "--json"]);
  assert.notEqual(rep.code, 0, rep.out);
  assert.equal(rep.json.code, "git.index-locked", rep.out);
  assert.ok(fs.existsSync(person(w, "P0002")));
  assert.equal(quarantined(w), false);
});

test("K072: an old lock while a git is at work in the research still blocks, said as a git at work; taken away once it has ended", { skip: !hasGit }, async (t) => {
  const w = await leftByKilledCommit(t, 20 * 60_000);
  // a git at work in the research's folder (waiting for its input)
  const busy = spawn("git", ["cat-file", "--batch"], { cwd: w.cwd, stdio: ["pipe", "ignore", "ignore"] });
  t.after(() => busy.kill());
  await new Promise((resolve) => setTimeout(resolve, 300));
  const seen = gitAtWork(w.cwd);
  if (seen === undefined) return t.skip("this system's table of processes cannot be read");
  assert.equal(seen, true, "the git at work seen");
  const r = await w.run([...BATCH, "--json"]);
  assert.notEqual(r.code, 0, r.out);
  assert.equal(r.json.code, "git.index-locked", r.out);
  assert.match(`${r.json.hint}`, /other git has ended/u);
  assert.ok(fs.existsSync(lockOf(w)), "the lock of a git at work left");
  busy.stdin!.end();
  await new Promise((resolve) => busy.on("exit", resolve));
  await w.ok(BATCH);
  assert.equal(fs.existsSync(lockOf(w)), false);
  assert.equal(status(w), "");
});

test("K072: strom repair first takes away only the lock and commits the sealed work, then has nothing to return", { skip: !hasGit }, async (t) => {
  const w = await leftByKilledCommit(t, 20 * 60_000);
  const r = await w.ok(["repair", "--json"]);
  assert.equal(r.json.lock, true);
  // the record, its log and the counter of IDs
  assert.equal(r.json.committed.files, 3, r.out);
  assert.deepEqual([r.json.restored, r.json.quarantined], [[], []]);
  assert.equal(fs.existsSync(lockOf(w)), false);
  assert.ok(fs.existsSync(person(w, "P0002")));
  assert.equal(status(w), "");
  assert.ok(git(w, "log", "-1", "--format=%B").stdout.startsWith(LEFT_WORK_MESSAGE));
  assert.equal(quarantined(w), false, "nothing set aside");
  // what a person reads
  const again = await w.ok(["repair"]);
  assert.doesNotMatch(again.out, /odstraněno/u);
  await w.ok(["verify"]);
});
