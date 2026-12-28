// Many people a file of the Strom app lacks at once (spec neuplny-soubor, V1–V6): one question of all of them, nothing
// taken away; kept all (the next send asks nothing), gone through one by one, taken back; a later send asks in its place,
// the people back close it; an app before asks as ever. The files are as the app itself writes them (asApp). Made-up names.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { copyOf, given, head, on, open, PERSON, send, state, undo, waits, withoutPerson, changed } from "./sync-delete-matrix.helpers.ts";
import type { SyncInput } from "../../src/core/sync.ts";
import { missingWaiting } from "../../src/core/sync.ts";
import type { Conflict, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 600_000 };
const PEOPLE = 435;
const newApp = (t: string) => t.replace("2 VERS 3.41.0", "2 VERS 3.42.0");
/** A file of the window that has the research as it was given now. */
const file = (w: World, tree?: string) => newApp(given(w, tree));
const pid = (n: number) => `P${String(n).padStart(4, "0")}`;
/** That many people out of a file, the last ones. */
const less = (t: string, n: number, from = PEOPLE) => Array.from({ length: n }, (_, i) => pid(from - i)).reduce((x, id) => withoutPerson(id)(x), t);
const alive = (w: World) => open(w).list<Person>("person").filter((p) => !p.retracted && !p.mergedInto).length;
const missing = (w: World) => missingWaiting(open(w));
const removals = (w: World) => waits(w).filter((x) => x.fact === "PERSON");

let made: World | undefined;
/** 435 people, couples with a child among them, one of a record: as the app and the person made them. */
async function people(): Promise<World> {
  if (!made) {
    const w = (made = new World());
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", "--place", "Lhota", "--cite", "S1"], PERSON);
    const more: string[] = [];
    for (let i = 2; i <= PEOPLE; i++) more.push(`0 @N${i}@ INDI\n1 NAME ${["Matěj", "Řehoř", "Žofie"][i % 3]} ${i} /Lhotský/\n1 SEX ${i % 2 ? "F" : "M"}\n1 BIRT\n2 DATE ${1500 + i}`);
    for (let i = 2; i + 2 <= PEOPLE; i += 6) more.push(`0 @NF${i}@ FAM\n1 HUSB @N${i}@\n1 WIFE @N${i + 1}@\n1 CHIL @N${i + 2}@\n1 MARR\n2 DATE ${1525 + i}`);
    await send(w, given(w).replace(/\n(?=0 TRLR)/u, `\n${more.join("\n")}\n`));
    assert.equal(alive(w), PEOPLE);
  }
  return copyOf(made);
}
test.after(() => made?.cleanup());

test("5 % missing: gone as ever, no question of all; 30 % and 70 %: one question, nobody gone", opts, async () => {
  const few = await people();
  const some = await people();
  const most = await people();
  try {
    const r = await send(few, less(file(few), 21));
    assert.equal(missing(few), undefined);
    assert.ok(!r.changes.some((c) => c.kind === "people.missing"));
    assert.equal(r.changes.filter((c) => c.kind === "person.gone").length, 21);
    for (const [w, n] of [[some, 131], [most, 305]] as const) {
      const was = state(w);
      const s = await send(w, less(file(w), n));
      assert.deepEqual(changed(was, state(w)), { gone: [], came: [] }, `${n}: nothing of the research changed`);
      assert.deepEqual([missing(w)!.input, missing(w)!.people.length, missing(w)!.of], [s.input, n, PEOPLE]);
      assert.deepEqual([removals(w).length, s.changes.filter((c) => c.kind === "people.missing").length, s.changes.some((c) => c.kind === "person.gone")], [0, 1, false]);
      assert.equal(waits(w).length, 0, "the couples they were in ask nothing of their own");
    }
  } finally {
    few.cleanup();
    some.cleanup();
    most.cleanup();
  }
});

test("kept all: the same send again and one lacking a few more ask nothing of them; taken back they wait again", opts, async () => {
  const w = await people();
  try {
    const text = less(file(w), 131);
    const s = await send(w, text);
    const was = state(w);
    const at = head(w);
    const r = (await w.ok(["sync", "missing", s.input!, "--keep", "--json"], PERSON)).json;
    assert.deepEqual([r.answer, r.kept, r.input], ["keep", 131, s.input]);
    assert.equal(open(w).readOps().filter((o) => o.op === "input.missing").length, 1);
    assert.notEqual(head(w), at);
    assert.equal(missing(w), undefined);
    const kept = open(w).list<Conflict>("conflict").filter((x) => x.fact === "PERSON");
    assert.ok(kept.length === 131 && kept.every((x) => x.state === "resolved" && x.taken === "research" && x.decidedBy === "user" && x.resolution && x.reasoning));
    assert.deepEqual(changed(was, state(w)), { gone: [], came: [] });
    // taken back: closed with no decision, the question of all waits again — and is answered again
    assert.equal((await w.ok(["sync", "missing", "--undo", "--json"], PERSON)).json.waiting, 131);
    assert.deepEqual([missing(w)!.input, missing(w)!.people.length, removals(w).length], [s.input, 131, 0]);
    await w.ok(["sync", "missing", "--keep"], PERSON);
    const again = await send(w, on(text, s.intake));
    assert.deepEqual([missing(w), removals(w).length, again.changes.filter((c) => c.action === "conflict").length], [undefined, 0, 0]);
    // the window goes on from there: ten more out are ten, asked or gone as ever — never the 131 again
    const ten = await send(w, on(less(text, 10, PEOPLE - 131), again.intake));
    assert.equal(missing(w), undefined);
    assert.ok(!ten.changes.some((c) => c.kind === "person.gone" && c.action !== "report" && Number(c.person.slice(1)) > PEOPLE - 131), JSON.stringify(ten.changes.slice(0, 3)));
    assert.ok(alive(w) >= PEOPLE - 10);
  } finally {
    w.cleanup();
  }
});

test("one by one: a question each, decided alone; the answer taken back only before one is decided", opts, async () => {
  const w = await people();
  try {
    const s = await send(w, less(file(w), 131));
    const r = (await w.ok(["sync", "missing", "--each", "--json"], PERSON)).json;
    assert.deepEqual([r.asked, removals(w).length, missing(w)], [131, 131, undefined]);
    await w.ok(["sync", "missing", s.input!, "--undo"], PERSON);
    assert.deepEqual([removals(w).length, missing(w)!.people.length], [0, 131]);
    await w.ok(["sync", "missing", "--each"], PERSON);
    const one = removals(w).find((x) => x.subject[0] === pid(PEOPLE))!;
    await w.ok(["conflict", "resolve", one.id, "--take", "user", "--reasoning", "Smazáno v aplikaci."], PERSON);
    assert.equal(alive(w), PEOPLE - 1);
    const late = await w.run(["sync", "missing", "--undo", "--json"], PERSON);
    assert.notEqual(late.code, 0);
    assert.match(late.out + late.err, /missing\.decided/u);
    assert.equal(removals(w).length, 130);
    const none = await w.run(["sync", "missing", "--keep", "--json"], PERSON);
    assert.match(none.out + none.err, /sync\.missing\.none/u);
  } finally {
    w.cleanup();
  }
});

test("while it waits: the same file says nothing new, another asks in its place, the people back close it, few left are asked each", opts, async () => {
  const w = await people();
  try {
    const whole = file(w);
    const text = less(whole, 131);
    const a = await send(w, text);
    const same = await send(w, on(text, a.intake));
    assert.deepEqual([same.changes.filter((c) => c.action !== "report"), missing(w)!.input], [[], a.input]);
    const b = await send(w, on(less(text, 20, PEOPLE - 131), same.intake));
    assert.deepEqual([missing(w)!.input, missing(w)!.people.length, removals(w).length], [b.input, 151, 0]);
    assert.equal(open(w).get<SyncInput>(a.input!)!.sync!.missing!.closed, b.input);
    // its send taken back: the one before waits again
    await undo(w, b.input!);
    assert.deepEqual([missing(w)!.input, missing(w)!.people.length], [a.input, 131]);
    const few = await send(w, on(less(whole, 7), same.intake));
    assert.deepEqual([missing(w), removals(w).map((x) => x.subject[0]).sort()], [undefined, Array.from({ length: 7 }, (_, i) => pid(PEOPLE - 6 + i))], JSON.stringify(few.changes.slice(0, 3)));
    assert.equal(alive(w), PEOPLE);
  } finally {
    w.cleanup();
  }
});

test("everybody back: the question closes by itself; the undo of the send that asked takes it away", opts, async () => {
  const w = await people();
  try {
    const whole = file(w);
    const a = await send(w, less(whole, 131));
    const back = await send(w, on(whole, a.intake));
    assert.deepEqual([missing(w), removals(w).length, back.changes.filter((c) => c.kind === "people.missing").map((c) => c.action)], [undefined, 0, ["correct"]]);
    const c = await send(w, on(less(whole, 131), back.intake));
    assert.equal(missing(w)?.input, c.input);
    await undo(w, c.input!);
    assert.equal(missing(w), undefined);
    assert.equal(alive(w), PEOPLE);
  } finally {
    w.cleanup();
  }
});

test("an app before the question: asked one by one, as ever; less than half the people: only said", opts, async () => {
  const w = await people();
  const half = await people();
  try {
    await send(w, less(given(w), 131));
    assert.deepEqual([missing(w), removals(w).length], [undefined, 131]);
    const was = state(half);
    await send(half, less(given(half), 305));
    assert.deepEqual([missing(half), removals(half).length, changed(was, state(half))], [undefined, 0, { gone: [], came: [] }]);
  } finally {
    w.cleanup();
    half.cleanup();
  }
});

test("the research sent back whole: no change", opts, async () => {
  const w = await people();
  try {
    const r = await send(w, file(w));
    assert.deepEqual(r.changes, []);
  } finally {
    w.cleanup();
  }
});

test("an archive: many people missing are one question there too, few go as ever", opts, async () => {
  const w = await people();
  const few = await people();
  try {
    for (const x of [w, few]) await x.ok(["mode", "archive"], PERSON);
    const was = state(w);
    await send(w, less(file(w), 131));
    assert.deepEqual([missing(w)?.people.length, alive(w), changed(was, state(w))], [131, PEOPLE, { gone: [], came: [] }]);
    await send(few, less(file(few), 21));
    assert.deepEqual([missing(few), alive(few)], [undefined, PEOPLE - 21]);
  } finally {
    w.cleanup();
    few.cleanup();
  }
});
