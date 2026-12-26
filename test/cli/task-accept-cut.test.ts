// A result being taken in, ended in the middle of its writes (spec 201 U5b): whichever file it was at, the next command
// finds the research with the whole result in it or with nothing of it, nothing wrong with it, no number of there
// anywhere, and the same file taken again brings nothing twice. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { hasGit } from "../helpers.ts";
import { CUT_WORK, offered, type Offered } from "./task-accept.helpers.ts";
import { RECORD_TYPES, type AnyRecord, type Family, type Person, type RecordType, type Task } from "../../src/core/model.ts";
import { theirsIn } from "../../src/core/tasknumbers.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit, timeout: 300_000 };
const HERE = import.meta.dirname;
const url = (rel: string): string => JSON.stringify(new URL(rel, `file://${HERE.replaceAll("\\", "/")}/`).href);

/** Taken in by a process of its own, killed before its `at`-th file is put in place; "commit": before it is saved in git. */
function accept(x: Offered, at: number | "commit"): { killed: boolean; file: string } {
  const code = `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    // the helpers of the tests give a process a home of its own
    const env = { ...process.env };
    const { Tree } = await import(${url("../../src/core/tree.ts")});
    const { acceptResult } = await import(${url("../../src/core/taskaccept.ts")});
    const { cameOf, CUT_WORK } = await import(${url("task-accept.helpers.ts")});
    const real = fs.renameSync;
    const at = ${JSON.stringify(at)};
    let n = 0;
    const end = (what) => { fs.writeSync(1, String(what)); process.kill(process.pid, "SIGKILL"); };
    const tree = Tree.open(process.cwd(), env);
    const read = (t) => cameOf(t, "T0001", "other", CUT_WORK);
    const { m } = read(tree);
    fs.renameSync = (a, b) => { if (++n === at) end(b); return real(a, b); };
    syncBuiltinESMExports();
    acceptResult(tree, { manifest: m, read, shared: ${JSON.stringify(x.shared)}, commit: () => { if (at === "commit") end(at); tree.commit("taken in"); } });`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: x.tree.root, env: { ...process.env, ...x.w.env } as NodeJS.ProcessEnv, encoding: "utf8" });
  const killed = r.stdout !== "";
  assert.ok(killed || r.status === 0, r.stderr);
  return { killed, file: r.stdout.replaceAll("\\", "/") };
}

/** Whether the whole result is there; false: nothing of it. Anything between is an error. */
function whole(x: Offered, where: string): boolean {
  const t = Tree.open(x.tree.root, x.w.env);
  const task = t.get<Task>("T0001")!;
  const ids = task.handovers![0]!.results?.[0]?.ids;
  const state = [t.list<Person>("person").filter((p) => p.names[0]!.given === "Prokop").length, t.get<Family>("F0001")!.children.length, fs.existsSync(path.join(t.root, "notes", "čtení.md")), task.state, t.list("session").length];
  assert.deepEqual(state, ids ? [1, 2, true, "done", 1] : [0, 1, false, "waiting", 0], where);
  for (const type of Object.keys(RECORD_TYPES) as RecordType[]) for (const r of t.list<AnyRecord>(type)) if (r.type !== "task") assert.deepEqual(theirsIn(r), [], `${where}: ${r.id}`);
  if (ids) assert.equal(t.get<Person>(ids.P900001!)!.events[0]!.citations[0]!.source, ids.S900001);
  return !!ids;
}

/** Another command after it: a write that goes through, and nothing wrong with the research. */
async function after(x: Offered, where: string): Promise<void> {
  for (const command of [["event", "add", "P0020", "OCCU", "--value", "kovář"], ["verify"]]) {
    const r = await x.w.run(command);
    assert.equal(r.code, 0, `${where}, ${command[0]}: ${r.out}${r.err}`);
  }
}

test("killed before any of its files, or before it is saved: all of it or nothing, and it can be taken again", opts, async () => {
  const ends = new Set<boolean>();
  const places = new Set<string>();
  let finished = false;
  for (let n = 1; !finished; n++) {
    // the last round, once every file was tried: killed before its commit
    let x = await offered(CUT_WORK);
    try {
      let r = accept(x, n);
      if (!r.killed) {
        assert.ok(whole(x, "not killed"));
        finished = true;
        x.w.cleanup();
        x = await offered(CUT_WORK);
        r = accept(x, "commit");
        assert.ok(r.killed);
      }
      places.add(path.posix.basename(path.posix.dirname(r.file)));
      await after(x, r.file);
      ends.add(whole(x, r.file));
      // whole and not in the history yet: a look says so, never that the file is damaged
      if (whole(x, r.file)) assert.throws(() => x.plan(), { code: "task.accept-cut" }, r.file);
      x.accept();
      assert.ok(x.plan().again, r.file);
      assert.ok(whole(x, `${r.file}, again`));
    } finally {
      x.w.cleanup();
    }
  }
  assert.equal(ends.size, 2, "both ends were met");
  for (const p of ["persons", "tasks", "sessions", "notes"]) assert.ok(places.has(p), `${p} in ${[...places].join(" ")}`);
});
