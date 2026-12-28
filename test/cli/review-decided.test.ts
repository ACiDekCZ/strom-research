// All the agent decided of the tasks to look at again, a page at a time (GET /review/decided, feature
// task.review.decided): the real number, the pages to the oldest, the search (wording, number, person, reason), narrowed by
// what the agent did; GET /review and /status.review.decided as an app before it reads them: the latest 100.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, notBusy } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";
import { decidedAsk } from "../../src/core/decidedlist.ts";

const bridgeOpts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const N = 330;
const DIDS = ["kept", "reworded", "dropped", "merged", "restored"] as const;

const once = (url: string, method: string, body?: unknown): Promise<{ status: number; body: any }> =>
  new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(body !== undefined ? { "Content-Type": "text/plain; charset=utf-8" } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: text ? JSON.parse(text) : undefined }));
    });
    req.on("error", reject);
    if (body !== undefined) req.write(JSON.stringify(body));
    req.end();
  });
const ask = (url: string, method = "GET", body?: unknown) => notBusy(() => once(url, method, body));

const tid = (n: number) => `T${String(n).padStart(4, "0")}`;

/**
 * T0001 open and not decided; T0002…T0331 decided by the agent, the higher the later: kept, reworded, dropped, merged (into
 * T0001), restored in turn, about P1 (even) and P2 (odd) — as many as a research gets in a few weeks, written at once.
 */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["person", "add", "Žofie /Lhotská/".normalize("NFD"), "--sex", "F"]); // P2
    await w.ok(["person", "add", "Жофия /Лгота/", "--sex", "F"]); // P3
    await w.ok(["task", "add", "Matrika Lhota", "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "kniha nalezena", "--about", "P1"]);
    const tree = Tree.open(w.cwd, w.env);
    const model = tree.get<Task>("T0001")!;
    const made: Task[] = [];
    tree.withTreeLock(() => {
      for (let i = 0; i < N; i++) {
        const did = DIDS[i % 5]!;
        const at = new Date(Date.UTC(2026, 10, 1, 8, i)).toISOString();
        const was: Task = { ...model, id: tree.allocate("T"), what: i === 1 ? "Křest Žofie ve Lhotce" : `Zápis ${i + 1000}`, subject: [i === 7 ? "P0003" : i % 2 ? "P0002" : "P0001"], created: at, updated: at };
        const gone = did === "dropped" || did === "merged";
        const why = i === 2 ? "kniha shořela při požáru fary" : "stále platí";
        made.push({
          ...was,
          ...(did === "reworded" ? { what: i === 1 ? "Oddavky rodičů" : `Nový zápis ${i + 1000}` } : {}),
          ...(gone ? { state: "dropped" as const, result: why } : {}),
          reviewDone: { undo: `rv-test-${i}`, at, did, before: structuredClone(was) as unknown as Record<string, unknown>, by: "agent", why, run: "rr-test", ...(did === "merged" ? { into: "T0001" } : {}) },
        });
      }
      tree.putMany(made, [], { op: "task.review", targets: made.map((t) => t.id), summary: `${made.length} tasks looked at again` });
    });
    tree.commit("decisions");
  });
  return w;
}

test("bridge: all the agent decided — the real number, pages of 20 to the oldest, what an app before reads unchanged, an old decision undone", bridgeOpts, async () => {
  const w = await world();
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = async () => (await ask(`${url}/status?app=3.42.0`)).body;
    const s = await status();
    assert.ok(s.features.includes("task.review.decided"), s.features.join(","));
    assert.deepEqual([s.review.decided.count, s.review.decided.undoable, s.review.decided.total], [100, 100, N]);
    // an app before it: the latest 100 as before
    const old = (await ask(`${url}/review`)).body.decided;
    assert.deepEqual([old.count, old.items.length, old.truncated, old.rev, old.items[0].task, old.items[99].task], [100, 100, true, s.review.decided.rev, tid(N + 1), tid(N - 98)]);

    const seen: any[] = [];
    let from: number | undefined = 0;
    while (from !== undefined) {
      const p: any = (await ask(`${url}/review/decided?from=${from}`)).body;
      assert.deepEqual([p.rev, p.all, p.total, p.from], [s.review.decided.listRev, N, N, from]);
      assert.equal(p.items.length, Math.min(20, N - from));
      seen.push(...p.items);
      if (p.next !== undefined) assert.equal(p.next, seen.length);
      from = p.next;
    }
    assert.deepEqual(seen.map((x) => x.task), Array.from({ length: N }, (_, i) => tid(N + 1 - i)), "the latest first, each once, to the oldest");
    assert.deepEqual(seen.slice(0, 100), old.items, "the items as GET /review gives them");
    assert.ok(seen.every((x) => x.undo && x.why && x.at));
    const past = (await ask(`${url}/review/decided?from=5000`)).body;
    assert.deepEqual([past.items, past.total, past.next], [[], N, undefined]);

    // the oldest of all taken back: the list is another one, though the latest 100 are the same
    const undone = await ask(`${url}/review/undo`, "POST", { undo: seen.at(-1).undo });
    assert.equal(undone.status, 200, JSON.stringify(undone.body));
    const after = (await status()).review.decided;
    assert.deepEqual([after.total, after.rev], [N - 1, s.review.decided.rev]);
    assert.notEqual(after.listRev, s.review.decided.listRev);
    const last = (await ask(`${url}/review/decided?from=320`)).body;
    assert.deepEqual([last.rev, last.total, last.items.at(-1).task, last.next], [after.listRev, N - 1, tid(3), undefined]);
    // an old one changed since: listed, no undo
    await w.ok(["task", "edit", tid(7), "--where", "farnost Lhota, svazek 2"]);
    const changed = (await ask(`${url}/review/decided?q=${tid(7)}`)).body.items[0];
    assert.deepEqual([changed.task, changed.undo], [tid(7), undefined]);

    // the terminal says the real number too
    const text = (await w.ok(["task", "list", "--review"])).out;
    assert.ok(text.includes(`(${N - 1})`) && text.includes(`… ${N - 21} more (--json: the latest 100)`), text.slice(-300));
    const human = (await w.ok(["task", "list", "--review"], { tty: true })).out;
    assert.ok(human.includes(`(${N - 1})`) && human.includes(String(N - 21)), human.slice(-300));
    const said = (await w.ok(["task", "list", "--review", "--json"])).json.decided;
    assert.deepEqual([said.total, said.count, said.items.length, said.truncated], [N - 1, 100, 100, true]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("bridge: what the agent decided searched (wording, reason, number, person; any accent, any script) and narrowed by what it did; nothing searched for in the log; an archive has none", bridgeOpts, async () => {
  const w = await world();
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const get = async (q: Record<string, string>) => {
      const r = await ask(`${url}/review/decided?${new URLSearchParams(q)}`);
      assert.equal(r.status, 200, JSON.stringify(r.body));
      return r.body;
    };
    const tasks = async (q: Record<string, string>) => (await get(q)).items.map((x: any) => x.task);
    // beyond the latest 100, by each of its texts
    assert.deepEqual(await tasks({ q: "oddavky rodicu" }), [tid(3)], "the wording now");
    assert.deepEqual(await tasks({ q: "Křest Lhotce".normalize("NFD") }), [tid(3)], "the wording before, every word, decomposed");
    assert.deepEqual(await tasks({ q: "POŽÁRU" }), [tid(4)], "the reason");
    assert.deepEqual(await tasks({ q: "лгота" }), [tid(9)], "a person's name in another script");
    const zofie = await get({ q: "zofie lhotska", count: "100" });
    assert.equal(zofie.total, N / 2 - 1, "all of hers, not the latest 100");
    assert.equal(zofie.q, "zofie lhotska");
    const p3 = await get({ q: "p3" });
    assert.deepEqual([p3.items.map((x: any) => x.task), p3.match], [[tid(9)], { [tid(9)]: "person" }]);
    // a number: the task first, those merged into it, then the texts holding it
    const own = await get({ q: "12" });
    assert.deepEqual([own.items[0].task, own.match], [tid(12), { [tid(12)]: "id" }]);
    assert.ok(own.total > 1 && own.items.slice(1).every((x: any) => /12/u.test(x.text + (x.was ?? ""))));
    const into = await get({ q: "T0001" });
    assert.ok(into.items.every((x: any) => x.into === "T0001" && into.match[x.task] === "into"));
    assert.deepEqual([(await get({ q: "není nikde" })).total, (await get({ q: "není nikde" })).counts], [0, { did: {} }]);

    // narrowed; the counts of the others stay
    const each = { kept: 66, reworded: 66, dropped: 66, merged: 66, restored: 66 };
    const merged = await get({ did: "merged", from: "60" });
    assert.deepEqual([merged.total, merged.all, merged.items.length, merged.next, merged.counts.did], [66, N, 6, undefined, each]);
    assert.ok(merged.items.every((x: any) => x.did === "merged"));
    assert.equal((await get({ did: "kept,dropped" })).total, 132);
    const both = await get({ did: "reworded", q: "lhotská" });
    assert.deepEqual([both.total, both.counts.did.reworded], [33, 33]);
    assert.ok(both.counts.did.kept > 0);

    for (const bad of ["did=noted", "did=", "count=0", "count=101", "from=-1", "q=%20", "x=1", `q=${"a".repeat(101)}`]) {
      const r = await ask(`${url}/review/decided?${bad}`);
      assert.deepEqual([r.status, r.body.code], [400, "review.query"], bad);
    }
    assert.equal((await ask(`${url}/review/other`)).status, 404);
    const log = path.join(w.cwd, ".strom", "live.log");
    assert.ok(!fs.existsSync(log) || !/oddavky|lhotsk|zofie/iu.test(fs.readFileSync(log, "utf8")));

    await w.ok(["mode", "archive"], { tty: true });
    const none = await get({});
    assert.deepEqual([none.all, none.total, none.items], [0, 0, []]);
    assert.ok(!(await ask(`${url}/status?app=3.42.0`)).body.features.includes("task.review.decided"));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("the query of GET /review/decided: its defaults, each did once", () => {
  assert.deepEqual(decidedAsk(new URLSearchParams("")), { from: 0, count: 20 });
  assert.deepEqual(decidedAsk(new URLSearchParams("from=20&count=5&did=kept,merged,kept&q=%20Lhota%20&app=3.43.0")), { from: 20, count: 5, dids: ["kept", "merged"], q: "Lhota" });
});
