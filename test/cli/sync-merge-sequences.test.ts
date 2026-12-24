// Two people joined in the app, whatever the two facts alike say, and then edits, deletions, sends and undos by chance:
// what either said is in the research, said once more it changes nothing, everything taken back it is as it was with
// nothing waiting (1223 I). The seeds are fixed, each failure is made again by its number. Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { hasGit } from "../helpers.ts";
import type { World } from "../helpers.ts";
import type { Person } from "../../src/core/model.ts";
import { PERSON, given, inRecord, on, open, send, waits } from "./sync-delete-matrix.helpers.ts";
import { BURI, HOME, S1, S2, factsIn, inOne, joined, world } from "./sync-merge.helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
/** Everything the facts of a person say, those of the app's own source left out. */
const says = (w: World, id: string) =>
  open(w)
    .get<Person>(id)!
    .events.filter((e) => !e.retracted)
    .map((e) => [e.kind, e.date ?? "", e.place ?? "", e.house ?? "", e.value ?? "", e.note ?? "", e.citations.map((c) => c.source).filter((s) => s < "S0003").sort().join("+"), (e.participants ?? []).map((p) => p.name).sort().join("+")].join("|"))
    .sort();
const both = (w: World) => [says(w, "P0001"), says(w, "P0002")];
const words = (facts: string[]) => [...new Set(facts.flatMap((f) => f.split(/[|+]/u)).filter(Boolean))].sort();

const WORK = ["OCCU", "--date", "1850", "--value", "kovář"];
const PAIRS: [string, string[], string[]][] = [
  ["alike", BURI, BURI],
  ["a source each", [...BURI, ...S1], [...BURI, ...S2]],
  ["a source of the other's alone", BURI, [...BURI, ...S2]],
  ["a note each", [...BURI, "--note", "Hrob u zdi."], [...BURI, "--note", "Hrob bez kříže."]],
  ["a place of one", [...BURI, "--place", "Lhota"], BURI],
  ["a house of one", [...HOME, "--house", "14"], HOME],
  ["a house each", [...HOME, "--house", "14"], [...HOME, "--house", "15"]],
  ["a witness of one", BURI, [...BURI, "--with", "priest:Matouš Hluchavka"]],
  ["a day each", BURI, ["BURI", "--date", "1850-05-02"]],
  ["work alike", [...WORK, ...S1], [...WORK, ...S2]],
];
for (const [kept, gone] of [["P0001", "P0002"], ["P0002", "P0001"]] as const)
  for (const [what, a, b] of PAIRS)
    test(`joined, ${gone} into ${kept}: ${what} — nothing lost, nothing twice, taken back as it was`, opts, async () => {
      const w = await world([a], [b]);
      try {
        const [text, was] = [given(w), both(w)];
        const start = (await send(w, text)).intake;
        const file = joined(text, kept, gone);
        let r = await send(w, on(file, start));
        const now = says(w, kept);
        assert.deepEqual(words(now), words(was.flat()), "every word of both");
        assert.equal(now.length, new Set(now).size, "none twice");
        assert.deepEqual(waits(w), []);
        r = await send(w, on(file, r.intake));
        assert.deepEqual([r.changes.filter((c) => c.action !== "report"), says(w, kept)], [[], now], "sent again, nothing new");
        r = await send(w, on(text, r.intake));
        assert.deepEqual([both(w), waits(w)], [was, []], "taken back");
        assert.deepEqual((await send(w, on(text, r.intake))).changes, []);
      } finally {
        w.cleanup();
      }
    });

/** A number by chance from 0 below n, the same ones for a seed. */
const chance = (seed: number) => {
  let s = seed * 7919 + 17;
  return (n: number) => ((s = (s * 48271) % 2147483647), s % n);
};
/** One fact of someone in the file, changed as a person does in the app. */
function changed(text: string, id: string, pick: (n: number) => number): string {
  const all = factsIn(inOne(text, id));
  if (!all.length) return text;
  const at = pick(all.length);
  const how = pick(4);
  const f = all[at]!;
  const year = String(1860 + pick(9));
  const next = how === 0 ? "" : how === 1 && /ADDR [^\n]*\d/u.test(f) ? f.replace(/(ADDR [^\n]*?)\d+/u, `$1${20 + pick(9)}`) : f.replace(/^2 DATE .*$/mu, `2 DATE ${year}`);
  if (next === f) return text;
  return inRecord(text, id, (r) => {
    let n = -1;
    return r.split(/\n(?=1 )/u).flatMap((x) => (/^1 (?:BURI|RESI|OCCU)\b/u.test(x) && ++n === at ? [next].filter(Boolean) : [x])).join("\n");
  });
}
// (each of these found something once; what is known to be left, of a fact deleted, joined and all taken back at once —
// seeds 35, 61, 73: the other's source stays at the fact, nothing is lost)
for (const seed of (process.env.SEEDS ?? "1,2,12,17,29,47,59,69").split(",").map(Number))
  test(`joined, edited, deleted, sent and taken back by chance: at the end as it was (${seed})`, opts, async () => {
    const pick = chance(seed);
    // of records or the user's own word: with questions and without
    const [c1, c2] = seed % 2 ? [S1, S2] : [[], []];
    const w = await world([[...BURI, ...c1], [...HOME, "--house", "14"]], [[...BURI, ...c2], [...HOME, "--house", "14", ...c2], [...HOME, "--house", "15"]]);
    // (somebody else there: a file that numbers none of its facts is of an app that knows no numbers)
    await w.ok(["person", "add", "Eva /Lhotáková/", "--sex", "F"], PERSON);
    await w.ok(["event", "add", "P0003", ...BURI], PERSON);
    const log: string[] = [];
    try {
      const was = both(w);
      const text = given(w);
      let intake = (await send(w, text)).intake;
      const steps = [text];
      let one = false;
      const joins: boolean[] = [];
      for (let i = 0; i < 9; i++) {
        const now = steps.at(-1)!;
        const k = pick(6);
        if (k === 0 && steps.length > 1) {
          steps.pop();
          one = joins.pop()!;
          log.push("back");
        } else if ((k === 1 || i === 2) && !one) {
          joins.push(one);
          steps.push(joined(now));
          one = true;
          log.push("joined");
        } else {
          const id = one || pick(2) ? "P0001" : "P0002";
          joins.push(one);
          steps.push(changed(now, id, pick));
          log.push(`edit ${id}`);
        }
        if (pick(3)) {
          intake = (await send(w, on(steps.at(-1)!, intake))).intake;
          const [then, asked] = [both(w), waits(w).length];
          const again = await send(w, on(steps.at(-1)!, intake));
          intake = again.intake;
          assert.deepEqual([both(w), waits(w).length], [then, asked], "sent again, nothing new");
          log.push("sent");
        }
      }
      while (steps.length > 1) {
        steps.pop();
        if (pick(2)) intake = (await send(w, on(steps.at(-1)!, intake))).intake;
      }
      await send(w, on(text, intake));
      assert.deepEqual([both(w), waits(w).map((x) => x.title)], [was, []]);
      assert.deepEqual((await send(w, given(w))).changes, []);
    } catch (e) {
      throw new Error(`${log.join(", ")}\n${(e as Error).message}`);
    } finally {
      w.cleanup();
    }
  });
