// The operation logs of a research: where they are and in which order they were written.

import fs from "node:fs";
import path from "node:path";

/**
 * Every operation log of a research, oldest first: the older ones (ops/<name>.jsonl, one per month or session), then
 * those of each commit by their day and time (ops/<yyyy-mm>/<dd>/<name>.<time>-<random>.jsonl).
 */
export function opsLogs(dataDir: string): string[] {
  return logsNamed(dataDir, () => true);
}

/** The operation logs of one actor or session (`N0007`, `user-2026-10`), oldest first. */
export function opsLogsOf(dataDir: string, name: string): string[] {
  return logsNamed(dataDir, (n) => n === `${name}.jsonl` || n.startsWith(`${name}.`));
}

const order = new Intl.Collator().compare;

/** The logs whose file name is wanted, told by the name alone: a long research has tens of thousands of them. */
function logsNamed(dataDir: string, wanted: (name: string) => boolean): string[] {
  const dir = path.join(dataDir, "ops");
  const top = list(dir);
  const out = top.filter((n) => n.endsWith(".jsonl") && wanted(n)).map((n) => path.join(dir, n));
  // within a day by time, whoever wrote it
  const when = (n: string) => n.split(".").at(-2) ?? "";
  for (const month of top.filter((n) => /^\d{4}-\d{2}$/.test(n)))
    for (const day of list(path.join(dir, month)).filter((n) => /^\d{2}$/.test(n))) {
      const at = path.join(dir, month, day);
      const logs = names(at)
        .filter((n) => n.endsWith(".jsonl") && wanted(n))
        .sort()
        .map((n) => ({ n, when: when(n) }));
      for (const { n } of logs.sort((a, b) => order(a.when, b.when))) out.push(path.join(at, n));
    }
  return out;
}

function names(dir: string): string[] {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

const list = (dir: string): string[] => names(dir).sort();
