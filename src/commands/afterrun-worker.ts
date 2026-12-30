// The thread of what follows a session of strom run beside its next task (commands/afterrun.ts).

import { parentPort, workerData } from "node:worker_threads";
import { VERSION } from "../core/tree.ts";
import { doAfter, type AfterJob } from "./afterrun.ts";

try {
  const { job, version } = workerData as { job: AfterJob; version: string };
  // strom updated while the run works: the run goes on with the code it began with, never a part of it with the new one
  if (version !== VERSION) throw new Error(`strom on disk is ${VERSION} now, the run is of ${version}`);
  // (tests: one that takes long — a run stopped, killed or gone on meanwhile)
  const pause = Number(job.env.STROM_TEST_AFTER_MS);
  if (import.meta.url.endsWith(".ts") && pause > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pause);
  parentPort!.postMessage({ done: doAfter(job) });
} catch (e) {
  parentPort!.postMessage({ why: (e as Error)?.message ?? String(e) });
}
