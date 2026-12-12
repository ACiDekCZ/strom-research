// The bridge's thread for what takes long (core/liveged.ts): the bridge's one thread that stays (each job asked by a
// message, its result said back with its id), or a thread of a job of its own (workerData: the job; it ends after it).

import { parentPort, workerData } from "node:worker_threads";
import { keepScans } from "./inboxscan.ts";
import { keepReads } from "./json.ts";
import { buildGed, excerptAnswer, fixesHere, widgetHere, type Done, type Job } from "./liveged.ts";

async function run(job: Job): Promise<{ done: Done; move: ArrayBuffer[] }> {
  try {
    if (job.job === "ged") {
      // (tests: a making that takes long — GET /ged.state says so meanwhile)
      const pause = Number(job.ask.env.STROM_TEST_GED_MS);
      if (pause > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pause);
      const made = buildGed(job.ask);
      // the file's bytes handed over, not copied (a buffer of its own: buildGed)
      return { done: { ok: true, made }, move: [made.bytes.buffer as ArrayBuffer] };
    }
    if (job.job === "widget") return { done: { ok: true, made: await widgetHere(job.ask) }, move: [] };
    if (job.job === "fixes") return { done: { ok: true, made: await fixesHere(job.ask) }, move: [] };
    const a = excerptAnswer(job.ask);
    return { done: { ok: true, made: { code: a.code, text: JSON.stringify(a.body) } }, move: [] };
  } catch (e) {
    return { done: { ok: false, message: (e as Error)?.message ?? String(e), ...((e as Error)?.stack ? { stack: (e as Error).stack } : {}) }, move: [] };
  }
}

const given = workerData as Job | { stays: true };
// the inbox's folders looked at once while they are as they were (core/inboxscan.ts, K071): the widget's What waits
keepScans(process.env);
// the research's files read again only where they changed: each tree for the app reads them all (core/json.ts, K071)
keepReads();
if ("stays" in given) {
  // one job at a time, as they come (the bridge sends the next once this one is said)
  parentPort!.on("message", (m: { id: number; job: Job }) => {
    void run(m.job).then(({ done, move }) => parentPort!.postMessage({ id: m.id, done }, move));
  });
} else {
  void run(given).then(({ done, move }) => parentPort!.postMessage(done, move));
}
