// A reporter of `node --test` for the times of the test files: one JSON line for every test, suite and test file as it
// completes, then the run's sums. The workflow `.github/workflows/test.yml` writes it beside the TAP of each shard
// (`--test-reporter=./scripts/test-times-reporter.ts --test-reporter-destination=$RUNNER_TEMP/times.jsonl`);
// `node scripts/ci-times.ts <run>` reads it. Neither TAP nor the spec reporter names the file of a test, nor the time
// of a file's whole process (its imports and setup too): only the events a reporter is given do.
//
// A line is written as soon as its test completes, so a shard stopped half way (a timeout, a crash) still leaves the
// files it finished. Lines:
//   {"file":"test/unit/x.test.ts","kind":"file","ms":1234.5,"ok":true}                the whole file (its process)
//   {"file":"…","kind":"test"|"suite","name":"…","nesting":0,"ms":12.3,"ok":true,"skip":false,"todo":false}
//   {"kind":"summary","counts":{"tests":…,"suites":…,"passed":…,"failed":…,"cancelled":…,"skipped":…,"todo":…},"ms":…}

import path from "node:path";

interface Event {
  type: string;
  data?: {
    name?: string;
    nesting?: number;
    file?: string;
    skip?: unknown;
    todo?: unknown;
    details?: { duration_ms?: number; passed?: boolean; type?: string };
    counts?: Record<string, number>;
    duration_ms?: number;
  };
}

const posix = (p: string) => p.split(path.sep).join("/");

/** The line of one event, or undefined for an event of no time (a start, a plan, a diagnostic). */
export function timesLine(e: Event, cwd: string): string | undefined {
  const d = e.data ?? {};
  if (e.type === "test:summary" && d.file === undefined && d.counts) {
    return JSON.stringify({ kind: "summary", counts: d.counts, ms: d.duration_ms });
  }
  if (e.type !== "test:complete" || typeof d.file !== "string") return undefined;
  const file = posix(path.relative(cwd, d.file));
  const ms = d.details?.duration_ms;
  const ok = d.details?.passed === true;
  // the file itself: its process, named by its path as it was given (node --test "test/**/*.test.ts")
  if (d.nesting === 0 && typeof d.name === "string" && posix(d.name) === file) {
    return JSON.stringify({ file, kind: "file", ms, ok });
  }
  return JSON.stringify({
    file,
    kind: d.details?.type === "suite" ? "suite" : "test",
    name: d.name,
    nesting: d.nesting,
    ms,
    ok,
    skip: d.skip !== undefined && d.skip !== false,
    todo: d.todo !== undefined && d.todo !== false,
  });
}

export default async function* timesReporter(source: AsyncIterable<Event>): AsyncGenerator<string> {
  const cwd = process.cwd();
  for await (const e of source) {
    const line = timesLine(e, cwd);
    if (line !== undefined) yield line + "\n";
  }
}
