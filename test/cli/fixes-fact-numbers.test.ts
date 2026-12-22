// Two facts of one number (K079). A strom ended while it wrote its counters gave the next fact the number of one there
// already; now it never does. A research that has two: event, cite and show refuse the number with both facts named, the
// app's sync leaves out the one change it cannot place and writes the rest, an undo refuses; strom fixes run
// fact-numbers (the person alone) gives the later fact a number of its own, the sources of each stay, what refers to it
// goes with it where that is certain and is asked where it is not; check and verify are clean after it, and a copy of the
// app from before it brings no change of its own. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { changeLines } from "../../src/core/changelog.ts";
import type { Family, Person, Story } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };

const commits = (w: World) => Number(execFileSync("git", ["-C", w.cwd, "rev-list", "--count", "HEAD"], { encoding: "utf8" }).trim());
const read = <T>(w: World, dir: string, id: string) => JSON.parse(fs.readFileSync(path.join(w.cwd, "data", dir, `${id}.json`), "utf8")) as T;
const marriage = (w: World) => read<Family>(w, "families", "F0001").events.find((e) => e.kind === "MARR")!;

/** Josef's birth (E0001) and Anna's (E0002), each with its source; their family. */
async function research(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."]); // S0001
  await w.ok(["source", "add", "Oddací list Lhotákových 1835", "--kind", "marriage", "--transcript", "Josef Lhoták a Anna Prouzalová."]); // S0002
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
  await w.ok(["person", "add", "Anna /Prouzalová/", "--sex", "F"]);
  await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", "--place", "Lhota", "--cite", "S1"]); // E0001
  await w.ok(["event", "add", "P2", "BIRT", "--date", "1815", "--place", "Lhota"]); // E0002
  await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]);
}

/** What a strom before 1.46 left: the marriage added with the number of the birth — logged and sealed, as it did. */
function older(w: World, change: (tree: Tree) => void): void {
  const tree = Tree.open(w.cwd, w.env);
  (tree as unknown as { refuseSecondFact: () => void }).refuseSecondFact = () => {};
  tree.withTreeLock(() => {
    change(tree);
    tree.commit("an older strom");
  });
}
const secondFact = (w: World, id = "E0001") =>
  older(w, (tree) => {
    const f = structuredClone(tree.get<Family>("F0001")!);
    f.events.push({ id, kind: "MARR", date: "1835", place: "Lhota", status: "probable", citations: [{ source: "S0002" }] } as never);
    tree.put(f, { op: "event.add", targets: ["F0001", id], summary: `+${id} MARR F0001 1835 [probable]` });
  });

test("K079: a strom ended before its counters were written gives no fact the number of another", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const counters = path.join(w.cwd, "data", "_counters.json");
    const before = fs.readFileSync(counters, "utf8");
    await w.ok(["event", "add", "P1", "CHR", "--date", "1812"]); // E0003
    fs.writeFileSync(counters, before); // the process ended with the fact written, its counters not
    await w.ok(["event", "add", "F1", "MARR", "--date", "1835"]);
    assert.equal(marriage(w).id, "E0004");
    assert.equal((await w.ok(["check", "--json"])).json.findings?.some((f: { code: string }) => f.code === "duplicate-id") ?? false, false);
  } finally {
    w.cleanup();
  }
});

test("a number two facts have: event, cite and show refuse it with both named and change nothing", opts, async () => {
  const w = new World();
  try {
    await research(w);
    secondFact(w);
    const at = commits(w);
    for (const args of [
      ["event", "edit", "E1", "--date", "1813"],
      ["event", "retract", "E1", "--reason", "omyl"],
      ["cite", "E1", "S2"],
      ["show", "E1"],
    ]) {
      const r = await w.run(args, AGENT);
      assert.notEqual(r.code, 0, args.join(" "));
      const said = r.out + r.err;
      assert.match(said, /P0001 BIRT 1812 and F0001 MARR 1835/u, args.join(" "));
      assert.match(said, /strom fixes show fact-numbers/u, args.join(" "));
    }
    assert.equal(commits(w), at);
    // the rest of the research goes on
    await w.ok(["event", "edit", "E2", "--date", "1816", "--reason", "oprava"]);
    await w.ok(["event", "add", "P1", "OCCU", "--value", "tkadlec"]);
    const check = await w.run(["check"]);
    assert.match(check.out + check.err, /strom fixes show fact-numbers/u);
  } finally {
    w.cleanup();
  }
});

test("strom fixes fact-numbers: the person alone; the later fact gets a number, each keeps its sources, check and verify clean, no undo", opts, async () => {
  const w = new World();
  try {
    await research(w);
    await w.ok(["note", "add", "P2", "Viz E0001, ověřit."]);
    secondFact(w);
    const j = (await w.ok(["fixes", "show", "fact-numbers", "--json"], AGENT)).json;
    assert.equal(j.state, "pending");
    assert.deepEqual(j.items.map((i: any) => [i.id, i.facts.map((f: any) => `${f.owner} ${f.kind}`), i.asks]), [["E0001", ["P0001 BIRT", "F0001 MARR"], []]]);
    assert.deepEqual(j.left, [{ id: "E0001", record: "P0002", why: "text" }]);
    const agent = await w.run(["fixes", "run", "fact-numbers"], AGENT);
    assert.equal(agent.code, 4, "the user's choice alone");
    const at = commits(w);
    const r = await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1"] });
    assert.match(r.out, /E0001/u);
    assert.equal(commits(w), at + 1, "one commit");
    const p = read<Person>(w, "persons", "P0001").events.find((e) => e.kind === "BIRT")!;
    const m = marriage(w);
    assert.equal(p.id, "E0001");
    assert.equal(m.id, "E0003");
    assert.deepEqual([p.citations.map((c) => c.source), m.citations.map((c) => c.source)], [["S0001"], ["S0002"]]);
    assert.equal((await w.ok(["check", "--json"])).code, 0);
    await w.ok(["verify"]);
    assert.equal((await w.ok(["fixes", "show", "fact-numbers", "--json"])).json.found.count, 0);
    await w.ok(["event", "edit", "E3", "--date", "1836", "--reason", "oprava"]);
    await w.ok(["show", "E1"]);
    const undo = await w.ok(["fixes", "undo", "fact-numbers"], { tty: true });
    assert.equal(undo.json?.restored ?? 0, 0);
    assert.equal(marriage(w).id, "E0003");
    // the history says it in words, not by the operation
    const tree = Tree.open(w.cwd, w.env);
    const [line] = changeLines(tree, tree.readOps().filter((o) => o.op === "factnumber.fix"), "", "cs");
    assert.match(line!.text, /Údaje s vlastním číslem .*: 1$/u);
  } finally {
    w.cleanup();
  }
});

test("what refers to the number: of the one there alone when it was written, or asked — no answer leaves the number whole", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const story = (facts: string[]): Story => ({ status: "draft", text: "Josef se narodil ve Lhotě.", facts, at: "2026-01-01T00:00:00.000Z", by: "user" });
    const tell = (id: string, facts: string[]) =>
      older(w, (tree) => {
        const p = structuredClone(tree.get<Person>(id)!);
        p.story = story(facts);
        tree.put(p, { op: "story.set", targets: [id], summary: `${id} story` });
      });
    tell("P0002", ["E0001", "E0002"]); // before the marriage was there: the birth
    secondFact(w);
    tell("P0001", ["E0001"]); // after it: the birth, or the marriage of theirs
    const j = (await w.ok(["fixes", "show", "fact-numbers", "--json"])).json;
    assert.deepEqual(j.items[0].asks.map((a: any) => [a.record, a.facts]), [["P0001", [0, 1]]]);
    const at = commits(w);
    await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1", ""] });
    assert.equal(marriage(w).id, "E0001", "no answer: nothing told in silence");
    assert.equal(commits(w), at);
    await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1", "2"] });
    assert.equal(marriage(w).id, "E0003");
    assert.deepEqual(read<Person>(w, "persons", "P0001").story!.facts, ["E0003"]);
    assert.deepEqual(read<Person>(w, "persons", "P0002").story!.facts, ["E0001", "E0002"]);
    await w.ok(["verify"]);
  } finally {
    w.cleanup();
  }
});

test("the Strom app's send: the change of a number two facts have is left out and said, the rest written; after the fix a copy from before it brings no change of its own", opts, async () => {
  const w = new World();
  try {
    await research(w);
    secondFact(w);
    const ged = path.join(w.dir, "strom.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
    const text = fs.readFileSync(ged, "utf8");
    assert.match(text, /2 DATE 1835/u);
    const send = (name: string, t: string) => {
      const f = path.join(w.dir, name);
      fs.writeFileSync(f, t);
      return f;
    };
    const both = text.replace("2 DATE 1835", "2 DATE 1836").replace("2 DATE 1815", "2 DATE 1816");
    const r = await w.run(["sync", send("both.ged", both), "--apply", "--json"], { tty: false });
    assert.equal(marriage(w).date, "1835", "not told which: not written");
    assert.equal(read<Person>(w, "persons", "P0002").events[0]!.date, "1816", "the rest of the send written");
    assert.match(r.out, /event\.shared-number/u);
    await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1"] });
    assert.equal(marriage(w).id, "E0003");
    // the copy from before the fix, its marriage edited: the marriage's change, nothing else
    const plan = (await w.ok(["sync", send("late.ged", text.replace("2 DATE 1835", "2 DATE 1837").replace("2 DATE 1815", "2 DATE 1816")), "--json"])).json;
    const changes = (plan.changes ?? []).filter((c: any) => !c.same);
    assert.deepEqual(changes.map((c: any) => c.was?.id ?? c.do ?? c.kind), ["E0003"], JSON.stringify(changes));
  } finally {
    w.cleanup();
  }
});

test("three facts of one number, two in one person: every later one gets its own; strom's own files name the fact they are of; an unedited copy of the app brings nothing", opts, async () => {
  const w = new World();
  try {
    await research(w);
    older(w, (tree) => {
      const p = structuredClone(tree.get<Person>("P0001")!);
      p.events.push({ id: "E0001", kind: "OCCU", value: "tkadlec", date: "1840", status: "probable", citations: [{ source: "S0001" }] } as never);
      tree.put(p, { op: "event.add", targets: ["P0001", "E0001"], summary: "+E0001 OCCU P0001 1840 [probable]" });
    });
    secondFact(w);
    older(w, (tree) =>
      tree.putMany([], [{ rel: "quality/house-numbers.json", content: JSON.stringify({ v: 1, runs: [{ at: "2026-01-01", version: "1.40.0", items: [{ owner: "F0001", event: "E0001" }, { owner: "P0001", event: "E0001" }] }] }) }], { op: "housenumber.fix", targets: ["F0001"], summary: "test: 2 in 2 records" }),
    );
    const ged = path.join(w.dir, "strom.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
    const j = (await w.ok(["fixes", "show", "fact-numbers", "--json"])).json;
    assert.deepEqual(j.items[0].facts.map((f: any) => `${f.owner} ${f.kind}`), ["P0001 BIRT", "P0001 OCCU", "F0001 MARR"]);
    assert.deepEqual(j.left, [{ id: "E0001", record: "quality/house-numbers.json", why: "file" }], "of the person's two not told which: said");
    await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1"] });
    assert.deepEqual(read<Person>(w, "persons", "P0001").events.map((e) => `${e.id} ${e.kind}`), ["E0001 BIRT", "E0003 OCCU"]);
    assert.equal(marriage(w).id, "E0004");
    const kept = JSON.parse(fs.readFileSync(path.join(w.cwd, "quality", "house-numbers.json"), "utf8"));
    assert.deepEqual(kept.runs[0].items, [{ owner: "F0001", event: "E0004" }, { owner: "P0001", event: "E0001" }]);
    await w.ok(["verify"]);
    // the app's copy from before, nothing edited: nothing to write
    const plan = (await w.ok(["sync", ged, "--json"])).json;
    assert.deepEqual(plan.changes ?? [], []);
  } finally {
    w.cleanup();
  }
});

test("a sync that wrote a fact whose number two facts have now is not undone: refused with both named", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const ged = path.join(w.dir, "strom.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
    fs.writeFileSync(ged, fs.readFileSync(ged, "utf8").replace("2 DATE 1815", "2 DATE 1816"));
    await w.ok(["sync", ged, "--apply"]);
    assert.equal(read<Person>(w, "persons", "P0002").events[0]!.date, "1816");
    secondFact(w, "E0002");
    const r = await w.run(["sync", "undo", "I1"]);
    assert.notEqual(r.code, 0);
    assert.match(r.out + r.err, /fact-numbers/u);
    assert.equal(read<Person>(w, "persons", "P0002").events[0]!.date, "1816");
  } finally {
    w.cleanup();
  }
});

test("K079 N2: a story of a partner, a child or the couple that names the number may mean either fact: asked, never moved in silence", opts, async () => {
  const w = new World();
  try {
    await research(w);
    await w.ok(["person", "add", "Karel /Lhoták/", "--sex", "M"]); // P0003
    await w.ok(["family", "child", "F1", "P3"]);
    secondFact(w);
    const tell = (id: string) =>
      older(w, (tree) => {
        const r = structuredClone(tree.get<Person | Family>(id)!);
        r.story = { status: "draft", text: "Otec se narodil roku 1812.", facts: ["E0001"], at: "2026-01-01T00:00:00.000Z", by: "user" };
        tree.put(r, { op: "story.set", targets: [id], summary: `${id} story` });
      });
    for (const id of ["P0002", "P0003", "F0001"]) tell(id);
    const j = (await w.ok(["fixes", "show", "fact-numbers", "--json"])).json;
    assert.deepEqual(j.items[0].asks.map((a: any) => [a.record, a.facts]), [["P0002", [0, 1]], ["P0003", [0, 1]], ["F0001", [0, 1]]]);
    await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1", "1", "1", "2"] });
    const now = marriage(w).id;
    assert.notEqual(now, "E0001");
    assert.deepEqual([read<Person>(w, "persons", "P0002"), read<Person>(w, "persons", "P0003"), read<Family>(w, "families", "F0001")].map((r) => r.story!.facts), [["E0001"], ["E0001"], [now]]);
    await w.ok(["verify"]);
  } finally {
    w.cleanup();
  }
});

test("K079 N6: verify facts of a person or a family leaves a fact of a shared number out and says why; the rest is queued", opts, async () => {
  const w = new World();
  try {
    await research(w);
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1870", "--cite", "S1"]); // E0003
    await w.ok(["event", "add", "P2", "DEAT", "--date", "1875", "--cite", "S1"]); // E0004
    secondFact(w);
    const r = (await w.ok(["verify", "facts", "P1", "--json"])).json;
    assert.deepEqual(r.left.filter((f: any) => f.why === "shared-number").map((f: any) => `${f.fact} ${f.kind}`), ["E0001 BIRT", "E0001 MARR"]);
    assert.ok(r.facts.some((f: any) => f.fact === "E0003"));
    assert.ok(!r.facts.some((f: any) => f.fact === "E0001"));
    for (const t of fs.readdirSync(path.join(w.cwd, "data", "tasks"))) assert.ok(!fs.readFileSync(path.join(w.cwd, "data", "tasks", t), "utf8").includes("E0001"), t);
    const f = await w.ok(["verify", "facts", "F0001"]);
    assert.match(f.out, /E0001 MARR .*strom fixes show fact-numbers/u);
    assert.ok(!(await w.ok(["verify", "facts", "--fact", "P0001.N", "--again", "--json"])).json.facts.some((x: any) => x.fact === "E0001"));
  } finally {
    w.cleanup();
  }
});
