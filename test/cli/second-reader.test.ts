// The second reader of the scans (strom agents second, core/secondreader.ts): off by default and then every reader is
// started with exactly the arguments it had; turned on only by the person, never by an agent, a script or a value in the
// research's folder; a blind reading then goes to it, whatever an agent's command names; not able to read — not here,
// signed out, its limit (also met while it reads) — the first reader reads and it is said. The agents are stand-ins that
// keep their command line: nothing real is started.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { readersWorld as world } from "../reader-stand-ins.ts";
import { Settings } from "../../src/core/config.ts";
import { keepSecond, secondHeld, secondReader } from "../../src/core/secondreader.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const HUMAN = { tty: true, answers: ["a"] };
/** A command line without what differs from one reading to the next (its folders and names). */
const shape = (args: string[]) => args.map((a) => a.replace(/(?:\/[^\s"']*|read-)[^"]*/gu, "<path>").replace(/^[0-9a-f]{8}-[0-9a-f-]{27}$/u, "<id>"));

test("off by default: a blind reading starts the reader it always did; the second reader is the person's alone to turn on, anyone's to turn off", opts, async () => {
  const { w, started, config, read } = await world();
  assert.equal(config().secondReader, undefined);
  assert.match((await w.ok(["agents", "second"])).out, /Druhý čtenář snímků: vypnuto/u);
  const first = await read("--blind");
  assert.equal(first.code, 0, first.err);
  assert.doesNotMatch(first.out, /druhý čtenář/iu);
  const plain = started();
  assert.deepEqual(plain.map((s) => s.name), ["claude"]);

  // an agent, a script, an agent in the app's environment: refused, nothing written
  for (const env of [{ CLAUDECODE: "1" }, {}, { STROM_FOR_APP: "1", CLAUDECODE: "1" }] as Record<string, string>[]) {
    const r = await w.run(["agents", "second", "always", "--with", "codex"], { env });
    assert.equal(r.code, 4, r.out);
    assert.match(r.err + r.out, /strom agents second always --with codex/);
  }
  assert.notEqual((await w.run(["config", "set", "secondReader", "always"])).code, 0);
  assert.equal(config().secondReader, undefined);
  // a value written into the research's folder turns on nothing
  const file = path.join(w.cwd, "strom.json");
  const own = { mode: "always", verify: "always", agent: "codex", model: "", effort: "" };
  const kept = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(kept), secondReader: own, secondReaders: { [w.cwd]: own } }, null, 2));
  assert.equal((await w.ok(["agents", "second", "--json"])).json.secondReader.mode, "off");
  fs.writeFileSync(file, kept);
  // the person's Enter is no; their yes keeps it whole
  const enter = await w.run(["agents", "second", "always", "--with", "codex"], { tty: true, answers: [""] });
  assert.match(enter.out, /Nic se nezměnilo/u);
  assert.equal(config().secondReader, undefined);
  await w.ok(["agents", "second", "always", "--with", "codex", "--model", "gpt-lhota", "--effort", "high"], HUMAN);
  assert.deepEqual(config().secondReader, { mode: "always", verify: "mode", agent: "codex", model: "gpt-lhota", effort: "high" });
  // no reader chosen, an option for a model: refused
  assert.equal((await w.run(["agents", "second", "always", "--with", "codex", "--model", "--yolo"], HUMAN)).code, 2);

  // off is anyone's; the reader stays chosen; then the arguments are the very ones as before
  await w.ok(["agents", "second", "off"], { env: { CLAUDECODE: "1" } });
  assert.deepEqual(config().secondReader, { mode: "off", verify: "mode", agent: "codex", model: "gpt-lhota", effort: "high" });
  assert.equal((await w.run(["agents", "second", "smart"], { env: { CLAUDECODE: "1" } })).code, 4);
  await read("--blind");
  const after = started();
  assert.deepEqual(after.map((s) => ({ ...s, args: shape(s.args) })), plain.map((s) => ({ ...s, args: shape(s.args) })));
  w.cleanup();
});

test("on: a blind reading goes to it whatever an agent names, a first reading never; who read is kept; for one research on this computer", opts, async () => {
  const { w, started, config, read, journal } = await world();
  await w.ok(["agents", "second", "always", "--with", "codex", "--model", "gpt-lhota", "--effort", "high"], HUMAN);
  await read();
  assert.deepEqual(started().map((s) => s.name), ["claude"]);
  const blind = await w.run(["read", "B1", "--images", "1-2", "--question", "Křty Lhotáků", "--blind", "--model", "haiku", "--json"], { env: { CLAUDECODE: "1" } });
  const [codex, ...others] = started();
  assert.equal(others.length, 0);
  assert.equal(codex!.name, "codex", blind.out);
  assert.equal(codex!.args[codex!.args.indexOf("--model") + 1], "gpt-lhota");
  assert.ok(codex!.args.includes('model_reasoning_effort="high"'));
  assert.deepEqual(blind.json.second, { ran: true, agent: "codex", model: "gpt-lhota", effort: "high" });
  const last = journal().at(-1);
  assert.deepEqual([last.agent, last.model, last.effort, last.blind, last.second], ["codex", "gpt-lhota", "high", true, true]);
  const report = fs.readFileSync(path.join(w.cwd, last.report), "utf8");
  assert.match(report, /^Agent: codex\nModel: gpt-lhota\nEffort: high$/mu);
  assert.doesNotMatch(report, /^Instead:/mu);

  // off for this research alone: the computer's value stays; taking the research's own away turns it on — the person's
  await w.ok(["agents", "second", "off", "--for-tree"], { env: { CLAUDECODE: "1" } });
  assert.equal(config().secondReader.mode, "always");
  assert.equal((await w.ok(["agents", "second", "--json"])).json.secondReader.from, "tree");
  await read("--blind");
  assert.deepEqual(started().map((s) => s.name), ["claude"]);
  assert.equal((await w.run(["agents", "second", "always", "--clear-tree"], { env: { CLAUDECODE: "1" } })).code, 4);
  await w.ok(["agents", "second", "always", "--clear-tree"], HUMAN);
  assert.equal(config().secondReaders, undefined);
  assert.equal((await w.ok(["agents", "second", "--json"])).json.secondReader.mode, "always");
  w.cleanup();
});

test("not able to read: the first reader reads and it is said — its limit met as it reads, then not tried before it resets; not here", opts, async () => {
  const { w, started, read, journal } = await world();
  await w.ok(["agents", "second", "always", "--with", "codex", "--model", "gpt-lhota", "--effort", "high"], HUMAN);
  w.env.FAKE_CODEX = "You've hit your usage limit. Upgrade to Pro, or try again in 3 hours 5 minutes.";
  const met = await read("--blind");
  assert.equal(met.code, 0, met.err);
  assert.deepEqual(started().map((s) => s.name), ["codex", "claude"]);
  assert.match(met.out, /Druhý čtenář OpenAI Codex CLI · gpt-lhota · high nečetl: limit účtu je vyčerpaný do .*Čte první čtenář: Claude Code/u);
  const [limit, instead] = journal().slice(-2);
  assert.equal(limit.outcome, "limit");
  assert.ok(Date.parse(limit.resets) > Date.now() + 2 * 3600_000, limit.resets);
  assert.deepEqual([instead.agent, instead.instead.agent, instead.instead.why, instead.instead.resets], ["claude", "codex", "limit", limit.resets]);
  assert.match(fs.readFileSync(path.join(w.cwd, instead.report), "utf8"), /^Instead: codex · gpt-lhota · high · limit · \d{4}-/mu);
  // until it resets: not started again
  const next = await w.run(["read", "B1", "--images", "1-2", "--question", "Křty Lhotáků", "--blind", "--json"]);
  assert.deepEqual(started().map((s) => s.name), ["claude"]);
  assert.deepEqual([next.json.second.ran, next.json.second.why], [false, "limit"]);
  assert.equal(secondHeld(w.cwd, w.env, { agent: "codex" }, Date.parse(limit.resets) + 1), undefined);

  // not here
  await w.ok(["agents", "second", "always", "--with", "grok"], HUMAN);
  const missing = await read("--blind");
  assert.match(missing.out, /není na tomto počítači nainstalovaný/u);
  assert.deepEqual(started().map((s) => s.name), ["claude"]);
  w.cleanup();
});

test("its service refuses the model: the first reader reads, the settings say why, it is not tried again with that model for a while; another model is", opts, async () => {
  const { w, started, read, journal } = await world();
  await w.ok(["agents", "second", "always", "--with", "codex", "--model", "gpt-lhota", "--effort", "high"], HUMAN);
  w.env.FAKE_CODEX = "The 'gpt-lhota' model is not supported when using Codex with a ChatGPT account.";
  const met = await read("--blind");
  assert.equal(met.code, 0, met.err);
  assert.deepEqual(started().map((s) => s.name), ["codex", "claude"]);
  assert.match(met.out, /nečetl: jeho služba model odmítla.*Čte první čtenář: Claude Code/u);
  const [refused, instead] = journal().slice(-2);
  assert.deepEqual([refused.outcome, refused.modelRejected, instead.instead.why], ["error", true, "model"]);
  // said where it is set, and in what the Strom app reads
  assert.match((await w.ok(["agents", "second"])).out, /jeho služba model odmítla/u);
  assert.deepEqual((await w.ok(["agents", "second", "--json"])).json.secondReader.held, { why: "model" });
  // not started again with it — also after another model of that agent read
  const next = await w.run(["read", "B1", "--images", "1-2", "--question", "Křty Lhotáků", "--blind", "--json"]);
  assert.deepEqual(started().map((s) => s.name), ["claude"]);
  assert.deepEqual([next.json.second.ran, next.json.second.why], [false, "model"]);
  const at = Date.parse(refused.at);
  const lhota = { agent: "codex", model: "gpt-lhota" };
  assert.deepEqual(secondHeld(w.cwd, w.env, lhota, at + 59 * 60_000), { why: "model" });
  assert.equal(secondHeld(w.cwd, w.env, lhota, at + 61 * 60_000), undefined);
  assert.equal(secondHeld(w.cwd, w.env, { agent: "codex" }), undefined, "the agent itself reads");
  delete w.env.FAKE_CODEX;
  await w.ok(["agents", "second", "always", "--model", "gpt-lhotka"], HUMAN);
  assert.equal((await w.ok(["agents", "second", "--json"])).json.secondReader.held, undefined);
  await read("--blind");
  assert.deepEqual(started().map((s) => s.name), ["codex"]);
  assert.deepEqual(secondHeld(w.cwd, w.env, lhota), { why: "model" });
  w.cleanup();
});

test("what is kept is checked each time: a model that is an option, an unknown agent, a broken value are off", opts, () => {
  const w = new World();
  fs.mkdirSync(w.env.STROM_CONFIG_DIR!, { recursive: true });
  const settings = new Settings(w.env, {});
  for (const bad of [{ mode: "always", verify: "mode", agent: "codex", model: "--yolo" }, { mode: "always", verify: "mode", agent: "sh" }, { mode: "always", verify: "mode" }, { mode: "ano", agent: "codex" }]) {
    settings.config.secondReader = bad as never;
    assert.equal(secondReader(settings).mode, "off", JSON.stringify(bad));
  }
  keepSecond(settings, { mode: "smart", verify: "always", reader: { agent: "codex", model: "", effort: "" }, from: "tree" }, { tree: w.dir });
  assert.deepEqual([secondReader(settings, w.dir).mode, secondReader(settings, path.join(w.dir, "jiný")).mode], ["smart", "off"]);
  w.cleanup();
});
