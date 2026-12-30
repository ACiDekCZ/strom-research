// The sessions in short (core/sessionshort.ts): given from memory only while their folder stands as it was, the same as
// the records say; one written, changed or taken away is seen at the next look, and a tree's own unwritten ones always.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { sessionsShort, sessionsShortCount as count } from "../../src/core/sessionshort.ts";
import type { Session } from "../../src/core/model.ts";

test("the sessions in short: kept while nothing changed, read again after any change", { skip: !hasGit, timeout: 120_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const AGENT = { env: { CLAUDECODE: "1" } };
    const task = (await w.ok(["task", "add", "Najít křest", "--level", "link", "--where", "matrika", "--why", "x", "--done-when", "y", "--json"])).json.task.id as string;
    await w.ok(["session", "start", task], AGENT);
    const open = () => Tree.open(w.cwd, w.env);
    const dir = path.join(open().dataDir, "sessions");
    // written a while ago: a folder changed just now is never kept
    const old = (minutes: number) => fs.utimesSync(dir, new Date(Date.now() - minutes * 60_000), new Date(Date.now() - minutes * 60_000));
    const said = () => sessionsShort(open()).map((s) => [s.id, s.task, s.state, !!s.ended]);
    const truth = () => open().list<Session>("session").map((s) => [s.id, s.task, s.state, !!s.ended]);
    const look = () => {
      const before = { ...count };
      assert.deepEqual(said(), truth());
      return [count.read - before.read, count.kept - before.kept];
    };
    assert.deepEqual([look(), look()], [[1, 0], [1, 0]], "changed just now: read each time");
    old(10);
    assert.deepEqual([look(), look()], [[1, 0], [0, 1]]);
    // closed: its file is put in place of the one before
    await w.ok(["session", "close", "--done", "nic", "--next", "dál"], AGENT);
    old(5);
    assert.deepEqual([look(), look()], [[1, 0], [0, 1]]);
    assert.equal(said()[0]![3], true);
    // a tree that holds its sessions, or writes nothing: its own
    const tree = open();
    tree.list<Session>("session");
    const dry = open();
    dry.dryRun = true;
    const before = { ...count };
    assert.equal(sessionsShort(tree).length, 1);
    assert.equal(sessionsShort(dry).length, 1);
    assert.deepEqual({ ...count }, before);
    // taken away
    fs.rmSync(path.join(dir, fs.readdirSync(dir).find((f) => f.startsWith("Z") || f.endsWith(".json"))!));
    old(3);
    assert.deepEqual([look(), said()], [[1, 0], []]);
  } finally {
    w.cleanup();
  }
});
