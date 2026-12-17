// Loaded into a strom process by a test (NODE_OPTIONS=--import=<this file>, STROM_READS_LOG=<file>): the records of
// data/ it read, counted once each, written to that file as the process ends — one line "<count>\t<its arguments>".
// A budget of what a command reads, never of how long it takes (ZAKLAD §10).

import fs from "node:fs";
import path from "node:path";

const log = process.env.STROM_READS_LOG;
if (log) {
  const read = new Set<string>();
  const inData = `${path.sep}data${path.sep}`;
  const target = fs as unknown as { readFileSync: (...a: unknown[]) => unknown };
  const orig = target.readFileSync;
  target.readFileSync = function (this: unknown, ...a: unknown[]) {
    const f = a[0];
    if (typeof f === "string" && f.includes(inData) && f.endsWith(".json")) read.add(f);
    return orig.apply(this, a);
  };
  process.once("exit", () => {
    try {
      fs.appendFileSync(log, `${read.size}\t${process.argv.slice(2).join(" ")}\n`);
    } catch {
      // the test's folder gone: nothing to say
    }
  });
}
