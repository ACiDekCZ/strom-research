// The sessions in short: what the history of houses asks of them all — which task, from when to when, what it took. A
// research has thousands of them, and a bridge opens the research anew for each request: kept in memory for the next look
// as long as the folder of the sessions stands as it was. Every strom and git put a record's file in place of the one
// before, so any change of a session is another stamp of its folder.

import fs from "node:fs";
import path from "node:path";
import { RECORD_TYPES, type Session } from "./model.ts";
import { ofFolder } from "./remembered.ts";
import { Tree } from "./tree.ts";

export type SessionShort = Pick<Session, "id" | "task" | "from" | "state" | "started" | "ended"> & { metrics?: Pick<NonNullable<Session["metrics"]>, "costUsd" | "costPartial" | "readersUsd"> };

/** A folder changed a moment ago is not kept: two writes of one tick of its clock would have one stamp. */
const STABLE_MS = 2000;
/** The sessions of so many researches at most (a bridge has one). */
const KEPT_MAX = 4;
const kept = ofFolder(new Map<string, { stamp: string; sessions: SessionShort[] }>());
/** How many times they were read, and how many times given from memory (tests). */
export const sessionsShortCount = { read: 0, kept: 0 };

function stampOf(dir: string): string | undefined {
  try {
    const st = fs.statSync(dir, { bigint: true });
    return Date.now() - Number(st.mtimeNs / 1_000_000n) < STABLE_MS ? undefined : `${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${st.size}`;
  } catch {
    return undefined;
  }
}

const short = (s: Session): SessionShort => ({
  id: s.id,
  state: s.state,
  started: s.started,
  ...(s.task ? { task: s.task } : {}),
  ...(s.from ? { from: s.from } : {}),
  ...(s.ended ? { ended: s.ended } : {}),
  ...(s.metrics ? { metrics: { costUsd: s.metrics.costUsd, costPartial: s.metrics.costPartial, readersUsd: s.metrics.readersUsd } } : {}),
});

/** Every session of a research in short, in the order of tree.list. Never to be changed: the next look has the same ones. */
export function sessionsShort(tree: Tree): readonly SessionShort[] {
  // one that holds its sessions, wrote some, or is a view of a research: its own
  if (tree.loaded("session") || tree.dryRun || tree.list !== Tree.prototype.list || tree.heldRecords("session").length) return tree.list<Session>("session");
  const dir = path.join(tree.dataDir, RECORD_TYPES.session.dir);
  const stamp = stampOf(dir);
  const had = stamp ? kept.get(dir) : undefined;
  if (had && had.stamp === stamp) {
    sessionsShortCount.kept++;
    return had.sessions;
  }
  sessionsShortCount.read++;
  const sessions = tree.list<Session>("session").map(short);
  // by the stamp from before the reading: one written meanwhile is another the next time
  if (stamp) {
    kept.delete(dir);
    kept.set(dir, { stamp, sessions });
    for (const k of kept.keys()) {
      if (kept.size <= KEPT_MAX) break;
      kept.delete(k);
    }
  }
  return sessions;
}
