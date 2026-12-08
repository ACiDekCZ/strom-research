// GET /find on a thread of its own (1204-vyzkum-165-find-n1, spec 165 U3): the research's index kept for its commit and
// put in again only for what a commit changed, the files of inputs/ and notes/ folded once while they are as they were
// (the same count as strom grep), an ask nobody waits for stopped, the thread let go when nobody searches — and the
// bridge answering /status while a search runs. Made-up names only (Lhoták, Lhota); any script, any accent.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { FIND_ORDER, findForApp, findInFiles, FindStopped } from "../../src/core/find.ts";
import { FindHeld, Finder, FoldedFiles } from "../../src/core/livefind.ts";

const skip = !hasGit;
const opts = { skip, timeout: 240_000 };
const APP = "https://beta.stromapp.info";

const head = (cwd: string) => execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).trim();
const ask = (q: string) => ({ q, types: [...FIND_ORDER], limit: 20, archive: false });

test("the thread's index: made once, kept at the same commit, only what a commit changed put in again — the same answer as a search made whole", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["event", "add", "P1", "OCCU", "--value", "mlynář v Lhotě"]);
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F"]); // P2
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--married", "1850"]); // F1
    const held = new FindHeld();
    const answer = (q: string) => JSON.parse(held.answer(w.cwd, w.env, { ...ask(q), head: head(w.cwd) }));
    const whole = (q: string) => findForApp(Tree.open(w.cwd, w.env), ask(q));
    const first = answer("mlynar");
    assert.equal(held.lastIndex, "made");
    assert.deepEqual(first.hits.map((h: { id: string }) => h.id), ["P0001"]);
    answer("lhotak");
    assert.equal(held.lastIndex, "kept", "the same commit: as it was");

    // a commit: a person renamed (the family is named by its partners), one added, one taken back
    await w.ok(["person", "edit", "P1", "--name", "Jozef /Lhoták/", "--reason", "zkouška"]);
    await w.ok(["person", "add", "Петро /Лгота/", "--sex", "M"]); // P3
    await w.ok(["event", "add", "P3", "OCCU", "--value", "mlynář"]);
    await w.ok(["person", "retract", "P2", "--reason", "zkouška"]);
    answer("lhotak");
    assert.equal(held.lastIndex, "changed", "a new commit: what it changed put in");
    for (const q of ["mlynar", "Лгота", "jozef", "1850", "lhotakova", "\"mlynar v lhote\"", "Jozef Lhoták".normalize("NFD")]) {
      assert.deepEqual(answer(q), whole(q), q);
      assert.equal(held.lastIndex, "kept", q);
    }
    const family = answer("1850").hits.find((h: { type: string }) => h.type === "family");
    assert.match(family.label, /^Jozef Lhoták/u, "a family named by its partner's new name");
    assert.equal(answer("lhotakova").total, 0, "taken back: never found");
  } finally {
    w.cleanup();
  }
});

test("the folded files: the same count as strom grep (accents, decomposed, CRLF, another script), folded again only once changed; what is over the bound counted all the same", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    const notes = path.join(w.cwd, "notes");
    const inputs = path.join(w.cwd, "inputs");
    fs.mkdirSync(notes, { recursive: true });
    fs.mkdirSync(inputs, { recursive: true });
    fs.writeFileSync(path.join(notes, "a.md"), "Mlynář Lhoták\r\nmlýn a MLYNÁŘ mlynář\r\njinak nic\r\n");
    fs.writeFileSync(path.join(notes, "b.md"), "mlynář v Лгота\nЛгота  мельник\n".normalize("NFD"));
    fs.writeFileSync(path.join(inputs, "c.txt"), "﻿mlynář\rmlynar\n");
    fs.writeFileSync(path.join(inputs, "d.jpg"), "mlynář");
    fs.writeFileSync(path.join(inputs, "e.bin"), Buffer.from([0x6d, 0x6c, 0x79, 0x6e, 0, 0x61, 0x72]));
    const files = new FoldedFiles();
    for (const q of ["mlynar", "Mlynář", "лгота мельник", "Лгота", "nic", "mlýn a"]) assert.deepEqual(files.count(w.cwd, q), findInFiles(w.cwd, q), q);
    const folded = files.foldings;
    assert.equal(folded, 3, "each text file folded once");
    fs.writeFileSync(path.join(notes, "a.md"), "nic\n");
    assert.deepEqual(files.count(w.cwd, "mlynar"), findInFiles(w.cwd, "mlynar"));
    assert.equal(files.foldings, folded + 1, "only the file changed");
    fs.rmSync(path.join(notes, "b.md"));
    assert.deepEqual(files.count(w.cwd, "Лгота"), { count: 0, lines: 0 });
    // nothing kept: counted all the same
    const none = new FoldedFiles(0);
    assert.deepEqual(none.count(w.cwd, "mlynar"), findInFiles(w.cwd, "mlynar"));
    assert.equal(none.size, 0);
  } finally {
    w.cleanup();
  }
});

test("an ask nobody waits for is stopped, the index made all the same; the thread let go when nobody searches", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
    const held = new FindHeld();
    assert.throws(() => held.answer(w.cwd, w.env, { ...ask("lhotak"), head: head(w.cwd) }, () => {
      throw new FindStopped("stopped");
    }), FindStopped);
    held.answer(w.cwd, w.env, { ...ask("lhotak"), head: head(w.cwd) });
    assert.equal(held.lastIndex, "kept", "made for the ask stopped");

    const notes: string[] = [];
    // the thread starts in the world's environment, as the bridge's in the person's — on Windows that one has TEMP, TMP
    // and SystemRoot (found on Windows: os.tmpdir() "undefined\temp" in the thread, which ended before the ask)
    if (process.platform === "win32") for (const k of ["TEMP", "TMP", "SystemRoot"]) if (process.env[k] && !w.env[k]) w.env[k] = process.env[k];
    const finder = new Finder({ root: w.cwd, env: w.env, note: (t) => notes.push(t), idleMs: 200 });
    try {
      // stopped before the thread takes it: nothing said back
      const left = finder.find({ ...ask("lhot"), head: head(w.cwd) });
      left.stop();
      const next = finder.find({ ...ask("lhotak"), head: head(w.cwd) });
      // (what the bridge's log got said too: a thread that failed — on Windows the stopped ask came back answered)
      assert.equal(await left.answer, undefined, notes.join("\n"));
      assert.deepEqual(JSON.parse((await next.answer)!).hits.map((h: { id: string }) => h.id), ["P0001"]);
      assert.equal(finder.running, true, notes.join("\n"));
      await new Promise((r) => setTimeout(r, 600));
      assert.equal(finder.running, false, "let go after its idle time");
      assert.deepEqual(JSON.parse((await finder.find({ ...ask("josef"), head: head(w.cwd) }).answer)!).total, 1, "a new thread");
      assert.deepEqual(notes, [], "never what was searched, nor a failure");
    } finally {
      finder.end();
    }
  } finally {
    w.cleanup();
  }
});

function get(url: string): Promise<{ status: number; body: any; at: number }> {
  return new Promise((resolve, reject) => {
    http
      .get(url, { agent: false, headers: { Origin: APP } }, (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (text += d));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text), at: performance.now() }));
      })
      .on("error", reject);
  });
}

test("bridge: /status answered while /find searches a large research's files; the search answered as before", { ...opts, skip: skip || process.platform === "win32" }, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
    // notes of a large research: tens of MB of text, folded at the first search
    const line = "Zápis z matriky obce Lhota, čp. 12, mlynář Lhoták — Лгота мельник.\n";
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    for (let i = 0; i < 6; i++) fs.writeFileSync(path.join(w.cwd, "notes", `n${i}.md`), line.repeat(60_000));
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    await get(`${url}/status?app=3.36.0`); // made once: the next is answered from what was made
    const find = get(`${url}/find?q=mlynar`);
    await new Promise((r) => setTimeout(r, 30));
    const status = await get(`${url}/status?app=3.36.0`);
    const found = await find;
    assert.equal(status.status, 200);
    assert.ok(status.at < found.at, "/status answered before the search ended");
    assert.equal(found.status, 200);
    assert.deepEqual(found.body.files, findInFiles(w.cwd, "mlynar"));
    assert.deepEqual(found.body.hits, [], "no record has the word: the files alone");
    assert.deepEqual((await get(`${url}/find?q=lhotak`)).body.hits.map((h: { id: string }) => h.id), ["P0001"]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
