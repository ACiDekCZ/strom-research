// strom unpack of a file somebody else made (or a damaged one): each path of its manifest leads where strom puts such a
// file, its size is checked on its list before anything is unpacked, and what is wrong is said in the person's
// language. An honest package with hundreds of scans goes through as ever.

import { after, mock, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { World, hasGit } from "../helpers.ts";
import { findPack, PACK_MANIFEST, PACK_ZIP, unpack } from "../../src/core/pack.ts";
import { createKey, keyFile, loadKey, removeKey } from "../../src/core/seal.ts";
import { readEntry, readZip, unzipTo, ZIP_MAX_BYTES, ZIP_MAX_FILES, ZipWriter } from "../../src/core/zip.ts";

const opts = { skip: !hasGit };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-test-pack-unsafe-"));
after(() => fs.rmSync(dir, { recursive: true, force: true }));

const manifest = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
  kind: "strom-research-pack",
  format: 1,
  tree: { id: "t", name: "Lhotákovi", lang: "cs" },
  folder: "Lhotákovi",
  created: "2026-12-28T10:00:00.000Z",
  strom: "1.47.0",
  commit: "",
  images: "records",
  media: [],
  connectors: [],
  left: { count: 0, bytes: 0 },
  ...over,
});

let made = 0;
function zipOf(files: [string, string | Buffer][]): string {
  const file = path.join(dir, `balík ${++made}.zip`);
  const z = new ZipWriter(file);
  for (const [name, body] of files) z.add(name, Buffer.from(body as string));
  z.close();
  return file;
}

const packOf = (over: Record<string, unknown>, more: [string, string | Buffer][] = []): string => zipOf([[PACK_MANIFEST, JSON.stringify(manifest(over))], ...more]);

/** Refused with this code and reason, nothing of it left in the temporary folder. */
function refused(file: string, code: string, why: RegExp): void {
  const left = () => fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("strom-unpack-"));
  const before = new Set(left());
  const written = mock.method(fs, "mkdtempSync");
  try {
    assert.throws(() => findPack(file), (e: Error & { code?: string; details?: { detail: string } }) => {
      assert.equal(e.code, code, e.message);
      assert.match(e.details!.detail, why);
      return true;
    });
    assert.equal(written.mock.callCount(), 0, "refused before anything is unpacked");
  } finally {
    written.mock.restore();
  }
  assert.deepEqual(left().filter((n) => !before.has(n)), []);
}

/** The central directory of a ZIP changed in place: each entry's record, by its name. */
function forged(file: string, change: (record: Buffer, name: string, all: Map<string, number>) => void): string {
  const b = fs.readFileSync(file);
  const end = b.length - 22;
  const count = b.readUInt16LE(end + 10);
  const offsets = new Map<string, number>();
  for (const pass of [0, 1])
    for (let i = 0, p = b.readUInt32LE(end + 16); i < count; i++) {
      const name = b.subarray(p + 46, p + 46 + b.readUInt16LE(p + 28)).toString("utf8");
      if (pass) change(b.subarray(p), name, offsets);
      else offsets.set(name, b.readUInt32LE(p + 42));
      p += 46 + b.readUInt16LE(p + 28) + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
    }
  fs.writeFileSync(file, b);
  return file;
}

test("a path of the manifest that leads out of its place: nothing of the package is taken", () => {
  for (const f of ["../ven.jpg", "media/../../ven.jpg", "media\\..\\..\\ven.jpg", "/ven.jpg", "C:/ven.jpg", "plugins/connectors/x/connector.json", "media/", 7])
    refused(packOf({ media: [f] }), "pack.bad", /an image outside the package/);
  for (const c of ["..", "../x", "a/b", "a\\b", "/x", ".", "", null]) refused(packOf({ connectors: [c] }), "pack.bad", /a connector outside the package/);
  for (const f of ["..", "../jiný", "/x"]) refused(packOf({ folder: f }), "pack.bad", /a folder outside the package/);
  refused(packOf({ media: "media/a.jpg" }), "pack.bad", /not as strom writes it/);
  // the folder a system unpacked says the same
  const folder = path.join(dir, "rozbalené");
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, PACK_MANIFEST), JSON.stringify(manifest({ connectors: ["../x"] })));
  refused(folder, "pack.bad", /a connector outside the package/);
});

test("a name twice, by its letters' case too, a file that is a folder too, a manifest twice", () => {
  refused(packOf({}, [["Lhotákovi/a.txt", "1"], ["Lhotákovi/A.txt", "2"]]), "pack.bad", /is in it twice/);
  refused(packOf({}, [["Lhotákovi/x", "1"], ["Lhotákovi/x/y", "2"]]), "pack.bad", /both a file and a folder/);
  refused(packOf({}, [[PACK_MANIFEST, JSON.stringify(manifest())]]), "pack.bad", /is in it twice/);
});

test("a ZIP bomb is refused by its list: one file, many names over the same bytes, too much in all; a name too long", () => {
  const zeros = Buffer.alloc(3 * 1024 * 1024);
  refused(packOf({}, [["Lhotákovi/nuly.txt", zeros]]), "pack.over", /times smaller/);
  // 400 names over one body
  const many: [string, string][] = Array.from({ length: 400 }, (_, i) => [`Lhotákovi/${i}.bin`, ""]);
  const body = crypto.randomBytes(200_000);
  const over = forged(packOf({}, [["Lhotákovi/tělo.bin", body], ...many]), (r, name, at) => {
    if (!/\/\d+\.bin$/u.test(name)) return;
    r.writeUInt32LE(body.length, 20);
    r.writeUInt32LE(body.length, 24);
    r.writeUInt32LE(at.get("Lhotákovi/tělo.bin")!, 42);
  });
  refused(over, "pack.bad", /longer than the ZIP itself/);
  // files each packed little, together over what strom ever packs
  const small = Array.from({ length: 5000 }, (_, i): [string, string] => [`Lhotákovi/${i}.txt`, "x"]);
  refused(forged(packOf({}, small), (r, name) => void (/\/\d+\.txt$/u.test(name) && r.writeUInt32LE(1024 * 1024, 24))), "pack.over", /bytes unpacked/);
  refused(packOf({}, [[`Lhotákovi/${"a".repeat(1001)}`, "x"]]), "pack.over", /longer than 1000/);
});

test("lying lengths are a damaged file, never an error of the program", () => {
  const end = (change: (b: Buffer, at: number) => void): string => {
    const file = packOf({}, [["Lhotákovi/a.txt", "x"]]);
    const b = fs.readFileSync(file);
    change(b, b.length - 22);
    fs.writeFileSync(file, b);
    return file;
  };
  refused(end((b, at) => void b.writeUInt32LE(0xfffffffe, at + 12)), "pack.bad", /damaged/);
  refused(end((b, at) => void b.writeUInt32LE(20, at + 12)), "pack.bad", /damaged/);
  refused(end((b, at) => void b.writeUInt16LE(500, at + 10)), "pack.bad", /damaged/);
  refused(forged(packOf({}), (r) => void r.writeUInt32LE(0xfffffffe, 20)), "pack.bad", /longer than the ZIP itself/);
  for (const [i, text] of ["", "PK", "není to zip"].entries()) {
    const file = path.join(dir, `krátký ${i}.zip`);
    fs.writeFileSync(file, text);
    refused(file, "pack.bad", /not a ZIP file/);
  }
});

test("too little room on the disk is said before a byte is written; a name the disk cannot hold is the package's fault", () => {
  const file = packOf({}, [["Lhotákovi/a.txt", "x".repeat(5000)]]);
  const real = fs.statfsSync(os.tmpdir());
  const full = mock.method(fs, "statfsSync", () => ({ ...real, bavail: 1, bsize: 4096 }));
  const made = mock.method(fs, "mkdtempSync");
  try {
    assert.throws(() => findPack(file), (e: Error & { code?: string }) => e.code === "disk.full");
    assert.equal(made.mock.callCount(), 0);
  } finally {
    full.mock.restore();
    made.mock.restore();
  }
  const long = packOf({}, [[`Lhotákovi/${"ž".repeat(400)}.txt`, "x"]]);
  if (process.platform === "win32") return; // Windows says ENOENT of some of them
  const before = fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("strom-unpack-")).length;
  assert.throws(() => findPack(long), (e: Error & { code?: string }) => e.code === "pack.bad");
  assert.equal(fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("strom-unpack-")).length, before, "nothing left behind");
});

test("what strom packs keeps the limits: as much as it ever writes, a manifest's name among the tree's notes", () => {
  assert.ok(PACK_ZIP.files >= ZIP_MAX_FILES && PACK_ZIP.total > ZIP_MAX_BYTES);
  // the records of a big research are text that packs well
  const records = Buffer.from(Array.from({ length: 40_000 }, (_, i) => JSON.stringify({ id: `P${i}`, name: "Vojtěch Lhoták", note: "" }) + "\n").join(""));
  assert.ok(records.length > 1024 * 1024 && records.length < 200 * zlib.deflateRawSync(records).length);
  const p = findPack(packOf({ media: ["media\\ab\\cd\\sken.jpg"] }, [["Lhotákovi/notes/strom-pack.json", "{}"], ["Lhotákovi/data/persons.json", records]]));
  try {
    assert.equal(p.manifest.folder, "Lhotákovi");
    assert.deepEqual(p.manifest.media, ["media/ab/cd/sken.jpg"], "written with Windows' separators: the same place");
    assert.equal(fs.readFileSync(path.join(p.dir, "Lhotákovi", "data", "persons.json")).length, records.length);
  } finally {
    fs.rmSync(p.tmp!, { recursive: true, force: true });
  }
});

test("unpack: an honest package with 600 scans goes in whole, a forged one leaves nothing and is said in the research language", opts, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Lhotákovi", "--lang", "cs"]);
  const zip = path.join(w.dir, "Lhotákovi.zip");
  await w.ok(["pack", "--out", zip], { cwd: w.treeDir("Lhotákovi") });
  // its content taken as it is, scans added to it and to its manifest
  const src = path.join(w.dir, "obsah");
  unzipTo(zip, src);
  const m = JSON.parse(fs.readFileSync(path.join(src, PACK_MANIFEST), "utf8")) as { media: string[]; connectors: string[] };
  const scans = Array.from({ length: 600 }, (_, i) => crypto.createHash("sha512").update(String(i)).digest());
  const again = (change: (x: typeof m) => void, more: [string, Buffer][] = []): string => {
    const file = path.join(w.dir, `znovu ${++made}.zip`);
    const z = new ZipWriter(file);
    const x = structuredClone(m);
    change(x);
    for (const e of readZip(zip))
      if (e.dir) z.addDir(e.name);
      else z.add(e.name, e.name === PACK_MANIFEST ? Buffer.from(JSON.stringify(x)) : readEntry(zip, e));
    for (const [name, body] of more) z.add(name, body);
    z.close();
    return file;
  };
  const files = scans.map((b): [string, Buffer] => {
    const sha = crypto.createHash("sha256").update(b).digest("hex");
    return [`media/${sha.slice(0, 2)}/${sha.slice(2, 4)}/${sha}.jpg`, b];
  });
  const other = new World();
  other.env.LANG = "cs_CZ.UTF-8";
  await other.ok(["setup", "--yes", "--lang", "cs"]);
  const forgedOne = again((x) => void x.media.push("../ven.jpg"), [["ven.jpg", Buffer.from("x")]]);
  const r = await other.run(["unpack", forgedOne], { answers: ["a"] });
  assert.match(r.err, /soubor je poškozený, nebo ho nevyrobil strom \(znovu \d+\.zip\)\. Nic z něj se nepřevzalo\./u);
  const bomb = await other.run(["unpack", again(() => undefined, [["nuly.txt", Buffer.alloc(3 * 1024 * 1024)]])], { answers: ["a"] });
  assert.match(bomb.err, /v souboru ZIP je víc, než strom rozbaluje[\s\S]*rozbalit ho systémem/u);
  assert.ok(!fs.existsSync(other.treeDir("Lhotákovi")) && !fs.existsSync(path.join(other.home, "ven.jpg")));

  const u = await other.ok(["unpack", again((x) => void x.media.push(...files.map(([f]) => f)), files.map(([f, b]) => [`shared/${f}`, b]))], { answers: ["a"] });
  assert.match(u.out, /600/);
  for (const [f, b] of files) assert.ok(fs.readFileSync(path.join(other.home, "shared", ...f.split("/"))).equals(b));
  assert.match((await other.ok(["check"], { cwd: other.treeDir("Lhotákovi") })).out, /^ok/);
  w.cleanup();
  other.cleanup();
});

test("a research's id that is a path never names a seal key's file", () => {
  const env = { HOME: path.join(dir, "domov"), USERPROFILE: path.join(dir, "domov"), STROM_CONFIG_DIR: path.join(dir, "nastavení") };
  const other = path.join(dir, "nastavení", "cizí.key");
  fs.mkdirSync(path.dirname(other), { recursive: true });
  fs.writeFileSync(other, "ab".repeat(32));
  for (const id of ["../cizí", "..\\cizí", "/cizí", "C:cizí", "..", "", "a\u0000b", "x".repeat(300), 7 as unknown as string]) {
    assert.equal(loadKey(env, id), undefined, id);
    assert.throws(() => createKey(env, id), /the id in strom\.json/u);
    removeKey(env, id);
  }
  assert.equal(fs.readFileSync(other, "utf8"), "ab".repeat(32));
  // strom's own, and one of an old research, as ever
  for (const id of [crypto.randomUUID(), "t", "Lhotákovi 1"]) {
    assert.ok(loadKey(env, (createKey(env, id), id)));
    assert.ok(fs.existsSync(keyFile(env, id)));
  }
});

test("unpack of a folder: a link in it is refused as in its ZIP, an id that is a path too; what lies beside the package is not looked at", opts, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Lhotákovi", "--lang", "cs"]);
  const zip = path.join(w.dir, "Lhotákovi.zip");
  await w.ok(["pack", "--out", zip], { cwd: w.treeDir("Lhotákovi") });
  const other = new World();
  await other.ok(["setup", "--yes", "--lang", "cs"]);
  const outside = path.join(other.dir, "soukromé");
  fs.mkdirSync(outside);
  fs.writeFileSync(path.join(outside, "dopis.txt"), "x");
  // (a junction on Windows: a link to a folder takes no right there)
  const link = (at: string) => fs.symlinkSync(outside, at, "junction");
  const folder = (name: string, change: (src: string) => void): string => {
    const src = path.join(other.dir, name);
    unzipTo(zip, src);
    change(src);
    return src;
  };
  const setId = (src: string, id: string, both: boolean) => {
    for (const f of [path.join(src, "Lhotákovi", "strom.json"), ...(both ? [path.join(src, PACK_MANIFEST)] : [])]) {
      const j = JSON.parse(fs.readFileSync(f, "utf8"));
      if (path.basename(f) === PACK_MANIFEST) j.tree.id = id;
      else j.id = id;
      fs.writeFileSync(f, JSON.stringify(j));
    }
  };
  const keys = () => fs.readdirSync(other.env.STROM_CONFIG_DIR!, { recursive: true }).map(String).filter((f) => f.endsWith(".key") && f !== "report.key");
  const before = keys();
  const bad: [string, (src: string) => void, RegExp][] = [
    ["odkaz v poznámkách", (s) => link(path.join(s, "Lhotákovi", "notes", "ven")), /Lhotákovi\/notes\/ven is a link/u],
    ["odkaz místo dat", (s) => (fs.rmSync(path.join(s, "Lhotákovi", "data"), { recursive: true }), link(path.join(s, "Lhotákovi", "data"))), /Lhotákovi\/data is a link/u],
    ["odkaz ve společné složce", (s) => (fs.mkdirSync(path.join(s, "shared", "media"), { recursive: true }), link(path.join(s, "shared", "media", "ab"))), /shared\/media\/ab is a link/u],
    ["cesta v id", (s) => setId(s, "../../ven", true), /the id in strom\.json/u],
    ["jiné id než v seznamu", (s) => setId(s, crypto.randomUUID(), false), /the id in strom\.json/u],
  ];
  for (const [name, change, why] of bad) {
    const src = folder(name, change);
    assert.throws(() => unpack(findPack(src), other.home, path.join(other.home, "shared"), other.env), (e: Error & { code?: string; details?: { detail: string } }) => {
      assert.equal(e.code, "pack.bad", e.message);
      assert.match(e.details!.detail, why);
      return true;
    });
    const r = await other.run(["unpack", src], { answers: ["a"] });
    assert.match(r.err, /soubor je poškozený, nebo ho nevyrobil strom/u, name);
    assert.ok(!fs.existsSync(other.treeDir("Lhotákovi")), name);
    assert.deepEqual(keys(), before, name);
  }
  assert.deepEqual(fs.readdirSync(outside), ["dopis.txt"]);
  // unpacked straight among the person's own files, a link of theirs beside it
  const plocha = folder("plocha", (s) => link(path.join(s, "moje")));
  await other.ok(["unpack", plocha], { answers: ["a"] });
  assert.match((await other.ok(["check"], { cwd: other.treeDir("Lhotákovi") })).out, /^ok/);
  w.cleanup();
  other.cleanup();
});
