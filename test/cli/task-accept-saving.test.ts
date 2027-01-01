// The result of a task taken in while another strom is between its write and its commit (28 Dec 2026: refused with "the
// research holds changes not saved in its history yet" and gone a moment after). A command that locks only while it
// writes (a send of the Strom app written by the bridge, images taken in) lets the lock go and commits under a second
// hold: whoever waits for the lock gets it right in between. Its commit is waited for; what nobody is saving is
// refused at once. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { hasGit, type World } from "../helpers.ts";
import { CUT_WORK, handedWorld, offered, RESULT, untouched } from "./task-accept.helpers.ts";
import type { Tree } from "../../src/core/tree.ts";
import type { Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 120_000 };
const TREE = JSON.stringify(new URL("../../src/core/tree.ts", import.meta.url).href);

/**
 * Another strom that writes a person of its own under the lock, lets it go and saves it `after` ms later under another
 * hold (undefined: never, it ends). Resolves when it has written; `ended` when it is gone.
 */
async function writing(w: World, root: string, after?: number): Promise<{ ended: Promise<void> }> {
  const code = `
    const { Tree } = await import(${TREE});
    const t = Tree.open(process.cwd(), process.env);
    let id;
    t.withTreeLock(() => {
      id = t.allocate("P");
      const at = t.stamp();
      t.put({ id, type: "person", created: at, updated: at, names: [{ type: "birth", given: "Beáta", surname: "Lhotáková" }], sex: "F", events: [], notes: [] }, { op: "person.add", summary: "+" + id });
    });
    process.stdout.write("written\\n");
    ${after === undefined ? "" : `await new Promise((r) => setTimeout(r, ${after}));
    t.withTreeLock(() => t.commit("+" + id, ["data/_counters.json", "data/persons/" + id + ".json", ...t.opsFilesTouched()]));`}`;
  const child = spawn(process.execPath, ["--input-type=module", "-e", code], { cwd: root, env: { ...process.env, ...w.env } as NodeJS.ProcessEnv, stdio: ["ignore", "pipe", "pipe"] });
  let err = "";
  child.stderr.setEncoding("utf8").on("data", (s: string) => (err += s));
  const ended = new Promise<void>((done, fail) => child.on("error", fail).on("close", (c) => (c === 0 ? done() : fail(new Error(err)))));
  await Promise.race([new Promise((done) => child.stdout.once("data", done)), ended]);
  return { ended };
}

const status = (w: World, root: string): string => {
  const r = spawnSync("git", ["status", "--porcelain", "--untracked-files=all", "--", "data"], { cwd: root, encoding: "utf8", env: { ...process.env, ...w.env } as NodeJS.ProcessEnv });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
const beata = (t: Tree): Person[] => t.list<Person>("person").filter((p) => p.names.some((n) => n.given === "Beáta"));

test("another strom has written and saves it a moment later: the result waits for it and is taken in, the command's own lock let go meanwhile", opts, async () => {
  const { w, tree } = await handedWorld("person");
  try {
    const other = await writing(w, tree.root, 1500);
    assert.match(status(w, tree.root), /data\/ops\//u, "written and not saved");
    const r = await w.run(["task", "accept", RESULT.person, "--yes"], { tty: true, cwd: tree.root } as Parameters<World["run"]>[1]);
    assert.equal(r.code, 0, r.out + r.err);
    await other.ended;
    assert.equal(status(w, tree.root), "");
    tree.reread();
    assert.equal(beata(tree).length, 1);
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("the same as the Strom app has it taken in (no lock of a whole command)", opts, async () => {
  const x = await offered(CUT_WORK);
  try {
    const other = await writing(x.w, x.tree.root, 1000);
    x.accept();
    await other.ended;
    assert.equal(status(x.w, x.tree.root), "");
  } finally {
    x.w.cleanup();
  }
});

test("with the research's bridge running and the research read all the while by it and by other stroms, the result is taken in", { ...opts, skip: opts.skip || process.platform === "win32" }, async () => {
  const { w, tree } = await handedWorld("person");
  const at = { cwd: tree.root } as Parameters<World["run"]>[1];
  try {
    const { url } = (await w.ok(["live", "start", "--json"], at)).json as { url: string };
    let over = false;
    let reads = 0;
    const reader = (read: () => Promise<unknown>) => (async () => {
      while (!over) {
        await read();
        reads++;
      }
    })();
    const readers = [reader(async () => (await fetch(`${url}/status`)).text()), reader(async () => (await fetch(`${url}/tree.ged`)).text()), reader(() => w.run(["check"], at)), reader(() => w.run(["task", "list", "--json"], at))];
    const r = await w.run(["task", "accept", RESULT.person, "--yes"], { tty: true, cwd: tree.root } as Parameters<World["run"]>[1]);
    over = true;
    await Promise.all(readers);
    assert.equal(r.code, 0, r.out + r.err);
    assert.ok(reads > 3, "read meanwhile");
    assert.equal(status(w, tree.root), "");
  } finally {
    await w.run(["live", "stop"], at);
    w.cleanup();
  }
});

test("written and left by a strom that ended: refused as before, nothing written; a file changed by hand is not waited for", opts, async () => {
  const x = await offered(CUT_WORK);
  try {
    const { ended } = await writing(x.w, x.tree.root);
    await ended;
    // its log untouched for a while already
    const log = status(x.w, x.tree.root).split("\n").map((l) => l.slice(3)).find((f) => f.startsWith("data/ops/"))!;
    const old = new Date(fs.statSync(path.join(x.tree.root, log)).mtimeMs - 60_000);
    fs.utimesSync(path.join(x.tree.root, log), old, old);
    const from = performance.now();
    untouched(x, () => assert.throws(() => x.accept(), { code: "task.accept-unsaved" }));
    assert.ok(performance.now() - from < 10_000, "refused without the wait"); // (the wait is 15 s)
  } finally {
    x.w.cleanup();
  }
});
