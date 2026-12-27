// What a result taken in left to the person, as the Strom app shows it under What waits (spec 201 V3, 2.12): whether two
// people are one, decided as any hypothesis; the rest of the result, by its file, which lies there till then. An older app
// gets no kind it does not know. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { cleanHandIn, handInFile } from "../../src/core/handin.ts";
import { keepLeft } from "../../src/core/handleft.ts";
import { status } from "../../src/core/live.ts";
import type { Hypothesis, Task } from "../../src/core/model.ts";
import { Settings } from "../../src/core/config.ts";
import { appShowsHandover } from "../../src/core/stromapp.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Parts } from "./task-open.helpers.ts";
import { done, newAsk, putAside, type App, type Said } from "./handover-app.helpers.ts";
import { handedApp, here, resultZip, richOwn } from "./handover-result.helpers.ts";

const opts = { timeout: 120_000 };
const HALF_A_YEAR = 180 * 86_400_000;
const tree = (a: App) => Tree.open(a.root, a.w.env);
const task = (a: App) => tree(a).get<Task>("T0004")!;
const waiting = (a: App, version: string | undefined = "3.42.0", env = a.w.env): Said[] => (status(a.root, env, version) as { waiting: Said[] }).waiting;
const left = (a: App, version?: string, env?: App["w"]["env"]) => waiting(a, version, env).filter((x) => /^W-[HR]-/u.test(x.id));
const shared = (a: App): string => new Settings(a.w.env, {}).shared()!.value;

/** Taken in unasked, as a result of one's own computer: the changes wait, Prokop is new and asked about. */
async function taken(): Promise<{ a: App; file: string; R: string }> {
  const a = await handedApp("own", { change: (r) => (here(r), (r.S0002!.title = "Matrika Lhoty, jak se jmenuje zde")) });
  const both = (p: Parts) => (richOwn(p), (p.of("S0002").title = "Matrika Lhoty, jak se jmenuje tam"));
  const file = await putAside(a, resultZip(a.w, both, "own"));
  const { status: code, json } = await a.sealed("accept", { ask: newAsk(), file, own: true });
  assert.equal(code, 200, JSON.stringify(json));
  assert.ok(json.left > 0, JSON.stringify(json));
  return { a, file, R: json.result };
}

test("are two people one, and the rest of the result: each once, with who sent it; both go as they are decided", opts, async () => {
  const { a, file, R } = await taken();
  try {
    const [h] = tree(a).list<Hypothesis>("hypothesis");
    const [same, rest] = left(a);
    const from = { name: task(a).handovers![0]!.to, kind: "computer" };
    const { order: _o, group, at, what, on, ...is } = same!;
    assert.deepEqual(is, {
      id: `W-H-${h!.id}`, kind: "same", section: "decide", phase: "todo", actions: [], hypothesis: h!.id, from, task: "T0004",
      person: { id: "P0022", name: "Prokop Lhoták", born: "1853" }, other: { id: "P0021", name: "Prokop Lhoták", born: "1853" },
    });
    assert.deepEqual([what, on, at, group.key], [h!.question, "", h!.created, "handed"]);
    const items = task(a).handovers![0]!.results![0]!.waits!.length;
    assert.deepEqual([rest!.id, rest!.kind, rest!.section, rest!.phase, rest!.result, rest!.items, rest!.file, rest!.from], [`W-R-${R}`, "result-left", "decide", "todo", R, items, file, from]);
    assert.equal(waiting(a).filter((x) => x.id === h!.id).length, 0);

    // decided in the app as any hypothesis: gone
    const variant = h!.variants.find((v) => v.links?.length)!.label;
    const no = h!.variants.find((v) => v.label !== variant)!.label;
    const said = await a.device(`hypothesis/${h!.id}`, { variant: no });
    assert.equal(said.status, 200, JSON.stringify(said.json));
    assert.deepEqual(left(a).map((x) => x.kind), ["result-left"]);

    // the rest said one by one by the same file: nothing waits, the file is as any other
    const { json: plan } = await a.get(`handover/files/${file}/plan`);
    const all = await a.sealed("accept", { ask: newAsk(), file, base: plan.base, take: [] });
    assert.deepEqual([all.status, all.json.left], [200, 0], JSON.stringify(all.json));
    assert.deepEqual(left(a), []);
    const beside = JSON.parse(fs.readFileSync(handInFile(shared(a), file).replace(/\.zip$/u, ".json"), "utf8"));
    assert.equal(beside.keep, undefined);
  } finally {
    await done(a);
  }
});

test("its file lies there half a year at most, whoever cleans; undone, neither it nor the question waits", opts, async () => {
  const { a, file, R } = await taken();
  try {
    const at = handInFile(shared(a), file);
    const old = new Date(Date.now() - 3 * 86_400_000);
    fs.utimesSync(at, old, old);
    assert.equal(cleanHandIn(shared(a)), 0);
    // another research in the same folder needs nothing: this one's is not its to end
    const other = { config: { id: "another" }, list: () => [] } as unknown as Tree;
    keepLeft(other, shared(a));
    assert.equal(cleanHandIn(shared(a)), 0);
    assert.equal(left(a)[1]!.file, file);
    // fresh again, and the bridge stopped: it cleans by itself too, once an hour from its first look — else it may be first
    const now = new Date();
    fs.utimesSync(at, now, now);
    const undone = await a.sealed("undo", { ask: newAsk(), result: R });
    assert.equal(undone.status, 200, JSON.stringify(undone.json));
    assert.deepEqual(left(a), []);
    await a.w.run(["live", "stop"]);
    keepLeft(tree(a), shared(a));
    fs.utimesSync(at, old, old);
    assert.equal(cleanHandIn(shared(a)), 1);
    assert.equal(fs.existsSync(at), false);
  } finally {
    await done(a);
  }
});

test("half a year on the file goes, what is left waits on without it", opts, async () => {
  const { a, file } = await taken();
  try {
    keepLeft(tree(a), shared(a));
    assert.equal(cleanHandIn(shared(a), Date.now() + HALF_A_YEAR - 86_400_000), 0);
    assert.ok(cleanHandIn(shared(a), Date.now() + HALF_A_YEAR + 86_400_000) >= 1);
    assert.equal(fs.existsSync(handInFile(shared(a), file)), false);
    const rest = left(a).find((x) => x.kind === "result-left")!;
    assert.ok(rest.items > 0 && !("file" in rest));
  } finally {
    await done(a);
  }
});

test("an older app: the hypothesis as any other, the rest a line with the terminal's command; nothing in an archive", opts, async () => {
  const { a, R } = await taken();
  try {
    const [h] = tree(a).list<Hypothesis>("hypothesis");
    for (const version of ["3.41.0", undefined]) {
      const items = waiting(a, version ?? "0.0.0");
      const rest = items.filter((x) => /^W-[HR]-/u.test(x.id));
      assert.deepEqual(rest.map((x) => [x.id, x.kind, x.section]), [[`W-R-${R}`, "other", "other"]]);
      assert.match(rest[0]!.what, /strom task accept <file>$/u);
    }
    await a.w.ok(["config", "set", "hypotheses.decide", "person"], { tty: true });
    assert.equal(waiting(a, "3.42.0").filter((x) => x.hypothesis === h!.id || x.id === h!.id).length, 1);
    assert.equal(waiting(a, "3.41.0").filter((x) => x.id === h!.id && x.kind === "hypothesis").length, 1);
    const prod = new Settings({ ...a.w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
    const beta = new Settings({ ...a.w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
    assert.deepEqual(["3.42.0", "3.41.0", undefined].map((v) => appShowsHandover(prod, v)), [true, false, false]);
    assert.deepEqual(["3.42.0", "3.42.0-beta.10", "3.42.0-beta.9", undefined].map((v) => appShowsHandover(beta, v)), [true, true, false, false]);

    // the research waiting for its agent: the person decides there too
    const nobody = { ...a.w.env, PATH: [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter) };
    assert.deepEqual(left(a, "3.42.0", nobody).map((x) => x.kind), ["same", "result-left"]);
    await a.w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    assert.deepEqual(left(a), []);
  } finally {
    await done(a);
  }
});

test("the history says which result a change took in, how much, what is left of it, and where its undo is; undone, that it was", opts, async () => {
  const { a, file, R } = await taken();
  try {
    const logged = async (): Promise<Said[]> => ((await a.get("log")).json.entries as Said[]).filter((e) => e.accept);
    const from = { name: task(a).handovers![0]!.to, kind: "computer" };
    const head = a.head();
    const [first, ...more] = await logged();
    assert.equal(more.length, 0);
    const { written, ...said } = first!.accept;
    assert.deepEqual([first!.head, said], [head, { result: R, n: 1, from, tasks: ["T0004"], by: "human", left: 1, undo: true }]);
    assert.deepEqual(written, task(a).handovers![0]!.results![0]!.written);
    assert.match(first!.task, /^T0004 /u);

    // the rest decided: another change of the same result, nothing left in either, its undo at the last one
    const { json: plan } = await a.get(`handover/files/${file}/plan`);
    assert.equal((await a.sealed("accept", { ask: newAsk(), file, base: plan.base, take: [] })).status, 200);
    const both = (await logged()).map((e) => [e.accept.result, e.accept.left, e.accept.undo, e.accept.undone, e.accept.written.new]);
    assert.deepEqual(both, [[R, 0, true, undefined, 0], [R, 0, undefined, undefined, written!.new]]);

    assert.equal((await a.sealed("undo", { ask: newAsk(), result: R })).status, 200);
    assert.deepEqual((await logged()).map((e) => [e.accept.undo, e.accept.undone]), [[undefined, true], [undefined, true]]);
    // taken in once more: that one alone stands
    assert.equal((await a.sealed("accept", { ask: newAsk(), file, own: true })).status, 200);
    assert.deepEqual((await logged()).map((e) => [e.accept.undo, e.accept.undone]), [[true, undefined], [undefined, true], [undefined, true]]);
    // nothing of the file nor of this computer
    assert.doesNotMatch(JSON.stringify(await logged()), /token|handover-in|\/Users\/|\.zip/u);
    await a.w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    assert.deepEqual(await logged(), []);
  } finally {
    await done(a);
  }
});
