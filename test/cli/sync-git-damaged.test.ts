// A file from the Strom app read over a research whose git history is damaged (an object of it missing, cut, or another
// put in its place): said in words with the person's way — never git's English nor whatever the export failed of — and
// nothing of the research is changed.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { World } from "../helpers.ts";
import { opts } from "./sync.helpers.ts";

const git = (w: World, ...args: string[]) => execFileSync("git", args, { cwd: w.cwd, encoding: "utf8" }).trim();

/** Every file of data/ with its content. */
function dataOf(w: World): Record<string, string> {
  const dir = path.join(w.cwd, "data");
  const files = (fs.readdirSync(dir, { recursive: true }) as string[]).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort();
  return Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")]));
}

async function world(t: { after: (f: () => void) => void }): Promise<{ w: World; ged: string; given: string }> {
  const w = new World();
  t.after(() => w.cleanup());
  const { ged, given } = await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F"]); // P2
    const ged = path.join(w.dir, "strom.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
    const given = git(w, "rev-parse", "HEAD");
    // the research went on since the file was given
    await w.ok(["note", "add", "P1", "Křtěn ve Lhotě"]);
    fs.writeFileSync(ged, fs.readFileSync(ged, "utf8").replace("1 SEX F", "1 SEX F\n1 NOTE Připsáno ve Lhotě"));
    return { ged, given };
  });
  return { w, ged, given };
}

type Hurt = "missing" | "cut" | "other";
/** An object of the history hurt; what puts it back. */
function hurt(w: World, object: string, how: Hurt): { file: string; back: () => void } {
  const file = `.git/objects/${object.slice(0, 2)}/${object.slice(2)}`;
  const at = path.join(w.cwd, file);
  const good = fs.readFileSync(at);
  fs.chmodSync(at, 0o644);
  if (how === "missing") fs.rmSync(at);
  else fs.writeFileSync(at, how === "cut" ? good.subarray(0, good.length >> 1) : zlib.deflateSync(Buffer.from("blob 2\0{}")));
  return { file, back: () => fs.writeFileSync(at, good) };
}

const ENGLISH = /Cannot read|undefined|git status|write-tree|fatal|bad object|no id/u;

async function refused(w: World, args: string[], way: RegExp): Promise<void> {
  const before = dataOf(w);
  const said = await w.run(args);
  assert.equal(said.code, 1, said.out + said.err);
  assert.match(said.err, /historie \(git\) výzkumu je poškozená: nic se nezapsalo/u);
  assert.match(said.err, way);
  assert.doesNotMatch(said.err, ENGLISH);
  assert.equal((await w.run([...args, "--json"])).json.code, "tree.git-damaged");
  assert.deepEqual(dataOf(w), before);
}

test("sync over a damaged history: the last commit missing or damaged is said with the way to accept the research", opts, async (t) => {
  const { w, ged } = await world(t);
  for (const how of ["missing", "cut", "other"] as Hurt[]) {
    const { back } = hurt(w, git(w, "rev-parse", "HEAD"), how);
    await refused(w, ["sync", ged, "--apply"], /strom seal accept/u);
    back();
  }
  await w.ok(["sync", ged, "--apply"]);
});

test("sync over a damaged history: one object of it is named, put back the file is taken in", opts, async (t) => {
  const { w, ged, given } = await world(t);
  const named = (file: string) => new RegExp(`${file.replace(/\./gu, "\\.")}[\\s\\S]*ze zálohy`, "u");
  for (const [object, how, args] of [
    // the state the file was given of: read, but not what was written then
    [git(w, "rev-parse", `${given}:data/persons/P0001.json`), "other", ["sync", ged]],
    [git(w, "rev-parse", `${given}:strom.json`), "other", ["sync", ged]],
    // a record as it is now: the write cannot be committed without it
    [git(w, "rev-parse", "HEAD:data/persons/P0001.json"), "missing", ["sync", ged, "--apply"]],
  ] as [string, Hurt, string[]][]) {
    const { file, back } = hurt(w, object, how);
    await refused(w, args, named(file));
    back();
  }
  await w.ok(["sync", ged, "--apply"]);
  assert.match((await w.ok(["person", "show", "P2"])).out, /Připsáno ve Lhotě/u);
});
