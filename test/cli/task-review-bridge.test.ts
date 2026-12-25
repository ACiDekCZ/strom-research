// The tasks to look at again in the bridge (spec 194 V2–V4, O2, O3): /status review and its features, the older app's
// one item of What waits, GET /review, POST /review (keep with the rev the app saw, refused when stale), its undo, the
// agent's run asked (dry: the estimate; queued once; stopped) — the decisions the person's alone.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { glanceOf } from "../../src/core/glance.ts";
import type { Task } from "../../src/core/model.ts";

const bridgeOpts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";

const ask = (url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> =>
  new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(body !== undefined ? { "Content-Type": "text/plain; charset=utf-8" } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let parsed: any = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    if (body !== undefined) req.write(JSON.stringify(body));
    req.end();
  });

/** Josef Lhoták (P1), whose parents H1 asks; Václav Lhoták + Marie Lhotová (P2, P3, F1); a task about P2 and one about P1 and P3. */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]);
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]);
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3"]);
    await w.ok(["hypothesis", "add", "Čí syn je Josef?", "--about", "P1", "--variant", "A: syn Václava a Marie", "--variant", "B: z jiné rodiny"]);
    await w.ok(["hypothesis", "link", "H1", "A", "--child", "P1", "--of", "F1"]);
    for (const t of ((await w.ok(["task", "list", "--json"])).json.tasks as { id: string }[]) ?? []) await w.ok(["task", "drop", t.id, "--reason", "test"]);
    await w.ok(["task", "add", "Sňatek Václava", "--level", "locate", "--where", "farnost Lhota", "--why", "rodiče Josefa", "--done-when", "zápis", "--about", "P2"]);
    await w.ok(["task", "add", "Křest Josefa u Marie", "--level", "locate", "--where", "farnost Lhota", "--why", "matka", "--done-when", "zápis", "--about", "P1", "--about", "P3"]);
    await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "zápis jmenuje jiné rodiče"]);
  });
  return w;
}

const marked = (w: World) => Tree.open(w.cwd, w.env).list<Task>("task").filter((t) => t.review && t.state !== "done" && t.state !== "dropped").map((t) => t.id).sort();

test("bridge: /status review and its features, the older app's item, GET /review, POST /review keep (stale rev refused) and its undo, the run asked, dry, once, stopped; the glance's review", bridgeOpts, async () => {
  const w = await world();
  try {
    await w.ok(["config", "set", "hypotheses.decide", "person", "--for-tree"]); // the person decides: they wait for the person
    const two = marked(w);
    assert.equal(two.length, 2, `both tasks of H1's people marked: ${two.join(",")}`);
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = (await ask(`${info.url}/status?app=3.38.0`)).body;
    assert.ok(status.features.includes("task.review") && status.features.includes("task.review.run"), status.features.join(","));
    assert.deepEqual([status.review.count, status.review.proposed, status.review.run], [2, 0, undefined]);
    assert.match(status.review.rev, /^[0-9a-f]{16}$/u);
    // an app that does not show them yet: one item of What waits with the terminal's command (Q7)
    const item = status.waiting.find((x: any) => x.id === "W-review");
    assert.ok(item, "the older app's item");
    assert.deepEqual([item.kind, item.count], ["other", 2]);
    assert.match(item.what, /strom task list --review/u);
    // the app that shows them itself (APP_READS_REVIEW): no such item, the same review
    const shows = (await ask(`${info.url}/status?app=3.39.0`)).body;
    assert.equal(shows.waiting.find((x: any) => x.id === "W-review"), undefined, "the app 3.39.0 shows them itself");
    assert.equal(shows.review.count, 2);
    // the list, as /status counts it
    const list = await ask(`${info.url}/review`);
    assert.equal(list.status, 200);
    assert.deepEqual(list.body.items.map((x: any) => x.task).sort(), two);
    assert.equal(list.body.rev, status.review.rev);
    assert.deepEqual(list.body.items[0].review.changes.map((c: any) => [c.kind, c.ref, c.outcome]), [["hypothesis", "H0001", "B"]]);
    assert.deepEqual([list.body.decided.count, list.body.decided.items], [0, []]);
    // the glance of the phone: the count and the items (O3)
    const g = glanceOf(Tree.open(w.cwd, w.env), { status, researches: [], waiting: [] });
    assert.deepEqual([g.review?.count, g.reviewItems?.map((x) => x.task).sort()], [2, two]);

    const url = `${info.url}/review`;
    for (const bad of [{}, { do: "keep" }, { do: "nope", tasks: [two[0]] }, { do: "keep", tasks: ["P1"] }, { do: "keep", tasks: [two[0]], expect: "x" }, { do: "keep", tasks: [two[0]], more: 1 }])
      assert.equal((await ask(url, "POST", bad)).status, 400, JSON.stringify(bad));
    const stale = await ask(url, "POST", { do: "keep", tasks: [two[0]], expect: "0000000000000000" });
    assert.deepEqual([stale.status, stale.body.code, stale.body.rev], [409, "review.changed", status.review.rev]);
    const kept = await ask(url, "POST", { do: "keep", tasks: [two[0]], expect: status.review.rev });
    assert.equal(kept.status, 200, JSON.stringify(kept.body));
    assert.match(kept.body.undo, /^rv-/u);
    assert.ok(kept.body.head && kept.body.parent && kept.body.head !== kept.body.parent);
    assert.deepEqual(marked(w), [two[1]]);
    assert.equal((await ask(`${info.url}/review/undo`, "POST", { undo: "rv-none-such" })).status, 404);
    const undone = await ask(`${info.url}/review/undo`, "POST", { undo: kept.body.undo });
    assert.equal(undone.status, 200, JSON.stringify(undone.body));
    assert.deepEqual(marked(w), two, "undone: marked again");

    // the agent's run: the estimate, queued once (its task first), stopped; the run in /status (O2: current when at work)
    const dry = await ask(`${info.url}/review/run`, "POST", { dry: true });
    assert.equal(dry.status, 200, JSON.stringify(dry.body));
    assert.equal(dry.body.estimate.tasks, 2);
    assert.equal((await ask(`${info.url}/review/run`, "POST", { dry: "yes" })).status, 400);
    const run = await ask(`${info.url}/review/run`, "POST", {});
    assert.equal(run.status, 200, JSON.stringify(run.body));
    assert.match(run.body.run, /^rr-/u);
    assert.match(run.body.task, /^T\d+$/u);
    const again = await ask(`${info.url}/review/run`, "POST", {});
    assert.deepEqual([again.status, again.body.code, again.body.task], [409, "review.running", run.body.task]);
    const queued = (await ask(`${info.url}/status?app=3.50.0`)).body.review.run;
    assert.deepEqual([queued.id, queued.state, queued.total, queued.task], [run.body.run, "queued", 2, run.body.task]);
    assert.equal((await ask(`${info.url}/review/stop`, "POST", {})).body.ok, true);
    const none = await ask(`${info.url}/review/stop`, "POST", {});
    assert.deepEqual([none.status, none.body.code], [404, "review.none"]);
    assert.equal(Tree.open(w.cwd, w.env).get<Task>(run.body.task)?.state, "parked");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("bridge: what the agent decided — /status review (decides, person, decided), GET /review, taken back from the app; none of it waits", bridgeOpts, async () => {
  const w = await world();
  try {
    const [a, b] = marked(w) as [string, string];
    const run = (await w.ok(["task", "review", "--json"])).json;
    const s = (await w.ok(["session", "start", run.task, "--json"], { env: { AI_AGENT: "1" } })).json;
    const agent = { env: { AI_AGENT: "1", STROM_SESSION: s.session.id ?? s.session } };
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = async (app = "3.39.0") => (await ask(`${info.url}/status?app=${app}`)).body;
    const before = await status();
    assert.ok(before.features.includes("task.review.agent"), before.features.join(","));
    assert.deepEqual([before.review.decides, before.review.count, before.review.person, before.review.decided.count], ["agent", 2, 0, 0], "a run has them: nobody waits");
    // an older app: no item of What waits for what the agent decides
    assert.equal((await status("3.38.0")).waiting.find((x: any) => x.id === "W-review"), undefined);
    await w.ok(["task", "review", a, "--propose", "drop", "--why", "beze smyslu"], agent);
    await w.ok(["task", "review", b, "--propose", "drop", "--unsure", "--why", "nejisté"], agent);
    const after = await status();
    assert.deepEqual([after.review.count, after.review.person, after.review.decided.count, after.review.decided.undoable], [1, 1, 1, 1]);
    assert.notEqual(after.review.decided.rev, before.review.decided.rev);
    assert.ok((await status("3.38.0")).waiting.some((x: any) => x.id === "W-review"), "the uncertain one waits for the person");
    const list = (await ask(`${info.url}/review`)).body;
    assert.deepEqual(list.items.map((x: any) => [x.task, x.review.proposal.unsure]), [[b, true]]);
    const [d] = list.decided.items;
    assert.deepEqual([d.task, d.did, d.state, d.why, d.run], [a, "dropped", "dropped", "beze smyslu", run.run]);
    assert.equal(list.decided.rev, after.review.decided.rev);
    const undone = await ask(`${info.url}/review/undo`, "POST", { undo: d.undo });
    assert.equal(undone.status, 200, JSON.stringify(undone.body));
    const back = (await ask(`${info.url}/review`)).body;
    assert.equal(back.decided.count, 0);
    assert.deepEqual([back.items.find((x: any) => x.task === a).review.person, back.items.find((x: any) => x.task === a).review.proposal.do], [true, "drop"]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
