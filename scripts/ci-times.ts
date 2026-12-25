// The times of a run of `.github/workflows/test.yml` (the whole suite in eight shards), file by file: what each shard's
// job spent on its setup, its tests and after them, which test files it ran and how long each took, and whether the
// shards together ran every test file of the commit and the tests their sums say. Only reads: `gh api` and
// `gh run download` (the artifacts tap-1 … tap-8), the commit's test files from git.
//
//   node scripts/ci-times.ts <run id|run URL> [--repo OWNER/NAME] [--top N] [--all] [--json] [--from-tap]
//   node scripts/ci-times.ts --dir <folder with tap-N/> --sha <commit> [--jobs <jobs.json>] …   (downloaded before)
//   node scripts/ci-times.ts --shard <times.jsonl>      a shard's slowest files, for its summary on the run's page
//   node scripts/ci-times.ts --last 10 --weights > scripts/test-weights.json   the files' times, for the weighted
//                                                   shards: of the last green runs, without the speed of their runners
//   node scripts/ci-times.ts <run> --weights        the files' times of one run, as its runners took them
//
// Which files a shard ran is checked against the plan of the run: the files the weighted shards wrote they were given
// (shard.txt beside the TAP), every test file of the commit in exactly one of them; where a shard wrote none, the plan
// scripts/test-shards.ts makes today of the weights of its commit. A run without shard.txt split them as Node does.
//
// A shard's times.jsonl (scripts/test-times-reporter.ts, since it was added) names each test's file and the time of
// the whole file (its process, imports too). An older run has only TAP, which names neither: its tests are put to
// the shard's files (the commit's test/**/*.test.ts as the run's plan gives them, sorted; TAP lists them file by
// file in that order) by their titles in the files' source, and a file's time is the sum of
// its top-level tests' (its imports not counted). A nested test's time is in its parent's and never added to it.
// --from-tap reads TAP even where times.jsonl is, to see how well the titles find the files.
//
// A shard whose job failed, was cancelled or hit its time limit is in the report all the same: its steps, and what
// its files left (a times.jsonl is written test by test).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { diskTestFiles, formatWeights, modeOf, parseWeights, plan, planProblems, testFiles, WEIGHTS_FILE, type Mode, type Weights } from "./test-shards.ts";

export { testFiles };

export const SHARDS = 8;
const TEST_STEP = /^Tests, shard (\d+) of (\d+)$/;

// ---------------------------------------------------------------------------------------------------------------
// TAP

export interface TapTest {
  name: string;
  nesting: number;
  kind: "test" | "suite";
  ms: number;
  ok: boolean;
  skip: boolean;
  todo: boolean;
}

export interface Counts {
  tests?: number;
  suites?: number;
  pass?: number;
  fail?: number;
  cancelled?: number;
  skipped?: number;
  todo?: number;
  duration_ms?: number;
}

/** Node's TAP reporter escapes `\`, `#` and line breaks in a name; this undoes it. */
export function tapUnescape(s: string): string {
  return s.replace(/\\([\\#nrtbfv])/g, (_, c: string) =>
    c === "n" ? "\n" : c === "r" ? "\r" : c === "t" ? "\t" : c === "b" ? "\b" : c === "f" ? "\f" : c === "v" ? "\v" : c,
  );
}

/** Every result of a TAP file of `node --test` (in its order) and its closing sums. */
export function parseTap(text: string): { tests: TapTest[]; counts: Counts } {
  const lines = text.split(/\r?\n/);
  const tests: TapTest[] = [];
  const counts: Counts = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const sum = /^# (tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) ([\d.]+)$/.exec(line);
    if (sum) {
      (counts as Record<string, number>)[sum[1]!] = Number(sum[2]);
      continue;
    }
    const m = /^( *)(not )?ok \d+ - (.*)$/.exec(line);
    if (!m) continue;
    const nesting = m[1]!.length / 4;
    // the directive is the first " # " the reporter did not escape
    let rest = m[3]!;
    let directive = "";
    const d = /(?<!\\) # (SKIP|TODO)\b.*$/i.exec(rest);
    if (d) {
      directive = d[1]!.toUpperCase();
      rest = rest.slice(0, d.index);
    }
    let ms = 0;
    let kind: "test" | "suite" = "test";
    // its YAML block: "  ---", "  duration_ms: …", "  type: 'test'", …, "  ..."
    for (let j = i + 1; j < lines.length; j++) {
      const y = lines[j]!.trim();
      if (y === "...") break;
      if (/^(not )?ok \d+ - /.test(y)) break;
      const dur = /^duration_ms: ([\d.]+)$/.exec(y);
      if (dur) ms = Number(dur[1]);
      if (/^type: 'suite'$/.test(y)) kind = "suite";
    }
    tests.push({ name: tapUnescape(rest), nesting, kind, ms, ok: !m[2], skip: directive === "SKIP", todo: directive === "TODO" });
  }
  return { tests, counts };
}

// ---------------------------------------------------------------------------------------------------------------
// times.jsonl (scripts/test-times-reporter.ts)

export interface TimesLine {
  file?: string;
  kind: "file" | "test" | "suite" | "summary";
  name?: string;
  nesting?: number;
  ms?: number;
  ok?: boolean;
  skip?: boolean;
  todo?: boolean;
  counts?: Record<string, number>;
}

/** The lines of a times.jsonl; a last line cut off (a shard stopped while writing) is left out. */
export function parseTimes(text: string): TimesLine[] {
  const out: TimesLine[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line) as TimesLine);
    } catch {
      // a line cut off
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Files of a shard and the titles in them

/** The files of shard `index` of `total` (from 1), as `node --test --test-shard` splits the sorted files. */
export function shardFiles(files: string[], index: number, total: number): string[] {
  return plan(files, total, "node")[index - 1]!;
}

export type Title = { exact: string } | { pattern: RegExp };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** The titles a test file gives test(), it(), describe() and suite(): a template's ${…} matches anything, a title
 *  continued with + only its start. A title built some other way (a variable) is not found. */
export function titlesOf(source: string): Title[] {
  const titles: Title[] = [];
  const call = /(?<![\p{L}\p{N}_$.])(?:test|it|describe|suite)(?:\.(?:skip|only|todo))?\s*\(\s*(["'`])/gu;
  for (let m = call.exec(source); m; m = call.exec(source)) {
    const q = m[1];
    const parts: string[] = [];
    let cur = "";
    let i = call.lastIndex;
    let closed = false;
    while (i < source.length) {
      const c = source[i];
      if (c === "\\") {
        const n = source[i + 1] ?? "";
        const simple: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", "0": "\0" };
        if (n === "u" && source[i + 2] === "{") {
          const end = source.indexOf("}", i);
          cur += String.fromCodePoint(parseInt(source.slice(i + 3, end), 16));
          i = end + 1;
        } else if (n === "u") {
          cur += String.fromCharCode(parseInt(source.slice(i + 2, i + 6), 16));
          i += 6;
        } else if (n === "x") {
          cur += String.fromCharCode(parseInt(source.slice(i + 2, i + 4), 16));
          i += 4;
        } else if (n === "\n") {
          i += 2;
        } else {
          cur += simple[n] ?? n;
          i += 2;
        }
        continue;
      }
      if (c === q) {
        closed = true;
        i++;
        break;
      }
      if (q !== "`" && c === "\n") break;
      if (q === "`" && c === "$" && source[i + 1] === "{") {
        parts.push(cur);
        cur = "";
        let depth = 1;
        i += 2;
        while (i < source.length && depth > 0) {
          if (source[i] === "{") depth++;
          else if (source[i] === "}") depth--;
          i++;
        }
        continue;
      }
      cur += c;
      i++;
    }
    if (!closed) continue;
    parts.push(cur);
    const continued = /^\s*\+/.test(source.slice(i, i + 20));
    if (parts.length === 1 && !continued) titles.push({ exact: parts[0]! });
    else titles.push({ pattern: new RegExp("^" + parts.map(escapeRe).join("[\\s\\S]*") + (continued ? "[\\s\\S]*" : "") + "$", "u") });
  }
  return titles;
}

const matches = (titles: Title[], name: string) =>
  titles.some((t) => ("exact" in t ? t.exact === name : t.pattern.test(name)));

/** The file of each top-level TAP result of a shard: TAP lists the shard's files one after another in their sorted
 *  order, so a test belongs to the first file from the current one on whose titles name it (or whose path it is: a
 *  file that failed outside its tests); a test no title names stays with the current file. */
export function mapToFiles(names: string[], files: { file: string; titles: Title[] }[]): (string | undefined)[] {
  let at = -1;
  return names.map((name) => {
    const own = files.findIndex((f, k) => k >= Math.max(at, 0) && f.file === name);
    if (own >= 0) {
      at = own;
      return files[own]!.file;
    }
    if (at >= 0 && matches(files[at]!.titles, name)) return files[at]!.file;
    const next = files.findIndex((f, k) => k > at && matches(f.titles, name));
    if (next >= 0) at = next;
    return at >= 0 ? files[at]!.file : undefined;
  });
}

// ---------------------------------------------------------------------------------------------------------------
// A shard's files and their times

export interface FileTime {
  file: string;
  /** the whole file (its process), from times.jsonl only */
  wallMs?: number;
  /** its top-level tests and suites together (nested ones are in them) */
  testsMs: number;
  tests: number;
  failed: number;
  ok: boolean;
}

export interface ShardResult {
  shard: number;
  source: "times" | "tap" | "none";
  files: FileTime[];
  /** tests counted from the results (every level, suites not) */
  tests: number;
  failed: number;
  skipped: number;
  /** what the shard's own sums say (TAP "# tests", or the reporter's summary) */
  sums?: { tests?: number; pass?: number; fail?: number; skipped?: number; ms?: number };
  /** TAP results no file was found for */
  unmapped: number;
}

/** A shard read from its times.jsonl. */
export function shardFromTimes(shard: number, lines: TimesLine[]): ShardResult {
  const byFile = new Map<string, FileTime>();
  const of = (file: string) => {
    let f = byFile.get(file);
    if (!f) byFile.set(file, (f = { file, testsMs: 0, tests: 0, failed: 0, ok: true }));
    return f;
  };
  let tests = 0;
  let failed = 0;
  let skipped = 0;
  let sums: ShardResult["sums"];
  for (const l of lines) {
    if (l.kind === "summary") {
      const c = l.counts ?? {};
      sums = { tests: c.tests, pass: c.passed, fail: c.failed, skipped: c.skipped, ms: (l as { ms?: number }).ms };
      continue;
    }
    if (!l.file) continue;
    const f = of(l.file);
    if (l.kind === "file") {
      f.wallMs = l.ms;
      f.ok = l.ok !== false;
      continue;
    }
    if (l.nesting === 0) f.testsMs += l.ms ?? 0;
    if (l.kind === "test") {
      tests++;
      f.tests++;
      if (l.skip) skipped++;
      if (l.ok === false) {
        failed++;
        f.failed++;
      }
    }
  }
  // a file that failed outside its tests (it would not load) is one test of the sums
  for (const f of byFile.values()) {
    if (!f.ok && f.failed === 0) {
      tests++;
      failed++;
      f.tests++;
      f.failed++;
    }
  }
  return { shard, source: "times", files: [...byFile.values()], tests, failed, skipped, sums, unmapped: 0 };
}

/** A shard read from its TAP, its tests put to the shard's files (`files`: path and source, in shard order). */
export function shardFromTap(shard: number, tap: string, files: { file: string; source: string }[]): ShardResult {
  const { tests, counts } = parseTap(tap);
  const titled = files.map((f) => ({ file: f.file, titles: titlesOf(f.source) }));
  const top = tests.filter((t) => t.nesting === 0);
  const fileOf = mapToFiles(
    top.map((t) => t.name),
    titled,
  );
  const byFile = new Map<string, FileTime>();
  let unmapped = 0;
  let k = -1;
  let count = 0;
  let failed = 0;
  let skipped = 0;
  // TAP writes a test's nested results before its own line: they wait for it
  let pending: TapTest[] = [];
  for (const t of tests) {
    pending.push(t);
    if (t.nesting !== 0) continue;
    k++;
    const file = fileOf[k];
    let current: FileTime | undefined;
    if (file === undefined) unmapped++;
    else {
      current = byFile.get(file);
      if (!current) byFile.set(file, (current = { file, testsMs: 0, tests: 0, failed: 0, ok: true }));
      current.testsMs += t.ms;
    }
    for (const p of pending) {
      if (p.kind !== "test") continue;
      count++;
      if (p.skip) skipped++;
      if (!p.ok) failed++;
      if (current) {
        current.tests++;
        if (!p.ok) {
          current.failed++;
          current.ok = false;
        }
      }
    }
    pending = [];
  }
  // a shard stopped half way: the results of a test that never ended
  for (const p of pending) if (p.kind === "test") count++;
  return {
    shard,
    source: "tap",
    files: [...byFile.values()],
    tests: count,
    failed,
    skipped,
    sums: { tests: counts.tests, pass: counts.pass, fail: counts.fail, skipped: counts.skipped, ms: counts.duration_ms },
    unmapped,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Jobs

export interface Step {
  name: string;
  status?: string;
  conclusion?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
}

export interface Job {
  name: string;
  status?: string;
  conclusion?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  steps?: Step[];
}

const span = (a?: string | null, b?: string | null) => (a && b ? (Date.parse(b) - Date.parse(a)) / 1000 : undefined);

export interface JobTimes {
  name: string;
  shard?: number;
  conclusion: string;
  jobS?: number;
  /** the steps before the tests' (the runner, checkout, Node, npm ci, git) */
  setupS?: number;
  testsS?: number;
  /** the steps after (skipped list, sums, upload of the TAP) */
  afterS?: number;
}

/** A job's time cut at its test step: the setup before it, the tests, what comes after. A job without one (the
 *  typecheck) only its whole time. */
export function jobTimes(job: Job): JobTimes {
  const steps = job.steps ?? [];
  const at = steps.findIndex((s) => TEST_STEP.test(s.name));
  const out: JobTimes = {
    name: job.name,
    conclusion: job.conclusion ?? job.status ?? "?",
    jobS: span(job.started_at, job.completed_at),
  };
  const shard = /\((\d+)\)\s*$/.exec(job.name);
  if (shard) out.shard = Number(shard[1]);
  if (at < 0) return out;
  const t = steps[at]!;
  out.shard = Number(TEST_STEP.exec(t.name)![1]);
  out.setupS = span(job.started_at, t.started_at);
  out.testsS = span(t.started_at, t.completed_at);
  out.afterS = span(t.completed_at, job.completed_at);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The report

export interface RunInfo {
  id?: string;
  sha: string;
  branch?: string;
  conclusion?: string;
  attempt?: number;
  workflowS?: number;
}

export interface Report {
  run: RunInfo;
  jobs: JobTimes[];
  shards: ShardResult[];
  /** the commit's test files shard by shard, as the run's plan gives them */
  expected: string[][];
  /** how the run split the files (scripts/test-shards.ts) */
  mode: Mode;
  checks: string[];
  problems: string[];
  /** --from-tap beside times.jsonl: how many top-level tests the titles put to their right file */
  tapAgreement?: { right: number; of: number };
}

/** Checks the shards against the commit: every test file run once, by the shard the plan gives it; the tests counted
 *  from each shard's results equal its own sums. */
export function check(r: Pick<Report, "shards" | "expected" | "jobs">): { checks: string[]; problems: string[] } {
  const checks: string[] = [];
  const problems: string[] = [];
  const all = r.expected.flat();
  // a test written in a module a test file imports is named by that module: no file node --test ran (it has no time)
  const ranOf = (s: ShardResult) => s.files.filter((f) => f.wallMs !== undefined || s.source !== "times" || testFiles([f.file]).length > 0);
  const seen = new Map<string, number[]>();
  for (const s of r.shards) for (const f of ranOf(s)) seen.set(f.file, [...(seen.get(f.file) ?? []), s.shard]);
  const read = r.shards.filter((s) => s.source !== "none");
  const readShards = new Set(read.map((s) => s.shard));
  const missing: string[] = [];
  const wrong: string[] = [];
  for (const [i, files] of r.expected.entries()) {
    if (!readShards.has(i + 1)) continue;
    for (const f of files) {
      const where = seen.get(f);
      if (!where) missing.push(`${f} (shard ${i + 1})`);
      else if (where.length !== 1 || where[0] !== i + 1) wrong.push(`${f} (shard ${i + 1}, seen in ${where.join(", ")})`);
    }
  }
  const extra = [...seen.keys()].filter((f) => !all.includes(f));
  const ranFiles = read.reduce((n, s) => n + ranOf(s).length, 0);
  const expectedFiles = r.expected.filter((_, i) => readShards.has(i + 1)).reduce((n, f) => n + f.length, 0);
  const line = `files: ${ranFiles} with results in ${read.length} shard(s) of ${SHARDS}; the commit has ${all.length} (${expectedFiles} in those shards)`;
  if (missing.length || wrong.length || extra.length) {
    problems.push(line);
    const some = (xs: string[]) => xs.slice(0, 10).join("; ") + (xs.length > 10 ? `; … ${xs.length - 10} more` : "");
    if (missing.length) problems.push(`no results of ${missing.length} file(s): ${some(missing)}`);
    if (wrong.length) problems.push(`in another shard than the plan gives them: ${some(wrong)}`);
    if (extra.length) problems.push(`files not in the commit: ${some(extra)}`);
  } else checks.push(line + ", each once, in its shard");
  for (const i of r.expected.keys()) if (!readShards.has(i + 1)) problems.push(`shard ${i + 1}: no results (its job: ${r.jobs.find((j) => j.shard === i + 1)?.conclusion ?? "not found"})`);
  let total = 0;
  let sumTotal = 0;
  for (const s of read) {
    total += s.tests;
    sumTotal += s.sums?.tests ?? 0;
    if (s.sums?.tests === undefined) problems.push(`shard ${s.shard}: its sums are missing (stopped before the end?); ${s.tests} test(s) counted`);
    else if (s.sums.tests !== s.tests) problems.push(`shard ${s.shard}: ${s.tests} test(s) counted, its sums say ${s.sums.tests}`);
    if (s.unmapped) problems.push(`shard ${s.shard}: ${s.unmapped} top-level result(s) before any title of its files`);
  }
  if (read.every((s) => s.sums?.tests === s.tests)) checks.push(`tests: ${total} counted = ${sumTotal} the shards' sums say, shard by shard`);
  return { checks, problems };
}

const fmtS = (s?: number) => (s === undefined ? "—" : s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : `${Math.round(s)} s`);
const fmtMs = (ms?: number) => (ms === undefined ? "—" : ms >= 10000 ? `${(ms / 1000).toFixed(0)} s` : `${(ms / 1000).toFixed(1)} s`);

/** The report as Markdown. */
export function markdown(r: Report, opts: { top?: number; all?: boolean } = {}): string {
  const out: string[] = [];
  const run = r.run;
  out.push(
    `## Run ${run.id ?? "?"} · ${run.sha.slice(0, 8)}${run.branch ? ` · ${run.branch}` : ""} · ${run.conclusion ?? "?"}${run.attempt && run.attempt > 1 ? ` · attempt ${run.attempt}` : ""} · workflow ${fmtS(run.workflowS)}`,
  );
  out.push("");
  out.push("| Shard | Job | Setup | Tests step | After | Files | Tests | Failed | Skipped | Files' time (sum) | Read from |");
  out.push("|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---|");
  const jobsS = r.jobs.reduce((n, j) => n + (j.jobS ?? 0), 0);
  for (const j of [...r.jobs].sort((a, b) => (a.shard ?? 0) - (b.shard ?? 0))) {
    const s = r.shards.find((x) => x.shard === j.shard && x.source !== "none");
    const sum = s?.files.reduce((n, f) => n + (f.wallMs ?? f.testsMs), 0);
    out.push(
      `| ${j.shard ?? j.name} | ${j.conclusion} ${fmtS(j.jobS)} | ${fmtS(j.setupS)} | ${fmtS(j.testsS)} | ${fmtS(j.afterS)} | ${s?.files.length ?? "—"} | ${s?.tests ?? "—"} | ${s?.failed ?? "—"} | ${s?.skipped ?? "—"} | ${s ? fmtMs(sum) : "—"} | ${s?.source === "times" ? "times.jsonl (file = its process)" : s?.source === "tap" ? "TAP (file = its top-level tests)" : j.shard ? "nothing" : ""} |`,
    );
  }
  out.push("");
  out.push(`Jobs together ${fmtS(jobsS)}. A shard runs several files at once, so its files' time is more than its tests step.`);
  out.push("");
  for (const c of r.checks) out.push(`- ✓ ${c}`);
  for (const p of r.problems) out.push(`- ✗ ${p}`);
  if (r.tapAgreement) out.push(`- TAP by titles put ${r.tapAgreement.right} of ${r.tapAgreement.of} top-level tests to the file times.jsonl names`);
  out.push("");
  const files = r.shards.flatMap((s) => s.files.map((f) => ({ ...f, shard: s.shard, time: f.wallMs ?? f.testsMs })));
  files.sort((a, b) => b.time - a.time);
  const shown = opts.all ? files : files.slice(0, opts.top ?? 25);
  out.push(`### ${opts.all ? "Every file" : `The ${shown.length} slowest files`} (of ${files.length})`);
  out.push("");
  out.push("| File | Shard | Time | Its tests' time | Tests | Failed |");
  out.push("|---|---:|---:|---:|---:|---:|");
  for (const f of shown) out.push(`| \`${f.file}\` | ${f.shard} | ${fmtMs(f.time)} | ${fmtMs(f.testsMs)} | ${f.tests} | ${f.failed || ""} |`);
  return out.join("\n") + "\n";
}

/** A shard's slowest files from its times.jsonl, for the summary of the run's page. */
export function shardSummary(lines: TimesLine[], top = 10): string {
  const s = shardFromTimes(0, lines);
  if (!s.files.length) return "No times of files (times.jsonl is empty).\n";
  const files = [...s.files].sort((a, b) => (b.wallMs ?? b.testsMs) - (a.wallMs ?? a.testsMs)).slice(0, top);
  const out = [`The ${files.length} slowest of ${s.files.length} files:`, ""];
  for (const f of files) out.push(`- \`${f.file}\` ${fmtMs(f.wallMs ?? f.testsMs)}${f.failed ? ` (${f.failed} failed)` : ""}`);
  return out.join("\n") + "\n";
}

// ---------------------------------------------------------------------------------------------------------------
// gh and git

function run(cmd: string, args: string[], cwd?: string): string {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}: ${(r.stderr || r.error?.message || `exit ${r.status}`).trim()}`);
  return r.stdout;
}

const ROOT = path.resolve(import.meta.dirname, "..");

function commitFiles(sha: string): { file: string; source: string }[] {
  try {
    run("git", ["cat-file", "-e", `${sha}^{commit}`], ROOT);
  } catch {
    throw new Error(`commit ${sha} is not here: git fetch origin ${sha}`);
  }
  const files = testFiles(run("git", ["ls-tree", "-r", "--name-only", sha, "test"], ROOT).split("\n"));
  return files.map((file) => ({ file, source: "" }));
}

const sourceAt = (sha: string, file: string) => run("git", ["show", `${sha}:${file}`], ROOT);

/** The weights of the shards at a commit (none before they were added). */
function weightsAt(sha: string): Weights {
  try {
    run("git", ["cat-file", "-e", `${sha}:${WEIGHTS_FILE}`], ROOT);
  } catch {
    return {};
  }
  return parseWeights(sourceAt(sha, WEIGHTS_FILE));
}

/** A shard's shard.txt: its mode (first line "mode: …") and the files it was given (none in mode node). */
export function parseShardFile(text: string): { mode: Mode; files: string[] } {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const m = /^mode:\s*(\S+)$/.exec(lines[0] ?? "");
  if (!m) throw new Error("shard.txt does not start with its mode");
  return { mode: modeOf(m[1]), files: lines.slice(1) };
}

/** The files' times of a run as weights (seconds of the whole file); only shards with times.jsonl have them. */
export function weightsOf(r: Pick<Report, "shards">): Weights {
  const w: Weights = {};
  for (const s of r.shards) for (const f of s.files) if (f.wallMs !== undefined) w[f.file] = f.wallMs / 1000;
  return w;
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** The files' times from shards of several runs, on a runner of the middle speed. GitHub's runners differ up to twice
 *  in speed, so one run's times say as much of its runners as of the files; a runner's speed is what its files took
 *  against the same files elsewhere, a file's time the median of its times each at that speed. */
export function fitWeights(shards: Weights[]): Weights {
  const speed = shards.map(() => 1);
  let w: Weights = {};
  for (let round = 0; round < 40; round++) {
    const times = new Map<string, number[]>();
    shards.forEach((s, i) => {
      for (const [f, t] of Object.entries(s)) times.set(f, [...(times.get(f) ?? []), t / speed[i]!]);
    });
    w = Object.fromEntries([...times].map(([f, ts]) => [f, median(ts)]));
    shards.forEach((s, i) => {
      // files under a second tell more of the start of a process than of the runner
      const ratios = Object.entries(s).filter(([f, t]) => t > 1 && w[f]! > 0).map(([f, t]) => t / w[f]!);
      if (ratios.length) speed[i] = median(ratios);
    });
    const middle = Math.exp(speed.reduce((t, x) => t + Math.log(x), 0) / (speed.length || 1));
    speed.forEach((x, i) => (speed[i] = x / middle));
  }
  return w;
}

/** The files' times of each shard of the last `n` green runs of the whole suite (any branch). A run whose results are
 *  gone (GitHub keeps them seven days) or not whole is left out and said. */
async function lastShards(repo: string, n: number): Promise<Weights[]> {
  const runs = JSON.parse(run("gh", ["api", `repos/${repo}/actions/workflows/test.yml/runs?status=success&per_page=${n}`])).workflow_runs as { id: number }[];
  const all = await Promise.all(
    runs.map(async ({ id }) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-times-"));
      try {
        await promisify(execFile)("gh", ["run", "download", String(id), "-R", repo, "-D", dir, "-p", "tap-*"]).catch(() => undefined);
        const files = Array.from({ length: SHARDS }, (_, i) => path.join(dir, `tap-${i + 1}`, "times.jsonl")).filter((p) => fs.existsSync(p));
        if (files.length === SHARDS) return files.map((p, i) => weightsOf({ shards: [shardFromTimes(i + 1, parseTimes(fs.readFileSync(p, "utf8")))] }));
        process.stderr.write(`ci-times: run ${id} left out: times of ${files.length} shard(s) of ${SHARDS}\n`);
        return [];
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }),
  );
  process.stderr.write(`ci-times: the times of ${all.filter((s) => s.length).length} run(s)\n`);
  return all.flat();
}

export interface Options {
  run?: string;
  /** the last runs, for --weights */
  last?: number;
  repo: string;
  dir?: string;
  sha?: string;
  jobsFile?: string;
  fromTap: boolean;
  json: boolean;
  all: boolean;
  top: number;
  shard?: string;
  weights: boolean;
}

export function parseArgs(argv: string[]): Options {
  const o: Options = { repo: "ACiDekCZ/strom-research", fromTap: false, json: false, all: false, top: 25, weights: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    const val = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === "--repo") o.repo = val();
    else if (a === "--dir") o.dir = val();
    else if (a === "--sha") o.sha = val();
    else if (a === "--jobs") o.jobsFile = val();
    else if (a === "--top") o.top = Number(val());
    else if (a === "--shard") o.shard = val();
    else if (a === "--last") {
      o.last = Number(val());
      if (!Number.isInteger(o.last) || o.last < 1 || o.last > 50) throw new Error("--last takes a number of runs, 1 to 50");
    }
    else if (a === "--from-tap") o.fromTap = true;
    else if (a === "--json") o.json = true;
    else if (a === "--all") o.all = true;
    else if (a === "--weights") o.weights = true;
    else if (a.startsWith("--")) throw new Error(`unknown option ${a}`);
    else {
      const m = /\/runs\/(\d+)(?:[/?#].*)?$/.exec(a) ?? /^(\d+)$/.exec(a);
      if (!m) throw new Error(`not a run: ${a}`);
      o.run = m[1]!;
      const repo = /github\.com\/([^/]+\/[^/]+)\/actions/.exec(a);
      if (repo) o.repo = repo[1]!;
    }
  }
  if (o.last !== undefined && (!o.weights || o.run || o.dir || o.shard)) throw new Error("--last is for the weights alone: node scripts/ci-times.ts --last 10 --weights");
  if (!o.shard && !o.run && !o.last && !(o.dir && o.sha)) throw new Error("usage: node scripts/ci-times.ts <run id|URL> | --last <n> --weights | --dir <folder> --sha <commit> | --shard <times.jsonl>");
  return o;
}

export function build(o: Options): Report {
  let info: RunInfo;
  let jobs: Job[] = [];
  let dir = o.dir;
  if (o.run) {
    const r = JSON.parse(run("gh", ["api", `repos/${o.repo}/actions/runs/${o.run}`]));
    info = { id: o.run, sha: r.head_sha, branch: r.head_branch, conclusion: r.conclusion ?? r.status, attempt: r.run_attempt, workflowS: span(r.run_started_at ?? r.created_at, r.updated_at) };
    jobs = JSON.parse(run("gh", ["api", `repos/${o.repo}/actions/runs/${o.run}/jobs?per_page=100`])).jobs;
    if (!dir) {
      dir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-times-"));
      // a run whose shards left no artifact downloads nothing: gh says so and its shards are reported without results
      spawnSync("gh", ["run", "download", o.run, "-R", o.repo, "-D", dir, "-p", "tap-*"], { encoding: "utf8" });
    }
  } else {
    info = { sha: o.sha! };
    if (o.jobsFile) jobs = JSON.parse(fs.readFileSync(o.jobsFile, "utf8")).jobs;
  }
  const all = commitFiles(info.sha);
  const paths = all.map((f) => f.file);
  // the mode the shards wrote; a run from before shard.txt split the files as Node does
  const written = new Map<number, { mode: Mode; files: string[] }>();
  for (let i = 1; i <= SHARDS; i++) {
    const p = path.join(dir!, `tap-${i}`, "shard.txt");
    if (fs.existsSync(p)) written.set(i, parseShardFile(fs.readFileSync(p, "utf8")));
  }
  const modes = new Set([...written.values()].map((w) => w.mode));
  if (modes.size > 1) throw new Error(`the shards wrote different modes: ${[...modes].join(", ")}`);
  const mode: Mode = [...modes][0] ?? "node";
  // all shards wrote their files: that is the plan of the run, however today's scripts/test-shards.ts would split them
  const whole = mode === "weighted" && written.size === SHARDS;
  const expected = whole ? Array.from({ length: SHARDS }, (_, i) => written.get(i + 1)!.files) : plan(paths, SHARDS, mode, mode === "weighted" ? weightsAt(info.sha) : {});
  const planned: string[] = whole ? planProblems(expected, paths).map((p) => `the plan of the run: ${p}`) : [];
  for (const [i, w] of written) {
    if (w.mode === "weighted" && w.files.join("\n") !== expected[i - 1]!.join("\n")) planned.push(`shard ${i} was given other files than the plan of its commit gives it`);
  }
  const shards: ShardResult[] = [];
  let tapAgreement: Report["tapAgreement"];
  for (let i = 1; i <= SHARDS; i++) {
    const base = path.join(dir!, `tap-${i}`);
    const timesPath = path.join(base, "times.jsonl");
    const tapPath = path.join(base, "tap.txt");
    const hasTimes = fs.existsSync(timesPath);
    const hasTap = fs.existsSync(tapPath);
    const fromTap = () =>
      shardFromTap(
        i,
        fs.readFileSync(tapPath, "utf8"),
        expected[i - 1]!.map((file) => ({ file, source: sourceAt(info.sha, file) })),
      );
    if (hasTimes && !o.fromTap) {
      const s = shardFromTimes(i, parseTimes(fs.readFileSync(timesPath, "utf8")));
      shards.push(s);
      if (hasTap) {
        // how well titles find the files where times.jsonl names them: the way older runs are read
        const truth = parseTimes(fs.readFileSync(timesPath, "utf8")).filter((l) => l.nesting === 0 && l.kind !== "file" && l.kind !== "summary");
        const t = parseTap(fs.readFileSync(tapPath, "utf8")).tests.filter((x) => x.nesting === 0);
        const mapped = mapToFiles(
          t.map((x) => x.name),
          expected[i - 1]!.map((file) => ({ file, titles: titlesOf(sourceAt(info.sha, file)) })),
        );
        const byName = new Map<string, string[]>();
        for (const l of truth) byName.set(l.name!, [...(byName.get(l.name!) ?? []), l.file!]);
        let right = 0;
        t.forEach((x, k) => {
          if (mapped[k] !== undefined && byName.get(x.name)?.includes(mapped[k]!)) right++;
        });
        tapAgreement = { right: (tapAgreement?.right ?? 0) + right, of: (tapAgreement?.of ?? 0) + t.length };
      }
    } else if (hasTap) shards.push(fromTap());
    else shards.push({ shard: i, source: "none", files: [], tests: 0, failed: 0, skipped: 0, unmapped: 0 });
  }
  const jt = jobs.map(jobTimes);
  const { checks, problems } = check({ shards, expected, jobs: jt });
  checks.unshift(`shards: ${mode === "weighted" ? "weighted (scripts/test-shards.ts, the weights of the commit)" : "as node --test --test-shard splits them"}`);
  return { run: info, jobs: jt, shards, expected, mode, checks, problems: [...planned, ...problems], tapAgreement };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const o = parseArgs(process.argv.slice(2));
    if (o.shard) {
      process.stdout.write(fs.existsSync(o.shard) ? shardSummary(parseTimes(fs.readFileSync(o.shard, "utf8")), o.top === 25 ? 10 : o.top) : "No times of files (no times.jsonl).\n");
    } else if (o.last) {
      const w = fitWeights(await lastShards(o.repo, o.last));
      // the files of this folder's commit: one deleted since is left out
      const here = diskTestFiles(path.resolve(import.meta.dirname, "..")).filter((f) => w[f] !== undefined);
      if (!here.length) throw new Error("no times of files in these runs (no times.jsonl)");
      process.stdout.write(formatWeights(Object.fromEntries(here.map((f) => [f, w[f]!]))));
    } else {
      const r = build(o);
      if (o.weights) {
        const w = weightsOf(r);
        const without = r.shards.filter((s) => s.source !== "times").map((s) => s.shard);
        if (without.length) process.stderr.write(`ci-times: no times of the files of shard(s) ${without.join(", ")}: their files are left out\n`);
        if (!Object.keys(w).length) throw new Error("no times of files in this run (no times.jsonl)");
        process.stdout.write(formatWeights(w));
        process.exit(0);
      }
      process.stdout.write(o.json ? JSON.stringify(r, null, 2) + "\n" : markdown(r, { top: o.top, all: o.all }));
    }
  } catch (e) {
    process.stderr.write(`ci-times: ${(e as Error).message}\n`);
    process.exit(1);
  }
}
