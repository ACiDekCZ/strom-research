// Going between the beta and the releases never loses a research (Milan, 2026-10-07): before another channel or an
// older version, every research and the settings are backed up — by strom update before it installs, else by the
// first run of the other version; a backup that cannot be made switches nothing. A research a newer strom wrote is
// never opened by an older one: said why, and the way on.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile, until } from "../helpers.ts";
import { VERSION } from "../../src/core/tree.ts";
import { backupFor, type BackupRecord } from "../../src/core/backup.ts";
import { UI } from "../../src/cli/ui.ts";
import { catalog } from "../../src/core/phrases.ts";

const cfgOf = (w: World) => path.join(w.env.STROM_CONFIG_DIR!, "config.json");
const config = (w: World) => readJsonFile(cfgOf(w));
const setConfig = (w: World, values: Record<string, unknown>) => fs.writeFileSync(cfgOf(w), JSON.stringify({ ...config(w), ...values }));
const gitLog = (dir: string) => spawnSync("git", ["log", "--format=%H %s"], { cwd: dir, encoding: "utf8" }).stdout;

/** A research with people, a source, a file of the family and its history; a second one named in another script. */
async function research(w: World): Promise<{ tree: string; other: string }> {
  const tree = await w.withTree("Novákovi");
  await w.ok(["person", "add", "Jan /Novák/", "--born", "1905"]);
  await w.ok(["source", "add", "Křestní zápis", "--kind", "baptism"]);
  const letter = path.join(w.dir, "dopis.txt");
  fs.writeFileSync(letter, "Děda byl mlynář v čp. 12\n");
  await w.ok(["intake", letter]);
  // a link inside the research stays a link (never followed)
  fs.symlinkSync("../data", path.join(tree, "notes", "odkaz"));
  await w.ok(["init", "Иванов"]);
  const other = fs.readdirSync(w.home).find((n) => n !== "Novákovi" && fs.existsSync(path.join(w.home, n, "strom.json")))!;
  return { tree, other: path.join(w.home, other) };
}

/** Every file of a folder with its content's hash (links by their target). */
function snapshot(dir: string, skip: (rel: string) => boolean = () => false): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (p: string) => {
    const rel = path.relative(dir, p);
    if (rel && skip(rel)) return;
    const st = fs.lstatSync(p);
    if (st.isSymbolicLink()) out[rel] = `-> ${fs.readlinkSync(p)}`;
    else if (st.isDirectory()) for (const n of fs.readdirSync(p)) walk(path.join(p, n));
    else out[rel] = crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  };
  walk(dir);
  return out;
}

test("an older version than the one that ran last: the first run backs every research up (whole, with its history) and the settings, says where, once", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const { tree, other } = await research(w);
  // the last strom here was a newer one (a beta): this one is older
  setConfig(w, { lastVersion: "99.0.0-beta.3", lastChannel: "beta" });
  w.env.STROM_CHANNEL = "beta";
  // a shared image (an original of the app, a scan): kept by its content in the shared folder
  const shared = (config(w).shared as string | undefined) ?? path.join(w.home, "shared");
  const image = path.join(shared, "media", "ab", "ab".padEnd(64, "0"));
  fs.mkdirSync(path.dirname(image), { recursive: true });
  fs.writeFileSync(image, "obrázek");
  const before = gitLog(tree);
  const r = await w.ok(["status"], { cwd: tree });
  const made = config(w).backups;
  assert.equal(made.length, 1);
  const dir: string = made[0].path;
  assert.equal(path.dirname(dir), path.join(w.home, "backups"));
  assert.match(path.basename(dir), new RegExp(`^\\d{4}-\\d\\d-\\d\\d-\\d{6} 99\\.0\\.0-beta\\.3 to ${VERSION.replace(/\./g, "\\.")}$`));
  assert.match(r.err, /Záloha před přechodem z 99\.0\.0-beta\.3 na /);
  assert.ok(r.err.includes(dir), "the path said");
  // the research whole: its history the same, its records, the family's file, the link as a link
  const copy = path.join(dir, "trees", "Novákovi");
  assert.equal(gitLog(copy), before);
  assert.deepEqual(snapshot(copy), snapshot(tree, (rel) => rel === path.join(".strom", "tree.lock")));
  assert.equal(fs.readlinkSync(path.join(copy, "notes", "odkaz")), "../data");
  assert.ok(fs.readdirSync(path.join(copy, "inputs")).some((n) => n !== ".gitkeep"), "the family's file");
  // the other research by its own folder name, byte for byte (never normalized)
  assert.ok(fs.readdirSync(path.join(dir, "trees")).includes(path.basename(other)));
  assert.equal(gitLog(path.join(dir, "trees", path.basename(other))), gitLog(other));
  // the settings with the seal keys; what is inside said in the person's language
  assert.equal(readJsonFile(path.join(dir, "settings", "config.json")).home, w.home);
  assert.deepEqual(fs.readdirSync(path.join(dir, "settings")).sort(), fs.readdirSync(w.env.STROM_CONFIG_DIR!).filter((n) => !n.endsWith(".lock")).sort());
  // the shared folder too, its image linked: the same file, no room taken twice (spec 017, M3)
  const linked = path.join(dir, "shared", "media", "ab", path.basename(image));
  assert.equal(fs.statSync(linked).ino, fs.statSync(image).ino);
  assert.deepEqual(made[0].media, { files: 1, bytes: Buffer.byteLength("obrázek"), how: "linked" });
  const readme = fs.readFileSync(path.join(dir, "README.txt"), "utf8");
  assert.match(readme, /- shared: sdílená složka – .*: 1 obrázek \(1 kB\), propojené: tytéž soubory/);
  assert.doesNotMatch(readme, /Není uvnitř/);
  assert.equal(config(w).lastVersion, VERSION);
  // the next run: no other backup
  const again = await w.ok(["status"], { cwd: tree });
  assert.doesNotMatch(again.err, /Záloha/);
  assert.equal(config(w).backups.length, 1);
  // strom doctor says where the last one is (a month)
  assert.ok((await w.run(["doctor"])).out.includes(dir));
  w.cleanup();
});

test("another channel than last time (a beta, now the releases): the same backup, for an agent as JSON on stderr", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/"]);
  setConfig(w, { lastVersion: VERSION, lastChannel: "beta" });
  w.env.STROM_CHANNEL = "stable";
  const r = await w.ok(["person", "list", "--json"]);
  assert.ok(Array.isArray(r.json) || typeof r.json === "object", "stdout stays the command's JSON");
  const said = JSON.parse(r.err.trim().split("\n").find((l) => l.startsWith("{\"backup\""))!);
  assert.equal(said.backup.path, config(w).backups[0].path);
  assert.match(path.basename(said.backup.path), new RegExp(`${VERSION.replace(/\./g, "\\.")} beta to ${VERSION.replace(/\./g, "\\.")} stable$`));
  assert.deepEqual([config(w).backups[0].fromChannel, config(w).backups[0].toChannel], ["beta", "stable"]);
  assert.equal(config(w).lastChannel, "stable");
  assert.ok(fs.existsSync(path.join(said.backup.path, "trees", "Novákovi", ".git")));
  assert.doesNotMatch((await w.ok(["person", "list"])).err, /Záloha/, "made once");
  w.cleanup();
});

test("a config of a strom from before the channels (a version, no channel) was the releases': the beta's first run backs up, says where; a newer release makes none", { skip: !hasGit }, async () => {
  const w = new World();
  const tree = await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/"]);
  const { lastChannel: _c, ...old } = config(w);
  fs.writeFileSync(cfgOf(w), JSON.stringify({ ...old, lastVersion: "1.12.1" }));
  // the release after it: an upgrade on the same channel, nothing to back up
  w.env.STROM_CHANNEL = "stable";
  const stable = await w.ok(["status"], { cwd: tree });
  assert.doesNotMatch(stable.err, /Záloha/);
  assert.equal(config(w).backups, undefined);
  assert.equal(config(w).lastChannel, "stable");
  // the same config, the beta installed over it: backed up before anything
  fs.writeFileSync(cfgOf(w), JSON.stringify({ ...old, lastVersion: "1.12.1" }));
  w.env.STROM_CHANNEL = "beta";
  const r = await w.ok(["person", "add", "Marie /Nováková/"], { cwd: tree });
  const made = config(w).backups;
  assert.equal(made.length, 1);
  assert.deepEqual([made[0].from, made[0].to, made[0].fromChannel, made[0].toChannel], ["1.12.1", VERSION, "stable", "beta"]);
  assert.match(r.err, /Záloha před přechodem z 1\.12\.1/);
  assert.ok(r.err.includes(made[0].path), "the path said");
  // made before the write: the copy has no Marie
  assert.doesNotMatch(gitLog(path.join(made[0].path, "trees", "Novákovi")), /Nováková/);
  assert.equal(config(w).lastChannel, "beta");
  w.cleanup();
});

test("a backup that cannot be made switches nothing: no research opened for writing, none migrated; reading, doctor and help go on; made at the next run", { skip: !hasGit || process.platform === "win32" || process.getuid?.() === 0 }, async () => {
  const w = new World();
  const tree = await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/"]);
  setConfig(w, { lastVersion: "99.0.0", lastChannel: "stable" });
  const before = snapshot(tree);
  // the home cannot take a backup folder
  fs.chmodSync(w.home, 0o555);
  try {
    const add = await w.run(["person", "add", "Marie /Nováková/"]);
    assert.equal(add.code, 6);
    assert.match(add.err, /Zálohu před přechodem z 99\.0\.0 na .* se nepodařilo vytvořit/);
    assert.match(add.err, /strom update --channel stable/);
    // a refused write is no full disk (found on Windows: EPERM in an agent's sandbox, and "free room on the disk")
    // no agent runs it: no agent's sandbox named (as in English and German)
    assert.match(add.err, /→ Zápis do .* je odepřen: vybrat složku, do které lze zapisovat, pak spustit strom znovu – nebo se vrátit: strom update --channel stable/);
    assert.doesNotMatch(add.err, /sandbox/);
    assert.doesNotMatch(add.err, /místo na disku/);
    const json = await w.run(["person", "add", "Marie /Nováková/", "--json"]);
    assert.equal(json.code, 6);
    assert.equal(json.json.code, "backup.failed");
    assert.doesNotMatch(json.json.hint, /room on the disk/);
    const agent = await w.run(["person", "add", "Marie /Nováková/"], { env: { CODEX_SANDBOX: "seatbelt" } });
    assert.match(agent.err, /→ writing into .* was refused — run this strom command outside the agent's sandbox/);
    assert.match((await w.run(["doctor"])).out, /Zápis do .* je odepřen/);
    assert.equal((await w.run(["chat"])).code, 6, "no work started");
    // reading goes on
    assert.match((await w.ok(["person", "list"])).out, /Jan Novák/);
    assert.equal((await w.run(["doctor"])).code === 6, false);
    assert.match((await w.run(["doctor"])).out, /se nepodařilo vytvořit/);
    await w.ok(["help"]);
    assert.deepEqual(snapshot(tree), before, "nothing of the research written");
    assert.equal(config(w).lastVersion, "99.0.0", "the change is still to come");
    assert.equal(config(w).backups, undefined);
    assert.deepEqual(fs.readdirSync(w.home).filter((n) => n === "backups"), []);
  } finally {
    fs.chmodSync(w.home, 0o755);
  }
  // room again: the next run makes it, and writes
  const ok = await w.ok(["person", "add", "Marie /Nováková/"]);
  assert.match(ok.err, /Záloha před přechodem z 99\.0\.0/);
  assert.equal(config(w).backups.length, 1);
  w.cleanup();
});

test("a research a newer strom wrote (a beta's schema) is never opened: who wrote it, kept untouched, back to the beta, the backup — strom, status, a write and the bridge leave it byte for byte", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const tree = await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/"]);
  // the bridge the app follows, running before the beta's data came
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    // a backup made before (the beta's first run), and the beta's data
    setConfig(w, { backups: [{ at: new Date().toISOString(), from: VERSION, to: "9.9.0-beta.1", fromChannel: "stable", toChannel: "beta", path: path.join(w.home, "backups", "x"), bytes: 1 }] });
    const file = path.join(tree, "strom.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), schema: 99, migratedWith: "9.9.0-beta.1" }, null, 2) + "\n");
    // git's own maintenance after a commit (detached where git runs it so, as on Linux) would write into .git while the
    // snapshot below reads it; strom commits by plumbing and never starts it
    spawnSync("git", ["-c", "maintenance.auto=false", "commit", "-qam", "Data brought to schema 99"], { cwd: tree });
    const skip = (rel: string) => rel.startsWith(path.join(".strom", "live"));
    const before = snapshot(tree, skip);
    for (const args of [[], ["status"], ["person", "add", "Marie /Nováková/"], ["person", "add", "Marie /Nováková/", "--json"]]) {
      const r = await w.run(args, { cwd: tree });
      assert.notEqual(r.code, 0, args.join(" "));
      if (args.includes("--json")) {
        assert.equal(r.json.code, "tree.newer.beta.backup");
        assert.match(r.json.message, /written by strom 9\.9\.0-beta\.1 .* this strom keeps it untouched/);
        assert.match(r.json.hint, /^go back to the beta: strom update --channel beta — or wait for the release of 9\.9\.0\nthe backup made before the switch: /);
      } else {
        assert.match(r.err, /Tento rodokmen zapsal strom 9\.9\.0-beta\.1, novější než tento strom .*nechává beze změny/, args.join(" "));
        assert.match(r.err, /→ Vrátit se k betě: strom update --channel beta – nebo počkat na vydání 9\.9\.0\n→ Záloha z doby před přechodem: .*backups/);
      }
      assert.deepEqual(snapshot(tree, skip), before, `${args.join(" ")}: nothing written`);
    }
    // the menu: said above it, the tree listed as locked, nothing opened
    const menu = await w.run(["menu"], { cwd: tree, tty: true, answers: ["1", "0", "0"] });
    assert.match(menu.out, /Tento rodokmen zapsal strom 9\.9\.0-beta\.1/);
    assert.match(menu.out, /Novákovi .* – zamčeno: zapsal strom 9\.9\.0-beta\.1/);
    assert.deepEqual(snapshot(tree, skip), before, "the menu: nothing written");
    // the bridge says it, and opens nothing
    const status = (await (await fetch(`${info.url}/status`)).json()) as { locked: { code: string; by: string; reason: string; way: string }; tree: { name: string } };
    assert.equal(status.locked.code, "tree.newer.beta.backup");
    assert.equal(status.locked.by, "9.9.0-beta.1");
    assert.match(status.locked.way, /strom update --channel beta/);
    assert.equal(status.tree.name, "Novákovi");
    assert.deepEqual(snapshot(tree, skip), before, "the bridge: nothing written");
    // a release that wrote it: strom update
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), migratedWith: "9.9.0" }, null, 2) + "\n");
    const plain = await w.run(["status", "--json"], { cwd: tree });
    assert.equal(plain.json.code, "tree.newer.backup");
    assert.match(plain.json.hint, /^strom update\n/);
  } finally {
    w.cleanup();
  }
});

test("strom update --channel stable: the running strom backs every research up before it installs anything", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const tree = await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/"]);
  // an installation of this strom, built from the sources, installed for the beta versions
  const root = path.join(w.dir, "inst");
  const app = path.join(root, "app");
  const repo = path.resolve(import.meta.dirname, "..", "..");
  const built = spawnSync(process.execPath, [path.join(repo, "node_modules", "typescript", "bin", "tsc"), "-p", path.join(repo, "tsconfig.build.json"), "--outDir", path.join(app, "dist")], { encoding: "utf8" });
  assert.equal(built.status, 0, built.stdout + built.stderr);
  fs.symlinkSync(path.join(repo, "assets"), path.join(app, "assets"));
  fs.writeFileSync(path.join(app, "package.json"), JSON.stringify({ name: "strom-research", version: VERSION, type: "module" }));
  fs.writeFileSync(path.join(root, "install.json"), JSON.stringify({ launchers: [], node: "26.9.0", version: VERSION, channel: "beta" }));
  // the release to go back to: an older one
  const release = path.join(w.dir, "release");
  const stage = path.join(w.dir, "stage", "app", "dist");
  fs.mkdirSync(stage, { recursive: true });
  fs.mkdirSync(release);
  fs.writeFileSync(path.join(stage, "cli.js"), "// 1.0.0\n");
  spawnSync("tar", ["-czf", path.join(release, "strom-app.tar.gz"), "app"], { cwd: path.join(w.dir, "stage") });
  const sha = crypto.createHash("sha256").update(fs.readFileSync(path.join(release, "strom-app.tar.gz"))).digest("hex");
  fs.writeFileSync(path.join(release, "SHASUMS256.txt"), `${sha}  strom-app.tar.gz\n`);
  fs.writeFileSync(path.join(release, "VERSION"), "1.0.0\n");
  fs.writeFileSync(path.join(release, "NODE_VERSION"), "26.9.0\n");
  setConfig(w, { lastVersion: VERSION, lastChannel: "beta" });
  // an installed strom reads the person's real home (never $HOME): isolated, it lists nothing in their settings
  const env = { ...w.env, STROM_DOWNLOAD_BASE: `file://${release}`, STROM_NODE_BASE: `file://${path.join(w.dir, "no-node")}`, STROM_UPDATES: "check", STROM_ISOLATED: "1" };
  const run = (args: string[], extra: Record<string, string> = {}) => spawnSync(process.execPath, [path.join(app, "dist", "cli.js"), ...args], { cwd: tree, env: { ...env, ...extra } as NodeJS.ProcessEnv, encoding: "utf8" });
  // no room for it: nothing installed
  fs.chmodSync(w.home, 0o555);
  try {
    const refused = run(["update", "--channel", "stable", "--yes", "--json"]);
    assert.equal(refused.status, 6, refused.stdout + refused.stderr);
    assert.equal(JSON.parse(refused.stdout).code, "backup.failed.update");
    assert.match(fs.readFileSync(path.join(app, "dist", "cli.js"), "utf8"), /main/, "the program as it was");
    assert.equal(readJsonFile(path.join(root, "install.json")).channel, "beta");
  } finally {
    fs.chmodSync(w.home, 0o755);
  }
  const r = run(["update", "--channel", "stable", "--yes", "--json"]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.version, "1.0.0");
  const made = config(w).backups;
  assert.equal(made.length, 1);
  assert.deepEqual([made[0].from, made[0].to, made[0].fromChannel, made[0].toChannel], [VERSION, "1.0.0", "beta", "stable"]);
  assert.equal(out.backup.path, made[0].path);
  assert.equal(gitLog(path.join(made[0].path, "trees", "Novákovi")), gitLog(tree));
  // installed after it: a version before 1.25 (no stromLayout in its package.json) the whole of it in app/, as it knows
  // the installer's folder; the channel the releases'
  assert.equal(fs.readFileSync(path.join(app, "dist", "cli.js"), "utf8"), "// 1.0.0\n");
  assert.equal(fs.existsSync(path.join(root, "app-1.0.0")), false);
  assert.equal("channel" in readJsonFile(path.join(root, "install.json")), false);
  assert.equal("app" in readJsonFile(path.join(root, "install.json")), false);
  w.cleanup();
});

test("the backup's own pieces: what strom makes again stays out, a lock of the settings too", { skip: !hasGit || process.platform === "win32" }, async () => {
  const { makeBackup } = await import("../../src/core/backup.ts");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-backup-"));
  const home = path.join(dir, "home");
  const tree = path.join(home, "Kovářoví"); // a combining mark kept as it is
  for (const d of [".strom/views", ".strom/excerpts", ".strom/fetch/x", ".strom/runs", ".strom/thumbs", ".strom/converted/0123abcd", "data"]) fs.mkdirSync(path.join(tree, d), { recursive: true });
  fs.writeFileSync(path.join(tree, ".strom", "views", "a.jpg"), "x");
  // the previews of the family's files and what was converted for reading: made again when asked (m-N1)
  fs.writeFileSync(path.join(tree, ".strom", "thumbs", `${"ab".repeat(32)}-256.jpg`), "preview");
  fs.writeFileSync(path.join(tree, ".strom", "converted", "0123abcd", "page-1.png"), "page");
  fs.writeFileSync(path.join(tree, ".strom", "views", "views.jsonl"), "{}\n");
  fs.writeFileSync(path.join(tree, ".strom", "excerpts", "b.png"), "x");
  fs.writeFileSync(path.join(tree, ".strom", "fetch", "x", "c"), "x");
  fs.writeFileSync(path.join(tree, ".strom", "runs", "N0001.log"), "log");
  // a lock left by a strom that is gone (the backup copies each research under its lock: one of nobody's is taken)
  const gone = spawnSync(process.execPath, ["-e", ""]).pid;
  fs.writeFileSync(path.join(tree, ".strom", "tree.lock"), JSON.stringify({ pid: gone, host: os.hostname(), at: new Date().toISOString(), owner: "strom" }));
  fs.writeFileSync(path.join(tree, "data", "person.jsonl"), "{}\n");
  const cfg = path.join(dir, "cfg");
  fs.mkdirSync(cfg);
  fs.writeFileSync(path.join(cfg, "config.json"), "{}");
  fs.writeFileSync(path.join(cfg, "config.json.lock"), "{}");
  const b = makeBackup({ home, env: { HOME: dir, STROM_CONFIG_DIR: cfg }, trees: [tree], transition: { from: "2.0.0", to: "1.0.0" }, readme: "README" });
  const copy = path.join(b.path, "trees", path.basename(tree));
  assert.ok(fs.existsSync(copy), "the name as it is");
  assert.deepEqual(Object.keys(snapshot(copy)).sort(), [".strom/runs/N0001.log", ".strom/views/views.jsonl", "data/person.jsonl"].map((p) => p.split("/").join(path.sep)));
  assert.deepEqual(fs.readdirSync(path.join(b.path, "settings")), ["config.json"]);
  assert.equal(b.bytes, "log".length + "{}\n".length * 2 + "{}".length);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("the research in the settings folder (an isolated installation's default) is backed up once, as a tree — never again as part of the settings, its backups never into themselves, the shared images and another folder of trees left out too", { skip: process.platform === "win32" }, async () => {
  const { makeBackup } = await import("../../src/core/backup.ts");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-backup-"));
  const cfg = path.join(dir, "cfg");
  const home = path.join(cfg, "Strom research");
  const tree = path.join(home, "Дворжáкови".normalize("NFD"));
  const trees = path.join(cfg, "jinde", "stromy");
  const other = path.join(trees, "Novákovi");
  const shared = path.join(cfg, "sdílené");
  for (const d of [path.join(tree, "data"), path.join(other, "data"), path.join(home, "backups", "older"), path.join(home, "shared"), shared]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(tree, "data", "person.jsonl"), "{}\n");
  fs.writeFileSync(path.join(other, "data", "person.jsonl"), "{}\n");
  fs.writeFileSync(path.join(home, "backups", "older", "x"), "old");
  fs.writeFileSync(path.join(home, "shared", "scan.jpg"), "img");
  fs.writeFileSync(path.join(shared, "scan2.jpg"), "img");
  fs.writeFileSync(path.join(cfg, "config.json"), "{}");
  fs.mkdirSync(path.join(cfg, "keys"));
  fs.writeFileSync(path.join(cfg, "keys", "seal.key"), "k");
  const b = makeBackup({ home, env: { HOME: dir, STROM_CONFIG_DIR: cfg }, trees: [tree, other], research: [trees, shared], transition: { from: "2.0.0", to: "1.0.0" }, readme: "README" });
  assert.ok(b.path.startsWith(path.join(home, "backups")));
  assert.deepEqual(Object.keys(snapshot(path.join(b.path, "settings"))).sort(), ["config.json", path.join("keys", "seal.key")]);
  assert.ok(fs.existsSync(path.join(b.path, "trees", path.basename(tree), "data", "person.jsonl")));
  assert.ok(fs.existsSync(path.join(b.path, "trees", "Novákovi", "data", "person.jsonl")));
  assert.equal(b.bytes, "{}\n".length * 2 + "{}".length + "k".length);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("the shared folder goes with the backup: its images linked (no room twice, kept whatever happens to the shared folder), its plugins and what waits copied, its cache, the pace of hosts and locks left out (spec 017, M3)", { skip: process.platform === "win32" }, async () => {
  const { makeBackup } = await import("../../src/core/backup.ts");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-backup-"));
  const home = path.join(dir, "Strom");
  const tree = path.join(home, "Novákovi");
  const shared = path.join(home, "shared");
  const cfg = path.join(dir, "cfg");
  for (const d of [path.join(tree, "data"), path.join(shared, "media", "0f"), path.join(shared, "media", "e1"), path.join(shared, "plugins", "connectors", "archiv"), path.join(shared, "inbox"), path.join(shared, "cache"), path.join(shared, "net"), path.join(shared, "handover-in"), cfg]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(tree, "data", "person.jsonl"), "{}\n");
  const images = [path.join(shared, "media", "0f", "0f".padEnd(64, "1")), path.join(shared, "media", "e1", "e1".padEnd(64, "2"))];
  images.forEach((f, i) => fs.writeFileSync(f, Buffer.alloc(1000 * (i + 1), i)));
  fs.writeFileSync(path.join(shared, "plugins", "connectors", "archiv", "connector.json"), "{}");
  fs.writeFileSync(path.join(shared, "inbox", "čeká.json"), "{}");
  fs.writeFileSync(path.join(shared, "cache", "c"), "c");
  fs.writeFileSync(path.join(shared, "net", "pace.json"), "{}");
  fs.writeFileSync(path.join(shared, "handover-in", "a.zip"), "somebody's task, here for a day");
  fs.writeFileSync(path.join(shared, "media.lock"), "{}");
  // an upload of the app still coming (or cut short): no image of the backup, never linked to grow on there (N3)
  fs.mkdirSync(path.join(shared, "media", ".incoming"));
  fs.writeFileSync(path.join(shared, "media", ".incoming", `${"0f".padEnd(64, "3")}-1a2b3c4d.part`), Buffer.alloc(500));
  fs.writeFileSync(path.join(cfg, "config.json"), "{}");
  let media: unknown;
  const b = makeBackup({ home, env: { HOME: dir, STROM_CONFIG_DIR: cfg }, trees: [tree], research: [shared], shared, transition: { from: "2.0.0", to: "1.0.0" }, readme: (m) => ((media = m), "README") });
  assert.deepEqual(Object.keys(snapshot(path.join(b.path, "shared"))).sort(), [path.join("inbox", "čeká.json"), ...images.map((f) => path.relative(shared, f)), path.join("plugins", "connectors", "archiv", "connector.json")].sort());
  for (const f of images) assert.equal(fs.statSync(path.join(b.path, "shared", path.relative(shared, f))).ino, fs.statSync(f).ino, "linked");
  assert.deepEqual(b.media, { files: 2, bytes: 3000, how: "linked" });
  assert.ok(!fs.existsSync(path.join(b.path, "shared", "media", ".incoming")), "an upload not yet whole stays out");
  assert.deepEqual(media, b.media, "the README told how");
  // the linked images take no room: what the backup took is the rest alone
  assert.equal(b.bytes, "{}\n".length + "{}".length * 3);
  // the shared folder is never copied twice as a part of the settings or of a tree
  assert.ok(!fs.existsSync(path.join(b.path, "trees", "shared")));
  // an image gone from the shared folder stays in the backup
  fs.rmSync(images[0]!);
  assert.equal(fs.readFileSync(path.join(b.path, "shared", path.relative(shared, images[0]!))).length, 1000);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("the shared images in a backup: linked where the disk can, else copied; with no room for the copy alone left out (said) — never a backup refused for them", async () => {
  const { mediaHow, BACKUP_RESERVE } = await import("../../src/core/backup.ts");
  const GB = 1024 ** 3;
  assert.equal(mediaHow({ linked: true, images: 50 * GB, rest: GB, free: 2 * GB }), "linked");
  assert.equal(mediaHow({ linked: false, images: 50 * GB, rest: GB, free: 100 * GB }), "copied");
  assert.equal(mediaHow({ linked: false, images: 50 * GB, rest: GB, free: 2 * GB }), "left");
  // no room even for the rest: copied, so the backup is refused as before (the room said whole)
  assert.equal(mediaHow({ linked: false, images: 50 * GB, rest: GB, free: GB }), "copied");
  assert.equal(mediaHow({ linked: false, images: 50 * GB, rest: GB, free: undefined }), "copied");
  assert.equal(mediaHow({ linked: false, images: 0, rest: GB, free: GB + BACKUP_RESERVE }), "copied");
  // said in every language, in the line of the backup too
  for (const lang of ["en", "cs", "de"]) {
    const t = catalog(lang) as Record<string, string>;
    const all: Record<string, string> = { ...UI, ...t };
    for (const k of ["ui.backup.media.linked", "ui.backup.media.copied", "ui.backup.media.left", "ui.backup.media.none", "ui.backup.media.left.line"]) assert.ok(all[k], `${lang} ${k}`);
    assert.match(all["ui.backup.readme"]!, /\{media\}/);
  }
});

test("the same change backed up again when its last backup is older than a day — a trip back to a strom from before the channels leaves the beta's version as the last one, and the next trip must not find the month-old backup", () => {
  const t = { from: "1.13.0-beta.1", to: "1.12.1", fromChannel: "beta" as const, toChannel: "stable" as const };
  const now = Date.parse("2026-11-07T12:00:00Z");
  const b = (at: string): BackupRecord => ({ at, ...t, path: "/b", bytes: 1 });
  assert.ok(backupFor([b("2026-11-07T11:00:00Z")], t, now), "made by strom update an hour ago: its first run makes none");
  assert.equal(backupFor([b("2026-10-07T12:00:00Z")], t, now), undefined, "a month ago: another trip, its own backup");
  assert.equal(backupFor([b("2026-11-07T11:00:00Z"), { ...b("2026-11-07T11:30:00Z"), to: "1.13.0-beta.1", from: "1.12.1" }], t, now), undefined, "only the newest counts");
});

test("a refused backup is said alike in every language: a person's words name no agent's sandbox (the agent's are English)", () => {
  for (const key of ["ui.error.backup.failed.refused.hint", "ui.error.backup.failed.update.refused.hint"] as const)
    for (const text of [UI[key], catalog("cs")[key], catalog("de")[key]]) {
      assert.ok(text, key);
      assert.doesNotMatch(text, /sandbox|agent/i, `${key}: ${text}`);
      assert.match(text, /\{where\}/);
    }
});

/** Another strom writing the research: holds its lock (as a writing command does) with a file half written, written whole as it lets go. */
function writer(tree: string, holdMs: number): { done: Promise<void>; stop: () => void } {
  const lock = path.join(tree, ".strom", "tree.lock");
  const file = path.join(tree, "notes", "zapis.txt");
  const code = `const fs=require("fs"),os=require("os");const [lock,file,ms]=process.argv.slice(1);fs.writeFileSync(file,"napůl");fs.writeFileSync(lock,JSON.stringify({pid:process.pid,host:os.hostname(),at:new Date().toISOString(),owner:"strom Lhoták"}));setTimeout(()=>{fs.writeFileSync(file,"celý");fs.rmSync(lock);process.exit(0)},Number(ms))`;
  const c = spawn(process.execPath, ["-e", code, lock, file, String(holdMs)], { stdio: "ignore" });
  const done = new Promise<void>((r) => (c.exitCode !== null || c.signalCode ? r() : c.once("exit", () => r())));
  return { done, stop: () => c.kill("SIGKILL") };
}

test("each research is copied under its lock: one being written for a moment is waited for (its write whole in the copy); one written longer than the backup waits is left out and said so — the rest backed up", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const tree = await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Jan /Lhoták/", "--born", "1905"]);
  await w.ok(["init", "Lhotečtí"]);
  const other = fs.readdirSync(w.home).find((n) => n !== "Lhotákovi" && fs.existsSync(path.join(w.home, n, "strom.json")))!;
  const held = async (holdMs: number) => {
    const wr = writer(tree, holdMs);
    await until("the lock held", () => fs.existsSync(path.join(tree, ".strom", "tree.lock")));
    return wr;
  };
  // being written for a moment: the backup waits for it, the copy has the write whole — never half
  setConfig(w, { lastVersion: "99.0.0-beta.3", lastChannel: "beta" });
  w.env.STROM_CHANNEL = "beta";
  w.env.STROM_BACKUP_LOCK_WAIT_MS = "20000";
  const brief = await held(1500);
  try {
    const r = await w.ok(["status"], { cwd: path.join(w.home, other) });
    assert.match(r.err, /Záloha před přechodem z 99\.0\.0-beta\.3 na /);
    assert.doesNotMatch(r.err, /v ní není/);
    const made = config(w).backups[0];
    assert.equal(made.skipped, undefined);
    assert.equal(fs.readFileSync(path.join(made.path, "trees", "Lhotákovi", "notes", "zapis.txt"), "utf8"), "celý", "copied once the write was whole");
    assert.equal(fs.existsSync(path.join(made.path, "trees", "Lhotákovi", ".strom", "tree.lock")), false, "the backup's own lock not in it");
    assert.equal(fs.existsSync(path.join(tree, ".strom", "tree.lock")), false, "its lock let go");
  } finally {
    brief.stop();
    await brief.done;
  }
  // written all the while it waits: left out, said by name in the person's language (and in its README); the other
  // research backed up; the lock never taken from the writer
  setConfig(w, { lastVersion: "99.0.0-beta.4", lastChannel: "beta", backups: [] });
  w.env.STROM_BACKUP_LOCK_WAIT_MS = "300";
  const long = await held(120_000);
  try {
    const r = await w.ok(["status"], { cwd: path.join(w.home, other) });
    assert.match(r.err, /Záloha před přechodem z 99\.0\.0-beta\.4 na /);
    assert.match(r.err, /Rodokmen Lhotákovi v ní není: zapisovalo se do něj déle, než záloha čeká \(strom Lhoták\)\. Zůstává na svém místě beze změny\./);
    const made = config(w).backups.at(-1);
    assert.deepEqual(made.skipped, [{ tree: "Lhotákovi", by: "strom Lhoták" }]);
    assert.deepEqual(fs.readdirSync(path.join(made.path, "trees")), [other], "the other research backed up");
    assert.match(fs.readFileSync(path.join(made.path, "README.txt"), "utf8"), /Chybí: Lhotákovi – zapisovalo se do nich déle, než záloha čeká/);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tree, ".strom", "tree.lock"), "utf8")).owner, "strom Lhoták", "the writer keeps its lock");
    assert.equal(fs.readFileSync(path.join(tree, "notes", "zapis.txt"), "utf8"), "napůl", "the research untouched");
  } finally {
    long.stop();
    await long.done;
    w.cleanup();
  }
});

/** A home with two researches (by their strom.json), the settings, and backupOnce of one change recording into them. */
function onceWorld() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-backup-once-"));
  const home = path.join(dir, "home");
  const cfg = path.join(dir, "cfg");
  const roots = [path.join(home, "Lhotákovi"), path.join(home, "Лхотаковы")];
  roots.forEach((r, i) => {
    fs.mkdirSync(path.join(r, "data"), { recursive: true });
    fs.writeFileSync(path.join(r, "strom.json"), JSON.stringify({ id: `T${i + 1}`, name: path.basename(r) }));
  });
  fs.mkdirSync(cfg, { recursive: true });
  fs.writeFileSync(path.join(cfg, "config.json"), "{}");
  const env = { HOME: dir, STROM_CONFIG_DIR: cfg };
  const transition = { from: "1.43.0", to: "1.44.0-beta.1", fromChannel: "stable" as const, toChannel: "beta" as const };
  const records = (): BackupRecord[] => JSON.parse(fs.readFileSync(path.join(cfg, "config.json"), "utf8")).backups ?? [];
  const setRecords = (b: BackupRecord[]) => fs.writeFileSync(path.join(cfg, "config.json"), JSON.stringify({ backups: b }));
  return { dir, home, roots, env, transition, records, setRecords };
}

test("audit 2026-12-16, 2: a record of this change's backup keeps a new one off only when the backup is there, whole and holds every research — moved, emptied, one missing or a time to come: made again", async () => {
  const { backupOnce } = await import("../../src/core/backup.ts");
  const o = onceWorld();
  try {
    const once = () => backupOnce({ home: o.home, env: o.env, trees: () => o.roots, transition: o.transition, readme: "README", record: (b, before) => o.setRecords([...before, b]) });
    const first = once();
    assert.ok(first, "made");
    assert.equal(once(), undefined, "a valid backup of this change: none again");
    // moved away since: a new one
    const moved = `${first.path} moved`;
    fs.renameSync(first.path, moved);
    const second = once();
    assert.ok(second, "the backup moved: made again");
    assert.equal(o.records().length, 2);
    // emptied (no README, nothing in it): a new one
    fs.rmSync(second.path, { recursive: true });
    fs.mkdirSync(second.path);
    const third = once();
    assert.ok(third, "an empty folder: made again");
    // one research missing from it, not said left out: a new one
    fs.rmSync(path.join(third.path, "trees", "Лхотаковы"), { recursive: true });
    const fourth = once();
    assert.ok(fourth, "a research missing: made again");
    assert.deepEqual(fs.readdirSync(path.join(fourth.path, "trees")).sort(), ["Lhotákovi", "Лхотаковы"].sort());
    // one said left out (written all the while it waited): that backup stands — a backup of them all may leave one out
    fs.rmSync(path.join(fourth.path, "trees", "Лхотаковы"), { recursive: true });
    o.setRecords([...o.records().slice(0, -1), { ...o.records().at(-1)!, skipped: [{ tree: "Лхотаковы", by: "strom Lhoták" }] }]);
    assert.equal(once(), undefined, "left out and said so: none again");
    // a record of a time to come (a clock set back, a hand's edit): a new one
    o.setRecords([...o.records().slice(0, -1), { ...o.records().at(-1)!, at: new Date(Date.now() + 24 * 3600_000).toISOString(), skipped: undefined } as BackupRecord]);
    fs.cpSync(path.join(moved, "trees"), path.join(fourth.path, "trees"), { recursive: true, force: true }); // whole again: only its time wrong
    assert.ok(once(), "a backup of a time to come: made again");
    assert.equal(o.records().length, 5);
  } finally {
    fs.rmSync(o.dir, { recursive: true, force: true });
  }
});

test("audit 2026-12-16, 2: backupFor never takes a record of a time to come for this change", () => {
  const t = { from: "1.43.0", to: "1.44.0-beta.1", fromChannel: "stable" as const, toChannel: "beta" as const };
  const now = Date.parse("2026-12-16T12:00:00Z");
  const b = (at: string): BackupRecord => ({ at, ...t, path: "/b", bytes: 1 });
  assert.ok(backupFor([b("2026-12-16T12:00:00Z")], t, now), "made now");
  assert.equal(backupFor([b("2026-12-16T12:00:01Z")], t, now), undefined, "a second to come");
  assert.equal(backupFor([b("2026-12-17T11:00:00Z")], t, now), undefined, "a day to come");
});

test("audit 2026-12-16, 1: the backup of one research never leaves it out — locked all the while it waits, it fails and records nothing; a lock it cannot take for another reason fails it too; a backup of them all still leaves one out and goes on", { skip: process.platform === "win32" }, async () => {
  const { backupTreeOnce, makeBackup, BackupFailed } = await import("../../src/core/backup.ts");
  const o = onceWorld();
  const [a, b] = o.roots as [string, string];
  const env = { ...o.env, STROM_BACKUP_LOCK_WAIT_MS: "0" };
  const one = () => backupTreeOnce({ home: o.home, env, root: a, id: "T1", transition: { from: "1.44.0", to: "1.44.0" }, readme: "README", record: (r, before) => o.setRecords([...before, r]) });
  for (const d of ["notes", ".strom"]) fs.mkdirSync(path.join(a, d), { recursive: true });
  const wr = writer(a, 120_000);
  try {
    await until("the lock held", () => fs.existsSync(path.join(a, ".strom", "tree.lock")));
    assert.throws(one, (e: unknown) => e instanceof BackupFailed && e.code === "LOCKED" && /being written all the while/.test(e.message));
    assert.deepEqual(o.records(), [], "nothing recorded");
    assert.deepEqual(fs.existsSync(path.join(o.home, "backups")) ? fs.readdirSync(path.join(o.home, "backups")) : [], [], "nothing half made left");
    // a backup of them all: the locked one left out, said so, the other backed up (as before)
    const all = makeBackup({ home: o.home, env, trees: [a, b], transition: { from: "1.43.0", to: "1.44.0" }, readme: "README" });
    assert.deepEqual(all.skipped, [{ tree: "Lhotákovi", by: "strom Lhoták" }]);
    assert.deepEqual(fs.readdirSync(path.join(all.path, "trees")), ["Лхотаковы"]);
  } finally {
    wr.stop();
    await wr.done;
  }
  // the lock let go: made, recorded, the research in it
  const made = one();
  assert.equal(made.made, true);
  assert.ok(fs.existsSync(path.join(made.backup.path, "trees", "Lhotákovi", "strom.json")));
  assert.deepEqual(o.records().map((r) => r.path), [made.backup.path]);
  // a research only read (its .strom not writable): nobody writes it either — copied as it is, without its lock
  const ro = path.join(a, ".strom");
  fs.writeFileSync(path.join(o.dir, "cfg", "config.json"), "{}");
  if (process.getuid?.() !== 0) {
    fs.chmodSync(ro, 0o555);
    try {
      const r = one();
      assert.equal(r.made, true, "copied as it is");
      assert.ok(fs.existsSync(path.join(r.backup.path, "trees", "Lhotákovi", "strom.json")));
    } finally {
      fs.chmodSync(ro, 0o755);
    }
    fs.writeFileSync(path.join(o.dir, "cfg", "config.json"), "{}");
  }
  // its lock not taken for another reason (its .strom a file, not a folder): never copied without it — fails
  fs.rmSync(ro, { recursive: true, force: true });
  fs.writeFileSync(ro, "x");
  assert.throws(one, (e: unknown) => e instanceof BackupFailed && /could not be locked/.test(e.message));
  assert.deepEqual(o.records(), []);
  fs.rmSync(o.dir, { recursive: true, force: true });
});
