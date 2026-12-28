// Where a writing command's time goes (core/writeclock.ts): phases in their order, said as they are when printed.

import assert from "node:assert/strict";
import { test } from "node:test";
import { WRITE_PHASES, WriteClock } from "../../src/core/writeclock.ts";

test("the clock of a write: phases add up, their parts too; read when printed, so what comes after the answer is in it", () => {
  const clock = new WriteClock();
  const data = { phases: clock.phases, phaseParts: clock.parts };
  clock.add("lock", 10.4, "check");
  clock.add("lock", 5.2, "write");
  clock.add("lock", 1, "write");
  clock.add("commit", 7, "git");
  const said = JSON.parse(JSON.stringify(data));
  assert.deepEqual(Object.keys(said.phases), [...WRITE_PHASES]);
  assert.equal(said.phases.lock, 17);
  assert.equal(said.phases.commit, 7);
  assert.equal(said.phases.read, 0);
  assert.deepEqual(said.phaseParts, { lock: { check: 10, write: 6 }, commit: { git: 7 } });
});

test("the wait for a lock is the lock's, the work under it is not; work that throws is counted and thrown on", (t) => {
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const clock = new WriteClock();
  const got = clock.locked((fn: () => string) => ((now += 100), fn()), "write", () => clock.time("apply", () => ((now += 30), "written")));
  assert.equal(got, "written");
  assert.throws(() => clock.time("check", () => {
    now += 5;
    throw new Error("refused");
  }), /refused/);
  const phases = JSON.parse(JSON.stringify(clock.phases));
  assert.deepEqual([phases.lock, phases.apply, phases.check], [100, 30, 5]);
});
