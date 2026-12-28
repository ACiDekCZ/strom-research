// The second reading owed (core/secondowed.ts, spec 193 K1.3, K1.6, K1.7): with the second reader off nothing is asked and
// nothing kept; always asks for every image a fact comes from, smart only where the reading leaves doubt, a task of
// verification by the mode or always. Read by two agents, empty, read as nothing: not again; the second reader out of its
// limit: nothing asked until it resets. Closing a session over it is refused once, never for good. The readers are
// stand-ins (test/reader-stand-ins.ts): nothing real is started.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { readersWorld } from "../reader-stand-ins.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const HUMAN = { tty: true, answers: ["a"] };
const AGENT = { env: { CLAUDECODE: "1" } };
const FOUND = "result: found\nentries: levá strana, 1. zápis: 14. 3. 1849 · Lhota 5 · Jan Lhoták, syn Josefa Lhotáka\ncertainty: Jan 95 %, Lhoták 90 %\n";
const UNSURE = FOUND.replace("Lhoták 90 %", "Lhoták 70 %");

/** The research with a second reader and its session open. */
async function world(mode: string, ...more: string[]) {
  const x = await readersWorld();
  if (mode !== "off") await x.w.ok(["agents", "second", mode, "--with", "codex", "--model", "gpt-lhota", ...more], HUMAN);
  await x.w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b", "--about", "P1"]);
  await x.w.ok(["session", "start", "T1"], AGENT);
  const source = async (image: number, transcript: string) =>
    (await x.w.ok(["source", "add", `Křest ${image}`, "--kind", "baptism", "--recordset", "B1", "--clip", `B1:${image}@0.1,0.4,0.5,0.1`, "--transcript", transcript, "--information", "primary", "--json"], AGENT)).json.source.id as string;
  const born = (name: string, s: string) => x.w.ok(["person", "add", name, "--sex", "M", "--born", "14 MAR 1849", "--born-place", "Lhota", "--cite", s], AGENT);
  const kept = () => fs.existsSync(path.join(x.w.cwd, ".strom", "second.json"));
  const first = (block: string, images = "1") => x.w.ok(["read", "B1", "--images", images, "--question", "Křty Lhotáků"], { env: { CLAUDECODE: "1", FAKE_CLAUDE_BLOCK: block } });
  return { ...x, source, born, kept, first };
}
const CLEAN = "14. 3. 1849 Jan Lhoták, syn Josefa Lhotáka, Lhota 5";

test("off: nothing asked, nothing kept, a session closes as it did", opts, async () => {
  const { w, source, born, kept, first } = await world("off");
  await first(UNSURE);
  const r = await born("Jan /Lhoták/", await source(1, "Jan Lhoták [?]"));
  assert.doesNotMatch(r.out + r.err, /second read/u);
  assert.equal(kept(), false);
  assert.doesNotMatch((await w.ok(["brief"], AGENT)).out, /Owed a second reading/u);
  await w.ok(["session", "close", "--done", "nalezen", "--next", "oddavky"], AGENT);
  w.cleanup();
});

test("always: every image a fact is written from, once read by the second reader no more; the command names nobody", opts, async () => {
  const { w, source, born, started, first } = await world("always");
  await first(FOUND);
  const s = await source(1, CLEAN);
  const r = await born("Jan /Lhoták/", s);
  assert.match(r.out, /second reading owed/u);
  const command = /strom (read M\d+ --blind --crop [\d.,]+)/u.exec(r.out)?.[1];
  assert.ok(command, r.out);
  assert.doesNotMatch(command, /Lhot|1849/u);
  assert.match((await w.ok(["brief"], AGENT)).out, new RegExp(command.replaceAll(".", "\\.")));
  // closing: refused once with the command, then closed
  const close = ["session", "close", "--done", "nalezen", "--next", "oddavky", "--json"];
  const refused = await w.run(close, AGENT);
  assert.notEqual(refused.code, 0);
  assert.match(refused.out + refused.err, /session\.second-owed/u);
  started();
  await w.ok(command.split(" "), { env: { CLAUDECODE: "1", FAKE_CODEX_BLOCK: FOUND } });
  assert.deepEqual(started().map((x) => x.name), ["codex"]);
  assert.doesNotMatch((await w.ok(["brief"], AGENT)).out, /Owed a second reading/u);
  // another fact of the same entry: read by two already
  assert.doesNotMatch((await w.ok(["event", "add", "P2", "BAPM", "--date", "15 MAR 1849", "--cite", s], AGENT)).out, /second read/u);
  await w.ok(close, AGENT);
  w.cleanup();
});

test("closing over it: refused once, the same command again closes it; a reason closes it at once", opts, async () => {
  for (const reason of [false, true]) {
    const { w, source, born, first } = await world("always");
    await first(FOUND);
    await born("Jan /Lhoták/", await source(1, CLEAN));
    const close = ["session", "close", "--done", "nalezen", "--next", "oddavky", ...(reason ? ["--reason", "jiný pramen říká totéž"] : [])];
    if (!reason) assert.notEqual((await w.run(close, AGENT)).code, 0);
    await w.ok(close, AGENT);
    w.cleanup();
  }
});

test("smart: a clear reading is not read again; a mark of doubt, an unsure name, a conflict, new parents are", opts, async () => {
  const { w, source, born, first } = await world("smart");
  await first(FOUND);
  const clear = await born("Jan /Lhoták/", await source(1, CLEAN));
  assert.doesNotMatch(clear.out, /second read/u);
  // later a conflict over the same source: owed then
  await w.ok(["conflict", "add", "Rok narození", "--about", "P2", "--fact", "BIRT", "--claim", "S0001: 1849", "--claim", "S0001: 1848"], AGENT);
  assert.match((await w.ok(["brief"], AGENT)).out, /S0001: strom read .*against what the tree says/u);
  // a doubt somewhere else in the entry is none of the fact's; at its name it is
  assert.doesNotMatch((await born("Petr /Lhoták/", await source(2, "Petr Lhoták, kmotr Šebesta [?]"))).out, /second read/u);
  assert.match((await born("Karel /Lhoták/", await source(2, "Karel Lhot[á]k, Lhota"))).out, /doubtful or illegible/u);
  await first(UNSURE, "2");
  assert.match((await born("Jan /Lhoták/", await source(2, CLEAN))).out, /less than 80 %/u);
  w.cleanup();
});

test("smart: parents given to somebody the tree had before are read again, those of a newcomer not", opts, async () => {
  const { w, source, first } = await world("smart");
  await first(FOUND);
  const s = await source(1, "Vojtěch, syn Josefa Lhotáka");
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"], AGENT);
  await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M"], AGENT);
  // P1 was there before the session, P3 came in it
  assert.doesNotMatch((await w.ok(["family", "add", "--partner", "P2", "--child", "P3", "--cite", s], AGENT)).out, /second read/u);
  assert.match((await w.ok(["family", "child", "F1", "P1", "--cite", s], AGENT)).out, /gives parents to somebody/u);
  w.cleanup();
});

test("verification by the mode, or always: smart with verify always asks for a clear entry in a task of verification alone", opts, async () => {
  const { w, source, born, first } = await world("smart", "--verify", "always");
  await first(FOUND);
  const s = await source(1, CLEAN);
  assert.doesNotMatch((await born("Jan /Lhoták/", s)).out, /second read/u);
  await w.ok(["session", "close", "--done", "nalezen", "--next", "ověřit"], AGENT);
  const e = ((await w.ok(["person", "show", "P2", "--json"])).json.person.events as { id: string }[])[0]!.id;
  await w.ok(["task", "add", "Ověřit křest Jana Lhotáka", "--level", "verify", "--where", e, "--why", "a", "--done-when", "b", "--about", "P2"]);
  const brief = await w.ok(["session", "start", "T2"], AGENT);
  assert.match(brief.out, new RegExp(`${s}: strom read .*every image a fact comes from`, "u"));
  w.cleanup();
});

test("not again: read by two agents, nothing found on it, no image; its limit used up: nothing asked, a session closes, asked once it resets", opts, async () => {
  const { w, source, born, read, first } = await world("always");
  // nothing found on image 2 by its reader
  await first("result: nothing\nentries: prázdná strana\n", "2");
  assert.doesNotMatch((await born("Petr /Lhoták/", await source(2, "Petr Lhoták"))).out, /second read/u);
  const bare = (await w.ok(["source", "add", "Vyprávění", "--kind", "other", "--transcript", "Karel Lhoták", "--json"], AGENT)).json.source.id;
  assert.doesNotMatch((await born("Karel /Lhoták/", bare)).out, /second read/u);
  // its limit met as it reads: the first reader reads; then nothing is asked of anybody
  w.env.FAKE_CODEX = "You've hit your usage limit. Upgrade to Pro, or try again in 3 hours 5 minutes.";
  w.env.FAKE_CLAUDE_BLOCK = FOUND;
  await read("--blind");
  const r = await born("Jan /Lhoták/", await source(1, CLEAN));
  assert.match(r.out, /not now, the second reader cannot read \(its limit is used up until \d{4}-/u);
  assert.doesNotMatch(r.out, /strom read/u);
  assert.doesNotMatch((await w.ok(["brief"], AGENT)).out, /Owed a second reading/u);
  await w.ok(["session", "close", "--done", "nalezen", "--next", "oddavky"], AGENT);
  // once it reset (its record gone here): asked again, and the first reader's reading in its place was none of its own
  const log = path.join(w.cwd, ".strom", "metrics", "readers.jsonl");
  fs.writeFileSync(log, fs.readFileSync(log, "utf8").split("\n").filter((l) => !l.includes('"limit"') || !l.includes('"codex"') || l.includes('"instead"')).join("\n"));
  await w.ok(["task", "add", "Oddavky Jana Lhotáka", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b", "--about", "P1"]);
  assert.match((await w.ok(["session", "start", "T2"], AGENT)).out, /Owed a second reading/u);
  w.cleanup();
});

test("what an agent wrote into the kept file runs nothing and shows nothing of its own; the person's writes ask nothing", opts, async () => {
  const { w, source, born, kept, first } = await world("always");
  await first(FOUND);
  const s = await source(1, CLEAN);
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1849", "--cite", s]);
  assert.equal(kept(), false);
  await born("Matěj /Lhoták/", s);
  const file = path.join(w.cwd, ".strom", "second.json");
  const facts = JSON.parse(fs.readFileSync(file, "utf8")).facts as object[];
  fs.writeFileSync(file, JSON.stringify({ v: 1, facts: [...facts, { source: "S0001; rm -rf /", owner: "P2", at: "x" }, { source: "S9999", owner: "P2", at: "x" }, { source: "S0001", owner: "P2", event: "--yolo", at: "x", reader: "grok" }, null, 7] }));
  const brief = (await w.ok(["brief"], AGENT)).out;
  assert.match(brief, /Owed a second reading/u);
  assert.doesNotMatch(brief, /rm -rf|yolo|grok|S9999/u);
  for (const bad of ["", "[]", "{", '{"v":1,"facts":{}}']) {
    fs.writeFileSync(file, bad);
    assert.doesNotMatch((await w.ok(["brief"], AGENT)).out, /Owed a second reading/u);
  }
  w.cleanup();
});
