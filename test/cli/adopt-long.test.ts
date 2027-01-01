// A tree of the app that takes longer to take in than the app waits (POST /adopt → 202, tens of thousands of people):
// until it is in, the research has nobody, and the app that asks for its version at once must not get the empty one —
// it would load it over its own tree. How it stands and how it ended is in /status (adoption), and what went wrong can be
// handed over again into the same research.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { World, hasGit } from "../helpers.ts";

const APP = { Origin: "https://beta.stromapp.info" };
const people = (n: number) =>
  ["0 HEAD", "1 SOUR STROM", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8", ...Array.from({ length: n }, (_, i) => [`0 @I${i + 1}@ INDI`, `1 NAME Žofie${i + 1} /Lhotáková/`, "1 SEX F"]).flat(), "0 TRLR", ""].join("\n");

/** A research waiting for the app's tree, its bridge answering at once (202), and what the app asks of it. */
async function waiting(name: string) {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", name, "--mode", "archive"]);
  w.cwd = w.treeDir(name);
  const { awaitAdoption } = await import("../../src/core/sync.ts");
  awaitAdoption(w.cwd, "D".repeat(43));
  w.env.STROM_ADOPT_ANSWER_MS = "1";
  let url = (await w.ok(["live", "start", "--json"])).json.url as string;
  const adopt = path.join(w.cwd, ".strom", "adopt.json");
  const get = async (address: string) => {
    const ask = () => fetch(`${url}/${address}`, { headers: APP });
    const r = await ask().catch(ask); // a connection kept to a bridge killed meanwhile: a new one
    return { code: r.status, text: await r.text() };
  };
  const until = async <T>(what: string, ask: () => Promise<T | undefined> | T | undefined, every = 50): Promise<T> => {
    for (let n = 0; n < 110_000 / every; n++) {
      const got = await ask();
      if (got !== undefined) return got;
      await new Promise((resolve) => setTimeout(resolve, every));
    }
    throw new Error(`never: ${what}`);
  };
  // (busy while the state is worked out: said there too)
  const adoption = async (parts = "") => (JSON.parse((await get(`status${parts}`)).text) as { adoption?: Record<string, any> }).adoption;
  return {
    w, adopt, get, until, adoption,
    lock: path.join(w.cwd, ".strom", "tree.lock"),
    hold: () => fs.writeFileSync(path.join(w.cwd, ".strom", "tree.lock"), JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "strom" })),
    hand: async (ged: string) => (await fetch(`${url}/adopt`, { method: "POST", body: ged, headers: { ...APP, "Content-Type": "text/plain; charset=utf-8" } })).status,
    ended: () => until("the taking in ended", async () => { const a = await adoption(); return a && a.state !== "running" ? a : undefined; }),
    /** Ended by force, and gone before anything else is asked. */
    kill: async (...files: [file: string, pid: (j: any) => number][]) => {
      const pids = files.map(([file, pid]) => pid(JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", file), "utf8"))));
      for (const pid of pids) process.kill(pid, "SIGKILL");
      for (const pid of pids) await until(`${pid} gone`, () => { try { process.kill(pid, 0); return undefined; } catch { return true; } }, 10);
    },
    restart: async () => void (url = (await w.ok(["live", "start", "--json"])).json.url as string),
    close: async () => {
      fs.rmSync(path.join(w.cwd, ".strom", "tree.lock"), { force: true });
      await w.ok(["live", "stop"]);
      clock.stop();
      w.cleanup();
    },
  };
}

test("adopted longer than the app waits: /tree.ged is busy until the tree is in, then whole", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Lhotákovi", "--mode", "archive"]);
  w.cwd = w.treeDir("Lhotákovi");
  const { awaitAdoption } = await import("../../src/core/sync.ts");
  awaitAdoption(w.cwd, "D".repeat(43));
  w.env.STROM_ADOPT_ANSWER_MS = "1"; // the app waits no longer: 202
  const info = (await w.ok(["live", "start", "--json"])).json;
  const headers = { Origin: "https://beta.stromapp.info" };
  const lock = path.join(w.cwd, ".strom", "tree.lock");
  try {
    const before = await fetch(`${info.url}/tree.ged`, { headers });
    assert.equal(before.status, 200, "an empty research that takes nothing in gives its file as ever");
    await before.text();
    // another strom (this process) holds the research: the taking in waits for it, however fast the computer is
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "strom" }));
    const ged = ["0 HEAD", "1 SOUR STROM", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8", "0 @I1@ INDI", "1 NAME Žofie /Lhotáková/", "1 SEX F", "0 @I2@ INDI", "1 NAME Анна /Лгота/", "1 SEX F", "0 TRLR", ""].join("\n");
    const r = await fetch(`${info.url}/adopt`, { method: "POST", body: ged, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
    assert.equal(r.status, 202);
    assert.equal(((await r.json()) as { pending?: boolean }).pending, true);
    for (const address of ["tree.ged", "tree.ged?stale=1", "images.ged"]) {
      const busy = await fetch(`${info.url}/${address}`, { headers });
      assert.equal(busy.status, 503, address);
      assert.ok(Number(busy.headers.get("retry-after")) > 0, address);
      const said = (await busy.json()) as { code?: string; holding?: string };
      assert.deepEqual([said.code, said.holding], ["research.busy", "adoption"], address);
    }
    fs.rmSync(lock);
    let text = "";
    for (const until = Date.now() + 110_000; Date.now() < until; ) {
      const got = await fetch(`${info.url}/tree.ged`, { headers });
      text = await got.text();
      if (got.status === 200) break;
      assert.equal(got.status, 503);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.match(text, /1 NAME Žofie \/Lhotáková\//, "the first file given has the people");
    assert.match(text, /1 NAME Анна \/Лгота\//);
  } finally {
    fs.rmSync(lock, { force: true });
    await w.ok(["live", "stop"]);
  }
  w.cleanup();
});

test("adopted longer than the app waits and not saved: /status says it failed, no empty version, and the very same file handed over again is in", { skip: !hasGit || process.platform === "win32" || process.getuid?.() === 0 }, async () => {
  const t = await waiting("Lhotákovi");
  const objects = path.join(t.w.cwd, ".git", "objects");
  try {
    assert.equal(await t.adoption(), undefined, "nothing was handed over yet");
    assert.ok((JSON.parse((await t.get("status")).text) as { features: string[] }).features.includes("adopt.state"));
    // the app's mark nearly run out as the taking in goes wrong
    const waits = JSON.parse(fs.readFileSync(t.adopt, "utf8"));
    fs.writeFileSync(t.adopt, JSON.stringify({ ...waits, at: new Date(Date.now() - 59 * 60_000).toISOString() }));
    fs.chmodSync(objects, 0o555);
    t.hold();
    assert.equal(await t.hand(people(3)), 202);
    for (const parts of ["", "?parts=1"]) {
      const running = (await t.adoption(parts))!;
      assert.equal(running.state, "running");
      assert.ok(Date.parse(running.since) > 0);
      assert.ok(["read", "write"].includes(running.step), running.step);
    }
    assert.equal(await t.hand(people(3)), 409, "one at a time");
    fs.rmSync(t.lock);
    const failed = await t.ended();
    assert.equal(failed.state, "failed");
    assert.ok(failed.reason);
    for (const address of ["tree.ged", "tree.ged?stale=1", "images.ged"]) {
      const got = await t.get(address);
      assert.equal(got.code, 409, address);
      assert.equal(JSON.parse(got.text).code, "adopt.failed", address);
    }
    const again = await t.get("adopt");
    assert.equal(again.code, 200);
    assert.equal(JSON.parse(again.text).token, "D".repeat(43), "the same mark");
    assert.ok(Date.parse(JSON.parse(again.text).until) > Date.now() + 50 * 60_000, "an hour from the failure");
    fs.chmodSync(objects, 0o755);
    assert.equal(await t.hand(people(3)), 202);
    const done = await t.ended();
    assert.equal(done.state, "done");
    assert.ok(Date.parse(done.at) > 0);
    assert.match(await t.until("the tree given", async () => { const g = await t.get("tree.ged"); return g.code === 200 ? g.text : undefined; }), /1 NAME Žofie3 \/Lhotáková\//);
    assert.equal((await t.get("adopt")).code, 410);
  } finally {
    fs.chmodSync(objects, 0o755);
    await t.close();
  }
});

test("the strom taking the tree in killed on the way: what it left is taken back, the app told, handed over again it is whole", { skip: !hasGit || process.platform === "win32" }, async () => {
  const t = await waiting("Lhotákovi");
  const persons = path.join(t.w.cwd, "data", "persons");
  const count = () => (fs.existsSync(persons) ? fs.readdirSync(persons).filter((f) => f.endsWith(".json")).length : 0);
  try {
    assert.equal(await t.hand(people(1500)), 202);
    await t.until("some of them written", () => (count() > 20 ? true : undefined), 2);
    process.kill(JSON.parse(fs.readFileSync(t.adopt, "utf8")).taking.pid, "SIGKILL");
    const failed = await t.ended();
    assert.equal(failed.state, "failed");
    assert.equal(count(), 0, "nothing half written stays");
    assert.equal((await t.get("tree.ged")).code, 409);
    await t.w.ok(["check"]);
    assert.equal(await t.hand(people(1500)), 202);
    assert.equal((await t.ended()).state, "done");
    assert.equal(count(), 1500, "each of them once");
    await t.w.ok(["check"]);
  } finally {
    await t.close();
  }
});

test("the bridge killed while the tree is being taken in: the next one says it runs, and how it ended", { skip: !hasGit || process.platform === "win32" }, async () => {
  const t = await waiting("Lhotákovi");
  try {
    t.hold();
    assert.equal(await t.hand(people(3)), 202);
    await t.kill(["live.json", (j) => j.pid]);
    await t.restart();
    assert.equal((await t.adoption())!.state, "running");
    assert.equal((await t.get("tree.ged")).code, 503);
    fs.rmSync(t.lock);
    assert.equal((await t.ended()).state, "done", "its strom went on with nobody listening");
    assert.match((await t.until("the tree given", async () => { const g = await t.get("tree.ged"); return g.code === 200 ? g.text : undefined; })), /Žofie3/);
  } finally {
    await t.close();
  }
});

test("the bridge and the strom taking the tree in killed both (the computer switched off): the next bridge says it failed", { skip: !hasGit || process.platform === "win32" }, async () => {
  const t = await waiting("Lhotovi");
  try {
    t.hold();
    assert.equal(await t.hand(people(3)), 202);
    await t.kill(["live.json", (j) => j.pid], ["adopt.json", (j) => j.taking.pid]);
    fs.rmSync(t.lock);
    await t.restart();
    assert.equal((await t.ended()).state, "failed");
    assert.equal((await t.get("tree.ged")).code, 409);
    // a new mark (the link opened again): nothing handed over with it yet
    const { awaitAdoption } = await import("../../src/core/sync.ts");
    awaitAdoption(t.w.cwd, "E".repeat(43));
    assert.equal(await t.adoption(), undefined);
    assert.equal((await t.get("tree.ged")).code, 200);
  } finally {
    await t.close();
  }
});
