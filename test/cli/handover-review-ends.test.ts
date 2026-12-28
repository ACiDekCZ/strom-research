// The agent that looks at a result is paid work: it never goes on with nobody who follows it (spec 201 U18). Its strom
// does, whatever becomes of the bridge; and it ends with its strom, however that one ends — asked to, its terminal
// closed, killed. By real processes, the agent a stand-in that waits for ever. Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit, until } from "../helpers.ts";
import { processAlive } from "../../src/core/lock.ts";
import { reviewOf } from "../../src/core/resultreview.ts";
import { claudeRunner } from "../../src/runners/claude.ts";
import { codexRunner } from "../../src/runners/codex.ts";
import { ok, seen } from "./handover-review.helpers.ts";
import { judged, type Judged } from "./result-review.helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const cli = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
const bridgePid = (root: string): number => (JSON.parse(fs.readFileSync(path.join(root, ".strom", "live.json"), "utf8")) as { pid: number }).pid;

/** The agent at work on the result: its process, once its first proposal is kept. */
async function atWork(x: Judged, sha: string): Promise<number> {
  await until("the first proposal", () => reviewOf(x.tree(), sha)?.done === 1, { ms: 60_000, state: () => reviewOf(x.tree(), sha) });
  const all = x.running();
  assert.equal(all.length, 1, "one agent");
  return all[0]!;
}
const ends = (x: Judged, why: string) => until(`the agent ends: ${why}`, () => !x.running().length, { ms: 15_000, state: () => x.running() });

test("the bridge stopped, ended or killed: the look goes on with its own strom, and stops when the person says so", opts, async (t) => {
  const { x, a, at, sha, start } = await seen(t);
  x.judge("hangs");
  await ok(start(), 202);
  const agent = await atWork(x, sha);
  const strom = x.reviewPid(sha);
  let b = a;
  for (const how of ["live stop", "SIGTERM", "SIGKILL"] as const) {
    const pid = bridgePid(a.root);
    if (how === "live stop") await a.w.ok(["live", "stop"]);
    else process.kill(pid, how);
    await until(`the bridge ends: ${how}`, () => !processAlive(pid));
    assert.deepEqual([x.running(), x.reviewPid(sha), processAlive(strom), reviewOf(x.tree(), sha)?.state], [[agent], strom, true, "running"], how);
    b = await a.at(a.root);
    // asked for again it is the one at work
    assert.equal((await ok(b.post(`${at}/review`, { base: reviewOf(x.tree(), sha)!.base }), 202)).state, "running");
    assert.deepEqual(x.running(), [agent], `${how}: no other agent`);
  }
  assert.equal((await ok(b.post(`${at}/review/stop`, {}))).state, "stopped");
  await ends(x, "stopped in the app");
});

for (const [signal, state, name] of [["SIGTERM", "stopped", "claude"], ["SIGKILL", "failed", "codex"]] as const)
  test(`the strom of a look started in the app ended by ${signal} (${name}): its agent ends too, the next look has one of its own`, opts, async (t) => {
    const { x, at, a, sha, plan, start } = await seen(t, { agents: [name] });
    // (one that does not end when it is asked to)
    x.judge("deaf");
    await ok(start(), 202);
    await atWork(x, sha);
    const strom = x.reviewPid(sha);
    process.kill(strom, signal);
    await ends(x, signal);
    await until("its strom ends", () => !processAlive(strom));
    const r = await ok(a.get(`${at}/review`));
    assert.deepEqual([r.state, r.proposals.length], [state, 1], "what it proposed by then stays");
    x.judge("hangs");
    await ok(a.post(`${at}/review`, { base: plan.base }), 202);
    await until("the next one", () => x.running().length === 1, { ms: 60_000 });
    await ok(a.post(`${at}/review/stop`, {}));
    await ends(x, "stopped");
  });

test("its time over, or stopped before it even started: the agent ends", opts, async (t) => {
  const x = await judged(t, ["claude", "codex"]);
  x.judge("deaf");
  const token = "0123456789abcdef01234567";
  const prompt = `${token} DATA\n${JSON.stringify({ item: 1, kind: "change" })}\n${token} END\nYOUR REPORT: ${path.join(x.w.dir, "report.md")}`;
  for (const [name, runner] of [["claude", claudeRunner], ["codex", codexRunner]] as const) {
    const run = (more: { timeoutMs?: number; signal?: AbortSignal }) => runner.run({ cwd: x.w.dir, prompt, kickoff: "k", logFile: path.join(x.w.dir, `${name}.log`), env: x.w.env, reader: true, ...more });
    assert.equal((await run({ timeoutMs: 1500 })).outcome, "timeout", name);
    assert.deepEqual(x.running(), [], name);
    assert.equal((await run({ signal: AbortSignal.abort() })).outcome, "stopped", name);
    assert.deepEqual(x.running(), [], name);
  }
});

/** strom task accept at a terminal of its own, its agent at work. */
async function terminal(t: TestContext, auto: boolean): Promise<{ x: Judged; sha: string; begin(): Promise<ChildProcess> }> {
  const x = await judged(t);
  const sha = crypto.createHash("sha256").update(fs.readFileSync(x.file)).digest("hex");
  if (auto) await x.w.ok(["config", "set", "handover.decide.other", "agent"], { tty: true, answers: ["a"] });
  x.judge("hangs");
  return {
    x, sha,
    begin: async () => {
      const c = spawn(process.execPath, [cli, "task", "accept", x.file, ...(auto ? [] : ["--review"])], { cwd: x.w.cwd, env: x.w.env, stdio: "ignore", detached: true });
      t.after(() => c.kill("SIGKILL"));
      await atWork(x, sha);
      assert.equal(x.reviewPid(sha), c.pid);
      return c;
    },
  };
}

for (const auto of [false, true])
  test(`at a terminal${auto ? ", the agent decides" : ""}: Ctrl-C, asked to end, the terminal closed, killed — the agent ends`, opts, async (t) => {
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGKILL"] as const) {
      const { x, sha, begin } = await terminal(t, auto);
      const c = await begin();
      // as a terminal does it: every process of its group
      process.kill(-c.pid!, signal);
      await ends(x, signal);
      await until("its strom ends", () => c.exitCode !== null || c.signalCode !== null);
      const r = reviewOf(x.tree(), sha)!;
      assert.deepEqual([r.state, Object.keys(r.proposals).length, r.written], [signal === "SIGKILL" ? "failed" : "stopped", 1, undefined], signal);
    }
  });
