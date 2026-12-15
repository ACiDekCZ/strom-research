// K076 (Windows): a bridge that ended with the computer leaves its number in live.json, and after the next start of
// Windows a program of the system gets it (found: Explorer). strom then said the bridge runs, started none, and
// `strom live stop` would have ended that program for good. Windows is asked what runs under the number (a stand-in
// answers here, STROM_TEST_WIN_PROCESS: the test runs on any system): another program's number is no bridge — the bridge
// started again at the address the app follows, a stop sends that program nothing and only removes the note, said in
// live.log. A real bridge (node.exe, `live serve`, started no later than its note) is still told for one.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { World, hasGit } from "../helpers.ts";

type Info = { pid: number; port: number; token: string; url: string; started: string };

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** A port free now (the address of the bridge that ended with the computer). */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => resolve(port));
    });
  });
}

/** Explorer: a process running under the number the bridge's note names. */
async function program(): Promise<ChildProcess> {
  const c = spawn(process.execPath, ["-e", "setInterval(()=>{},1000)"], { stdio: "ignore" });
  for (let i = 0; i < 200 && !(c.pid && alive(c.pid)); i++) await new Promise((r) => setTimeout(r, 25));
  assert.ok(c.pid && alive(c.pid), "the stand-in program runs");
  return c;
}

const STARTED = "2026-11-18T11:00:00.000Z";
const TOKEN = "0123456789abcdef0123456789abcdef";
const EXPLORER = { name: "explorer.exe", command: "C:\\WINDOWS\\Explorer.EXE", created: Date.parse(STARTED) + 86_400_000 };

/** The notes a bridge that ended with the computer left: live.json and live-last.json naming its number, its address. */
function leftNotes(root: string, pid: number, port: number): void {
  const real = fs.realpathSync.native(root);
  const note = { port, token: TOKEN, pid, url: `http://127.0.0.1:${port}/${TOKEN}`, started: STARTED, version: "1.43.0", root: real };
  fs.writeFileSync(path.join(root, ".strom", "live.json"), JSON.stringify(note));
  fs.writeFileSync(path.join(root, ".strom", "live-last.json"), JSON.stringify({ port, token: TOKEN, pid, started: STARTED, root: real }));
}

test("Windows, the bridge's number Explorer's now: no bridge said, live stop sends it nothing (its note removed, said in live.log), live start starts the bridge at its address", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  const table = path.join(w.dir, "windows.json");
  const env = { STROM_TEST_WIN_PROCESS: table };
  // (strom runs in this process: what it reads of Windows is read from this process's environment)
  process.env.STROM_TEST_WIN_PROCESS = table;
  const explorer = await program();
  const pid = explorer.pid!;
  const log = () => fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8");
  const liveJson = path.join(w.cwd, ".strom", "live.json");
  try {
    const port = await freePort();
    fs.writeFileSync(table, JSON.stringify({ [pid]: EXPLORER }));
    leftNotes(w.cwd, pid, port);

    // not said to run (it did: "the bridge runs", nothing started, the app never connected)
    assert.equal((await w.ok(["live", "--json"], { env })).json.running, false);
    assert.ok(alive(pid));

    // strom live stop: Explorer sent nothing, never ended — only the note removed, said so
    const stopped = await w.ok(["live", "stop", "--json"], { env });
    assert.equal(stopped.json.how, "none");
    assert.equal(stopped.json.stopped, false);
    await new Promise((r) => setTimeout(r, 300));
    assert.ok(alive(pid), "the program with the bridge's number runs on");
    assert.equal(explorer.exitCode, null);
    assert.equal(explorer.signalCode, null, "no signal sent to it");
    assert.equal(fs.existsSync(liveJson), false, "the note removed");
    assert.match(log(), new RegExp(`the process ${pid} live.json names is no bridge \\(another program got its number after the bridge ended\\): not ended, its note removed`));
    assert.equal(fs.existsSync(path.join(w.cwd, ".strom", "live-stop.json")), false, "nothing asked of it");

    // strom live start: the bridge started at the address it had (the app following it goes on)
    leftNotes(w.cwd, pid, port);
    const info = (await w.ok(["live", "start", "--json"], { env })).json as Info;
    try {
      assert.notEqual(info.pid, pid, "a bridge of its own, not the program's number");
      assert.equal(info.port, port, "at the port it had");
      assert.equal(info.token, TOKEN, "with the secret the app was given");
      assert.ok(alive(pid), "the program runs on");
      assert.equal(explorer.signalCode, null);
      const status = await fetch(`${info.url}/status`);
      assert.equal(status.status, 200, "the app's address answers");
      await status.arrayBuffer();

      // the real bridge still told for one: node.exe saying live serve, started no later than its note
      const BRIDGE = { name: "node.exe", command: `"C:\\Program Files\\nodejs\\node.exe" "C:\\Strom\\app\\dist\\cli.js" live serve`, created: Date.parse(info.started) - 1500 };
      fs.writeFileSync(table, JSON.stringify({ [pid]: EXPLORER, [info.pid]: BRIDGE }));
      const running = await w.ok(["live", "--json"], { env });
      assert.equal(running.json.running, true);
      assert.equal(running.json.pid, info.pid);
      // another process of node.exe that started after the bridge's note: not it
      fs.writeFileSync(table, JSON.stringify({ [pid]: EXPLORER, [info.pid]: { ...BRIDGE, created: Date.parse(info.started) + 60_000 } }));
      assert.equal((await w.ok(["live", "--json"], { env })).json.running, false);
      // Windows not to be asked: as before, a live process of the number is the bridge
      fs.writeFileSync(table, JSON.stringify({ fail: true }));
      assert.equal((await w.ok(["live", "--json"], { env })).json.running, true);
      fs.writeFileSync(table, JSON.stringify({ [pid]: EXPLORER, [info.pid]: BRIDGE }));
      assert.equal((await w.ok(["live", "stop", "--json"], { env })).json.how, "stopped", "the real bridge ended as it should");
      // (started from this process, it is reaped here a moment later)
      for (let i = 0; i < 200 && alive(info.pid); i++) await new Promise((r) => setTimeout(r, 25));
      assert.equal(alive(info.pid), false);
    } finally {
      if (alive(info.pid)) process.kill(info.pid, "SIGKILL");
    }
    assert.ok(alive(pid), "the program with the old number never ended");
  } finally {
    await w.run(["live", "stop"]);
    delete process.env.STROM_TEST_WIN_PROCESS;
    explorer.kill("SIGKILL");
    w.cleanup();
  }
});

test("Windows, a bridge that ended without a word and Explorer has its number: a session's start (reviveLive) starts it again at its address", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  const table = path.join(w.dir, "windows.json");
  const env = { STROM_TEST_WIN_PROCESS: table };
  const explorer = await program();
  const pid = explorer.pid!;
  try {
    const port = await freePort();
    fs.writeFileSync(table, JSON.stringify({ [pid]: EXPLORER }));
    leftNotes(w.cwd, pid, port);
    // (the import used in the process that runs it, as main and strom session start do)
    const code = `const m = await import(process.argv[1]); const i = m.reviveLive(process.argv[2], process.env); process.stdout.write(JSON.stringify(i ?? null))`;
    const live = fileURLToPath(new URL("../../src/core/live.ts", import.meta.url));
    const out = await new Promise<string>((resolve, reject) => {
      const c = spawn(process.execPath, ["--input-type=module", "-e", code, live, w.cwd], { env: { ...process.env, ...w.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
      let o = "";
      let e = "";
      c.stdout.on("data", (d) => (o += d));
      c.stderr.on("data", (d) => (e += d));
      c.on("exit", (code) => (code === 0 ? resolve(o) : reject(new Error(e))));
    });
    const info = JSON.parse(out) as Info | null;
    assert.ok(info, "started again");
    try {
      assert.notEqual(info.pid, pid);
      assert.equal(info.port, port, "at its address");
      assert.ok(alive(pid), "the program runs on");
      assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8"), new RegExp(`the bridge ${pid} ended without a word: started again`));
    } finally {
      await w.run(["live", "stop"]);
      if (alive(info.pid)) process.kill(info.pid, "SIGKILL");
    }
  } finally {
    explorer.kill("SIGKILL");
    w.cleanup();
  }
});

test("Windows, a bridge's beat of a moment ago: strom live tells the bridge without asking the system — an old beat proves nothing, Windows asked as before", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree();
  const table = path.join(w.dir, "windows.json");
  const beats = path.join(w.dir, "beats");
  // (one beat a test long: what it writes into the beat stays as written)
  const env = { STROM_TEST_WIN_PROCESS: table, STROM_TEST_BEAT_DIR: beats, STROM_TEST_BEAT_MS: "600000" };
  // (strom runs in this process: what it reads of Windows and of the beats is read from this process's environment)
  process.env.STROM_TEST_WIN_PROCESS = table;
  process.env.STROM_TEST_BEAT_DIR = beats;
  fs.writeFileSync(table, JSON.stringify({ fail: true }));
  let info: Info | undefined;
  try {
    info = (await w.ok(["live", "start", "--json"], { env })).json as Info;
    const file = path.join(beats, `${info.pid}.json`);
    for (let i = 0; i < 200 && !fs.existsSync(file); i++) await new Promise((r) => setTimeout(r, 25));
    const beat = JSON.parse(fs.readFileSync(file, "utf8")) as { pid: number; root: string; started: string; at: number };
    assert.equal(beat.pid, info.pid);
    assert.equal(beat.started, info.started);
    assert.equal(beat.root, fs.realpathSync(w.cwd));
    // Windows would say another program has the number now: never asked — the beat tells the bridge
    fs.writeFileSync(table, JSON.stringify({ [info.pid]: EXPLORER }));
    const running = await w.ok(["live", "--json"], { env });
    assert.equal(running.json.running, true);
    assert.equal(running.json.pid, info.pid);
    // the bridge stopped beating long ago: the system asked, as K076
    fs.writeFileSync(file, JSON.stringify({ ...beat, at: Date.now() - 60_000 }));
    assert.equal((await w.ok(["live", "--json"], { env })).json.running, false);
    // another tree's beat of that number, or of another start: no proof either
    fs.writeFileSync(file, JSON.stringify({ ...beat, root: path.join(w.dir, "jinde"), at: Date.now() }));
    assert.equal((await w.ok(["live", "--json"], { env })).json.running, false);
    fs.writeFileSync(file, JSON.stringify({ ...beat, started: "2026-11-18T11:00:00.000Z", at: Date.now() }));
    assert.equal((await w.ok(["live", "--json"], { env })).json.running, false);
    // ended: its beat taken away (the system not to be asked: asked to end through its stop file)
    fs.writeFileSync(table, JSON.stringify({ fail: true }));
    await w.ok(["live", "stop", "--json"], { env });
    for (let i = 0; i < 200 && fs.existsSync(file); i++) await new Promise((r) => setTimeout(r, 25));
    assert.equal(fs.existsSync(file), false, "the beat gone with the bridge");
  } finally {
    await w.run(["live", "stop"], { env });
    delete process.env.STROM_TEST_WIN_PROCESS;
    delete process.env.STROM_TEST_BEAT_DIR;
    if (info && alive(info.pid)) process.kill(info.pid, "SIGKILL");
    w.cleanup();
  }
});
