// Someone deleted in the Strom app who had a partner and no child with them: their marriage goes with them, one a record
// gives with the answer about them (the matrix, sync-delete-matrix.helpers.ts, has the ways back).
import test from "node:test";
import assert from "node:assert/strict";
import { markServedWithMedia } from "../../src/core/treemedia.ts";
import { hasGit } from "../helpers.ts";
import { changed, head, inRecord, matrix, on, PERSON, send, state, waits, withoutPerson, type Matrix } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const has = (m: Matrix, id: string) => state(m.w).some((l) => l.startsWith(`${id} {`));
const facts = (m: Matrix, family: string) => state(m.w).filter((l) => l.startsWith(`${family} events`));
const world = async (run: (m: Matrix) => Promise<void>, before?: Parameters<typeof matrix>[0]) => {
  const m = await matrix(before);
  try {
    await run(m);
  } finally {
    m.w.cleanup();
  }
};

for (const [what, person, partner, family] of [["wedding", "P0015", "P0014", "F0006"], ["divorce", "P0021", "P0022", "F0009"]] as const) {
  test(`a ${what} a record gives: asked, nothing lost before the answer; removed, both go, undone, both are back`, opts, () =>
    world(async (m) => {
      const was = state(m.w);
      const gone = await send(m.w, on(withoutPerson(person)(m.text), m.intake));
      assert.deepEqual(state(m.w), was);
      const [asked, ...more] = waits(m.w);
      assert.equal(more.length, 0);
      await m.w.ok(["conflict", "resolve", asked!.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
      assert.deepEqual([has(m, person), has(m, family), facts(m, family), has(m, partner)], [false, false, [], true]);
      const after = state(m.w);
      assert.deepEqual((await send(m.w, on(withoutPerson(person)(m.text), gone.intake))).changes, []);
      assert.deepEqual(state(m.w), after);
      // decided the other way: everything as it was
      await m.w.ok(["conflict", "resolve", asked!.id, "--take", "research", "--reasoning", "přece jen ponechat", "--source", "S2", "--reason", "přece jen ponechat"], PERSON);
      assert.deepEqual(changed(was, state(m.w)), { gone: [], came: [] });
    }));

  test(`a ${what} a record gives: kept, everything stays and it is not asked again`, opts, () =>
    world(async (m) => {
      const was = state(m.w);
      const gone = await send(m.w, on(withoutPerson(person)(m.text), m.intake));
      await m.w.ok(["conflict", "resolve", waits(m.w)[0]!.id, "--take", "research", "--reasoning", "ponechat"], PERSON);
      assert.deepEqual(state(m.w), was);
      await send(m.w, on(withoutPerson(person)(m.text), gone.intake));
      assert.deepEqual(state(m.w), was);
      assert.deepEqual(waits(m.w), []);
    }));
}

test("an archive takes the marriage with the person too", opts, () =>
  world(async (m) => {
    await m.w.ok(["mode", "archive"], PERSON);
    await send(m.w, on(withoutPerson("P0012")(m.text), m.intake));
    assert.deepEqual([has(m, "P0012"), has(m, "F0004"), facts(m, "F0004"), has(m, "P0011")], [false, false, [], true]);
  }));

test("a fact an older window adds to a marriage gone with its partner is not lost", opts, () =>
  world(async (m) => {
    await send(m.w, on(withoutPerson("P0012")(m.text), m.intake));
    const own = inRecord(m.text, "F0004", (r) => `${r}\n1 ENGA\n2 DATE 1859`);
    await send(m.w, on(own, m.intake));
    const all = state(m.w).join("\n") + JSON.stringify(waits(m.w));
    assert.match(all, /1859/u);
    assert.ok(!facts(m, "F0004").length);
  }));

test("a marriage a strom before left with one partner stays as it is: nothing of it changes unasked", opts, () =>
  world(async (m) => {
    // the person removed alone, as before
    await m.w.ok(["person", "retract", "P12", "--reason", "odebráno v aplikaci Strom"], PERSON);
    const was = state(m.w);
    assert.ok(has(m, "F0004") && facts(m, "F0004").length);
    const alone = withoutPerson("P0012")(m.text);
    const fam = /\n0 @F0004@ FAM(?:\n[1-9][^\n]*)*/u.exec(m.text)![0].replace(/\n1 WIFE [^\n]*/u, "");
    const text = (alone.includes("0 @F0004@ FAM") ? alone : alone.replace(/\n0 TRLR/u, `${fam}\n0 TRLR`)).replace(/^1 _STROM_HEAD \S+/mu, `1 _STROM_HEAD ${head(m.w)}`);
    markServedWithMedia(m.w.cwd, head(m.w));
    const r = await send(m.w, on(text, m.intake));
    assert.deepEqual(r.changes, []);
    assert.deepEqual(state(m.w), was);
  }));
