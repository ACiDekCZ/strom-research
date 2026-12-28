// What a session wrote at its task for the agent that goes on with it ("continued in N…: …") is no news of a result: not
// told of, not written into the notes here; what is left to do is said by the result itself (spec 201 U5b). Made-up
// names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import type { Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { hasGit } from "../helpers.ts";
import { two, worked } from "./task-two.helpers.ts";

const opts = { skip: !hasGit, timeout: 120_000 };
const tty = { tty: true };

for (const own of [true, false])
  test(`${own ? "one's own computer" : "somebody else"}: the note of a session that went on is not in the result as it is taken in`, opts, async (t) => {
    const x = await two(t, own);
    await worked(x, "T0001", "Matrika Lhoty", ["--continue", "--summary", "Listy 1–4 prošlé.", "--next", "listy 5–9"]);
    await x.there.ok(["note", "add", "T0001", "continued in Lhota: kovárna čp. 7"], { cwd: x.small });
    const there = Tree.open(x.small, x.there.env).get<Task>("T0001")!.notes.map((n) => n.text);
    // (there it stays, for the agent)
    assert.ok(there.some((n) => /^continued in N\d+: listy 5–9$/u.test(n)), JSON.stringify(there));
    const file = path.join(x.w.dir, "výsledek.zip");
    await x.there.ok(["task", "return", "--out", file], { ...tty, cwd: x.small });

    const plan = await x.w.ok(["task", "accept", file, "--json"], tty);
    assert.doesNotMatch(plan.out, /continued in N/u);
    assert.match(plan.out, /continued in Lhota: kovárna čp\. 7/u);
    const said = (await x.w.ok(["task", "accept", file], { ...tty, answers: ["0"] })).out;
    assert.doesNotMatch(said, /continued in N/u);
    assert.match(said, /listy 5–9/u);

    await x.w.ok(["task", "accept", file, "--yes"], tty);
    const here = x.tree().get<Task>("T0001")!;
    assert.deepEqual(here.notes.map((n) => n.text).filter((n) => n.startsWith("continued")), ["continued in Lhota: kovárna čp. 7"]);
    assert.match(here.handovers!.at(-1)!.results!.at(-1)!.unfinished!, /listy 5–9/u);
  });
