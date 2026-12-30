// Suggested lines (spec 183): the open ends of the main person's ancestors no active line covers and the branches off the
// lines that grew — strom research suggest, /status.suggest, GET and POST /directions/suggest, the suggestion of a new
// line; closed ones back only after queue.suggestAgainDays and at twice the size. Any script, any accent.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { Tree } from "../../src/core/tree.ts";
import { changeLines } from "../../src/core/changelog.ts";
import { status as statusNow } from "../../src/core/live.ts";

const skip = !hasGit;
const bridgeSkip = !hasGit || process.platform === "win32";
const APP = "https://beta.stromapp.info";
const DAY = 86_400_000;
const AT = new Date(2026, 10, 18, 12).getTime();

type Answer = { status: number; body: any; headers: http.IncomingHttpHeaders };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(typeof body === "string" ? body : JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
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
        resolve({ status: res.statusCode ?? 0, body: parsed, headers: res.headers });
      });
    });
    req.on("error", reject);
    req.end(data);
  });
}

type Item = { id: string; type: string; person: string; direction: string; name: string; why: any; people?: string[]; estimate?: { tasks: number }; branch?: string; waiting?: string; back?: any };
const suggest = async (w: World) => (await w.ok(["research", "suggest", "--json"])).json.suggest as { items: Item[]; closed: number; againDays: number; rev: string; head: string };
const ids = async (w: World) => (await suggest(w)).items.map((i) => i.id);
const task = (w: World, what: string, about: string) =>
  w.ok(["task", "add", what, "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "kniha nalezena", "--about", about]);

/** The root Žofie (P1, written decomposed), her father Josef (P2), her mother Жофия (P3), their parents (P4–P7). */
async function family(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Žofie /Lhotská/".normalize("NFD"), "--sex", "F"]); // P1
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P2
  await w.ok(["person", "add", "Жофия /Лгота/", "--sex", "F"]); // P3
  await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]); // P4
  await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]); // P5
  await w.ok(["person", "add", "Lhotomír /Lhota/", "--sex", "M"]); // P6
  await w.ok(["person", "add", "Ludmila /Lhotová/", "--sex", "F"]); // P7
  await w.ok(["family", "add", "--partner", "P2", "--partner", "P3", "--child", "P1"]);
  await w.ok(["family", "add", "--partner", "P4", "--partner", "P5", "--child", "P2"]);
  await w.ok(["family", "add", "--partner", "P6", "--partner", "P7", "--child", "P3"]);
  await w.ok(["config", "set", "main.person", "P0001", "--for-tree"]);
}

test("research suggest: the ends without a line are the root's ancestors; a line of the father leaves the mother's; a paused line covers nothing; a branch never off the lines is left out", { skip, timeout: 120_000 }, async () => {
  const w = new World();
  try {
    await family(w);
    let s = await suggest(w);
    assert.deepEqual(s.items.map((i) => i.id), ["S-A-P0001"]);
    const root = s.items[0]!;
    assert.deepEqual([root.type, root.direction, root.name, root.why, root.people], ["ends", "ancestors", "Předci: Žofie Lhotská", { ends: 4, gens: root.why.gens }, ["P0004", "P0005", "P0006", "P0007"]]);
    assert.equal(root.name, root.name.normalize("NFC"));
    assert.equal(typeof root.estimate?.tasks, "number");
    assert.deepEqual([s.closed, s.againDays, s.rev.length], [0, 30, 12]);
    assert.match((await w.ok(["research", "suggest"])).out, /^S-A-P0001 {2}Předci: Žofie Lhotská/m);

    // the father's line covers him and his parents: the mother's ends are left
    await w.ok(["research", "new", "Předci Josefa", "--person", "P2"]);
    s = await suggest(w);
    assert.deepEqual(s.items.map((i) => [i.id, i.name, i.people]), [["S-A-P0003", "Předci: Жофия Лгота", ["P0006", "P0007"]]]);
    assert.match((await w.ok(["research", "suggest"])).out, /Жофия Лгота/);

    // a paused line covers nothing
    await w.ok(["research", "pause", "G1", "--reason", "rodina čeká"]);
    assert.deepEqual(await ids(w), ["S-A-P0001"]);
    await w.ok(["research", "resume", "G1"]);
    assert.deepEqual(await ids(w), ["S-A-P0003"]);

    // a branch the person keeps never off the lines: its person is no end — one end alone is no suggestion
    await w.ok(["research", "new", "Otázka Josefa", "--person", "P2", "--direction", "question", "--question", "Kdy se oženil?"]);
    await task(w, "Křest Lhotomíra", "P6");
    await w.ok(["offline", "set", "B-P0006", "--mode", "never"]);
    s = await suggest(w);
    assert.deepEqual(s.items, []);
  } finally {
    w.cleanup();
  }
});

test("research suggest: at most 3 of a type and 5 in all, the nearest first; a branch and the ends to the same person are one suggestion, the branch", { skip, timeout: 120_000 }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P1
    for (const [i, name] of ["Marie", "Жофия", "Žofie".normalize("NFD"), "Anna"].entries()) {
      const wife = 2 + i * 3;
      await w.ok(["person", "add", `${name} /Lhotová/`, "--sex", "F"]);
      await w.ok(["person", "add", `Václav${i + 1} /Lhota/`, "--sex", "M"]);
      await w.ok(["person", "add", `Ludmila${i + 1} /Lhotová/`, "--sex", "F"]);
      await w.ok(["family", "add", "--partner", "P1", "--partner", `P${wife}`]);
      await w.ok(["family", "add", "--partner", `P${wife + 1}`, "--partner", `P${wife + 2}`, "--child", `P${wife}`]);
    }
    await w.ok(["config", "set", "main.person", "P0001", "--for-tree"]);
    await w.ok(["config", "set", "queue.suggestTasks", "1", "--for-tree"]);
    await w.ok(["research", "new", "Potomci Jana", "--person", "P1", "--direction", "descendants"]);
    await w.ok(["research", "new", "Otázka Jana", "--person", "P1", "--direction", "question", "--question", "Kde se narodil?"]);
    for (const p of ["P3", "P6", "P9"]) await task(w, `Křest ${p}`, p);
    const s = await suggest(w);
    assert.deepEqual(s.items.map((i) => i.id), ["S-A-P0002", "S-A-P0005", "S-A-P0008", "S-B-P0003", "S-B-P0006"]);
    const b = s.items[3]!;
    assert.deepEqual([b.type, b.direction, b.branch, b.waiting, b.why], ["branch", "descendants", "B-P0003", "W-B-P0003", { tasks: 1, persons: 1, nearest: "G0001" }]);
    assert.equal(s.items[2]!.name, "Předci: Žofie Lhotová");
  } finally {
    w.cleanup();
  }

  // the partner of the main person's partner: his ends and his branch lead to him — the branch; closed, the ends stay out
  const v = new World();
  const clock = fixedClock(AT);
  try {
    await v.withTree("Lhotovi");
    await v.ok(["lang", "cs"]);
    await v.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]); // P1
    await v.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P2
    await v.ok(["person", "add", "Eliška /Lhotová/", "--sex", "F"]); // P3
    await v.ok(["person", "add", "Bohumil /Lhota/", "--sex", "M"]); // P4
    await v.ok(["person", "add", "Karel /Lhota/", "--sex", "M"]); // P5
    await v.ok(["person", "add", "Жофия /Лгота/", "--sex", "F"]); // P6
    await v.ok(["family", "add", "--partner", "P1", "--child", "P2"]);
    await v.ok(["family", "add", "--partner", "P2", "--partner", "P3"]);
    await v.ok(["family", "add", "--partner", "P3", "--partner", "P4"]);
    await v.ok(["family", "add", "--partner", "P5", "--partner", "P6", "--child", "P4"]);
    await v.ok(["config", "set", "main.person", "P0003", "--for-tree"]);
    await v.ok(["config", "set", "queue.suggestTasks", "2", "--for-tree"]);
    await v.ok(["research", "new", "Potomci Václava", "--person", "P1", "--direction", "descendants"]);
    await v.ok(["research", "new", "Otázka Václava", "--person", "P1", "--direction", "question", "--question", "Kdy zemřel?"]);
    assert.deepEqual(await ids(v), ["S-A-P0004"]);
    await task(v, "Křest Bohumila", "P4");
    await task(v, "Oddavky Karla", "P5");
    let s = await suggest(v);
    assert.deepEqual(s.items.map((i) => [i.id, i.direction, i.branch, i.waiting]), [["S-B-P0004", "ancestors", "B-P0004", "W-B-P0004"]]);

    // closed: the branch is kept off the lines (the answer keep), the ends stay out; twice the tasks before 30 days: still closed
    assert.match((await v.ok(["research", "suggest", "S-B-P4", "--close"])).out, /Bohumil Lhota/);
    assert.equal(JSON.parse(fs.readFileSync(path.join(v.cwd, "quality", "offline.json"), "utf8")).answers.P0004.do, "keep");
    s = await suggest(v);
    assert.deepEqual([s.items, s.closed], [[], 1]);
    assert.deepEqual((await v.ok(["research", "suggest", "--closed", "--json"])).json.closed.map((c: Item) => c.id), ["S-B-P0004"]);
    await task(v, "Křest Жофии", "P6");
    await task(v, "Úmrtí Bohumila", "P4");
    assert.deepEqual((await suggest(v)).items, [], "not 30 days yet");
    const later = fixedClock(AT + 31 * DAY);
    try {
      s = await suggest(v);
      assert.deepEqual(s.items.map((i) => [i.id, i.back?.by, i.back?.was, i.back?.now]), [["S-B-P0004", "tasks", 2, 4]]);
      assert.equal(s.closed, 0);
    } finally {
      later.stop();
    }
  } finally {
    clock.stop();
    v.cleanup();
  }
});

test("research suggest: a closed suggestion is back after 30 days and at twice the ends; reopened at once; queue.suggestLines no — none", { skip, timeout: 120_000 }, async () => {
  const w = new World();
  const clock = fixedClock(AT);
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["person", "add", "Žofie /Lhotská/".normalize("NFD"), "--sex", "F"]); // P2
    await w.ok(["person", "add", "Václav /Lhota/", "--sex", "M"]); // P3
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]); // P4
    await w.ok(["person", "add", "Жофия /Лгота/", "--sex", "F"]); // P5
    await w.ok(["person", "add", "Karel /Lhota/", "--sex", "M"]); // P6
    await w.ok(["person", "add", "Anna /Lhotová/", "--sex", "F"]); // P7
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P5"]);
    await w.ok(["family", "add", "--partner", "P3", "--partner", "P4", "--child", "P2"]);
    await w.ok(["family", "add", "--partner", "P6", "--partner", "P7", "--child", "P5"]);
    await w.ok(["config", "set", "main.person", "P0001", "--for-tree"]);
    assert.deepEqual(await ids(w), ["S-A-P0002", "S-A-P0005"]);

    // only a suggestion now can be closed; its key as typed
    for (const [k, code] of [["S-A-P0999", "suggest.none"], ["S-A-P0001", "suggest.none"], ["Žofie", "suggest.body"]] as const) {
      const r = await w.run(["research", "suggest", k, "--close", "--json"]);
      assert.notEqual(r.code, 0, k);
      assert.equal(r.json.code, code, k);
    }
    await w.ok(["research", "suggest", "s-a-p2", "--close"]);
    await w.ok(["research", "suggest", "S-A-P0005", "--close"]);
    let s = await suggest(w);
    assert.deepEqual([s.items, s.closed], [[], 2]);
    const file = JSON.parse(fs.readFileSync(path.join(w.cwd, "quality", "suggest.json"), "utf8"));
    assert.deepEqual(Object.keys(file.closed).sort(), ["S-A-P0002", "S-A-P0005"]);
    assert.deepEqual([file.closed["S-A-P0002"].ends, file.closed["S-A-P0002"].maxGen], [2, 2]);
    assert.match((await w.ok(["research", "suggest", "--closed"])).out, /Předci: Žofie Lhotská/);

    // twice the ends of Žofie's: not back before 30 days
    await w.ok(["person", "add", "Lhotomír /Lhota/", "--sex", "M"]); // P8
    await w.ok(["person", "add", "Ludmila /Lhotová/", "--sex", "F"]); // P9
    await w.ok(["person", "add", "Bohumil /Lhota/", "--sex", "M"]); // P10
    await w.ok(["person", "add", "Věra /Lhotová/", "--sex", "F"]); // P11
    await w.ok(["family", "add", "--partner", "P8", "--partner", "P9", "--child", "P3"]);
    await w.ok(["family", "add", "--partner", "P10", "--partner", "P11", "--child", "P4"]);
    assert.deepEqual((await suggest(w)).items, []);

    // 31 days on: the grown one back, the other still closed
    const later = fixedClock(AT + 31 * DAY);
    try {
      s = await suggest(w);
      assert.deepEqual(s.items.map((i) => [i.id, i.back?.by, i.back?.was, i.back?.now]), [["S-A-P0002", "ends", 2, 4]]);
      assert.equal(s.closed, 1);
      assert.deepEqual((await w.ok(["research", "suggest", "--closed", "--json"])).json.closed.map((c: Item) => c.id), ["S-A-P0005"]);

      // reopened: back at once, without back
      const r = await w.ok(["research", "suggest", "S-A-P0005", "--reopen", "--json"]);
      assert.equal(r.json.suggestion, "S-A-P0005");
      s = await suggest(w);
      assert.deepEqual(s.items.map((i) => [i.id, i.back]), [["S-A-P0002", s.items[0]!.back], ["S-A-P0005", undefined]]);
      assert.equal(s.closed, 0);
      assert.equal((await w.run(["research", "suggest", "S-A-P0005", "--reopen", "--json"])).json.code, "suggest.none", "not closed");
      // the history says it in the research language
      const tree = Tree.open(w.cwd, w.env);
      const said = changeLines(tree, tree.readOps().filter((o) => o.op.startsWith("suggest.")), "", "cs").map((l) => l.text);
      assert.deepEqual(said, ["Navržená linie – Žofie Lhotská [P0002]: zavřeno", "Navržená linie – Жофия Лгота [P0005]: zavřeno", "Navržená linie – Жофия Лгота [P0005]: znovu nabídnuto"]);
    } finally {
      later.stop();
    }

    // queue.suggestLines no: nothing suggested
    await w.ok(["config", "set", "queue.suggestLines", "no", "--for-tree"]);
    assert.equal((await w.ok(["research", "suggest", "--json"])).json.suggest, null);
    assert.equal((await w.run(["research", "suggest", "S-A-P0002", "--close", "--json"])).json.code, "suggest.none");
  } finally {
    clock.stop();
    w.cleanup();
  }
});

test("/status.suggest.at: the moment of the state it is said with, never when the suggestions were worked out — a kept one too", { skip }, async () => {
  const w = new World();
  const clock = fixedClock(AT);
  Object.assign(w.env, clock.env);
  try {
    await family(w);
    await w.ok(["research", "new", "Předci Josefa", "--person", "P2"]);
    const env = { ...process.env, ...w.env } as Record<string, string>;
    // the state asked a while before it is worked out (the bridge's thread busy): its moment, not the work's
    const asked = Date.now() - 5_000;
    const first = statusNow(w.cwd, env, undefined, undefined, asked) as { head: string; suggest: { at: string; head: string; items: Item[] } };
    assert.equal(first.suggest.at, new Date(asked).toISOString());
    assert.equal(first.suggest.head, first.head);
    assert.ok(first.suggest.items.length, "a suggestion now");
    // kept for the same head: the next state's moment, not the first one's
    const later = asked + 60_000;
    const second = statusNow(w.cwd, env, undefined, undefined, later) as { suggest: { at: string; items: Item[] } };
    assert.equal(second.suggest.at, new Date(later).toISOString());
    assert.deepEqual(second.suggest.items, first.suggest.items);
  } finally {
    clock.stop();
    w.cleanup();
  }
});

test("bridge: /status.suggest and directions.suggest; GET and POST /directions/suggest (400, 404, 503); POST /directions with suggestion; a device may too (spec 157); nothing in an archive or with queue.suggestLines no", { skip: bridgeSkip, timeout: 240_000 }, async () => {
  const w = new World();
  const clock = fixedClock(AT);
  Object.assign(w.env, clock.env, { STROM_LOCK_WAIT_MS: "1500" });
  try {
    await family(w);
    await w.ok(["research", "new", "Předci Josefa", "--person", "P2"]);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const status = async () => (await request(`${url}/status?app=3.22.0`)).body;
    let s = await status();
    assert.ok(s.features.includes("directions.suggest"));
    assert.deepEqual(s.suggest.items.map((i: Item) => [i.id, i.name]), [["S-A-P0003", "Předci: Жофия Лгота"]]);
    assert.deepEqual([s.suggest.closed, s.suggest.againDays, typeof s.suggest.head, typeof s.suggest.rev], [0, 30, "string", "string"]);

    const got = await request(`${url}/directions/suggest`);
    assert.equal(got.status, 200);
    assert.deepEqual(got.body.items, s.suggest.items);

    // refused before anything
    for (const body of ["no json", {}, { do: "open" }, { do: "close", line: "G0001" }, [1]]) {
      const r = await request(`${url}/directions/suggest/S-A-P0003`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "suggest.body"], JSON.stringify(body));
    }
    for (const k of ["S-A-P0999", "S-A-P0001", "Жофия"]) {
      const r = await request(`${url}/directions/suggest/${encodeURIComponent(k)}`, "POST", { do: "close" });
      assert.deepEqual([r.status, r.body.code], [404, "suggest.none"], k);
    }

    // held by another strom: busy, nothing written
    const lock = path.join(w.cwd, ".strom", "tree.lock");
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "a test" }));
    try {
      const busy = await request(`${url}/directions/suggest/S-A-P0003`, "POST", { do: "close" });
      assert.deepEqual([busy.status, busy.body.code, busy.headers["retry-after"] !== undefined], [503, "research.busy", true]);
      assert.deepEqual([(await request(`${url}/directions/suggest`)).status], [503]);
    } finally {
      fs.rmSync(lock);
    }
    assert.equal(fs.existsSync(path.join(w.cwd, "quality", "suggest.json")), false);

    // closed and reopened, its key as typed
    const closed = await request(`${url}/directions/suggest/s-a-p3`, "POST", { do: "close" });
    assert.equal(closed.status, 200, JSON.stringify(closed.body));
    assert.deepEqual([closed.body.suggest.items, closed.body.suggest.closed, typeof closed.body.head, typeof closed.body.parent], [[], 1, "string", "string"]);
    assert.equal((await status()).suggest.closed, 1);
    const list = await request(`${url}/directions/suggest?closed=1`);
    assert.deepEqual([list.status, list.body.closed.map((c: Item) => [c.id, c.why]), typeof list.body.head], [200, [["S-A-P0003", { ends: 2, gens: list.body.closed[0].why.gens }]], "string"]);
    const reopened = await request(`${url}/directions/suggest/S-A-P0003`, "POST", { do: "reopen" });
    assert.equal(reopened.status, 200, JSON.stringify(reopened.body));
    assert.deepEqual(reopened.body.suggest.items.map((i: Item) => i.id), ["S-A-P0003"]);

    // a device reads the suggestions and closes them (spec 157)
    assert.equal(deviceAllows("GET", "directions/suggest").ok, true);
    const device = deviceAllows("POST", "directions/suggest/S-A-P0003", { do: "close" });
    assert.deepEqual([device.ok, (device as { path?: string }).path], [true, "directions/suggest/S-A-P0003"]);

    // a new line from a suggestion: the suggestion only in the operation's record
    assert.deepEqual((await request(`${url}/directions`, "POST", { person: "P0003", direction: "ancestors", suggestion: 7 })).body.code, "directions.body");
    const made = await request(`${url}/directions`, "POST", { person: "P0003", direction: "ancestors", suggestion: "S-A-P0003" });
    assert.equal(made.status, 200, JSON.stringify(made.body));
    const ops: { op: string; summary?: string }[] = [];
    const walk = (d: string) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const f = path.join(d, e.name);
        if (e.isDirectory()) walk(f);
        else if (e.name.endsWith(".jsonl")) for (const l of fs.readFileSync(f, "utf8").split("\n").filter(Boolean)) ops.push(JSON.parse(l));
      }
    };
    walk(path.join(w.cwd, "data", "ops"));
    assert.ok(ops.some((o) => o.op === "research.add" && /\(suggestion S-A-P0003\)$/.test(o.summary ?? "")), JSON.stringify(ops.map((o) => o.summary)));
    const other = await request(`${url}/directions`, "POST", { person: "P0001", direction: "descendants", suggestion: "S-A-P0999" });
    assert.equal(other.status, 200, "an unknown suggestion does no harm");
    assert.deepEqual((await status()).suggest.items, []);

    // queue.suggestLines no: none in /status
    await w.ok(["config", "set", "queue.suggestLines", "no", "--for-tree"]);
    s = await status();
    assert.equal(s.suggest, undefined);
    assert.equal((await request(`${url}/directions/suggest`)).body, null);
    assert.deepEqual((await request(`${url}/directions/suggest?closed=1`)).body.closed, []);
    await w.ok(["config", "set", "queue.suggestLines", "yes", "--for-tree"]);

    // an archive: nobody researches — nothing suggested, nothing written
    await w.ok(["live", "stop"]);
    await w.ok(["mode", "archive"], { tty: true });
    const again = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    assert.equal((await request(`${again}/status?app=3.22.0`)).body.suggest, undefined);
    assert.deepEqual([(await request(`${again}/directions/suggest`)).body.code], ["directions.archive"]);
    const r = await request(`${again}/directions/suggest/S-A-P0003`, "POST", { do: "close" });
    assert.deepEqual([r.status, r.body.code], [409, "directions.archive"]);
  } finally {
    await w.run(["live", "stop"]);
    clock.stop();
    w.cleanup();
  }
});
