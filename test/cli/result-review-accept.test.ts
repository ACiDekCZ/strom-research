// A result taken in after an agent looked at it (spec 201 U18): its proposals fill the answers in, the person changes any of
// them and says yes once; what was decided keeps what was proposed. Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { StromError } from "../../src/core/errors.ts";
import { handInFile } from "../../src/core/handin.ts";
import { reviewOf } from "../../src/core/resultreview.ts";
import type { Conflict, Person, Task } from "../../src/core/model.ts";
import { acceptAside, resultSaid, type AcceptAsk } from "../../src/commands/resultapp.ts";
import { judged, type Judged } from "./result-review.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };
const RULES = [
  { has: '"kind":"new"', says: "choice: skip\nmatch: no\nscan: 11. März 1911\nsource: 1\nreason: Na skenu je jiný den." },
  { has: "mlynář", says: "choice: proposed\nreason: Novější zápis." },
  { has: '"kind":"same"', says: "choice: same\nreason: Shodné jméno a rok." },
];
const person = (x: Judged, id: string) => x.tree().get<Person>(id)!;
const died = (x: Judged) => x.event("P0001", "DEAT").date;
const buried = (x: Judged) => person(x, "P0001").events.filter((e) => e.kind === "BURI" && !e.retracted).length;
const named = (x: Judged) => x.tree().list<Person>("person").filter((p) => p.names.some((n) => n.given === "Kateřina")).length;
const taken = (x: Judged) => x.tree().get<Task>("T0001")!.handovers![0]!.results!;
const weighed = (x: Judged) => x.tree().list<Conflict>("conflict").filter((c) => c.weighed);
const decided = (x: Judged) => taken(x).at(-1)!.decided!.map((d) => [d.choice, d.type, d.agent?.choice]).sort();
const looked = async (t: TestContext, rules = RULES, ids?: string[]): Promise<Judged> => {
  const x = await judged(t, undefined, ids);
  x.judge("reads", rules);
  assert.equal((await x.review()).state, "done");
  return x;
};
/** The file put aside as the Strom app does it, and its taking in. */
const aside = (x: Judged) => {
  const shared = x.w.env.STROM_SHARED ?? path.join(x.w.dir, "shared");
  const sha = crypto.createHash("sha256").update(fs.readFileSync(x.file)).digest("hex");
  fs.mkdirSync(path.dirname(handInFile(shared, sha)), { recursive: true });
  fs.copyFileSync(x.file, handInFile(shared, sha));
  return { sha, accept: (ask: Partial<AcceptAsk>) => acceptAside(x.tree(), { file: sha, take: [], ...ask }, { known: [], shared, commit: () => {}, begin: () => {}, at: () => {} }) };
};

test("as proposed: one yes, the reasons said before it; what was left out no result offers again", opts, async (t) => {
  const x = await looked(t);
  const r = await x.w.ok(["task", "accept", x.file], { answers: ["a", "4", "a"], ...tty });
  assert.match(r.out, /\[4\] {2}podle návrhů agenta[\s\S]*Z návrhů agenta převzato: 3, rozhodnuto jinak: 0/u);
  assert.deepEqual([died(x), buried(x), named(x)], ["1911", 0, 1]);
  // the fact nobody proposed anything of came by itself
  assert.ok(person(x, "P0001").events.some((e) => e.value === "kolář"));
  assert.deepEqual(decided(x), [["same", "person", "same"], ["skip", "person", "skip"], ["take", "person", "take"]]);
  assert.deepEqual(taken(x)[0]!.review, { agent: 3, human: 0 });
  assert.deepEqual(taken(x)[0]!.decided!.find((d) => d.choice === "skip")!.agent, { choice: "skip", reason: "Na skenu je jiný den.", source: { title: "Lhota Z 1900–1920" } });
  // the conflict waits as any other; what the agent thinks of it is kept with it
  const [c, ...more] = weighed(x);
  assert.deepEqual([c!.state, more.length, c!.weighed!.choice, c!.weighed!.reason, c!.weighed!.by], ["open", 0, "proposed", "Novější zápis.", "Claude Code"]);
  assert.match((await x.w.ok(["conflict", "show", c!.id], tty)).out, /\nagent: platí údaj z výsledku – “Novější zápis\.”\n/u);
  assert.equal(x.event("P0002", "OCCU").value, "podkovář");

  // the same file, and a later result with the same fact
  const again = (await x.w.ok(["task", "accept", x.file, "--json"], tty)).json;
  assert.deepEqual([again.facts.length, again.items.length], [0, 0]);
  const head = x.tree().list("session").length;
  await x.w.ok(["task", "accept", x.file, "--yes"], tty);
  assert.deepEqual([buried(x), x.tree().list("session").length], [0, head]);
  await x.again(["event", "add", "P0001", "RESI", "--place", "Lhota", "--status", "lead"]);
  const later = (await x.w.ok(["task", "accept", x.file, "--json"], tty)).json;
  assert.deepEqual(later.facts.map((f: { fact: { kind: string } }) => f.fact.kind), ["RESI"]);
  await x.w.ok(["check"], tty);
});

test("Enter keeps what is proposed, any answer changes it: what the person decided otherwise is counted", opts, async (t) => {
  const x = await looked(t);
  // the person: the same (Enter), the change no, the new detail yes after all
  const r = await x.w.ok(["task", "accept", x.file], { answers: ["a", "1", "", "n", "a", "a"], ...tty });
  assert.match(r.out, /agent: tatáž osoba – “Shodné jméno a rok\.”\nJde o tutéž osobu\?[\s\S]*agent: nezapsat – “Na skenu je jiný den\.”[\s\S]*Zapsat\?/u);
  assert.deepEqual([died(x), buried(x), named(x)], ["1910", 1, 1]);
  assert.deepEqual(taken(x)[0]!.review, { agent: 1, human: 2 });
  assert.deepEqual(decided(x), [["same", "person", "same"], ["skip", "person", "take"], ["take", "person", "skip"]]);

  // undone, what did not change is proposed as before
  await x.w.ok(["task", "undo", "T0001", "--yes"], tty);
  const back = await x.review("--plan");
  assert.deepEqual([died(x), buried(x), back.state], ["1910", 0, "done"]);
  assert.deepEqual(back.proposals.map((p) => p.valid), [true, true, true, true]);
});

test("a proposal that no longer holds fills nothing in; two people the agent sees are two", opts, async (t) => {
  const x = await looked(t, [{ has: '"kind":"same"', says: "choice: other\nreason: Jiní rodiče." }]);
  await x.w.ok(["event", "edit", x.event("P0001", "DEAT").id, "--date", "ABT 1910", "--reason", "náhrobek"], tty);
  const r = await x.w.ok(["task", "accept", x.file], { answers: ["a", "4", "a"], ...tty });
  assert.match(r.out, /Zapsat to teď\?/u);
  assert.deepEqual([died(x), named(x), taken(x)[0]!.review], ["ABT 1910", 2, { agent: 2, human: 0 }]);
  assert.equal(taken(x)[0]!.decided!.find((d) => d.choice === "other")!.agent!.reason, "Jiní rodiče.");
});

test("by the options: only a single new detail is left out, never a source or a person", opts, async (t) => {
  const x = await judged(t);
  const plan = (await x.w.ok(["task", "accept", x.file, "--json"], tty)).json;
  const state = () => JSON.stringify([x.tree().list("person"), x.tree().list("session")]);
  const before = state();
  for (const [key, code] of [[plan.fresh[0].id, 2], ["0123456789ab", 2], [plan.items[0].key, 2]]) {
    const r = await x.w.run(["task", "accept", x.file, "--yes", "--skip", String(key), "--json"], tty);
    assert.deepEqual([r.code, r.json.error?.code ?? r.json.code], [code, "task.accept-skip"], String(key));
  }
  assert.equal((await x.w.run(["task", "accept", x.file, "--skip", "0123456789ab"], tty)).code, 2);
  assert.equal(state(), before);
  // nobody looked at it: nothing of an agent is kept
  await x.w.ok(["task", "accept", x.file, "--yes", "--take", "all"], tty);
  assert.deepEqual([taken(x)[0]!.review, decided(x).filter((d) => d[2]).length, weighed(x).length], [undefined, 0, 0]);
});

test("for the Strom app: skip and review in its request, what was proposed in what it reads of the result", opts, async (t) => {
  const x = await looked(t);
  const { sha, accept } = aside(x);
  const plan = (await x.review("--plan"));
  const [change, same, , fresh] = plan.proposals.map((p) => p.key);
  const base = (await x.w.ok(["task", "accept", x.file, "--plan", "--json"], tty)).json.hash;
  assert.throws(() => accept({ base, skip: [change!] }), (e: StromError) => e.code === "handover.body" && e.params?.field === "skip");
  const said = accept({ base, take: [change!], same: { [same!]: "other" }, skip: [fresh!], review: true });
  assert.deepEqual(said.review, { agent: 2, human: 1 });
  assert.equal(buried(x), 0);
  const result = resultSaid(x.tree(), String(said.result)) as { decisions: Record<string, unknown>[] };
  assert.deepEqual(result.decisions.map((d) => [d.choice, d.agentChoice, d.by, d.reason]).sort(), [["other", "same", "human", "Shodné jméno a rok."], ["skip", "skip", "human", "Na skenu je jiný den."], ["take", "take", "human", "souhlasí"]]);
  assert.deepEqual(result.decisions.find((d) => d.choice === "skip")!.source, { title: "Lhota Z 1900–1920" });
  assert.equal(reviewOf(x.tree(), sha)!.state, "done");
});

test("skipped without a review: the choice is kept, no word of an agent", opts, async (t) => {
  const x = await looked(t);
  const { accept } = aside(x);
  const plan = await x.review("--plan");
  const base = (await x.w.ok(["task", "accept", x.file, "--plan", "--json"], tty)).json.hash;
  const said = accept({ base, skip: [plan.proposals[3]!.key] });
  assert.deepEqual([said.review, taken(x)[0]!.review, buried(x), decided(x).filter((d) => d[2]).length], [undefined, undefined, 0, 0]);
  assert.ok(decided(x).some((d) => d[0] === "skip"));
});

test("of several tasks in one file: one look, one yes, what was decided kept once", opts, async (t) => {
  const x = await looked(t, RULES, ["T0001", "T0004"]);
  assert.equal(x.started().length, 1);
  await x.w.ok(["task", "accept", x.file], { answers: ["a", "4", "a"], ...tty });
  assert.deepEqual([died(x), buried(x), named(x), weighed(x).length], ["1911", 0, 1, 1]);
  const all = x.tree().list<Task>("task").flatMap((task) => (task.handovers ?? []).flatMap((h) => h.results ?? []));
  assert.deepEqual(all.filter((r) => r.review).map((r) => r.review), [{ agent: 3, human: 0 }]);
  await x.w.ok(["check"], tty);
});
