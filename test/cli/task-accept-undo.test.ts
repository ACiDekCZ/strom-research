// The taking in of a result undone as a whole (spec 201 U6, strom task undo, src/core/acceptundo.ts): what stood before
// stands again to the byte, what came is retracted, the task is handed over again and the same file can be taken in once
// more; results one by one, the last one first; anything built on it since holds the whole. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { AT, event, person, source, type Raw } from "./task-cut.helpers.ts";
import { alive, CUT_DECIDED, CUT_WORK, fact, list, now, of, offered, results, sound, untouched, type Offer, type Offered } from "./task-accept.helpers.ts";
import { isHanded, handedTo } from "../../src/core/handover.ts";
import type { AnyRecord, Conflict, Person, Task } from "../../src/core/model.ts";
import { RECORD_TYPES } from "../../src/core/model.ts";
import { applyTaskUndo, planTaskUndo } from "../../src/core/taskundo.ts";
import { theirsOf } from "../../src/core/theirs.ts";
import type { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };

/** Every record as its file is, by its number. */
function records(x: Offered): Map<string, string> {
  const out = new Map<string, string>();
  for (const { dir } of Object.values(RECORD_TYPES)) {
    const at = path.join(x.tree.root, "data", dir);
    if (fs.existsSync(at)) for (const f of fs.readdirSync(at)) if (/^[A-Z]\d+\.json$/u.test(f)) out.set(f.slice(0, -5), fs.readFileSync(path.join(at, f), "utf8"));
  }
  return out;
}
const task = (t: Tree): Task => t.get<Task>("T0001")!;
/** A task without what says when and how often it was handed over and taken in. */
const bare = (text: string): unknown => ({ ...JSON.parse(text), updated: undefined, handovers: undefined });
const notes = (x: Offered): string[] => {
  const at = path.join(x.tree.root, "notes");
  return fs.existsSync(at) ? (fs.readdirSync(at, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter((d) => d.isFile()).map((d) => d.name).sort() : [];
};

/** As the command does it. */
function undo(x: Offered): ReturnType<typeof applyTaskUndo> {
  const t = now(x);
  return t.withTreeLock(() => {
    try {
      const r = applyTaskUndo(t, task(t));
      t.commit("undone");
      t.markCommitted();
      return r;
    } catch (e) {
      t.rollback();
      throw e;
    }
  });
}

/** What stood before stands as it was; what came since is retracted, dropped, or the session of a taking in. */
function asBefore(x: Offered, before: Map<string, string>): void {
  const after = records(x);
  for (const [id, text] of before)
    if (id === "T0001") assert.deepEqual(bare(after.get(id)!), bare(text));
    else assert.equal(after.get(id), text, id);
  for (const [id, text] of after) {
    if (before.has(id)) continue;
    const r = JSON.parse(text) as AnyRecord;
    assert.ok(r.retracted || (r.type === "session" && r.from) || (r.type === "task" && r.state === "dropped"), id);
  }
}

for (const to of ["other", "own"] as const)
  for (const [name, offer] of [["records, a scan, notes", CUT_WORK], ["values, a task, a conflict, a note of one to take back", CUT_DECIDED]] as const)
    test(`taken in and undone (${to}: ${name}): the research as before, the task handed over; the same file once more`, opts, async () => {
      const x = await offered({ ...offer, to });
      try {
        const before = records(x);
        const lives = alive(now(x));
        const files = notes(x);
        const plan = x.plan();
        const first = x.accept({}, { take: "all" });
        assert.notDeepEqual(alive(now(x)), lives);

        const looked = planTaskUndo(now(x), task(now(x)));
        assert.deepEqual([looked.can, looked.blocked, looked.result], [true, [], { id: results(now(x))[0]!.id, seq: 1, from: "Karel Ukázkový", handed: true }]);
        undo(x);
        asBefore(x, before);
        const gone = (id: string): boolean => /^N/u.test(id) || now(x).get<Task>(id)?.state === "dropped";
        assert.deepEqual(alive(now(x)).filter((id) => lives.includes(id) || !gone(id)), lives);
        assert.deepEqual(notes(x), files);
        const t = now(x);
        assert.ok(isHanded(task(t)));
        assert.equal(handedTo(task(t))!.results, 0);
        assert.deepEqual([results(t).length, results(t)[0]!.undone?.by], [1, "user"]);
        await sound(x);
        // nothing is left to undo
        assert.equal(planTaskUndo(t, task(t)).reasonCode, "task.undo.done");
        untouched(x, () => assert.throws(() => undo(x), { code: "task.undo.done" }));

        // as for the first time: the same offer, new numbers
        assert.equal(x.plan().hash, plan.hash);
        const second = x.accept({}, { take: "all" });
        assert.deepEqual([second.created.length, second.facts, second.filled, second.changes, second.conflicts.length, second.texts, second.state], [first.created.length, first.facts, first.filled, first.changes, first.conflicts.length, first.texts, first.state]);
        assert.ok(second.created.every((id) => !first.created.includes(id)));
        assert.deepEqual(results(now(x)).map((r) => !!r.undone), [true, false]);
        await sound(x);
        // and once more nothing
        assert.equal(x.accept({}, { take: "all" }).session, undefined);
        undo(x);
        asBefore(x, before);
      } finally {
        await x.w.cleanup();
      }
    });

/** Result 1 with a child, result 2 with another one, a value, and the end of the task. */
const one = (r: Record<string, Raw>): void => {
  r.S900001 = source("Křest Prokopa", { recordset: "B0001", folio: "3" });
  r.P900001 = person("Prokop", "Lhoták", "M", undefined, undefined, { events: [event("E900001", "BIRT", "1853", "S900001")] });
  list(r.F0001!, "children").push({ person: "P900001", relation: "birth" });
};
const two = (r: Record<string, Raw>): void => {
  one(r);
  r.S900002 = source("Křest Anny", { recordset: "B0001", folio: "4" });
  r.P900002 = person("Anna", "Lhotáková", "F", undefined, undefined, { events: [event("E900002", "BIRT", "1855", "S900002")] });
  list(r.F0001!, "children").push({ person: "P900002", relation: "birth" });
  list(r.P900001!, "events").push(event("E900003", "OCCU", "1880", "S900001", { value: "kovář" }));
  r.T0001!.result = "Nalezeny obě děti.";
};
const twice: Offer = { there: one, finished: false, left: "Zbývá Anna." };

test("results 1 and 2 taken in, 2 undone: as after 1; then 1 undone too: as before; result 2 taken in again", opts, async () => {
  const x = await offered(twice);
  try {
    const before = records(x);
    x.accept();
    const after1 = records(x);
    assert.equal(task(now(x)).state, "open");
    x.accept({ there: two, seq: 2, finished: true });
    assert.equal(task(now(x)).state, "done");

    assert.deepEqual(planTaskUndo(now(x), task(now(x))).result, { id: results(now(x))[1]!.id, seq: 2, from: "Karel Ukázkový", handed: false });
    undo(x);
    asBefore(x, after1);
    assert.equal(task(now(x)).state, "open");
    assert.deepEqual(results(now(x)).map((r) => !!r.undone), [false, true]);
    // the child of result 1 is known, only what 2 adds comes
    const again = x.accept({ there: two, seq: 2, finished: true });
    assert.deepEqual([again.created.length, again.facts, again.state], [2, 1, "done"]);
    undo(x);
    undo(x);
    asBefore(x, before);
    assert.ok(isHanded(task(now(x))));
    await sound(x);
  } finally {
    await x.w.cleanup();
  }
});

test("the same file taken in at two goes: both undone at once", opts, async () => {
  const x = await offered(CUT_DECIDED);
  try {
    const before = records(x);
    x.accept({}, { take: "none" });
    const go = x.accept({}, { take: "all" });
    assert.ok(go.changes);
    undo(x);
    asBefore(x, before);
    await sound(x);
  } finally {
    await x.w.cleanup();
  }
});

test("changed or built on since: held whole, each said, not a byte written", opts, async () => {
  for (const [what, id, change] of [
    ["a record it wrote into", "P0002", (r) => void list(r.P0002!, "notes").push({ at: AT, by: "user", text: "Dopsáno zde." })],
    ["a new record of it", "P", (r, ids) => void (r[ids.P900001!]!.sex = "U")],
    ["a record naming a new one", "H0009", (r, ids) => void (r.H0009 = { question: "Je to týž?", subject: [ids.P900001!], variants: [{ label: "A", claim: "ano", support: [], against: [] }, { label: "B", claim: "ne", support: [], against: [] }], state: "open", notes: [] })],
    ["the task", "T0001", (r) => void (r.T0001!.result = "Jinak.")],
  ] as [string, string, (r: Record<string, Raw>, ids: Record<string, string>) => void][]) {
    const x = await offered({
      ...CUT_WORK,
      there: (r) => {
        CUT_WORK.there(r);
        list(r.P0002!, "events").push(event("E900005", "OCCU", "1845", "S900001", { value: "kovář" }));
      },
    });
    try {
      x.accept();
      const ids = results(now(x))[0]!.ids!;
      x.write((r) => change(r, ids));
      const plan = planTaskUndo(now(x), task(now(x)));
      assert.deepEqual([plan.can, plan.reasonCode], [false, "task.undo.blocked"], what);
      assert.deepEqual(plan.blocked.map((b) => b.id), [id === "P" ? ids.P900001 : id], what);
      assert.ok(plan.blocked[0]!.what && plan.blocked[0]!.at, what);
      untouched(x, () => assert.throws(() => undo(x), { code: "task.undo.blocked" }, what));
      assert.ok(notes(x).includes("čtení.md"));
    } finally {
      await x.w.cleanup();
    }
  }
});

test("a note and a priority written on the task since stay, a file of notes written in since stays", opts, async () => {
  const x = await offered(CUT_WORK);
  try {
    const before = JSON.parse(records(x).get("T0001")!) as Task;
    x.accept();
    x.write((r) => {
      list(r.T0001!, "notes").push({ at: AT, by: "user", text: "Poděkovat Karlovi." });
      r.T0001!.priority = 1;
    });
    const file = path.join(x.tree.root, "notes", "čtení.md");
    // another program saved it with its own line ends: not written in
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replaceAll("\n", "\r\n"));
    assert.equal(planTaskUndo(now(x), task(now(x))).notes!.gone.length, 1);
    fs.appendFileSync(file, "\nMoje poznámka\n");
    assert.deepEqual(undo(x).plan.notes, { gone: [], kept: ["notes/čtení.md"] });
    const t = task(now(x));
    assert.ok(isHanded(t));
    assert.deepEqual([t.notes.map((n) => n.text), t.priority], [[...before.notes.map((n) => n.text), "Poděkovat Karlovi."], 1]);
    assert.ok(fs.existsSync(file));
  } finally {
    await x.w.cleanup();
  }
});

test("the same words written here after the undo are of here; what was retracted stays somebody else's", opts, async () => {
  const words = "Kovář z Horní Lhoty, viz matrika.";
  const x = await offered({
    there: (r) => {
      CUT_WORK.there(r);
      of(r.P0002!, "BIRT").note = words;
    },
  });
  try {
    x.accept();
    const child = results(now(x))[0]!.ids!.P900001!;
    assert.equal(fact(now(x), "P0002").note, words);
    assert.ok(theirsOf(now(x))!.words("P0002", words));
    undo(x);
    x.write((r) => void (of(r.P0002!, "BIRT").note = words));
    const theirs = theirsOf(now(x))!;
    assert.equal(theirs.words("P0002", words), undefined);
    assert.equal(theirs.of("P0002"), undefined);
    assert.equal(theirs.of(child)?.name, "Karel Ukázkový");
    assert.ok(now(x).get<Person>(child)!.retracted);
  } finally {
    await x.w.cleanup();
  }
});

test("a conflict it made decided since: the undo is held by it", opts, async () => {
  const x = await offered(CUT_DECIDED);
  try {
    const [id] = x.accept({}, { take: "all" }).conflicts;
    x.write((r) => void Object.assign(r[id!]!, { state: "resolved", resolution: "Platí zdejší." }));
    assert.equal(now(x).get<Conflict>(id!)!.state, "resolved");
    assert.deepEqual(planTaskUndo(now(x), task(now(x))).blocked.map((b) => b.id), [id]);
  } finally {
    await x.w.cleanup();
  }
});
