// strom task accept at a terminal (spec 201 U5b): after the plan the person is asked, one thing after another; the same is
// written as with --take and --same, and nothing before the last yes. Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { Person } from "../../src/core/model.ts";
import { two, type Two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };
const git = (cwd: string): string => execFileSync("git", ["log", "-1", "--format=%H"], { cwd, encoding: "utf8" });

/** A result with a value changed, a fact taken back and a new person who may be the one here. */
async function result(t: TestContext, own: boolean): Promise<Two & { file: string; head(): string }> {
  const x = await two(t, own);
  await x.w.ok(["person", "add", "Kateřina /Lhotáková/", "--sex", "F", "--born", "ABT 1852"], tty);
  const there = { cwd: x.small };
  const occupation = x.tree().get<Person>("P0002")!.events.find((e) => e.kind === "OCCU")!;
  const events = JSON.parse((await x.there.ok(["person", "show", "P0002", "--json"], there)).out) as { events?: { id: string; kind: string }[]; person?: Person };
  const trade = (events.events ?? events.person!.events).find((e) => e.kind === occupation.kind)!.id;
  const died = JSON.parse((await x.there.ok(["person", "show", "P0001", "--json"], there)).out) as typeof events;
  await x.there.ok(["event", "edit", (died.events ?? died.person!.events).find((e) => e.kind === "DEAT")!.id, "--date", "1911", "--reason", "zápis úmrtí"], there);
  await x.there.ok(["event", "retract", trade, "--reason", "jiný Matěj"], there);
  await x.there.ok(["person", "add", "Kateřina /Lhotáková/", "--sex", "F", "--born", "ABT 1852", "--born-place", "Lhota"], there);
  const file = path.join(x.w.dir, "výsledek.zip");
  await x.there.ok(["task", "return", "--out", file], { ...tty, ...there });
  return { ...x, file, head: () => git(x.w.cwd) };
}

const died = (x: Two) => x.tree().get<Person>("P0001")!.events.find((e) => e.kind === "DEAT")!.date;
const trade = (x: Two) => x.tree().get<Person>("P0002")!.events.find((e) => e.kind === "OCCU")!;
const named = (x: Two) => x.tree().list<Person>("person").filter((p) => p.names.some((n) => n.given === "Kateřina"));

test("asked one after another, written after the last yes: the value, the note of what is taken back, one person", opts, async (t) => {
  const x = await result(t, false);
  const before = x.head();
  // whatever ends it writes nothing: Enter, the way back, no at the end, an input that ended
  for (const answers of [[""], ["a", "0"], ["a", "1", "a", "a", "a", "n"], undefined]) {
    const r = await x.w.ok(["task", "accept", x.file], { ...tty, ...(answers ? { answers } : {}) });
    assert.match(r.out, /Nic se nezapsalo\. Plán [0-9a-f]{8}\nZápis: stejný příkaz s --yes/u);
    assert.equal(x.head(), before);
  }
  const r = await x.w.ok(["task", "accept", x.file], { answers: ["a", "1", "a", "a", "a", "a"], ...tty });
  assert.match(r.out, /Jde o tutéž osobu\?[\s\S]*Zapsat\?[\s\S]*Nic se nesmaže\.[\s\S]*Zapsat to teď\?[\s\S]*✓ Výsledek 1 úkolu T0001 převzatý/u);
  assert.doesNotMatch(r.out, /stejný příkaz s --yes/u);
  assert.equal(died(x), "1911");
  assert.deepEqual([trade(x).value, trade(x).retracted], ["kovář", undefined]);
  assert.equal(named(x).length, 1);
  assert.equal(named(x)[0]!.events[0]!.place, "Lhota");
});

test("a no is a no: nothing of the numbered, the rest is written; of one's own computer Enter takes a change", opts, async (t) => {
  const no = await result(t, false);
  await no.w.ok(["task", "accept", no.file], { answers: ["a", "3", "n", "a"], ...tty });
  assert.deepEqual([died(no), named(no).length], ["1910", 2]);
  assert.equal((await no.w.run(["task", "accept", no.file, "--json"], tty)).json.items.length > 0, true);
  const own = await result(t, true);
  await own.w.ok(["task", "accept", own.file], { answers: ["a", "1", "a", "", "", "a"], ...tty });
  assert.deepEqual([died(own), trade(own).value, named(own).length], ["1911", "kovář", 1]);
});
