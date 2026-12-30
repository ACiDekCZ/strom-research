// What the end of a session of strom run leaves to a thread beside the next task (commands/afterrun.ts): the tree for
// the Strom app and .strom kept in order. Both held the next task up for tens of seconds on a long research. The files
// are the same as when the run waited for them; a run that ends, is stopped or killed loses none. Made-up names only.

import { mock, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { World, hasGit, readJsonFile, until } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { Settings } from "../../src/core/config.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { appGedOwed, oweAppGed } from "../../src/commands/afterrun.ts";
import { writeTreeGed } from "../../src/commands/output.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const CLI = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
const AGENT = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");

async function research(tasks: string[], mode = "done"): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
  for (const what of tasks) await w.ok(["task", "add", what, "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
  Object.assign(w.env, { STROM_RUNNER_SCRIPT: AGENT, AGENT_MODE: mode });
  return w;
}
const git = (w: World, ...args: string[]) => spawnSync("git", args, { cwd: w.cwd, encoding: "utf8", maxBuffer: 1 << 28 }).stdout;
const file = (w: World, name: string) => path.join(w.cwd, "output", name);
const appGed = (w: World) => fs.readFileSync(file(w, "tree-strom.ged"), "utf8");
const headIn = (text: string) => /^1 _STROM_HEAD (\S+)$/mu.exec(text)?.[1];

/** Both files are those of the research as it is: the standard one the history's, the app's as an export of now writes it. */
function current(w: World): void {
  const text = appGed(w);
  const tree = Tree.open(w.cwd, w.env);
  const out = path.join(w.dir, "again.ged");
  writeTreeGed(tree, { for: "strom", stromVersion: new Settings(w.env, {}).stromVersion(tree.config), out, head: headIn(text)! });
  // (when it was written, to the second: all that may differ)
  const but = (s: string) => s.replace(/^1 (_STROM_ASOF|DATE) .*$/gmu, "1 $1");
  assert.equal(but(text), but(fs.readFileSync(out, "utf8")), "the file for the app is of the research as it is");
  const std = fs.readFileSync(file(w, "tree.ged"), "utf8");
  assert.equal(but(std), but(exportGedcom(tree, { for: "standard" }).text));
  assert.equal(git(w, "show", "HEAD:output/tree.ged"), std, "the history holds the standard file of its state");
  assert.equal(git(w, "status", "--porcelain").trim(), "", "nothing left out of the history");
  assert.equal(appGedOwed(w.cwd), false);
}

function start(w: World, args: string[], env: Record<string, string> = {}): { child: ChildProcess; done: Promise<{ code: number | null; out: string }> } {
  const child = spawn(process.execPath, [CLI, ...args], { cwd: w.cwd, env: { ...w.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  child.stdout!.on("data", (d) => (out += d));
  child.stderr!.on("data", (d) => (out += d));
  return { child, done: new Promise((resolve) => child.on("close", (code) => resolve({ code, out }))) };
}

test("the next task begins while the thread of the one before still works; at the end both files are the research's as it is", opts, async () => {
  const w = await research(["Křest Jana", "Oddavky rodičů"]);
  try {
    const run = await w.ok(["run", "--agent", "script", "--max", "2", "--json"], { env: { STROM_TEST_AFTER_MS: "4000" } });
    const ids = run.json.sessions.map((s: { session: string }) => s.session) as string[];
    assert.equal(ids.length, 2, run.out);
    const log = (id: string) => fs.readFileSync(path.join(w.cwd, ".strom", "runs", `${id}.log`), "utf8");
    const took = (id: string, head: string) => Number(new RegExp(`^\\[strom\\] ${head}: (\\d+(?:\\.\\d+)?) s`, "mu").exec(log(id))?.[1]);
    const beside = took(ids[0]!, "beside the next task");
    assert.ok(beside >= 4, log(ids[0]!));
    assert.match(log(ids[0]!), /beside the next task: .* · gedcom for the app \d+\.\d+ s · tidy \d+\.\d+ s/u);
    assert.ok(took(ids[0]!, "after the session") + took(ids[1]!, "between sessions") < beside, `the next task waited: ${log(ids[0]!)}${log(ids[1]!)}`);
    assert.doesNotMatch(run.out + run.err, /beside the next task/u, "the log only");
    current(w);
    // of the commit before the session's own, as ever: what the file holds is never older than what it says
    assert.equal(headIn(appGed(w)), git(w, "rev-parse", "HEAD~1").trim());
    assert.equal((await w.run(["check"])).code, 0);
    assert.equal((await w.run(["verify"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("a run whose thread cannot start does it itself, its log says so", opts, async () => {
  const w = await research(["Křest Jana", "Oddavky rodičů"]);
  try {
    const run = await w.ok(["run", "--agent", "script", "--max", "2", "--json"], { env: { STROM_TEST_NO_AFTER_THREAD: "1" } });
    const log = fs.readFileSync(path.join(w.cwd, ".strom", "runs", `${run.json.sessions[0].session}.log`), "utf8");
    assert.match(log, /its thread did not do what follows a session \(.+\): done by the run itself/u);
    current(w);
  } finally {
    w.cleanup();
  }
});

test("the tree for the app that cannot be written is said at the run's end and in its exit code; written after all by the next session, nothing is", opts, async () => {
  const w = await research(["Křest Jana", "Oddavky rodičů", "Úmrtí děda"]);
  w.env.STROM_LANG = "cs";
  const write = fs.openSync;
  /** No room on the disk for the tree for the app, the first `times` times it is written (here: not on a thread). */
  const full = (times: number) => {
    let left = times;
    return mock.method(fs, "openSync", function (this: unknown, f: fs.PathLike, ...rest: unknown[]) {
      if (String(f).includes("tree-strom.ged.") && left-- > 0) throw Object.assign(new Error(`ENOSPC: no space left on device, open '${String(f)}'`), { code: "ENOSPC", path: String(f), syscall: "open" });
      return (write as (...a: unknown[]) => number).call(this, f, ...rest);
    });
  };
  const env = { STROM_TEST_NO_AFTER_THREAD: "1" };
  try {
    let m = full(1);
    try {
      const run = await w.run(["run", "--agent", "script", "--max", "2", "--json"], { env });
      assert.equal(m.mock.callCount() > 0, true);
      assert.equal(run.code, 0, run.out + run.err);
      current(w);
    } finally {
      m.mock.restore();
    }
    const before = appGed(w);
    m = full(Infinity);
    try {
      const run = await w.run(["run", "--agent", "script", "--max", "1"], { env });
      assert.equal(run.code, 1, run.out + run.err);
      assert.match(run.err, /na disku se složkou .* není místo/u);
      assert.match(run.out, /■ N\d+ /u, "the session itself is done");
    } finally {
      m.mock.restore();
    }
    // the file before whole, owed; its session committed; the run said to have ended with an error
    assert.equal(appGed(w), before);
    assert.equal(appGedOwed(w.cwd), true);
    assert.equal(git(w, "status", "--porcelain").trim(), "");
    const ends = fs.readdirSync(path.join(w.cwd, ".strom", "runs")).filter((f) => f.endsWith(".end.json")).map((f) => readJsonFile(path.join(w.cwd, ".strom", "runs", f)) as { at: string; why: string });
    assert.equal(ends.sort((a, b) => a.at.localeCompare(b.at)).at(-1)!.why, "error");
    // the next run, with nothing to do, makes it
    await w.run(["run", "--agent", "script", "--max", "1"]);
    current(w);
  } finally {
    w.cleanup();
  }
});

test("another error of the tree for the app, on its thread: said the same way", opts, async () => {
  const w = await research(["Křest Jana"]);
  try {
    // a folder in the place of the file
    fs.mkdirSync(path.join(file(w, "tree-strom.ged"), "x"), { recursive: true });
    const run = await w.run(["run", "--agent", "script", "--max", "1", "--json"]);
    assert.equal(run.json.code, "fs.folder", run.out + run.err);
    assert.notEqual(run.code, 0);
    assert.match(run.out, /tree-strom\.ged/u);
    assert.equal(appGedOwed(w.cwd), true);
  } finally {
    w.cleanup();
  }
});

test("a run stopped while the thread works waits for it; one killed owes the file, the next run writes it and clears what was left", { ...opts, skip: !hasGit || process.platform === "win32" }, async () => {
  const w = await research(["Křest Jana", "Oddavky rodičů", "Úmrtí děda"]);
  try {
    const closed = () => Tree.open(w.cwd, w.env).list("session").filter((s) => (s as { state?: string }).state === "closed").length;
    // stopped (Ctrl-C, a closed terminal) with the first session over, its thread at work
    const one = start(w, ["run", "--agent", "script", "--max", "1", "--json"], { STROM_TEST_AFTER_MS: "4000" });
    await until("the first session committed", () => appGedOwed(w.cwd) && git(w, "log", "-1", "--format=%s").includes("tree-strom.ged"), { ms: 90_000 });
    assert.equal(fs.existsSync(file(w, "tree-strom.ged")), false, "not written yet");
    one.child.kill("SIGTERM");
    const ended = await one.done;
    assert.equal(one.child.signalCode, null, ended.out);
    current(w);

    // killed: the history is whole, the file for the app is the one before — and owed
    const before = appGed(w);
    const n = closed();
    const two = start(w, ["run", "--agent", "script", "--max", "1", "--json"], { STROM_TEST_AFTER_MS: "60000" });
    await until("the second session committed", () => closed() > n && appGedOwed(w.cwd) && git(w, "log", "-1", "--format=%s").includes("tree-strom.ged"), { ms: 90_000 });
    two.child.kill("SIGKILL");
    await two.done;
    assert.equal(appGed(w), before);
    assert.equal(appGedOwed(w.cwd), true);
    assert.equal(git(w, "show", "HEAD:output/tree.ged"), fs.readFileSync(file(w, "tree.ged"), "utf8"));
    // a half of a killed strom's; one of a strom at work now
    const half = file(w, `.tree-strom.ged.${two.child.pid}.0a1b2c3d.tmp`);
    const live = file(w, `.tree-strom.ged.${process.pid}.0a1b2c3d.tmp`);
    for (const f of [half, live]) fs.writeFileSync(f, "0 HEAD\n");

    // the next run makes it, even when it has nothing to do
    for (const t of Tree.open(w.cwd, w.env).list("task")) if ((t as { state?: string }).state === "open") await w.ok(["task", "drop", t.id, "--reason", "zkouška"]);
    await w.run(["run", "--agent", "script", "--max", "1", "--json"]);
    assert.equal(fs.existsSync(half), false);
    assert.equal(fs.existsSync(live), true);
    fs.rmSync(live);
    assert.notEqual(appGed(w), before);
    assert.equal(appGedOwed(w.cwd), false);
  } finally {
    w.cleanup();
  }
});

test("beside the bridge: it gives the tree meanwhile, the run's files are current, the research whole", opts, async () => {
  const w = await research(["Křest Jana", "Oddavky rodičů"]);
  try {
    w.env.STROM_LIVE_POLL_MS = "100";
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const get = (what: string) =>
        new Promise<{ status: number; text: string }>((resolve, reject) =>
          http.get(`${url}${what}`, { agent: false, headers: { Origin: "https://beta.stromapp.info" } }, (res) => {
            let text = "";
            res.setEncoding("utf8").on("data", (d) => (text += d)).on("end", () => resolve({ status: res.statusCode ?? 0, text }));
          }).on("error", reject));
      const run = start(w, ["run", "--agent", "script", "--max", "2", "--json"], { STROM_TEST_AFTER_MS: "1000" });
      let over = false;
      void run.done.then(() => (over = true));
      let given = 0;
      while (!over) {
        const ged = await get("/tree.ged");
        if (ged.status === 200) {
          assert.match(ged.text, /^0 TRLR\s*$/mu);
          given++;
        } else assert.ok([202, 503].includes(ged.status), `${ged.status} ${ged.text.slice(0, 200)}`);
        await new Promise((r) => setTimeout(r, 200));
      }
      const { code, out } = await run.done;
      assert.equal(code, 0, out);
      assert.ok(given > 0, "the bridge gave the tree while the run worked");
    } finally {
      await w.run(["live", "stop"]);
    }
    current(w);
    assert.equal((await w.run(["check"])).code, 0);
    assert.equal((await w.run(["verify"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("a research whose settings ask for no file for the app owes none", opts, async () => {
  const w = await research(["Křest Jana"]);
  try {
    await w.ok(["config", "set", "gedcom.for", "standard"]);
    await w.ok(["run", "--agent", "script", "--max", "1", "--json"]);
    assert.equal(fs.existsSync(file(w, "tree-strom.ged")), false);
    assert.ok(fs.existsSync(file(w, "tree.ged")));
    assert.equal(appGedOwed(w.cwd), false);
    // one owed from before the setting changed is not made either
    oweAppGed(w.cwd);
    await w.run(["run", "--agent", "script", "--max", "1", "--json"]);
    assert.equal(fs.existsSync(file(w, "tree-strom.ged")), false);
  } finally {
    w.cleanup();
  }
});
