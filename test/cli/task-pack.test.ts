// The package of a task handed over (spec 201 U2b, core/taskpack.ts): what is in the file and what never is, the same
// research gives the same records, a failure on the way leaves neither the file nor the state, and the shape of format 1
// as test/fixtures/task-pack/format-1/ keeps it. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { Tree } from "../../src/core/tree.ts";
import type { AnyRecord, Task } from "../../src/core/model.ts";
import { SCHEMA_VERSION } from "../../src/core/model.ts";
import { isHanded } from "../../src/core/handover.ts";
import { stringifyCanonical } from "../../src/core/json.ts";
import { livingOfTree } from "../../src/core/taskcut.ts";
import { TASK_PACK_FORMAT, TASK_PACK_LIMITS, TASK_PACK_MIN_FORMAT, heaviest, packTask, writeTaskPack, type PackOptions, type TaskPack, type TaskPackManifest } from "../../src/core/taskpack.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { livingOf, rawRecords } from "../../src/gedcom/privacy.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { AT, family, image, person, source, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const FIXTURES = path.join(import.meta.dirname, "..", "fixtures", "task-pack");
const hash = (s: string | Buffer) => crypto.createHash("sha256").update(s).digest("hex");
const README = "A task of a research.\n\n    strom unpack \"task.zip\"\n";

type X = { tree: Tree; shared: string };
const pack = (x: X, id: string, o: Partial<PackOptions> = {}): TaskPack => packTask(x.tree, id, { audience: "other", shared: x.shared, ...o });

/** The package written beside the research, as the command does it. */
function write(x: X, p: TaskPack, name = "task.zip", commit = () => void x.tree.commit("handed over")): ReturnType<typeof writeTaskPack> {
  const dir = path.join(path.dirname(x.shared), "out");
  fs.mkdirSync(dir, { recursive: true });
  return writeTaskPack(x.tree, p, path.join(dir, name), { to: "Žofie Lhotáková", readme: README, commit });
}
const unpacked = (file: string): Map<string, Buffer> => new Map(readZip(file).map((e) => [e.name, readEntry(file, e)]));
const json = (files: Map<string, Buffer>, name: string) => JSON.parse(files.get(name)!.toString("utf8"));

/** Every file under a folder with its content's hash. */
function state(dir: string): string[] {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).sort().map((f) => `${path.relative(dir, f)} ${hash(fs.readFileSync(f))}`);
}
const outOf = (x: X) => path.join(path.dirname(x.shared), "out");

test("the file: a manifest, the records in the canonical form, the images by their content; the task handed over", opts, async () => {
  const x = await world();
  const p = pack(x, "T0001");
  const done = write(x, p);
  const files = unpacked(done.file);
  const m = json(files, "strom-task.json") as TaskPackManifest;
  assert.deepEqual(m, done.manifest);
  assert.deepEqual([...files.keys()], ["README.txt", "strom-task.json", "records.json", ...m.media.map((f) => f.file)]);
  assert.deepEqual([m.kind, m.format, m.minFormat, m.needs, m.schema, m.accepts], ["strom-task-pack", TASK_PACK_FORMAT, TASK_PACK_MIN_FORMAT, [], SCHEMA_VERSION, { format: [1, 1], schema: SCHEMA_VERSION }]);
  assert.deepEqual([m.handover.for, m.handover.protected, m.task, m.lang, m.ids], ["person", true, "T0001", x.tree.lang, { from: 900_001 }]);
  assert.deepEqual([m.stubs, m.hidden], [["P0013"], ["P0010"]]);
  const text = files.get("records.json")!.toString("utf8");
  assert.equal(text, stringifyCanonical(JSON.parse(text)));
  assert.deepEqual(m.records, { count: p.cut.records.length, sha256: hash(text) });
  assert.deepEqual(m.media.map((f) => f.id), ["M0001", "M0004"]);
  for (const f of m.media) {
    assert.equal(f.file, `media/${f.sha256}.jpg`);
    assert.equal(hash(files.get(f.file)!), f.sha256);
    assert.equal(files.get(f.file)!.length, f.bytes);
  }
  // Notepad of an older Windows too
  assert.equal(files.get("README.txt")!.toString("utf8"), README.replaceAll("\n", "\r\n"));
  // the task: its number, only the hash of its token, the people as they went
  const t = x.tree.get<Task>("T0001")!;
  assert.ok(isHanded(t));
  const h = t.handovers!.at(-1)!;
  assert.equal(h.id, m.handover.id);
  assert.equal(h.token, hash(m.handover.token));
  assert.equal(h.pack, m.records.sha256);
  assert.equal(h.schema, SCHEMA_VERSION);
  assert.deepEqual(h.hidden, ["P0010"]);
  const people = (JSON.parse(text) as AnyRecord[]).filter((r) => r.type === "person");
  assert.deepEqual(h.sent, Object.fromEntries(people.map((r) => [r.id, hash(stringifyCanonical(r))])));
  assert.doesNotMatch(JSON.stringify(t), new RegExp(m.handover.token, "u"));
  // nothing half-written beside it
  assert.deepEqual(fs.readdirSync(outOf(x)), ["task.zip"]);
});

test("the preview writes nothing; the same research gives the same records", opts, async () => {
  const x = await world();
  const was = state(x.tree.root);
  const a = pack(x, "T0001");
  assert.deepEqual(state(x.tree.root), was);
  assert.equal(pack(x, "T0001").records, a.records);
  assert.ok(!fs.existsSync(outOf(x)));
  assert.equal(a.bytes > 0, true);
  assert.deepEqual(heaviest(a, 1).map((f) => f.id), ["M0004"]); // "svatba" weighs a byte more than "jedna"
});

test("who is living is the same as judged on the whole GEDCOM file, sources and all", opts, async () => {
  const x = await world((r) => {
    r.S0005 = source("Dopis z roku 1995", { kind: "letter", date: "1995", imported: true });
    (r.P0008!.events as Raw[])[0]!.citations = [{ source: "S0005", confidence: "low" }];
  });
  const y = new Date().getFullYear();
  const whole = [...livingOf(rawRecords(exportGedcom(x.tree, { for: "standard" }).text), y)].map((id) => id.slice(1, -1));
  assert.deepEqual([...livingOfTree(x.tree, y).ids].sort(), whole.sort());
});

const GIVEN = ["Zkušmil", "Zkušmila", "Křtislav", "Křtislava", "Pokusoň", "Pokusana", "Domněl", "Domněla", "Tuhoměl", "Tuhoměla", "Žlutimír", "Žlutimíra", "Řadoslav", "Řadoslava", "Šedivěj", "Šedivěja", "Čtvrtmil", "Čtvrtmila", "Ďolimír", "Ďolimíra"];
const SURNAMES = ["Vymýšlivý", "Smyšleňák"];

test("forty living people: nothing of them in the unpacked file, no key, login, path, address, name or ID of the research", opts, async () => {
  const names = SURNAMES.flatMap((s) => GIVEN.map((g) => [g, s] as const));
  const x = await world((r) => {
    const children: string[] = [];
    names.forEach(([given, surname], i) => {
      const id = `P${String(100 + i).padStart(4, "0")}`;
      children.push(id);
      const n = r.P0002!.notes as Raw[];
      r[id] = person(given, surname, i % 2 ? "M" : "F", 1970 + i, undefined, { notes: [{ at: AT, by: "user", text: `${given} bydlí v Lhotě.` }] });
      n.push({ at: AT, by: "user", text: `Podle ${given} ${surname} (${given.toLowerCase()}@example.org) byl kovářem.` });
      (r.P0001!.events as Raw[])[0]!.participants = [...((r.P0001!.events as Raw[])[0]!.participants as Raw[]), { person: id, role: "witness" }];
    });
    r.F0009 = family(["P0001"], children);
    (r.P0003!.notes as Raw[]).push({ at: AT, by: "user", text: "Uloženo v /Users/zkouska/Rodina/matka.pdf a C:\\Users\\zkouska\\Rodina\\otec.pdf, heslo: tajneheslo123" });
    r.S0001!.url = "https://zkouska:tajneheslo123@archive.example.org/book/77?token=tajneheslo123";
    r.S0001!.media = ["M0001", "M0006"];
    r.M0006 = image("Vymýšlivý Zkušmil – svatba", { recordset: "B0001", image: 7, name: "Vymýšlivý Zkušmil svatba.jpg" });
  });
  const done = write(x, pack(x, "T0001"));
  const files = unpacked(done.file);
  assert.equal(done.manifest.hidden.length, 41);
  // each file as text, and its name (an image of the test is its name: what a scan shows, only the person sees)
  const all = [...files].map(([name, b]) => (name.startsWith("media/") ? name : `${name}\n${b.toString("utf8")}`)).join("\n");
  for (const s of SURNAMES) assert.doesNotMatch(all, new RegExp(s.slice(0, -2), "iu"));
  for (const g of GIVEN) assert.doesNotMatch(all, new RegExp(`(?<![\\p{L}])${g}(?![\\p{L}])`, "u"));
  assert.doesNotMatch(all, /example\.org["\s)]|@example|tajneheslo|zkouska|Rodina/u);
  assert.ok(!all.includes(x.tree.config.id!));
  assert.ok(!all.includes(x.tree.config.name));
  assert.ok(!all.includes(path.basename(x.tree.root)));
  assert.doesNotMatch(all, /Žofie/u); // whom it goes to is of the one who hands it over
  // the seal's key and every other file of the settings
  const settings = fs.readdirSync(x.tree.env.STROM_CONFIG_DIR!, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
  assert.ok(settings.length > 0);
  for (const e of settings) for (const line of fs.readFileSync(path.join(e.parentPath, e.name), "utf8").match(/[A-Za-z0-9+/=_-]{24,}/gu) ?? []) assert.ok(!all.includes(line), e.name);
});

test("the person's own computer: the living stay, the notes of its sources go along, whatever their ends of lines", opts, async () => {
  const x = await world();
  const notes = path.join(x.tree.root, "notes");
  const put = (name: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(notes, name)), { recursive: true });
    fs.writeFileSync(path.join(notes, name), text);
  };
  put("readings/2026-01-02-abc-1.md", "# Reading 1\r\nImage: M0001 (B0001:5)\r\n\r\n## Čtení\r\nVojtěch, syn Matěje\r\n");
  put("readings/2026-01-02-def-1.md", "# Reading 1\nImage: M0002 (B0001:6)\n\n## Čtení\nM0001 jen v textu\n");
  put("k úkolu Křest.md", "K S0001: srovnat s knihou.");
  put("jiné.md", "K S0002 a T0002.");
  put("lists/seznam.md", "S0001");
  put("obrázek.jpg", "S0001");
  const p = pack(x, "T0001", { audience: "own" });
  const done = write(x, p);
  const files = unpacked(done.file);
  assert.deepEqual(done.manifest.texts, ["texts/k úkolu Křest.md", "texts/readings/2026-01-02-abc-1.md"]);
  assert.deepEqual([...files.keys()].filter((f) => f.startsWith("texts/")), done.manifest.texts);
  assert.equal(files.get("texts/readings/2026-01-02-abc-1.md")!.toString("utf8"), "# Reading 1\nImage: M0001 (B0001:5)\n\n## Čtení\nVojtěch, syn Matěje\n");
  assert.deepEqual([done.manifest.handover.for, done.manifest.handover.protected, done.manifest.hidden], ["own", false, []]);
  assert.match(p.records, /Jitk/u);
  assert.equal(x.tree.get<Task>("T0001")!.handed!.own, true);
  // names with / alone, whatever the system
  assert.ok(readZip(done.file).every((e) => !e.name.includes("\\")));
});

test("another person gets no notes of the readers", opts, async () => {
  const x = await world();
  fs.mkdirSync(path.join(x.tree.root, "notes"), { recursive: true });
  fs.writeFileSync(path.join(x.tree.root, "notes", "a.md"), "S0001");
  assert.deepEqual(pack(x, "T0001").notes, []);
});

test("a failure on the way: no file, nothing half-written, the task as it was", opts, async (c) => {
  const x = await world();
  const was = state(path.join(x.tree.root, "data"));
  const p = pack(x, "T0001");
  const nothing = () => {
    x.tree.withTreeLock(() => x.tree.rollback());
    assert.deepEqual(fs.readdirSync(outOf(x)), []);
    assert.deepEqual(state(path.join(x.tree.root, "data")).filter((l) => !/^ops/u.test(l)), was.filter((l) => !/^ops/u.test(l)));
    assert.ok(!isHanded(x.tree.get<Task>("T0001")!));
  };
  // the commit refused
  assert.throws(() => write(x, p, "a.zip", () => { throw new Error("not committed"); }), /not committed/u);
  nothing();
  // the disk full in the middle of the images
  const real = fs.writeSync;
  let calls = 0;
  const full = c.mock.method(fs, "writeSync", ((...a: Parameters<typeof fs.writeSync>) => {
    if (++calls > 4) throw Object.assign(new Error("ENOSPC: no space left on device, write"), { code: "ENOSPC" });
    return real(...a);
  }) as typeof fs.writeSync);
  assert.throws(() => write(x, p, "b.zip"), { code: "ENOSPC" });
  full.mock.restore();
  nothing();
  // the file held by another program (an antivirus) past the waits
  const held = c.mock.method(fs, "renameSync", (() => { throw Object.assign(new Error("EPERM: operation not permitted, rename"), { code: "EPERM" }); }) as typeof fs.renameSync);
  assert.throws(() => write(x, p, "c.zip"), (e: { code?: string }) => e.code === "EPERM");
  held.mock.restore();
  nothing();
  // an image that is not what its record says
  const one = p.cut.files[0]!;
  const good = fs.readFileSync(one.file);
  fs.writeFileSync(one.file, "jiný");
  assert.throws(() => write(x, p, "d.zip"), { code: "task.hand-image" });
  nothing();
  fs.writeFileSync(one.file, good);
  // more than a package holds
  assert.throws(() => write(x, { ...p, over: { what: "total", is: 2 ** 31, max: TASK_PACK_LIMITS.total } }, "e.zip"), { code: "task.hand-big" });
  nothing();
  // a file of the person's of that name is never written over
  fs.writeFileSync(path.join(outOf(x), "f.zip"), "mine");
  assert.throws(() => write(x, p, "f.zip"), { code: "task.hand-file" });
  assert.equal(fs.readFileSync(path.join(outOf(x), "f.zip"), "utf8"), "mine");
  fs.rmSync(path.join(outOf(x), "f.zip"));
  nothing();
  // and after all that it goes
  write(x, p, "g.zip");
  assert.ok(isHanded(x.tree.get<Task>("T0001")!));
  // handed over: not a second time, no second file
  assert.throws(() => write(x, p, "h.zip"), { code: "task.handed" });
  assert.deepEqual(fs.readdirSync(outOf(x)), ["g.zip"]);
});

/** The shape of a value: every path in it with what stands there; the items of a list as one. */
function shapeOf(v: unknown, at = ""): string[] {
  if (Array.isArray(v)) return [`${at}[]`, ...v.flatMap((i) => shapeOf(i, `${at}[]`))];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, i]) => shapeOf(i, at ? `${at}.${k}` : k));
  return [`${at}: ${typeof v}`];
}
const shape = (files: Map<string, Buffer>) => ({
  files: [...new Set([...files.keys()].map((f) => f.replace(/[0-9a-f]{64}/u, "<sha256>").replace(/^texts\/.*$/u, "texts/<path>")))].sort(),
  manifest: [...new Set(shapeOf(json(files, "strom-task.json")))].sort(),
  records: [...new Set((json(files, "records.json") as AnyRecord[]).map((r) => `${typeof r.id} ${typeof r.type}`))],
});

test("what is written has the shape of the kept packages of its format: another one is another format", opts, async () => {
  const x = await world((r) => (r.P0002!.notes = [{ at: AT, by: "user", text: "Kovář." }]));
  fs.mkdirSync(path.join(x.tree.root, "notes"), { recursive: true });
  fs.writeFileSync(path.join(x.tree.root, "notes", "Lhota.md"), "S0001: srovnat.\n");
  const dir = path.join(FIXTURES, `format-${TASK_PACK_FORMAT}`);
  for (const [name, id, audience] of [["person.zip", "T0001", "other"], ["own.zip", "T0004", "own"]] as const) {
    if (name === "own.zip") fs.writeFileSync(path.join(x.tree.root, "notes", "Lhota.md"), "S0002: srovnat.\n");
    const { file } = write(x, pack(x, id, { audience }), name);
    // made anew only before its format is first released (test/fixtures/task-pack/README.md)
    if (process.env.STROM_MAKE_TASK_PACK === "1") fs.copyFileSync(file, path.join(dir, name));
    const kept = unpacked(path.join(dir, name));
    assert.deepEqual(shape(unpacked(file)), shape(kept), `${name}: the shape changed — a new TASK_PACK_FORMAT, its fixture beside this one (core/taskpack.ts)`);
    assert.equal(json(kept, "strom-task.json").format, TASK_PACK_FORMAT);
  }
});
