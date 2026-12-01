// A task put aside, given up and brought back from the Strom app (spec 157 K1.4, feature queue.state): POST
// /queue/<T…> {do: park|drop|wake} does what strom task park|drop|wake does in the terminal — the same states, the
// reason said in the research's language when the app gives none; a task at work, one waiting for the person's answer
// or for the decision about an archive is refused. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

const task = async (w: World, id: string) => (await w.ok(["task", "show", id, "--json"])).json.task as Task;

test("bridge: POST /queue/<T…> park, drop, wake as the terminal — the reason the app's or said in the research's language; refusals; feature queue.state", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
    for (const what of ["Křest Jana", "Oddavky rodičů", "Křest otce", "Úmrtí děda"])
      await w.ok(["task", "add", what, "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const s = (await request(`${url}/status?app=3.24.0`)).body;
    assert.ok(s.features.includes("queue.state"));

    // put aside: the app's reason kept (NFC), until a day
    const park = await request(`${url}/queue/T1`, "POST", { do: "park", until: "2031-05-01", reason: "čeká na digitalizaci".normalize("NFD") });
    assert.equal(park.status, 200, JSON.stringify(park.body));
    assert.equal(park.body.state, "parked");
    assert.equal(park.body.task.id, "T0001");
    assert.equal(park.body.task.state, "parked");
    assert.match(park.body.head, /^[0-9a-f]{40}$/u);
    assert.notEqual(park.body.head, park.body.parent);
    const t1 = await task(w, "T1");
    assert.deepEqual([t1.state, t1.parkedUntil, t1.parkedReason], ["parked", "2031-05-01", "čeká na digitalizaci".normalize("NFC")]);
    const parked = (await request(`${url}/queue?state=parked`)).body.items.map((x: { id: string }) => x.id);
    assert.deepEqual(parked, ["T0001"]);

    // no reason: said in the research's language
    const park2 = await request(`${url}/queue/T2`, "POST", { do: "park" });
    assert.equal(park2.status, 200, JSON.stringify(park2.body));
    assert.equal((await task(w, "T2")).parkedReason, "odloženo v aplikaci Strom");

    // brought back: open again, in the queue
    const wake = await request(`${url}/queue/T1`, "POST", { do: "wake" });
    assert.equal(wake.status, 200, JSON.stringify(wake.body));
    assert.deepEqual([wake.body.state, wake.body.task.state], ["open", "next"]);
    assert.equal((await task(w, "T1")).parkedUntil, undefined);

    // given up (from open, from parked), and brought back from there as the terminal does
    const drop = await request(`${url}/queue/T3`, "POST", { do: "drop" });
    assert.equal(drop.status, 200, JSON.stringify(drop.body));
    assert.deepEqual([drop.body.state, drop.body.task], ["dropped", null]);
    assert.equal((await request(`${url}/queue/T2`, "POST", { do: "drop", reason: "kniha zničena" })).status, 200);
    assert.equal((await task(w, "T2")).state, "dropped");
    const back = await request(`${url}/queue/T3`, "POST", { do: "wake" });
    assert.deepEqual([back.status, back.body.state], [200, "open"]);
    const log = Tree.open(w.cwd, w.env).readOps().map((o) => o.reason ?? "").join("\n");
    assert.match(log, /vyřazeno v aplikaci Strom/u);
    assert.match(log, /vráceno do fronty v aplikaci Strom/u);

    // refused: a state it does not take from — nothing written
    const head = (await w.ok(["history", "--json"])).out;
    for (const [id, body, code] of [
      ["T1", { do: "wake" }, "queue.state"],
      ["T2", { do: "park" }, "queue.state"],
    ] as const) {
      const r = await request(`${url}/queue/${id}`, "POST", body);
      assert.deepEqual([r.status, r.body.code, r.body.state], [409, code, id === "T1" ? "open" : "dropped"], JSON.stringify(r.body));
    }
    // a body not known
    for (const body of [{ do: "park", until: "1. 5. 2031" }, { do: "park", reason: 5 }, { do: "drop", until: "2031-05-01" }, { do: "wake", answer: "Lhota" }, { do: "wake", check: "works" }, { do: "park", reason: "x".repeat(301) }, { do: "sleep" }]) {
      const r = await request(`${url}/queue/T1`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "queue.body"], JSON.stringify(body));
    }
    assert.equal((await request(`${url}/queue/T999`, "POST", { do: "park" })).body.code, "queue.none");
    assert.equal((await w.ok(["history", "--json"])).out, head, "nothing written by a refusal");

    // waiting for the person: What waits answers it, never a wake from the queue
    await w.ok(["task", "wait", "T4", "--kind", "letter", "--to", "farní úřad Lhota", "--on", "Odpověď farního úřadu"]);
    const waits = await request(`${url}/queue/T4`, "POST", { do: "wake" });
    assert.deepEqual([waits.status, waits.body.code, waits.body.state], [409, "queue.state", "waiting"]);

    // put aside for the decision about an archive: only that decision (the computer's) brings it back
    const tree = Tree.open(w.cwd, w.env);
    tree.withTreeLock(() => {
      const t = tree.get<Task>("T0003")!;
      tree.putMany([{ ...t, state: "parked", parkedReason: "čeká na rozhodnutí o archivu", awaitsPermission: { hosts: ["archiv.example.org"], since: new Date().toISOString() } }], [], { op: "task.park", targets: [t.id], summary: `${t.id} park` });
    });
    tree.commit("T0003 parked for an archive");
    const perm = await request(`${url}/queue/T3`, "POST", { do: "wake" });
    assert.deepEqual([perm.status, perm.body.code, perm.body.hosts], [409, "queue.permission", ["archiv.example.org"]]);
    assert.equal((await task(w, "T3")).state, "parked");

    // at work: its session decides it
    await w.ok(["session", "start", "T1"]);
    const doing = await request(`${url}/queue/T1`, "POST", { do: "park" });
    assert.deepEqual([doing.status, doing.body.code], [409, "queue.doing"]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
