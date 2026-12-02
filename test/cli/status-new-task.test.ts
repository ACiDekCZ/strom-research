// A task written a moment after a commit, before the next one, is in /status at the next ask (K063 N1): the queue's
// order is kept a while for its commit, and a record put into its folder meanwhile is part of what it is kept for —
// found 2026-12-02 on a bridge, a task written within a second of a commit missing from the queue until the next one.
// Made-up research (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { status } from "../../src/core/live.ts";

test("K063 N1: a task put into the research after its commit, before the next: in the queue at the next /status", { skip: !hasGit }, async () => {
  const c = fixedClock();
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "link", "--where", "katalog", "--why", "a", "--done-when", "b"]);
    const env = { ...process.env, ...w.env } as Record<string, string>;
    const ids = (s: Record<string, unknown>) => ((s.queue as { id?: string; task?: string }[]) ?? []).map((q) => q.task ?? q.id);
    const first = status(w.cwd, env);
    assert.deepEqual(ids(first), ["T0001"]);
    // a second task written (as a session's own writes do) — no commit yet
    const tasks = path.join(w.cwd, "data", "tasks");
    const t1 = JSON.parse(fs.readFileSync(path.join(tasks, "T0001.json"), "utf8"));
    fs.writeFileSync(path.join(tasks, "T0002.json.tmp"), JSON.stringify({ ...t1, id: "T0002", what: "Sňatek v Lhotě" }));
    fs.renameSync(path.join(tasks, "T0002.json.tmp"), path.join(tasks, "T0002.json"));
    const second = status(w.cwd, env);
    assert.equal(second.head, first.head, "the same commit");
    assert.deepEqual(ids(second).sort(), ["T0001", "T0002"], "the new task in the queue");
  } finally {
    c.stop();
    w.cleanup();
  }
});
