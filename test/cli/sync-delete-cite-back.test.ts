// A source of a name or of a couple taken off in the Strom app by the person's answer comes back there with an undo,
// though an event of theirs cites the same source: at once or step by step, by the first send of a window or a later one
// (1223 F1). Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import type { Family, Person } from "../../src/core/model.ts";
import { PERSON, given as exported, inRecord, off, on, open, send, state as holds, waits } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit };
const NAME = off("P0001", /^1 NAME Matouš \/Lhota/u);
const BIRTH = off("P0001", /^1 BIRT/u);
const DIVORCE = off("F0001", /^1 DIV/u);
/** The file as the app has it: what a name cites is the person's (1 SOUR). */
const given = (w: World) =>
  open(w).get<Family>("F0001") ? exported(w) : inRecord(exported(w), "P0001", (r) => {
    const cites = [...r.matchAll(/\n2 SOUR @S0001@(?:\n3 [^\n]*)*(?=\n1 NAME|\n1 SEX|\n2 TYPE aka)/gu)].map((m) => m[0]);
    return cites.reduce((x, c) => x.replace(c, "") + c.replace(/\n(\d)/gu, (_m, n: string) => `\n${Number(n) - 1}`), r);
  });
/** What the research holds, but the source of the day's sends (each sync makes it). */
const state = (w: World) => holds(w).filter((l) => !l.includes('"kind":"family-tree"'));
/** The source of the person or the couple themselves. */
const CITE = (id: string) => off(id, /^1 SOUR/u);
type Edit = (t: string) => string;
const all = (...edits: Edit[]): Edit => (t) => edits.reduce((x, e) => e(x), t);

async function world(couple: boolean): Promise<World> {
  const w = new World();
  await w.ready(`world ${JSON.stringify([couple])}`, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["source", "add", "Zápis ve Lhotě", "--kind", "baptism", "--transcript", "Zapsáno."], PERSON);
    await w.ok(["person", "add", "Matouš /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["person", "add", "Rozálie /Hluchavka/", "--sex", "F"], PERSON);
    const cite = ["--cite", "S1", "--locator", "fol. 7"];
    if (couple) {
      await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", ...cite], PERSON);
      await w.ok(["event", "add", "F1", "DIV", "--date", "1850", ...cite, "--status", "probable"], PERSON);
    } else {
      await w.ok(["name", "add", "P1", "Matouš /Lhota/", ...cite, "--status", "probable"], PERSON);
      await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", ...cite, "--status", "probable"], PERSON);
    }
  });
  return w;
}

const cited = (w: World, id: string) => {
  const rec = open(w).get<Person | Family>(id)!;
  return rec.type === "person" ? rec.names.map((n) => (n.citations ?? []).map((c) => `${c.source} ${c.locator}`)) : (rec.citations ?? []).map((c) => `${c.source} ${c.locator}`);
};

/** The edits sent one after another, the questions of these answered for the app, the undo's states sent one after another. */
async function run(id: string, sends: Edit[], answers: RegExp[], undo: Edit[]): Promise<void> {
  for (const first of [true, false]) {
    const w = await world(id.startsWith("F"));
    try {
      const text = given(w);
      const before = state(w);
      const cites = cited(w, id);
      let at = first ? undefined : (await send(w, text)).intake;
      const sent = async (e: Edit) => {
        const r = await send(w, at ? on(e(text), at) : e(text));
        at = r.intake;
        return r;
      };
      for (const e of sends) await sent(e);
      for (const re of answers) {
        const q = waits(w).find((x) => re.test(x.title));
        assert.ok(q, `asked: ${re} of ${waits(w).map((x) => x.title).join(" / ")}`);
        await w.ok(["conflict", "resolve", q.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
      }
      assert.notDeepEqual(cited(w, id), cites, "taken off");
      for (const e of [...undo, (t: string) => t]) await sent(e);
      assert.deepEqual(cited(w, id), cites, `${first ? "first" : "later"} send: cited where it was`);
      assert.deepEqual(state(w), before, `${first ? "first" : "later"} send: all back`);
      assert.deepEqual(waits(w), []);
      assert.deepEqual((await sent((t) => t)).changes, [], "sent again, nothing new");
      assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
    } finally {
      w.cleanup();
    }
  }
}

const SOURCE = /Source of|Pramen u/u;
const OTHER = /name|jméno/iu;
const person = all(CITE("P0001"), BIRTH);
test("a name's source and a birth of the same taken off, the source on the person's word, all put back at once (F1)", opts, () => run("P0001", [person], [SOURCE], []));
test("…the name taken off too, after its source (F1)", opts, () => run("P0001", [all(person, NAME)], [SOURCE, OTHER], []));
test("…the name before its source (F1)", opts, () => run("P0001", [all(person, NAME)], [OTHER, SOURCE], []));
test("…step by step: the birth first, then the source (F1)", opts, () => run("P0001", [BIRTH, person], [SOURCE], [CITE("P0001")]));
test("…step by step: the source first, then the birth (F1)", opts, () => run("P0001", [person], [SOURCE], [BIRTH]));
test("…step by step: the birth, the name, then the source (F1)", opts, () => run("P0001", [all(person, NAME)], [SOURCE, OTHER], [all(CITE("P0001"), NAME), CITE("P0001")]));
const couple = all(CITE("F0001"), DIVORCE);
test("a couple's source and their divorce by the same, put back at once (F1)", opts, () => run("F0001", [couple], [SOURCE], []));
test("…step by step: the divorce first, then the source (F1)", opts, () => run("F0001", [DIVORCE, couple], [SOURCE], [CITE("F0001")]));
test("…step by step: the source first, then the divorce (F1)", opts, () => run("F0001", [couple], [SOURCE], [DIVORCE]));

test("taken off again after it came back: asked about again; an undo of the send that put it back takes it off (F1)", opts, async () => {
  const w = await world(false);
  try {
    const text = given(w);
    const cites = cited(w, "P0001");
    const a = await send(w, person(text));
    await w.ok(["conflict", "resolve", waits(w).find((x) => SOURCE.test(x.title))!.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
    const off1 = cited(w, "P0001");
    const b = await send(w, on(text, a.intake));
    assert.deepEqual(cited(w, "P0001"), cites);
    const c = await send(w, on(person(text), b.intake));
    assert.equal(waits(w).filter((x) => SOURCE.test(x.title)).length, 1);
    assert.deepEqual(cited(w, "P0001"), cites);
    await send(w, on(text, c.intake));
    assert.deepEqual(waits(w), []);
    await w.ok(["sync", "undo", b.input!], PERSON);
    assert.deepEqual(cited(w, "P0001"), off1);
  } finally {
    w.cleanup();
  }
});
