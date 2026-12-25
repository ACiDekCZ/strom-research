// A test's folder kept as it is once made, and given again to the next test as a copy: the same research built by the
// same forty commands before each of a file's tests was most of what those tests did (2026-12-25). A copy lies where
// the first one lay — what strom wrote names its folder, also in what is sealed and committed, and stays as it was
// written. So it is given only once the one before is gone.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export interface Kept<T> {
  /** The copy it is given from, never changed. */
  dir: string;
  /** Where it was made and is given again. */
  at: string;
  /** What else belongs to it, as JSON. */
  more: string;
  /** Whether one of it is in use. */
  used: () => boolean;
}

let store: string | undefined;
function storeDir(): string {
  if (store) return store;
  const dir = (store = fs.mkdtempSync(path.join(os.tmpdir(), "strom-test-ready-")));
  process.on("exit", () => {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 });
    } catch {
      // left for the system's own cleaning of its temp folder
    }
  });
  return dir;
}

const COPY = { recursive: true, preserveTimestamps: true, verbatimSymlinks: true } as const;

/** The folder kept as it is now. */
export function keep<T>(at: string, more: T, used: () => boolean): Kept<T> {
  const dir = fs.mkdtempSync(path.join(storeDir(), "r-"));
  fs.cpSync(at, dir, COPY);
  return { dir, at, more: JSON.stringify(more), used };
}

/** Whether it can be given now: none of it in use, the one before gone from its place. */
export const free = (kept: Kept<unknown>): boolean => !kept.used() && !fs.existsSync(kept.at);

/** A copy of what was kept, put where it was made (free); what else belonged to it. */
export function give<T>(kept: Kept<T>): T {
  fs.cpSync(kept.dir, kept.at, COPY);
  return JSON.parse(kept.more) as T;
}
