// What only the person does in the Strom app about a task handed over (spec 201 U1, core/live-handover.ts and
// commands/handoverapp.ts): sealed by the paired app it is done, once for one `ask`; the same said plainly — by curl with
// the address and an Origin, by an agent with everything the app's strom has — is refused and nothing is written. A file
// called off in any of its phases, or whose strom was killed, leaves nothing behind. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, until } from "../helpers.ts";
import { readJob } from "../../src/core/handjobs.ts";
import { TICKET_ENV } from "../../src/core/handkept.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, ask, done, newAsk, ORIGIN, TO, type App } from "./handover-app.helpers.ts";
import { AT, image } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { AI_AGENT: "1", STROM_WORKER: "agent-a" };
/** The research as it was: its history, nothing unsaved, no file and no half of one. */
function untouched(a: App, head: string): void {
  assert.equal(a.head(), head);
  assert.deepEqual(Tree.open(a.w.cwd, a.w.env).uncommitted(), []);
  assert.deepEqual(a.files(), []);
  assert.equal(a.task().state, "open");
}

test("said plainly, whoever says it: 403 and nothing written; an agent with the app's variables: exit 4", opts, async () => {
  const a = await app();
  try {
    const head = a.head();
    const body = await a.hand();
    for (const what of ["hand", "open", "return", "accept", "undo", "again", "take-back", "hand-again", "snooze", "reveal"])
      for (const headers of [{ Origin: ORIGIN }, {}] as Record<string, string>[]) {
        const r = await ask("POST", `${a.url}/handover/${what}`, JSON.stringify({ ...body, handover: "x" }), headers);
        assert.deepEqual([r.status, r.json.code, r.json.pair], [403, "handover.person", "device/here"], what);
        assert.ok(r.json.text);
      }
    // sealed by nobody paired
    const forged = { ...a.envelope("hand", body), d: "dv_aaaaaaaaaaaaaaaa" };
    assert.equal((await ask("POST", `${a.url}/device/x`, JSON.stringify(forged))).status, 401);
    // without a ticket, with one made up, and an agent whatever it has: the strom the bridge runs says no
    for (const env of [{ STROM_FOR_APP: "1" }, { STROM_FOR_APP: "1", [TICKET_ENV]: "a".repeat(43) }, { STROM_FOR_APP: "1", ...AGENT }] as Record<string, string>[]) {
      for (const args of [["make", "hand"], ["make", "again"], ["do", "take-back"], ["do", "snooze"], ["do", "hand-again"]]) {
        const r = await a.w.run(["handover", ...args, "--json"], { env });
        assert.equal(r.code, 4, `${args.join(" ")} ${JSON.stringify(env)}: ${r.out}${r.err}`);
      }
    }
    untouched(a, head);
  } finally {
    await done(a);
  }
});

test("sealed: the file is made and the task handed over, once for one ask; taken back and handed again; put off; shown", opts, async () => {
  const a = await app();
  try {
    const head = a.head();
    const body = await a.hand({ fromName: "Kateřina Lhotáková" });
    // two at once and one more after: one file
    const [one, two] = await Promise.all([a.sealed("hand", body), a.sealed("hand", body)]);
    assert.deepEqual([one.status, two.status, two.json], [202, 202, one.json], JSON.stringify([one, two]));
    const job = await a.job(one.json.job);
    assert.equal(job.state, "done", JSON.stringify(job));
    assert.deepEqual((await a.sealed("hand", body)).json, one.json);
    assert.equal(a.files().length, 1);
    assert.equal(job.file.name.normalize("NFC"), a.files()[0]!.normalize("NFC"));
    const t = a.task();
    assert.deepEqual([t.state, t.handovers![0]!.to, t.handovers!.length, t.handovers![0]!.fromName], ["waiting", TO, 1, "Kateřina Lhotáková"]);
    assert.notEqual(a.head(), head);
    assert.deepEqual(Tree.open(a.w.cwd, a.w.env).uncommitted(), []);
    // the same ask with something else in it is no repeat
    assert.equal((await a.sealed("hand", { ...body, fromName: "" })).status, 400);
    const status = (await a.get("status")).json.handover;
    assert.deepEqual(status.jobs.map((j: any) => [j.id, j.state]), [[one.json.job, "done"]]);
    // handed over already: refused, no job
    const no = await a.sealed("hand", { ...body, ask: newAsk() });
    assert.deepEqual([no.status, no.json.code], [409, "task.handed"], JSON.stringify(no));

    const h = t.handed!.id;
    assert.deepEqual((await a.sealed("reveal", { ask: newAsk(), handover: h })).json, { shown: false }); // (STROM_NO_OPEN)
    const later = await a.sealed("snooze", { ask: newAsk(), handover: h });
    assert.equal(later.status, 200, JSON.stringify(later.json));
    assert.ok(later.json.until);
    const back = { ask: newAsk(), handover: h };
    const taken = await a.sealed("take-back", back);
    assert.deepEqual([taken.status, taken.json.task, taken.json.head], [200, { id: "T0001", state: "open" }, a.head()], JSON.stringify(taken.json));
    assert.equal(taken.json.undo, true);
    const at = a.head();
    assert.deepEqual((await a.sealed("take-back", back)).json, taken.json);
    // another ask of the same: the same result, nothing more written
    assert.equal((await a.sealed("take-back", { ...back, ask: newAsk() })).status, 200);
    assert.equal(a.head(), at);
    const again = await a.sealed("hand-again", { ask: newAsk(), handover: h });
    assert.deepEqual([again.status, again.json.task.state, a.task().handed!.id], [200, "waiting", h], JSON.stringify(again.json));
    // a new file instead of the one handed over
    const anew = await a.sealed("again", { ...(await a.hand({}, `&again=${h}`)), handover: h });
    assert.equal(anew.status, 202, JSON.stringify(anew.json));
    assert.equal((await a.job(anew.json.job)).state, "done");
    assert.equal(a.files().length, 2);
    assert.notEqual(a.task().handed!.id, h);
    assert.deepEqual(Tree.open(a.w.cwd, a.w.env).uncommitted(), []);
    fs.rmSync(path.join(a.desk, a.files()[0]!));
    fs.rmSync(path.join(a.desk, a.files()[0]!));
    const gone = await a.sealed("reveal", { ask: newAsk(), handover: a.task().handed!.id });
    assert.deepEqual([gone.status, gone.json.code], [404, "handover.file-gone"]);
    assert.deepEqual([(await a.sealed("reveal", { ask: newAsk(), handover: "nic" })).status, (await a.sealed("nic", { ask: newAsk() })).status], [404, 404]);
  } finally {
    await done(a);
  }
});

test("what the person has not seen is not handed over: the research changed, a living person in the task, a scan the archive keeps", opts, async () => {
  const a = await app({
    change: (r) => {
      r.M0001 = image("jedna", { recordset: "B0001", image: 5, url: "https://matriky.example.org/5" });
    },
    before: (w) => {
      fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "archives.json"), JSON.stringify({ archives: { "matriky.example.org": { floor: "restricted", floorBy: "person", floorAt: AT } } }));
    },
  });
  try {
    const seen = await a.hand();
    await a.w.ok(["note", "add", "P2", "Kovář v Lhotě."]);
    const head = a.head();
    const moved = await a.sealed("hand", seen);
    assert.deepEqual([moved.status, moved.json.code], [409, "handover.moved"], JSON.stringify(moved.json));
    assert.deepEqual(moved.json.params.preview.bytes, (await a.get("handover/preview?task=T0001&to=person")).json.bytes);
    const living = await a.sealed("hand", await a.hand({ tasks: ["T0007"] }));
    assert.deepEqual([living.status, living.json.code, living.json.params.tasks?.length], [409, "task.hand-living", 1], JSON.stringify(living.json));
    const kept = await a.sealed("hand", await a.hand({ with: ["M0001"] }, "&with=M0001"));
    assert.deepEqual([kept.status, kept.json.code], [403, "handover.locked"], JSON.stringify(kept.json));
    for (const [change, field] of [[{ tasks: [] }, "tasks"], [{ to: { kind: "person", name: " " } }, "to"], [{ expect: {} }, "expect"], [{ drop: ["x"] }, "drop"], [{ ask: "x" }, "ask"]] as const) {
      const r = await a.sealed("hand", { ...seen, ...change });
      assert.deepEqual([r.status, r.json.code, r.json.params?.field], [400, "handover.body", field]);
    }
    untouched(a, head);
    // said to be about her knowingly: it goes, her name not in the file's
    const ok = await a.sealed("hand", await a.hand({ tasks: ["T0007"], aboutLiving: ["T0007"] }));
    assert.equal((await a.job(ok.json.job)).state, "done");
    assert.doesNotMatch(a.files().join(), /Jitk|Vymyšlen/u);
  } finally {
    await done(a);
  }
});

const HOLD = "STROM_TEST_HANDOVER_HOLD";
for (const phase of ["reading", "scans", "saving"] as const)
  test(`called off, and its strom killed, while it is ${phase}: no file, no half of one, the task where it was`, opts, async () => {
    const hold = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "strom-hold-")), "stoj");
    fs.writeFileSync(hold, "");
    const a = await app({ env: { [HOLD]: `${phase}:${hold}` } });
    try {
      const head = a.head();
      const first = await a.sealed("hand", await a.hand());
      assert.equal(first.status, 202, JSON.stringify(first.json));
      await a.job(first.json.job, (j) => j.phase === phase);
      // one file at a time
      const second = await a.sealed("hand", await a.hand());
      assert.deepEqual([second.status, second.json.code, second.json.params?.job], [409, "handover.busy", first.json.job], JSON.stringify(second.json));
      const off = await a.post(`handover/jobs/${first.json.job}/cancel`, {});
      if (phase === "saving") {
        assert.deepEqual([off.status, off.json.code], [409, "handover.too-late"]);
        fs.rmSync(hold);
        assert.equal((await a.job(first.json.job)).state, "done");
        assert.equal(a.files().length, 1);
        assert.equal((await a.sealed("take-back", { ask: newAsk(), handover: a.task().handed!.id })).status, 200);
        a.files().forEach((f) => fs.rmSync(path.join(a.desk, f)));
        fs.writeFileSync(hold, "");
      } else {
        assert.equal(off.status, 200, JSON.stringify(off.json));
        fs.rmSync(hold);
        assert.equal((await a.job(first.json.job)).state, "cancelled");
        // said to be called off at once; its strom stops at the next image and takes its half away
        await until("nothing is left of it", () => a.files().length === 0);
        untouched(a, head);
        fs.writeFileSync(hold, "");
      }
      // killed: settled as it is asked about
      const now = a.head();
      const next = await a.sealed("hand", await a.hand());
      await a.job(next.json.job, (j) => j.phase === phase);
      const { pid } = readJob(Tree.open(a.w.cwd, a.w.env), next.json.job)!;
      process.kill(pid, "SIGKILL");
      const j = await a.job(next.json.job);
      assert.equal(j.state, "failed", JSON.stringify(j));
      untouched(a, now);
      // and the way is free again
      fs.rmSync(hold);
      const last = await a.sealed("hand", await a.hand());
      assert.equal((await a.job(last.json.job)).state, "done");
      assert.equal(a.files().length, 1);
    } finally {
      fs.rmSync(path.dirname(hold), { recursive: true, force: true });
      await done(a);
    }
  });

test("done is said once the research is free: until then the job is at its end, a preview is answered; its strom killed there, it is done all the same", opts, async () => {
  const hold = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "strom-hold-")), "stoj");
  fs.writeFileSync(hold, "");
  const a = await app({ env: { [HOLD]: `written:${hold}` } });
  try {
    const made = await a.sealed("hand", await a.hand());
    assert.equal(made.status, 202, JSON.stringify(made.json));
    const id = made.json.job as string;
    await until("the task is handed over and the research free", () => a.task().handed !== undefined && !fs.existsSync(path.join(a.root, ".strom", "tree.lock")));
    const now = await a.job(id, () => true);
    assert.deepEqual([now.state, now.phase], ["running", "saving"], JSON.stringify(now));
    // (asked once: a busy one is not asked again)
    const next = await ask("GET", `${a.url}/handover/preview?task=T0007&to=person`);
    assert.equal(next.status, 200, JSON.stringify(next.json));
    process.kill(readJob(Tree.open(a.w.cwd, a.w.env), id)!.pid, "SIGKILL");
    const said = await a.job(id);
    assert.deepEqual([said.state, said.phase, said.file.bytes], ["done", "written", fs.statSync(path.join(a.desk, a.files()[0]!)).size], JSON.stringify(said));
  } finally {
    fs.rmSync(path.dirname(hold), { recursive: true, force: true });
    await done(a);
  }
});

test("no agent on this computer: a task is looked at, handed over, made again and taken back as anywhere", opts, async () => {
  const a = await app({ env: { PATH: [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter) } });
  try {
    const status = async () => (await a.get("status")).json;
    const before = await status();
    assert.deepEqual([before.agent, before.handover.decide], [undefined, { own: "human", other: "human" }]);
    const { json: texts } = await a.get("handover/texts?task=T0001&to=person");
    assert.ok(texts.texts.length > 0, JSON.stringify(texts));
    assert.deepEqual((await a.post("handover/texts-read", { task: "T0001", keys: texts.texts.map((x: { key: string }) => x.key) })).json, { unread: 0 });
    const j = await a.job((await a.sealed("hand", await a.hand())).json.job);
    assert.equal(j.state, "done", JSON.stringify(j));
    const h = a.task().handed!.id;
    const waits = (await status()).waiting.map((x: { kind: string; id: string; phase: string }) => [x.kind, x.id, x.phase]);
    assert.deepEqual(waits, [["handed", "T0001", "sent"]]);
    const anew = await a.job((await a.sealed("again", { ...(await a.hand({}, `&again=${h}`)), handover: h })).json.job);
    assert.equal(anew.state, "done", JSON.stringify(anew));
    const back = await a.sealed("take-back", { ask: newAsk(), handover: a.task().handed!.id });
    assert.deepEqual([back.status, a.task().state], [200, "open"], JSON.stringify(back.json));
    assert.deepEqual(Tree.open(a.w.cwd, a.w.env).uncommitted(), []);
  } finally {
    await done(a);
  }
});

test("nobody researches here: no preview, no file; the bridge ends while a file is made: it is made", opts, async () => {
  const a = await app();
  try {
    const body = await a.hand();
    const r = await a.sealed("hand", body);
    await a.w.ok(["live", "stop"]);
    await until("the task is handed over", () => a.task().state === "waiting", { ms: 60_000 });
    assert.equal(a.files().length, 1);
    assert.equal(r.status, 202);
    await a.w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    const { url } = (await a.w.ok(["live", "start", "--json"])).json as { url: string };
    const p = await ask("GET", `${url}/handover/preview?task=T0002&to=person`);
    assert.deepEqual([p.status, p.json.code], [409, "handover.archive"], JSON.stringify(p.json));
    assert.equal((await ask("GET", `${url}/status`)).json.handover, undefined);
  } finally {
    await done(a);
  }
});

test("its strom killed with no bridge there: the next bridge leaves nothing of the file as it starts", opts, async () => {
  const hold = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "strom-hold-")), "stoj");
  fs.writeFileSync(hold, "");
  const a = await app({ env: { [HOLD]: `scans:${hold}` } });
  try {
    const head = a.head();
    const { json } = await a.sealed("hand", await a.hand());
    await a.job(json.job, (j) => j.phase === "scans" && j.done > 0);
    await a.w.ok(["live", "stop"]);
    assert.match(a.files().join(), /\.strom-part$/);
    process.kill(readJob(Tree.open(a.w.cwd, a.w.env), json.job)!.pid, "SIGKILL");
    await a.w.ok(["live", "start", "--json"]);
    await until("nothing is left of it", () => a.files().length === 0, { ms: 60_000 });
    await until("said to have failed", () => readJob(Tree.open(a.w.cwd, a.w.env), json.job)!.state === "failed");
    untouched(a, head);
  } finally {
    fs.rmSync(path.dirname(hold), { recursive: true, force: true });
    await done(a);
  }
});
