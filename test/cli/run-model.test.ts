// An agent that does not take the model strom started it with (Codex: HTTP 400 "model is not supported", OpenCode:
// 410 "no longer available") stops the run with a sentence of what to do — never only the agent's raw error.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { looksLikeModelRejected } from "../../src/runners/runner.ts";
import { encodeImage } from "../../src/image/index.ts";
import { opts, world } from "./session.helpers.ts";

// Claude Code's own words (2.1.3xx) for a model it does not know or the account cannot use, as it ends a -p session
const CLAUDE_SAID = "There's an issue with the selected model (claude-lhota-9). It may not exist or you may not have access to it. Run --model to pick a different model.";

/** A stand-in Claude Code first on PATH (never the real one) that refuses its model the way the real one does: a result that is an error, exit 1. */
function refusingClaude(dir: string, env: Record<string, string | undefined>): void {
  const bin = path.join(dir, "bin-claude");
  fs.mkdirSync(bin, { recursive: true });
  const result = JSON.stringify({ type: "result", subtype: "success", is_error: true, result: CLAUDE_SAID, total_cost_usd: 0, num_turns: 1 });
  fs.writeFileSync(path.join(bin, "claude"), `#!/bin/sh\ncat > /dev/null\necho '${result.replace(/'/g, "'\\''")}'\nexit 1\n`, { mode: 0o755 });
  env.PATH = `${bin}${path.delimiter}${env.PATH}`;
}

test("a model the agent refuses: said, with the setting to change", opts, async () => {
  const w = await world();
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
  const script = path.join(w.dir, "agent-model.mjs");
  fs.writeFileSync(script, `process.stderr.write('ERROR: unexpected status 400 Bad Request: {"detail":"The \\'gpt-old\\' model is not supported when using Codex with a ChatGPT account."}\\n'); process.exit(1);\n`);
  w.env.STROM_RUNNER_SCRIPT = script;
  const r = await w.run(["run", "--agent", "script", "--model", "gpt-old", "--json"]);
  assert.equal(r.code, 1);
  assert.equal(r.json.stop, "model");
  assert.match(r.json.stopped, /script nepřijímá model gpt-old – zvolit jiný: strom config set model\.lead <model>/);
  // the task waits for the next run, nothing lost
  assert.equal(JSON.parse(fs.readFileSync(path.join(w.cwd, "data", "tasks", "T0001.json"), "utf8")).state, "open");
  w.cleanup();
});

test("what an agent says of a model it refuses — and what is no such thing", () => {
  for (const said of [
    "The 'gpt-old' model is not supported when using Codex with a ChatGPT account.",
    "410 Gone: model openai/gpt-4-turbo is no longer available",
    'Error: {"code":"model_not_found","message":"The model `x` does not exist"}',
    "API Error: 404 unknown model: claude-old",
    CLAUDE_SAID,
    "Error: Model not found: openrouter/lhota-9",
    "ProviderModelNotFoundError",
  ])
    assert.ok(looksLikeModelRejected(said), said);
  for (const said of ["Error: network timeout", "the agent failed: exit 1", "permission denied for strom"]) assert.ok(!looksLikeModelRejected(said), said);
});

test("Claude Code refusing its model in its own words: the run stops with model and a sentence of what to do, never the raw error", { skip: opts.skip || process.platform === "win32" }, async () => {
  const w = await world();
  try {
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    refusingClaude(w.dir, w.env);
    const r = await w.run(["run", "--agent", "claude", "--model", "claude-lhota-9", "--max", "1", "--json"]);
    assert.equal(r.code, 1, r.err);
    assert.equal(r.json.stop, "model", r.out);
    assert.match(r.json.stopped, /nepřijímá model claude-lhota-9 – zvolit jiný: strom config set model\.lead <model>/);
    assert.doesNotMatch(r.err, /agent selhal/);
    assert.equal(JSON.parse(fs.readFileSync(path.join(w.cwd, "data", "tasks", "T0001.json"), "utf8")).state, "open");
  } finally {
    w.cleanup();
  }
});

test("a reader of Claude Code refusing its model in its own words: the reading fails with that reason (rejected model)", { skip: opts.skip || process.platform === "win32" }, async () => {
  const w = await world();
  try {
    refusingClaude(w.dir, w.env);
    const scan = path.join(w.dir, "sken ř.jpg");
    fs.writeFileSync(scan, encodeImage({ width: 1708, height: 1331, channels: 3, data: new Uint8Array(1708 * 1331 * 3).fill(190) }, "jpeg"));
    const r = await w.run(["document", "read", scan, "--agent", "claude", "--model", "claude-lhota-9", "--json"]);
    assert.equal(r.json.state, "failed", r.out);
    assert.equal(r.json.failure.code, "model", r.out);
    assert.deepEqual(r.json.failure.params, { agent: "claude", model: "claude-lhota-9" });
    assert.match(r.json.error, /does not take the model claude-lhota-9 — choose another model/);
    const state = JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "reads", `${r.json.id}.json`), "utf8"));
    assert.equal(state.reports[0].rejected, "model");
  } finally {
    w.cleanup();
  }
});
