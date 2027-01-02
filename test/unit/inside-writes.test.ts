// What strom writes into a research stays in it (N5): a link put in place of a folder of the research, or at a file's
// name, never leads strom's writing elsewhere. And every writing of the sources goes through core/inside.ts, but for the
// files named here, which write outside a research only.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { appendInto, copyInto, openInto, streamInto, writeInto } from "../../src/core/inside.ts";
import { appendJsonLine, writeFileAtomic, writeJson, writeLinesAtomic } from "../../src/core/json.ts";
import { acquireLock } from "../../src/core/lock.ts";
import { appendLog } from "../../src/runners/runner.ts";
import { StromError } from "../../src/core/errors.ts";
import { Tree } from "../../src/core/tree.ts";
import { World } from "../helpers.ts";

const win = process.platform === "win32";
const linkDir = (to: string, at: string) => fs.symlinkSync(to, at, win ? "junction" : "dir");
const refused = (e: unknown) => e instanceof StromError && e.code === "research.link" && Boolean(e.hint);

function place(): { dir: string; root: string; out: string; clean: () => void } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-inside-"));
  const root = path.join(dir, "Lhotákovi Přední");
  const out = path.join(dir, "jinde");
  for (const d of [path.join(root, "data"), path.join(root, ".strom"), path.join(root, "notes"), out]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(root, "strom.json"), "{}");
  return { dir, root, out, clean: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

/** Every way strom writes a file. */
const WAYS: [string, (file: string, from: string) => unknown][] = [
  ["writeInto", (f) => writeInto(f, "x")],
  ["appendInto", (f) => appendInto(f, "x")],
  ["copyInto", (f, from) => copyInto(from, f)],
  ["openInto", (f) => fs.closeSync(openInto(f, "w"))],
  ["writeFileAtomic", (f) => writeFileAtomic(f, "x")],
  ["writeLinesAtomic", (f) => writeLinesAtomic(f, ["x"])],
  ["writeJson", (f) => writeJson(f, { x: 1 })],
  ["appendJsonLine", (f) => appendJsonLine(f, { x: 1 })],
  ["appendLog", (f) => appendLog(f, "x")],
];

test("a folder of the research that is a link out of it: nothing is written through it, whatever writes", () => {
  const p = place();
  try {
    const from = path.join(p.dir, "odkud.txt");
    fs.writeFileSync(from, "x");
    linkDir(p.out, path.join(p.root, "data", "persons"));
    linkDir(p.out, path.join(p.root, ".strom", "metrics"));
    for (const [name, write] of WAYS)
      for (const at of [["data", "persons", "P0001.json"], [".strom", "metrics", "nová", "x.jsonl"]]) {
        assert.throws(() => write(path.join(p.root, ...at), from), refused, name);
        assert.deepEqual(fs.readdirSync(p.out), [], name);
      }
    assert.throws(() => streamInto(path.join(p.root, "data", "persons", "x")), refused);
    assert.throws(() => acquireLock(path.join(p.root, ".strom", "metrics", "x.lock"), { owner: "Lhota" }), refused);
    assert.deepEqual(fs.readdirSync(p.out), []);
  } finally {
    p.clean();
  }
});

test("a link into the research's .git or to nowhere is refused too; a link that stays inside, the research reached by a link and a folder outside any research are written as ever", () => {
  const p = place();
  try {
    fs.mkdirSync(path.join(p.root, ".git", "hooks"), { recursive: true });
    linkDir(path.join(p.root, ".git", "hooks"), path.join(p.root, "notes", "háčky"));
    assert.throws(() => writeInto(path.join(p.root, "notes", "háčky", "pre-commit"), "x"), refused);
    linkDir(path.join(p.dir, "není"), path.join(p.root, "notes", "nikam"));
    assert.throws(() => writeFileAtomic(path.join(p.root, "notes", "nikam", "a.md"), "x"), refused);
    fs.mkdirSync(path.join(p.root, "notes", "skutečná"));
    linkDir(path.join(p.root, "notes", "skutečná"), path.join(p.root, "notes", "uvnitř"));
    writeInto(path.join(p.root, "notes", "uvnitř", "a.md"), "Lhota");
    assert.equal(fs.readFileSync(path.join(p.root, "notes", "skutečná", "a.md"), "utf8"), "Lhota");
    const alias = path.join(p.dir, "odkaz na výzkum");
    linkDir(p.root, alias);
    writeJson(path.join(alias, "data", "nové", "a.json"), { a: 1 });
    assert.ok(fs.existsSync(path.join(p.root, "data", "nové", "a.json")));
    linkDir(p.out, path.join(p.dir, "mimo"));
    writeInto(path.join(p.dir, "mimo", "b.txt"), "b");
    assert.equal(fs.readFileSync(path.join(p.out, "b.txt"), "utf8"), "b");
  } finally {
    p.clean();
  }
});

test("a link at the file's own name is replaced, never written through", { skip: win ? "a link to a file asks for a right on Windows" : false }, () => {
  const p = place();
  try {
    const target = path.join(p.out, "cizí.txt");
    const from = path.join(p.dir, "odkud.txt");
    fs.writeFileSync(from, "x");
    for (const [name, write] of WAYS) {
      fs.writeFileSync(target, "nedotčeno");
      const file = path.join(p.root, "notes", `${name}.txt`);
      fs.symlinkSync(target, file);
      write(file, from);
      assert.equal(fs.readFileSync(target, "utf8"), "nedotčeno", name);
      assert.ok(!fs.lstatSync(file).isSymbolicLink(), name);
    }
  } finally {
    p.clean();
  }
});

test("what is written, its mode and an existing file are as with fs", () => {
  const p = place();
  try {
    const f = path.join(p.root, "notes", "a.txt");
    writeInto(f, "příliš dlouhé");
    writeInto(f, "kůň");
    appendInto(f, Buffer.from(" 山"));
    assert.equal(fs.readFileSync(f, "utf8"), "kůň 山");
    assert.throws(() => writeInto(f, "x", { flag: "wx" }), { code: "EEXIST" });
    const own = path.join(p.root, "notes", "b.txt");
    writeInto(own, "x", { mode: 0o600 });
    if (!win) assert.equal(fs.statSync(own).mode & 0o777, 0o600);
    // the system's error names the file, as fs's own does (a full disk is told by it)
    const folder = path.join(p.root, "notes");
    for (const write of [writeInto, appendInto]) assert.throws(() => write(folder, "x"), (e: NodeJS.ErrnoException) => e.path === folder);
  } finally {
    p.clean();
  }
});

test("a research strom opened stays one when its strom.json is taken away; a command of a research with such a link is refused before it writes anything", () => {
  const w = new World();
  try {
    const root = path.join(w.dir, "Lhotákovi");
    const tree = Tree.create(root, "Lhotákovi", "cs", w.env);
    const out = path.join(w.dir, "jinde");
    fs.mkdirSync(out);
    fs.rmSync(path.join(root, "inputs"), { recursive: true, force: true });
    linkDir(out, path.join(root, "inputs"));
    let ran = false;
    assert.throws(() => tree.withTreeLock(() => { ran = true; }), refused);
    assert.equal(ran, false);
    fs.renameSync(path.join(root, "strom.json"), path.join(root, "pryč.json"));
    assert.throws(() => writeInto(path.join(root, "inputs", "a.txt"), "x"), refused);
    assert.deepEqual(fs.readdirSync(out), []);
  } finally {
    w.cleanup();
  }
});

/** The files that write with fs itself: nothing of theirs is in a research (or the comment says why it is safe). */
const OUTSIDE: Record<string, string> = {
  "core/inside.ts": "the layer itself",
  "core/json.ts": "a file already open",
  "core/devices.ts": "strom's settings",
  "core/shortcut.ts": "the desktop and the applications' folder",
  "core/readprovider.ts": "a test's log",
  "core/device-uploads.ts": "the shared folder",
  "core/uninstall.ts": "a profile of the shell",
  "core/relocate.ts": "whole researches moved, the links kept as links",
  "core/relay.ts": "strom's own temporary folder",
  "core/redact.ts": "strom's settings",
  "core/self.ts": "strom's program and its settings",
  "core/taskbase.ts": "a temporary folder",
  "core/trash.ts": "the system's trash",
  "core/links.ts": "the system's links",
  "core/oldsettings.ts": "strom's settings",
  "core/testnote.ts": "a test's folder",
  "core/logins.ts": "strom's settings",
  "core/seal.ts": "the seal's keys, in strom's settings",
  "core/backup.ts": "the backups' folder",
  "core/git.ts": "git's own config and temporary files",
  "core/deps.ts": "strom's program",
  "core/deviceapp.ts": "the shared folder",
  "core/phone.ts": "the shared folder",
  "core/pack.ts": "a pack put into a new research",
  "core/packaged.ts": "strom's program",
  "core/herepair.ts": "a temporary folder",
  "core/update.ts": "strom's program",
  "core/claudedir.ts": "strom's settings",
  "commands/connectors.ts": "a connector copied into the shared folder",
};

test("every writing of the sources goes through core/inside.ts, but for the files that write outside a research", () => {
  const src = path.join(import.meta.dirname, "..", "..", "src");
  const raw = /\b(?:fs|promises)\.(?:writeFileSync|appendFileSync|copyFileSync|createWriteStream|cpSync|appendFile|copyFile|cp)\(|\bfs\.openSync\([^\n]*"(?:w|a|r\+)[^"]*"/u;
  const found = (fs.readdirSync(src, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".ts") && raw.test(fs.readFileSync(path.join(src, f), "utf8")))
    .map((f) => f.split(path.sep).join("/"));
  assert.deepEqual(found.filter((f) => !OUTSIDE[f]), [], "write through writeInto, appendInto, copyInto, openInto or streamInto (core/inside.ts)");
  assert.deepEqual(Object.keys(OUTSIDE).filter((f) => !found.includes(f)), [], "no longer writes with fs: take it off the list");
});
