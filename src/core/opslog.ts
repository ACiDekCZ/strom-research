// The operation logs of a research: where they are and in which order they were written.

import fs from "node:fs";
import path from "node:path";
import { ofFolder } from "./remembered.ts";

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

/** The files of a closed day are looked at one by one again after so long at most (closedDay). */
export const CLOSED_DAY_MS = 10 * 60_000;

/**
 * What tells that the logs of a day are as they were, without a look at each: a long research has tens of thousands of
 * them, all but the last days' closed — each commit writes a log of its own, never written again —, and a stat of each
 * after every commit took the bridge seconds on a busy computer (1225). The stamp of the day's folder: another once a
 * log is put in, taken away or put in place of one (as git and strom write). None for the last two days (their logs
 * may still grow), a folder changed a moment ago, or what is no day's folder. It is another every CLOSED_DAY_MS, so
 * that a log changed where it lies, by something else than strom, is seen too — never later than that.
 */
export function closedDay(folder: string, nowMs = Date.now()): string | undefined {
  const day = /(\d{4}-\d{2})[\\/](\d{2})$/u.exec(folder);
  if (!day || `${day[1]}-${day[2]}` >= new Date(nowMs - 86_400_000).toISOString().slice(0, 10)) return undefined;
  try {
    const st = fs.statSync(folder, { bigint: true });
    if (nowMs - Number(st.mtimeNs / 1_000_000n) < 2000) return undefined;
    return `${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${Math.floor(nowMs / CLOSED_DAY_MS)}`;
  } catch {
    return undefined;
  }
}

/** closedDay of the folders of files, each folder looked at once (one look over the logs: made anew for the next). */
export function closedDays(nowMs = Date.now()): (file: string) => string | undefined {
  const days = new Map<string, string | undefined>();
  return (file) => {
    const folder = path.dirname(file);
    if (!days.has(folder)) days.set(folder, closedDay(folder, nowMs));
    return days.get(folder);
  };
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
      // a closed day's in their order, told once while its folder is as it was
      const closed = closedDay(at);
      const kept = closed === undefined ? undefined : daysKept.get(at);
      let logs = kept?.closed === closed ? kept?.logs : undefined;
      if (!logs) {
        logs = names(at)
          .filter((n) => n.endsWith(".jsonl"))
          .sort()
          .map((n) => ({ n, when: when(n) }))
          .sort((a, b) => order(a.when, b.when))
          .map(({ n }) => n);
        if (closed !== undefined) daysKept.set(at, { closed, logs });
      }
      for (const n of logs) if (wanted(n)) out.push(at + path.sep + n);
    }
  return out;
}
/** The logs of the closed days in their order, by the day's folder. */
const daysKept = ofFolder(new Map<string, { closed: string; logs: string[] }>());

function names(dir: string): string[] {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

const list = (dir: string): string[] => names(dir).sort();
