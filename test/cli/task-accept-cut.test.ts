// A result being taken in, ended in the middle of its writes (spec 201 U5b): whichever file it was at, the next command
// finds the research with the whole result in it or with nothing of it, nothing wrong with it, no number of there
// anywhere, and the same file taken again brings nothing twice. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { hasGit } from "../helpers.ts";
import * as helpers from "./task-accept.helpers.ts";
import { fact, offered, type Offered } from "./task-accept.helpers.ts";
import { RECORD_TYPES, type AnyRecord, type Conflict, type Family, type Person, type RecordType, type Task } from "../../src/core/model.ts";
import { theirsIn } from "../../src/core/tasknumbers.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit, timeout: 300_000 };
const HERE = import.meta.dirname;
const url = (rel: string): string => JSON.stringify(new URL(rel, `file://${HERE.replaceAll("\\", "/")}/`).href);

/** A work of the helpers, and what the research shows of it: with nothing of it written, with all of it. */
interface Cut {
  name: "CUT_WORK" | "CUT_DECIDED";
  take?: "all";
  look(t: Tree): unknown[];
  none: unknown[];
  all: unknown[];
  /** The folders of the files it writes. */
  places: string[];
}
const found: Cut = {
  name: "CUT_WORK",
  look: (t) => [t.list<Person>("person").filter((p) => p.names[0]!.given === "Prokop").length, t.get<Family>("F0001")!.children.length, fs.existsSync(path.join(t.root, "notes", "čtení.md"))],
  none: [0, 1, false],
  all: [1, 2, true],
  places: ["persons", "tasks", "sessions", "notes"],
};
/** A value changed, a task, a conflict, a note at a record; the person's own value and the fact to be taken back as they were. */
const decided: Cut = {
  name: "CUT_DECIDED",
  take: "all",
  look: (t) => {
    const p = t.get<Person>("P0003")!;
    return [fact(t, "P0002").date, fact(t, "P0002").citations.length, t.list("task").length, t.list<Conflict>("conflict").map((c) => c.edit?.date), p.notes.length, fact(t, "P0003").date, p.events.filter((e) => !e.retracted).length];
  },
  none: ["1820", 0, 8, [], 0, "1825", 2],
  all: ["1821", 1, 9, ["1826"], 1, "1825", 2],
  places: ["persons", "tasks", "sessions", "conflicts", "sources"],
};

/** Taken in by a process of its own, killed before its `at`-th file is put in place; "commit": before it is saved in git. */
async function accept(x: Offered, c: Cut, at: number | "commit"): Promise<{ killed: boolean; file: string }> {
  const code = `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    // the helpers of the tests give a process a home of its own
    const env = { ...process.env };
    const { Tree } = await import(${url("../../src/core/tree.ts")});
    const { acceptResult } = await import(${url("../../src/core/taskaccept.ts")});
    const { cameOf, ${c.name}: work } = await import(${url("task-accept.helpers.ts")});
    const real = fs.renameSync;
    const at = ${JSON.stringify(at)};
    let n = 0;
    const end = (what) => { fs.writeSync(1, String(what)); process.kill(process.pid, "SIGKILL"); };
    const tree = Tree.open(process.cwd(), env);
    const read = (t) => cameOf(t, "T0001", "other", work);
    const { m } = read(tree);
    fs.renameSync = (a, b) => { if (++n === at) end(b); return real(a, b); };
    syncBuiltinESMExports();
    acceptResult(tree, { ...${JSON.stringify(c.take ? { take: c.take } : {})}, manifest: m, read, shared: ${JSON.stringify(x.shared)}, commit: () => { if (at === "commit") end(at); tree.commit("taken in"); } });`;
  const child = spawn(process.execPath, ["--input-type=module", "-e", code], { cwd: x.tree.root, env: { ...process.env, ...x.w.env } as NodeJS.ProcessEnv, stdio: ["ignore", "pipe", "pipe"] });
  let [out, err] = ["", ""];
  child.stdout.setEncoding("utf8").on("data", (s: string) => (out += s));
  child.stderr.setEncoding("utf8").on("data", (s: string) => (err += s));
  const status = await new Promise<number | null>((done, fail) => child.on("error", fail).on("close", done));
  assert.ok(out !== "" || status === 0, err);
  return { killed: out !== "", file: out.replaceAll("\\", "/") };
}

/** Whether the whole result is there; false: nothing of it. Anything between is an error. */
function whole(x: Offered, c: Cut, where: string): boolean {
  const t = Tree.open(x.tree.root, x.w.env);
  const task = t.get<Task>("T0001")!;
  const ids = task.handovers![0]!.results?.[0]?.ids;
  assert.deepEqual([...c.look(t), task.state, t.list("session").length], ids ? [...c.all, "done", 1] : [...c.none, "waiting", 0], where);
  for (const type of Object.keys(RECORD_TYPES) as RecordType[]) for (const r of t.list<AnyRecord>(type)) if (r.type !== "task") assert.deepEqual(theirsIn(r), [], `${where}: ${r.id}`);
  if (ids) assert.equal((ids.P900001 ? t.get<Person>(ids.P900001)!.events[0]! : fact(t, "P0002")).citations[0]!.source, ids.S900001);
  return !!ids;
}

/** Another command after it: a write that goes through, and nothing wrong with the research. */
async function after(x: Offered, where: string): Promise<void> {
  for (const command of [["event", "add", "P0020", "OCCU", "--value", "kovář"], ["verify"]]) {
    const r = await x.w.run(command);
    assert.equal(r.code, 0, `${where}, ${command[0]}: ${r.out}${r.err}`);
  }
}

/** One round: killed there, looked at, taken in again. `whole` undefined: it wrote fewer files, nothing killed it. */
async function round(c: Cut, at: number | "commit"): Promise<{ place: string; whole: boolean | undefined }> {
  const x = await offered(helpers[c.name]);
  const again = (): void => void x.accept({}, c.take ? { take: c.take } : {});
  try {
    const r = await accept(x, c, at);
    if (!r.killed) {
      assert.ok(whole(x, c, "not killed"));
      return { place: "", whole: undefined };
    }
    await after(x, r.file);
    const is = whole(x, c, r.file);
    // whole and not in the history yet: a look says so, never that the file is damaged
    if (is) assert.throws(() => x.plan(), { code: "task.accept-cut" }, r.file);
    again();
    assert.ok(x.plan().again, r.file);
    assert.ok(whole(x, c, `${r.file}, again`));
    // said once more: nothing of it twice
    if (c.take) {
      again();
      assert.ok(whole(x, c, `${r.file}, once more`));
    }
    return { place: path.posix.basename(path.posix.dirname(r.file)), whole: is };
  } finally {
    x.w.cleanup();
  }
}

/** Rounds at once: each starts processes of its own. */
const AT_ONCE = 4;

for (const [what, c] of [["what comes together", found], ["what the person said yes to, a conflict, a task and a note among it", decided]] as const)
  test(`killed before any of its files, or before it is saved: all of it or nothing, and it can be taken again — ${what}`, opts, async () => {
    const done: Awaited<ReturnType<typeof round>>[] = [];
    for (let n = 1; !done.some((r) => r.whole === undefined); n += AT_ONCE) done.push(...(await Promise.all(Array.from({ length: AT_ONCE }, (_, i) => round(c, n + i)))));
    done.push(await round(c, "commit"));
    assert.equal(done.at(-1)!.whole, true);
    assert.equal(new Set(done.map((r) => r.whole).filter((w) => w !== undefined)).size, 2, "both ends were met");
    const places = new Set(done.map((r) => r.place));
    for (const p of c.places) assert.ok(places.has(p), `${p} in ${[...places].join(" ")}`);
  });
