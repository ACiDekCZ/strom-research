// The tree check "now" beside a research at work (spec 184 K3a, feature health.now): strom run --task T of a check's
// task takes it up again while it comes back unfinished, up to its estimate's sessions and one more (none kept: 2) — not
// one done, stopped or held by another (left out, the run ends calmly); POST /health and its 409 health.running say
// now {can, why: "limit"} and working (the runs at work), /status.health too, never in an archive. A scripted agent only
// (the script runner). Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree, VERSION } from "../../src/core/tree.ts";
import { CHECK_SESSIONS_UNKNOWN, checkSessions, readReport, startRun } from "../../src/core/audit.ts";
import { enterRun } from "../../src/core/linerun.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridged = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
/** Another agent working in the tree directly (its own session, not this run's). */
const OTHER = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhota-jiny-agent" };

/**
 * The agent: AGENT_PLAN says per task what each of its sessions does, in turn (the last one repeats) — back (a note
 * written, given back to the queue: the time limit's way), done, steal (given back, then another agent takes the task).
 */
const AGENT = `
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const strom = (env, ...a) => spawnSync("strom", a, { encoding: "utf8", env, shell: process.platform === "win32" });
const task = /## Task (T\\d{4})/.exec(process.env.STROM_PROMPT ?? "")?.[1];
const plan = JSON.parse(process.env.AGENT_PLAN ?? "{}");
const seen = process.env.AGENT_SEEN;
const n = fs.existsSync(seen) ? fs.readFileSync(seen, "utf8").split("\\n").filter((l) => l === task).length : 0;
fs.appendFileSync(seen, task + "\\n");
const steps = plan[task] ?? ["done"];
const what = steps[Math.min(n, steps.length - 1)];
strom(process.env, "note", "add", "P1", "Lhoták z Lhoty " + task + " " + n);
if (what === "done") {
  strom(process.env, "task", "done", task, "--result", "zkontrolováno");
  strom(process.env, "session", "close", "--summary", "hotovo", "--next", "další");
} else {
  strom(process.env, "session", "close", "--continue", "--summary", "část", "--next", "dál", "--reason", "kontext je plný");
  if (what === "steal") {
    const other = { ...process.env, ...JSON.parse(process.env.AGENT_OTHER) };
    delete other.STROM_WORKER;
    const r = strom(other, "session", "start", task);
    fs.appendFileSync(seen + ".steal", String(r.status) + "\\n" + r.stdout + r.stderr + "\\n");
  }
}
`;

/** Jan Lhoták (P1) and Anna Lhotová (P2), the agent as AGENT_PLAN says, the clock fixed (here and in the processes). */
async function world(plan: Record<string, string[]>): Promise<{ w: World; stop: () => void }> {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
  await w.ok(["person", "add", "Anna /Lhotová/", "--sex", "F"]);
  const agent = path.join(w.home, "agent-plan.mjs");
  fs.writeFileSync(agent, AGENT);
  Object.assign(w.env, { STROM_RUNNER_SCRIPT: agent, AGENT_PLAN: JSON.stringify(plan), AGENT_SEEN: path.join(w.home, "agent-seen.txt"), AGENT_OTHER: JSON.stringify({ ...OTHER, CLAUDE_CODE_SESSION_ID: "lhota-druhy-agent" }) });
  return { w, stop: clock.stop };
}

const plan = (w: World, p: Record<string, string[]>) => void (w.env.AGENT_PLAN = JSON.stringify(p));
const sessionsOn = (r: any, task: string) => r.sessions.filter((s: { task: string }) => s.task === task).length;
const state = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Task>(id)!.state;

test("run --task T of a tree check: taken up again while it comes back unfinished, up to its estimate and one more; a done one no more", opts, async () => {
  const { w, stop } = await world({});
  try {
    // a short session: two checks take two sessions by the estimate
    await w.ok(["config", "set", "run.minutes", "5"]);
    const dry = (await w.ok(["health", "--ai", "G,A", "--scope", "person:P0001", "--dry", "--json"])).json;
    const est = dry.estimate.total.sessions as number;
    assert.equal(est, 2, JSON.stringify(dry.estimate));
    const asked = (await w.ok(["health", "--ai", "G,A", "--scope", "person:P0001", "--json"])).json;
    const t = asked.task as string;
    assert.deepEqual(readReport({ root: w.cwd }, asked.id)?.estimate, { sessions: est }, "the estimate kept with its report");
    plan(w, { [t]: ["back", "back", "back", "done"] });
    const r = (await w.ok(["run", "--agent", "script", "--task", t, "--json"])).json;
    assert.equal(sessionsOn(r, t), est + 1, JSON.stringify(r.sessions));
    assert.equal(r.sessions.length, est + 1, "nothing else taken");
    assert.equal(state(w, t), "open", "given back after its sessions: the queue's");
    // the next one done in its first session: no more
    const again = (await w.ok(["run", "--agent", "script", "--task", t, "--json"])).json;
    assert.equal(sessionsOn(again, t), 1, JSON.stringify(again.sessions));
    assert.equal(state(w, t), "done");
    // any other task named: one session, as ever
    await w.ok(["task", "add", "Zápis v Lhotě", "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    const other = Tree.open(w.cwd, w.env).list<Task>("task").find((x) => x.what === "Zápis v Lhotě")!.id;
    plan(w, { [other]: ["back"] });
    const one = (await w.ok(["run", "--agent", "script", "--task", other, "--json"])).json;
    assert.equal(sessionsOn(one, other), 1, JSON.stringify(one.sessions));
  } finally {
    stop();
    w.cleanup();
  }
});

test("run --task T of a tree check: one stopped not taken up again; a report without its estimate gives 2; held by another agent (before or meanwhile): left out, exit 0", opts, async () => {
  const { w, stop } = await world({});
  try {
    // stopped (strom health stop): its task put aside — named, it gets its session, and no more
    const stopped = (await w.ok(["health", "--ai", "G", "--scope", "person:P0001", "--json"])).json;
    await w.ok(["health", "stop", stopped.id]);
    plan(w, { [stopped.task]: ["back"] });
    const r = (await w.ok(["run", "--agent", "script", "--task", stopped.task, "--json"])).json;
    assert.equal(sessionsOn(r, stopped.task), 1, JSON.stringify(r.sessions));
    assert.equal(checkSessions(Tree.open(w.cwd, w.env), Tree.open(w.cwd, w.env).get<Task>(stopped.task)), undefined);
    // a report asked before strom kept the estimate: 2 sessions
    const words = { what: (id: string) => `kontrola ${id}`, why: "Lhota", doneWhen: "hotovo", where: "strom" };
    const old = startRun(Tree.open(w.cwd, w.env), { scope: { kind: "person", id: "P0002" }, ai: ["A"], words });
    assert.equal(old.report.estimate, undefined);
    assert.equal(checkSessions(Tree.open(w.cwd, w.env), old.task), CHECK_SESSIONS_UNKNOWN);
    assert.equal(CHECK_SESSIONS_UNKNOWN, 2);
    assert.equal(checkSessions(Tree.open(w.cwd, w.env), { origin: "audit:G-0000aaaa" }), undefined, "no check's task");

    // held by another agent when the run starts: left out, said so, the run ends calmly
    const held = (await w.ok(["health", "--ai", "B", "--scope", "tree", "--json"])).json;
    await w.ok(["session", "start", held.task], { env: OTHER });
    const left = await w.run(["run", "--agent", "script", "--task", held.task]);
    assert.equal(left.code, 0, left.out + left.err);
    assert.match(left.out, new RegExp(`${held.task} vynechán: pracuje na něm jiný agent`, "u"));
    assert.doesNotMatch(left.out, /■ N/u, "no session");

    // taken by another agent between its sessions (the main run was quicker): left out, exit 0
    const taken = (await w.ok(["health", "--ai", "G", "--scope", "person:P0001", "--json"])).json;
    plan(w, { [taken.task]: ["steal"] });
    const meanwhile = await w.run(["run", "--agent", "script", "--task", taken.task]);
    const stole = fs.readFileSync(path.join(w.home, "agent-seen.txt.steal"), "utf8");
    assert.match(stole, /^0\n/u, stole);
    assert.equal(meanwhile.code, 0, meanwhile.out + meanwhile.err);
    assert.equal((meanwhile.out.match(/■ N/gu) ?? []).length, 1, meanwhile.out);
    assert.match(meanwhile.out, new RegExp(`${taken.task} vynechán: pracuje na něm jiný agent`, "u"));
    assert.equal(state(w, taken.task), "doing", "the other agent's now");
  } finally {
    stop();
    w.cleanup();
  }
});

type Answer = { status: number; body: any };
function ask(url: string, body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const headers: Record<string, string> = { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) };
    const req = http.request(url, { agent: false, method: data ? "POST" : "GET", headers }, (res) => {
      let got = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (got += d));
      res.on("end", () => {
        let parsed: any = got;
        try {
          parsed = JSON.parse(got);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    req.end(data);
  });
}

test("bridge: health.now — /status.health.now and working, POST /health and its 409 health.running with now and working; the limit reached: can false, why limit", bridged, async () => {
  const { w, stop } = await world({});
  let leave: (() => void) | undefined;
  try {
    await w.ok(["config", "set", "run.parallel", "1"]);
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      let s = (await ask(`${info.url}/status`)).body;
      assert.ok(s.features.includes("health.now"));
      assert.ok((BRIDGE_FEATURES as readonly string[]).includes("health.now"));
      // nothing at work: now at once
      assert.deepEqual([s.health.now, s.health.working], [{ can: true }, 0]);
      const first = await ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "person", id: "P0001" } });
      assert.equal(first.status, 200, JSON.stringify(first.body));
      assert.deepEqual([first.body.now, first.body.working], [{ can: true }, 0]);
      assert.match(first.body.task, /^T\d{4,}$/u);
      const dry = await ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "tree" }, dry: true });
      assert.deepEqual([dry.body.now, dry.body.working], [undefined, undefined], "dry: nothing asked");
      // a run at work, run.parallel 1: no room for another now
      leave = enterRun(w.cwd, { worker: `run-${process.pid}-lhota`, label: "Lhota", version: VERSION, agent: "script", max: 3 });
      s = (await ask(`${info.url}/status`)).body;
      assert.deepEqual([s.health.now, s.health.working], [{ can: false, why: "limit" }, 1]);
      assert.deepEqual(s.limits, { maxRuns: 1, running: 1, cap: 10 });
      const twice = await ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "person", id: "P0001" } });
      assert.deepEqual([twice.status, twice.body.code, twice.body.id, twice.body.task], [409, "health.running", first.body.id, first.body.task]);
      assert.deepEqual([twice.body.now, twice.body.working], [{ can: false, why: "limit" }, 1]);
      const second = await ask(`${info.url}/health`, { ai: ["A"], scope: { kind: "person", id: "P0002" } });
      assert.equal(second.status, 200, JSON.stringify(second.body));
      assert.deepEqual([second.body.now, second.body.working], [{ can: false, why: "limit" }, 1]);
      leave();
      leave = undefined;
      s = (await ask(`${info.url}/status`)).body;
      assert.deepEqual([s.health.now, s.health.working], [{ can: true }, 0]);
    } finally {
      leave?.();
      await w.run(["live", "stop"]);
    }
  } finally {
    stop();
    w.cleanup();
  }
});

/** A POST the app gives up on (its own time limit): the request ends after `ms`, unanswered. */
function giveUp(url: string, body: unknown, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const data = Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method: "POST", headers: { Origin: APP, "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } }, (res) => res.resume());
    req.on("error", () => resolve());
    req.on("close", () => resolve());
    req.end(data);
    setTimeout(() => req.destroy(), ms);
  });
}

test("bridge (1216): the estimate of the tree check (dry) never holds the research — one given up on or still running, the check asked meanwhile is written; two asked at once: one busy, the busy line says what holds it", bridged, async () => {
  const { w, stop } = await world({});
  try {
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      // the app's estimate given up on (5 s in the app; here a moment, its strom still starting): the check asked next written
      await giveUp(`${info.url}/health`, { ai: ["G"], scope: { kind: "tree" }, dry: true }, 150);
      const first = await ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "person", id: "P0001" } });
      assert.equal(first.status, 200, JSON.stringify(first.body));
      // an estimate still running beside the check asked: both answered
      const [dry, second] = await Promise.all([
        ask(`${info.url}/health`, { ai: ["A"], scope: { kind: "tree" }, dry: true }),
        ask(`${info.url}/health`, { ai: ["A"], scope: { kind: "person", id: "P0002" } }),
      ]);
      assert.equal(dry.status, 200, JSON.stringify(dry.body));
      assert.ok(dry.body.estimate, JSON.stringify(dry.body));
      assert.equal(second.status, 200, JSON.stringify(second.body));
      // two writes at once: the second busy, saying what holds the research
      const both = await Promise.all([
        ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "tree" } }),
        ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "tree" } }),
      ]);
      const busy = both.find((a) => a.status === 503);
      assert.ok(busy, JSON.stringify(both.map((a) => [a.status, a.body.code])));
      assert.equal(busy.body.code, "research.busy");
      assert.match(busy.body.text ?? busy.body.error, /\(a tree check asked for \d+ s\)/u);
      assert.equal(both.filter((a) => a.status === 200).length, 1);
      // let go once written: asked again, no longer busy (the same check: at work already)
      const again = await ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "tree" } });
      assert.deepEqual([again.status, again.body.code], [409, "health.running"], JSON.stringify(again.body));
      assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8"), /POST \/…\/health → 503 · code research\.busy · the research is busy \(a tree check asked for \d+ s\)/u);
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    stop();
    w.cleanup();
  }
});

test("bridge (1217): the tree check asked is answered without counting the built-in part (the budget: fewer records read than the research holds), kept in its report afterwards; a POST the app gave up on is in live.log twice — when it left, and when the work ended", bridged, async () => {
  const { w, stop } = await world({});
  try {
    // a research of more records than the answer's budget: 300 sources of Lhota
    const tree = Tree.open(w.cwd, w.env);
    tree.withTreeLock(() => {
      for (let i = 0; i < 300; i++) {
        const id = tree.allocate("S");
        const at = "2026-12-01T10:00:00.000Z";
        tree.put({ id, type: "source", title: `Křest Lhota ${i}`, kind: "baptism", created: at, updated: at, form: "original", information: "primary", notes: [] } as never, { op: "source.add", targets: [id], summary: `+${id}` });
      }
    });
    tree.commit("sources of Lhota");
    const reads = path.join(w.home, "reads.log");
    Object.assign(w.env, { NODE_OPTIONS: `${w.env.NODE_OPTIONS ?? ""} --import=${pathToFileURL(path.join(import.meta.dirname, "..", "read-counter.ts")).href}`, STROM_READS_LOG: reads });
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      const asked = await ask(`${info.url}/health`, { ai: ["G"], scope: { kind: "tree" } });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      const id = asked.body.id as string;
      // kept afterwards, by a strom of its own
      const kept = await until(() => readReport({ root: w.cwd }, id)?.builtin);
      assert.ok((kept as { check?: unknown }).check, JSON.stringify(kept));
      // (its strom ended: what it read written)
      await until(() => /its built-in part kept \(\d+ ms\)/u.test(fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8")));
      const lines = fs.readFileSync(reads, "utf8").trim().split("\n").map((l) => l.split("\t") as [string, string]);
      const of = (what: RegExp) => lines.filter(([, a]) => what.test(a)).map(([n]) => Number(n));
      const answer = of(/^health --ai G --scope tree --later --json$/u);
      assert.equal(answer.length, 1, JSON.stringify(lines));
      assert.ok(answer[0]! < 300, `the answer read ${answer[0]} records`);
      assert.ok(of(new RegExp(`^health keep ${id} --json$`, "u"))[0]! >= 300, JSON.stringify(lines));
      // given up on (the app's 30 s; here a moment): said when it left, and again when it was written
      await giveUp(`${info.url}/health`, { ai: ["A"], scope: { kind: "person", id: "P0002" } }, 150);
      const log = await until(() => {
        const t = fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8");
        return /POST \/…\/health → 200 \(\d+ ms; the app had stopped waiting after \d+ ms\)/u.test(t) ? t : undefined;
      });
      assert.match(log, /POST \/…\/health → no answer yet: the app stopped waiting \(\d+ ms\)/u);
      // (its built-in part kept too, before the bridge ends)
      await until(() => (fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8").match(/its built-in part kept \(/gu) ?? []).length === 2);
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    stop();
    w.cleanup();
  }
});

/** What `look` gives once it gives something (a strom of its own at work meanwhile). */
async function until<T>(look: () => T | undefined, ms = 60_000): Promise<T> {
  // (performance.now: the clock of the test is fixed)
  const end = performance.now() + ms;
  for (;;) {
    const got = look();
    if (got) return got;
    if (performance.now() > end) throw new Error("not in time");
    await new Promise((r) => setTimeout(r, 100));
  }
}
