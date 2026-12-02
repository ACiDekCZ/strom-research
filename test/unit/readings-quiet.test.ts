// The readings the bridge looks at every two seconds (core/live-read.ts ReadingsSeen, K063): with every reading ended
// and neither folder nor any state changed, none read again — a state written (renamed over: its stamp moves), a
// reading added, a reading at work: looked at as before.

import { mock, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";
import { ReadingsSeen } from "../../src/core/live-read.ts";
import { saveState, statePath, type ReadState } from "../../src/core/document.ts";

const state = (id: string, s: Partial<ReadState> = {}): ReadState => ({
  id,
  state: "done",
  version: 1,
  readers: 1,
  lang: "cs",
  pages: [],
  groups: [[]],
  reports: [],
  from: "app",
  at: "2026-11-18T10:00:00.000Z",
  since: "2026-11-18T10:05:00.000Z",
  ...s,
});

test("readings all ended, nothing changed: no state read again; a change, a new one, one at work: looked at", async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const a = "D20261118100000-0a1b";
    const b = "D20261118110000-0c2d";
    saveState(w.cwd, state(a));
    const seen = new ReadingsSeen(w.cwd, w.env);
    assert.deepEqual(seen.all().map((r) => r.read.id), [a]);
    const reads = mock.method(fs, "readFileSync");
    try {
      for (let i = 0; i < 30; i++) assert.deepEqual(seen.all().map((r) => r.read.id), [a]);
      const ofStates = reads.mock.calls.filter((c) => String(c.arguments[0]).includes(path.join(".strom", "reads"))).length;
      assert.equal(ofStates, 0, "a minute of looks: no state read");
    } finally {
      reads.mock.restore();
    }
    // its state written again (cancelled after it ended, a new since): read once
    saveState(w.cwd, state(a, { since: "2026-11-18T10:06:00.000Z", state: "cancelled" }));
    assert.equal(seen.all()[0]!.state?.state, "cancelled", "the change seen");
    // a new reading: seen
    saveState(w.cwd, state(b, { at: "2026-11-18T11:00:00.000Z" }));
    assert.deepEqual(seen.all().map((r) => r.read.id), [b, a]);
    // one at work: looked at each time (its reader's process, its reports growing)
    saveState(w.cwd, state(b, { at: "2026-11-18T11:00:00.000Z", state: "reading", pid: process.pid }));
    seen.all();
    const again = mock.method(fs, "statSync");
    try {
      seen.all();
      assert.ok(again.mock.calls.some((c) => String(c.arguments[0]) === statePath(w.cwd, b)), "the one at work looked at");
    } finally {
      again.mock.restore();
    }
    // gone: no more
    fs.rmSync(statePath(w.cwd, b));
    assert.deepEqual(seen.all().map((r) => r.read.id), [a]);
  } finally {
    w.cleanup();
  }
});
