// /status handover.from (spec 201 U9, core/recipient.ts): what the Strom app shows over the small research of a task
// somebody sent — whom it is from, how far the work is, the archives the person here let strom go to, and what was
// returned —; on a computer without an agent too, never in a research of one's own. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { ask, done, newAsk, openedFrom, putAside, recipient, type App, type Said } from "./handover-app.helpers.ts";
import { AT, type Raw } from "./task-cut.helpers.ts";
import { changed, FORMAT_1 } from "./task-open.helpers.ts";
import { found, put, type SmallTree } from "./task-small.helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const work = (b: App): SmallTree => ({ shared: path.join(b.w.home, "shared"), tree: () => Tree.open(b.root, b.w.env) });
const from = async (b: App): Promise<Said> => {
  const r = await b.get("status");
  assert.ok(r.json.handover, `${r.status} ${JSON.stringify(r.json).slice(0, 600)}`);
  return r.json.handover.from;
};
const session = (n: number, more: Raw): Record<string, Raw> => ({ [`N90000${n}`]: { task: "T0001", state: "closed", started: AT, ended: AT, summary: "Projito.", by: "main", notes: [], ...more } });
const later = (): string => new Date(Date.now() + 1000).toISOString();

test("whom it is from, the work and its result, step by step; a part of its own whose rev moves with it", opts, async () => {
  const a = await recipient();
  // whoever made the file wrote its name: one line, nothing that turns the text around
  const pack = changed(path.join(a.w.dir, "sjmenem.zip"), "person", (p) => void Object.assign(p.manifest, { from: "Kateřina\n\u202eLhotáková\u0007", created: "2026-12-24T09:00:00.000Z" }));
  const b = await openedFrom(a, fs.readFileSync(pack));
  try {
    assert.equal((await a.get("status")).json.handover.from, undefined);
    const first = await from(b);
    const what = first.task.what as string;
    assert.ok(what.length > 5 && !what.includes("\n"));
    const none = { name: first.name, since: "2026-12-24", task: { id: "T0001", what }, archives: 0, started: false, working: false, found: { sources: 0, facts: 0, searches: 0 }, changedSince: false };
    assert.deepEqual(first, none);
    assert.match(first.name, /^Kateřina ?Lhotáková$/u);
    const rev = (await b.get("status?parts=1")).json.parts.handover;

    // the archives let here: the person's word, not the way strom takes by itself
    await b.w.ok(["allow", "archive", "mza.cz", "--way", "browser"], { tty: true, cwd: b.root });
    assert.equal((await from(b)).archives, 1);
    await b.w.ok(["session", "start", "T0001"], { cwd: b.root });
    assert.deepEqual([(await from(b)).started, (await from(b)).working], [true, true]);
    await b.w.ok(["session", "close", "--done", "Půl knihy.", "--next", "Od obrázku 40."], { cwd: b.root });
    found(work(b));
    const worked = await from(b);
    assert.deepEqual([worked.working, worked.found, worked.left, worked.returned], [false, { sources: 1, facts: 1, searches: 1 }, "Od obrázku 40.", undefined], JSON.stringify(worked));
    const part = (await b.get("status/handover")).json;
    assert.notEqual(part.rev, rev);
    assert.deepEqual(part.handover.from, worked);

    const back = async (said: Said) => {
      const j = await b.job((await b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0001", ...said }] })).json.job);
      assert.equal(j.state, "done", JSON.stringify(j));
    };
    await back({ done: false, left: "Chybí oddavky." });
    const one = await from(b);
    assert.deepEqual([one.returned.n, one.returned.finished, one.changedSince, one.left], [1, false, false, "Chybí oddavky."], JSON.stringify(one));
    assert.equal(one.returned.at, Tree.open(b.root, b.w.env).config.handover!.returned!.at);
    // worked on since: new, and its last words are of now
    put(work(b), session(5, { started: later(), ended: later(), next: "Ještě rejstřík." }));
    const more = await from(b);
    assert.deepEqual([more.changedSince, more.left], [true, "Ještě rejstřík."], JSON.stringify(more));
    await back({ done: true });
    const fin = await from(b);
    assert.deepEqual([fin.returned.n, fin.returned.finished, fin.changedSince, fin.left], [2, true, false, undefined], JSON.stringify(fin));
  } finally {
    await done(b);
  }
});

test("no agent on this computer: a task sent is opened and returned all the same, nothing is handed over; an archive says and does nothing of it", opts, async () => {
  const a = await recipient();
  const pack = fs.readFileSync(path.join(FORMAT_1, "person.zip"));
  a.w.env.PATH = [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter);
  await a.w.ok(["live", "stop"]);
  const here = await a.at(a.root);
  try {
    assert.equal((await here.get("status")).json.handover, undefined);
    assert.equal((await here.get("handover/preview?task=T0001&to=person")).json.code, "handover.archive");
    const b = await openedFrom(here, pack);
    const said = await from(b);
    assert.deepEqual([said.name, said.task.id, said.started, said.archives], [undefined, "T0001", false, 0], JSON.stringify(said));
    found(work(b));
    const p = await b.get("handover/return/preview");
    assert.deepEqual([p.status, p.json.can], [200, true], JSON.stringify(p.json));
    const j = await b.job((await b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0001", done: true }] })).json.job);
    assert.equal(j.state, "done", JSON.stringify(j));
    await b.w.ok(["mode", "archive"], { tty: true, answers: ["a"], cwd: b.root });
    assert.equal((await b.get("status")).json.handover, undefined);
    for (const r of [await b.get("handover/return/preview"), await b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0001", done: true }] }), await b.sealed("open", { ask: newAsk(), file: "a".repeat(64) })])
      assert.deepEqual([r.status, r.json.code], [409, "handover.archive"], JSON.stringify(r.json));
  } finally {
    await done(here);
  }
});
