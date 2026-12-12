// What the time between one session's "■" and the next one's "▶" went to (K071: tens of seconds to minutes on a big
// research, nothing said what): the head of each session's log says it step by step, and the end of the session before
// what the time after its agent ended went to. Log only — nothing new on the run's own output. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

test("strom run: each session's log says what the time before it went to, step by step; the output says nothing of it", { skip: !hasGit, timeout: 240_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
    for (const what of ["Křest Jana", "Oddavky rodičů"])
      await w.ok(["task", "add", what, "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    Object.assign(w.env, { STROM_RUNNER_SCRIPT: path.join(import.meta.dirname, "..", "fixtures", "agent.ts"), AGENT_MODE: "echo" });
    const run = await w.ok(["run", "--agent", "script", "--max", "2", "--json"]);
    const ids = run.json.sessions.map((s: { session: string }) => s.session) as string[];
    assert.equal(ids.length, 2, run.out);
    const log = (id: string) => fs.readFileSync(path.join(w.cwd, ".strom", "runs", `${id}.log`), "utf8");
    const line = (text: string, head: string) => text.split("\n").find((l) => l.startsWith(`[strom] ${head}: `));
    // the first: since the run began; the second: since the first one's "■"
    const first = line(log(ids[0]!), "before the first session");
    const second = line(log(ids[1]!), "between sessions");
    assert.ok(first, log(ids[0]!));
    assert.ok(second, log(ids[1]!));
    // "[strom] between sessions: 1.23 s · open 0.40 s · queue 0.20 s · brief 0.30 s": the whole, then steps of 10 ms or more
    const parts = second!.replace(/^\[strom\] between sessions: /u, "").split(" · ");
    assert.match(parts[0]!, /^\d+(\.\d+)? s$/u, second);
    const known = new Set(["checks", "start", "agent setup", "open", "taken over", "others", "saved images", "history tasks", "house tasks", "places task", "commit", "held archives", "web limits", "queue", "frontier", "wait", "gate", "claim", "commit started", "revive", "brief"]);
    for (const p of parts.slice(1)) {
      const m = /^(.+) (\d+(?:\.\d+)?) s$/u.exec(p);
      assert.ok(m && known.has(m[1]!), `a step of its own: ${p}`);
    }
    // the steps' times never more than the whole
    const sum = parts.slice(1).reduce((a, p) => a + Number(/(\d+(?:\.\d+)?) s$/u.exec(p)![1]), 0);
    assert.ok(sum <= Number(parts[0]!.replace(" s", "")) + 0.01 * parts.length, second);
    // the session before says what the time after its agent ended went to
    assert.ok(line(log(ids[0]!), "after the session"), log(ids[0]!));
    assert.doesNotMatch(run.out + run.err, /between sessions|after the session|before the first session/u, "the log only");
  } finally {
    w.cleanup();
  }
});
