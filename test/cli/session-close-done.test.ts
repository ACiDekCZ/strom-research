// The task and its session closed in one call (K13): strom session close --done "<result>" --next "…" — the task done
// with its result (the summary unless one is given), the session closed, one commit; the two commands as before too.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";

const opts = { skip: !hasGit };

async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    w.env.STROM_LANG = "en";
    w.env.STROM_NONINTERACTIVE = "1";
    await w.ok(["person", "add", "Šimon /Ševčík/", "--sex", "M"]);
    await w.ok(["task", "add", "Křest Šimona", "--level", "link", "--where", "matrika Týnec", "--why", "rodiče", "--done-when", "nalezen", "--about", "P0001"]);
    await w.ok(["task", "add", "Sňatek Šimona", "--level", "link", "--where", "matrika Týnec", "--why", "manželka", "--done-when", "nalezen", "--about", "P0001"]);
  });
  return w;
}

const commits = (w: World) => Number(spawnSync("git", ["rev-list", "--count", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout.trim());

test("session close --done: the task done and the session closed in one call", opts, async () => {
  const w = await world();
  await w.ok(["session", "start", "T0001"]);
  // what a close needs is checked before anything is written
  const noNext = await w.run(["session", "close", "--done", "nenalezeno, ročníky 1880–1890 prohledány celé"]);
  assert.equal(noNext.code, 2);
  assert.match(noNext.err, /closing needs --next/);
  assert.equal(readJsonFile(path.join(w.cwd, "data", "tasks", "T0001.json")).state, "doing");
  assert.match((await w.run(["session", "close", "--done", "x", "--continue", "--next", "y"])).err, /not with --continue/);

  const before = commits(w);
  const r = await w.ok(["session", "close", "--done", "nenalezeno, ročníky 1880–1890 prohledány celé", "--next", "hledat v sousední farnosti", "--json"]);
  assert.equal(r.json.task.state, "done");
  const t = readJsonFile(path.join(w.cwd, "data", "tasks", "T0001.json"));
  assert.equal(t.state, "done");
  assert.equal(t.result, "nenalezeno, ročníky 1880–1890 prohledány celé");
  const s = readJsonFile(path.join(w.cwd, "data", "sessions", "N0001.json"));
  assert.equal(s.state, "closed");
  assert.equal(s.summary, t.result);
  assert.equal(s.next, "hledat v sousední farnosti");
  assert.equal(commits(w), before + 1, "one commit for both");

  // with its own summary, the produced records, and what task done says (no search recorded)
  await w.ok(["session", "start", "T0002"]);
  const text = await w.ok(["session", "close", "--done", "nenalezeno", "--summary", "kniha 1880–1890 prohledána", "--next", "jiná fara", "--produced", "P0001"]);
  assert.match(text.out, /T0002 done: nenalezeno/);
  assert.match(text.out, /note: no search is recorded for T0002/);
  assert.equal(readJsonFile(path.join(w.cwd, "data", "sessions", "N0002.json")).summary, "kniha 1880–1890 prohledána");
  assert.deepEqual(readJsonFile(path.join(w.cwd, "data", "tasks", "T0002.json")).produced, ["P0001"]);
  w.cleanup();
});

test("session close without --done: the task closed first, as ever", opts, async () => {
  const w = await world();
  await w.ok(["session", "start", "T0001"]);
  assert.match((await w.run(["session", "close", "--summary", "s", "--next", "n"])).err, /task T0001 is still in progress/);
  await w.ok(["task", "done", "T0001", "--result", "nalezen"]);
  await w.ok(["session", "close", "--summary", "s", "--next", "n"]);
  assert.equal(readJsonFile(path.join(w.cwd, "data", "sessions", "N0001.json")).state, "closed");
  w.cleanup();
});

test("session close --also-done: another open task the work fulfilled as well is closed with the result — never one held or done", opts, async () => {
  const w = await world();
  await w.ok(["task", "add", "Rodiče Šimona", "--level", "link", "--where", "matrika Týnec", "--why", "otec", "--done-when", "nalezen", "--about", "P0001"]); // T0003
  await w.ok(["session", "start", "T0001"]);
  // checked before anything is written: its own task, an unknown one, a task of another kind
  assert.match((await w.run(["session", "close", "--done", "x", "--next", "y", "--also-done", "T0001"])).err, /T0001 is this session's own task/);
  assert.match((await w.run(["session", "close", "--done", "x", "--next", "y", "--also-done", "T0099"])).err, /T0099/);
  assert.match((await w.run(["session", "close", "--done", "x", "--next", "y", "--also-done", "Q0001"])).err, /not a task ID/);
  assert.equal(readJsonFile(path.join(w.cwd, "data", "tasks", "T0002.json")).state, "open");
  const before = commits(w);
  const r = await w.ok(["session", "close", "--done", "křest nalezen: rodiče Jan a Марія", "--next", "sňatek rodičů", "--also-done", "T0003", "--json"]);
  assert.deepEqual(r.json.alsoDone.map((t: { id: string }) => t.id), ["T0003"]);
  const t3 = readJsonFile(path.join(w.cwd, "data", "tasks", "T0003.json"));
  assert.equal(t3.state, "done");
  assert.equal(t3.result, "fulfilled in N0001 (T0001): křest nalezen: rodiče Jan a Марія");
  assert.equal(readJsonFile(path.join(w.cwd, "data", "tasks", "T0002.json")).state, "open", "only the one named");
  assert.equal(commits(w), before + 1, "one commit for all");
  // a task already done is said, nothing written
  await w.ok(["session", "start", "T0002"]);
  assert.match((await w.run(["session", "close", "--done", "x", "--next", "y", "--also-done", "T0003"])).err, /T0003 is done already/);
  assert.equal(readJsonFile(path.join(w.cwd, "data", "tasks", "T0002.json")).state, "doing");
  w.cleanup();
});

test("session close --done: a task that waits for the person stays waiting, of any kind, and it is said (spec 211 U4)", opts, async () => {
  const w = await world();
  const AGENT = { env: { CLAUDECODE: "1" } };
  const file = (id: string) => readJsonFile(path.join(w.cwd, "data", "tasks", `${id}.json`));
  await w.ok(["recordset", "add", "Týnec N 1880–1890", "--kinds", "baptism", "--places", "Týnec", "--years", "1880-1890", "--url", "https://archive.example.org/book/1"]);
  const waits: string[][] = [
    ["--images", "B0001:4-5", "--on", "snímky knihy"],
    ["--check", "https://example.org/hledani", "--on", "ověření stránky"],
    ["--kind", "letter", "--to", "matrika Týnec", "--on", "odpověď matriky"],
    ["--kind", "family", "--on", "co ví rodina"],
    ["--kind", "web", "--url", "https://example.org/kniha", "--on", "stránka knihy"],
    ["--kind", "other", "--on", "který dům to je"],
    ["--browser", "none", "--on", "připojený prohlížeč"],
  ];
  for (const how of waits) {
    const id = (await w.ok(["task", "add", `Úkol ${how.join(" ")}`.normalize("NFD"), "--level", "link", "--where", "matrika Týnec", "--why", "x", "--done-when", "y", "--about", "P0001", "--json"])).json.task.id as string;
    const n = (await w.ok(["session", "start", id, "--json"], AGENT)).json.session.id as string;
    if (how[0] === "--check") await w.ok(["search", "add", "kniha", "--method", "web", "--result", "inconclusive", "--task", id, "--note", "example.org refused automated access; tried instead: the parish"], AGENT);
    await w.ok(["task", "wait", id, ...how], AGENT);
    const was = file(id);
    // (no browser connected: put aside, tried again by itself — not done by --done either)
    const state = how[0] === "--browser" ? "parked" : "waiting";
    assert.equal(was.state, state, how.join(" "));
    const r = await w.ok(["session", "close", "--done", "prohledáno, zbývá čekat", "--next", "až přijde odpověď", "--json"], AGENT);
    assert.equal(r.json.waiting?.id, id, how.join(" "));
    assert.equal(r.json.task, undefined);
    const now = file(id);
    assert.deepEqual([now.state, now.waitingOn, now.awaits, now.awaitsCheck, now.wait, now.result], [state, was.waitingOn, was.awaits, was.awaitsCheck, was.wait, undefined], how.join(" "));
    const s = readJsonFile(path.join(w.cwd, "data", "sessions", `${n}.json`));
    assert.deepEqual([s.state, s.summary], ["closed", "prohledáno, zbývá čekat"]);
  }
  // said in words; and never by the way from another session
  const T = "T0003";
  await w.ok(["session", "start", "T0001"], AGENT);
  const also = await w.run(["session", "close", "--done", "x", "--next", "y", "--also-done", T], AGENT);
  assert.equal(also.code, 2);
  assert.match(also.err, /T0003 waits for the user \(.*strom task done T0003/su);
  assert.equal(file("T0001").state, "doing", "nothing written");
  await w.ok(["task", "wait", "T0001", "--on", "odpověď"], AGENT);
  const said = await w.ok(["session", "close", "--done", "x", "--next", "y"], AGENT);
  assert.match(said.out, /T0001 is not done: it waits for the user \(odpověď\) and stays so/u);
  // its aim met without what it waits for: said by itself
  await w.ok(["task", "done", T, "--result", "nalezeno jinde"], AGENT);
  assert.equal(file(T).state, "done");
  w.cleanup();
});

test("session close --done: a wait whose images all came, or that the agent's own browser saves, is no wait for the person", opts, async () => {
  const w = await world();
  const { Tree } = await import("../../src/core/tree.ts");
  const { waitsForPerson } = await import("../../src/core/ownsave.ts");
  const tree = Tree.open(w.cwd, w.env);
  const t = tree.get("T0001") as Parameters<typeof waitsForPerson>[1];
  assert.equal(waitsForPerson(tree, t), false);
  const of = (images: string) => ({ ...t, state: "waiting" as const, waitingOn: "x", awaits: { recordset: "B0001", images, folder: "f" } });
  assert.equal(waitsForPerson(tree, of("4")), true);
  assert.equal(waitsForPerson(tree, { ...of("4"), awaits: undefined }), true);
  w.cleanup();
});
