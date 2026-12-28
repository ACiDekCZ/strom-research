// A clock for tests that read "now" (ZAKLAD: fixed clock, away from midnight UTC): it runs on from noon of a fixed day,
// in this process and — through NODE_OPTIONS — in the processes it starts (the bridge), all on the same time.

import child from "node:child_process";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * What a process starts is told this clock's time as the time of a commit (git's own is the computer's): for a test in
 * which strom compares the time of a commit with a time it wrote itself. Written out into the preload too.
 */
function commitsBy(cp: any, sync: () => void, now: () => number): () => void {
  const kept: Record<string, unknown> = {};
  for (const name of ["spawn", "spawnSync", "execFile", "execFileSync"]) {
    const real = (kept[name] = cp[name]);
    cp[name] = (file: string, ...rest: any[]) => {
      const args = Array.isArray(rest[0]) ? rest.shift() : [];
      const o = rest[0] && typeof rest[0] === "object" ? rest.shift() : {};
      const date = new Date(now()).toISOString();
      return real(file, args, { ...o, env: { ...(o.env ?? process.env), GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date } }, ...rest);
    };
  }
  sync();
  return () => {
    Object.assign(cp, kept);
    sync();
  };
}

/** The preload a child process runs first: the same clock as this one (STROM_TEST_CLOCK = "<from>,<real then>"). */
const PRELOAD = (commits: boolean) => `${commits ? `import child from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
${commitsBy.toString()}
` : ""}const [from, then] = (process.env.STROM_TEST_CLOCK ?? "").split(",").map(Number);
if (from && then) {
  const Real = Date;
  const realNow = Real.now.bind(Real);
  const now = () => from + (realNow() - then);
  class Clock extends Real {
    constructor(...a) { if (a.length) super(...a); else super(now()); }
    static now() { return now(); }
  }
  globalThis.Date = Clock;${commits ? "\n  commitsBy(child, syncBuiltinESMExports, now);" : ""}
}
`;

/**
 * Runs the clock from `at` (default: 18 Nov 2026, 12:00 local) here, and returns what a World's env needs so the
 * processes it starts run it too; `stop` puts the real clock back. `commits`: git's commits are of this clock too.
 */
export function fixedClock(at = new Date(2026, 10, 18, 12, 0, 0).getTime(), o: { commits?: boolean } = {}): { env: Record<string, string>; stop: () => void } {
  const then = Date.now();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-clock-"));
  const preload = path.join(dir, "clock.mjs");
  fs.writeFileSync(preload, PRELOAD(!!o.commits));
  const Real = Date;
  const realNow = Real.now.bind(Real);
  const now = () => at + (realNow() - then);
  class Clock extends Real {
    constructor(...a: ConstructorParameters<DateConstructor> | []) {
      if (a.length) super(...(a as [number]));
      else super(now());
    }
    static override now(): number {
      return now();
    }
  }
  globalThis.Date = Clock as DateConstructor;
  const uncommit = o.commits ? commitsBy(child, syncBuiltinESMExports, now) : undefined;
  return {
    env: { STROM_TEST_CLOCK: `${at},${then}`, NODE_OPTIONS: `--import=${pathToFileURL(preload).href}` },
    stop: () => {
      uncommit?.();
      globalThis.Date = Real;
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}
