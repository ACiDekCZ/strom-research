// A thread of the bridge making small previews of the tree's photos (core/livethumbs.ts): one after another, each the
// way every preview is made (core/thumbs.ts).

import crypto from "node:crypto";
import fs from "node:fs";
import { parentPort, workerData } from "node:worker_threads";
import type { ThumbDone, ThumbJob } from "./livethumbs.ts";
import type { Env } from "./paths.ts";
import { makeSmaller } from "./thumbs.ts";

const { root, env } = workerData as { root: string; env: Env };

parentPort!.on("message", (job: ThumbJob) => {
  let done: ThumbDone;
  try {
    // a file changed or cut short on disk is never made a preview of another's hash (the ask for it whole says so)
    if (crypto.createHash("sha256").update(fs.readFileSync(job.file)).digest("hex") !== job.sha) done = { made: false, why: "its file does not give its hash" };
    else done = { made: makeSmaller(root, job.file, job.sha, job.px, env) !== undefined };
  } catch (e) {
    done = { made: false, why: (e as Error)?.message ?? String(e) };
  }
  parentPort!.postMessage(done);
});
