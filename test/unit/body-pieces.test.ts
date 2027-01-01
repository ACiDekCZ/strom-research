// What the bridge reads in pieces — a request's body, a strom's words — is never made text piece by piece: a letter of
// several bytes cut between two of them would be damaged. The stream decodes (setEncoding), or the bytes are put together
// first. So are an agent's words (src/runners) and a connector's. That a cut letter comes whole: batches.test (a batch's note), live-read.test (a reading's), material-sort.test.

import "../helpers.ts"; // run alone too: never the person's home and settings
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { claudeRunner } from "../../src/runners/claude.ts";
import { scriptRunner } from "../../src/runners/script.ts";

test("the bridge never makes text of one piece of a body", () => {
  const core = path.join(import.meta.dirname, "..", "..", "src", "core");
  const files = fs.readdirSync(core).filter((f) => /^(live|warmwriter|phone|device|receive|handin).*\.ts$/.test(f));
  assert.ok(files.length > 5);
  const runners = path.join(core, "..", "runners");
  const wrong = files.flatMap((f) => fs.readFileSync(path.join(core, f), "utf8").split("\n").flatMap((l, i) => (/\+=? *\(?\w+\.toString\("utf-?8"\)/.test(l) ? [`${f}:${i + 1} ${l.trim()}`] : [])));
  assert.deepEqual(wrong, []);
  // a runner's: no piece made text by itself at all (a StringDecoder's write, or the stream's own)
  const pieces = fs.readdirSync(runners).filter((f) => f.endsWith(".ts")).flatMap((f) => fs.readFileSync(path.join(runners, f), "utf8").split("\n").flatMap((l, i) => (/\b(?:d|data|chunk)\.toString\(/.test(l) ? [`${f}:${i + 1} ${l.trim()}`] : [])));
  assert.deepEqual(pieces, []);
});

test("a letter cut between two pieces of an agent's output comes whole: the script runner, Claude's error output", { skip: process.platform === "win32" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-pieces-"));
  const said = "denied: Žofie Lhotáková, Анна Лгота 🌳";
  // each byte a write of its own, on the output and the error output
  const program = (out: string) => `const b = Buffer.from(${JSON.stringify(`${said}\n`)}); for (const x of b) { process.${out}.write(Buffer.from([x])); await new Promise((r) => setTimeout(r, 1)); } process.exitCode = 3;`;
  try {
    for (const out of ["stdout", "stderr"]) {
      const script = path.join(dir, `${out}.mjs`);
      fs.writeFileSync(script, program(out));
      const r = await scriptRunner.run({ cwd: dir, prompt: "p", kickoff: "k", env: { PATH: process.env.PATH ?? "", STROM_RUNNER_SCRIPT: script }, logFile: path.join(dir, `${out}.log`) });
      assert.equal(r.text, said);
      assert.equal(fs.readFileSync(path.join(dir, `${out}.log`), "utf8").includes("\uFFFD"), false);
    }
    const bin = path.join(dir, "bin");
    fs.mkdirSync(bin);
    fs.writeFileSync(path.join(bin, "claude.mjs"), program("stderr"));
    fs.writeFileSync(path.join(bin, "claude"), `#!/bin/sh\nexec "${process.execPath}" "${path.join(bin, "claude.mjs")}"\n`, { mode: 0o755 });
    await claudeRunner.run({ cwd: dir, prompt: "p", kickoff: "k", env: { PATH: `${bin}:${process.env.PATH ?? ""}`, HOME: dir }, logFile: path.join(dir, "claude.log") });
    const log = fs.readFileSync(path.join(dir, "claude.log"), "utf8");
    assert.ok(log.includes(said), log);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
