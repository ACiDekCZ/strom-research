// A command that looks at the research before the person is asked (refusesFirst) writes nothing with --dry-run: the
// research was opened by that look before the dry run was said, and the command wrote. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";

test("house request --dry-run says what it would ask and makes no task", { skip: !hasGit, timeout: 240_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["place", "add", "Lhota", "--kind", "village"]);
    await w.ok(["person", "add", "Ozubec /Lhoták/"]);
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", "9"]);
    const tasks = () => Tree.open(w.cwd, w.env).list<Task>("task").map((t) => t.id);
    const had = tasks();
    assert.match((await w.ok(["house", "request", "Lhota", "9", "--yes", "--dry-run"], { tty: true })).out, /would look for the history/u);
    assert.deepEqual(tasks(), had);
    await w.ok(["house", "request", "Lhota", "9", "--yes"], { tty: true });
    assert.ok(tasks().length > had.length);
  } finally {
    w.cleanup();
  }
});
