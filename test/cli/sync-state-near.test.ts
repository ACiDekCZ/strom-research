// What a send of the Strom app stands on — the research a few commits back — is made of the records the tree has now and
// of the few files git says are others, not of the whole history read again (a small change of a long research took
// tens of seconds, 1222). The two ways must say the same, whatever was written since; where the quick one is not
// certain, the whole history is read. The work grows with what changed, not with the research. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import childProcess, { execFileSync } from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { applyReturn, planReturn, resolveTarget } from "../../src/core/timetravel.ts";
import { planState, planSync, readGedcom, snapshotAt, wholeHistory, type PlanTimes } from "../../src/core/sync.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };
const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** All of a value, its maps and sets too, in their order. */
const whole = (v: unknown) => JSON.stringify(v, (_k, x) => (x instanceof Map ? { map: [...x] } : x instanceof Set ? { set: [...x] } : x), 1);

function bothWays<T>(make: () => T): [near: T, history: T] {
  const near = make();
  wholeHistory.on = true;
  try {
    return [near, make()];
  } finally {
    wholeHistory.on = false;
  }
}

/** What git was asked for while `fn` ran (its commands), and what it gave of the history's files. */
function gitAsked(fn: () => unknown): { asked: string[]; gave: string } {
  const asked: string[] = [];
  let gave = "";
  const spawn = childProcess.spawnSync;
  childProcess.spawnSync = ((cmd: string, args: string[], ...rest: unknown[]) => {
    const r = (spawn as (...a: unknown[]) => { stdout?: unknown })(cmd, args, ...rest);
    if (/git/u.test(path.basename(cmd))) {
      asked.push(args.join(" "));
      if (args.includes("cat-file") || args.includes("show")) gave += String(r.stdout ?? "");
    }
    return r;
  }) as typeof spawn;
  syncBuiltinESMExports();
  try {
    fn();
    return { asked, gave };
  } finally {
    childProcess.spawnSync = spawn;
    syncBuiltinESMExports();
  }
}

async function setUp(): Promise<{ w: World; was: string; ged: string }> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Křest Vojtěcha Lhotáka 1885", "--kind", "baptism", "--transcript", "Vojtěch, syn Jana Lhotáka."]);
    await w.ok(["source", "add", "Запись о браке", "--kind", "marriage", "--transcript", "Иван и Мария."]);
    for (const [name, sex] of [["Vojtěch /Lhoták/", "M"], ["Z\u030Cofie /Lhotova\u0301/", "F"], ["Ludmila /Lhotáková/", "F"], ["Иван /Лготский/", "M"], ["Jan /Lhotský/", "M"]] as const) await w.ok(["person", "add", name, "--sex", sex], PERSON);
    await w.ok(["event", "add", "P1", "CHR", "--date", "3 MAR 1885", "--place", "Lhota", "--cite", "S1"], PERSON);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3"], PERSON);
    await w.ok(["note", "add", "P3", "Vyučila se ve Lhotě."], PERSON);
  });
  const was = head(w);
  return { w, was, ged: exportGedcom(open(w), { for: "strom", head: was, verify: new Map() }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM") };
}

test("the state a send stands on is the same made of what changed as read whole out of the history — added, changed, taken away, a file gone, an uncommitted write", opts, async () => {
  const { w, was } = await setUp();
  try {
    const same = (what: string, commit = was) => {
      const [near, history] = bothWays(() => snapshotAt(open(w), commit));
      assert.ok(near && near.persons.size === 5, what);
      assert.equal(whole(near), whole(history), what);
    };
    await w.ok(["event", "add", "P5", "OCCU", "--value", "mlynář"], PERSON);
    same("a fact added");
    await w.ok(["person", "add", "Božena /Lhotová/", "--sex", "F"], PERSON);
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P6"], PERSON);
    await w.ok(["source", "edit", "S1", "--transcript", "Vojtěch, syn Jana Lhotáka, mlynáře.", "--reason", "přečteno znovu"], PERSON);
    await w.ok(["name", "add", "P1", "Adalbert /Lhottak/", "--cite", "S1"], PERSON);
    same("a person, a family, a source's words, a name");
    const mid = head(w);
    await w.ok(["person", "retract", "P5", "--reason", "omyl"], PERSON);
    same("someone taken away");
    // a record's file gone from the research, committed: the commit still has it
    fs.rmSync(path.join(w.cwd, "data", "persons", "P0004.json"));
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qam", "x", "--no-verify"], { cwd: w.cwd });
    same("a file gone");
    const [near, history] = bothWays(() => snapshotAt(open(w), mid));
    assert.equal(whole(near), whole(history), "a later state");
    assert.equal(near!.persons.size, 6);
    // a write not committed: not what git compares
    const file = path.join(w.cwd, "data", "persons", "P0001.json");
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("Vojtěch", "Vojta"));
    assert.equal(whole(snapshotAt(open(w), was)), whole(history && bothWays(() => snapshotAt(open(w), was))[1]), "an uncommitted write");
  } finally {
    w.cleanup();
  }
});

test("a plan says the same either way: nothing changed, one change, a deletion, a value the research changed too", opts, async () => {
  const { w, was, ged } = await setUp();
  try {
    await w.ok(["event", "add", "P5", "OCCU", "--value", "mlynář"], PERSON);
    await w.ok(["event", "edit", "E1", "--date", "5 MAR 1885", "--reason", "přečteno znovu"], PERSON);
    const sends: Record<string, string> = {
      nothing: ged,
      one: ged.replace(/(1 REFN P0002\r?\n)/u, "1 DEAT\n2 DATE 1960\n$1"),
      deleted: ged.split(/\n(?=0 )/u).filter((r) => !r.startsWith("0 @P0003@ ")).join("\n").replace(/^1 CHIL @P0003@\r?\n/mu, ""),
      both: ged.replace("2 DATE 3 MAR 1885", "2 DATE 4 MAR 1885"),
    };
    for (const [what, text] of Object.entries(sends)) {
      if (what !== "nothing") assert.notEqual(text, ged, what);
      const [near, history] = bothWays(() => planSync(open(w), readGedcom(text), "conflict"));
      assert.equal(whole(near), whole(history), what);
      if (what === "one") assert.ok(near.changes.some((c) => c.kind === "fact.new"), whole(near.changes));
      if (what === "both") assert.ok(near.changes.some((c) => c.action === "conflict"), whole(near.changes));
    }
    assert.equal(head(w) === was, false);
  } finally {
    w.cleanup();
  }
});

test("a plan's work: git is asked for the files that changed since, not for the research; its time is said part by part", opts, async () => {
  const { w, ged } = await setUp();
  try {
    await w.ok(["event", "add", "P5", "OCCU", "--value", "mlynář"], PERSON);
    const times: PlanTimes = {};
    const { asked, gave } = gitAsked(() => planSync(open(w), readGedcom(ged), "conflict", { times }));
    assert.match(gave, /"id": ?"P0005"/u, "the one changed");
    for (const id of ["P0002", "P0003", "F0001", "S0002"]) assert.doesNotMatch(gave, new RegExp(`"id": ?"${id}"`, "u"), `${id} read out of the history`);
    // (as many of them for a research of any size)
    assert.ok(asked.length <= 15, `${asked.length} git commands:\n${asked.join("\n")}`);
    for (const k of ["ours", "identity", "sources", "people", "families", "files", "rest"] as const) assert.equal(typeof times[k], "number", k);
  } finally {
    w.cleanup();
  }
});

/** The rows of a plan that ask or say something is gone in the app. */
const goneIn = (p: { changes: { kind: string }[] }) => p.changes.filter((c) => /gone/u.test(c.kind)).map((c) => c.kind);
const gitIn = (w: World, ...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: w.cwd, encoding: "utf8" });
const inData = (w: World, ...p: string[]) => path.join(w.cwd, "data", ...p);

test("an agent writes and commits a person and a couple while a send is read: never asked about as deleted in the app — nor by the plan made again under the lock", opts, async () => {
  // (the send stands on the research as it is, or on a state before a later change)
  for (const later of [false, true]) {
    const { w, ged } = await setUp();
    try {
      if (later) await w.ok(["event", "add", "P5", "OCCU", "--value", "mlynář"], PERSON);
      const sent = () => readGedcom(ged.replace(/(1 REFN P0002\r?\n)/u, "1 DEAT\n2 DATE 1960\n$1"));
      // the agent's commits, there or not yet: put there by git alone — another process, this one's cache of HEAD not told
      const states = [head(w)];
      await w.ok(["person", "add", "Božena /Lhotová/", "--sex", "F"], PERSON);
      await w.ok(["family", "add", "--partner", "P4", "--partner", "P6"], PERSON);
      states.push(head(w));
      await w.ok(["person", "add", "Karel /Lhotský/", "--sex", "M"], PERSON);
      await w.ok(["family", "add", "--partner", "P3", "--partner", "P7"], PERSON);
      states.push(head(w));
      const at = (i: number) => gitIn(w, "reset", "-q", "--hard", states[i]!);
      at(0);
      // HEAD asked for, the records read only after the agent's commits
      const tree = open(w);
      const planned = planState(tree);
      assert.equal(planned, states[0]);
      at(1);
      const plan = planSync(tree, sent(), "conflict");
      assert.deepEqual([goneIn(plan), plan.changes.map((c) => c.kind)], [[], ["fact.new"]], `later: ${later}`);
      assert.equal(tree.readAsOf(planned!), false, "the plan does not hold: made again");
      assert.equal(tree.readAsOf(head(w)), true);
      // written between the plan and the lock
      at(2);
      tree.withTreeLock(() => {
        assert.notEqual(planState(tree), planned);
        const again = planSync(tree, sent(), "conflict");
        assert.deepEqual([goneIn(again), again.changes.map((c) => c.kind)], [[], ["fact.new"]], `under the lock, later: ${later}`);
      });
    } finally {
      w.cleanup();
    }
  }
});

test("the people read, then the agent commits, then the families read; a record read before its write was taken back: told by the content, never by HEAD", opts, async () => {
  const { w, was } = await setUp();
  try {
    await w.ok(["event", "add", "P5", "OCCU", "--value", "mlynář"], PERSON);
    const now = head(w);
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P5"], PERSON);
    await w.ok(["name", "add", "P1", "Adalbert /Lhottak/"], PERSON);
    const after = head(w);
    gitIn(w, "reset", "-q", "--hard", now);
    const tree = open(w);
    assert.equal(planState(tree), now);
    tree.list("person");
    gitIn(w, "reset", "-q", "--hard", after);
    const [near, history] = bothWays(() => snapshotAt(tree, was));
    assert.equal(whole(near), whole(history));
    // read as it was written and not committed, then taken back: HEAD and the files say nothing of it
    const file = inData(w, "persons", "P0002.json");
    const before = fs.readFileSync(file);
    fs.writeFileSync(file, before.toString("utf8").replace("1885", "1886").replace(/"surname": ?"[^"]+"/u, '"surname":"Lhotecká"'));
    assert.notDeepEqual(fs.readFileSync(file), before);
    const other = open(w);
    const planned = head(w);
    other.list("person");
    fs.writeFileSync(file, before);
    assert.equal(planState(other), planned);
    assert.equal(other.readAsOf(planned), false);
    const [a, b] = bothWays(() => snapshotAt(other, was));
    assert.equal(whole(a), whole(b));
    assert.doesNotMatch(whole(snapshotAt(other, planned)), /Lhotecká/u);
  } finally {
    w.cleanup();
  }
});

test("the two ways say the same after a send taken back, a return in time, a packed history, an older backup put back, a state the history has not, an uncommitted change", opts, async () => {
  const { w, was, ged } = await setUp();
  try {
    const states = [was];
    const same = (what: string) => {
      for (const commit of states) {
        const [near, history] = bothWays(() => snapshotAt(open(w), commit));
        assert.equal(whole(near), whole(history), `${what}: ${commit}`);
      }
      const text = ged.replace(/(1 REFN P0002\r?\n)/u, "1 DEAT\n2 DATE 1961\n$1");
      const [near, history] = bothWays(() => planSync(open(w), readGedcom(text), "conflict"));
      assert.equal(whole(near), whole(history), `${what}: the plan`);
      return near;
    };
    const backup = path.join(w.dir, "backup");
    fs.cpSync(w.cwd, backup, { recursive: true });

    const file = path.join(w.dir, "z-aplikace.ged");
    fs.writeFileSync(file, ged.replace(/(1 REFN P0002\r?\n)/u, "1 DEAT\n2 DATE 1960\n$1"));
    const input = (await w.ok(["sync", file, "--apply", "--json"], PERSON)).json.input as string;
    states.push(head(w));
    same("a send written");
    await w.ok(["sync", "undo", input], PERSON);
    states.push(head(w));
    same("the send taken back");

    await w.ok(["person", "add", "Božena /Lhotová/", "--sex", "F"], PERSON);
    states.push(head(w));
    const tree = open(w);
    tree.withTreeLock(() => {
      applyReturn(tree, planReturn(tree, resolveTarget(tree, was)));
      tree.commit("Return");
    });
    states.push(head(w));
    same("a return in time");

    gitIn(w, "gc", "-q");
    same("a packed history");

    const person = inData(w, "persons", "P0001.json");
    const kept = fs.readFileSync(person);
    fs.writeFileSync(person, kept.toString("utf8").replace("Vojtěch", "Vojta"));
    same("a change not committed");
    fs.rmSync(person);
    same("a file gone, not committed");
    fs.writeFileSync(person, kept);
    fs.writeFileSync(inData(w, "persons", "P0099.json"), kept.toString("utf8").replaceAll("P0001", "P0099"));
    same("a file of nobody's, not committed");
    fs.rmSync(inData(w, "persons", "P0099.json"));

    // an older backup put back in the same place: the later states are in no history of it
    const later = states.at(-1)!;
    fs.rmSync(w.cwd, { recursive: true, force: true });
    fs.cpSync(backup, w.cwd, { recursive: true });
    assert.equal(snapshotAt(open(w), later), undefined);
    same("a backup put back");
    const unknown = readGedcom(ged.replaceAll(was, later));
    assert.equal(unknown.head, later);
    const [near, history] = bothWays(() => planSync(open(w), readGedcom(ged.replaceAll(was, later)), "conflict"));
    assert.equal(whole(near), whole(history), "a send of a state not in the history");
  } finally {
    w.cleanup();
  }
});
