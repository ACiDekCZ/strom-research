// Which test files each shard of the whole suite on GitHub runs (`.github/workflows/test.yml`, eight shards).
//
//   weighted  the files by their time on GitHub (scripts/test-weights.json, written from the last runs' times by
//             `node scripts/ci-times.ts --last 10 --weights`), the longest first, each to the shard that with it ends
//             the soonest and has the least work so far (ties: the lower shard); of a few ways to weigh the one against
//             the other, the plan whose last shard ends the soonest. A shard's end is what node --test makes
//             of its files: sorted, SLOTS at once — so a long file late in the alphabet does not run on alone at the
//             end. A file not in the weights (a new one) counts as a long one (unknownSeconds: nine files of ten are
//             shorter), and when many have none, a warning says how to renew them; the run goes on.
//   node      as `node --test --test-shard=<i>/<n>` splits them: the sorted files, every n-th. The workflow then runs
//             that very command (TEST_SHARDS: node in test.yml is the way back).
//
// Every test file of the commit is in exactly one shard, whatever the weights say: the plan is checked before a shard
// prints its files and a shard whose plan fails runs nothing and fails. The same commit and weights give the same
// plan on every runner. A shard's files are printed sorted, the order `node --test` runs them in anyway.
//
//   node scripts/test-shards.ts <i>/<n> [--mode weighted|node]   shard i's files, one a line (mode: TEST_SHARDS, else weighted)
//   node scripts/test-shards.ts --plan [<n>] [--mode …] [--json]  every shard: its files' count, their time and its end

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MODES = ["weighted", "node"] as const;
export type Mode = (typeof MODES)[number];
/** the files node --test runs at once on GitHub's runner: its four processors less one */
export const SLOTS = 3;
/** more of the files than this share without a weight: the weights are to be renewed */
export const UNKNOWN_SHARE = 0.05;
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

/** What a file without a weight counts as: the seconds nine of ten known files stay under. The median hid the long new
 *  ones (87 files counted as 339 s took 1905 s), and neither a file's size nor its tests tell its time: a file of three
 *  lines runs a helper's rows for minutes. One guessed too long costs little, one too short runs on at a shard's end. */
export function unknownSeconds(files: string[], weights: Weights): number {
  const known = files.flatMap((f) => (weights[f] === undefined ? [] : [weights[f]!])).sort((a, b) => a - b);
  return known.length ? known[Math.min(known.length - 1, Math.floor(known.length * 0.9))]! : 1;
}

/** When node --test ends with these files of a shard, counted from its start: in the order given (it runs them
 *  sorted), SLOTS at once, the next one where one ended. In the unit of `time`. */
export function shardEnd(files: string[], time: (f: string) => number): number {
  const slots = new Array<number>(SLOTS).fill(0);
  for (const f of files) {
    let k = 0;
    for (let i = 1; i < SLOTS; i++) if (slots[i]! < slots[k]!) k = i;
    slots[k]! += time(f);
  }
  return Math.max(...slots);
}

/** What to say when too many files have no weight; undefined: the weights are fresh enough. */
export function staleWeights(files: string[], weights: Weights): string | undefined {
  const without = files.filter((f) => weights[f] === undefined).length;
  if (without <= files.length * UNKNOWN_SHARE) return undefined;
  return `${without} of ${files.length} test files have no time in ${WEIGHTS_FILE}, the shards may end far apart; renew it from the last green runs: node scripts/ci-times.ts --last 10 --weights > ${WEIGHTS_FILE}`;
}

/** The shards' files (shard i at index i-1, each sorted). */
export function plan(files: string[], n: number, mode: Mode, weights: Weights = {}): string[][] {
  if (!Number.isInteger(n) || n < 1) throw new Error(`not a number of shards: ${n}`);
  const sorted = [...new Set(files)].sort();
  if (mode === "node") return Array.from({ length: n }, (_, i) => sorted.filter((_, k) => k % n === i));
  // tenths of a second as integers: sums the same on every machine
  const unknown = unknownSeconds(sorted, weights);
  const w = (f: string) => Math.round((weights[f] ?? unknown) * 10);
  const order = sorted.map((f) => ({ f, w: w(f) })).sort((a, b) => b.w - a.w || (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
  let best: { ends: number; shards: string[][] } | undefined;
  for (const share of LOAD_SHARES) {
    const shards = greedy(order, n, w, share);
    const ends = Math.max(...shards.map((s) => shardEnd(s, w)));
    if (!best || ends < best.ends) best = { ends, shards };
  }
  return best!.shards;
}

/** How much a shard's work so far counts beside its end in the plans tried (halves, so the sums stay exact). */
const LOAD_SHARES = [1, 0, 0.5, 2, 4, 8];

/** The files, the longest first, each to the shard where its cost is the least. */
function greedy(order: { f: string; w: number }[], n: number, w: (f: string) => number, share: number): string[][] {
  const load = new Array<number>(n).fill(0);
  const out: string[][] = Array.from({ length: n }, () => []);
  for (const { f, w: t } of order) {
    let best: { k: number; cost: number; files: string[] } | undefined;
    for (let k = 0; k < n; k++) {
      const s = out[k]!;
      const at = s.findIndex((x) => x > f);
      const files = at < 0 ? [...s, f] : [...s.slice(0, at), f, ...s.slice(at)];
      // its end with the file (never sooner than its work on all slots) and its work so far, both times SLOTS
      const cost = Math.max(shardEnd(files, w) * SLOTS, load[k]! + t) + share * load[k]!;
      if (!best || cost < best.cost) best = { k, cost, files };
    }
    load[best!.k]! += t;
    out[best!.k] = best!.files;
  }
  return out;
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
  const stale = m === "weighted" ? staleWeights(files, weights) : undefined;
  // said once for the run, by its first shard: an annotation on the run's page, on stderr (stdout is the files)
  if (stale && (!one || one.i === 1)) process.stderr.write(process.env["GITHUB_ACTIONS"] === "true" ? `::warning title=Test weights::${stale}\n` : `test-shards: ${stale}\n`);
  if (one) {
    process.stdout.write(p[one.i - 1]!.map((f) => f + "\n").join(""));
    return;
  }
  const unknown = unknownSeconds(files, weights);
  const time = (f: string) => weights[f] ?? unknown;
  const rows = p.map((s, i) => ({ shard: i + 1, files: s.length, seconds: Math.round(s.reduce((t, f) => t + time(f), 0)), ends: Math.round(shardEnd(s, time)) }));
  process.stdout.write(json ? JSON.stringify({ mode: m, shards: rows }, null, 2) + "\n" : rows.map((r) => `${r.shard}\t${r.files} files\t${r.seconds} s of files\tends at ${r.ends} s\n`).join(""));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`test-shards: ${(e as Error).message}\n`);
    process.exit(1);
  }
}
