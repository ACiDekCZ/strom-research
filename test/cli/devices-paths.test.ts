// What a device of the home network is told of the computer's folders as something is refused: nothing but the
// research's name — a full disk (507 disk.full) is the disk of the research, a folder that leads out of it is not said
// where to. The Strom app on the computer, asking the bridge itself, is told the whole folder as before. Through the
// real gateway; made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import type net from "node:net";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { World, hasGit, notBusy } from "../helpers.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";
import { liveFile } from "../../src/core/live.ts";
import { deviceTrees, refusalForDevice } from "../../src/core/device-gateway.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const GED = "0 HEAD\n1 SOUR Strom\n0 @I1@ INDI\n1 NAME Vojtěch /Lhoták/\n0 TRLR\n";

test("a full disk and a folder leading out of the research: the computer is told the folder, a device the research's name alone", opts, async (t) => {
  const w = new World();
  const site = await devicesOn(w);
  const outside = path.join(w.dir, "jinde Lhota");
  t.after(async () => {
    await w.run(["phone", "off"]);
    await w.run(["live", "stop"]);
    w.cleanup();
    await site.close();
  });
  await w.withTree("Lhotákovi ze Lhoty");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]);
  const root = deviceTrees(w.env).known[0]!.root;
  // every strom the bridge is meets a full disk as the switch is there, in the folders written to first
  const full = path.join(w.dir, "disk-full");
  const preload = path.join(w.dir, "plny-disk.mjs");
  fs.writeFileSync(
    preload,
    `import fs from "node:fs";
const there = fs.existsSync;
const full = (p) => /[\\/]\\.strom[\\/](sync|originals|intake)|[\\/](inputs|data)[\\/]/.test(String(p)) && there(${JSON.stringify(full)});
const err = (s, p) => Object.assign(new Error("ENOSPC: no space left on device, " + s + " '" + p + "'"), { code: "ENOSPC", syscall: s, path: String(p) });
for (const name of ["mkdirSync", "writeFileSync", "openSync", "appendFileSync"]) {
  const orig = fs[name];
  fs[name] = function (p, ...rest) { if (full(p) && !(name === "openSync" && (rest[0] === undefined || rest[0] === "r"))) throw err(name.replace(/Sync$/, ""), p); return orig.call(this, p, ...rest); };
}
`,
  );
  const url = (await w.ok(["live", "start", "--json"], { cwd: root, env: { ...w.env, NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` } })).json.url as string;
  const phone = await pairDevice(url, site.origin);
  const here = async (p: string, body: string) => {
    const res = await fetch(`${url}/${p}`, { method: "POST", body, headers: { Origin: "https://beta.stromapp.info", "Content-Type": "text/plain; charset=utf-8" } });
    return { status: res.status, body: (await res.json()) as any };
  };
  const clean = (text: string, what: string) => {
    for (const p of [w.dir, fs.realpathSync(w.dir), w.home, root, os.homedir(), "ENOSPC", outside]) assert.ok(!text.includes(p), `${what}: ${text}`);
  };
  const asks = () => ({ "X-Strom-Ask": crypto.randomUUID() });
  assert.equal((await notBusy(() => phone.x("GET", "status"))).status, 200);

  fs.writeFileSync(full, "");
  const own = await notBusy(() => here("sync", GED));
  assert.deepEqual([own.status, own.body.code, fs.realpathSync(own.body.params.where)], [507, "disk.full", fs.realpathSync(root)], "the app on the computer as before");
  assert.ok(own.body.error.includes(own.body.params.where) && own.body.text.includes(own.body.params.where));
  for (const [p, body] of [["sync", GED], ["tasks", { instruction: "Projít zápisy ve Lhotě" }]] as const) {
    const got = await notBusy(() => phone.x("POST", p, body, undefined, asks()));
    assert.deepEqual([got.status, got.body.code, got.body.params], [507, "disk.full", { where: "Lhotákovi ze Lhoty" }], `${p}: ${got.text}`);
    assert.equal(got.body.error, "na disku se složkou Lhotákovi ze Lhoty není místo – uvolnit tam místo a zkusit znovu; nic se neztratilo", p);
    assert.match(got.body.text, /^there is no room left on the disk of Lhotákovi ze Lhoty — /u, p);
    clean(got.text, p);
  }
  fs.rmSync(full);

  // a folder of it that leads out: where to only on the computer
  fs.mkdirSync(outside);
  fs.rmSync(path.join(root, ".strom", "sync"), { recursive: true, force: true });
  fs.symlinkSync(outside, path.join(root, ".strom", "sync"));
  const link = await notBusy(() => here("sync", GED));
  assert.deepEqual([link.status, link.body.code, fs.realpathSync(link.body.params.to)], [400, "research.link", fs.realpathSync(outside)]);
  const told = await notBusy(() => phone.x("POST", "sync", GED, undefined, asks()));
  assert.deepEqual([told.status, told.body.code, told.body.params.to], [400, "research.link", "…"], told.text);
  assert.match(told.body.error, /odkaz/u);
  clean(told.text, "sync through a link");
  clean((await notBusy(() => phone.x("GET", "status"))).text, "status");
});

test("a refusal for a device: the research by its name, other paths as …, what the person wrote as it is", () => {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "strom cesty "));
  const env = { HOME: path.join(dir, "domov"), STROM_CONFIG_DIR: path.join(dir, "nastavení") };
  try {
    for (const name of ["Lhotákovi (2)", "Лгота", "Rodina $& Lhotákova"]) {
      const root = path.join(dir, name.normalize("NFC"));
      fs.mkdirSync(root);
      const tree = { root, name };
      const said = refusalForDevice(
        { error: `no file ${root}/data/a b.json here`, code: "x", text: `${root.normalize("NFD")}: not written`, reason: "open '/Volumes/Záloha Lhota/x'", params: { where: root, to: "/Volumes/Záloha Lhota/x y", n: 3, list: [`${root}2/x`] }, note: "fara /Volumes/Lhota/x, 1750/51", at: `${root}/inputs`, keptAs: ".strom/sync/a.ged", max: 5, none: null },
        tree,
        env,
      );
      assert.deepEqual(said, { error: `no file ${name}/data/a b.json here`, code: "x", text: `${name}: not written`, reason: "open '…'", params: { where: name, to: "…", n: 3, list: ["…"] }, note: "fara /Volumes/Lhota/x, 1750/51", at: `${name}/inputs`, keptAs: ".strom/sync/a.ged", max: 5, none: null });
    }
    // a person's name with strokes in it, as the refusal's own name: no path — what is one beside it stays out
    for (const name of ["/Lhoták/Jan", "Marie /Lhotáková/Lhotská/"]) {
      const mine = { root: path.join(dir, "Лгота"), name: "Лгота" };
      const said = { error: `the name "${name}" in ${mine.root}/x and /Volumes/Lhota/a b`, code: "participant.long-name", text: `"${name}"`, params: { role: "godparent", name, where: "/Volumes/Lhota/a b" } };
      assert.deepEqual(refusalForDevice(said, mine, env), { error: `the name "${name}" in Лгота/x and …`, code: said.code, text: `"${name}"`, params: { role: "godparent", name, where: "…" } });
      assert.deepEqual(refusalForDevice({ ...said, error: `"${name}"` }, undefined, env), { error: `"${name}"`, code: said.code, text: `"${name}"`, params: { role: "godparent", name, where: "…" } });
    }
    assert.deepEqual(refusalForDevice({ error: "no /Volumes/Lhota/Jan", code: "x", params: { name: "/Volumes/Lhota/Jan" } }, undefined, env), { error: "no …", code: "x", params: { name: "…" } });
    // a full disk of another folder of the computer: the research's name all the same; its bytes alone stay
    const tree = { root: path.join(dir, "Лгота"), name: "Лгота" };
    const full = refusalForDevice({ error: "x", code: "disk.full", text: "x", params: { where: "/Volumes/Lhota/sdílené" }, reason: `the disk of ${tree.root} — full`, batch: "B1" }, tree, env);
    assert.deepEqual([full.params, full.batch, full.reason], [{ where: "Лгота" }, "B1", "the disk of Лгота — full"]);
    assert.match(String(full.text), /on the disk of Лгота — /u);
    assert.deepEqual(refusalForDevice({ code: "disk.full", error: "5 bytes needed", params: { need: 5, free: 1 } }, tree, env), { code: "disk.full", error: "5 bytes needed", params: { need: 5, free: 1 } });
    assert.deepEqual(refusalForDevice({ error: `no ${dir}/domov/x y`, code: "x" }, undefined, env), { error: "no …", code: "x" });
    // whose it is not known: the whole path, of a research remembered beside the trees' folder too — in any field
    const beside = path.join(dir, "jinde", "Lhotákovi");
    fs.mkdirSync(env.STROM_CONFIG_DIR, { recursive: true });
    fs.writeFileSync(path.join(env.STROM_CONFIG_DIR, "config.json"), JSON.stringify({ extraTrees: [beside] }));
    assert.deepEqual(refusalForDevice({ error: `no file ${beside}/a b.json`, code: "x", at: `${beside}/inputs`, params: { where: beside } }, undefined, env), { error: "no file …", code: "x", at: "…", params: { where: "…" } });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("every way out of the gateway: a request carried, a file in blocks, an action of its own, what failed said with 200, the status", opts, async (t) => {
  const w = new World();
  const site = await devicesOn(w);
  // a stand-in of the bridge: what it says names folders of the computer
  const TOKEN = crypto.randomBytes(16).toString("hex");
  let root = "";
  const full = () => ({ error: `na disku se složkou ${root} není místo`, code: "disk.full", text: `the disk of ${root}`, params: { where: root } });
  const failed = () => ({ id: "h1", state: "failed", code: "disk.full", params: { where: root } });
  const bridge = http.createServer((req, res) => {
    req.resume();
    req.on("end", () => {
      const p = req.url!.slice(TOKEN.length + 2).split("?")[0]!;
      const [status, body] =
        p === "status" ? [200, { name: "Lhotákovi", reads: [{ id: "r1", state: "failed", error: "not read: /Volumes/Záloha Lhota/x" }, { id: "r2", state: "failed", error: "no name /Lhoták/Jan", params: { name: "/Lhoták/Jan" } }], last: { reasonParams: { to: "/Volumes/Záloha Lhota/y", in: `${root}/x` } } }]
        : p === "handover/jobs/h1" ? [200, failed()]
        : p === "handover/jobs/h2" ? [200, { id: "h2", state: "done", file: "/Lhoták/a b" }]
        : p === "read/r1" ? [200, { id: "r1", state: "failed", error: `no file ${root}/inputs/a b.jpg` }]
        : [507, full()];
      res.writeHead(status as number, { "Content-Type": "application/json; charset=utf-8" }).end(JSON.stringify(body));
    });
  });
  await new Promise<void>((ok) => bridge.listen(0, "127.0.0.1", ok));
  t.after(async () => {
    bridge.closeAllConnections();
    bridge.close();
    await w.run(["phone", "off"]);
    await w.run(["live", "stop"]);
    w.cleanup();
    await site.close();
  });
  await w.withTree("Лгота a Lhotákovi");
  const phone = await pairDevice((await w.ok(["live", "start", "--json"])).json.url as string, site.origin);
  root = deviceTrees(w.env).known[0]!.root;
  await w.ok(["live", "stop"], { cwd: root });
  const { port } = bridge.address() as net.AddressInfo;
  const file = liveFile(root);
  fs.writeFileSync(file, JSON.stringify({ port, token: TOKEN, pid: process.pid, url: `http://127.0.0.1:${port}/${TOKEN}`, started: new Date().toISOString(), root }));
  try {
    const where = { where: "Лгота a Lhotákovi" };
    const asked = { "X-Strom-Ask": crypto.randomUUID() };
    const carried = await phone.x("POST", "sync", GED, undefined, asked);
    assert.deepEqual([carried.status, carried.body.code, carried.body.params], [507, "disk.full", where], carried.text);
    assert.equal(carried.body.text, `there is no room left on the disk of ${where.where} — make room there, then try again; nothing was lost`);
    const blocks = await phone.put(Buffer.from("%PDF-1.4 Lhota"), { meta: { "X-Strom-Name": "lhota.pdf" } });
    assert.deepEqual([blocks.status, blocks.body.code, blocks.body.params], [507, "disk.full", where], blocks.text);
    const own = await phone.x("POST", "device/handover/accept", { file: "a".repeat(64) }, undefined, { "X-Strom-Ask": crypto.randomUUID() });
    assert.deepEqual([own.status, own.body.code, own.body.params], [507, "disk.full", where], own.text);
    assert.deepEqual((await phone.x("GET", "handover/jobs/h1")).body, { id: "h1", state: "failed", code: "disk.full", params: where });
    assert.deepEqual((await phone.x("GET", "handover/jobs/h2")).body, { id: "h2", state: "done", file: "/Lhoták/a b" });
    assert.equal((await phone.x("GET", "read/r1")).body.error, `no file ${where.where}/inputs/a b.jpg`);
    const status = await phone.x("GET", "status");
    assert.deepEqual([status.body.reads[0].error, status.body.last], ["not read: …", { reasonParams: { to: "…" } }], status.text);
    assert.deepEqual([status.body.reads[1].error, status.body.reads[1].params], ["no name /Lhoták/Jan", { name: "/Lhoták/Jan" }]);
    for (const got of [carried, blocks, own, status]) assert.ok(!got.text.includes(root) && !got.text.includes("/Volumes"), got.text);
    // a strom.json nobody can read: whose the refusal is cannot be told, its status and code are the same
    const config = path.join(root, "strom.json");
    const good = fs.readFileSync(config);
    try {
      for (const bad of ["{", "", '{"name": 5}']) {
        fs.writeFileSync(config, bad);
        const unknown = await phone.x("POST", "device");
        assert.deepEqual([unknown.status, unknown.body.code, unknown.body.params], [404, "device.unknown-action", { action: "device" }], `${bad}: ${unknown.text}`);
      }
    } finally {
      fs.writeFileSync(config, good);
    }
  } finally {
    fs.rmSync(file, { force: true });
  }
});
