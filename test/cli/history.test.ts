// The research's history packed (git gc) once it has grown, nobody at work: nothing of the research removed, git fsck
// before and after, what it finds wrong only said (strom doctor); a packing cut short leaves the history readable.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit };
const CLI = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");

const loose = (cwd: string) => Number(/^count: (\d+)$/m.exec(execFileSync("git", ["count-objects", "-v"], { cwd, encoding: "utf8" }))![1]);
const fsckOk = (cwd: string) => spawnSync("git", ["fsck", "--no-progress", "--no-dangling"], { cwd }).status === 0;

async function grown(): Promise<World> {
  const w = new World();
  await w.ready("grown", async () => {
    await w.withTree("Novákovi");
    for (const n of ["Jan", "Josef", "Marie"]) await w.ok(["person", "add", `${n} /Novák/`]);
  });
  return w;
}

test("strom compact: below the threshold nothing; past it the history packed, logged with .git before and after, the research whole", opts, async () => {
  const w = await grown();
  assert.match((await w.ok(["compact"])).out, /Historie rodokmenu je malá/);
  assert.ok(loose(w.cwd) > 0);
  w.env.STROM_COMPACT_MB = "0";
  const r = await w.ok(["compact", "--json"]);
  assert.equal(r.json.done, true, JSON.stringify(r.json));
  assert.equal(loose(w.cwd), 0, "packed");
  assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "tidy.log"), "utf8"), /history packed: \.git [\d.]+ [kM]B → [\d.]+ [kM]B \(loose [\d.]+ [kM]B\), git fsck ok before and after/);
  assert.match((await w.ok(["check"])).out, /^ok/);
  assert.equal((await w.ok(["person", "list", "--json"])).json.total, 3);
  // doctor: how much the history takes
  const doc = (await w.run(["doctor", "--json"])).json.checks.find((c: { name: string }) => c.name === "history");
  assert.equal(doc.status, "ok");
  w.cleanup();
});

test("git packing the history by itself (gc --auto after a large write) is nothing wrong: packed another time, strom doctor says nothing of it — nor of what an older strom noted so", opts, async () => {
  const w = await grown();
  w.env.STROM_COMPACT_MB = "0";
  // git's own lock of a gc at work: a live process of this computer
  fs.writeFileSync(path.join(w.cwd, ".git", "gc.pid"), `${process.pid} ${os.hostname()}`);
  const r = await w.ok(["compact", "--json"]);
  assert.deepEqual([r.json.done, r.json.why], [false, "busy"], JSON.stringify(r.json));
  assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "tidy.log"), "utf8"), /git is packing it by itself/);
  const history = async () => (await w.run(["doctor", "--json"])).json.checks.find((c: { name: string }) => c.name === "history");
  assert.equal((await history()).status, "ok");
  const state = path.join(w.cwd, ".strom", "compact.json");
  const noted = (error: string) => fs.writeFileSync(state, JSON.stringify({ at: new Date().toISOString(), ok: false, before: 1, error, stage: "gc" }));
  noted("fatal: gc is already running on machine 'lhota' pid 1 (use --force if not)");
  assert.equal((await history()).status, "ok");
  noted("fatal: unable to write new packfile");
  assert.equal((await history()).status, "warn", "a real one is said");
  w.cleanup();
});

test("a history git fsck finds wrong is not packed, nothing put right: said by strom doctor", opts, async () => {
  const w = await grown();
  // one object of the history damaged
  const objects = path.join(w.cwd, ".git", "objects");
  const dir = fs.readdirSync(objects).find((d) => /^[0-9a-f]{2}$/.test(d))!;
  const file = path.join(objects, dir, fs.readdirSync(path.join(objects, dir))[0]!);
  fs.chmodSync(file, 0o644);
  fs.writeFileSync(file, "broken");
  w.env.STROM_COMPACT_MB = "0";
  const r = await w.run(["compact", "--json"]);
  assert.equal(r.json.why, "fsck", JSON.stringify(r.json));
  assert.equal(fs.readFileSync(file, "utf8"), "broken", "nothing put right");
  const doc = (await w.run(["doctor", "--json"])).json.checks.find((c: { name: string }) => c.name === "history");
  assert.equal(doc.status, "warn");
  assert.match(doc.detail, /Novákovi: kontrola historie našla chybu/);
  w.cleanup();
});

test("a packing cut short (killed) leaves the history readable and the research writable", opts, async () => {
  const w = await grown();
  // many loose objects: a packing that takes a while
  const input = Array.from({ length: 4000 }, (_, i) => `blob ${i} ${"x".repeat(200)}`);
  const dir = path.join(w.dir, "blobs");
  fs.mkdirSync(dir);
  input.forEach((t, i) => fs.writeFileSync(path.join(dir, `${i}.txt`), t));
  execFileSync("git", ["hash-object", "-w", "--stdin-paths"], { cwd: w.cwd, input: input.map((_, i) => path.join(dir, `${i}.txt`)).join("\n") });
  for (const ms of [30, 150, 400]) {
    const child = spawn(process.execPath, [CLI, "compact", "--now"], { cwd: w.cwd, env: { ...w.env }, stdio: "ignore" });
    await new Promise((ok) => setTimeout(ok, ms));
    child.kill("SIGKILL");
    await new Promise((ok) => child.on("exit", ok));
    assert.ok(fsckOk(w.cwd), `readable after a kill at ${ms} ms`);
  }
  assert.match((await w.ok(["check"])).out, /^ok/);
  await w.ok(["person", "add", "Anna /Nováková/"]);
  assert.equal((await w.ok(["person", "list", "--json"])).json.total, 4);
  w.cleanup();
});

// found on Windows 2026-12-22: each packing that gave way to a write left its tmp_pack_* (60–75 MB on a large research),
// removed by git's own gc only after two weeks. A stand-in git (sh): its gc leaves what an ended one leaves.
test("a packing that gives way to a write leaves none of its temporary files; another's, a pack's and the history stay", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = await grown();
  const objects = path.join(w.cwd, ".git", "objects");
  const pack = path.join(objects, "pack");
  const info = path.join(objects, "info");
  for (const d of [pack, info]) fs.mkdirSync(d, { recursive: true });
  // there before the packing: not its own
  const others = ["tmp_pack_other", "tmp_idx_other"].map((f) => path.join(pack, f));
  for (const f of others) fs.writeFileSync(f, "x");
  const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  const slow = path.join(w.dir, "slow-git");
  const atGc = path.join(w.dir, "at-gc");
  const own = ["tmp_pack_a1", "tmp_idx_a1", "tmp_rev_a1", ".tmp-77-pack-0a1b.pack"];
  const kept = [".tmp-77-pack-0a1b.idx", "pack-0a1b.keep"];
  // one more written as it ends: git is waited for
  fs.writeFileSync(
    slow,
    `#!/bin/sh\nif [ "$1" = "gc" ]; then\n  trap 'echo x > "${pack}/tmp_pack_late"; exit 1' TERM\n  for f in ${[...own, ...kept].join(" ")}; do echo x > "${pack}/$f"; done\n  echo x > "${info}/tmp_graph_a1"\n  : > "${atGc}"\n  i=0; while [ $i -lt 600 ]; do sleep 0.1; i=$((i+1)); done\nfi\nexec "${real}" "$@"\n`,
    { mode: 0o755 },
  );
  const child = spawn(process.execPath, [CLI, "compact", "--now", "--json"], { cwd: w.cwd, env: { ...w.env, STROM_GIT: slow }, stdio: ["ignore", "pipe", "ignore"] });
  let out = "";
  child.stdout!.on("data", (d: Buffer) => (out += d.toString("utf8")));
  const ended = new Promise((ok) => child.on("close", ok));
  try {
    for (let i = 0; i < 600 && !fs.existsSync(atGc); i++) await new Promise((ok) => setTimeout(ok, 50));
    assert.ok(fs.existsSync(atGc), "the packing is at its gc");
    await w.ok(["person", "add", "Žofie /Lhotáková/"]);
    await ended;
  } finally {
    if (child.exitCode === null) child.kill("SIGKILL");
  }
  assert.equal(JSON.parse(out).why, "yielded", out);
  const left = fs.readdirSync(pack);
  assert.deepEqual(left.filter((f) => /^\.?tmp/.test(f)).sort(), [".tmp-77-pack-0a1b.idx", "tmp_idx_other", "tmp_pack_other"]);
  assert.ok(left.includes("pack-0a1b.keep"), "a pack's own file stays");
  assert.ok(!fs.existsSync(path.join(info, "tmp_graph_a1")));
  assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "tidy.log"), "utf8"), /while git gc packed \(its temporary files removed\)/);
  assert.ok(fsckOk(w.cwd), "the history whole");
  // the next packing goes through, the other's files still there
  assert.equal((await w.ok(["compact", "--now", "--json"])).json.done, true);
  assert.equal(loose(w.cwd), 0, "packed");
  for (const f of others) assert.ok(fs.existsSync(f), f);
  assert.match((await w.ok(["check"])).out, /^ok/);
  assert.equal((await w.ok(["person", "list", "--json"])).json.total, 4);
  w.cleanup();
});

// 1222: a git ended between giving a new pack its name and giving it its index left the pack for good (+331 MB)
test("a pack left without its index is removed by the next packing, the history whole; one just written, one kept, one beside a list of packs and everything a broken history has stay", opts, async () => {
  const w = await grown();
  assert.equal((await w.ok(["compact", "--now", "--json"])).json.done, true);
  const dir = path.join(w.cwd, ".git", "objects", "pack");
  const real = fs.readdirSync(dir).find((f) => /^pack-.*\.pack$/.test(f))!;
  const name = (c: string) => `pack-${c.repeat(40)}`;
  const hourAgo = new Date(Date.now() - 2 * 3_600_000);
  const put = (file: string, old = true) => {
    fs.copyFileSync(path.join(dir, real), path.join(dir, file));
    fs.chmodSync(path.join(dir, file), 0o644);
    if (old) fs.utimesSync(path.join(dir, file), hourAgo, hourAgo);
  };
  const there = () => fs.readdirSync(dir);
  const packed = async () => assert.equal((await w.ok(["compact", "--now", "--json"])).json.done, true);
  put(`${name("a")}.pack`);
  put(`${name("a")}.rev`);
  put(`${name("b")}.pack`, false);
  put(`${name("c")}.pack`);
  fs.writeFileSync(path.join(dir, `${name("c")}.keep`), "");
  // a list of packs may name one: nothing taken
  const list = path.join(dir, "multi-pack-index.d");
  fs.mkdirSync(list);
  await packed();
  assert.ok(there().includes(`${name("a")}.pack`), "beside a list of packs");
  fs.rmSync(list, { recursive: true });
  await packed();
  assert.deepEqual(there().filter((f) => /^pack-([abc])\1{39}\./.test(f)).sort(), [`${name("b")}.pack`, `${name("c")}.keep`, `${name("c")}.pack`]);
  assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "tidy.log"), "utf8"), /a pack left without its index by a git ended before removed \([\d.]+ [kM]B\)/);
  assert.ok(fsckOk(w.cwd));
  assert.equal((await w.ok(["person", "list", "--json"])).json.total, 3);
  // the history's own pack without its index: something needs it — the check fails, it stays
  const own = there().filter((f) => f.endsWith(".idx"));
  assert.equal(own.length, 1);
  const pack = own[0]!.replace(/\.idx$/, ".pack");
  fs.renameSync(path.join(dir, own[0]!), path.join(w.dir, "kept.idx"));
  fs.utimesSync(path.join(dir, pack), hourAgo, hourAgo);
  await w.run(["compact", "--now", "--json"]);
  assert.ok(there().includes(pack), "never what the history needs");
  fs.renameSync(path.join(w.dir, "kept.idx"), path.join(dir, own[0]!));
  assert.ok(fsckOk(w.cwd));
  w.cleanup();
});

test("packed in the background once the history has grown: after a family tree written", opts, async () => {
  const w = await grown();
  w.env.STROM_COMPACT_MB = "0";
  const ged = path.join(w.dir, "tree.ged");
  fs.writeFileSync(ged, ["0 HEAD", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8", "0 @I1@ INDI", "1 NAME Karel /Dvořák/", "0 TRLR", ""].join("\n"));
  await w.ok(["sync", ged, "--apply", "--force"]);
  const log = path.join(w.cwd, ".strom", "tidy.log");
  for (let i = 0; i < 100 && !(fs.existsSync(log) && /history packed/.test(fs.readFileSync(log, "utf8"))); i++) await new Promise((ok) => setTimeout(ok, 100));
  assert.match(fs.readFileSync(log, "utf8"), /history packed/);
  w.cleanup();
});
