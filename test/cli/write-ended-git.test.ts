// A large write ended by force, and git that cannot say what the records were before it: nothing is deleted, the note of
// the write stays, strom says which records and what to do — and takes it back once git answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { ended, type Ended } from "./write-ended.helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32" };

/** The object of a record as the last commit has it: its file (loose: a research this small is never packed). */
const objectOf = (s: Ended, rel: string) => {
  const name = s.git("rev-parse", `HEAD:${rel}`).trim();
  assert.match(name, /^[0-9a-f]{40}$/u);
  return path.join(s.w.cwd, ".git", "objects", name.slice(0, 2), name.slice(2));
};
/** The record the write changed of those that were here before. */
const changedOne = (s: Ended) => [...s.files()].find(([f, text]) => f.startsWith("persons") && s.before.has(f) && s.before.get(f) !== text)![0].replaceAll(path.sep, "/");

test("git does not give what a changed record was (its object missing, then damaged): nothing deleted, said which one; taken back once it does", opts, async () => {
  const s = await ended();
  const rel = changedOne(s);
  const id = path.basename(rel, ".json");
  const left = s.files();
  for (const how of ["missing", "damaged"] as const) {
    s.again();
    const object = objectOf(s, `data/${rel}`);
    const whole = fs.readFileSync(object);
    fs.rmSync(object);
    if (how === "damaged") fs.writeFileSync(object, whole.subarray(0, whole.length >> 1));
    const status = await s.w.ok(["status"]);
    assert.match(status.out, /teď ho nejde vrátit: nic se nesmazalo/u, how);
    assert.match(status.out, new RegExp(`git nevydal předchozí obsah 1 záznamu: ${id}\\n`, "u"));
    assert.match(status.out, /strom repair/u);
    assert.doesNotMatch(status.out, /v pořádku|taken back:/u);
    assert.deepEqual(s.files(), left, "every record as the write left it, none gone");
    const said = (await s.w.ok(["status", "--json"])).json.unfinished;
    assert.deepEqual([said.state, said.held, said.records], ["ended", "content", [id]]);
    assert.match((await s.w.run(["doctor"])).out, new RegExp(`git nevydal předchozí obsah 1 záznamu: ${id}`, "u"));
    // the same file again is refused, not written beside what is left
    const second = await s.w.run(["sync", s.file, "--apply", "--json"]);
    assert.equal(second.json.code, "sync.unfinished", second.out);
    assert.deepEqual(s.files(), left);
    assert.ok(fs.existsSync(s.note));
    fs.writeFileSync(object, whole);
    assert.match((await s.w.ok(["status"])).out, /was taken back/u);
    assert.deepEqual(s.files(), s.before, "back as it was before it");
    assert.equal(fs.existsSync(s.note), false);
  }
  s.w.cleanup();
});

test("git never gives it again: a write it cannot commit leaves nothing behind, strom repair keeps the records as they are, a large write begins again", opts, async () => {
  const s = await ended();
  fs.rmSync(objectOf(s, `data/${changedOne(s)}`));
  const left = s.files();
  // (git itself refuses any commit over the record it has no more)
  assert.notEqual((await s.w.run(["person", "add", "Josef /Lhoták/", "--sex", "M"])).code, 0);
  assert.deepEqual(s.files(), left);
  const repair = await s.w.ok(["repair"]);
  assert.match(repair.out, /nothing was taken back/u);
  for (const f of left.keys()) assert.ok(s.files().has(f), f);
  assert.equal(fs.existsSync(s.note), false);
  assert.match((await s.w.ok(["status"])).out, /v pořádku/u);
  await s.w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
  await s.w.ok(["sync", s.file, "--apply"]);
  await s.w.ok(["check"]);
  s.w.cleanup();
});

test("no git for a while (its folder away, also with another repository above): nothing taken back, nothing said of later work; taken back once it is there", opts, async () => {
  const s = await ended();
  const left = s.files();
  const dot = path.join(s.w.cwd, ".git");
  const away = path.join(s.w.dir, "git-away");
  const gitIn = (dir: string, ...args: string[]) => assert.equal(spawnSync("git", ["-c", "user.name=x", "-c", "user.email=x@localhost", ...args], { cwd: dir }).status, 0, args.join(" "));
  const above = path.dirname(s.w.cwd);
  for (const how of ["away", "above", "empty"] as const) {
    s.again();
    fs.renameSync(dot, away);
    if (how === "above") {
      gitIn(above, "init", "-q");
      gitIn(above, "commit", "-q", "--allow-empty", "-m", "another one");
    }
    if (how === "empty") fs.mkdirSync(dot);
    const status = await s.w.run(["status"]);
    assert.doesNotMatch(status.out, /later work|was taken back|v pořádku/u, how);
    assert.match(status.out, /git výzkumu teď nejde přečíst/u);
    assert.deepEqual(s.files(), left);
    assert.ok(fs.existsSync(s.note), "its note stays");
    const second = await s.w.run(["sync", s.file, "--apply"]);
    assert.notEqual(second.code, 0);
    assert.deepEqual(s.files(), left);
    fs.rmSync(dot, { recursive: true, force: true });
    fs.renameSync(away, dot);
    assert.match((await s.w.ok(["status"])).out, /was taken back/u);
    assert.deepEqual(s.files(), s.before);
    if (how === "above") fs.rmSync(path.join(above, ".git"), { recursive: true });
  }
  s.w.cleanup();
});
