// A large send of the Strom app whose writer is ended by force: the bridge takes back what it left and writes the send
// again from the start; so does a bridge started over what another one left. Each person once, those of before as they were.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const APP = { Origin: "https://beta.stromapp.info", "Content-Type": "text/plain; charset=utf-8" };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function research() {
  const w = new World();
  await w.withTree("Lhotákovi");
  for (const [name, sex] of [["Josef /Lhoták/", "M"], ["Žofie /Lhotáková/", "F"]] as const) await w.ok(["person", "add", name, "--sex", sex]);
  const ged = path.join(w.dir, "own.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
  const more = Array.from({ length: 600 }, (_, i) => `0 @N${i}@ INDI\n1 NAME Анна${i} /Лгота/\n1 SEX F`).join("\n");
  const send = fs.readFileSync(ged, "utf8").replace(/^0 TRLR/mu, `${more}\n0 TRLR`);
  Object.assign(w.env, { STROM_SYNC_ANSWER_MS: "300", STROM_SYNC_RETRY_MS: "300" });
  const dir = path.join(w.cwd, "data", "persons");
  const count = () => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).length;
  const first = fs.readFileSync(path.join(dir, "P0001.json"), "utf8");
  const holder = () => (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "tree.lock"), "utf8")) as { pid: number }).pid;
  const until = async (what: string, ask: () => unknown, every = 50) => {
    for (let n = 0; n < 60_000 / every; n++) {
      if (await ask()) return;
      await wait(every);
    }
    throw new Error(`never: ${what}`);
  };
  const start = async () => (await w.ok(["live", "start", "--json"])).json.url as string;
  const written = async (url: string) => {
    const r = await fetch(`${url}/status?poll=1`, { headers: APP });
    return r.status === 200 && ((await r.json()) as { sends?: { state: string }[] }).sends?.[0]?.state === "written";
  };
  const whole = async () => {
    assert.equal(count(), 602, "each person once");
    assert.equal(fs.readFileSync(path.join(dir, "P0001.json"), "utf8"), first, "those of before as they were");
    assert.equal(fs.existsSync(path.join(w.cwd, ".strom", "unfinished.jsonl")), false);
    await w.ok(["check"]);
  };
  return { w, send, count, holder, until, start, written, whole };
}

test("the writer of a send ended by force: taken back by the bridge, written again by itself", opts, async () => {
  const r = await research();
  const url = await r.start();
  try {
    const answer = fetch(`${url}/sync`, { method: "POST", body: r.send, headers: APP });
    await r.until("half of it written", () => r.count() > 200, 1);
    process.kill(r.holder(), "SIGKILL");
    const got = await answer;
    assert.ok([200, 202].includes(got.status), await got.text());
    await r.until("written", () => r.written(url));
    await r.whole();
    assert.match(fs.readFileSync(path.join(r.w.cwd, ".strom", "live.log"), "utf8"), /ended on the way taken back/u);
  } finally {
    await r.w.ok(["live", "stop"]);
    r.w.cleanup();
  }
});

test("the bridge and its writer ended together (the computer switched off): the next bridge gives the research as it was, then writes the send", opts, async () => {
  const r = await research();
  let url = await r.start();
  try {
    const bridge = (JSON.parse(fs.readFileSync(path.join(r.w.cwd, ".strom", "live.json"), "utf8")) as { pid: number }).pid;
    void fetch(`${url}/sync`, { method: "POST", body: r.send, headers: APP }).then((x) => x.text()).catch(() => undefined);
    await r.until("half of it written", () => r.count() > 200, 1);
    const writer = r.holder();
    process.kill(bridge, "SIGKILL");
    process.kill(writer, "SIGKILL");
    for (const pid of [bridge, writer])
      await r.until("gone", () => { try { process.kill(pid, 0); return false; } catch { return true; } }, 10);
    assert.ok(r.count() > 200, "left half written");
    url = await r.start();
    await r.until("written", () => r.written(url));
    await r.whole();
  } finally {
    await r.w.ok(["live", "stop"]);
    r.w.cleanup();
  }
});
