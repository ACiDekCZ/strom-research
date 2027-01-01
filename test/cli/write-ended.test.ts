// A large write ended by force (kill -9, the computer switched off) in a research that has people already: nothing of it
// half written stays, what was there is as it was, and the same file again brings each person once (found: 38 169 people
// instead of 28 529, strom status saying "all right").

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { EXIT } from "../../src/core/errors.ts";

const CLI = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
const skip = !hasGit || process.platform === "win32";
const HEAD = ["0 HEAD", "1 SOUR TEST", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];

/** So many couples with a child each: three people and a family of every one. */
const couples = (n: number, from = 0) =>
  Array.from({ length: n }, (_, i) => from + i).flatMap((i) => [
    `0 @A${i}@ INDI`, `1 NAME Josef${i} /Lhoták/`, "1 SEX M", "1 BIRT", `2 DATE ${1700 + (i % 90)}`, `1 FAMS @F${i}@`,
    `0 @B${i}@ INDI`, `1 NAME Анна${i} /Лгота/`, "1 SEX F", `1 FAMS @F${i}@`,
    `0 @C${i}@ INDI`, `1 NAME Žofie${i} /Lhotáková/`, "1 SEX F", `1 FAMC @F${i}@`,
    `0 @F${i}@ FAM`, `1 HUSB @A${i}@`, `1 WIFE @B${i}@`, `1 CHIL @C${i}@`,
  ]);

interface Study {
  w: World;
  file: string;
  files: () => Map<string, string>;
  count: (what?: string) => number;
  git: (...args: string[]) => string;
  note: string;
}

/** A research of 30 people with its history, and its own file given back with some of them changed and `n` couples more. */
async function study(n: number): Promise<Study> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const first = path.join(w.dir, "first.ged");
  fs.writeFileSync(first, [...HEAD, ...couples(10), "0 TRLR", ""].join("\n"));
  await w.ok(["sync", first, "--apply", "--force"]);
  const out = path.join(w.dir, "own.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out]);
  const own = fs.readFileSync(out, "utf8");
  // the first ones with an occupation more: records of before change too
  let k = 0;
  const changed = own.replace(/^1 SEX M$/gmu, (m) => (k++ < 5 ? `${m}\n1 OCCU kovář` : m));
  const file = path.join(w.dir, "larger.ged");
  fs.writeFileSync(file, changed.replace(/^0 TRLR/mu, `${couples(n, 100).join("\n")}\n0 TRLR`));
  const data = path.join(w.cwd, "data");
  return {
    w, file, note: path.join(w.cwd, ".strom", "unfinished.jsonl"),
    files: () => new Map((fs.readdirSync(data, { recursive: true }) as string[]).filter((f) => f.endsWith(".json") || f.endsWith(".jsonl")).sort().map((f) => [f, fs.readFileSync(path.join(data, f), "utf8")])),
    count: (what = "persons") => fs.readdirSync(path.join(data, what)).filter((f) => f.endsWith(".json")).length,
    git: (...args) => spawnSync("git", args, { cwd: w.cwd, encoding: "utf8" }).stdout,
  };
}

/** strom sync --apply in a process of its own, ended by force once `when` says so; whether it was (or ended by itself before). */
async function killed(s: Study, when: () => boolean): Promise<void> {
  const child = spawn(process.execPath, [CLI, "sync", s.file, "--apply"], { cwd: s.w.cwd, env: s.w.env, stdio: "ignore" });
  const gone = new Promise<NodeJS.Signals | null>((resolve) => child.once("close", (_c, signal) => resolve(signal)));
  const look = setInterval(() => {
    if (when()) child.kill("SIGKILL");
  }, 1);
  const signal = await gone;
  clearInterval(look);
  assert.equal(signal, "SIGKILL", "it was ended on the way");
}

const noted = (s: Study, what: string) => {
  try {
    return fs.readFileSync(s.note, "utf8").includes(what);
  } catch {
    return false;
  }
};

for (const [where, when] of [
  ["at its start", (s: Study) => s.count() > 30],
  ["in the middle", (s: Study) => s.count() > 300],
  ["just before its end", (s: Study) => noted(s, '"whole"')],
] as const)
  test(`strom sync --apply killed ${where}: taken back, the same file again brings each person once`, { skip }, async () => {
    const s = await study(200);
    const before = s.files();
    await killed(s, () => when(s));
    assert.ok(fs.existsSync(s.note));
    const said = await s.w.ok(["status"]);
    assert.match(said.out, /was taken back/u);
    assert.deepEqual(s.files(), before, "every record and log as before it, none more");
    assert.equal(s.git("status", "--porcelain", "data", "inputs", "strom.json"), "");
    assert.equal(fs.existsSync(s.note), false);
    await s.w.ok(["sync", s.file, "--apply"]);
    assert.deepEqual([s.count(), s.count("families")], [630, 210]);
    await s.w.ok(["check"]);
    assert.equal(s.git("status", "--porcelain", "data", "inputs", "strom.json"), "");
    assert.doesNotMatch((await s.w.ok(["status"])).out, /was taken back/u, "said once");
    s.w.cleanup();
  });

test("nothing written yet when it is killed: nothing to say, nothing left", { skip }, async () => {
  const s = await study(20);
  const before = s.files();
  // as it is before its first record: noted, no more
  const { beginUnfinished, noteUnfinished } = await import("../../src/core/unfinished.ts");
  beginUnfinished(s.w.cwd, s.file);
  noteUnfinished(s.w.cwd, { log: "data/ops/2027/01/nowhere.jsonl" });
  assert.doesNotMatch((await s.w.ok(["status"])).out, /taken back/u);
  assert.equal(fs.existsSync(s.note), false);
  assert.deepEqual(s.files(), before);
  s.w.cleanup();
});

test("while it is being written: status and doctor say so, a second write does not begin beside it", { skip }, async () => {
  const s = await study(200);
  const before = s.files();
  const child = spawn(process.execPath, [CLI, "sync", s.file, "--apply"], { cwd: s.w.cwd, env: s.w.env, stdio: "ignore" });
  const gone = new Promise((resolve) => child.once("close", resolve));
  while (s.count() < 100 && child.exitCode === null) await new Promise((r) => setTimeout(r, 1));
  child.kill("SIGSTOP");
  try {
    const now = s.count();
    assert.ok(now < 630, "on the way");
    const status = await s.w.ok(["status"]);
    assert.match(status.out, /Právě se zapisuje: .*larger\.ged/u);
    assert.doesNotMatch(status.out, /v pořádku/u);
    assert.equal((await s.w.ok(["status", "--json"])).json.unfinished.state, "writing");
    assert.match((await s.w.run(["doctor"])).out, /Právě se zapisuje/u);
    const second = await s.w.run(["sync", s.file, "--apply"], { env: { STROM_LOCK_WAIT_MS: "0" } });
    assert.equal(second.code, EXIT.locked, second.err);
    assert.equal(s.count(), now, "nothing of a second one, nothing of the first taken back under its hands");
  } finally {
    child.kill("SIGKILL");
  }
  await gone;
  const added = await s.w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
  assert.match(added.out + added.err, /was taken back/u, "a write takes it back first");
  assert.equal(s.count(), 31);
  for (const [f, text] of before) if (f !== "_counters.json") assert.equal(s.files().get(f), text, f);
  await s.w.ok(["check"]);
  s.w.cleanup();
});

test("ended, and somebody else holds the research: said by status as ended, taken back once it is free", { skip }, async () => {
  const s = await study(200);
  const before = s.files();
  await killed(s, () => s.count() > 300);
  const lock = path.join(s.w.cwd, ".strom", "tree.lock");
  fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "a test" }));
  const status = await s.w.ok(["status"]);
  assert.match(status.out, /skončil v půli/u);
  assert.doesNotMatch(status.out, /v pořádku/u);
  fs.rmSync(lock);
  assert.match((await s.w.ok(["status"])).out, /was taken back/u);
  assert.deepEqual(s.files(), before);
  s.w.cleanup();
});

test("later work that stands on a part of it: nothing is taken from under it, said once", { skip }, async () => {
  const s = await study(200);
  await killed(s, () => s.count() > 300);
  // a strom of before knows nothing of the note: it writes beside what was left (here with the note put by)
  const note = fs.readFileSync(s.note, "utf8");
  fs.rmSync(s.note);
  // (operations written faster than one a millisecond are numbered ahead of the clock: the later work is later than they)
  const log = (JSON.parse(note.split("\n").filter((l) => l.startsWith('{"log"')).at(-1)!) as { log: string }).log;
  const last = Math.max(...[...fs.readFileSync(path.join(s.w.cwd, log), "utf8").matchAll(/"at":"([^"]+)"/gu)].map((m) => Date.parse(m[1]!)));
  while (Date.now() <= last) await new Promise((r) => setTimeout(r, 5));
  const newest = fs.readdirSync(path.join(s.w.cwd, "data", "persons")).sort().at(-1)!.replace(".json", "");
  await s.w.ok(["note", "add", newest, "kovář ve Lhotě"]);
  const then = s.files();
  fs.writeFileSync(s.note, note);
  const said = await s.w.ok(["status"]);
  assert.match(said.out, /nothing was taken back/u);
  assert.deepEqual(s.files(), then, "as the later work left it");
  assert.equal(fs.existsSync(s.note), false);
  s.w.cleanup();
});

test("a note made up in .strom takes nothing away: only what its operations signed, only what is not in the history", { skip }, async () => {
  const s = await study(20);
  const before = s.files();
  const { beginUnfinished, noteUnfinished } = await import("../../src/core/unfinished.ts");
  beginUnfinished(s.w.cwd, s.file);
  for (const f of before.keys()) if (f.endsWith(".jsonl")) noteUnfinished(s.w.cwd, { log: `data/${f.split(path.sep).join("/")}` });
  noteUnfinished(s.w.cwd, { log: "data/ops/../persons/P0001.json" });
  noteUnfinished(s.w.cwd, { was: "data/persons/P0001.json", content: "{}" });
  await s.w.ok(["status"]);
  assert.deepEqual(s.files(), before);
  s.w.cleanup();
});
