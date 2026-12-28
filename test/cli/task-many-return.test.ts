// Several tasks handed over as one file, going back a part at a time (spec 201 U7): only those done or named, each with
// its own words, what the others alone found stays; the next result holds the ones before. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { AnyRecord, Person } from "../../src/core/model.ts";
import { handedTasks } from "../../src/core/recipient.ts";
import { returnPreview } from "../../src/core/returnapp.ts";
import type { TaskResultManifest } from "../../src/core/taskresult.ts";
import { packResult } from "../../src/core/taskresult.ts";
import { openResult } from "../../src/core/taskresultin.ts";
import { changed, partsOf, type Parts } from "./task-open.helpers.ts";
import { two, worked } from "./task-two.helpers.ts";

const opts = { skip: !hasGit };
const IDS = ["T0001", "T0004", "T0008"];

const recordsIn = (file: string): string[] => (partsOf(file).records as unknown as AnyRecord[]).map((r) => r.id);
const manifest = (file: string) => partsOf(file).manifest as unknown as TaskResultManifest;

test("a part of it: those done go, each with its words; the finds of another task stay; the next holds the one before", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const o = { cwd: x.small, tty: true };
  const at = (n: string) => path.join(x.there.dir, n);
  const say = (...a: string[]) => x.there.ok(["task", "return", ...a], o);
  // nothing done yet: nothing goes, and how a task not finished does
  assert.match((await say("--dry-run")).out, /strom task return T…/u);
  const s1 = await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "ověřit kmotry"]);
  const s4 = await worked(x, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "listy 5–9"]);
  assert.deepEqual(handedTasks(Tree.open(x.small, x.there.env)).map((a) => [a.state, a.begun]), [["done", undefined], ["working", true], ["open", undefined]], "ended for now: nobody is at it");

  const said = await say("--dry-run");
  assert.match(said.out, /T0004, T0008/u);
  await say("--out", at("1.zip"));
  const one = manifest(at("1.zip"));
  assert.deepEqual([one.needs, one.task, one.result.seq, one.result.finished, one.result.summary, one.result.left], [["tasks"], "T0001", 1, false, "", ""]);
  assert.deepEqual(one.tasks, [{ id: "T0001", finished: true, summary: "Křest nalezen", left: "ověřit kmotry", n: 1 }]);
  assert.deepEqual(one.new, [s1]);
  assert.deepEqual(one.of, { [s1]: ["T0001"], T0001: ["T0001"] });
  assert.ok(!recordsIn(at("1.zip")).some((id) => id === s4 || id === "T0004"));
  let h = Tree.open(x.small, x.there.env).config.handover!;
  assert.deepEqual(h.tasks!.map((a) => a.returned?.seq), [1, undefined, undefined]);
  assert.deepEqual(handedTasks(Tree.open(x.small, x.there.env)).map((a) => [a.state, a.returnedIn?.n]), [["returned", 1], ["working", undefined], ["open", undefined]]);
  // the same again is the same result
  assert.ok(packResult(Tree.open(x.small, x.there.env), {}).same);

  // one not finished by its number, one done by the person's word
  await say("T4", "T8", "--done", "--left", "T4: listy 5–9 a rejstřík", "--out", at("2.zip"));
  const next = manifest(at("2.zip"));
  assert.deepEqual(next.tasks, [
    { id: "T0001", finished: true, summary: "Křest nalezen", left: "ověřit kmotry", n: 1 },
    { id: "T0004", finished: false, summary: "Zatím nic", left: "listy 5–9 a rejstřík", n: 2 },
    { id: "T0008", finished: true, summary: "", left: "", n: 2 },
  ]);
  assert.deepEqual([next.result.seq, next.result.finished, next.new], [2, false, [s1, s4].sort()]);
  assert.deepEqual(next.of![s4], ["T0004"]);

  // more work on one that went back: its words are new, the others' stay as they were said
  await worked(x, "T4", "Matrika Lhota 1852", ["--done", "Přečteno celé", "--next", "-"]);
  h = Tree.open(x.small, x.there.env).config.handover!;
  assert.equal(handedTasks(Tree.open(x.small, x.there.env))[1]!.state, "done");
  await say("--out", at("3.zip"));
  const last = manifest(at("3.zip"));
  assert.deepEqual(last.tasks!.map((a) => [a.id, a.finished, a.n]), [["T0001", true, 1], ["T0004", true, 3], ["T0008", true, 2]]);
  assert.equal(last.result.finished, true);
  assert.equal(last.new.length, 3);

  const preview = returnPreview(Tree.open(x.small, x.there.env), [], undefined) as { nothing: boolean; tasks: { id: string; done: boolean }[] };
  assert.equal(preview.nothing, true);
  assert.deepEqual(preview.tasks.map((a) => a.done), [true, true, true]);
});

test("what one task's work leans on goes along, whoever's it is; what the person wrote outside a session goes with any", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const o = { cwd: x.small, tty: true };
  const s4 = await worked(x, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "dál"]);
  const alone = await worked(x, "T4", "Jen pro čtvrtý", ["--continue", "--summary", "Zatím nic", "--next", "dál"]);
  await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Nalezeno", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", s4]]);
  const mine = (await x.there.ok(["source", "add", "Vlastní pramen", "--kind", "web", "--url", "https://example.org/x", "--json"], o)).json;
  const r = packResult(Tree.open(x.small, x.there.env), {});
  assert.ok(r.new.includes(s4), "the source a fact of the first task cites");
  assert.ok(r.new.includes(mine.id ?? mine.source.id));
  assert.ok(!r.new.includes(alone));
  assert.deepEqual(r.ownersOf![mine.id ?? mine.source.id], undefined);
  assert.deepEqual(r.waits, [{ id: "T0004", done: false }, { id: "T0008", done: false }]);
});

test("its words: which task is left, which is done; another task none; an agent only looks", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const o = { cwd: x.small, tty: true };
  const code = async (a: string[], more = {}) => ((r) => [r.code, r.json?.code])(await x.there.run(["task", "return", ...a, "--json"], { ...o, ...more }));
  assert.deepEqual(await code(["T2"]), [2, "task.return-task"]);
  assert.deepEqual(await code(["--done"]), [2, "task.return-done-which"]);
  assert.deepEqual(await code(["T1", "--left", "chybí druhý svazek"]), [2, "task.return-left-which"]);
  assert.deepEqual(await code(["--left", "T2: nic"]), [2, "task.return-task"]);
  const agent = await x.there.run(["task", "return", "T1", "--done"], { cwd: x.small, env: { AI_AGENT: "1", STROM_WORKER: "agent-a" } } as never);
  assert.equal(agent.code, 4);
  const looks = await x.there.run(["task", "return", "T1", "--dry-run", "--json"], { cwd: x.small, env: { AI_AGENT: "1", STROM_WORKER: "agent-a" } } as never);
  assert.deepEqual([looks.code, looks.json.tasks.map((a: { id: string }) => a.id)], [0, ["T0001"]]);
  assert.equal(Tree.open(x.small, x.there.env).config.handover!.returned, undefined);
});

test("a result whose list of tasks is not as strom writes it is refused whole", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Nalezeno", "--next", "-"]);
  const file = path.join(x.there.dir, "r.zip");
  await x.there.ok(["task", "return", "--out", file], { cwd: x.small, tty: true });
  assert.ok(openResult(file).manifest.tasks);
  type M = { tasks: Record<string, unknown>[]; of: Record<string, unknown>; needs: string[] };
  const cases: [string, (m: M) => void][] = [
    ["no list", (m) => void delete (m as Partial<M>).tasks], ["no word", (m) => void (m.needs = [])], ["none in it", (m) => void (m.tasks = [])],
    ["twice", (m) => void m.tasks.push(m.tasks[0]!)], ["a later number", (m) => void (m.tasks[0]!.n = 2)], ["no words", (m) => void delete m.tasks[0]!.summary],
    ["done unsaid", (m) => void (m.tasks[0]!.finished = "yes")], ["another's work", (m) => void (m.of = { S900001: ["T0008"] })], ["no number", (m) => void (m.of = { "../x": ["T0001"] })],
    ["whose work not said at all", (m) => void delete (m as Partial<M>).of],
  ];
  for (const [name, change] of cases) {
    const bad = changed(path.join(x.there.dir, `${cases.findIndex((c) => c[0] === name)}.zip`), file, (p: Parts) => change(p.manifest as unknown as M));
    assert.throws(() => openResult(bad), (e: { code?: string }) => e.code === "task.accept-bad", name);
  }
});

const personIn = (file: string, id: string) => (partsOf(file).records as unknown as Person[]).find((r) => r.id === id);
const factsIn = (p: Person | undefined): string[] => (p?.events ?? []).map((e) => e.value ?? e.kind);

test("a fact of a task not returned stays with its source, though its person goes for another; it goes with its own task, once", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const o = { cwd: x.small, tty: true };
  const at = (n: string) => path.join(x.there.dir, n);
  const say = (...a: string[]) => x.there.ok(["task", "return", ...a], o);
  const now = () => Tree.open(x.small, x.there.env);
  const s1 = await worked(x, "T1", "Matrika Lhota 1850", ["--continue", "--summary", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"]]);
  const came = now().get<Person>("P0001")!.events[0]!;
  const s4 = await worked(x, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "listy 5–9"], [
    ["event", "add", "P1", "OCCU", "--value", "tkadlec", "--cite", "$S", "--status", "lead"], ["event", "add", "P1", "OCCU", "--value", "soused", "--cite", "$S"], ["event", "edit", came.id, "--place", "Lhota u mlýna", "--reason", "podle zápisu"],
  ]);
  const [weaver, neighbour] = ["tkadlec", "soused"].map((v) => now().get<Person>("P0001")!.events.find((e) => e.value === v)!.id);
  // what both of them wrote goes: it cannot be told apart
  await worked(x, "T1", "Matrika Lhota 1849", ["--continue", "--summary", "Křest nalezen", "--next", "-"], [["person", "edit", "P1", "--sex", "M", "--reason", "podle zápisu"], ["event", "edit", neighbour!, "--date", "1851", "--reason", "podle zápisu"]]);

  const said = packResult(now(), { tasks: [{ id: "T0001" }] });
  assert.equal(said.facts.filter((f) => f.of === "P0001").length, 2, JSON.stringify(said.facts));
  await say("T1", "--done", "--out", at("1.zip"));
  const one = personIn(at("1.zip"), "P0001");
  assert.deepEqual([factsIn(one).filter((v) => !/^[A-Z]{4}$/u.test(v)), one!.events[0]!.place], [["mlynář", "soused"], came.place]);
  assert.ok(manifest(at("1.zip")).new.includes(s1) && recordsIn(at("1.zip")).includes(s4), "the source of what both wrote goes with it");
  assert.equal(now().config.handover!.returned!.had!.includes(weaver!), false);
  assert.equal(now().get<Person>("P0001")!.events.length, one!.events.length + 1, "here nothing changed");
  // the same again is the same result; more of the first task alone keeps the rest here still
  assert.ok(packResult(now(), {}).same);
  await worked(x, "T1", "Matrika Lhota 1848", ["--continue", "--summary", "Křest nalezen", "--next", "-"]);
  await say("T1", "--done", "--out", at("2.zip"));
  assert.deepEqual([factsIn(personIn(at("2.zip"), "P0001")), personIn(at("2.zip"), "P0001")!.events[0]!.place], [factsIn(one), came.place]);

  // its own task returned: all of it, nothing twice, nothing said to be taken back
  const { sincePrev, examples } = returnPreview(now(), ["T0004"], undefined) as { sincePrev: Record<string, number>; examples: { id: string }[] };
  assert.deepEqual([sincePrev.sources, sincePrev.factsAdded, sincePrev.factsChanged, sincePrev.removed], [0, 1, 1, 0], JSON.stringify(sincePrev));
  assert.deepEqual(examples.map((e) => e.id).sort(), [came.id, weaver].sort());
  await say("T4", "--done", "--out", at("3.zip"));
  const last = personIn(at("3.zip"), "P0001")!;
  assert.deepEqual([last.events.length, new Set(last.events.map((e) => e.id)).size, last.events[0]!.place], [one!.events.length + 1, one!.events.length + 1, "Lhota u mlýna"]);
  assert.deepEqual(manifest(at("3.zip")).removed, []);
  assert.deepEqual(manifest(at("3.zip")).of![weaver!], ["T0004"]);
});

test("the source of a lead of a task not returned stays with the lead", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const o = { cwd: x.small, tty: true };
  const at = (n: string) => path.join(x.there.dir, n);
  const s1 = await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"]]);
  const s4 = await worked(x, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "listy 5–9"], [["event", "add", "P1", "RESI", "--date", "1849", "--cite", "$S", "--status", "lead"]]);
  await x.there.ok(["task", "return", "--out", at("1.zip")], o);
  assert.deepEqual([manifest(at("1.zip")).new, recordsIn(at("1.zip")).includes(s4)], [[s1], false]);
  assert.equal(factsIn(personIn(at("1.zip"), "P0001")).includes("RESI"), false);
  // what its result adds: all of its own, though it lay here when the one before was written
  const p = returnPreview(Tree.open(x.small, x.there.env), ["T0004"], undefined) as { sincePrev: Record<string, number>; examples: { id: string }[] };
  assert.deepEqual([p.sincePrev.sources, p.sincePrev.factsAdded, p.sincePrev.factsChanged, p.sincePrev.removed], [1, 1, 0, 0], JSON.stringify(p.sincePrev));
  assert.equal(p.examples[0]!.id, s4);
  await x.there.ok(["task", "return", "T4", "--done", "--out", at("2.zip")], o);
  assert.deepEqual(manifest(at("2.zip")).new.sort(), [s1, s4].sort());
  assert.equal(factsIn(personIn(at("2.zip"), "P0001")).filter((v) => v === "RESI").length, 1);

  // and taken in there one after the other: the lead once, with its source
  const tty = { tty: true };
  await x.w.ok(["task", "accept", at("1.zip"), "--yes", "--take", "all"], tty);
  const facts = () => x.tree().get<Person>("P0001")!.events.filter((e) => !e.retracted).map((e) => e.value ?? e.kind);
  assert.deepEqual([facts().includes("mlynář"), facts().includes("RESI")], [true, false]);
  await x.w.ok(["task", "accept", at("2.zip"), "--yes", "--take", "all"], tty);
  assert.deepEqual([facts().filter((v) => v === "mlynář").length, facts().filter((v) => v === "RESI").length], [1, 1]);
});
