// The line a person sees while git keeps strom waiting (K067: a research in iCloud's Documents, each git status minutes
// long, nothing said). git runs synchronously, so strom's own thread cannot speak meanwhile: a small worker thread,
// started with the first git a person waits on in their terminal, writes the line once a git has taken longer than a
// few seconds; strom takes the line away when git ends. Nothing of it under an agent, in JSON or without a terminal.

import fs from "node:fs";
import { Worker } from "node:worker_threads";

/** After how long a git is said to keep strom waiting. */
export const GIT_WAIT_NOTE_MS = 5000;

// [0] the git being waited on (0: none), [1] the one the line was written for, [2] held while either side looks at them
// (the line written and its git's end never cross: written for a git that has ended, it would stay)
let shared: Int32Array | undefined;
let worker: Worker | undefined;
let note: { text: string; afterMs: number; fd: number } | undefined;
let calls = 0;

/** The line to write while a git keeps the person waiting (undefined: nothing said — agent, JSON, no terminal). */
export function sayGitWaiting(text: string | undefined, afterMs = GIT_WAIT_NOTE_MS, fd = 2): void {
  note = text ? { text, afterMs, fd } : undefined;
  if (!note && worker) {
    void worker.terminate();
    worker = undefined;
    shared = undefined;
  }
}

const WORKER = `
const { workerData } = require("node:worker_threads");
const fs = require("node:fs");
const s = new Int32Array(workerData.buf);
for (;;) {
  const g = Atomics.load(s, 0);
  if (g === 0) { Atomics.wait(s, 0, 0); continue; }
  if (Atomics.wait(s, 0, g, workerData.afterMs) !== "timed-out") continue;
  while (Atomics.compareExchange(s, 2, 0, 1) !== 0) Atomics.wait(s, 2, 1, 5);
  if (Atomics.load(s, 0) === g) {
    try { fs.writeSync(workerData.fd, "\\r\\x1b[K" + workerData.text); } catch {}
    Atomics.store(s, 1, g);
  }
  Atomics.store(s, 2, 0);
  Atomics.notify(s, 2);
  while (Atomics.load(s, 0) === g) Atomics.wait(s, 0, g);
}
`;

/** Runs a git the person may wait on: past a few seconds the line is said, and taken away when it ends. */
export function waitingOnGit<T>(run: () => T): T {
  if (!note) return run();
  try {
    if (!worker) {
      shared = new Int32Array(new SharedArrayBuffer(12));
      worker = new Worker(WORKER, { eval: true, workerData: { buf: shared.buffer, text: note.text, afterMs: note.afterMs, fd: note.fd } });
      worker.unref();
      worker.on("error", () => undefined);
    }
  } catch {
    return run();
  }
  const s = shared!;
  const g = (calls = (calls % 0x3fffffff) + 1);
  Atomics.store(s, 0, g);
  Atomics.notify(s, 0);
  try {
    return run();
  } finally {
    while (Atomics.compareExchange(s, 2, 0, 1) !== 0) Atomics.wait(s, 2, 1, 5);
    Atomics.store(s, 0, 0);
    const said = Atomics.load(s, 1) === g;
    Atomics.store(s, 1, 0);
    Atomics.store(s, 2, 0);
    Atomics.notify(s, 0);
    Atomics.notify(s, 2);
    if (said)
      try {
        fs.writeSync(note!.fd, "\r\x1b[K");
      } catch {
        // the terminal gone
      }
  }
}
