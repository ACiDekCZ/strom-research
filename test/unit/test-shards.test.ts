// The shards of the whole suite on GitHub (scripts/test-shards.ts, .github/workflows/test.yml): every test file of
// the repository in exactly one shard in either mode, the same plan for the same files and weights, the long files
// each in a shard of its own, mode node the very split of node --test --test-shard (the way back), a bad plan or mode
// refused before any test runs; scripts/ci-times.ts checks a run against the plan it wrote.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { diskTestFiles, formatWeights, modeOf, parseWeights, plan, planProblems, WEIGHTS_FILE } from "../../scripts/test-shards.ts";
import { parseShardFile, shardFromTimes, parseTimes, weightsOf } from "../../scripts/ci-times.ts";
import "../helpers.ts"; // run alone too: never the person's home and settings (it starts node --test of its own)

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const SCRIPT = path.join(ROOT, "scripts", "test-shards.ts");
const weights = parseWeights(fs.readFileSync(path.join(ROOT, WEIGHTS_FILE), "utf8"));

test("this repository's test files in eight shards, weighted and as Node splits them: each file in exactly one, no shard empty, the same plan whatever order the files come in", () => {
  const files = diskTestFiles(ROOT);
  assert.ok(files.length > 100, `${files.length} test files`);
  assert.ok(files.includes("test/unit/test-shards.test.ts"));
  for (const mode of ["weighted", "node"] as const) {
    const p = plan(files, 8, mode, weights);
    assert.equal(p.length, 8);
    assert.deepEqual(planProblems(p, files), [], mode);
    assert.deepEqual(p.flat().sort(), files, mode);
    for (const s of p) assert.deepEqual(s, [...s].sort(), `${mode}: a shard's files sorted`);
    assert.deepEqual(plan([...files].reverse(), 8, mode, weights), p, `${mode}: the same plan from another order`);
  }
});

test("the files of more than 100 s on GitHub each in a shard of its own, and the shards' weights within a file of each other", () => {
  const files = diskTestFiles(ROOT);
  const long = files.filter((f) => (weights[f] ?? 0) > 100);
  assert.ok(long.length >= 2 && long.length <= 8, `long files: ${long.join(", ")}`);
  const p = plan(files, 8, "weighted", weights);
  const shardOf = (f: string) => p.findIndex((s) => s.includes(f));
  assert.equal(new Set(long.map(shardOf)).size, long.length, long.map((f) => `${f} → ${shardOf(f) + 1}`).join(", "));
  const known = files.map((f) => weights[f]).filter((w): w is number => w !== undefined).sort((a, b) => a - b);
  const median = known[Math.floor(known.length / 2)]!;
  const loads = p.map((s) => s.reduce((t, f) => t + (weights[f] ?? median), 0));
  const biggest = Math.max(...files.map((f) => weights[f] ?? median));
  assert.ok(Math.max(...loads) - Math.min(...loads) <= biggest, `loads ${loads.map(Math.round).join(", ")}`);
});

test("weighted: longest first to the shard with the least so far, ties to the lower shard; a file without a weight counts as the median, a weight without a file is left out", () => {
  const files = ["test/a.test.ts", "test/b.test.ts", "test/c.test.ts", "test/d.test.ts", "test/nový.test.ts"];
  const w = { "test/a.test.ts": 100, "test/b.test.ts": 60, "test/c.test.ts": 50, "test/d.test.ts": 10, "test/gone.test.ts": 999 };
  // the new one counts as the median of 10, 50, 60, 100: 60. a 100 → 1; b 60 → 2; nový 60 → 2 (120); c 50 → 1 (150); d 10 → 2
  assert.deepEqual(plan(files, 2, "weighted", w), [["test/a.test.ts", "test/c.test.ts"], ["test/b.test.ts", "test/d.test.ts", "test/nový.test.ts"]]);
  // no weights at all: every file the same, so one after another
  assert.deepEqual(plan(files.slice(0, 4), 2, "weighted"), [["test/a.test.ts", "test/c.test.ts"], ["test/b.test.ts", "test/d.test.ts"]]);
  // more shards than files: the rest empty, not a problem then
  const p = plan(["test/a.test.ts"], 3, "weighted", w);
  assert.deepEqual(p, [["test/a.test.ts"], [], []]);
  assert.deepEqual(planProblems(p, ["test/a.test.ts"]), []);
  assert.throws(() => plan(files, 0, "weighted"), /not a number of shards/);
});

test("a plan that loses a file, has one twice, one not of the commit or an empty shard is refused, each said", () => {
  const files = ["test/a.test.ts", "test/b.test.ts", "test/c.test.ts"];
  assert.deepEqual(planProblems([["test/a.test.ts", "test/b.test.ts"], ["test/b.test.ts", "test/x.test.ts"], []], files), [
    "in no shard: test/c.test.ts",
    "in more than one shard: test/b.test.ts (1, 2)",
    "not a test file of the commit: test/x.test.ts",
    "shard 3 has no file",
  ]);
});

test("the modes and the weights' file: an unknown mode or a weight that is not seconds refused; written sorted in tenths and read back the same", () => {
  assert.equal(modeOf(undefined), "weighted");
  assert.equal(modeOf(""), "weighted");
  assert.equal(modeOf("node"), "node");
  assert.throws(() => modeOf("fast"), /unknown mode "fast"/);
  assert.throws(() => parseWeights(`{"test/a.test.ts": -1}`), /not seconds/);
  assert.throws(() => parseWeights(`{"test/a.test.ts": "5"}`), /not seconds/);
  assert.throws(() => parseWeights(`[1]`), /not an object/);
  const text = formatWeights({ "test/ž.test.ts": 1.26, "test/a.test.ts": 133.04 });
  assert.equal(text, `{\n  "test/a.test.ts": 133,\n  "test/ž.test.ts": 1.3\n}\n`);
  assert.deepEqual(parseWeights(text), { "test/a.test.ts": 133, "test/ž.test.ts": 1.3 });
  // the repository's own file is in that form
  assert.equal(fs.readFileSync(path.join(ROOT, WEIGHTS_FILE), "utf8"), formatWeights(weights));
});

test("ci-times reads a shard's mode and files from its shard.txt and a run's files' times as weights", () => {
  assert.deepEqual(parseShardFile("mode: weighted\ntest/a.test.ts\ntest/b.test.ts\n"), { mode: "weighted", files: ["test/a.test.ts", "test/b.test.ts"] });
  assert.deepEqual(parseShardFile("mode: node\n"), { mode: "node", files: [] });
  assert.throws(() => parseShardFile("test/a.test.ts\n"), /starts? with its mode|does not start/);
  assert.throws(() => parseShardFile("mode: fast\n"), /unknown mode/);
  const s = shardFromTimes(
    1,
    parseTimes(`{"file":"test/a.test.ts","kind":"test","name":"t","nesting":0,"ms":5,"ok":true,"skip":false,"todo":false}\n{"file":"test/a.test.ts","kind":"file","ms":1234,"ok":true}\n`),
  );
  assert.deepEqual(weightsOf({ shards: [s] }), { "test/a.test.ts": 1.234 });
});

/** The files a node --test run in `dir` gave its tests, from the times reporter. */
function ranFiles(dir: string, args: string[]): string[] {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  delete env.NODE_OPTIONS;
  const reporter = path.join(ROOT, "scripts", "test-times-reporter.ts");
  const r = spawnSync(process.execPath, ["--test", "--test-reporter", reporter, "--test-reporter-destination", "times.jsonl", ...args], { cwd: dir, encoding: "utf8", env });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  const lines = parseTimes(fs.readFileSync(path.join(dir, "times.jsonl"), "utf8"));
  return [...new Set(lines.filter((l) => l.kind === "file").map((l) => l.file!))].sort();
}

test("mode node is the very split of node --test --test-shard, and a weighted shard's files given to node --test run exactly those", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "test-shards-"));
  try {
    const names = ["test/x.test.ts", "test/x-y.test.ts", "test/Alpha.test.ts", "test/a.test.ts", "test/sub/ž.test.ts", "test/sub/名前.test.ts", "test/zeta.test.ts"];
    for (const f of names) {
      fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true });
      fs.writeFileSync(path.join(dir, f), `import test from "node:test";\ntest(${JSON.stringify(f)}, () => {});\n`);
    }
    fs.mkdirSync(path.join(dir, "test", ".hidden"));
    fs.writeFileSync(path.join(dir, "test", ".hidden", "h.test.ts"), `import test from "node:test";\ntest("hidden", () => {});\n`);
    const files = diskTestFiles(dir);
    assert.equal(files.length, names.length);
    const nodePlan = plan(files, 3, "node");
    for (let i = 1; i <= 3; i++) assert.deepEqual(ranFiles(dir, [`--test-shard=${i}/3`, "test/**/*.test.ts"]), nodePlan[i - 1], `shard ${i}/3`);
    const weighted = plan(files, 3, "weighted", { "test/zeta.test.ts": 50, "test/sub/名前.test.ts": 40 });
    assert.deepEqual(ranFiles(dir, weighted[1]!), weighted[1]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the script: a shard's files one a line, all eight together every file once; an unknown shard, mode or argument fails with nothing printed", () => {
  const env = { ...process.env };
  delete env.TEST_SHARDS;
  const runIt = (...args: string[]) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: "utf8", env });
  const got: string[] = [];
  for (let i = 1; i <= 8; i++) {
    const r = runIt(`${i}/8`);
    assert.equal(r.status, 0, r.stderr);
    got.push(...r.stdout.split("\n").filter(Boolean));
  }
  assert.deepEqual(got.sort(), diskTestFiles(ROOT));
  const viaEnv = spawnSync(process.execPath, [SCRIPT, "2/8"], { cwd: ROOT, encoding: "utf8", env: { ...env, TEST_SHARDS: "node" } });
  assert.deepEqual(viaEnv.stdout.split("\n").filter(Boolean), plan(diskTestFiles(ROOT), 8, "node")[1]);
  for (const [args, msg] of [
    [["9/8"], /no shard 9\/8/],
    [["1/8", "--mode", "fast"], /unknown mode "fast"/],
    [["--frob"], /unknown argument --frob/],
    [[], /usage/],
  ] as const) {
    const r = runIt(...args);
    assert.equal(r.status, 1, args.join(" "));
    assert.equal(r.stdout, "");
    assert.match(r.stderr, msg);
  }
  const p = runIt("--plan", "--json");
  assert.equal(p.status, 0, p.stderr);
  assert.equal(JSON.parse(p.stdout).shards.length, 8);
});
