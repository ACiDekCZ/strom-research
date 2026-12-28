// Two people joined into one in the Strom app, sent, edited, taken back — as its file says it: the one kept has the facts
// of both, the other's without the research's number (the app drops it), its own under it; `_STROM_MERGED` says who went.
// What both say alike is in the research once, with the sources of both (1223 I3); what differs in anything, a house
// number alone, is a fact of its own, and a later edit or deletion in the same window is of that one (I1); taken back,
// each has their own again, nothing more, nothing waits (I6). Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { hasGit } from "../helpers.ts";
import { ASKS, PERSON, given, inRecord, on, send, waits } from "./sync-delete-matrix.helpers.ts";
import { S1, S2, BURI, HOME, world, factsIn, inOne, bare, joined, facts, said, answer, edit } from "./sync-merge.helpers.ts";

const opts = { skip: !hasGit };
for (const numbered of [true, false])
  test(`someone made in the app, joined with one of the research's who has the same burial from a record: its source stays (I3)${numbered ? "" : ", no number in the file"}`, opts, async () => {
    // (a fact of someone else's gives the file its numbers)
    const w = await world(numbered ? [["OCCU", "--value", "kovář"]] : [], [[...BURI, ...S2]]);
    try {
      const text = given(w);
      const start = (await send(w, text)).intake;
      // the one kept is the app's own: its burial first, of no source, then the research's of its source; the number of the research's person is its now
      const file = inRecord(text, "P0002", (r) => {
        const theirs = factsIn(r).map(bare);
        const rest = r.split(/\n(?=1 )/u).filter((f) => !/^1 BURI/u.test(f)).join("\n").replace("Matoušek", "Matěj");
        return [rest, "1 BURI\n2 DATE 1 MAY 1850", ...theirs].join("\n");
      });
      const r = await send(w, on(file, start));
      assert.deepEqual(said(r), ["name.changed correct"]);
      assert.deepEqual(facts(w, "P0002"), ["BURI|1 MAY 1850||S0002|"]);
      assert.deepEqual(said(await send(w, on(file, r.intake))), []);
      assert.deepEqual(facts(w, "P0002"), ["BURI|1 MAY 1850||S0002|"]);
    } finally {
      w.cleanup();
    }
  });

for (const [kept, gone] of [["P0001", "P0002"], ["P0002", "P0001"]] as const)
  test(`one of two homes differing in the house only, edited and deleted after the people were joined (I1): ${gone} into ${kept}`, opts, async () => {
    const [a, b] = [[[...HOME, "--house", "14"]], [[...HOME, "--house", "14"], [...HOME, "--house", "15"]]];
    const w = kept === "P0001" ? await world(a, b) : await world(b, a);
    try {
      const text = given(w);
      const start = (await send(w, text)).intake;
      const both = joined(text, kept, gone);
      const has = (...h: string[]) => assert.deepEqual(facts(w, kept), h.map((x) => `RESI|${x}||`).sort());
      let r = await send(w, on(both, start));
      has("1850|14", "1850|15");
      const steps: [string, string[]][] = [
        [edit(both, kept, /ADDR [^\n]*15/u, (f) => f.replace(/(ADDR [^\n]*)15/u, "$199")), ["1850|14", "1850|99"]],
        [edit(both, kept, /ADDR [^\n]*15/u, (f) => f.replace("DATE 1850", "DATE 1861")), ["1850|14", "1861|15"]],
        [edit(both, kept, /ADDR [^\n]*15/u, () => ""), ["1850|14"]],
        [both, ["1850|14", "1850|15"]],
      ];
      for (const [file, want] of steps) {
        r = await send(w, on(file, r.intake));
        has(...want);
        assert.deepEqual(said(await send(w, on(file, r.intake))), [], "sent again, nothing new");
      }
      assert.deepEqual(waits(w), []);
      await send(w, on(text, r.intake));
      has("1850|14");
      assert.equal(facts(w, gone).length, 2, "taken back, the other has theirs");
      assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
    } finally {
      w.cleanup();
    }
  });

for (const marked of [true, false])
  test(`joined, sent and taken back: the source and the witness who came with the other go with them, nothing asked (I6)${marked ? "" : ", an app that says no _STROM_MERGED"}`, opts, async () => {
    const w = await world([[...BURI, ...S1]], [[...BURI, ...S2, "--with", "priest:Vavřinec Lhoták"]]);
    try {
      const text = given(w);
      const start = (await send(w, text)).intake;
      const both = marked ? joined(text) : joined(text).replace(/^1 _STROM_MERGED .*\n2 _INTO .*\n/mu, "");
      let r = await send(w, on(both, start));
      assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|Vavřinec Lhoták"]);
      r = await send(w, on(text, r.intake));
      assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001|"]);
      assert.deepEqual(facts(w, "P0002"), ["BURI|1 MAY 1850||S0002|Vavřinec Lhoták"]);
      assert.deepEqual(waits(w), []);
      assert.deepEqual(said(await send(w, on(text, r.intake))), [], "sent again, nothing new");
      // joined once more: both again
      r = await send(w, on(both, r.intake));
      assert.ok(facts(w)[0]!.includes("Vavřinec Lhoták"), facts(w)[0]);
    } finally {
      w.cleanup();
    }
  });

test("a source given to a fact in the app, sent, and taken off it again in the same window: it goes; one of another window's stays, said", opts, async () => {
  const w = await world([[...BURI, ...S1]], [[...BURI, ...S2]]);
  try {
    const text = given(w);
    const start = (await send(w, text)).intake;
    const cite = /^2 SOUR @S0*2@(?:\n[3-9] .*)*/mu.exec(factsIn(inOne(text, "P0002")).join("\n"))![0];
    const two = edit(text, "P0001", /^1 BURI/u, (f) => `${f}\n${cite}`);
    let r = await send(w, on(two, start));
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|"]);
    r = await send(w, on(text, r.intake));
    assert.deepEqual(said(r), ["fact.uncite user"]);
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001|"]);
    assert.deepEqual(said(await send(w, on(text, r.intake))), []);
    // sent by one window, not in the data of the other (its _STROM_BASE says so)
    r = await send(w, on(two, r.intake));
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|"]);
    r = await send(w, on(text, r.intake, start));
    assert.deepEqual(r.changes.map((c: any) => [c.kind, c.action, c.code]), [["fact.uncite", "report", "sentSince"]]);
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|"]);
  } finally {
    w.cleanup();
  }
});

test("a record's fact changed in the app and deleted there before the answer (I4): one question of it, the last meant; taken back, the edit's again; that too, none", opts, async () => {
  const w = await world([["OCCU", "--value", "kovář", "--date", "1850", ...S1]], []);
  try {
    const text = given(w);
    const start = (await send(w, text)).intake;
    const other = edit(text, "P0001", /^1 OCCU/u, (f) => f.replaceAll("kovář", "kolář"));
    const none = edit(text, "P0001", /^1 OCCU/u, () => "");
    const asked = () => waits(w).map((x) => x.claims.map((c: { value: string }) => c.value).join(" > "));
    let r = await send(w, on(other, start), ASKS);
    assert.deepEqual(asked(), ["kovář, 1850 > kolář, 1850"]);
    r = await send(w, on(none, r.intake), ASKS);
    assert.deepEqual(asked(), ["kovář, 1850 > "]);
    r = await send(w, on(other, r.intake), ASKS);
    assert.deepEqual(asked(), ["kovář, 1850 > kolář, 1850"]);
    r = await send(w, on(text, r.intake));
    assert.deepEqual(asked(), []);
    r = await send(w, on(other, r.intake), ASKS);
    r = await send(w, on(none, r.intake), ASKS);
    await answer(w, "user");
    assert.deepEqual(facts(w), [], "gone, as the person said last");
    assert.deepEqual(waits(w), []);
    assert.deepEqual((await send(w, given(w))).changes, []);
  } finally {
    w.cleanup();
  }
});

test("the send with such a deletion undone (I4): the question it closed waits again, its own no more", opts, async () => {
  const w = await world([["OCCU", "--value", "kovář", "--date", "1850", ...S1]], []);
  try {
    const text = given(w);
    const start = (await send(w, text)).intake;
    const asked = () => waits(w).map((x) => x.claims.map((c: { value: string }) => c.value).join(" > "));
    let r = await send(w, on(edit(text, "P0001", /^1 OCCU/u, (f) => f.replaceAll("kovář", "kolář")), start), ASKS);
    r = await send(w, on(edit(text, "P0001", /^1 OCCU/u, () => ""), r.intake), ASKS);
    assert.deepEqual(asked(), ["kovář, 1850 > "]);
    await w.ok(["sync", "undo", r.input!, "--reason", "x"], PERSON);
    assert.deepEqual(asked(), ["kovář, 1850 > kolář, 1850"]);
  } finally {
    w.cleanup();
  }
});

test("a fact's deletion waits, two of it alike: its person joined into another is no failure of the send (1224)", opts, async () => {
  const w = await world([BURI], [[...HOME, "--house", "14", ...S2], [...HOME, "--house", "15"]]);
  try {
    const text = given(w);
    const off = edit(text, "P0002", /ADDR čp\. 14/u, () => "");
    let r = await send(w, on(off, (await send(w, text)).intake));
    assert.equal(waits(w).length, 1);
    r = await send(w, on(joined(off), r.intake));
    assert.deepEqual([facts(w), waits(w).length], [["BURI|1 MAY 1850|||", "RESI|1850|15||"], 1]);
    await send(w, on(text, r.intake));
    assert.deepEqual([facts(w), facts(w, "P0002"), waits(w)], [["BURI|1 MAY 1850|||"], ["RESI|1850|14|S0002|", "RESI|1850|15||"], []]);
  } finally {
    w.cleanup();
  }
});

test("a house changed at a record's fact and taken back in the app: its question closes (1224)", opts, async () => {
  const w = await world([[...HOME, "--house", "14", ...S1]], []);
  try {
    const text = given(w);
    const other = edit(text, "P0001", /^1 RESI/u, (f) => f.replace("čp. 14", "čp. 23"));
    let r = await send(w, on(other, (await send(w, text)).intake), ASKS);
    assert.equal(waits(w).length, 1);
    r = await send(w, on(other, r.intake), ASKS);
    assert.equal(waits(w).length, 1, "sent again: it waits");
    await send(w, on(text, r.intake));
    assert.deepEqual([facts(w), waits(w)], [["RESI|1850|14|S0001|"], []]);
  } finally {
    w.cleanup();
  }
});

test("someone's fact changed before the two are joined: all taken back at once, it is as it was (1224)", opts, async () => {
  const w = await world([BURI], [BURI]);
  try {
    const text = given(w);
    const other = edit(text, "P0002", /^1 BURI/u, (f) => f.replace("1 MAY 1850", "1865"));
    let r = await send(w, on(other, (await send(w, text)).intake));
    assert.deepEqual(facts(w, "P0002"), ["BURI|1865|||"]);
    r = await send(w, on(joined(other), r.intake));
    await send(w, on(text, r.intake));
    assert.deepEqual([facts(w), facts(w, "P0002"), waits(w)], [["BURI|1 MAY 1850|||"], ["BURI|1 MAY 1850|||"], []]);
  } finally {
    w.cleanup();
  }
});
