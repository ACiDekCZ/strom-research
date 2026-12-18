// Which test files each shard of the whole suite on GitHub runs (`.github/workflows/test.yml`, eight shards).
//
//   weighted  the files by their time on GitHub (scripts/test-weights.json, written from a run's times by
//             `node scripts/ci-times.ts <run> --weights`), the longest first, each to the shard with the least time so
//             far (ties: the lower shard). The few files of more than a minute or two so land each in a shard of its
//             own, and the shards end near each other. A file not in the weights (a new one) counts as their median.
//   node      as `node --test --test-shard=<i>/<n>` splits them: the sorted files, every n-th. The workflow then runs
//             that very command (TEST_SHARDS: node in test.yml is the way back).
//
// Every test file of the commit is in exactly one shard, whatever the weights say: the plan is checked before a shard
// prints its files and a shard whose plan fails runs nothing and fails. The same commit and weights give the same
// plan on every runner. A shard's files are printed sorted, the order `node --test` runs them in anyway.
//
//   node scripts/test-shards.ts <i>/<n> [--mode weighted|node]   shard i's files, one a line (mode: TEST_SHARDS, else weighted)
//   node scripts/test-shards.ts --plan [<n>] [--mode …] [--json]  every shard: its files' count and their time

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MODES = ["weighted", "node"] as const;
export type Mode = (typeof MODES)[number];
/** seconds a file took on GitHub (the whole file: its process) */
export type Weights = Record<string, number>;

const ROOT = path.resolve(import.meta.dirname, "..");
export const WEIGHTS_FILE = "scripts/test-weights.json";

/** The test files `node --test "test/**\/*.test.ts"` runs, from paths (of a commit or of the disk): sorted as Node
 *  sorts them; none in node_modules or a folder or file whose name starts with a dot (a glob's ** never goes there). */
export function testFiles(paths: string[]): string[] {
  return paths
    .filter((p) => p.startsWith("test/") && p.endsWith(".test.ts") && !p.split("/").some((s) => s === "node_modules" || s.startsWith(".")))
    .sort();
}

/** The test files under `root`/test on the disk, as testFiles gives them. */
export function diskTestFiles(root: string): string[] {
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      const p = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) out.push(p);
    }
  };
  walk("test");
  return testFiles(out);
}

/** Weights read from their JSON; anything but a file's non-negative seconds is refused. */
export function parseWeights(text: string): Weights {
  const j = JSON.parse(text) as unknown;
  if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("the weights are not an object of file: seconds");
  const out: Weights = {};
  for (const [f, s] of Object.entries(j)) {
    if (typeof s !== "number" || !Number.isFinite(s) || s < 0) throw new Error(`the weight of ${f} is not seconds: ${JSON.stringify(s)}`);
    out[f] = s;
  }
  return out;
}

/** The weights as their file writes them: sorted by file, tenths of a second, one a line. */
export function formatWeights(w: Weights): string {
  const keys = Object.keys(w).sort();
  return "{\n" + keys.map((k, i) => `  ${JSON.stringify(k)}: ${Math.round(w[k]! * 10) / 10}${i < keys.length - 1 ? "," : ""}`).join("\n") + "\n}\n";
}

/** The shards' files (shard i at index i-1, each sorted). */
export function plan(files: string[], n: number, mode: Mode, weights: Weights = {}): string[][] {
  if (!Number.isInteger(n) || n < 1) throw new Error(`not a number of shards: ${n}`);
  const sorted = [...new Set(files)].sort();
  if (mode === "node") return Array.from({ length: n }, (_, i) => sorted.filter((_, k) => k % n === i));
  // tenths of a second as integers: sums the same on every machine
  const known = sorted.filter((f) => weights[f] !== undefined).map((f) => Math.round(weights[f]! * 10)).sort((a, b) => a - b);
  const fallback = known.length ? known[Math.floor(known.length / 2)]! : 10;
  const w = (f: string) => (weights[f] !== undefined ? Math.round(weights[f]! * 10) : fallback);
  const order = sorted.map((f) => ({ f, w: w(f) })).sort((a, b) => b.w - a.w || (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
  const load = new Array<number>(n).fill(0);
  const out: string[][] = Array.from({ length: n }, () => []);
  for (const { f, w: t } of order) {
    let k = 0;
    for (let i = 1; i < n; i++) if (load[i]! < load[k]!) k = i;
    load[k]! += t;
    out[k]!.push(f);
  }
  return out.map((s) => s.sort());
}

/** Problems of a plan against the files: one missing, in two shards or not a test file, a shard with nothing. */
export function planProblems(p: string[][], files: string[]): string[] {
  const problems: string[] = [];
  const all = new Set(files);
  const where = new Map<string, number[]>();
  p.forEach((s, i) => s.forEach((f) => where.set(f, [...(where.get(f) ?? []), i + 1])));
  const missing = [...all].filter((f) => !where.has(f));
  const twice = [...where].filter(([, at]) => at.length > 1).map(([f, at]) => `${f} (${at.join(", ")})`);
  const extra = [...where.keys()].filter((f) => !all.has(f));
  const some = (xs: string[]) => xs.slice(0, 10).join("; ") + (xs.length > 10 ? `; … ${xs.length - 10} more` : "");
  if (missing.length) problems.push(`in no shard: ${some(missing)}`);
  if (twice.length) problems.push(`in more than one shard: ${some(twice)}`);
  if (extra.length) problems.push(`not a test file of the commit: ${some(extra)}`);
  if (all.size >= p.length) p.forEach((s, i) => s.length || problems.push(`shard ${i + 1} has no file`));
  return problems;
}

export function modeOf(value: string | undefined): Mode {
  const v = value === undefined || value === "" ? "weighted" : value;
  if (!(MODES as readonly string[]).includes(v)) throw new Error(`unknown mode ${JSON.stringify(v)}: ${MODES.join(" or ")}`);
  return v as Mode;
}

function readWeights(root: string): Weights {
  const p = path.join(root, WEIGHTS_FILE);
  return fs.existsSync(p) ? parseWeights(fs.readFileSync(p, "utf8")) : {};
}

function main(argv: string[]): void {
  let mode: string | undefined = process.env["TEST_SHARDS"];
  let json = false;
  let all: number | undefined;
  let one: { i: number; n: number } | undefined;
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k]!;
    if (a === "--mode") mode = argv[++k];
    else if (a === "--json") json = true;
    else if (a === "--plan") all = /^\d+$/.test(argv[k + 1] ?? "") ? Number(argv[++k]) : 8;
    else if (/^\d+\/\d+$/.test(a)) {
      const [i, n] = a.split("/").map(Number) as [number, number];
      if (i < 1 || i > n) throw new Error(`no shard ${a}`);
      one = { i, n };
    } else throw new Error(`unknown argument ${a}`);
  }
  if (!one && all === undefined) throw new Error("usage: node scripts/test-shards.ts <i>/<n> [--mode weighted|node] | --plan [<n>] [--json]");
  const m = modeOf(mode);
  const files = diskTestFiles(ROOT);
  const weights = readWeights(ROOT);
  const n = one?.n ?? all!;
  const p = plan(files, n, m, weights);
  const problems = planProblems(p, files);
  if (problems.length) throw new Error(`the plan of ${n} shards (${m}) is wrong: ${problems.join(" | ")}`);
  if (one) {
    process.stdout.write(p[one.i - 1]!.map((f) => f + "\n").join(""));
    return;
  }
  const known = Object.values(weights).sort((a, b) => a - b);
  const median = known.length ? known[Math.floor(known.length / 2)]! : 1;
  const rows = p.map((s, i) => ({ shard: i + 1, files: s.length, seconds: Math.round(s.reduce((t, f) => t + (weights[f] ?? median), 0)) }));
  process.stdout.write(json ? JSON.stringify({ mode: m, shards: rows }, null, 2) + "\n" : rows.map((r) => `${r.shard}\t${r.files} files\t${r.seconds} s\n`).join(""));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`test-shards: ${(e as Error).message}\n`);
    process.exit(1);
  }
}
