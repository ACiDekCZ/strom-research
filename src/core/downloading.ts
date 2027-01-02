// A download a browser has not finished yet, and whether it is still being written: one that runs is waited for, one that
// stopped long ago (a tab closed, a download paused or failed) is a file left behind — it holds nothing back, and strom
// never deletes it.

import fs from "node:fs";
import path from "node:path";

/** A browser's download not finished yet: Chrome's .crdownload, Firefox's .part, Safari's .download (a folder), a .tmp. */
export const DOWNLOADING = /\.(?:crdownload|part|partial|download|tmp)$/iu;

/** A download not written to for this long has stopped (a browser's failed or paused download): not waited for. */
export const STALLED_MS = 60_000;

/** Whether an unfinished download is being written now: it, or a file inside it (Safari's folder), within STALLED_MS. */
export function beingWritten(file: string, now = Date.now()): boolean {
  try {
    const st = fs.statSync(file);
    const at = [st.mtimeMs];
    if (st.isDirectory()) for (const name of fs.readdirSync(file)) at.push(fs.statSync(path.join(file, name)).mtimeMs);
    // (a time ahead of the clock says nothing of now: the clock was put back)
    return at.some((t) => Math.abs(now - t) < STALLED_MS);
  } catch {
    // finished or gone as it was looked at
    return false;
  }
}
