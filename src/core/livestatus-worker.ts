// The bridge's thread for /status (core/livestatus.ts): one for the bridge's life, each ask worked out in turn, what it
// worked out before (the queue's order, the readings, the history's rev) kept between them. Its steps measured
// (core/timing.ts, this thread's alone) and written where the bridge's thread reads them while this one works or waits:
// a job that took long says in the bridge's log what it waited for.

import { parentPort, workerData } from "node:worker_threads";
import { HistoryCache, historyRevLearn, statusMade } from "./live.ts";
import { Tree } from "./tree.ts";
import { ReadingsSeen } from "./live-read.ts";
import { ThreadSteps, type LogJob, type StatusDone, type StatusJob } from "./livestatus.ts";
import { restartTiming, startTiming, timed, timingLine, watchSteps } from "./timing.ts";
import type { Env } from "./paths.ts";
import { keepScans } from "./inboxscan.ts";
import { keepReads } from "./json.ts";

const { root, env, steps } = workerData as { root: string; env: Env; steps?: SharedArrayBuffer };
// the inbox's folders looked at once while they are as they were (core/inboxscan.ts, K071)
keepScans(env);
// the research's files read again only where they changed: each /status reads thousands (core/json.ts, K071)
keepReads(undefined, { byFolder: true });
const seen = new ReadingsSeen(root, env);
// what git said of the commits, kept: a /log asks it about the new ones only
const histories = new HistoryCache(root);
// the files the last /status was made of beside the commits (stamped before the next is made)
const watched = { paths: [] as string[] };
const shown = steps ? new ThreadSteps(steps) : undefined;
startTiming();
watchSteps((now) => shown?.steps(now));

/** A test's thread slow at each job (a pause of its own, as a lock waited for would be). */
function testPause(): void {
  const ms = Number(env.STROM_TEST_STATUS_MS);
  if (ms > 0) timed("test pause", () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms));
}

parentPort!.on("message", (job: StatusJob | LogJob) => {
  let done: StatusDone;
  restartTiming();
  shown?.job();
  try {
    if ("log" in job) {
      const made = timed("log", () => {
        testPause();
        const tree = Tree.open(root, env);
        return JSON.stringify(job.period ? histories.period(tree, job.log, job.period) : { entries: histories.log(tree, job.log) });
      });
      done = { id: job.id, ok: true, made };
    } else {
      // the time it was asked: an ask made while this one was worked out is newer
      const at = Date.now();
      done = {
        id: job.id,
        ok: true,
        made: timed("status", () => {
          testPause();
          historyRevLearn(root, job.known);
          return statusMade(root, env, job.version, seen, job.key, at, watched);
        }),
      };
    }
  } catch (e) {
    done = { id: job.id, ok: false, message: (e as Error)?.message ?? String(e), ...((e as Error)?.stack ? { stack: (e as Error).stack } : {}) };
  }
  shown?.steps([]);
  parentPort!.postMessage({ ...done, took: timingLine(6) } satisfies StatusDone);
});
