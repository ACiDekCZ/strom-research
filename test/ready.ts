// A test's folder kept as it is once made, and given again to the next test as a copy of its own: the same research
// built by the same forty commands before each of a file's tests was most of what those tests did (2026-12-25).
// A copy lies in a folder of its own name, and what strom wrote names it: each place the folder's name is in is
// written anew. A copy is given only while no other of the same is in use — two of them would be one research twice
// (its id, its key of the seal), which two researches built one by one never are.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export interface Kept<T> {
  /** The copy it is given from, never changed. */
  dir: string;
  /** The name of the folder it was made in (its last part, made up by the system). */
  name: string;
  /** The files that name it, from the folder. */
  naming: string[];
  /** What else belongs to it, as JSON (the folder's name in it too). */
  more: string;
  /** Whether one of it is in use. */
  used: () => boolean;
}

/** The made-up end of a folder's name (mkdtemp's six characters) with the space before it, however it is written: as it is, in an address, quoted for a shell. */
const naming = (dir: string) => new RegExp(`( |%20|\\\\ )${path.basename(dir).slice(-6)}`, "gu");
const renamed = (text: string, from: string, to: string) => text.replace(naming(from), (_, space: string) => space + path.basename(to).slice(-6));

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
export function keep<T>(dir: string, more: T, used: () => boolean): Kept<T> {
  const to = fs.mkdtempSync(path.join(storeDir(), "r-"));
  fs.cpSync(dir, to, COPY);
  const files: string[] = [];
  const own = naming(dir);
  const look = (rel: string): void => {
    for (const e of fs.readdirSync(path.join(to, rel), { withFileTypes: true })) {
      const at = path.join(rel, e.name);
      // what git keeps of a content is named by it: a path in it would be one in the research itself
      if (e.isDirectory()) !(e.name === "objects" && path.basename(rel) === ".git") && look(at);
      else if (e.isFile() && fs.readFileSync(path.join(to, at), "latin1").search(own) >= 0) files.push(at);
    }
  };
  look("");
  return { dir: to, name: path.basename(dir), naming: files, more: JSON.stringify(more), used };
}

/** A copy of what was kept, into this folder (empty, or holding only what the kept one has too); what else belonged to it. */
export function give<T>(kept: Kept<T>, dir: string): T {
  fs.cpSync(kept.dir, dir, COPY);
  for (const rel of kept.naming) {
    const file = path.join(dir, rel);
    const was = fs.statSync(file);
    fs.writeFileSync(file, renamed(fs.readFileSync(file, "utf8"), kept.name, dir));
    fs.utimesSync(file, was.atime, was.mtime);
  }
  return JSON.parse(renamed(kept.more, kept.name, dir)) as T;
}
