// A large write ended by force whose note is damaged or a newer strom's, what somebody changed of it meanwhile, and the
// half written copies it left: nothing passed over in silence, nothing of anybody else's taken.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { ended, type Ended } from "./write-ended.helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const aside = (s: Ended) => fs.readdirSync(path.join(s.w.cwd, ".strom")).filter((n) => /^unfinished-.+\.jsonl$/u.test(n));

const damaged = (note: string) => {
  const firstLog = note.indexOf('{"log"');
  return [
    ["empty", "", "unread"],
    ["cut in its head", note.slice(0, 20), "unread"],
    ["cut in its first log", note.slice(0, firstLog + 30), "unread"],
    ["cut before its first log", note.slice(0, firstLog), "unread"],
    ["damaged in the middle", `${note.slice(0, firstLog)}\0\0\0\n${note.slice(firstLog)}`, "unread"],
    ["of a newer strom", note.replace('"v":1', '"v":2'), "newer"],
  ] as const;
};

test("its note damaged, or of a newer strom: said, nothing taken back in silence", opts, async () => {
  const s = await ended();
  const left = s.files();
  for (const [how, text, why] of damaged(fs.readFileSync(s.note, "utf8"))) {
    fs.writeFileSync(s.note, text);
    assert.equal((await s.w.ok(["status", "--json"])).json.unfinished?.held, why, how);
    assert.deepEqual(s.files(), left, `${how}: nobody gone`);
    assert.equal(fs.readFileSync(s.note, "utf8"), text, `${how}: the note as it was`);
  }
  const status = await s.w.ok(["status"]);
  assert.match(status.out, /teď ho nejde vrátit: nic se nesmazalo/u);
  assert.match(status.out, /strom update/u);
  assert.doesNotMatch(status.out, /v pořádku/u);
  s.w.cleanup();
});

test("over a note it cannot go by no second large write begins; other work goes on, strom repair settles it", opts, async () => {
  const s = await ended();
  const left = s.files();
  const note = fs.readFileSync(s.note, "utf8");
  for (const [how, text, why] of damaged(note).filter(([how]) => how === "empty" || how === "of a newer strom")) {
    fs.writeFileSync(s.note, text);
    const second = await s.w.run(["sync", s.file, "--apply"]);
    assert.notEqual(second.code, 0, how);
    assert.match(second.err, /předchozí velký zápis skončil v půli/u);
    assert.match(second.err, why === "newer" ? /strom update/u : /strom repair/u);
    assert.deepEqual(s.files(), left, `${how}: nobody twice, nobody gone`);
  }
  // work goes on over it, said with each write; strom repair saves the records as they are, the note put by, never deleted
  const added = await s.w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
  assert.match(added.out, /cannot be taken back now: nothing was deleted/u);
  assert.match((await s.w.ok(["repair"])).out, /nothing of it waits unsaved/u);
  assert.equal(fs.existsSync(s.note), false);
  assert.equal(fs.readFileSync(path.join(s.w.cwd, ".strom", aside(s)[0]!), "utf8"), note.replace('"v":1', '"v":2'));
  assert.match((await s.w.ok(["status"])).out, /v pořádku/u);
  for (const f of left.keys()) assert.ok(s.files().has(f), f);
  await s.w.ok(["sync", s.file, "--apply"]);
  await s.w.ok(["check"]);
  s.w.cleanup();
});

test("only its last line cut (the computer switched off): the lines before it are gone by, all of it taken back", opts, async () => {
  const s = await ended();
  for (const tail of ['{"was":"data/pers', '{"who', "\0\0\0\0"]) {
    s.again();
    fs.appendFileSync(s.note, tail);
    assert.match((await s.w.ok(["status"])).out, /was taken back/u);
    assert.deepEqual(s.files(), s.before);
    assert.equal(fs.existsSync(s.note), false);
  }
  s.w.cleanup();
});

test("a damaged note with nothing unsaved stops nothing (an agent may write in .strom)", opts, async () => {
  const s = await ended();
  await s.w.ok(["status"]);
  for (const text of ["nothing of it\n", '{"v":7}\n', "{"]) {
    fs.writeFileSync(s.note, text);
    await s.w.ok(["person", "add", "Žofie /Lhotáková/", "--sex", "F"]);
    assert.equal(fs.existsSync(s.note), false);
  }
  await s.w.ok(["sync", s.file, "--apply"]);
  s.w.cleanup();
});

test("the copy in inputs/ somebody changed since stays, also when the same file is written again; an unchanged one goes", opts, async () => {
  const s = await ended();
  const dir = path.join(s.w.cwd, "inputs");
  const had = new Set(s.git("ls-files", "inputs").split("\n").map((f) => path.basename(f)));
  const copy = fs.readdirSync(dir).find((f) => f.endsWith("-larger.ged") && !had.has(f))!;
  await s.w.ok(["status"]);
  assert.equal(fs.existsSync(path.join(dir, copy)), false, "its own, as it wrote it");
  s.again();
  fs.appendFileSync(path.join(dir, copy), "0 NOTE Žofie z Lhoty\n");
  const mine = fs.readFileSync(path.join(dir, copy), "utf8");
  const said = await s.w.ok(["status"]);
  assert.match(said.out, /was taken back/u);
  assert.ok(said.out.includes(`The copy changed since stays: inputs/${copy}.`), said.out);
  assert.deepEqual(s.files(), s.before);
  assert.equal(fs.readFileSync(path.join(dir, copy), "utf8"), mine);
  await s.w.ok(["sync", s.file, "--apply"]);
  assert.equal(fs.readFileSync(path.join(dir, copy), "utf8"), mine, "never written over");
  assert.equal(s.count(), 630);
  await s.w.ok(["check"]);
  s.w.cleanup();
});

test("the half written copies it left go, whoever took it back half way too; nobody else's", opts, async () => {
  const s = await ended();
  const at = (rel: string) => path.join(s.w.cwd, "data", ...rel.split("/"));
  const taker = 4_000_001;
  // (two of the people it wrote)
  const [one, two] = [...s.files().keys()].filter((f) => /^persons.P\d+\.json$/u.test(f) && !s.before.has(f)).map((f) => path.basename(f));
  const own = [`persons/.${one}.${s.pid}.0a1b2c3d.tmp`, `._counters.json.${s.pid}.0a1b2c3d.tmp`, `persons/.${two}.${taker}.0a1b2c3d.tmp`, `persons/${two}.${s.pid}.undo.tmp`];
  const others = [`persons/.${one}.4000002.0a1b2c3d.tmp`, `persons/.Žofie.txt.${s.pid}.0a1b2c3d.tmp`, `persons/P0010.${s.pid}.tmp`, "persons/mine.tmp"];
  const { noteUnfinished } = await import("../../src/core/unfinished.ts");
  noteUnfinished(s.w.cwd, { taker });
  for (const f of [...own, ...others]) fs.writeFileSync(at(f), "{");
  assert.match((await s.w.ok(["status"])).out, /was taken back/u);
  assert.deepEqual(own.filter((f) => fs.existsSync(at(f))), []);
  assert.deepEqual(others.filter((f) => !fs.existsSync(at(f))), []);
  s.w.cleanup();
});
