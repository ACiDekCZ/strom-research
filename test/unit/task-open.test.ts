// A package of a task read by the one who gets it (spec 201 U3, core/taskopen.ts): the samples of every released format
// open; a newer strom's is refused or read poorer as the numbers of its manifest say (K3.7); what is not as strom writes
// a package is refused before anything of it is written; what is in it is data alone. Made-up names only.

import { after, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { StromError } from "../../src/core/errors.ts";
import { stringifyCanonical, type HeldError } from "../../src/core/json.ts";
import { MIGRATIONS, recordsFrom } from "../../src/core/migrate.ts";
import { SCHEMA_VERSION, type Input, type Media, type Repository } from "../../src/core/model.ts";
import { isTaskPack, readTaskPack } from "../../src/core/taskopen.ts";
import { TASK_PACK_LIMITS } from "../../src/core/taskpack.ts";
import { readZip } from "../../src/core/zip.ts";
import { changed, filesOf, FORMAT_1, hash, partsOf, patched, zipped, type Parts } from "../cli/task-open.helpers.ts";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-task-open-"));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
let n = 0;
const at = () => path.join(dir, `úkol ${++n}.zip`);
const make = (change: (p: Parts) => void, of: "person" | "own" = "person") => changed(at(), of, change);

/** Refused with this code, about this, and the file alone is there after it. */
function refused(file: string, code: string, about?: RegExp | string): StromError {
  const before = fs.readdirSync(dir).length;
  let err: unknown;
  try {
    readTaskPack(file);
  } catch (e) {
    err = e;
  }
  assert.ok(err instanceof StromError, `refused: ${String(err)}`);
  assert.equal(err.code, `taskpack.${code}`, err.message);
  if (about !== undefined) assert.match(`${err.params?.what ?? err.params?.strom} ${err.message}`, about instanceof RegExp ? about : new RegExp(about.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "u"));
  assert.equal(fs.readdirSync(dir).length, before);
  return err;
}

test("the packages of format 1 open as they are, nothing of them left out or changed; the folder a system made of one too", () => {
  for (const which of ["person", "own"] as const) {
    const file = path.join(FORMAT_1, `${which}.zip`);
    assert.ok(isTaskPack(file));
    const parts = partsOf(which);
    const folder = path.join(dir, `${which} složka`);
    for (const [name, data] of filesOf(parts)) {
      fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
      fs.writeFileSync(path.join(folder, name), data);
    }
    fs.writeFileSync(path.join(folder, ".DS_Store"), "x");
    assert.ok(isTaskPack(folder));
    for (const src of [file, folder]) {
      const p = readTaskPack(src);
      assert.equal(stringifyCanonical(p.records), stringifyCanonical(parts.records));
      assert.deepEqual(p.leftOut, []);
      assert.deepEqual([p.task.id, p.audience], [parts.manifest.task, which === "own" ? "own" : "other"]);
      assert.deepEqual(p.files.map((f) => hash(p.read(f))), parts.manifest.media.map((f) => f.sha256));
      assert.deepEqual(p.notes.map((x) => x.name), which === "own" ? ["Lhota.md"] : []);
    }
  }
  assert.equal(isTaskPack(path.join(dir, "není.zip")), false);
  assert.equal(isTaskPack(zipped(at(), [["x/strom-task.json", Buffer.from("{}")]])), false);
});

test("the versions: a newer format an older strom may read is read, one it may not is refused with strom update", () => {
  // of a newer strom, readable from format 1: what this one does not know is left out and said
  const poorer = readTaskPack(make((p) => {
    p.manifest.format = 2;
    p.manifest.colour = "red";
    p.manifest.handover.sealed = true;
    p.records.push({ id: "W0001", type: "wonder", created: p.records[0]!.created, updated: p.records[0]!.updated });
    p.of("P0001").nickname = "Vojta";
    (p.of("P0001").names as Record<string, unknown>[])[0]!.tone = "low";
    p.files.set("maps/lhota.svg", Buffer.from("<svg/>"));
  }));
  assert.deepEqual(poorer.leftOut, ["maps/lhota.svg", "person.names.tone", "person.nickname", "strom-task.json: colour", "strom-task.json: handover.sealed", "wonder"]);
  assert.doesNotMatch(stringifyCanonical(poorer.records) + stringifyCanonical(poorer.manifest), /Vojta|tone|wonder|colour|sealed/u);
  assert.equal(poorer.records.length, partsOf("person").records.length);

  const newer = [
    (p: Parts) => Object.assign(p.manifest, { format: 2, minFormat: 2 }),
    (p: Parts) => Object.assign(p.manifest, { needs: ["whole-line"] }),
    (p: Parts) => Object.assign(p.manifest, { schema: SCHEMA_VERSION + 1 }),
    // nothing of its shape is judged by the rules of this strom
    (p: Parts) => Object.assign(p.manifest, { format: 3, minFormat: 3, handover: "elsewhere", media: 7 }),
  ];
  for (const change of newer) {
    const err = refused(make((p) => (change(p), (p.manifest.strom = "9.1.0\u001b[2J"))), "newer", /^9\.1\.0/u);
    assert.match(err.hint ?? "", /strom update/u);
    assert.doesNotMatch(err.message, /\u001b/u);
  }
  // of an older one
  assert.equal(readTaskPack(make((p) => (p.manifest.schema = 3))).records.length, partsOf("person").records.length);
  for (const v of [{ format: 0, minFormat: 0 }, { format: 1, minFormat: 2 }, { format: "1" }, { minFormat: undefined }, { schema: 0 }, { needs: "x" }, { kind: "strom-research-pack" }]) refused(make((p) => Object.assign(p.manifest, v)), "bad", "strom-task.json");
});

test("a migration that rewrites records says how the records of a package are rewritten", () => {
  // the steps to schema 4 rewrite nothing (core/migrate.ts); one after them without `records` leaves an older package misread
  for (const m of MIGRATIONS) if (m.to > 4) assert.equal(typeof m.records, "function", `schema ${m.to}`);
  const step = (to: number) => ({ to, what: "", run() {}, records: (all: unknown[]) => [...all, to] });
  assert.deepEqual(recordsFrom([], 5, [step(7), step(6), step(5), { to: 8, what: "", run() {} }]), [6, 7]);
});

test("a file that is not whole, or not as strom writes it, is refused", () => {
  const good = () => make(() => {});
  // the ZIP itself
  const cut = good();
  fs.writeFileSync(cut, fs.readFileSync(cut).subarray(0, 900));
  refused(cut, "bad");
  fs.writeFileSync(cut, "no ZIP at all");
  refused(cut, "bad");
  refused(patched(good(), "records.json", (b, a) => (b[a.local + 60]! ^= 0xff)), "bad");
  // it says it holds less than it does, or more; its list longer than the file: no memory taken for it
  refused(patched(good(), "records.json", (b, a) => b.writeUInt32LE(100, a.central + 24)), "bad");
  refused(patched(good(), "strom-task.json", (b, a) => b.writeUInt32LE(b.readUInt32LE(a.central + 24) + 1, a.central + 24)), "bad");
  refused(patched(good(), "records.json", (b, a) => b.writeUInt32LE(0xfffffff0, a.central + 20)), "bad");
  refused(patched(good(), "records.json", (b, a) => b.writeUInt32LE(0xfffffff0, a.end + 12)), "bad");
  refused(patched(good(), "records.json", (b, a) => b.writeUInt32LE(0xfffffff0, a.end + 16)), "bad");
  refused(patched(good(), "records.json", (b, a) => b.writeUInt32LE(0xfffffff0, a.central + 42)), "bad");
  refused(patched(good(), "records.json", (b, a) => b.writeUInt16LE(99, a.central + 10)), "bad");
  // the content
  const p = partsOf("person");
  const files = new Map(filesOf(p));
  const other = (name: string, data: string | Buffer | undefined) => {
    const m = new Map(files);
    if (data === undefined) m.delete(name);
    else m.set(name, Buffer.from(data));
    return zipped(at(), m);
  };
  refused(other("records.json", files.get("records.json")!.toString().replace("Lhot", "Lhou")), "bad", "records.json");
  refused(other("records.json", undefined), "bad", "records.json");
  refused(other("strom-task.json", undefined), "bad", "strom-task.json");
  refused(other("strom-task.json", "{"), "bad", "strom-task.json");
  refused(other("strom-task.json", "[]"), "bad", "strom-task.json");
  refused(other("strom-task.json", Buffer.from([0x7b, 0x22, 0xff, 0x22])), "bad", "strom-task.json");
  const image = String(p.manifest.media[0]!.file);
  refused(other(image, "other"), "bad", "M0001");
  refused(other(image, files.get(image)!.toString().toUpperCase()), "bad", "M0001");
  refused(other(image, undefined), "bad", "M0001");
  refused(make((x) => (x.records.length = 3)), "bad");
  refused(make((x) => x.manifest.media.pop()), "bad", "media/");
  refused(make((x) => (x.files.delete(String(x.manifest.media.pop()!.file)))), "bad", "M0004");
  refused(make((x) => (x.manifest.stubs = ["P0777"])), "bad", "P0777");
  // half of a character is never a name written another way
  refused(make((x) => ((x.of("P0001").names as Record<string, unknown>[])[0]!.given = "Vojt\ud83d")), "bad");
});

test("a ZIP made to harm is refused before anything is unpacked", () => {
  const parts = () => filesOf(partsOf("person"));
  const plus = (...more: [string, Buffer][]) => zipped(at(), [...parts(), ...more]);
  const x = Buffer.from("x");
  for (const name of ["../venku.md", "texts/../../venku.md", "/etc/venku", "C:/venku.md", "..\\venku.md", "C:\\venku.md", "\\\\server\\venku"]) refused(plus([name, x]), "bad", "outside");
  // one name twice: as this one, in capitals, written with the accent apart, a file and a folder
  refused(plus(["records.json", x]), "bad", "records.json");
  refused(plus(["Records.JSON", x]), "bad", "Records.JSON");
  refused(plus(["á.md", x], ["a\u0301.md", x]), "bad", "twice");
  refused(plus(["x", x], ["x/y/z", x]), "bad", "folder");
  refused(plus(["x/y/z", x], ["X", x]), "bad", "folder");
  // a link
  refused(patched(plus(["odkaz", Buffer.from("/etc/passwd")]), "odkaz", (b, a) => b.writeUInt32LE((0o120777 << 16) >>> 0, a.central + 38)), "bad", "odkaz");
  // a bomb: far smaller packed; a list of many names over one body; too many files; a long name
  refused(plus(["bomba.txt", Buffer.alloc(4 * 1024 * 1024)]), "over", "bomba.txt");
  const one = plus(["a.bin", Buffer.alloc(200_000, "strom")], ["b.bin", x]);
  refused(patched(one, "b.bin", (b, a) => {
    const from = readZip(one).find((e) => e.name === "a.bin")!;
    b.writeUInt32LE(from.offset, a.central + 42);
    b.writeUInt32LE(b.length, a.central + 20);
  }), "bad", "longer");
  refused(plus(...Array.from({ length: TASK_PACK_LIMITS.files }, (_, i): [string, Buffer] => [`f${i}`, x])), "over", "files");
  refused(plus(["d".repeat(TASK_PACK_LIMITS.name + 1), x]), "over", "characters");
  refused(patched(plus(["velký", x]), "velký", (b, a) => b.writeUInt32LE(1100 * 1024 * 1024, a.central + 24)), "over");
  refused(zipped(at(), parts().map(([name, d]) => [name, name === "strom-task.json" ? Buffer.from(`${JSON.stringify([...Array(200_000).keys()])}`) : d] as [string, Buffer])), "over", "strom-task.json");
  // values in values, deeper than any record
  const deep = partsOf("person");
  const files = new Map(filesOf(deep));
  const text = Buffer.from(files.get("records.json")!.toString().replace('"id": "P0001"', `"id": "P0001", "deep": ${"[".repeat(200_000)}${"]".repeat(200_000)}`));
  deep.manifest.records.sha256 = hash(text);
  files.set("strom-task.json", Buffer.from(stringifyCanonical(deep.manifest)));
  files.set("records.json", text);
  refused(zipped(at(), files), "bad");
});

test("the folder of a package: no link followed, no file over the limits", { skip: process.platform === "win32" }, () => {
  const folder = path.join(dir, "s odkazem");
  for (const [name, data] of filesOf(partsOf("person"))) {
    fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    fs.writeFileSync(path.join(folder, name), data);
  }
  fs.symlinkSync(FORMAT_1, path.join(folder, "texts"));
  refused(folder, "bad", "texts");
});

test("the files: each of a record, under an ending the research takes, shown as what it is", () => {
  const renamed = (ext: string, more: (p: Parts) => void = () => {}) => make((p) => {
    const f = p.manifest.media[0]!;
    const was = String(f.file);
    f.file = was.replace(/\.jpg$/u, ext);
    p.files.set(String(f.file), p.files.get(was)!);
    p.files.delete(was);
    more(p);
  });
  for (const ext of [".exe", ".command", ".html", ".svg", ".JPG", ".jpg.sh"]) refused(renamed(ext), "bad", "media/");
  // kept under the ending it came with
  const m = (file: string) => readTaskPack(file).records.find((r) => r.id === "M0001") as Media;
  assert.match(m(renamed(".png")).file, /^media\/a7\/19\/[0-9a-f]{64}\.png$/u);
  assert.match(m(renamed("")).file, /[0-9a-f]{64}$/u);
  // where it lies here is said by its content alone
  assert.match(m(make((p) => (p.of("M0001").file = "../../.ssh/id.jpg"))).file, /^media\/a7\/19\/[0-9a-f]{64}\.jpg$/u);
  // a type that would show it as a page is not believed
  assert.equal(m(make((p) => (p.of("M0001").mime = "text/html"))).mime, "image/jpeg");
  assert.equal(m(renamed("", (p) => (p.of("M0001").mime = "text/html"))).mime, "application/octet-stream");
  const pdf = make((p) => {
    const f = p.manifest.media[0]!;
    const data = Buffer.from("%PDF-1.7 křest");
    p.files.delete(String(f.file));
    Object.assign(f, { file: `media/${hash(data)}.jpg`, sha256: hash(data), bytes: data.length });
    p.files.set(String(f.file), data);
    p.of("M0001").sha = hash(data);
    p.of("M0001").mime = "application/pdf";
  });
  assert.equal(m(pdf).mime, "application/pdf");
  // a hash of another record, a file nobody names, one record twice
  refused(make((p) => (p.of("M0001").sha = "0".repeat(64))), "bad", "M0001");
  refused(make((p) => p.files.set(`media/${"0".repeat(64)}.jpg`, Buffer.from("x"))), "bad", "media/");
  refused(make((p) => p.manifest.media.push(p.manifest.media[0]!)), "bad", "M0001");
  refused(make((p) => (p.manifest.media[0]!.bytes = TASK_PACK_LIMITS.image + 1)), "over", "M0001");
});

test("the records: whole and by the rules they went out by; no consent, no state, no command of the one who sent it", () => {
  const p = readTaskPack(make((x) => {
    x.of("R0001").automation = "allowed";
    Object.assign(x.of("T0001"), { state: "waiting", awaitsPermission: { hosts: ["archiv.example"], since: "2026-01-02T03:04:05.000Z" }, handed: { id: "74827ad5-f899-4d8d-9383-cf35852b150d", on: "2026-01-02" }, what: "Křest\u001b[31m Vojtěcha\r\nLhotáka" });
    x.of("S0001").url = "javascript:alert(1)";
    x.of("B0001").url = "JavaScript://x%0aalert(1)";
    x.of("P0001").retracted = undefined;
    x.of("P0001").contact = { email: "x" };
    x.of("P0002").notes = [{ at: "2026-01-02T03:04:05.000Z", by: "N0007", text: "viz P0777" }];
    (x.of("F0001").children as unknown[]).push({ person: "P0777", relation: "birth" });
  }));
  const of = (id: string) => p.records.find((r) => r.id === id) as unknown as Record<string, unknown>;
  assert.equal((of("R0001") as unknown as Repository).automation, "unknown");
  assert.equal(p.task.state, "open");
  assert.equal(p.task.what, "Křest Vojtěcha\nLhotáka".replace(" Voj", "[31m Voj"));
  assert.deepEqual(p.leftOut, ["person.contact", "task.awaitsPermission", "task.handed"]);
  assert.deepEqual([of("S0001").url, of("B0001").url], [undefined, undefined]);
  // no link to what is not in it
  assert.ok(!(of("F0001").children as { person: string }[]).some((c) => c.person === "P0777"));

  const bad: [(x: Parts) => void, string][] = [
    [(x) => (x.of("P0001").sex = "?"), "P0001"],
    [(x) => (x.of("P0001").id = "../../P0001"), "../../P0001"],
    [(x) => (x.of("P0002").id = "P0001"), "P0001"],
    [(x) => (x.of("P0002").id = "P900001"), "P900001"],
    [(x) => ((x.of("P0001").events as Record<string, unknown>[])[0]!.id = "E900001"), "E900001"],
    [(x) => ((x.of("P0002").events as Record<string, unknown>[])[0]!.id = (x.of("P0001").events as Record<string, unknown>[])[0]!.id), "fact"],
    [(x) => x.records.push({ ...x.of("T0001"), id: "T0002" }), "T0001"],
    [(x) => (x.manifest.task = "T0002"), "T0002"],
    [(x) => x.records.push({ ...x.of("G0001"), id: "G0002" }), "research"],
    [(x) => (x.manifest.handover.id = "../../config"), "strom-task.json"],
    [(x) => (x.manifest.handover.token = "x"), "strom-task.json"],
    [(x) => (x.manifest.lang = "../cs"), "strom-task.json"],
    [(x) => (x.manifest.ids = { from: 1 }), "number"],
  ];
  for (const [change, about] of bad) refused(make(change), "bad", about);
  assert.equal(Object.getPrototypeOf(readTaskPack(make((x) => x.records.push(JSON.parse('{"id":"P0888","type":"__proto__"}')))).records), Array.prototype);
});

test("the material of the person: its file taken by its content, a name without a path", () => {
  const p = readTaskPack(make((x) => {
    const data = Buffer.from("%PDF-1.7 dopis");
    const name = `media/${hash(data)}.pdf`;
    x.files.set(name, data);
    x.manifest.media.push({ id: "I0001", file: name, sha256: hash(data), bytes: data.length, mime: "application/pdf" });
    x.records.push({ id: "I0001", type: "input", created: x.records[0]!.created, updated: x.records[0]!.updated, name: "..\\..\\dopis.pdf", kind: "document", state: "processed", sha: hash(data), file: "media:/etc/passwd", mime: "text/html", notes: [] });
  }, "own"));
  const i = p.records.find((r) => r.id === "I0001") as Input;
  assert.match(i.file!, /^media:media\/[0-9a-f]{2}\/[0-9a-f]{2}\/[0-9a-f]{64}\.pdf$/u);
  assert.deepEqual([i.name, i.mime], ["dopis.pdf", "application/pdf"]);
});

test("the notes: names every system takes, one end of line; for another person none", () => {
  const note = (x: Parts, name: string, text = "x") => {
    (x.manifest.texts as string[]).push(name);
    x.files.set(name, Buffer.from(text));
  };
  const p = readTaskPack(make((x) => {
    note(x, "texts/čtení/M0001: list?.md", "první\r\ndruhý\u0007");
    note(x, "texts/aux.md");
    note(x, "texts/Čtení/konec .md");
    note(x, "texts/a:b.md", "1");
    note(x, "texts/A?B.md", "2");
    x.files.set("texts/nejmenovaná.md", Buffer.from("x"));
  }, "own"));
  assert.deepEqual(p.notes, [
    { name: "Lhota.md", text: "S0002: srovnat.\n" }, { name: "čtení/M0001 list .md", text: "první\ndruhý" }, { name: "aux-1.md", text: "x" },
    { name: "Čtení/konec .md", text: "x" }, { name: "a b.md", text: "1" }, { name: "A B (2).md", text: "2" },
  ]);
  assert.deepEqual(p.leftOut, ["texts/nejmenovaná.md"]);
  for (const name of ["texts/.profile.md", "texts/spustit.sh", "texts/.git/config.md"]) refused(make((x) => note(x, name), "own"), "bad", name);
  const other = readTaskPack(make((x) => ((x.manifest.texts = []), note(x, "texts/x.md"))));
  assert.deepEqual([other.notes, other.leftOut], [[], ["texts/x.md"]]);
});

/** Windows, the file at `file` held by another program for the first `times` openings. */
function heldOnWindows(t: TestContext, file: string, times: number, code: string): () => number {
  const was = Object.getOwnPropertyDescriptor(process, "platform")!;
  Object.defineProperty(process, "platform", { ...was, value: "win32" });
  t.after(() => Object.defineProperty(process, "platform", was));
  const open = fs.openSync;
  let asked = 0;
  t.mock.method(fs, "openSync", (f: fs.PathLike, ...rest: [fs.OpenMode, fs.Mode?]) => {
    if (String(f) === file && ++asked <= times) throw Object.assign(new Error(`${code}: resource busy or locked, open '${file}'`), { code, path: file });
    return open(f, ...rest);
  });
  return () => asked;
}

test("a file another program holds for a moment (an antivirus after the download) is read once it lets go", (t) => {
  const file = make(() => undefined);
  const whole = readTaskPack(file);
  for (const code of ["EBUSY", "EPERM"]) {
    const asked = heldOnWindows(t, file, 3, code);
    assert.deepEqual(readTaskPack(file).records, whole.records);
    assert.ok(asked() > 3, code);
    t.mock.restoreAll();
  }
});

test("one held for good is said to be held, not damaged", (t) => {
  const file = make(() => undefined);
  heldOnWindows(t, file, Infinity, "EBUSY");
  // what strom says of it in every language: ui.error.fs.held (test/cli/held-file.test.ts)
  assert.throws(() => readTaskPack(file), (e: HeldError) => !(e instanceof StromError) && e.code === "EBUSY" && e.heldFile === file);
});
