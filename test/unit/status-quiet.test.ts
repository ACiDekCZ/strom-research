// /status of a quiet research is not worked out again (K063): asked by the app every 20 s, the same commit, who is at
// work and the same settings, and none of the files it was made of beside them changed (`watch`: stat alone) — what was
// made is answered, look after look; a file of them changed, or the safety time went by (STATUS_OLD_MS), it is made
// again. Found 2026-12-02: made again every 5 s on a quiet computer (~90 times in half an hour), ~34 % of a CPU on Windows.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { StatusKeeper, splitStatus, stampPaths, STATUS_OLD_MS, type StatusMade } from "../../src/core/livestatus.ts";
import { statusWatch } from "../../src/core/live.ts";
import { fixedClock } from "../fixed-clock.ts";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "strom-quiet Lhoták "));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function keeperOf(root: string, env: Record<string, string>, watched: string[], head: () => string): { keeper: StatusKeeper; made: () => number } {
  let made = 0;
  const make = (key: string): StatusMade => {
    made++;
    return splitStatus({ tree: { name: "Lhotákovi" }, made }, key, Date.now(), { paths: watched, stamp: stampPaths(watched) });
  };
  const keeper = new StatusKeeper({
    root,
    env: { STROM_LIVE_STATUS_WAIT_MS: "2000", ...env },
    atWork: () => "[]",
    stateNow: () => "2026-11-18|settings",
    head: async () => head(),
    inline: (_v, key) => make(key),
    note: () => undefined,
  });
  (keeper as unknown as { onThread: (v: string | undefined, key: string) => Promise<StatusMade> }).onThread = async (_v, key) => make(key);
  return { keeper, made: () => made };
}

test("the same state and its files as they were: answered from what was made, never made again at each ask", async () => {
  // the keeper's ages read the clock: a fixed one (ZAKLAD §10)
  const clock = fixedClock();
  try {
    const root = tmp();
    const sends = path.join(root, ".strom", "sync");
    const phone = path.join(root, "phone.json");
    fs.mkdirSync(sends, { recursive: true });
    fs.writeFileSync(phone, '{"on":false}');
    let head = "c1";
    const { keeper, made } = keeperOf(root, {}, [sends, phone, path.join(root, "není")], () => head);
    try {
      assert.ok(STATUS_OLD_MS >= 30 * 60_000, "the safety time: half an hour at least");
      const first = await keeper.get("3.40.0");
      assert.equal(made(), 1);
      // ninety asks (half an hour of the app's every 20 s): nothing made again
      for (let i = 0; i < 90; i++) assert.equal(await keeper.get("3.40.0"), first);
      assert.equal(made(), 1, "a quiet research: made once");

      // a file it was made of changed (the app sent something, the phone was paired): made again
      fs.writeFileSync(path.join(sends, "received-Lhota.json"), "{}");
      await keeper.get("3.40.0");
      await wait(20);
      assert.equal(made(), 2, "a send came: made again");
      const second = await keeper.get("3.40.0");
      assert.equal(made(), 2);
      fs.writeFileSync(phone, '{"on":true,"port":47800}');
      await keeper.get("3.40.0");
      await wait(20);
      assert.equal(made(), 3, "the phone's settings changed: made again");
      assert.notEqual(second, await keeper.get("3.40.0"));
      // a file that was not there came
      fs.writeFileSync(path.join(root, "není"), "x");
      await keeper.get("3.40.0");
      await wait(20);
      assert.equal(made(), 4);

      // a new commit: made again
      head = "c2";
      const after = await keeper.get("3.40.0");
      assert.equal(made(), 5);
      assert.match(after.key, /^c2\n/u);
      for (let i = 0; i < 20; i++) await keeper.get("3.40.0");
      assert.equal(made(), 5);
    } finally {
      keeper.end();
      fs.rmSync(root, { recursive: true, force: true });
    }
  } finally {
    clock.stop();
  }
});

test("the safety time all the same: made again once what was made is older (STROM_LIVE_STATUS_OLD_MS of the test)", async () => {
  // the keeper's ages read the clock: a fixed one (ZAKLAD §10)
  const clock = fixedClock();
  try {
    const root = tmp();
    const { keeper, made } = keeperOf(root, { STROM_LIVE_STATUS_OLD_MS: "80" }, [root], () => "c1");
    try {
      await keeper.get(undefined);
      for (let i = 0; i < 10; i++) await keeper.get(undefined);
      assert.equal(made(), 1);
      await wait(120);
      await keeper.get(undefined);
      assert.equal(made(), 2, "older than the safety time: made again");
    } finally {
      keeper.end();
      fs.rmSync(root, { recursive: true, force: true });
    }
  } finally {
    clock.stop();
  }
});

test("how long it took is kept for the bridge's log: counted, the last and the longest, then anew", async () => {
  // the keeper's ages read the clock: a fixed one (ZAKLAD §10)
  const clock = fixedClock();
  try {
    const root = tmp();
    let head = "c1";
    const { keeper } = keeperOf(root, {}, [], () => head);
    try {
      await keeper.get(undefined);
      head = "c2";
      await keeper.get(undefined);
      const t = keeper.takeTimes();
      assert.equal(t.count, 2);
      assert.ok((t.maxMs ?? -1) >= (t.lastMs ?? -1) && (t.lastMs ?? -1) >= 0);
      assert.deepEqual(keeper.takeTimes(), { count: 0 }, "taken: counted anew");
    } finally {
      keeper.end();
      fs.rmSync(root, { recursive: true, force: true });
    }
  } finally {
    clock.stop();
  }
});

test("what /status is made of beside its key, watched by stat: the app's sends and readings, the tree check and the decisions on its findings, the phone, the agent's browser (Codex: its hooks and plugins)", () => {
  const root = tmp();
  const config = path.join(root, "nastavení");
  const env = { HOME: path.join(root, "home"), STROM_CONFIG_DIR: config, CODEX_HOME: path.join(root, "codex") };
  try {
    const at = (p: string) => path.join(root, ...p.split("/"));
    const watched = statusWatch(root, env, { agent: { id: "codex" } });
    for (const p of [".strom/sync", ".strom/reads", ".strom/sorts", ".strom/run.lock", "quality/health", "quality/dismissed.json", "quality/audit.json", "data", ".codex/hooks.json"]) assert.ok(watched.includes(at(p)), p);
    for (const f of ["phone.json", "phones.json", "agent-login.json", "archives.json"]) assert.ok(watched.includes(path.join(config, f)), f);
    assert.ok(watched.some((p) => p.endsWith("config.toml")), "Codex's config.toml");
    assert.ok(!statusWatch(root, env, { agent: { id: "claude" } }).some((p) => p.endsWith("config.toml")), "another agent: not Codex's");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
