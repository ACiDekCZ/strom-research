// The times of a CI run file by file (scripts/ci-times.ts, scripts/test-times-reporter.ts): TAP and times.jsonl read,
// a nested test's time never added to its parent's, an older run's TAP put to its files by their titles, the shards
// checked against the commit's files and their own sums, a shard that failed or left nothing still in the report.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  check,
  jobTimes,
  mapToFiles,
  markdown,
  parseArgs,
  parseTap,
  parseTimes,
  shardFiles,
  shardFromTap,
  shardFromTimes,
  shardSummary,
  tapUnescape,
  testFiles,
  titlesOf,
  type Report,
} from "../../scripts/ci-times.ts";
import { timesLine } from "../../scripts/test-times-reporter.ts";
import "../helpers.ts"; // run alone too: never the person's home and settings (it starts node --test of its own)

const ROOT = path.resolve(import.meta.dirname, "..", "..");

const TAP = `TAP version 13
# Subtest: a parent with a child
    # Subtest: the child
    ok 1 - the child
      ---
      duration_ms: 400.5
      type: 'test'
      ...
    1..1
ok 1 - a parent with a child
  ---
  duration_ms: 1000.25
  type: 'test'
  ...
# Subtest: issue \\#12 of a path C:\\\\x
ok 2 - issue \\#12 of a path C:\\\\x
  ---
  duration_ms: 3
  type: 'test'
  ...
# Subtest: only on a Mac
ok 3 - only on a Mac # SKIP the trash of macOS
  ---
  duration_ms: 0.5
  type: 'test'
  ...
# Subtest: a suite
    # Subtest: one of it
    not ok 1 - one of it
      ---
      duration_ms: 20
      type: 'test'
      ...
    1..1
not ok 4 - a suite
  ---
  duration_ms: 21
  type: 'suite'
  ...
# Subtest: test/unit/broken.test.ts
not ok 5 - test/unit/broken.test.ts
  ---
  duration_ms: 90
  type: 'test'
  ...
1..5
# tests 5
# suites 1
# pass 3
# fail 2
# cancelled 0
# skipped 1
# todo 0
# duration_ms 1500.5
`;

test("TAP: every result with its level and time, the directive apart from the name, the escapes undone, the sums", () => {
  const { tests, counts } = parseTap(TAP);
  assert.deepEqual(
    tests.map((t) => [t.name, t.nesting, t.kind, t.ms, t.ok, t.skip]),
    [
      ["the child", 1, "test", 400.5, true, false],
      ["a parent with a child", 0, "test", 1000.25, true, false],
      ["issue #12 of a path C:\\x", 0, "test", 3, true, false],
      ["only on a Mac", 0, "test", 0.5, true, true],
      ["one of it", 1, "test", 20, false, false],
      ["a suite", 0, "suite", 21, false, false],
      ["test/unit/broken.test.ts", 0, "test", 90, false, false],
    ],
  );
  assert.deepEqual(counts, { tests: 5, suites: 1, pass: 3, fail: 2, cancelled: 0, skipped: 1, todo: 0, duration_ms: 1500.5 });
  assert.equal(tapUnescape("a \\# b \\\\ c\\nd"), "a # b \\ c\nd");
});

test("titles in a file's source: quotes, a template's ${…} as anything, escapes, a title continued with +, any script; a subtest's t.test and a variable not", () => {
  const src = [
    `test("plain \\"quoted\\" title", () => {});`,
    `test('single ć', () => {});`,
    "test(`the ${kind} of ${n + 1} {braced}`, () => {});",
    `it.skip("skipped one", () => {});`,
    `describe("a suite", () => { it("Žluťoučký kůň \\u00e9", async (t) => { await t.test("nested, not top-level", () => {}); }); });`,
    `test("start of a long title " +`,
    `  "and its end", () => {});`,
    `test(nameOf(x), () => {});`,
    `contest("not a test", () => {});`,
    `test("名前 テスト", () => {});`,
  ].join("\n");
  const titles = titlesOf(src);
  const exact = titles.filter((t) => "exact" in t).map((t) => (t as { exact: string }).exact);
  assert.deepEqual(exact, ['plain "quoted" title', "single ć", "skipped one", "a suite", "Žluťoučký kůň é", "名前 テスト"]);
  const patterns = titles.filter((t) => "pattern" in t).map((t) => (t as { pattern: RegExp }).pattern);
  assert.equal(patterns.length, 2);
  assert.ok(patterns[0]!.test("the bridge of 3 {braced}"));
  assert.ok(!patterns[0]!.test("the bridge of 3"));
  assert.ok(patterns[1]!.test("start of a long title and its end"));
});

test("TAP's tests put to the shard's files in their order: a title shared by two files stays with the current one, a title no file gives stays with the file before, a file failed outside its tests by its path", () => {
  const files = [
    { file: "test/cli/a.test.ts", titles: titlesOf(`test("a one", f); test("shared", f); test(\`a \${x}\`, f);`) },
    { file: "test/cli/b.test.ts", titles: titlesOf(`test("shared", f); test("b one", f); for (const c of cs) test(c, f);`) },
    { file: "test/unit/c.test.ts", titles: titlesOf(`test("c one", f);`) },
    { file: "test/unit/d.test.ts", titles: titlesOf(`test("d one", f);`) },
  ];
  assert.deepEqual(mapToFiles(["a one", "shared", "a built", "shared", "b one", "made from a list", "test/unit/c.test.ts", "d one"], files), [
    "test/cli/a.test.ts",
    "test/cli/a.test.ts",
    "test/cli/a.test.ts",
    "test/cli/a.test.ts",
    "test/cli/b.test.ts",
    "test/cli/b.test.ts",
    "test/unit/c.test.ts",
    "test/unit/d.test.ts",
  ]);
  // a result before any title of the shard's files has no file
  assert.deepEqual(mapToFiles(["nothing knows me", "c one"], files), [undefined, "test/unit/c.test.ts"]);
});

test("the files of a shard as node --test --test-shard splits them: test/**/*.test.ts sorted by code unit, every Nth", () => {
  const files = testFiles([
    "test/unit/zeta.test.ts",
    "test/unit/a.test.ts",
    "test/cli/x.test.ts",
    "test/cli/x-y.test.ts",
    "test/top.test.ts",
    "test/unit/Alpha.test.ts",
    "test/helpers.ts",
    "test/fixtures/node_modules/p/q.test.ts",
    "src/core/x.test.ts",
    "",
  ]);
  // "-" sorts before ".", capitals before small letters (measured with Node's own shards)
  assert.deepEqual(files, ["test/cli/x-y.test.ts", "test/cli/x.test.ts", "test/top.test.ts", "test/unit/Alpha.test.ts", "test/unit/a.test.ts", "test/unit/zeta.test.ts"]);
  assert.deepEqual(shardFiles(files, 1, 4), ["test/cli/x-y.test.ts", "test/unit/a.test.ts"]);
  assert.deepEqual(shardFiles(files, 4, 4), ["test/unit/Alpha.test.ts"]);
});

test("a shard from TAP: a file's time is its top-level tests' (the nested child's 400 ms not added again), tests counted at every level, suites not", () => {
  const s = shardFromTap(3, TAP, [
    { file: "test/unit/a.test.ts", source: `test("a parent with a child", async (t) => { await t.test("the child", f); }); test("issue #12 of a path C:\\\\x", f);` },
    { file: "test/unit/b.test.ts", source: `test("only on a Mac", { skip: "x" }, f); describe("a suite", () => { it("one of it", f); });` },
    { file: "test/unit/broken.test.ts", source: `import "./missing.ts";` },
  ]);
  assert.equal(s.source, "tap");
  assert.deepEqual(
    s.files.map((f) => [f.file, f.testsMs, f.tests, f.failed]),
    [
      ["test/unit/a.test.ts", 1003.25, 3, 0],
      ["test/unit/b.test.ts", 21.5, 2, 1],
      ["test/unit/broken.test.ts", 90, 1, 1],
    ],
  );
  assert.equal(s.tests, 6);
  assert.equal(s.failed, 2);
  assert.equal(s.skipped, 1);
  assert.equal(s.unmapped, 0);
});

const TIMES = [
  `{"file":"test/unit/a.test.ts","kind":"test","name":"the child","nesting":1,"ms":400,"ok":true,"skip":false,"todo":false}`,
  `{"file":"test/unit/a.test.ts","kind":"test","name":"a parent","nesting":0,"ms":1000,"ok":true,"skip":false,"todo":false}`,
  `{"file":"test/unit/a.test.ts","kind":"file","ms":1600,"ok":true}`,
  `{"file":"test/unit/broken.test.ts","kind":"file","ms":90,"ok":false}`,
  `{"file":"test/unit/b.test.ts","kind":"test","name":"b one","nesting":0,"ms":5,"ok":false,"skip":false,"todo":false}`,
  `{"file":"test/unit/b.test.ts","kind":"test","name":"b skipped","nesting":0,"ms":0,"ok":true,"skip":true,"todo":false}`,
  `{"kind":"summary","counts":{"tests":5,"suites":0,"passed":2,"failed":2,"cancelled":0,"skipped":1,"todo":0},"ms":1700}`,
].join("\n");

test("a shard from times.jsonl: a file's whole time and its top-level tests' apart, a file that would not load one failed test, a line cut off left out", () => {
  const s = shardFromTimes(2, parseTimes(TIMES + `\n{"file":"test/unit/c.test.ts","ki`));
  assert.deepEqual(
    s.files.map((f) => [f.file, f.wallMs, f.testsMs, f.tests, f.failed, f.ok]),
    [
      ["test/unit/a.test.ts", 1600, 1000, 2, 0, true],
      ["test/unit/broken.test.ts", 90, 0, 1, 1, false],
      ["test/unit/b.test.ts", undefined, 5, 2, 1, true],
    ],
  );
  assert.equal(s.tests, 5);
  assert.deepEqual(s.sums, { tests: 5, pass: 2, fail: 2, skipped: 1, ms: 1700 });
  assert.match(shardSummary(parseTimes(TIMES), 2), /^The 2 slowest of 3 files:\n\n- `test\/unit\/a\.test\.ts` 1\.6 s\n- `test\/unit\/broken\.test\.ts` 0\.1 s \(1 failed\)\n$/);
  assert.equal(shardSummary([]), "No times of files (times.jsonl is empty).\n");
});

const job = (shard: number, conclusion: string, testStep = true) => ({
  name: `test (${shard})`,
  conclusion,
  started_at: "2026-12-01T10:00:00Z",
  completed_at: "2026-12-01T10:04:00Z",
  steps: [
    { name: "Set up job", started_at: "2026-12-01T10:00:00Z", completed_at: "2026-12-01T10:00:02Z" },
    { name: "Run npm ci --ignore-scripts", started_at: "2026-12-01T10:00:02Z", completed_at: "2026-12-01T10:00:10Z" },
    ...(testStep ? [{ name: `Tests, shard ${shard} of 8`, started_at: "2026-12-01T10:00:12Z", completed_at: "2026-12-01T10:03:55Z" }] : []),
    { name: "Complete job", started_at: "2026-12-01T10:03:58Z", completed_at: "2026-12-01T10:04:00Z" },
  ],
});

test("a job's time cut at its test step: setup before, the tests, after; a job that never reached it only whole", () => {
  assert.deepEqual(jobTimes(job(5, "success")), { name: "test (5)", shard: 5, conclusion: "success", jobS: 240, setupS: 12, testsS: 223, afterS: 5 });
  assert.deepEqual(jobTimes(job(6, "failure", false)), { name: "test (6)", shard: 6, conclusion: "failure", jobS: 240 });
  assert.deepEqual(jobTimes({ name: "typecheck", conclusion: "success", started_at: "2026-12-01T10:00:00Z", completed_at: "2026-12-01T10:00:14Z" }), {
    name: "typecheck",
    conclusion: "success",
    jobS: 14,
  });
});

test("the shards checked against the commit: every file once in its own shard and the counts equal the sums; a shard without results, a missing file and a count that differs are said", () => {
  const files = Array.from({ length: 16 }, (_, i) => `test/unit/f${String(i).padStart(2, "0")}.test.ts`);
  const expected = Array.from({ length: 8 }, (_, i) => shardFiles(files, i + 1, 8));
  const shards = expected.map((fs_, i) => ({
    shard: i + 1,
    source: "times" as const,
    files: fs_.map((file) => ({ file, wallMs: 100, testsMs: 90, tests: 2, failed: 0, ok: true })),
    tests: 4,
    failed: 0,
    skipped: 0,
    sums: { tests: 4 },
    unmapped: 0,
  }));
  const jobs = expected.map((_, i) => jobTimes(job(i + 1, "success")));
  const good = check({ shards, expected, jobs });
  assert.deepEqual(good.problems, []);
  assert.deepEqual(good.checks, [
    "files: 16 with results in 8 shard(s) of 8; the commit has 16 (16 in those shards), each once, in its shard",
    "tests: 32 counted = 32 the shards' sums say, shard by shard",
  ]);

  // tests written in a module two files import are named by the module: counted, but no file of the commit is it
  const helped = structuredClone(shards) as unknown as Report["shards"];
  for (const i of [1, 4]) helped[i]!.files.push({ file: "test/unit/rows.helpers.ts", testsMs: 50, tests: 3, failed: 0 } as never);
  assert.deepEqual(check({ shards: helped, expected, jobs }).problems, []);
  // a test file stopped before it ended has no time either, and is one that ran
  const stopped = structuredClone(shards) as unknown as Report["shards"];
  delete stopped[0]!.files[0]!.wallMs;
  assert.deepEqual(check({ shards: stopped, expected, jobs }).problems, []);

  const bad = structuredClone(shards) as typeof shards;
  bad[2] = { shard: 3, source: "none" as never, files: [], tests: 0, failed: 0, skipped: 0, sums: undefined as never, unmapped: 0 };
  bad[4]!.files.pop();
  bad[5]!.sums = { tests: 5 };
  bad[6]!.sums = undefined as never;
  const jobs2 = jobs.map((j) => (j.shard === 3 ? { ...j, conclusion: "cancelled" } : j));
  const r = check({ shards: bad, expected, jobs: jobs2 });
  assert.deepEqual(r.problems, [
    "files: 13 with results in 7 shard(s) of 8; the commit has 16 (14 in those shards)",
    "no results of 1 file(s): test/unit/f12.test.ts (shard 5)",
    "shard 3: no results (its job: cancelled)",
    "shard 6: 4 test(s) counted, its sums say 5",
    "shard 7: its sums are missing (stopped before the end?); 4 test(s) counted",
  ]);

  // the report still has every shard's job, the one without results too
  const report: Report = { run: { id: "1", sha: "0123456789abcdef", branch: "ci/x", conclusion: "failure", workflowS: 300 }, jobs: jobs2, shards: bad, expected, mode: "node", ...r };
  const md = markdown(report, { top: 3 });
  assert.match(md, /^## Run 1 · 01234567 · ci\/x · failure · workflow 5:00\n/);
  assert.match(md, /\n\| 3 \| cancelled 4:00 \| 12 s \| 3:43 \| 5 s \| — \| — \| — \| — \| — \| nothing \|\n/);
  assert.match(md, /\n- ✗ shard 3: no results \(its job: cancelled\)\n/);
  assert.match(md, /### The 3 slowest files \(of 13\)/);
});

test("the script's arguments: a run by its id or URL (its repository from the URL), a folder with a commit, a shard's file; anything else refused", () => {
  assert.equal(parseArgs(["49914288551"]).run, "49914288551");
  const u = parseArgs(["https://github.com/someone/other2/actions/runs/123/job/4", "--top", "5"]);
  assert.deepEqual([u.run, u.repo, u.top], ["123", "someone/other2", 5]);
  assert.throws(() => parseArgs(["run-12"]), /not a run: run-12/);
  assert.equal(parseArgs(["--dir", "x", "--sha", "abc"]).dir, "x");
  assert.equal(parseArgs(["--shard", "t.jsonl"]).shard, "t.jsonl");
  assert.throws(() => parseArgs([]), /usage/);
  assert.equal(parseArgs(["--last", "10", "--weights"]).last, 10);
  assert.throws(() => parseArgs(["--last", "10"]), /for the weights alone/);
  assert.throws(() => parseArgs(["123", "--last", "10", "--weights"]), /for the weights alone/);
  for (const n of ["0", "x", "51"]) assert.throws(() => parseArgs(["--last", n, "--weights"]), /a number of runs, 1 to 50/);
  assert.throws(() => parseArgs(["--frob"]), /unknown option --frob/);
});

test("the reporter's lines: a test, a suite, the file itself (its process) by its path, the run's sums; nothing for events of no time", () => {
  const cwd = path.join(os.tmpdir(), "repo");
  const file = path.join(cwd, "test", "unit", "x.test.ts");
  const name = path.join("test", "unit", "x.test.ts");
  const line = (type: string, data: object) => timesLine({ type, data } as never, cwd);
  assert.equal(line("test:complete", { file, name: "t", nesting: 1, details: { duration_ms: 5, passed: true, type: "test" } }), `{"file":"test/unit/x.test.ts","kind":"test","name":"t","nesting":1,"ms":5,"ok":true,"skip":false,"todo":false}`);
  assert.equal(line("test:complete", { file, name: "s", nesting: 0, skip: "no Mac", details: { duration_ms: 1, passed: false, type: "suite" } }), `{"file":"test/unit/x.test.ts","kind":"suite","name":"s","nesting":0,"ms":1,"ok":false,"skip":true,"todo":false}`);
  assert.equal(line("test:complete", { file, name, nesting: 0, details: { duration_ms: 70, passed: true, type: "test" } }), `{"file":"test/unit/x.test.ts","kind":"file","ms":70,"ok":true}`);
  assert.equal(line("test:summary", { counts: { tests: 1 }, duration_ms: 9 }), `{"kind":"summary","counts":{"tests":1},"ms":9}`);
  assert.equal(line("test:summary", { file, counts: { tests: 1 } }), undefined);
  assert.equal(line("test:start", { file, name: "t", nesting: 0 }), undefined);
});

test("this Node's own run with the reporter beside TAP: each file named with its process's time, nested times kept apart, TAP's titles find the same files", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-times-"));
  try {
    fs.mkdirSync(path.join(dir, "test", "sub"), { recursive: true });
    const a = `import test from "node:test";\ntest("a — Žluť", async (t) => { await t.test("a nested", () => {}); });\ntest(\`a \${1 + 1} built\`, () => {});\n`;
    const b = `import { describe, it } from "node:test";\ndescribe("b suite", () => { it("b it", () => {}); it("b skipped", { skip: "here" }, () => {}); });\n`;
    const c = `import test from "node:test";\ntest("名前", () => {});\n`;
    fs.writeFileSync(path.join(dir, "test", "a.test.ts"), a);
    fs.writeFileSync(path.join(dir, "test", "sub", "b.test.ts"), b);
    fs.writeFileSync(path.join(dir, "test", "sub", "c-d.test.ts"), c);
    const reporter = path.join(ROOT, "scripts", "test-times-reporter.ts");
    // a run of its own, not a child of this one
    const childEnv = { ...process.env };
    delete childEnv.NODE_TEST_CONTEXT;
    delete childEnv.NODE_OPTIONS;
    const r = spawnSync(
      process.execPath,
      ["--test", "--test-reporter", reporter, "--test-reporter-destination", "times.jsonl", "--test-reporter", "tap", "--test-reporter-destination", "tap.txt", "test/**/*.test.ts"],
      { cwd: dir, encoding: "utf8", env: childEnv },
    );
    assert.equal(r.status, 0, r.stderr);
    const times = shardFromTimes(1, parseTimes(fs.readFileSync(path.join(dir, "times.jsonl"), "utf8")));
    const byFile = Object.fromEntries(times.files.map((f) => [f.file, f]));
    assert.deepEqual(Object.keys(byFile).sort(), ["test/a.test.ts", "test/sub/b.test.ts", "test/sub/c-d.test.ts"]);
    for (const f of times.files) assert.ok(f.wallMs !== undefined && f.wallMs >= f.testsMs, `${f.file}: its process ${f.wallMs} ms, its tests ${f.testsMs} ms`);
    assert.equal(byFile["test/a.test.ts"]!.tests, 3);
    assert.equal(times.tests, times.sums?.tests);
    assert.equal(times.skipped, 1);
    const sources = testFiles(["test/a.test.ts", "test/sub/b.test.ts", "test/sub/c-d.test.ts"]).map((file) => ({ file, source: fs.readFileSync(path.join(dir, file), "utf8") }));
    const tap = shardFromTap(1, fs.readFileSync(path.join(dir, "tap.txt"), "utf8"), sources);
    assert.deepEqual(
      tap.files.map((f) => [f.file, f.tests]).sort(),
      times.files.map((f) => [f.file, f.tests]).sort(),
    );
    assert.equal(tap.tests, tap.sums?.tests);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
