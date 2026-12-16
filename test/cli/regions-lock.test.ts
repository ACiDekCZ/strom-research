// A frame drawn in the Strom app while an agent closes its session (1216): the close held the whole research for its
// tidy (48–79 s in a large research), the app's write of the frames waited for it (31 s, the app's limit is 30 s). The
// order kept beside the research now comes after the close's commit, the tree let go — and in a session of strom run
// not at all: the run tidies, fills the queue from the frontier and raises the tasks of history, houses and places
// itself after the session. A test's tidy made slow (STROM_TEST_TIDY_MS, the sources only) stands for the large
// research. Real processes; synthetic data (made-up names, diacritics).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { World, hasGit, until } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Input, Session } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const CLI = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
const AGENT_SCRIPT = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");
const APP = "https://beta.stromapp.info";
const images = path.join(import.meta.dirname, "..", "fixtures", "images");
/** How long the test's tidy lasts: far longer than a write of frames may take, on a busy machine too. */
const SLOW_TIDY_MS = 30_000;
/**
 * The budget of a write of frames beside the closing session (a strom of its own started for it): half the tidy — a
 * machine at its heaviest took 8 s; waiting for the lock it would take the whole tidy.
 */
const QUICK_MS = SLOW_TIDY_MS / 2;

function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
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
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

function strom(w: World, args: string[], env: Record<string, string> = {}): { child: ChildProcess; done: Promise<{ code: number; out: string; err: string }> } {
  const child = spawn(process.execPath, [CLI, ...args], { cwd: w.cwd, env: { ...w.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  let err = "";
  child.stdout!.on("data", (d) => (out += d));
  child.stderr!.on("data", (d) => (err += d));
  return { child, done: new Promise((resolve) => child.on("close", (code) => resolve({ code: code ?? 1, out, err }))) };
}

/** A research of the Lhotáks: one person, a photo of the wedding, one task. */
async function research(w: World): Promise<{ person: string; photo: string; task: string }> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  const person = (await w.ok(["person", "add", "Ozubec /Lhoták/", "--json"])).json.person.id as string;
  const box = path.join(w.dir, "krabice-fotek");
  fs.mkdirSync(box, { recursive: true });
  fs.copyFileSync(path.join(images, "s0001.jpg"), path.join(box, "svatba Lhoťáků.jpg"));
  const photo = ((await w.ok(["intake", path.join(box, "svatba Lhoťáků.jpg"), "--person", person, "--json"])).json.inputs as { id: string }[])[0]!.id;
  const task = (await w.ok(["task", "add", "Křest Ozubce", "--level", "locate", "--where", "Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", person, "--json"])).json.task.id as string;
  return { person, photo, task };
}

test("a frame drawn while the agent closes its session: written in moments, the tidy of the close after its commit (the research let go)", opts, async () => {
  const w = new World();
  try {
    const r = await research(w);
    const note = path.join(w.dir, "tidy-note.txt");
    const agent = { CLAUDECODE: "1" };
    const session = ((await w.ok(["session", "start", r.task, "--json"], { env: agent })).json.session as { id: string }).id;

    w.env.STROM_LIVE_POLL_MS = "100";
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const file = ((await request(`${url}/material`)).body.files as any[]).find((f) => f.id === r.photo);
      assert.ok(file, "the photo in the material");
      const base = file.regionsVersion ?? "";

      // the agent closes its session; its tidy lasts long (a large research)
      const close = strom(w, ["session", "close", session, "--continue", "--summary", "křest nenalezen v Lhotě 1880–1890", "--next", "oddavky rodičů", "--reason", "matrika čeká na archiv"], {
        ...agent,
        STROM_TEST_TIDY_MS: String(SLOW_TIDY_MS),
        STROM_TEST_TIDY_NOTE: note,
      });
      await until("the close tidies", () => fs.existsSync(note) || close.child.exitCode !== null, { ms: 60_000 });
      if (!fs.existsSync(note)) {
        const said = await close.done;
        assert.fail(`the close ended before its tidy (${said.code}): ${said.err}${said.out}`);
      }
      assert.match(fs.readFileSync(note, "utf8"), /session close/u);
      assert.equal(close.child.exitCode, null, "the close still at its tidy");
      // its session closed and committed before the tidy
      assert.equal(Tree.open(w.cwd, w.env).get<Session>(session)!.state, "closed");

      // the person draws a frame and names the person in it: written while the close still tidies
      const started = performance.now();
      const wrote = await request(`${url}/material/regions`, "POST", { id: r.photo, regions: [{ x: 0.1, y: 0.1, w: 0.12, h: 0.14, kind: "person", personId: r.person }], base });
      const took = performance.now() - started;
      assert.equal(wrote.status, 200, JSON.stringify(wrote.body));
      assert.equal(wrote.body.changed, true);
      assert.ok(took < QUICK_MS, `the frame written in ${Math.round(took)} ms (the close's tidy lasts ${SLOW_TIDY_MS} ms)`);
      assert.equal(close.child.exitCode, null, "written while the close still tidied — not after it");
      const regions = Tree.open(w.cwd, w.env).get<Input>(r.photo)!.regions ?? [];
      assert.deepEqual(regions.map((x) => [x.kind, x.personId, x.by, x.state]), [["person", r.person, "user", "confirmed"]]);

      const closed = await close.done;
      assert.equal(closed.code, 0, closed.err + closed.out);
      assert.match(closed.out, /closed/u);
    } finally {
      await w.run(["live", "stop"]);
    }
    assert.equal((await w.run(["check"])).code, 0);
    const v = await w.run(["verify"]);
    assert.equal(v.code, 0, v.out + v.err);
  } finally {
    w.cleanup();
  }
});

test("a session of strom run: its close leaves the tidy to the run (once, after the session), never under the tree's lock", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const note = path.join(w.dir, "tidy-note.txt");
    Object.assign(w.env, { STROM_RUNNER_SCRIPT: AGENT_SCRIPT, AGENT_MODE: "done", STROM_TEST_TIDY_NOTE: note });
    const run = await strom(w, ["run", "--agent", "script", "--max", "1", "--json"]).done;
    assert.equal(run.code, 0, run.err + run.out);
    const sessions = JSON.parse(run.out).sessions as { session: string; task: string }[];
    assert.equal(sessions.length, 1);
    const s = Tree.open(w.cwd, w.env).get<Session>(sessions[0]!.session)!;
    assert.equal(s.state, "closed");
    const tidies = fs.readFileSync(note, "utf8").trim().split("\n");
    assert.ok(!tidies.some((l) => /session close/u.test(l)), `the agent's close tidied: ${tidies.join(" | ")}`);
    assert.ok(tidies.some((l) => /^\d+ run( |$)/u.test(l)), `the run tidied after the session: ${tidies.join(" | ")}`);
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});
