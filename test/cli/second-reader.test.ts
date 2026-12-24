// The second reader of the scans (strom agents second, core/secondreader.ts): off by default and then every reader is
// started with exactly the arguments it had; turned on only by the person, never by an agent, a script or a value in the
// research's folder; a blind reading then goes to it, whatever an agent's command names; not able to read — not here,
// signed out, its limit (also met while it reads) — the first reader reads and it is said. The agents are stand-ins that
// keep their command line: nothing real is started.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { Settings } from "../../src/core/config.ts";
import { keepSecond, secondHeld, secondReader } from "../../src/core/secondreader.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const images = path.join(import.meta.dirname, "..", "fixtures", "images");

/** A stand-in reader: keeps its command line, then what FAKE_<NAME> says — reads (writes its report), or ends in its plan's limit. */
const AGENT = `import fs from "node:fs";
const name = process.argv[2], args = process.argv.slice(3);
if (args.includes("--version") || args[0] === "auth" || args[0] === "login") { console.log("9.9.9"); process.exit(0); }
let stdin = "";
try { stdin = fs.readFileSync(0, "utf8"); } catch {}
fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ name, args }) + "\\n");
const said = process.env["FAKE_" + name.toUpperCase()] ?? "reads";
const print = (o) => console.log(JSON.stringify(o));
const p = stdin + "\\n" + args.join("\\n");
const blocks = [...new Set([...p.matchAll(/^- (M\\d{4}) · image (\\d+)/gm)].map((m) => "## Image " + m[2] + " · " + m[1] + "\\nresult: nothing\\nentries: žádný zápis Lhoták\\n"))].join("\\n");
if (name === "codex") {
  print({ type: "thread.started", thread_id: "t" });
  if (said !== "reads") {
    print({ type: "error", message: said });
    print({ type: "turn.failed", error: { message: said } });
    process.exit(1);
  }
  print({ type: "item.completed", item: { id: "i", type: "agent_message", text: blocks } });
  print({ type: "turn.completed", usage: { input_tokens: 10, cached_input_tokens: 0, output_tokens: 5 } });
} else {
  print({ type: "system", subtype: "init", session_id: "s", model: "opus-lhota" });
  print({ type: "result", subtype: "success", is_error: false, result: blocks, total_cost_usd: 0.1, num_turns: 1, duration_ms: 5, session_id: "s" });
}
`;

async function world() {
  const w = new World();
  // from the first command on, no PATH of this computer (strom remembers a terminal's): a real agent on it would start
  w.env.PATH = [path.join(w.dir, "agents"), "/usr/bin", "/bin"].join(path.delimiter);
  fs.symlinkSync(process.execPath, path.join(w.dir, "agents", "node"));
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota N 1847–1868", "--kinds", "baptism", "--places", "Lhota", "--years", "1847-1868"]);
  const scans = path.join(w.dir, "scans");
  fs.mkdirSync(scans);
  for (const f of ["s0001.jpg", "s0002.jpg"]) fs.copyFileSync(path.join(images, f), path.join(scans, f));
  await w.ok(["media", "add", scans, "--recordset", "B1"]);
  const script = path.join(w.dir, "agent.mjs");
  fs.writeFileSync(script, AGENT);
  const install = (...names: string[]) => {
    for (const n of names) fs.writeFileSync(path.join(w.dir, "agents", n), `#!/bin/sh\nexec "${process.execPath}" "${script}" ${n} "$@"\n`, { mode: 0o755 });
  };
  install("claude", "codex");
  const log = path.join(w.dir, "started.jsonl");
  Object.assign(w.env, { FAKE_LOG: log, CODEX_HOME: path.join(w.dir, "codex home") });
  const started = (): { name: string; args: string[] }[] => {
    const all = fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
    fs.rmSync(log, { force: true });
    return all;
  };
  const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  const read = (...more: string[]) => w.run(["read", "B1", "--images", "1-2", "--question", "Křty Lhotáků", ...more]);
  const journal = () => fs.readFileSync(path.join(w.cwd, ".strom", "metrics", "readers.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  return { w, install, started, config, read, journal };
}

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
  assert.equal(secondHeld(w.cwd, w.env, "codex", Date.parse(limit.resets) + 1), undefined);

  // not here
  await w.ok(["agents", "second", "always", "--with", "grok"], HUMAN);
  const missing = await read("--blind");
  assert.match(missing.out, /není na tomto počítači nainstalovaný/u);
  assert.deepEqual(started().map((s) => s.name), ["claude"]);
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
