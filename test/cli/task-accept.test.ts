// The result of a task handed over, taken in by the research it was handed over from (spec 201 U5, strom task accept):
// here how the file is read (core/taskresultin.ts) — the results of format 1, whose they are, what is refused and with
// which words, the versions. Every text and record in it is somebody else's data. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, World } from "../helpers.ts";
import { StromError } from "../../src/core/errors.ts";
import { SCHEMA_VERSION } from "../../src/core/model.ts";
import { TASK_PACK_FORMAT, TASK_PACK_LIMITS } from "../../src/core/taskpack.ts";
import { handedOver, openResult, type TakenResult } from "../../src/core/taskresultin.ts";
import type { KnownTree, Tree } from "../../src/core/tree.ts";
import { FORMAT_1, changed, filesOf, partsOf, patched, zipped, type Parts } from "./task-open.helpers.ts";
import { handedWorld, RESULT } from "./task-accept.helpers.ts";
import type { Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const ANYTHING = { has: () => true };
const refused = (fn: () => unknown): StromError => {
  try {
    fn();
  } catch (e) {
    assert.ok(e instanceof StromError, String(e));
    return e;
  }
  throw new Error("not refused");
};
const detail = (e: StromError): string => String((e.details as { detail?: string } | undefined)?.detail ?? "");
const scratch = (name: string): string => path.join(new World().dir, name);
/** The result of format 1 with a change in it, read by the rules for another person. */
const read = (change: (p: Parts) => void, of: "person" | "own" = "person"): TakenResult => openResult(changed(scratch("result.zip"), RESULT[of], change)).take(of === "own" ? "own" : "other", ANYTHING);
const all = (tree: Tree): KnownTree[] => [{ name: "Lhotákovi", root: tree.root, lang: "cs", id: "x" }];

test("the results of format 1 are read by the research the task was handed over from", opts, async () => {
  for (const whom of ["person", "own"] as const) {
    const { tree, task } = await handedWorld(whom);
    const file = openResult(RESULT[whom]);
    const h = handedOver(tree, file.manifest, []);
    assert.equal(h.task.id, task);
    assert.equal(h.audience, whom === "own" ? "own" : "other");
    const taken = file.take(h.audience, { has: (id) => !!tree.get(id) });
    assert.deepEqual([...taken.records.keys()].sort(), partsOf(RESULT[whom]).records.map((r) => String(r.id)).sort());
    assert.deepEqual(taken.leftOut, []);
    assert.deepEqual(taken.absent, []);
    for (const f of taken.files) assert.equal(taken.read(f).length, f.bytes);
    assert.equal(taken.notes.length, whom === "own" ? 1 : 0);
  }
});

test("a folder a system made of the file is read as the file", opts, () => {
  const dir = scratch("T0001 result");
  for (const [name, data] of filesOf(partsOf(RESULT.person))) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), data);
  }
  assert.equal(openResult(dir).take("other", ANYTHING).records.size, 6);
});

test("a hand-over that does not say to whom is taken by the rules for another person", opts, async () => {
  const { tree } = await handedWorld("own", { own: undefined });
  assert.equal(handedOver(tree, openResult(RESULT.own).manifest, []).audience, "other");
});

test("whose result it is: another research here, none here, not from this package", opts, async () => {
  const { tree } = await handedWorld("person");
  const other = await handedWorld("own");
  const file = openResult(RESULT.own);
  const elsewhere = refused(() => handedOver(tree, file.manifest, [...all(tree), { name: "Zkušební", root: other.tree.root, lang: "cs", id: "x" }]));
  assert.equal(elsewhere.code, "task.accept-other");
  assert.equal(elsewhere.params?.name, "Zkušební");
  assert.equal(refused(() => handedOver(tree, file.manifest, all(tree))).code, "task.accept-unknown");
  // the number of the hand-over alone does not do
  const m = openResult(changed(scratch("r.zip"), RESULT.person, (p) => (p.manifest.handover.token = "x".repeat(43)))).manifest;
  assert.equal(refused(() => handedOver(tree, m, [])).code, "task.accept-token");
  const base = openResult(changed(scratch("r.zip"), RESULT.person, (p) => (p.manifest.handover.pack = "0".repeat(64)))).manifest;
  assert.equal(refused(() => handedOver(tree, base, [])).code, "task.accept-token");
});

test("a package instead of a result, a file that is none, one cut in the middle", opts, () => {
  const pack = refused(() => openResult(path.join(FORMAT_1, "person.zip")));
  assert.equal(pack.code, "task.accept-pack");
  assert.equal(pack.params?.task, "T0001");
  const none = scratch("not.zip");
  fs.writeFileSync(none, "Vojtěch Lhoták");
  assert.equal(refused(() => openResult(none)).code, "task.accept-bad");
  const cut = scratch("cut.zip");
  const whole = fs.readFileSync(RESULT.person);
  fs.writeFileSync(cut, whole.subarray(0, whole.length >> 1));
  assert.equal(refused(() => openResult(cut)).code, "task.accept-bad");
  assert.equal(refused(() => openResult(zipped(scratch("other.zip"), [["a.txt", Buffer.from("a")]]))).code, "task.accept-bad");
});

test("the versions: readable by an older strom, only by a newer one, what it needs, the schema of its records", opts, () => {
  const newer = (change: (p: Parts) => void) => refused(() => read(change));
  // a newer format an older strom may read: what it does not know is said, the rest is taken
  const r = read((p) => {
    p.manifest.format = TASK_PACK_FORMAT + 1;
    p.manifest.mood = "good";
    p.records[0]!.shade = "blue";
  });
  assert.deepEqual(r.leftOut, ["person.shade", "strom-task.json: mood"]);
  assert.equal(r.records.size, 6);
  for (const e of [
    newer((p) => ((p.manifest.format = TASK_PACK_FORMAT + 1), (p.manifest.minFormat = TASK_PACK_FORMAT + 1), (p.manifest.strom = "9.9.9"))),
    newer((p) => ((p.manifest.needs = ["x"]), (p.manifest.strom = "9.9.9"))),
    newer((p) => ((p.manifest.schema = SCHEMA_VERSION + 1), (p.manifest.strom = "9.9.9"))),
  ]) {
    assert.equal(e.code, "task.accept-newer");
    assert.equal(e.params?.strom, "9.9.9");
  }
  assert.equal(read((p) => (p.manifest.schema = 3)).records.size, 6);
  // a kind of record this strom does not know is left out and said
  assert.deepEqual(read((p) => ((p.records.push({ id: "Z900001", type: "zebra" })))).leftOut, ["zebra"]);
});

test("a damaged result is refused whole, with where", opts, () => {
  const bad: [string, (p: Parts) => void, RegExp][] = [
    ["a record twice", (p) => p.records.push(structuredClone(p.of("S900001"))), /twice/],
    ["a record not in order", (p) => (p.of("S900001").kind = 7), /S900001/],
    ["a new record the manifest does not name", (p) => (p.manifest.new = ["M900001", "Q900001"]), /S900001/],
    ["a changed record the manifest does not name", (p) => delete (p.manifest.changed as Raw).P0002, /P0002/],
    ["a number of this research said to be new", (p) => (p.manifest.new as string[]).push("P0001"), /new/],
    ["a new number said to be changed", (p) => ((p.manifest.changed as Raw).P900001 = { base: "0".repeat(64) }), /changed/],
    ["no hand-over", (p) => delete p.manifest.handover.id, /handover/],
    ["no result", (p) => delete p.manifest.result, /result/],
    ["a result before the first", (p) => ((p.manifest.result as Raw).seq = 0), /result/],
    ["a file with other content", (p) => p.files.set([...p.files.keys()].find((n) => n.startsWith("media/"))!, Buffer.from("something")), /M900001/],
    ["a file the manifest names and is not there", (p) => p.files.clear(), /M900001/],
    ["what is taken back without a number", (p) => (p.manifest.removed = [{ id: "x", reason: "" }]), /removed/],
  ];
  for (const [what, change, where] of bad) {
    const e = refused(() => read(change));
    assert.equal(e.code, "task.accept-bad", what);
    assert.match(`${detail(e)} ${e.params?.what}`, where, what);
  }
  // the records are not the ones the manifest names
  const p = partsOf(RESULT.person);
  const files = filesOf(p);
  files[1]![1] = Buffer.concat([files[1]![1], Buffer.from("\n")]);
  assert.equal(refused(() => openResult(zipped(scratch("r.zip"), files)).take("other", ANYTHING)).code, "task.accept-bad");
  // a record that did not go with the task
  assert.match(detail(refused(() => openResult(RESULT.person).take("other", { has: (id) => id !== "P0002" }))), /P0002/);
});

test("too much of anything is refused before it is read", opts, () => {
  for (const change of [
    (p: Parts) => (p.manifest.media = Array.from({ length: TASK_PACK_LIMITS.images + 1 }, () => p.manifest.media[0]!)),
    (p: Parts) => p.files.set("texts/x.md", Buffer.alloc(1)) && (p.manifest.media[0]!.bytes = TASK_PACK_LIMITS.image + 1),
  ])
    assert.ok(["task.accept-over", "task.accept-bad"].includes(refused(() => read(change)).code!));
  const bomb = patched(changed(scratch("r.zip"), RESULT.person, () => {}), "records.json", (b, at) => b.writeUInt32LE(0x7fffffff, at.central + 24));
  assert.ok(["task.accept-over", "task.accept-bad"].includes(refused(() => openResult(bomb).take("other", ANYTHING)).code!));
});

test("a scan that did not come is said, not refused; its source is taken without it", opts, () => {
  const r = read((p) => {
    p.records = p.records.filter((x) => x.id !== "M900001");
    p.manifest.new = ["Q900001", "S900001"];
    p.manifest.media = [];
    p.files.clear();
  });
  assert.deepEqual(r.absent, ["M900001"]);
  assert.deepEqual((r.records.get("S900001") as unknown as { media?: string[] }).media ?? [], []);
});

test("a session or a research in the result is not taken, nor what only its own research decides", opts, () => {
  const r = read((p) => {
    p.records.push({ id: "N900001", type: "session", created: "2026-01-02T03:04:05.000Z", updated: "2026-01-02T03:04:05.000Z", task: "T0001", state: "open", started: "2026-01-02T03:04:05.000Z", notes: [], summary: "" });
    (p.manifest.new as string[]).push("N900001");
  });
  assert.ok(!r.records.has("N900001"));
  assert.ok(r.leftOut.some((x) => x.startsWith("session")));
});
