// The inbox's folders looked at once while they are as they were (K071): a bridge whose tasks wait on folders holding a
// whole book saved by hand stated every file five times at each look — on Windows a core held with no work. Measured
// by the file system calls (a budget per folder and file, never milliseconds): a folder that did not change costs a
// stat of each of its folders; what is saved there is still seen.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";
import { folderBusy, folderFiles, unsettled } from "../../src/core/inboxwait.ts";
import { zipsIn } from "../../src/core/inboxzip.ts";
import { forgetScan, keepScans, scanCounts } from "../../src/core/inboxscan.ts";

/** How many times fs.statSync was called while `f` ran. */
function stats<T>(f: () => T): { n: number; v: T } {
  const real = fs.statSync;
  let n = 0;
  (fs as { statSync: unknown }).statSync = (...a: Parameters<typeof fs.statSync>) => {
    n++;
    return real(...a);
  };
  try {
    return { v: f(), n };
  } finally {
    (fs as { statSync: unknown }).statSync = real;
  }
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A folder of a book saved by hand: `n` scans and a folder of a second part, all written a while ago. */
function book(n: number): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-scan-"));
  const part = path.join(dir, "Lhota díl 2");
  fs.mkdirSync(part);
  const past = new Date(Date.now() - 10 * 60_000);
  for (let i = 1; i <= n; i++) {
    const f = path.join(i % 5 ? dir : part, `${String(i).padStart(4, "0")}.jpg`);
    fs.writeFileSync(f, "x");
    fs.utimesSync(f, past, past);
  }
  fs.writeFileSync(path.join(dir, ".DS_Store"), "");
  return dir;
}

test("a folder of the inbox looked at once while it is as it was; what comes is seen (K071)", async () => {
  const N = 300;
  const dir = book(N);
  try {
    // a command (scans not kept): each look states every file, as before
    const plain = stats(() => folderBusy(dir, folderFiles(dir), Date.now()));
    assert.ok(plain.n >= 2 * N, `a command looks at the disk (${plain.n} stats)`);

    // the bridge: the first look scans the folder (each file once), the next ones only its folders
    keepScans({ STROM_INBOX_SCAN_QUIET_MS: "0" });
    await pause(30);
    const first = stats(() => {
      const files = folderFiles(dir);
      return { files, busy: folderBusy(dir, files, Date.now()), zips: zipsIn(dir) };
    });
    assert.equal(first.v.files.length, N);
    assert.equal(first.v.busy, 0);
    assert.ok(first.n <= N + 5, `the first look states each file once (${first.n} stats for ${N} files)`);
    const made = scanCounts.made;
    await pause(1_100);
    const again = stats(() => {
      const files = folderFiles(dir);
      return { files, busy: folderBusy(dir, files, Date.now()), zips: zipsIn(dir) };
    });
    assert.deepEqual(again.v.files, first.v.files);
    assert.equal(again.v.busy, 0);
    assert.ok(again.n <= 2, `a folder unchanged costs a stat of each of its folders (${again.n} stats)`);
    assert.equal(scanCounts.made, made, "not scanned again");

    // a scan saved there (into the folder of the second part): seen at the next look
    const more = path.join(dir, "Lhota díl 2", "0901.jpg");
    fs.writeFileSync(more, "y");
    await pause(1_100);
    const after = folderFiles(dir);
    assert.ok(after.includes(more), "a file saved into a folder in it is seen");
    assert.equal(after.length, N + 1);
    assert.deepEqual(unsettled(after), [more], "and it is still being written");

    // a ZIP saved at the top: seen too
    fs.writeFileSync(path.join(dir, "Lhota.zip"), "z");
    await pause(1_100);
    assert.deepEqual(zipsIn(dir), [path.join(dir, "Lhota.zip")]);

    // a file rewritten in place (its folder's time unchanged): seen once its watch forgot the scan
    const old = path.join(dir, "0001.jpg");
    fs.writeFileSync(old, "longer");
    forgetScan(dir);
    assert.equal(folderBusy(dir, folderFiles(dir), Date.now()) >= 1, true, "a file rewritten is being written");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a folder in which something changed a moment ago is looked at anew each time (K071)", async () => {
  keepScans({ STROM_INBOX_SCAN_QUIET_MS: "60000" });
  const dir = book(20);
  try {
    // being saved: a file written now
    fs.writeFileSync(path.join(dir, "0021.jpg"), "x");
    assert.equal(folderFiles(dir).length, 21);
    await pause(1_100);
    const again = stats(() => folderFiles(dir));
    assert.ok(again.n >= 20, `scanned again while it is not quiet (${again.n} stats)`);
    fs.writeFileSync(path.join(dir, "0001.jpg"), "rewritten");
    await pause(1_100);
    assert.ok(unsettled(folderFiles(dir)).includes(path.join(dir, "0001.jpg")), "a file rewritten a moment ago is seen as being written");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a file rewritten in place, forgotten by the bridge's watch: its threads (/status, the tree for the app) see it too (K071)", async () => {
  keepScans({ STROM_INBOX_SCAN_QUIET_MS: "0" });
  const dir = book(10);
  const file = path.join(dir, "0001.jpg");
  // a thread of the bridge keeping its own scans: the size of the file as its scan says it
  const code = `
    const { parentPort, workerData } = require("node:worker_threads");
    import(workerData.mod).then((m) => {
      m.keepScans({ STROM_INBOX_SCAN_QUIET_MS: "0" });
      parentPort.on("message", () => { m.scannedFiles(workerData.dir); parentPort.postMessage(m.statOf(workerData.file)?.size); });
      parentPort.postMessage("ready");
    });`;
  const worker = new Worker(code, { eval: true, workerData: { mod: pathToFileURL(path.join(import.meta.dirname, "..", "..", "src", "core", "inboxscan.ts")).href, dir, file } });
  const answers: unknown[] = [];
  let wake: () => void = () => {};
  worker.on("message", (m) => {
    answers.push(m);
    wake();
  });
  const next = async () => {
    const n = answers.length;
    while (answers.length === n) await new Promise<void>((r) => (wake = r));
    return answers.at(-1);
  };
  try {
    await next();
    worker.postMessage("look");
    assert.equal(await next(), 1);
    await pause(1_100);
    // written over in place: no folder's time changes — the thread's scan still says the old size
    fs.writeFileSync(file, "longer");
    worker.postMessage("look");
    assert.equal(await next(), 1, "kept while nothing told it");
    // the watch of the bridge (its main thread) forgets the folder: the thread looks again
    forgetScan(dir);
    let size: unknown;
    for (let i = 0; i < 50 && size !== 6; i++) {
      await pause(20);
      worker.postMessage("look");
      size = await next();
    }
    assert.equal(size, 6);
  } finally {
    await worker.terminate();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
