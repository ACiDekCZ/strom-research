// What the usual functions would write, collected and nothing written (Tree.worked, spec 201 U5b): the caller writes it
// as one whole. After it the research is as it was, on the disk and in memory, but for the numbers handed out.
// Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { addEvent, addFamily, addPerson, mergePersons } from "../../src/core/actions.ts";
import type { Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const op = (summary: string) => ({ op: "import", targets: [], summary });

function research(fn: (tree: Tree) => void): void {
  const w = new World();
  try {
    const tree = Tree.create(path.join(w.dir, "Lhotákovi"), "Lhotákovi", "cs", w.env);
    const a = addPerson(tree, { name: "Josef /Lhoták/", sex: "M", born: "1812" } as never);
    addPerson(tree, { name: "Anna /Lhotáková/", sex: "F" } as never);
    assert.equal(a.id, "P0001");
    fn(tree);
  } finally {
    w.cleanup();
  }
}

/** Every file of the research, git's own apart; the lock comes and goes. */
function filesOf(root: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const e of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
    const rel = path.relative(root, path.join(e.parentPath, e.name));
    if (e.isFile() && !rel.startsWith(".git") && !/lock/u.test(rel)) out[rel] = fs.readFileSync(path.join(root, rel), "utf8");
  }
  return out;
}

test("what the usual functions put comes back, each seeing the one before it; nothing is written", opts, () =>
  research((tree) => {
    const before = filesOf(tree.root);
    const [ops, notices] = [tree.written.length, tree.notices.length];
    const held = tree.get<Person>("P0001")!;
    const said = JSON.stringify(held);
    tree.withTreeLock(() => {
      const out = tree.worked(() => {
        const child = addPerson(tree, { name: "Václav /Lhoták/", sex: "M" } as never);
        addFamily(tree, { partners: ["P0001", "P0002"], children: [child.id] } as never);
        addEvent(tree, "P0001", { kind: "OCCU", value: "kovář" } as never);
        addEvent(tree, "P0001", { kind: "RESI", place: "Lhota" } as never);
        assert.equal(tree.get<Person>("P0001")!.events.length, 3, "the second sees the first");
        tree.putFile("history/x.json", "{}", op("a file"));
        tree.notices.push("said");
      });
      assert.deepEqual(out.records.map((r) => r.id).sort(), ["F0001", "P0001", "P0003"], "each record once");
      assert.deepEqual((out.records.find((r) => r.id === "P0001") as Person).events.map((e) => e.id), ["E0001", "E0002", "E0003"], "as the last one left it");
      assert.deepEqual(out.files, [{ rel: "history/x.json", content: "{}" }]);
      assert.deepEqual(filesOf(tree.root), before);
      assert.equal(tree.get("P0003"), undefined);
      assert.equal(tree.list("person").length, 2);
      assert.equal(JSON.stringify(tree.get("P0001")), said);
      assert.equal(tree.written.length, ops);
      assert.equal(tree.notices.length, notices);
      assert.equal(tree.dryRun, false);
      // what was numbered is never handed out again
      assert.equal(tree.allocate("P"), "P0004");
      assert.equal(tree.allocate("E"), "E0004");
      // written as one whole, by the usual checks
      tree.putMany(out.records, out.files, op("together"), undefined, { whole: true });
    });
    assert.equal(tree.written.length, ops + 1, "one operation");
    const now = Tree.open(tree.root, tree.env);
    assert.equal(now.get<Person>("P0001")!.events.length, 3);
    assert.ok(now.get("P0003") && now.get("F0001"));
    assert.equal(fs.readFileSync(path.join(tree.root, "history", "x.json"), "utf8"), "{}");
  }),
);

test("a record changed in place, a work that fails, a change of the settings: the research stays as it was", opts, () =>
  research((tree) => {
    const before = filesOf(tree.root);
    const ops = tree.written.length;
    tree.withTreeLock(() => {
      tree.list("person");
      tree.worked(() => {
        const p = tree.get<Person>("P0001")!;
        p.events[0]!.date = "1999";
        tree.put(p, op("in place"));
      });
      assert.equal(tree.get<Person>("P0001")!.events[0]!.date, "1812");
      assert.equal((tree.list("person")[0] as Person).events[0]!.date, "1812");
      assert.throws(
        () =>
          tree.worked(() => {
            tree.get<Person>("P0002")!.sex = "M";
            mergePersons(tree, "P0001", "P0002", "one person");
            throw new Error("stopped");
          }),
        /stopped/u,
      );
      assert.equal(tree.get<Person>("P0002")!.sex, "F");
      assert.equal(tree.get<Person>("P0002")!.mergedInto, undefined);
      assert.throws(() => tree.worked(() => tree.putMany([], [], op("settings"), (c) => (c.name = "Jiní"))), /settings/u);
      assert.equal(tree.config.name, "Lhotákovi");
      assert.throws(() => tree.worked(() => tree.worked(() => {})), /within another work/u);
      assert.equal(tree.dryRun, false);
    });
    assert.deepEqual(filesOf(tree.root)["data/_counters.json"] !== undefined, true);
    const after = filesOf(tree.root);
    delete before["data/_counters.json"];
    delete after["data/_counters.json"];
    assert.deepEqual(after, before);
    assert.equal(tree.written.length, ops);
    // the research goes on
    addEvent(tree, "P0002", { kind: "RESI", place: "Lhota" } as never);
    assert.equal(Tree.open(tree.root, tree.env).get<Person>("P0002")!.events.length, 1);
    assert.throws(() => tree.worked(() => {}), /outside/u);
  }),
);

test("a dry run works in memory the same way and stays one", opts, () =>
  research((there) => {
    const tree = Tree.open(there.root, there.env);
    tree.dryRun = true;
    tree.withTreeLock(() => {
      const out = tree.worked(() => void addEvent(tree, "P0001", { kind: "RESI", place: "Lhota" } as never));
      assert.equal(out.records.length, 1);
      assert.equal(tree.get<Person>("P0001")!.events.length, 1);
      tree.putMany(out.records, [], op("together"), undefined, { whole: true });
      assert.equal(tree.get<Person>("P0001")!.events.length, 2);
    });
    assert.equal(tree.dryRun, true);
    assert.equal(Tree.open(tree.root, tree.env).get<Person>("P0001")!.events.length, 1);
  }),
);
