// A question of the Strom app decided again and again — for the user, for the research, in words alone — in every order:
// the research's data are as the side taken last says, words change nothing, a decision that cannot be carried out is
// refused (never passed over in silence), and the thing put back in the app is there again as it was (1223 D2–D4).
// Made-up names only (the world of sync-delete-matrix.helpers.ts).

import assert from "node:assert/strict";
import { test } from "node:test";
import { hasGit } from "../helpers.ts";
import type { World } from "../helpers.ts";
import type { Conflict } from "../../src/core/model.ts";
import { ASKS, changed, copyOf, inRecord, matrix, off, on, open, PERSON, send, state, waits, withoutPartner, withoutPerson, withoutRecord } from "./sync-delete-matrix.helpers.ts";

type Step = "user" | "research" | "words";
/** How many decisions in a row: three in the suite, four by hand (STROM_TEST_LONG=4, a minute a kind). */
const LONG = Number(process.env.STROM_TEST_LONG ?? 3);
const STEPS: Step[] = ["user", "research", "words"];

interface Kind {
  what: string;
  edit: (t: string) => string;
  /** A side taken is not taken for the other at once (only after a decision in words) — parents: not even then. */
  oneWay?: "fact" | "parents";
  /** Asked about by the window whose sends the research knows (else by one that never sent: it asks about anything). */
  known?: true;
  /** What putting it back in the app adds on purpose: a detail given again cites the app it came from. */
  adds?: RegExp;
}

const KINDS: Kind[] = [
  { what: "a person", edit: withoutPerson("P0003") },
  { what: "a person with the wedding a record gives", edit: withoutPerson("P0015") },
  { what: "a partner, what is of the couple with them", edit: withoutPartner("F0001", "P0002"), known: true },
  { what: "a couple", edit: withoutRecord("F0006") },
  { what: "a child", edit: off("F0001", /^1 CHIL @P0003@/u) },
  { what: "other parents", edit: (t) => inRecord(off("F0003", /^1 CHIL/u)(t), "F0004", (r) => `${r}\n1 CHIL @P0010@`).replace("1 FAMC @F0003@", "1 FAMC @F0004@"), oneWay: "parents" },
  { what: "an event", edit: off("P0001", /^1 BIRT/u) },
  { what: "a wedding", edit: off("F0006", /^1 MARR/u) },
  { what: "an event changed", edit: (t) => inRecord(t, "P0001", (r) => r.replace("2 DATE 1812", "2 DATE 1813")), oneWay: "fact" },
  { what: "the cause of a death", edit: off("P0002", /^2 CAUS/u), adds: /^P0002 events E0005 citations #1 .*"DEAT cause"/u },
];

/** The state without the numbers of facts: the user's fact written once more is another record of the same. */
const plain = (w: World) => state(w).map((l) => l.replace(/\bE\d+\b/gu, "E"));

for (const { what, edit, oneWay, known, adds } of KINDS)
  test(`a question decided in every order of the user's side, the research's and words: ${what}`, { skip: !hasGit, timeout: 600_000 }, async () => {
    const wrong: string[] = [];
    const { w: first, text, intake } = await matrix();
    try {
      const was = { exact: state(first), plain: plain(first) };
      const mine = (t: string) => (known ? t : t.replace("_STROM_APP_TREE treeA", "_STROM_APP_TREE treeC"));
      const gone = await send(first, known ? on(edit(text), intake) : mine(edit(text)), ...(oneWay ? [ASKS] : []));
      const asked = waits(first).map((x) => x.id);
      assert.equal(asked.length, 1, JSON.stringify(gone.changes));
      const id = asked[0]!;
      const decide = (w: World, s: Step, n: number) =>
        w.run(["conflict", "resolve", id, ...(s === "words" ? ["--resolution", `nejisté ${n}`] : ["--take", s]), "--reasoning", "úvaha", ...(n ? ["--reason", "nový pohled"] : [])], PERSON);
      const users = copyOf(first);
      const r = await decide(users, "user", 0);
      assert.equal(r.code, 0, r.out + r.err);
      const theirs = plain(users);
      users.cleanup();
      assert.notDeepEqual(theirs, was.plain);

      /** One decision after the others: `side` the research's data stand by, `direct` the one the decision before took. */
      const walk = async (from: World, path: Step[], side: Step | undefined, direct: Step | undefined): Promise<void> => {
        for (const s of STEPS) {
          const steps = [...path, s];
          const name = steps.join(" → ");
          // refused: the side taken already; a side whose writing no record says how to take back
          const refused = s !== "words" && (s === direct || (!!direct && !!oneWay) || (oneWay === "parents" && s === "research" && side === "user"));
          const w = refused ? from : copyOf(from);
          try {
            const before = plain(w);
            const out = await decide(w, s, path.length);
            if (out.code !== (refused ? 2 : 0)) wrong.push(`${name}: code ${out.code} ${out.err.trim().split("\n")[0]}`);
            const want = refused || s === "words" ? before : s === "user" ? theirs : was.plain;
            const now = plain(w);
            if (JSON.stringify(now) !== JSON.stringify(want)) wrong.push(`${name}: ${JSON.stringify(changed(want, now))}`);
            if (refused) continue;
            if (steps.length >= 3) {
              const back = copyOf(w);
              try {
                await send(back, on(mine(text), gone.intake));
                const d = changed(was.exact, state(back));
                if (d.gone.length || d.came.some((l) => !adds?.test(l))) wrong.push(`${name} → put back: ${JSON.stringify(d)}`);
                if (waits(back).length) wrong.push(`${name} → put back: asks ${waits(back).map((x: Conflict) => x.title)}`);
              } finally {
                back.cleanup();
              }
            }
            if (steps.length < LONG && wrong.length < 12) await walk(w, steps, s === "words" ? side : s, s === "words" ? undefined : s);
          } finally {
            if (w !== from) w.cleanup();
          }
        }
      };
      await walk(first, [], undefined, undefined);
      // put back in the app between: taken for the user again, and for the research after it
      const w = copyOf(first);
      try {
        await decide(w, "user", 0);
        await send(w, on(mine(text), gone.intake));
        for (const [n, s] of (["words", "user", ...(oneWay ? [] : ["research"])] as Step[]).entries()) {
          const out = await decide(w, s, n + 1);
          const want = s === "user" ? theirs : was.plain;
          const d = changed(want, plain(w));
          if (out.code !== 0 || d.gone.length || d.came.some((l) => !adds?.test(l.replace("events E ", "events E0005 ")))) wrong.push(`user → put back → … ${s}: code ${out.code} ${out.err.trim().split("\n")[0]} ${JSON.stringify(d)}`);
        }
      } finally {
        w.cleanup();
      }
      assert.deepEqual(wrong, []);
      assert.ok(open(first).get(id));
    } finally {
      first.cleanup();
    }
  });

test("a side written that no record says how to take back, decided again in words since: the other side is refused, never passed over; the same side stands", { skip: !hasGit, timeout: 300_000 }, async () => {
  const { w, text } = await matrix();
  try {
    await w.ok(["event", "add", "P5", "GRAD", "--date", "1890", "--cite", "S1"], PERSON);
    await send(w, text.replace("_STROM_APP_TREE treeA", "_STROM_APP_TREE treeC").replace(/(1 NAME Josef \/Lhoták\/[^]*?\n1 SEX )M/u, "$1F"), ASKS);
    const x = waits(w).find((c) => c.fact === "SEX")!;
    assert.ok(x, waits(w).map((c) => c.title).join());
    const decide = (...how: string[]) => w.run(["conflict", "resolve", x.id, ...how, "--reasoning", "úvaha", "--reason", "znovu"], PERSON);
    const sex = () => (open(w).get(x.id) && (open(w).get("P0001") as { sex?: string }).sex);
    assert.equal((await decide("--take", "user")).code, 0);
    assert.equal(sex(), "F");
    assert.equal((await decide("--resolution", "nejisté")).code, 0);
    const other = await decide("--take", "research");
    assert.equal(other.code, 2, other.out);
    assert.match(other.err, /took the user's value already/u);
    assert.equal((await decide("--take", "user")).code, 0);
    assert.equal(sex(), "F");
  } finally {
    w.cleanup();
  }
});

test("a value an older window would set back, taken, decided in words, taken again: the research's side still puts the newer one back", { skip: !hasGit, timeout: 300_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const job = (v: string) => (t: string) => inRecord(t, "P0001", (r) => r.replace("1 OCCU tkadlec", `1 OCCU ${v}`));
    const newer = await send(w, on(job("mlynář")(text), intake));
    await send(w, on(text, newer.intake, intake));
    const x = waits(w).find((c) => c.older)!;
    assert.ok(x, waits(w).map((c) => c.title).join());
    const occu = () => (open(w).get("P0001") as { events: { kind: string; value?: string; retracted?: unknown }[] } | undefined)!.events.filter((e) => e.kind === "OCCU" && !e.retracted).map((e) => e.value);
    const steps: [string[], string][] = [[["--take", "user"], "tkadlec"], [["--resolution", "nejisté"], "tkadlec"], [["--take", "user"], "tkadlec"], [["--resolution", "stále nejisté"], "tkadlec"], [["--take", "research"], "mlynář"], [["--take", "user"], "tkadlec"]];
    for (const [how, value] of steps) {
      const out = await w.run(["conflict", "resolve", x.id, ...how, "--reasoning", "úvaha", "--reason", "znovu"], PERSON);
      assert.equal(out.code, 0, `${how.join(" ")}: ${out.err}`);
      assert.deepEqual(occu(), [value], how.join(" "));
    }
  } finally {
    w.cleanup();
  }
});

test("one parent taken off a child and the couple made anew in one window: another window, nothing edited in it, asks about nothing (1223 D5)", { skip: !hasGit, timeout: 300_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const single = withoutRecord("F0003")(text).replace(/\n(?=0 TRLR)/u, "\n0 @X8@ FAM\n1 WIFE @P0009@\n1 CHIL @P0010@\n").replace("1 FAMC @F0003@", "1 FAMC @X8@");
    const first = await send(w, on(single, intake));
    await send(w, on(single.replace(/\n(?=0 TRLR)/u, "\n0 @X9@ FAM\n1 HUSB @P0008@\n1 WIFE @P0009@\n"), first.intake));
    const now = state(w);
    const other = text.replace("_STROM_APP_TREE treeA", "_STROM_APP_TREE treeB");
    const r = await send(w, other);
    assert.deepEqual(r.changes, []);
    assert.deepEqual(waits(w), []);
    assert.deepEqual(state(w), now);
    // the child off its parents in that window indeed: asked about, as ever
    await send(w, off("F0003", /^1 CHIL/u)(other).replace("\n1 FAMC @F0003@", ""));
    assert.equal(waits(w).length, 1);
  } finally {
    w.cleanup();
  }
});

test("a day of a birth taken off, then the birth, each asked about: the birth taken away and put back whole leaves neither question waiting", { skip: !hasGit, timeout: 300_000 }, async () => {
  const { w, text, intake } = await matrix();
  try {
    const was = state(w);
    const day = await send(w, on(inRecord(text, "P0001", (r) => r.replace("\n2 DATE 1812", "")), intake));
    const birth = await send(w, on(off("P0001", /^1 BIRT/u)(text), day.intake));
    const whole = waits(w).find((x) => x.gone?.what === "fact");
    assert.ok(whole, waits(w).map((x) => x.title).join());
    // the day taken off before is a part of it: one question of the birth, the last meant (1223 I4)
    assert.equal(waits(w).length, 1);
    await w.ok(["conflict", "resolve", whole.id, "--take", "user", "--reasoning", "úvaha"], PERSON);
    await send(w, on(text, birth.intake));
    assert.deepEqual(waits(w).map((x) => x.title), []);
    const d = changed(was, state(w));
    assert.deepEqual([...d.gone, ...d.came], []);
  } finally {
    w.cleanup();
  }
});
