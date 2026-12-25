// What the research added in the last hours, for the Strom app's "last 24 h" (the bridge's /status recent and
// GET <token>/recent?hours=N). Worked out from git, never from the history /log gives: an agent at work makes a
// thousand commits a day, /log gives the last 500 (found live: 17 people added in 24 h, the app said 5).
//
// The people and sources added are the record files that came into data/ between the last commit before the window
// and the commit now — one tree diff, whatever the number of commits between. What was added and merged into
// another or taken back within the window is not counted (its record says so); what was added before is not either.

import type { Env } from "./paths.ts";
import { runGitLater } from "./git.ts";
import { Tree } from "./tree.ts";
import { ofFolder } from "./remembered.ts";

/** At most so many IDs of each kind are said (the count is all of them). */
export const RECENT_IDS = 50;
/** The window /status says. */
export const RECENT_HOURS = 24;
/**
 * While the research does not change, the summary changes only when the oldest commit of its window leaves it: worked
 * out again then (K063), but never sooner than RECENT_SOONEST_MS after the last time (a research at work a day ago
 * has a commit leaving every minute: measured 26 times in half an hour, four gits each), and once in RECENT_AGAIN_MS
 * all the same. A new commit works it out at once.
 */
const RECENT_SOONEST_MS = 30 * 60_000;
const RECENT_AGAIN_MS = 60 * 60_000;

export interface RecentAdded {
  added: number;
  /** The first RECENT_IDS of them, in the order of their IDs. */
  ids: string[];
}

export interface Recent {
  hours: number;
  /** The start of the window: when the summary was worked out, less the hours. */
  since: string;
  /** The last commit before the window; null when the research is younger than the window (all of it counts). */
  from: string | null;
  /** The commit the summary was worked out at (a moment behind /status head while the research changes). */
  head: string;
  /** When it was worked out. */
  at: string;
  /** The commits in the window. */
  commits: number;
  persons: RecentAdded;
  sources: RecentAdded;
}

const RECORD = /^data\/(persons|sources)\/((?:P|S)\d{1,9})\.json$/;

/** What the research added in the last `hours` up to its last commit; undefined when git cannot say (no commit yet). */
export async function recentChanges(root: string, env: Env, hours = RECENT_HOURS, now = Date.now()): Promise<Recent | undefined> {
  return (await recentWorkedOut(root, env, hours, now))?.recent;
}

/** The summary, and when the oldest commit of its window leaves it (none in the window: never, until a new commit). */
async function recentWorkedOut(root: string, env: Env, hours: number, now: number, known?: string): Promise<{ recent: Recent; leaves: number } | undefined> {
  // the bridge knows its commit (core/headwatch.ts): git is not asked it again
  const tip = known ? undefined : await runGitLater(root, ["rev-parse", "--verify", "-q", "HEAD"]);
  const head = known ?? (tip?.status === 0 ? tip.stdout.trim() : "");
  if (!head) return undefined;
  const since = new Date(now - hours * 3_600_000).toISOString();
  // the history of one research is a line; --first-parent keeps it one should it ever hold a merge
  const base = await runGitLater(root, ["rev-list", "-1", "--first-parent", `--before=${since}`, head]);
  if (base.status !== 0) return undefined;
  const from = base.stdout.trim() || null;
  const [files, count] = await Promise.all([
    from
      ? runGitLater(root, ["diff", "--no-renames", "--name-only", "--diff-filter=A", from, head, "--", "data/persons", "data/sources"])
      : runGitLater(root, ["ls-tree", "-r", "--name-only", head, "--", "data/persons", "data/sources"]),
    // the commits of the window, newest first: how many, and when the oldest was made (when the window moves past it)
    runGitLater(root, ["log", "--first-parent", "--format=%ct", from ? `${from}..${head}` : head]),
  ]);
  if (files.status !== 0 || count.status !== 0) return undefined;
  const added = { persons: [] as string[], sources: [] as string[] };
  for (const line of files.stdout.split("\n")) {
    const m = RECORD.exec(line.trim());
    if (m) added[m[1] as "persons" | "sources"].push(m[2]!);
  }
  // merged into another or taken back since: not added (as the research counts its people: countLive)
  const tree = Tree.open(root, env);
  const live = (id: string) => {
    let r: { retracted?: unknown; mergedInto?: string } | undefined;
    try {
      r = tree.get(id) as typeof r;
    } catch {
      return false; // a record being written this moment: counted the next time
    }
    return !!r && !r.retracted && !r.mergedInto;
  };
  const said = (ids: string[]): RecentAdded => {
    const kept = ids.filter(live).sort((a, b) => a.length - b.length || a.localeCompare(b));
    return { added: kept.length, ids: kept.slice(0, RECENT_IDS) };
  };
  const times = count.stdout.split("\n").filter((l) => l.trim());
  const oldest = Number(times.at(-1));
  const recent: Recent = {
    hours,
    since,
    from,
    head,
    at: new Date(now).toISOString(),
    commits: times.length,
    persons: said(added.persons),
    sources: said(added.sources),
  };
  // a research younger than the window keeps all of it until its first commit is as old (from: none yet)
  return { recent, leaves: times.length && Number.isFinite(oldest) ? oldest * 1000 + hours * 3_600_000 : Infinity };
}

const kept = ofFolder(new Map<string, { value?: Recent; leaves?: number; asking?: boolean }>());
/** What the bridge before this one had worked out last (recentTakeOver), taken only while it holds for the commit now. */
const before = ofFolder(new Map<string, { value: Recent; leaves: number }>());
/** Told each time a summary was worked out anew (the bridge keeps it for the next bridge: recentKept). */
const workedOut = ofFolder(new Map<string, () => void>());

/** When a summary worked out at `at` is worked out again (the same commit): the oldest commit leaving, the bounds. */
function nextAfter(value: Recent, leaves: number): number {
  const at = Date.parse(value.at);
  return Math.min(Math.max(leaves, at + RECENT_SOONEST_MS), at + RECENT_AGAIN_MS);
}

/**
 * What this bridge worked out last, for the bridge started after it (kept beside its last /status, K071): its first
 * /status says the last 24 hours at once, not only at the ask after it (found 11 December 2026: 7 restarts of 9).
 */
export function recentKept(root: string): { value: Recent; leaves: number | null } | undefined {
  const k = kept.get(root);
  if (!k?.value) return undefined;
  return { value: k.value, leaves: Number.isFinite(k.leaves) ? (k.leaves as number) : null };
}

/**
 * What the bridge before this one worked out (recentKept), taken over while nothing is worked out here yet: used only
 * for the very commit it was worked out at and only while it would still be fresh in the bridge that worked it out —
 * never an older summary said for the commit now. Anything else in the file: ignored.
 */
export function recentTakeOver(root: string, stored: unknown): void {
  const s = stored as { value?: Partial<Recent>; leaves?: unknown } | undefined;
  const v = s?.value;
  if (!v || typeof v.head !== "string" || !v.head || typeof v.at !== "string" || !Number.isFinite(Date.parse(v.at)) || typeof v.since !== "string") return;
  if (typeof v.hours !== "number" || typeof v.commits !== "number" || !v.persons || !v.sources || !(v.from === null || typeof v.from === "string")) return;
  const leaves = typeof s.leaves === "number" ? s.leaves : s.leaves === null ? Infinity : undefined;
  if (leaves === undefined) return;
  before.set(root, { value: v as Recent, leaves });
}

/** Told (once a summary is worked out anew here) so the bridge keeps it for the next bridge. */
export function onRecentWorkedOut(root: string, told: () => void): void {
  workedOut.set(root, told);
}

/**
 * The summary of the last 24 hours for /status, never waited for: what was worked out last (its head says at which
 * commit), and worked out again in the background when the research changed or a while went by. None yet: undefined.
 */
export function recentNow(root: string, env: Env, head: string, now = Date.now()): Recent | undefined {
  let k = kept.get(root);
  if (!k) kept.set(root, (k = {}));
  const b = before.get(root);
  if (b) {
    before.delete(root);
    // the bridge before this one's: for the same commit and still fresh, as it would have been there
    if (!k.value && b.value.head === head && now < nextAfter(b.value, b.leaves)) {
      k.value = b.value;
      k.leaves = b.leaves;
    }
  }
  const fresh = k.value && k.value.head === head && now < nextAfter(k.value, k.leaves ?? 0);
  if (!fresh && !k.asking && head) {
    k.asking = true;
    const entry = k;
    recentWorkedOut(root, env, RECENT_HOURS, now, head)
      .then(
        (v) => {
          if (!v) return;
          entry.value = v.recent;
          entry.leaves = v.leaves;
          workedOut.get(root)?.();
        },
        () => {
          // git failed this time: asked again at the next /status
        },
      )
      .finally(() => {
        entry.asking = false;
      });
  }
  return k.value;
}
