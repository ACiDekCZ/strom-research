// Where the time of a writing command goes (ms), from the start of its program to the commit: `strom sync --json` says it
// as `phases` and the bridge's one line of a send in live.log prints it (core/live.ts noteSend). Phases never overlap, so
// what they leave of the program's run is named too (`other` in the line): a slow send says which part was slow.

/** In the order they come. */
export const WRITE_PHASES = ["start", "check", "read", "plan", "lock", "apply", "app", "settle", "commit"] as const;
export type WritePhase = (typeof WRITE_PHASES)[number];

export class WriteClock {
  private readonly ms = new Map<WritePhase, number>();
  private readonly partMs = new Map<WritePhase, Map<string, number>>();

  add(phase: WritePhase, ms: number, part?: string): void {
    this.ms.set(phase, (this.ms.get(phase) ?? 0) + ms);
    if (part === undefined) return;
    const parts = this.partMs.get(phase) ?? new Map<string, number>();
    parts.set(part, (parts.get(part) ?? 0) + ms);
    this.partMs.set(phase, parts);
  }

  /** What this takes, counted to the phase (thrown out of too). */
  time<T>(phase: WritePhase, fn: () => T, part?: string): T {
    const from = performance.now();
    try {
      return fn();
    } finally {
      this.add(phase, performance.now() - from, part);
    }
  }

  /** Work under a lock: the wait for it (and the research read afresh with it) is `lock`, the work what it counts itself. */
  locked<T>(lock: (fn: () => T) => T, part: string, fn: () => T): T {
    const from = performance.now();
    return lock(() => {
      this.add("lock", performance.now() - from, part);
      return fn();
    });
  }

  /** The phases as `--json` says them, whole ms: read as it is printed, so the commit after the command's answer is in. */
  readonly phases = { toJSON: (): Record<string, number> => Object.fromEntries(WRITE_PHASES.map((p) => [p, Math.round(this.ms.get(p) ?? 0)])) };
  /** The parts of a phase that says them (lock: check, write, commit; commit: check, git). */
  readonly parts = {
    toJSON: (): Record<string, Record<string, number>> =>
      Object.fromEntries([...this.partMs].map(([p, parts]) => [p, Object.fromEntries([...parts].map(([k, v]) => [k, Math.round(v)]))])),
  };
}
