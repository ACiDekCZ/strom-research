// What strom takes out of each of many small files (a reader's report, the usage of one session), kept beside the
// research (.strom/cache/<name>.json) with each file as it was then: a long research has tens of thousands of them, all
// but the last few never written again, and reading each whole after every task held the next one for seconds. A help
// only: what is missing, older or unreadable there is taken from the files again.

import fs from "node:fs";
import path from "node:path";
import { readJsonIfExists, writeFileAtomic } from "./json.ts";
import { ofFolder } from "./remembered.ts";

/** A file changed less than this ago may change again within the same tick of its clock: read, not kept. */
const STABLE_MS = 2000;

type Kept<T> = Record<string, [key: string, value: T]>;

/** What this process has of a cache already, by its file: never parsed again (a run asks after each of its tasks). */
const held = ofFolder(new Map<string, Kept<unknown>>());

/** How many files were read, how many answered from what was kept (tests). */
export const filesKept = { read: 0, kept: 0 };

/** A file as it is now: another one, or the same one written again, is another key (its inode, times and size). */
function keyOf(st: fs.BigIntStats): string {
  return `${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${st.size}`;
}

/**
 * What `take` takes out of each file of `dir` whose name ends in `suffix`, by the file's name, in the order of the
 * names — from what was kept while the file is as it was, else read now. `name` names the cache and its version: another
 * thing taken, another name. A file that cannot be read is left out. `write`: false for what only reads (a dry run).
 */
export function takenOf<T>(root: string, name: string, dir: string, suffix: string, take: (text: string, file: string) => T, write = true): Map<string, T> {
  const out = new Map<string, T>();
  let names: string[];
  try {
    names = fs.readdirSync(dir).filter((f) => f.endsWith(suffix)).sort();
  } catch {
    return out;
  }
  const file = path.join(root, ".strom", "cache", `${name}.json`);
  const before = (held.get(file) as Kept<T> | undefined) ?? stored<T>(file);
  const now: Kept<T> = {};
  const settled = Date.now() - STABLE_MS;
  let changed = 0;
  for (const f of names) {
    const full = path.join(dir, f);
    try {
      const st = fs.statSync(full, { bigint: true });
      const key = keyOf(st);
      const had = Object.hasOwn(before, f) ? before[f] : undefined;
      if (had?.[0] === key) {
        filesKept.kept++;
        now[f] = had;
        out.set(f, had[1]);
        continue;
      }
      filesKept.read++;
      const value = take(fs.readFileSync(full, "utf8"), f);
      out.set(f, value);
      changed++;
      if (Number(st.mtimeNs / 1_000_000n) < settled) now[f] = [key, value];
    } catch {
      // gone meanwhile, or not readable: left out, as when each was read
    }
  }
  if (changed || Object.keys(before).length !== Object.keys(now).length) {
    if (write)
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        writeFileAtomic(file, JSON.stringify({ v: 1, files: now }));
      } catch {
        // a read-only folder: the file is only a help
      }
  }
  held.set(file, now);
  return out;
}

function stored<T>(file: string): Kept<T> {
  try {
    const kept = readJsonIfExists<{ v?: unknown; files?: Kept<T> }>(file);
    if (kept?.v === 1 && kept.files && typeof kept.files === "object" && Object.values(kept.files).every((x) => Array.isArray(x) && typeof x[0] === "string" && x[1] !== undefined)) return kept.files;
  } catch {
    // unreadable: the files read again
  }
  return {};
}
