// Findings of the tree check accepted "next" (1217, spec 184): strom audit accept --next and POST /audit … queue "next"
// put the tasks made next in the queue — the person's choice, as strom task order next — in the order the findings are
// given; without it each takes its place in the queue as before; a finding accepted before keeps its task where it is.
// queue "next" only with accept; the bridge says it (feature audit.acceptNext, only where an agent works).

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { runOrder } from "../../src/core/queue.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridged = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AGENT = { env: { CLAUDECODE: "1" } };
const open = (w: World) => Tree.open(w.cwd, w.env);
const order = (w: World) => runOrder(open(w)).map((r) => r.task.id);
const taskOf = (w: World, finding: string) => open(w).list<Task>("task").find((t) => t.origin === `audit:${finding}`);

/** A research of its person, a task of its own ahead of the findings' (priority 5), four findings of a tree check. */
async function research(w: World): Promise<{ findings: string[]; own: string }> {
  await w.withTree("Lhotákovi");
  const a = (await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--json"])).json.person.id;
  await w.ok(["research", "new", "Lhoták", "--person", a]);
  const own = (await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "locate", "--where", "Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", a, "--priority", "5", "--json"])).json.task.id;
  const run = (await w.ok(["health", "--ai", "A", "--scope", `person:${a}`, "--json"])).json;
  await w.ok(["session", "start", run.task], AGENT);
  const findings: string[] = [];
  for (const code of ["story-no-facts", "story-wrong-year", "story-no-source", "story-place-uneven"])
    findings.push((await w.ok(["audit", "add", "--type", "A", "--code", code, "--record", a, "--what", "Příběh nemá fakta.", "--fix", "Připojit fakta.", "--proof", `${a}:"narozen v Lhotě"`, "--json"], AGENT)).json.id);
  await w.ok(["audit", "checked", "A"], AGENT);
  await w.ok(["session", "close", "--done", "hotovo", "--next", "nic"], AGENT);
  return { findings, own };
}

test("audit accept --next: the tasks next in the queue in the order given, before the queue's own first; without it in its place; one accepted before stays; only with accept", opts, async () => {
  const w = new World();
  try {
    const { findings: [f1, f2, f3, f4], own } = await research(w);
    // as before: its place in the queue (the task of priority 5 ahead), no turn of the person's
    await w.ok(["audit", "accept", f1!]);
    const plain = taskOf(w, f1!)!;
    assert.equal(plain.queueAt, undefined);
    assert.equal(order(w)[0], own, "the queue's own order");
    // next: in the order given (f3 before f2), both before everything else
    const next = await w.ok(["audit", "accept", f3!, f2!, f1!, "--next", "--json"]);
    assert.deepEqual(next.json.changed, [f3, f2], "the one accepted before unchanged");
    const t3 = taskOf(w, f3!)!;
    const t2 = taskOf(w, f2!)!;
    assert.equal(t3.queueAt?.do, "next");
    assert.equal(t2.queueAt?.do, "next");
    assert.ok(t3.queueAt!.at > t2.queueAt!.at, "the first given the latest chosen");
    assert.deepEqual(order(w).slice(0, 4), [t3.id, t2.id, own, plain.id]);
    assert.equal(taskOf(w, f1!)!.queueAt, undefined, "accepted before: where it was");
    assert.equal((await w.ok(["task", "next", "--json"])).json.task.id, t3.id);
    // a later accept --next goes before the earlier ones (the latest "next" first)
    await w.ok(["audit", "accept", f4!, "--next"]);
    assert.deepEqual(order(w).slice(0, 3), [taskOf(w, f4!)!.id, t3.id, t2.id]);
    // only with accept
    const refused = await w.run(["audit", "dismiss", f4!, "--next"]);
    assert.notEqual(refused.code, 0);
    assert.equal(taskOf(w, f4!)!.state, "open", "nothing changed");
  } finally {
    w.cleanup();
  }
});

test("POST /audit and /audit/<id> with queue \"next\": the tasks next in the order of ids; without it as before; queue only \"next\" with accept; feature audit.acceptNext, none in an archive", bridged, async () => {
  const w = new World();
  const { findings: [f1, f2, f3, f4], own } = await research(w);
  let info = (await w.ok(["live", "start", "--json"])).json;
  try {
    assert.ok((await ask(`${info.url}/status`)).body.features.includes("audit.acceptNext"));
    for (const [url, body] of [
      [`/audit/${f1}`, { do: "accept", queue: "last" }],
      [`/audit/${f1}`, { do: "accept", queue: true }],
      [`/audit/${f1}`, { do: "dismiss", queue: "next" }],
      ["/audit", { ids: [f1], do: "undo", queue: "next" }],
    ] as const) {
      const r = await ask(`${info.url}${url}`, { body });
      assert.deepEqual([r.status, r.body.code], [400, "audit.body"], JSON.stringify(body));
    }
    assert.equal(taskOf(w, f1!), undefined, "nothing accepted by a refused body");
    const plain = await ask(`${info.url}/audit/${f1}`, { body: { do: "accept" } });
    assert.equal(plain.status, 200, JSON.stringify(plain.body));
    assert.equal(taskOf(w, f1!)!.queueAt, undefined, "without queue: as before");
    const many = await ask(`${info.url}/audit`, { body: { ids: [f4, f2], do: "accept", queue: "next" } });
    assert.equal(many.status, 200, JSON.stringify(many.body));
    assert.deepEqual(many.body.findings.map((f: { id: string; state: string }) => [f.id, f.state]), [[f4, "accepted"], [f2, "accepted"]]);
    const one = await ask(`${info.url}/audit/${f3}`, { body: { do: "accept", queue: "next" } });
    assert.equal(one.status, 200, JSON.stringify(one.body));
    assert.deepEqual(order(w).slice(0, 5), [taskOf(w, f3!)!.id, taskOf(w, f4!)!.id, taskOf(w, f2!)!.id, own, taskOf(w, f1!)!.id]);
    // an archive: no deciding, no feature
    await w.ok(["live", "stop"]);
    await w.ok(["mode", "archive"], { tty: true });
    info = (await w.ok(["live", "start", "--json"])).json;
    assert.ok(!(await ask(`${info.url}/status`)).body.features.includes("audit.acceptNext"));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

function ask(url: string, opt: { body?: unknown } = {}): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { Origin: APP };
    const text = opt.body === undefined ? undefined : JSON.stringify(opt.body);
    if (text !== undefined) headers["Content-Type"] = "text/plain; charset=utf-8";
    const req = http.request(url, { agent: false, method: text !== undefined ? "POST" : "GET", headers }, (res) => {
      let got = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (got += d));
      res.on("end", () => {
        let body: any = got;
        try {
          body = JSON.parse(got);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body });
      });
    });
    req.on("error", reject);
    req.end(text);
  });
}
