// strom readings again (core/readagain.ts, spec 193 K3.1): the entries only one reader read become tasks for the second
// one, by book and in batches; the brief of such a task gives the blind readings, in the mode smart too; an entry once in
// such a task, read by two agents, empty or without a fact is not taken; the user's own (an agent: --dry-run alone), only
// with the second reader on, never in an archive. The readers are stand-ins (test/reader-stand-ins.ts).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { readersWorld } from "../reader-stand-ins.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const AGENT = { env: { CLAUDECODE: "1" } };
const FOUND = "result: found\nentries: levá strana, 1. zápis: 14. 3. 1849 · Lhota 5 · Jan Lhoták\ncertainty: Lhoták 95 %\n";

/** Both images read by the first reader alone, two entries with a fact on the first, one on the second, one without a fact. */
async function world(mode = "smart") {
  const x = await readersWorld();
  const { w } = x;
  await w.ok(["read", "B1", "--images", "1-2", "--question", "Křty Lhotáků"], { env: { CLAUDECODE: "1", FAKE_CLAUDE_BLOCK: FOUND } });
  const entry = async (image: number, y: string, name?: string) => {
    const s = (await w.ok(["source", "add", `Křest ${image} ${y}`, "--kind", "baptism", "--recordset", "B1", "--clip", `B1:${image}@0.1,${y},0.5,0.1`, "--transcript", "14. 3. 1849 Jan Lhoták", "--information", "primary", "--json"])).json.source.id as string;
    if (name) await w.ok(["person", "add", name, "--sex", "M", "--born", "14 MAR 1849", "--cite", s]);
    return s;
  };
  await entry(1, "0.1", "Jan /Lhoták/");
  await entry(1, "0.4", "Matěj /Lhoták/");
  await entry(2, "0.1", "Karel /Lhoták/");
  await entry(2, "0.6");
  const on = () => w.ok(["agents", "second", mode, "--with", "codex", "--model", "gpt-lhota"], { tty: true, answers: ["a"] });
  return { ...x, on };
}

test("off: refused with how the user turns it on; an agent only previews; an archive none", opts, async () => {
  const { w, on } = await world();
  const off = await w.run(["readings", "again", "--json"]);
  assert.notEqual(off.code, 0);
  assert.match(off.out + off.err, /strom agents second smart[\s\S]*readings\.again\.off/u);
  await on();
  assert.notEqual((await w.run(["readings", "again"], AGENT)).code, 0);
  const dry = (await w.ok(["readings", "again", "--dry-run", "--json"], AGENT)).json;
  assert.deepEqual([dry.dryRun, dry.sources, dry.images, dry.tasks], [true, ["S0001", "S0002", "S0003"], 2, []]);
  assert.equal((await w.ok(["task", "list", "--json"])).json.tasks.length, 0);
  await w.ok(["mode", "archive"], { tty: true });
  assert.notEqual((await w.run(["readings", "again", "--dry-run"])).code, 0);
  w.cleanup();
});

test("a task of the entries, their blind readings in its brief though the first reading is clear; taken once; read twice: done", opts, async () => {
  const { w, on, started } = await world();
  await on();
  const one = (await w.ok(["readings", "again", "--limit", "2", "--json"])).json;
  assert.deepEqual([one.tasks, one.sources, one.left, one.already], [["T0001"], ["S0001", "S0002"], 1, 0]);
  const task = (await w.ok(["task", "show", "T1", "--json"])).json.task;
  assert.deepEqual([task.level, task.origin, task.where, task.subject], ["verify", "readings:again", ["S0001", "S0002"], ["P0002", "P0003"]]);
  const rest = (await w.ok(["readings", "again", "B1", "--images", "2", "--json"])).json;
  assert.deepEqual([rest.sources, rest.tasks], [["S0003"], ["T0002"]]);
  const none = await w.ok(["readings", "again", "--json"]);
  assert.deepEqual([none.json.sources, none.json.already], [[], 3]);

  started();
  const brief = (await w.ok(["session", "start", "T1"], AGENT)).out;
  const commands = [...brief.matchAll(/S000\d: strom (read M\d+ --blind --crop [\d.,]+)/gu)].map((m) => m[1]!);
  assert.equal(commands.length, 2, brief);
  for (const c of commands) await w.ok(c.split(" "), { env: { CLAUDECODE: "1", FAKE_CODEX_BLOCK: FOUND } });
  assert.deepEqual(started().map((x) => x.name), ["codex", "codex"]);
  assert.match((await w.ok(["brief"], AGENT)).out, /every entry of this task is read twice already/u);
  await w.ok(["session", "close", "--done", "přečteno, stejné", "--next", "další"], AGENT);
  w.cleanup();
});

test("its brief while the second reader cannot read, or once it is off: put off, nothing to read", opts, async () => {
  const { w, on } = await world();
  await on();
  await w.ok(["readings", "again"]);
  await w.ok(["agents", "second", "off"], { tty: true, answers: ["a"] });
  assert.match((await w.ok(["session", "start", "T1"], AGENT)).out, /the second reader is off: strom task park T0001/u);
  w.cleanup();
});

test("not taken: images two agents read, or nothing was found on; by who read them", opts, async () => {
  const { w, on } = await world();
  await on();
  await w.ok(["read", "M2", "--blind"], { env: { CLAUDECODE: "1", FAKE_CODEX_BLOCK: FOUND } });
  const again = async (...more: string[]) => (await w.ok(["readings", "again", "--dry-run", "--json", ...more])).json.sources;
  assert.deepEqual(await again(), ["S0001", "S0002"]);
  assert.deepEqual(await again("--only-agent", "claude"), ["S0001", "S0002"]);
  assert.deepEqual(await again("--only-agent", "codex"), []);
  assert.deepEqual(await again("--only-agent", "unknown"), []);
  assert.deepEqual(await again("--once"), ["S0001", "S0002"]);
  w.cleanup();
});
