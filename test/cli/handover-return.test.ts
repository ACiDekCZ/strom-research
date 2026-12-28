// The result of a task somebody sent, returned in the Strom app (spec 201 U9, K2.1, K3.7): what would go said first — all
// of it, and what is new since the last result —, then one file, once for one `ask`; whether the task is done is the
// person's to say; called off or its strom killed, neither a file nor a word of it. And the whole way between two
// computers through their bridges: handed over, opened, worked on, returned unfinished and done. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, until } from "../helpers.ts";
import { readJob } from "../../src/core/handjobs.ts";
import { acquireLock } from "../../src/core/lock.ts";
import { issueTicket, TICKET_ENV } from "../../src/core/handkept.ts";
import type { AnyRecord, Person } from "../../src/core/model.ts";
import type { TaskResultManifest } from "../../src/core/taskresult.ts";
import { Tree } from "../../src/core/tree.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { app, ask, done, HOLD, holding, newAsk, ORIGIN, openedFrom, putAside, recipient, type App, type Said } from "./handover-app.helpers.ts";
import { AT, event, person, source, type Raw } from "./task-cut.helpers.ts";
import { FORMAT_1 } from "./task-open.helpers.ts";
import { found, get, put, scan, type SmallTree } from "./task-small.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const JITKA = person("Jitka", "Lhotáková", "F", undefined, undefined, { events: [event("E900009", "BIRT", "1990")] });
const LEFT = "Chybí matrika oddaných 1861–1870.";

const small = (env?: Record<string, string>): Promise<App> => recipient({ ...(env ? { env } : {}) }).then((a) => openedFrom(a, fs.readFileSync(path.join(FORMAT_1, "person.zip"))));
const work = (b: App): SmallTree => ({ shared: path.join(b.w.home, "shared"), tree: () => Tree.open(b.root, b.w.env) });
const session = (n: number, summary: string, next: string): Record<string, Raw> => ({ [`N90000${n}`]: { task: "T0001", state: "closed", started: AT, ended: AT.replace(/^2/u, String(n + 2)), summary, ...(next ? { next } : {}), by: "main", notes: [] } });

const read = (b: App, name: string) => {
  const file = path.join(b.desk, name);
  const entry = (n: string) => JSON.parse(readEntry(file, readZip(file).find((e) => e.name === n)!).toString("utf8"));
  return { m: entry("strom-task.json") as TaskResultManifest, records: entry("records.json") as AnyRecord[] };
};
const preview = async (b: App, q = ""): Promise<Said> => {
  const r = await b.get(`handover/return/preview${q}`);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  return r.json;
};
const back = (b: App, said: Said, more: Said = {}) => b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0001", ...said }], ...more });
const kept = (b: App) => ({ head: b.head(), files: b.files(), loose: Tree.open(b.root, b.w.env).uncommitted(), returned: Tree.open(b.root, b.w.env).config.handover!.returned });

test("returned unfinished, then done: the preview says all of it and what is new; the person says whether it is done; the same twice is one file", opts, async () => {
  const b = await small();
  try {
    const none = await preview(b);
    assert.deepEqual([none.can, none.n, none.nothing, none.prev, none.for, none.living], [true, 1, true, undefined, "person", 0], JSON.stringify(none));
    found(work(b));
    put(work(b), session(1, "Půl knihy projito.", "Od obrázku 40."));
    const p = await preview(b, "?tasks=T0001");
    assert.deepEqual([p.n, p.nothing, p.done, p.left, p.summary, p.unused, p.sincePrev], [1, false, false, "Od obrázku 40.", "Půl knihy projito.", 1, undefined], JSON.stringify(p));
    assert.deepEqual(p.counts, { sources: 1, scans: 1, people: 0, factsAdded: 1, factsChanged: 0, found: 0, notFound: 1, otherNew: 0, otherChanged: 0, removed: 0, notes: 0 });
    assert.deepEqual(p.examples.map((e: Said) => [e.kind, e.id]), [["source", "S900001"], ["fact", "E900001"], ["search", "Q900001"], ["scan", "M900001"]], JSON.stringify(p.examples));
    assert.match(p.examples[1].title, /1820/);

    const body = { ask: newAsk(), tasks: [{ id: "T0001", done: false, left: LEFT }], state: p.state };
    const [one, two] = await Promise.all([b.sealed("return", body), b.sealed("return", body)]);
    assert.deepEqual([one.status, two.status, two.json], [202, 202, one.json], JSON.stringify([one, two]));
    const job = await b.job(one.json.job);
    assert.deepEqual([job.state, job.kind, job.file?.here, b.files().length], ["done", "return", true, 1], JSON.stringify(job));
    assert.match(job.file.name.normalize("NFC"), /^T0001 \p{L}+ 1 \d{4}-\d{2}-\d{2}\.zip$/u);
    const first = read(b, job.file.name);
    assert.deepEqual([first.m.result.id, first.m.result.seq, first.m.result.finished, first.m.result.left], [job.result, 1, false, LEFT]);
    // all that is in the file was said
    assert.equal(first.records.length, 4, first.records.map((r) => r.id).join());
    assert.deepEqual(kept(b).loose, []);
    assert.deepEqual((await b.sealed("return", body)).json, one.json);
    assert.equal(b.files().length, 1);
    assert.deepEqual((await b.sealed("reveal", { ask: newAsk(), result: job.result })).json, { shown: false }); // (STROM_NO_OPEN)

    // nothing since: the words the person said are kept, and the same is no other result
    const same = await preview(b);
    assert.deepEqual([same.n, same.nothing, same.prev.n, same.done, same.left], [2, true, 1, false, LEFT], JSON.stringify(same));
    const at = kept(b);
    const no = await back(b, { done: false, left: LEFT });
    assert.deepEqual([no.status, no.json.code, no.json.params?.n], [409, "handover.nothing", "1"], JSON.stringify(no.json));
    assert.deepEqual(kept(b), at);

    // done now, by the person's word alone; then more is found
    const fin = await b.job((await back(b, { done: true })).json.job);
    assert.deepEqual([fin.state, read(b, fin.file.name).m.result], ["done", { id: fin.result, seq: 2, finished: true, summary: "Půl knihy projito.", left: "" }], JSON.stringify(fin));
    put(work(b), { S900002: source("Oddavky Matěje", { recordset: "B0001", media: ["M900003"] }), M900003: scan(work(b), "druhý sken", { image: 9 }), ...session(2, "Kniha projita.", "") });
    const more = await preview(b);
    assert.deepEqual([more.n, more.prev.n, more.nothing, more.counts.sources, more.counts.scans], [3, 2, false, 2, 2], JSON.stringify(more));
    assert.deepEqual([more.sincePrev.sources, more.sincePrev.scans, more.sincePrev.factsAdded, more.sincePrev.notFound], [1, 1, 0, 0], JSON.stringify(more.sincePrev));
    // what is new in it alone, not what went before
    assert.deepEqual(more.examples.map((e: Said) => e.id), ["S900002", "M900003"], JSON.stringify(more.examples));
    fs.rmSync(path.join(b.desk, job.file.name));
    const gone = await b.sealed("reveal", { ask: newAsk(), result: job.result });
    assert.deepEqual([gone.status, gone.json.code], [404, "handover.file-gone"]);
  } finally {
    await done(b);
  }
});

// (a job says `done` while its strom still holds the research: what is asked in that moment is told busy, and asked again)
test("the research still being written as the result is read: busy, with when to ask again; the same asked again is answered once it is free", opts, async () => {
  const b = await small();
  try {
    const free = acquireLock(path.join(b.root, ".strom", "tree.lock"), { owner: "strom main" });
    let later: NodeJS.Timeout | undefined;
    try {
      const busy = await ask("GET", `${b.url}/handover/return/preview`);
      assert.deepEqual([busy.status, busy.json.code, busy.json.retry, busy.json.holding], [503, "research.busy", 5, "strom"], JSON.stringify(busy.json));
      let held = true;
      later = setTimeout(() => ((held = false), free()), 700);
      const p = await preview(b);
      assert.deepEqual([held, p.can, p.n], [false, true, 1], JSON.stringify(p));
    } finally {
      clearTimeout(later);
      free();
    }
  } finally {
    await done(b);
  }
});

test("what is not returned, each by its code: somebody at work, another task, no words of what is left, changed since it was read, no small research", opts, async () => {
  const b = await small();
  try {
    found(work(b));
    const p = await preview(b);
    const at = kept(b);
    for (const [said, field] of [[{ done: false }, "left"], [{ done: false, left: "  " }, "left"], [{ done: false, left: "x".repeat(2001) }, "left"], [{ left: "x" }, "done"], [{ done: true, id: "nic" }, "tasks"]] as const) {
      const r = await back(b, said);
      assert.deepEqual([r.status, r.json.code, r.json.params?.field], [400, "handover.body", field], JSON.stringify(r.json));
    }
    assert.deepEqual([(await b.get("handover/return/preview?tasks=x")).status, (await b.sealed("reveal", { ask: newAsk(), result: "a/b" })).status], [400, 400]);
    for (const r of [await back(b, { id: "T0002", done: true }), await b.get("handover/return/preview?tasks=T0002")]) assert.deepEqual([r.status, r.json.code], [404, "handover.none"], JSON.stringify(r.json));
    // plainly, whoever says it
    for (const headers of [{ Origin: ORIGIN }, {}] as Record<string, string>[]) {
      const r = await ask("POST", `${b.url}/handover/return`, JSON.stringify({ ask: newAsk(), tasks: [{ id: "T0001", done: true }] }), headers);
      assert.deepEqual([r.status, r.json.code], [403, "handover.person"]);
      assert.match(r.json.error, /strom task return/);
    }
    assert.deepEqual(kept(b), at);

    // found meanwhile somebody who may be living: not what the person read of; the preview says so
    put(work(b), { P900001: JITKA });
    const moved = await back(b, { done: true }, { state: p.state });
    assert.deepEqual([moved.status, moved.json.code, moved.json.params?.preview?.living, moved.json.params?.preview?.counts?.people], [409, "handover.moved", 1, 1], JSON.stringify(moved.json));
    assert.deepEqual([p.living, p.counts.people, b.files()], [0, 0, []]);

    // an agent at work: said, and not returned
    await b.w.ok(["session", "start", "T0001"], { cwd: b.root });
    const busy = await preview(b);
    assert.deepEqual([busy.can, busy.code], [false, "task.return-session"], JSON.stringify(busy));
    const no = await back(b, { done: true });
    assert.deepEqual([no.status, no.json.code], [409, "task.return-session"], JSON.stringify(no.json));
    assert.deepEqual(b.files(), []);
  } finally {
    await done(b);
  }
  const a = await app();
  try {
    for (const r of [await a.get("handover/return/preview"), await back(a, { done: true })]) assert.deepEqual([r.status, r.json.code], [404, "handover.none"], JSON.stringify(r.json));
  } finally {
    await done(a);
  }
});

for (const phase of ["reading", "scans", "saving"] as const)
  test(`called off, and its strom killed, while the result is ${phase}: no file, no half of one, no word of it`, opts, async () => {
    const hold = holding();
    hold.down();
    const b = await small({ [HOLD]: `${phase}:${hold.file}` });
    try {
      found(work(b));
      hold.up();
      const before = kept(b);
      const start = async () => {
        const r = await back(b, { done: false, left: LEFT });
        assert.equal(r.status, 202, JSON.stringify(r.json));
        await b.job(r.json.job, (j) => j.phase === phase);
        return r.json.job as string;
      };
      if (phase !== "saving") {
        const job = await start();
        assert.equal((await back(b, { done: true })).json.code, "handover.busy");
        assert.equal((await b.post(`handover/jobs/${job}/cancel`, {})).status, 200);
        hold.down();
        await until("nothing is left of it", () => b.files().length === 0);
        assert.deepEqual([(await b.job(job)).state, kept(b)], ["cancelled", before]);
        hold.up();
      }
      const killed = await start();
      process.kill(readJob(Tree.open(b.root, b.w.env), killed)!.pid, "SIGKILL");
      const j = await b.job(killed);
      assert.deepEqual([j.state, j.code, kept(b)], ["failed", "handover.interrupted", before], JSON.stringify(j));
      hold.down();
      const last = await b.job((await back(b, { done: false, left: LEFT })).json.job);
      assert.deepEqual([last.state, b.files().length, kept(b).returned!.seq], ["done", 1, 1], JSON.stringify(last));
    } finally {
      hold.end();
      await done(b);
    }
  });

test("changed while the file is made: nothing goes, nothing is remembered", opts, async () => {
  const hold = holding();
  hold.down();
  const b = await small({ [HOLD]: `scans:${hold.file}` });
  try {
    found(work(b));
    hold.up();
    const { json } = await back(b, { done: true });
    await b.job(json.job, (j) => j.phase === "scans" && j.done > 0);
    put(work(b), { P900001: JITKA });
    const at = b.head();
    hold.down();
    const j = await b.job(json.job);
    assert.deepEqual([j.state, j.code, b.files(), b.head(), kept(b).returned], ["failed", "handover.moved", [], at, undefined], JSON.stringify(j));
  } finally {
    hold.end();
    await done(b);
  }
});

test("the whole way between two computers through their bridges: handed over, opened, returned unfinished, then done; each result is read where the task came from", opts, async () => {
  const [a, there] = await Promise.all([app(), recipient()]);
  try {
    const handed = await a.job((await a.sealed("hand", await a.hand({ fromName: "Kateřina Lhotáková" }))).json.job);
    const b = await openedFrom(there, fs.readFileSync(path.join(a.desk, a.files()[0]!)));
    assert.equal((await preview(b)).to, "Kateřina Lhotáková");
    found(work(b));
    const p = get<Person>(work(b), "P0001");
    put(work(b), { P0001: { ...p, notes: [...p.notes, { at: AT, by: "main", text: "V knize Lhoty není." }] } as unknown as Raw });
    for (const [said, n, left] of [[{ done: false, left: LEFT }, 1, LEFT], [{ done: true }, 2, ""]] as const) {
      const job = await b.job((await back(b, said)).json.job);
      assert.equal(job.state, "done", JSON.stringify(job));
      const { m } = read(b, job.file.name);
      assert.deepEqual([m.handover.id, m.result.seq, m.result.finished, m.result.left], [handed.handover, n, said.done, left]);
      // what whoever handed it over is told of the file
      const sha = await putAside(a, fs.readFileSync(path.join(b.desk, job.file.name)));
      const got = (await a.get(`handover/files/${sha}`)).json;
      assert.deepEqual([got.kind, got.tasks?.[0]?.id], ["result", "T0001"], JSON.stringify(got));
    }
    assert.equal(b.files().length, 2);
  } finally {
    await Promise.all([done(a), done(there)]);
  }
});

test("an agent that writes into .strom: a job, a file's place and a ticket of its own making are none; nothing of the person's is taken away or shown", opts, async () => {
  const b = await small();
  try {
    found(work(b));
    for (const [act, body] of [["return", { ask: newAsk(), tasks: [{ id: "T0001", done: true }] }], ["reveal", { ask: newAsk(), result: "x" }]] as const) {
      const r = await b.post(`handover/${act}`, body);
      assert.deepEqual([r.status, r.json.code, r.json.pair], [403, "handover.person", "device/here"], act);
    }
    const job = await b.job((await back(b, { done: true })).json.job);
    const real = path.join(b.desk, job.file.name);
    const theirs = path.join(b.desk, "Dopis Jitky.zip");
    fs.copyFileSync(real, theirs); // (even a package of the same result, under a name of the person's)
    const before = kept(b);
    const dir = path.join(b.root, ".strom", "handover");
    const change = (file: string, how: (v: Said) => void) => {
      const v = JSON.parse(fs.readFileSync(file, "utf8")) as Said;
      how(v);
      fs.writeFileSync(file, JSON.stringify(v));
    };
    /** Every place of the real file said in a record of strom's: another one. */
    const swap = (v: unknown): unknown => (typeof v === "string" ? v.replaceAll(real, theirs) : Array.isArray(v) ? v.map(swap) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v);

    // the job run again from its start by a strom long dead, its file the person's: cleaning up after it takes nothing away
    change(path.join(dir, "jobs", `${job.id}.json`), (v) => {
      const said = JSON.stringify(v);
      Object.assign(v, swap(v));
      assert.notEqual(JSON.stringify(v), said, "the place of the file is in the record");
      const at = (v.state ? v : Object.values(v).find((x) => (x as Said)?.state)) as Said;
      Object.assign(at, { state: "running", phase: "scans", pid: 999_999_999, beat: 1, result: job.result });
    });
    // where the result was put: another file
    const places = (fs.readdirSync(dir, { recursive: true }) as string[]).map((f) => path.join(dir, f)).filter((f) => f.endsWith(".json") && !f.includes(`${path.sep}jobs${path.sep}`) && fs.readFileSync(f, "utf8").includes(JSON.stringify(real).slice(1, -1)));
    assert.ok(places.length, "the place of the file is remembered");
    for (const f of places) change(f, (v) => void Object.assign(v, swap(v)));
    await b.w.ok(["live", "stop"], { cwd: b.root });
    const c = await b.at(b.root);
    assert.equal((await c.get("status")).status, 200);
    assert.equal((await c.get(`handover/jobs/${job.id}`)).status, 404);
    const shown = await c.sealed("reveal", { ask: newAsk(), result: job.result });
    assert.deepEqual([shown.status, shown.json.code], [404, "handover.file-gone"], JSON.stringify(shown.json));
    assert.deepEqual(kept(b), before);

    // a ticket is of one act: that of a return opens nothing, that of an opening returns nothing; and never an agent's
    const tree = () => Tree.open(b.root, b.w.env);
    const request = { ask: newAsk(), tasks: [{ id: "T0001", done: false, left: "jiné" }], file: "a".repeat(64) };
    for (const [of, act, more] of [["return", "open", {}], ["open", "return", {}], ["return", "return", { AI_AGENT: "1" }]] as [string, string, Record<string, string>][]) {
      const r = await b.w.run(["handover", "make", act, "--json"], { cwd: b.root, env: { STROM_FOR_APP: "1", [TICKET_ENV]: issueTicket(tree(), of, request), ...more } });
      assert.equal(r.code, 4, `${of} → ${act}: ${r.out}${r.err}`);
    }
    assert.deepEqual(kept(b), before);
  } finally {
    await done(b);
  }
});
