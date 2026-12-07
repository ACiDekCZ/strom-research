// testSettings: a test's stand-ins that let a program past a window of the person hold only with a settings folder of
// the test's own — STROM_ISOLATED alone changes no folder (spec 174 U3, the check of 1207). Only paths are compared:
// nothing of the person's folder is read or written.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { testSettings } from "../../src/core/paths.ts";

test("testSettings: an isolated strom with a folder of its own — never the default, named, linked or of the system's account", { skip: process.platform === "win32" }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom nastavení Лхота "));
  try {
    const home = path.join(dir, "domov");
    const xdg = path.join(dir, "xdg");
    const own = path.join(dir, "vlastní".normalize("NFD"));
    fs.mkdirSync(home);
    fs.mkdirSync(xdg);
    fs.mkdirSync(own);
    fs.symlinkSync(own, path.join(xdg, "strom"));
    const base = { HOME: home, STROM_ISOLATED: "1" };
    assert.equal(testSettings({ ...base, STROM_CONFIG_DIR: own }), true, "a folder of its own");
    assert.equal(testSettings({ HOME: home, STROM_CONFIG_DIR: own }), false, "not isolated");
    assert.equal(testSettings(base), false, "no folder named: the default");
    assert.equal(testSettings({ ...base, STROM_CONFIG_DIR: path.join(home, ".config", "strom") }), false, "the default named outright");
    assert.equal(testSettings({ ...base, XDG_CONFIG_HOME: xdg, STROM_CONFIG_DIR: own }), false, "the folder the default leads to");
    assert.equal(testSettings({ ...base, XDG_CONFIG_HOME: xdg, STROM_CONFIG_DIR: path.join(xdg, "strom") }), false, "the default through its link");
    // the system's account's default, whatever HOME says
    const account = os.userInfo().homedir;
    assert.equal(testSettings({ ...base, STROM_CONFIG_DIR: path.join(account, ".config", "strom") }), false, "the account's default");
    assert.equal(testSettings({ ...base, STROM_CONFIG_DIR: path.join(account, ".config", "strom", "..", "strom") }), false, "the account's default, said another way");
    if (process.platform === "darwin") assert.equal(testSettings({ ...base, STROM_CONFIG_DIR: path.join(home, ".CONFIG", "Strom") }), false, "another case of the same folder");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
