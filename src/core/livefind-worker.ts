// The bridge's thread for GET /find (core/livefind.ts): one while the app searches, each ask worked out in turn, the
// research's index and its folded files kept between them; an ask the bridge marked stopped left where it is.

import { parentPort, workerData } from "node:worker_threads";
import { FindHeld, stopper, type FindDone, type FindJob } from "./livefind.ts";
import { FindStopped } from "./find.ts";
import type { Env } from "./paths.ts";

const { root, env, stops } = workerData as { root: string; env: Env; stops: Int32Array };
const held = new FindHeld();

parentPort!.on("message", (job: FindJob) => {
  let done: FindDone;
  try {
    const { id, ...ask } = job;
    done = { id, ok: true, text: held.answer(root, env, ask, stopper(stops, id)) };
  } catch (e) {
    done = e instanceof FindStopped ? { id: job.id, ok: true, stopped: true } : { id: job.id, ok: false, message: (e as Error)?.message ?? String(e), ...((e as Error)?.stack ? { stack: (e as Error).stack } : {}) };
  }
  parentPort!.postMessage(done);
});
