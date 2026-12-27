// A task somebody sent, opened in the Strom app (spec 201 U9, core/live-handover.ts and commands/handoverapp.ts): the
// person's own act, by the bridge of whichever research runs, which itself stays as it was; the same file once more is
// the same research; called off in any phase, or its strom killed, nothing of it is left — no folder, no image, no word
// of the hand-over. The packages of format 1 (test/fixtures/task-pack/), made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, until } from "../helpers.ts";
import { HAND_IN, handInFile } from "../../src/core/handin.ts";
import { readJob } from "../../src/core/handjobs.ts";
import { TICKET_ENV } from "../../src/core/handkept.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, ask, done, HOLD, holding, newAsk, ORIGIN, putAside, recipient, researchOf, type App } from "./handover-app.helpers.ts";
import { changed, FORMAT_1 } from "./task-open.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const PACK = fs.readFileSync(path.join(FORMAT_1, "person.zip"));
const shared = (a: App): string => path.join(a.w.home, "shared");
const under = (dir: string): string[] => (fs.existsSync(dir) ? (fs.readdirSync(dir, { recursive: true }) as string[]).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort() : []);

/** All a founding writes outside the research that opens it: the trees, the shared images, the settings' hand-overs. */
const around = (a: App) => ({
  trees: fs.readdirSync(path.dirname(a.root)).sort(),
  media: under(path.join(shared(a), "media")),
  words: under(path.join(a.w.env.STROM_CONFIG_DIR!, "handovers")).filter((f) => !f.startsWith("used") && !f.includes("lock")),
  head: a.head(),
  loose: Tree.open(a.root, a.w.env).uncommitted(),
});

test("opened once: a research of its own beside; the one asked stays as it was; again it is the same research", opts, async () => {
  const a = await recipient();
  const leaves = () => fs.readFileSync(path.join(a.w.env.STROM_CONFIG_DIR!, "archives.json"), "utf8");
  try {
    const before = { ...around(a), leaves: leaves() };
    const body = { ask: newAsk(), file: await putAside(a, PACK) };
    const [one, two] = await Promise.all([a.sealed("open", body), a.sealed("open", body)]);
    assert.deepEqual([one.status, two.status, two.json], [202, 202, one.json], JSON.stringify([one, two]));
    const job = await a.job(one.json.job);
    assert.deepEqual([job.state, job.kind, job.tasks, job.phase, job.file], ["done", "open", ["T0001"], "written", undefined], JSON.stringify(job));
    assert.equal(job.research.already, false);
    const root = researchOf(a, job.research.id);
    assert.equal(path.basename(root), job.research.name);
    const small = Tree.open(root, a.w.env);
    assert.equal(small.config.handover!.task, "T0001");
    assert.deepEqual(small.uncommitted(), []);
    // the instructions of the agent are of this computer's folders; no agent ran, no archive was let
    assert.ok(fs.existsSync(path.join(root, "CLAUDE.md")) || fs.existsSync(path.join(root, "AGENTS.md")));
    assert.deepEqual(small.list("session"), []);
    assert.equal(leaves(), before.leaves);
    const after = around(a);
    assert.deepEqual([after.head, after.loose, after.trees.length], [before.head, [], before.trees.length + 1]);
    assert.deepEqual(after.trees.filter((n) => n.startsWith(".")), []);
    // the research a terminal works on stays the one chosen
    assert.equal(JSON.stringify((await a.w.ok(["trees", "--json"])).json).includes(".strom-task-"), false);
    // the same ask; another ask of the same file
    assert.deepEqual((await a.sealed("open", body)).json, one.json);
    const again = await a.job((await a.sealed("open", { ...body, ask: newAsk() })).json.job);
    assert.deepEqual([again.state, again.research], ["done", { ...job.research, already: true }], JSON.stringify(again));
    assert.deepEqual(around(a), after);
    assert.equal((await a.sealed("open", { ...body, file: "f".repeat(64) })).status, 400); // the ask was given to another request
    // by the bridge of the small research too
    const b = await a.at(root);
    const third = await b.job((await b.sealed("open", { ...body, ask: newAsk() })).json.job);
    assert.deepEqual(third.research, { ...job.research, already: true });
    // nothing of the word that proves a result, nor of a folder, in what the bridge says
    const token = Tree.open(root, a.w.env).config.handover!.id;
    const said = JSON.stringify([job, again, third, one.json, (await b.get("status")).json.handover]);
    const word = JSON.parse(fs.readFileSync(path.join(a.w.env.STROM_CONFIG_DIR!, "handovers", `${token}.json`), "utf8")).token as string;
    for (const never of [word, a.w.home, path.dirname(root)]) assert.ok(!said.includes(never), never);
  } finally {
    await done(a);
  }
});

test("what is not opened, each by its code: not there, another content under its hash, no package, a result, one of a newer strom, handed over from here", opts, async () => {
  const a = await recipient();
  const at = (sha: string) => a.sealed("open", { ask: newAsk(), file: sha });
  try {
    const before = around(a);
    for (const body of [{ file: "x" }, {}, { file: 7 }]) {
      const r = await a.sealed("open", { ask: newAsk(), ...body });
      assert.deepEqual([r.status, r.json.code, r.json.params?.field], [400, "handover.body", "file"], JSON.stringify(r.json));
    }
    assert.deepEqual([(await at("a".repeat(64))).status, (await at("a".repeat(64))).json.code], [404, "handover.file-gone"]);
    // whoever writes into the folder: what is opened is what the person saw
    const sha = await putAside(a, PACK);
    fs.writeFileSync(handInFile(shared(a), sha), changed(path.join(a.w.dir, "jiný.zip"), "person", (p) => void (p.of("P0001").notes = ["podstrčeno"])) && fs.readFileSync(path.join(a.w.dir, "jiný.zip")));
    const swapped = await at(sha);
    assert.deepEqual([swapped.status, swapped.json.code], [404, "handover.file-gone"], JSON.stringify(swapped.json));
    assert.deepEqual(under(path.join(shared(a), HAND_IN)).filter((f) => f.endsWith(".zip")), []);
    const newer = changed(path.join(a.w.dir, "novější.zip"), "person", (p) => void Object.assign(p.manifest, { format: 99, minFormat: 99 }));
    for (const [file, status, code] of [
      [fs.readFileSync(newer), 409, "handover.newer"],
      [fs.readFileSync(path.join(FORMAT_1, "result-person.zip")), 400, "handover.body"],
    ] as const) {
      const r = await at(await putAside(a, file));
      assert.deepEqual([r.status, r.json.code], [status, code], JSON.stringify(r.json));
    }
    assert.deepEqual(around(a), before);
  } finally {
    await done(a);
  }
  const own = await app();
  try {
    const job = await own.job((await own.sealed("hand", await own.hand())).json.job);
    const head = own.head();
    const r = await own.sealed("open", { ask: newAsk(), file: await putAside(own, fs.readFileSync(path.join(own.desk, own.files()[0]!))) });
    assert.deepEqual([r.status, r.json.code, r.json.params?.task], [409, "handover.own", "T0001"], JSON.stringify(r.json));
    assert.deepEqual([own.head(), job.state], [head, "done"]);
  } finally {
    await done(own);
  }
});

test("said plainly, or by an agent with everything the app's strom has: refused, nothing opened", opts, async () => {
  const a = await recipient();
  try {
    const before = around(a);
    const file = await putAside(a, PACK);
    for (const headers of [{ Origin: ORIGIN }, {}] as Record<string, string>[]) {
      const r = await ask("POST", `${a.url}/handover/open`, JSON.stringify({ ask: newAsk(), file }), headers);
      assert.deepEqual([r.status, r.json.code, r.json.pair], [403, "handover.person", "device/here"]);
      assert.match(r.json.error, /strom unpack/);
    }
    for (const env of [{ STROM_FOR_APP: "1" }, { STROM_FOR_APP: "1", [TICKET_ENV]: "a".repeat(32) }, { STROM_FOR_APP: "1", AI_AGENT: "1", STROM_WORKER: "agent-a" }] as Record<string, string>[])
      for (const act of ["open", "return"]) assert.equal((await a.w.run(["handover", "make", act, "--json"], { env })).code, 4, `${act} ${JSON.stringify(env)}`);
    assert.deepEqual(around(a), before);
  } finally {
    await done(a);
  }
});

for (const phase of ["reading", "scans", "saving"] as const)
  test(`called off, and its strom killed, while it is ${phase}: nothing of the research, its images, its word`, opts, async () => {
    const hold = holding();
    const a = await recipient({ env: { [HOLD]: `${phase}:${hold.file}` } });
    try {
      const before = around(a);
      const file = await putAside(a, PACK);
      const open = async () => {
        const r = await a.sealed("open", { ask: newAsk(), file });
        assert.equal(r.status, 202, JSON.stringify(r.json));
        await a.job(r.json.job, (j) => j.phase === phase && (phase !== "scans" || j.done > 0));
        return r.json.job as string;
      };
      if (phase !== "saving") {
        const job = await open();
        const second = await a.sealed("open", { ask: newAsk(), file });
        assert.deepEqual([second.status, second.json.code, second.json.params?.job], [409, "handover.busy", job]);
        assert.equal((await a.post(`handover/jobs/${job}/cancel`, {})).status, 200);
        hold.down();
        assert.equal((await a.job(job)).state, "cancelled");
        await until("nothing is left of it", () => JSON.stringify(around(a)) === JSON.stringify(before), { state: () => around(a) });
        hold.up();
      }
      // killed: settled as it is asked about
      const killed = await open();
      if (phase === "saving") assert.deepEqual([(await a.post(`handover/jobs/${killed}/cancel`, {})).json.code], ["handover.too-late"]);
      process.kill(readJob(Tree.open(a.root, a.w.env), killed)!.pid, "SIGKILL");
      const j = await a.job(killed);
      assert.deepEqual([j.state, j.code], ["failed", "handover.interrupted"], JSON.stringify(j));
      assert.deepEqual(around(a), before);
      // and the way is free: opened whole, once
      hold.down();
      const last = await a.job((await a.sealed("open", { ask: newAsk(), file })).json.job);
      assert.deepEqual([last.state, last.research?.already], ["done", false], JSON.stringify(last));
      assert.equal(around(a).trees.length, before.trees.length + 1);
    } finally {
      hold.end();
      await done(a);
    }
  });

test("the bridge ends while a task is being opened: it is opened, once", opts, async () => {
  const hold = holding();
  const a = await recipient({ env: { [HOLD]: `scans:${hold.file}` } });
  try {
    const before = around(a);
    const file = await putAside(a, PACK);
    const { json } = await a.sealed("open", { ask: newAsk(), file });
    await a.job(json.job, (j) => j.phase === "scans");
    await a.w.ok(["live", "stop"]);
    hold.down();
    const now = () => readJob(Tree.open(a.root, a.w.env), json.job)!;
    await until("opened", () => now().state === "done", { ms: 60_000, state: now });
    const b = await a.at(a.root);
    const again = await b.job((await b.sealed("open", { ask: newAsk(), file })).json.job);
    assert.equal(again.research.already, true);
    assert.equal(around(a).trees.length, before.trees.length + 1);
  } finally {
    hold.end();
    await done(a);
  }
});
