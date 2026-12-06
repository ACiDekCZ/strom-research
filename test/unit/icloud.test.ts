// K067: a research in the Documents of a Mac that iCloud keeps (Desktop & Documents Folders), its files evicted to the
// cloud ("Optimize Mac Storage"): strom doctor says it with how many files of a sample are kept only in the cloud
// (dataless), a new research is suggested outside iCloud, strom error says it — and a git keeping the person waiting
// is said in their terminal.

import "../helpers.ts"; // run alone too: never the person's home and settings
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DATALESS, flagsOf, lookedAt, placeOf } from "../../src/core/clouddrive.ts";
import { defaultHome, documentsInIcloud, icloudKept, inIcloudKept } from "../../src/core/paths.ts";
import { placeArea } from "../../src/core/report.ts";
import { sayGitWaiting, waitingOnGit } from "../../src/core/gitwait.ts";

/**
 * A Mac's home and its iCloud Drive: "link" — iCloud Drive's own folder is a link to the home's (Desktop & Documents
 * Folders on); "moved" — the folder itself in iCloud Drive, the home's a link to it; "other" — a folder of that name in
 * iCloud Drive beside the home's own (the option turned off, or made by hand); "none" — none there.
 */
function macHome(t: TestContext, how: "link" | "moved" | "other" | "none" = "link", name = "Documents"): string {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "strom icloud ěš "));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const drive = path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs");
  fs.mkdirSync(drive, { recursive: true });
  for (const own of ["Documents", "Desktop"]) {
    if (how === "moved" && own === name) {
      fs.mkdirSync(path.join(drive, own));
      fs.symlinkSync(path.join(drive, own), path.join(home, own));
    } else fs.mkdirSync(path.join(home, own));
  }
  if (how === "link") fs.symlinkSync(path.join(home, name), path.join(drive, name));
  else if (how === "other") fs.mkdirSync(path.join(drive, name));
  return home;
}

test("iCloud's Documents on a Mac: told by iCloud Drive's own folder (a link or the folder), its links followed — never elsewhere", { skip: process.platform === "win32" }, (t) => {
  const home = macHome(t);
  const env = { HOME: home };
  assert.deepEqual(icloudKept(env, "darwin"), [path.join(home, "Documents")]);
  assert.equal(inIcloudKept(path.join(home, "Documents", "Strom", "Lhotákovi"), env, "darwin"), true, "a research not made yet: by its path");
  assert.equal(inIcloudKept(path.join(home, "Documents"), env, "darwin"), true);
  assert.equal(inIcloudKept(path.join(home, "Documents2", "Strom"), env, "darwin"), false);
  assert.equal(inIcloudKept(path.join(home, "Strom"), env, "darwin"), false);
  // reached through a link of its own: where it leads counts
  fs.symlinkSync(path.join(home, "Documents"), path.join(home, "Dokumenty"));
  assert.equal(inIcloudKept(path.join(home, "Dokumenty", "Strom"), env, "darwin"), true);
  assert.equal(documentsInIcloud(env, "darwin"), true);
  // not a Mac: nothing looked at
  assert.deepEqual(icloudKept(env, "linux"), []);
  assert.equal(documentsInIcloud(env, "linux"), false);
  // the folder itself in iCloud Drive, the home's leading to it; the Desktop alone
  const moved = macHome(t, "moved");
  assert.deepEqual(icloudKept({ HOME: moved }, "darwin"), [path.join(moved, "Documents")]);
  assert.equal(inIcloudKept(path.join(moved, "Documents", "Strom"), { HOME: moved }, "darwin"), true);
  assert.equal(documentsInIcloud({ HOME: moved }, "darwin"), true);
  const desk = macHome(t, "link", "Desktop");
  assert.equal(inIcloudKept(path.join(desk, "Desktop", "Strom"), { HOME: desk }, "darwin"), true);
  assert.equal(documentsInIcloud({ HOME: desk }, "darwin"), false);
  assert.equal(documentsInIcloud({ HOME: macHome(t, "none") }, "darwin"), false);
});

test("a Documents folder in iCloud Drive that is another one than the home's (the option turned off, or made by hand): not iCloud's, nothing warned (K067)", { skip: process.platform === "win32" }, (t) => {
  for (const name of ["Documents", "Desktop"]) {
    const home = macHome(t, "other", name);
    const env = { HOME: home };
    assert.deepEqual(icloudKept(env, "darwin"), [], name);
    assert.equal(inIcloudKept(path.join(home, name, "Strom", "Lhotákovi"), env, "darwin"), false, name);
  }
  const home = macHome(t, "other");
  const env = { HOME: home };
  assert.equal(documentsInIcloud(env, "darwin"), false);
  assert.equal(defaultHome(env, "darwin"), path.join(home, "Documents", "Strom"));
  const root = path.join(home, "Documents", "Strom", "trees", "Lhotákovi");
  fs.mkdirSync(path.join(root, "data"), { recursive: true });
  fs.writeFileSync(path.join(root, "data", "x.json"), "{}");
  assert.equal(placeArea(root, env, { platform: "darwin", flags: () => [0] }).icloud, false);
  // the same folder: a link of iCloud Drive's leading to the home's — iCloud's
  fs.rmdirSync(path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs", "Documents"));
  fs.symlinkSync(path.join(home, "Documents"), path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs", "Documents"));
  assert.equal(documentsInIcloud(env, "darwin"), true);
  // no iCloud Drive at all
  fs.rmSync(path.join(home, "Library"), { recursive: true });
  assert.deepEqual(icloudKept(env, "darwin"), []);
});

test("doctor's place: a research in iCloud's Documents warned as iCloud, with how many files of the sample are kept only in the cloud (dataless)", { skip: process.platform === "win32" }, (t) => {
  const home = macHome(t);
  const env = { HOME: home };
  const research = path.join(home, "Documents", "Strom");
  const files = ["P0001.json", "P0002.json", "F0001.json", "S0001.json"].map((f) => path.join(research, "data", f));
  const flags = () => [DATALESS, 0, DATALESS | 0x20, 0x20];
  assert.deepEqual(placeOf(research, files, env, { platform: "darwin", flags }), { kind: "cloud", what: "iCloud", looked: 4, online: 2 });
  // every file here (downloaded, kept): iCloud said all the same — the next eviction is the system's
  assert.deepEqual(placeOf(research, files, env, { platform: "darwin", flags: () => [0, 0] }), { kind: "cloud", what: "iCloud", looked: 2, online: 0 });
  // outside iCloud: nothing said; files evicted where no name tells it (another file provider): a cloud all the same
  const outside = path.join(home, "Strom");
  assert.equal(placeOf(outside, files, env, { platform: "darwin", flags: () => [0, 0x20] }), undefined);
  assert.deepEqual(placeOf(outside, files, env, { platform: "darwin", flags: () => [DATALESS] }), { kind: "cloud", what: outside, looked: 1, online: 1 });
  // the flags could not be asked: by the path alone
  assert.deepEqual(placeOf(research, files, env, { platform: "darwin", flags: () => undefined }), { kind: "cloud", what: "iCloud", looked: 0, online: 0 });
  // no files: the system never asked
  let asked = 0;
  placeOf(research, [], env, { platform: "darwin", flags: () => (asked++, []) });
  assert.equal(asked, 0);
  // looked at even when the folder lies here (strom error)
  assert.deepEqual(lookedAt(outside, files, env, { platform: "darwin", flags: () => [0, 0, 0] }), { looked: 3, online: 0 });
  // what the system's stat says (%Xf: st_flags in hexadecimal), read
  assert.deepEqual(flagsOf("40000000\n0\n40000020\nstat: x: No such file or directory\n"), [DATALESS, 0, DATALESS | 0x20]);
});

test("the research suggested on a Mac whose Documents iCloud keeps: ~/Strom, outside it; Documents named (STROM_DOCUMENTS) taken as they are", { skip: process.platform === "win32" }, (t) => {
  const home = macHome(t);
  assert.equal(defaultHome({ HOME: home }, "darwin"), path.join(home, "Strom"));
  assert.equal(defaultHome({ HOME: home, STROM_ISOLATED: "1", STROM_COMMAND: "strom-beta", STROM_CONFIG_DIR: path.join(home, "c") }, "darwin"), path.join(home, "Strom beta"));
  assert.equal(defaultHome({ HOME: home, STROM_DOCUMENTS: path.join(home, "Documents") }, "darwin"), path.join(home, "Documents", "Strom"));
  const plain = macHome(t, "none");
  assert.equal(defaultHome({ HOME: plain }, "darwin"), path.join(plain, "Documents", "Strom"));
  assert.equal(defaultHome({ HOME: home }, "linux"), path.join(home, "Documents", "Strom"));
});

test("strom error's place of a research: iCloud yes or no, the cloud's name only (never a path), how many of the sample only online", { skip: process.platform === "win32" }, (t) => {
  const home = macHome(t);
  const root = path.join(home, "Documents", "Strom", "trees", "Lhotákovi");
  fs.mkdirSync(path.join(root, "data", "persons"), { recursive: true });
  for (const id of ["P0001", "P0002", "P0003"]) fs.writeFileSync(path.join(root, "data", "persons", `${id}.json`), "{}");
  assert.deepEqual(placeArea(root, { HOME: home }, { platform: "darwin", flags: () => [DATALESS, DATALESS, 0] }), { icloud: true, where: "cloud", cloud: "iCloud", looked: 3, onlineOnly: 2 });
  const here = path.join(home, "Strom", "trees", "Lhotákovi");
  fs.mkdirSync(path.join(here, "data"), { recursive: true });
  fs.writeFileSync(path.join(here, "data", "x.json"), "{}");
  assert.deepEqual(placeArea(here, { HOME: home }, { platform: "darwin", flags: () => [0] }), { icloud: false, where: "local", looked: 1, onlineOnly: 0 });
  // evicted by a provider no name tells: a cloud, its path never said
  const area = placeArea(here, { HOME: home }, { platform: "darwin", flags: () => [DATALESS] });
  assert.deepEqual(area, { icloud: false, where: "cloud", looked: 1, onlineOnly: 1 });
  assert.ok(!JSON.stringify(area).includes(home));
});

test("a git keeping the person waiting: its line said past a few seconds and taken away as it ends; a quick one says nothing", (t) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "strom-gitwait-")), "stderr");
  t.after(() => fs.rmSync(path.dirname(file), { recursive: true, force: true }));
  const fd = fs.openSync(file, "w");
  t.after(() => {
    sayGitWaiting(undefined);
    fs.closeSync(fd);
  });
  const sleep = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  sayGitWaiting("čeká se na git…", 150, fd);
  assert.equal(waitingOnGit(() => 7), 7);
  sleep(400);
  assert.equal(fs.readFileSync(file, "utf8"), "", "a quick git: nothing said (nor later)");
  // a slow one: said, then the line taken away
  waitingOnGit(() => sleep(700));
  assert.equal(fs.readFileSync(file, "utf8"), "\r\x1b[Kčeká se na git…\r\x1b[K");
  // an error in it: the line taken away all the same
  assert.throws(() => waitingOnGit(() => (sleep(700), assert.fail("git failed"))), /git failed/u);
  assert.equal(fs.readFileSync(file, "utf8"), "\r\x1b[Kčeká se na git…\r\x1b[K".repeat(2));
  // nothing to say (an agent, JSON): no worker, nothing written
  sayGitWaiting(undefined);
  waitingOnGit(() => sleep(400));
  assert.equal(fs.readFileSync(file, "utf8").length, "\r\x1b[Kčeká se na git…\r\x1b[K".length * 2);
});
