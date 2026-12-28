// The shards of the whole suite on GitHub (scripts/test-shards.ts, .github/workflows/test.yml): every test file of
// the repository in exactly one shard in either mode, the same plan for the same files and weights, the shards ending
// near each other, a new file counted as a long one, weights grown old said and never in the way, mode node the very split of node --test --test-shard (the way back), a bad plan or mode
// refused before any test runs; scripts/ci-times.ts checks a run against the plan it wrote.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { diskTestFiles, formatWeights, modeOf, parseWeights, plan, planProblems, shardEnd, SLOTS, staleWeights, unknownSeconds, WEIGHTS_FILE } from "../../scripts/test-shards.ts";
import { fitWeights, parseShardFile, shardFromTimes, parseTimes, weightsOf } from "../../scripts/ci-times.ts";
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

test("the shards of this repository end near each other by the weights, and no later than the most work of a shard and its longest file allow", () => {
  const files = diskTestFiles(ROOT);
  const unknown = unknownSeconds(files, weights);
  const time = (f: string) => weights[f] ?? unknown;
  const ends = plan(files, 8, "weighted", weights).map((s) => shardEnd(s, time));
  const even = files.reduce((t, f) => t + time(f), 0) / 8 / SLOTS;
  const longest = Math.max(...files.map(time));
  // an even split ends at `even`; one file more on a slot is the most a plan may add
  assert.ok(Math.max(...ends) <= even + longest / 2, `ends ${ends.map(Math.round).join(", ")}, even ${Math.round(even)}, the longest file ${Math.round(longest)}`);
});

test("a shard's end: its files in their order, three at once, the next where one ended", () => {
  const t: Record<string, number> = { a: 5, b: 1, c: 2, d: 3, e: 10 };
  const time = (f: string) => t[f]!;
  assert.equal(shardEnd([], time), 0);
  assert.equal(shardEnd(["a", "b", "c"], time), 5);
  assert.equal(shardEnd(["a", "b", "c", "d"], time), 5); // d after b: 1 + 3
  assert.equal(shardEnd(["a", "b", "c", "d", "e"], time), 12); // e after c: 2 + 10
  assert.equal(shardEnd(["e", "a", "b", "c", "d"], time), 10); // the long one first runs beside the rest
});

test("weighted: a long file late in the alphabet does not run on alone at the end of its shard: the other shard takes more of the work", () => {
  // the same work in both shards would be z and 12 of the short ones against 18 of them: z begins at 40 and ends at 100
  const short = Array.from({ length: 30 }, (_, i) => `test/a${String(i).padStart(2, "0")}.test.ts`);
  const w: Record<string, number> = { ...Object.fromEntries(short.map((f) => [f, 10])), "test/z.test.ts": 60 };
  const time = (f: string) => w[f]!;
  assert.equal(shardEnd([...short.slice(0, 12), "test/z.test.ts"], time), 100);
  const p = plan(Object.keys(w), 2, "weighted", w);
  assert.deepEqual(planProblems(p, Object.keys(w)), []);
  assert.ok(Math.max(...p.map((s) => shardEnd(s, time))) <= 90, JSON.stringify(p.map((s) => [s.length, shardEnd(s, time)])));
});

test("weighted: ties to the lower shard; a file without a weight counts as a long one, the weight of a deleted file changes nothing", () => {
  const known = Array.from({ length: 20 }, (_, i) => `test/k${String(i).padStart(2, "0")}.test.ts`);
  const w: Record<string, number> = Object.fromEntries(known.map((f, i) => [f, i + 1]));
  // nine of ten known files are shorter: 19 of 1 … 20, not their median 11
  assert.equal(unknownSeconds(known, w), 19);
  assert.equal(unknownSeconds(["test/nový.test.ts"], {}), 1);
  // the times of files that are gone do not make a new file longer, nor move any other
  const old = { ...w, "test/gone.test.ts": 999, "test/gone2.test.ts": 999, "test/gone3.test.ts": 999 };
  const files = [...known, "test/nový.test.ts", "test/名前.test.ts"];
  assert.equal(unknownSeconds(files, old), 19);
  assert.deepEqual(plan(files, 4, "weighted", old), plan(files, 4, "weighted", w));
  assert.deepEqual(planProblems(plan(files, 4, "weighted", old), files), []);
  // a new file is planned as one of 19 s would be
  assert.deepEqual(plan(files, 4, "weighted", w), plan(files, 4, "weighted", { ...w, "test/nový.test.ts": 19, "test/名前.test.ts": 19 }));
  // no weights at all: every file the same, so one after another
  const four = known.slice(0, 4);
  assert.deepEqual(plan(four, 2, "weighted"), [[four[0], four[2]], [four[1], four[3]]]);
  // more shards than files: the rest empty, not a problem then
  const few = plan([known[0]!], 3, "weighted", w);
  assert.deepEqual(few, [[known[0]], [], []]);
  assert.deepEqual(planProblems(few, [known[0]!]), []);
  assert.throws(() => plan(files, 0, "weighted"), /not a number of shards/);
});

test("weights grown old: more than one file of twenty without a time is said with the command that renews them, fewer or a deleted file's time is not", () => {
  const files = Array.from({ length: 40 }, (_, i) => `test/f${i}.test.ts`);
  const w = (without: number) => Object.fromEntries(files.slice(without).map((f) => [f, 1]));
  assert.equal(staleWeights(files, w(0)), undefined);
  assert.equal(staleWeights(files, w(2)), undefined);
  assert.equal(staleWeights(files, { ...w(2), "test/gone.test.ts": 5 }), undefined);
  assert.match(staleWeights(files, w(3))!, /^3 of 40 test files .* node scripts\/ci-times\.ts --last 10 --weights > scripts\/test-weights\.json$/);
});

test("the script with old weights: the warning once for the run, on stderr, an annotation on GitHub; the files printed and the exit code as ever", () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "test-shards-old-")));
  try {
    fs.mkdirSync(path.join(dir, "scripts"));
    fs.mkdirSync(path.join(dir, "test"));
    const script = path.join(dir, "scripts", "test-shards.ts");
    fs.copyFileSync(SCRIPT, script);
    for (const f of ["a", "b", "c", "d"]) fs.writeFileSync(path.join(dir, "test", `${f}.test.ts`), "");
    fs.writeFileSync(path.join(dir, WEIGHTS_FILE), formatWeights({ "test/a.test.ts": 3, "test/gone.test.ts": 9 }));
    const runIt = (github: string | undefined, ...args: string[]) => {
      const env = { ...process.env };
      delete env.TEST_SHARDS;
      delete env.GITHUB_ACTIONS;
      if (github) env.GITHUB_ACTIONS = github;
      const r = spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8", env });
      assert.equal(r.status, 0, r.stderr);
      return r;
    };
    const first = runIt("true", "1/2");
    assert.match(first.stderr, /^::warning title=Test weights::3 of 4 test files .*\n$/);
    const second = runIt("true", "2/2");
    assert.doesNotMatch(second.stderr, /Test weights|no time in/);
    assert.deepEqual((first.stdout + second.stdout).split("\n").filter(Boolean).sort(), diskTestFiles(dir));
    assert.match(runIt(undefined, "--plan", "2").stderr, /^test-shards: 3 of 4 test files /);
    assert.doesNotMatch(runIt("true", "1/2", "--mode", "node").stderr, /no time in/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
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

test("weights of several runs: each file's time without the speed of the runner it met, a file only one run knows too; one slow runner makes none of its files longer", () => {
  const took: Record<string, number> = { "test/a.test.ts": 40, "test/b.test.ts": 10, "test/c.test.ts": 20, "test/d.test.ts": 30, "test/ž.test.ts": 5 };
  const on = (speed: number, ...files: string[]) => Object.fromEntries(files.map((f) => [f, took[f]! * speed]));
  const [a, b, c, d, z] = Object.keys(took) as [string, string, string, string, string];
  const w = fitWeights([on(1, a, b), on(1, c, d), on(2, a, c), on(1, b, d), on(1, a, d), on(0.5, b, c, z)]);
  assert.deepEqual(Object.keys(w).sort(), Object.keys(took).sort());
  // the same proportions as the files' true times, whatever the runners were
  for (const f of Object.keys(took)) assert.ok(Math.abs(w[f]! / w[a]! / (took[f]! / took[a]!) - 1) < 0.01, `${f}: ${w[f]} of ${w[a]}`);
  assert.deepEqual(fitWeights([]), {});
  // a run alone tells nothing apart: its times as they are, up to the speed all its shards share
  const one = fitWeights([on(1, a, b), on(1, c, d)]);
  assert.ok(Math.abs(one[a]! - 40) < 1e-6 && Math.abs(one[d]! - 30) < 1e-6, JSON.stringify(one));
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
