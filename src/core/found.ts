// What each line of the research (G…) found lately: the sessions that worked on it in the last days, the people and
// sources they added. For the Strom app's line (/status researches[].found): read from the operation logs of those
// sessions alone — the day folders of the last days, nothing older opened.

import fs from "node:fs";
import path from "node:path";
import type { Op } from "./tree.ts";
import type { Person, Session, Source } from "./model.ts";
import type { Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";
import { closedDays } from "./opslog.ts";
import { ofFolder } from "./remembered.ts";

/** The days a line's finds cover. */
export const FOUND_DAYS = 7;
/** At most so many people named (the app marks them in the tree). */
export const FOUND_PEOPLE = 50;

export interface Found {
  days: number;
  sessions: number;
  persons: number;
  sources: number;
  people: string[];
}

/**
 * Each line's finds of the last days, by the sessions that worked on it (`lineOf`: a session's own line, else its
 * task's). A line nothing worked on in those days is not in the map, nor one whose sessions added nobody and no source
 * (the app's found is missing when a line has nothing to show).
 */
export function foundByLine(tree: Tree, lineOf: (s: Session) => string | undefined, nowMs = Date.now(), days = FOUND_DAYS): Map<string, Found> {
  const since = new Date(nowMs - days * 86_400_000).toISOString();
  const lineOfSession = new Map<string, string>();
  for (const s of tree.list<Session>("session")) {
    if ((s.ended ?? s.updated ?? s.started) < since) continue;
    const line = lineOf(s);
    if (line) lineOfSession.set(s.id, line);
  }
  const out = new Map<string, Found>();
  if (!lineOfSession.size) return out;
  const added = new Map<string, { persons: Set<string>; sources: Set<string>; sessions: Set<string> }>();
  for (const [sid, line] of lineOfSession) {
    const a = added.get(line) ?? { persons: new Set<string>(), sources: new Set<string>(), sessions: new Set<string>() };
    a.sessions.add(sid);
    added.set(line, a);
  }
  const dir = path.join(tree.root, "data", "ops");
  const looked = new Set<string>();
  const closed = closedDays();
  for (const file of recentLogs(dir, new Set(lineOfSession.keys()), nowMs, days)) {
    looked.add(file.path);
    const line = lineOfSession.get(file.session)!;
    const a = added.get(line)!;
    for (const { person, id } of addedIn(file.path, closed(file.path))) {
      const r = tree.get<Person | Source>(id);
      if (r && !r.retracted) (person ? a.persons : a.sources).add(id);
    }
  }
  // the logs the days moved past are kept no more
  for (const f of addedKept.keys()) if (f.startsWith(dir + path.sep) && !looked.has(f)) addedKept.delete(f);
  for (const [line, a] of added)
    if (a.persons.size || a.sources.size) out.set(line, { days, sessions: a.sessions.size, persons: a.persons.size, sources: a.sources.size, people: [...a.persons].sort(idOrder).slice(0, FOUND_PEOPLE) });
  return out;
}

/** What a log added: the people and the sources, in its order. */
type Added = { person: boolean; id: string }[];
/**
 * What each log added, kept while the file is as it was (its size, modification time and inode; a log of a closed day by
 * its folder, core/opslog.ts closedDay): a commit's log is never written again, and /status asks after every commit of a research — thousands of logs of the last days read anew each
 * time took most of it (1225).
 */
const addedKept = ofFolder(new Map<string, { key: string; day?: string | undefined; added: Added }>());
/** How many logs were looked at one by one, how many read (tests). */
export const foundCount = { looked: 0, read: 0 };

/** `day`: the day of the log is closed (core/opslog.ts closedDay) — looked at once, then as it was then. */
function addedIn(file: string, day: string | undefined): Added {
  const before = addedKept.get(file);
  if (day && before?.day === day) return before.added;
  foundCount.looked++;
  const keyNow = () => {
    try {
      const st = fs.statSync(file, { bigint: true });
      return `${st.ino}:${st.mtimeNs}:${st.size}`;
    } catch {
      return undefined;
    }
  };
  const key = keyNow();
  if (key === undefined) return [];
  if (before?.key === key) {
    before.day = day;
    return before.added;
  }
  let text: string;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return [];
  }
  foundCount.read++;
  const added: Added = [];
  for (const row of text.split("\n")) {
    if (!row.includes('"person.add"') && !row.includes('"source.add"')) continue;
    let op: Op;
    try {
      op = JSON.parse(row) as Op;
    } catch {
      continue; // a line being written
    }
    const id = op.targets?.[0];
    if (id && (op.op === "person.add" || op.op === "source.add")) added.push({ person: op.op === "person.add", id });
  }
  // kept only as read whole: a log growing meanwhile is read again the next time
  if (keyNow() === key) addedKept.set(file, { key, added, ...(day ? { day } : {}) });
  return added;
}

/** The operation logs of these sessions written in the last days (and the older one-per-session logs of them). */
function recentLogs(dir: string, sessions: Set<string>, nowMs: number, days: number): { path: string; session: string }[] {
  const out: { path: string; session: string }[] = [];
  const sessionOf = (name: string) => {
    const id = name.split(".")[0]!;
    return sessions.has(id) ? id : undefined;
  };
  for (let d = 0; d <= days + 1; d++) {
    const day = new Date(nowMs - d * 86_400_000).toISOString();
    const folder = path.join(dir, day.slice(0, 7), day.slice(8, 10));
    let names: string[];
    try {
      names = fs.readdirSync(folder);
    } catch {
      continue;
    }
    for (const n of names) {
      const s = n.endsWith(".jsonl") ? sessionOf(n) : undefined;
      if (s) out.push({ path: path.join(folder, n), session: s });
    }
  }
  for (const s of sessions) {
    const older = path.join(dir, `${s}.jsonl`);
    if (fs.existsSync(older)) out.push({ path: older, session: s });
  }
  return out;
}
