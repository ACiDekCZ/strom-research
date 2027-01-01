// What does not go just now and mostly goes later by itself is never the person's at once (1.1.2027): no browser of the
// agent's connected, an archive or a catalogue that does not answer. As images its browser did not save
// (core/saveagain.ts), and by the same times (browser.again): the task is put aside and comes back by itself after an
// hour, six hours and a day; only when the last of these tries gives nothing either is it the person's, with how many
// tries there were and since when. What a person alone does — a login, a check whether a person is there, a paid
// access, a refusal — waits for them from the first time (core/archivetrouble.ts, strom task wait).
//
//   · no browser connected (strom task wait --browser none): one clock for the research — the next task that finds none
//     joins the time that runs already, and what goes only through the browser stays out of the queue until then
//     (browserOff, core/queue.ts): one task tries, never each of them in a session of its own. The browser opens a page
//     in the research: all of them back at once (core/browserwait.ts);
//   · the agent has no browser at all (the extension not there; strom sees it itself, no session spent): the archive's
//     one question is kept, and shown only once it stood for as long as those tries take (core/archivewait.ts askedYet);
//   · an archive that did not answer in the sessions that recorded nothing (the run's own record: its fetches), a
//     catalogue the agent could not open (strom task park --down): each task by its own tries.

import type { RecordSet, Task } from "./model.ts";
import { now as isoNow, type Tree } from "./tree.ts";
import path from "node:path";
import { askedYet, askQuietUntil, permissionQuestions, underAsked, savedInInbox, setHosts, waitingForDecision } from "./archivewait.ts";
import { taskRecordsets } from "./frontier.ts";
import { levelAt } from "./archivetrouble.ts";
import { wayOf } from "./terms.ts";
import { bare } from "./putoff.ts";
import { endedSessions, parkedIdle } from "./idlesessions.ts";
import { metricsDir } from "./metrics.ts";
import { readJournal } from "./readstats.ts";
import { isHanded } from "./handover.ts";
import { isArchive } from "./mode.ts";
import { writableUnasked } from "./integrity.ts";
import { Settings } from "./config.ts";
import { phrase } from "./phrases.ts";
import { humanWhen } from "../cli/human.ts";

export type PutOff = NonNullable<Task["putOff"]>;

const MINUTE = 60_000;

/** How long all the tries take (ms). */
export const allSteps = (steps: readonly number[]): number => steps.reduce((sum, m) => sum + m, 0) * MINUTE;

export interface AfterTry {
  /** later: put aside until its time; hand: the person's from now on. */
  how: "later" | "hand";
  tries: number;
  since: string;
  /** When the next try is due (ISO). */
  until: string;
}

/** One more try that gave nothing, after `was`: when the next one is due, or that they are all gone with the time between them. */
export function nextTry(was: Pick<PutOff, "since" | "tries"> | undefined, o: { steps: number[]; now: number }): AfterTry {
  const since = was?.since ?? new Date(o.now).toISOString();
  const tries = (was?.tries ?? 0) + 1;
  const until = new Date(o.now + o.steps[Math.min(tries, o.steps.length) - 1]! * MINUTE).toISOString();
  return { how: tries > o.steps.length && o.now - Date.parse(since) >= allSteps(o.steps) ? "hand" : "later", tries, since, until };
}

// ── no browser of the agent's connected ──────────────────────────────────────

const ALIVE = new Set<Task["state"]>(["open", "doing", "parked", "waiting"]);

/** The tasks put off because no browser was connected, still to be done here (not those under an archive's question). */
const browserPutOff = (tasks: readonly Task[]): Task[] => tasks.filter((t) => t.putOff?.why === "browser" && ALIVE.has(t.state) && !t.retracted && !isHanded(t) && !t.awaitsPermission);

/** A task that waits for the person because no browser was connected in any try (its person is asked to connect one). */
const asksForBrowser = (t: Task): boolean => t.state === "waiting" && !!t.awaitsBrowser && !t.awaitsBrowser.names?.length && !t.retracted && !isHanded(t);

/**
 * No browser of the agent's is connected, as far as the research knows: a task found none and the next look is still to
 * come (`until`, ms). Undefined: nothing known against it — the next task looks, a day after the last one also while
 * the person is asked to connect one (connected and nothing else said, the work goes on).
 */
export function browserOff(tasks: readonly Task[], now = Date.now()): { until: number } | undefined {
  const until = Math.max(0, ...browserPutOff(tasks).map((t) => Date.parse(t.putOff!.until) || 0));
  return until > now ? { until } : undefined;
}

/**
 * Whether an open task stays out of the queue while no browser is connected: it found none itself, or the images it
 * lacks (`lacks`) lie only in archives strom goes to through the agent's browser.
 */
export function needsBrowser(tree: Tree, lacks: (t: Task) => boolean): (t: Task) => boolean {
  const byHost = new Map<string, boolean>();
  let shared: string | undefined | null = null;
  const through = (b: RecordSet): boolean => {
    const hosts = setHosts(tree, b);
    const key = hosts[0]!;
    let y = byHost.get(key);
    if (y === undefined) {
      if (shared === null) shared = new Settings(tree.env, {}).shared()?.value;
      const a = levelAt(tree, b.url ?? `https://${key}/`, shared ?? undefined);
      byHost.set(key, (y = !!a && wayOf(a) === "browser"));
    }
    return y;
  };
  return (t) => {
    if (t.putOff?.why === "browser") return true;
    if (!lacks(t)) return false;
    const sets = taskRecordsets(tree, t).sets.filter((b) => setHosts(tree, b).length);
    return sets.length > 0 && sets.every(through);
  };
}

/** A task whose session found no browser connected (strom task wait --browser none): put aside, or the person's once every try is gone. */
export function afterNoBrowser(tree: Tree, t: Task, o: { steps: number[]; now: number }): { task: Task; x: AfterTry } {
  const tasks = tree.list<Task>("task");
  const clock = browserPutOff(tasks).sort((a, b) => b.putOff!.until.localeCompare(a.putOff!.until))[0]?.putOff;
  const asked = tasks.some((x) => x.id !== t.id && asksForBrowser(x));
  // the time that runs already (another task found none a while ago): this one joins it
  const joins = clock && Date.parse(clock.until) > o.now;
  const x: AfterTry = joins ? { how: "later", tries: clock.tries, since: clock.since, until: clock.until } : nextTry(clock, o);
  // one task asks the person for all of them
  if (asked) x.how = "later";
  const putOff: PutOff = { why: "browser", until: x.until, since: x.since, tries: x.tries };
  const said = { n: x.tries, since: humanWhen(x.since, tree.lang), time: humanWhen(x.until, tree.lang) };
  if (x.how === "hand")
    return { task: { ...bare(t), state: "waiting", awaitsBrowser: { since: isoNow() }, wait: { kind: "other" }, waitingOn: phrase(tree.lang, "browser.none.gaveup", said), putOff } as Task, x };
  return { task: { ...bare(t), state: "parked", parkedUntil: x.until.slice(0, 10), parkedReason: phrase(tree.lang, "browser.none.later", said), putOff } as Task, x };
}

/**
 * A task under an archive's question about a browser that is not shown yet (askedYet): put aside until the question
 * is, back by itself once the browser is there (wakeSettled) — else as it waits for the decision. The images it waits
 * for and the agent's words of them are kept: the person's the moment they decide, or the question's time comes.
 */
export function underQuestion(tree: Tree, t: Task, w: NonNullable<Task["awaitsPermission"]>, now = Date.now()): Task {
  const until = askQuietUntil(tree.env, w.hosts, permissionQuestions(tree.env), now);
  if (until === undefined) return waitingForDecision(tree, t, w);
  const iso = new Date(until).toISOString();
  return {
    ...bare(t),
    state: "parked",
    ...(t.awaits ? { awaits: t.awaits } : {}),
    awaitsPermission: w,
    parkedUntil: iso.slice(0, 10),
    parkedReason: phrase(tree.lang, "browser.none.archive", { title: w.title ?? w.hosts[0]!, time: humanWhen(iso, tree.lang) }),
    putOff: { why: "browser", until: iso, since: w.since, tries: 0, host: w.hosts[0]!, ...(t.awaits && t.waitingOn ? { on: t.waitingOn } : {}) },
  } as Task;
}

// ── an archive or a catalogue that does not answer ───────────────────────────

/** Put aside after an archive (or a catalogue, `url`) did not answer: until the next try, or — every try gone — undefined. */
export function afterSilence(tree: Tree, t: Task, at: { host: string; url?: string }, o: { steps: number[]; now: number }): { task?: Task; x: AfterTry } {
  const x = nextTry(t.putOff?.why === "archive" && (t.putOff.host ?? at.host) === at.host ? t.putOff : undefined, o);
  if (x.how === "hand") return { x };
  return { task: putOffSilent(tree, t, at, x), x };
}

function putOffSilent(tree: Tree, t: Task, at: { host: string; url?: string }, x: AfterTry): Task {
  const parkedReason = phrase(tree.lang, "archive.silent.later", { host: at.host, n: x.tries, time: humanWhen(x.until, tree.lang) });
  return { ...bare(t), state: "parked", parkedUntil: x.until.slice(0, 10), parkedReason, putOff: { why: "archive", until: x.until, since: x.since, tries: x.tries, ...at } } as Task;
}

/** The catalogue (an archive's page) that did not answer in any try: the person looks there, with the agent's reason and the tries. */
export function silentForPerson(tree: Tree, t: Task, url: string, reason: string, x: AfterTry): Task {
  const host = new URL(url).hostname.toLowerCase();
  const waitingOn = phrase(tree.lang, "archive.silent.gaveup", { reason, host, n: x.tries, since: humanWhen(x.since, tree.lang) });
  return { ...bare(t), state: "waiting", waitingOn, wait: { kind: "web", url } } as Task;
}

/** A run of a fetch as its journal keeps it, of an archive that did not answer (an older strom: by its words alone). */
function silentRun(r: Record<string, unknown>): boolean {
  if (typeof r.down === "string") return true;
  const said = typeof r.stopped === "string" ? r.stopped : "";
  return /^strom failed: .*(?:timeout|fetch failed)|^no answer from |^[^\s:]+: no answer at |^[^\s:]+ answered 5\d\d /u.test(said);
}

/**
 * The archive that did not answer in the last ended session of a task, when that is why it recorded nothing: by the
 * run's own record of its fetches (.strom/metrics/fetch.jsonl) — an error of the network, 5xx, no answer in time.
 * Undefined: nothing recorded says so, never guessed.
 */
export function silentArchive(tree: Tree, taskId: string): { host: string; at: string } | undefined {
  const s = endedSessions(tree, taskId)[0];
  if (!s) return undefined;
  const runs = readJournal(path.join(metricsDir(tree.root), "fetch.jsonl")).filter((r) => r.session === s.id && (r.cmd !== "web" && r.via !== "web" && r.via !== "search"));
  const last = runs.at(-1);
  if (!last || !silentRun(last)) return undefined;
  const host = hostOf(last);
  return host ? { host, at: s.ended ?? s.updated } : undefined;
}

/** The host a run asked: the one its words name, else the one it asked most. */
function hostOf(r: Record<string, unknown>): string | undefined {
  const said = typeof r.stopped === "string" ? /^(?:no answer from )?([\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+)/u.exec(r.stopped)?.[1] : undefined;
  if (said) return said.toLowerCase();
  const hosts = r.hosts && typeof r.hosts === "object" ? Object.entries(r.hosts as Record<string, { requests?: unknown }>) : [];
  return hosts.sort((a, b) => (Number(b[1]?.requests) || 0) - (Number(a[1]?.requests) || 0))[0]?.[0] ?? (typeof r.connector === "string" ? r.connector : undefined);
}

// ── what an older strom left for the person, and the questions whose time came ───────────────────────────────────────

/**
 * What waits for the person only because something did not go just then, put aside instead: tasks an older strom let
 * wait for the browser, tasks under an archive's question about a browser not shown yet, tasks a run parked while
 * their archive did not answer (its own record says so). And the other way: a question whose time came is the person's
 * — its tasks wait under it. What the person decided, a task handed over, a proposal: as they are. Under the tree's
 * lock, committed; nothing in an archive, a dry run, a tree a write cannot go to unasked now. Returns the tasks moved.
 */
export function settlePutOff(tree: Tree, now = Date.now()): string[] {
  if (tree.dryRun || !tree.key || isArchive(tree)) return [];
  const settings = new Settings(tree.env, {});
  const steps = settings.saveAgainMinutes();
  const shared = settings.shared()?.value;
  const moved = (): Map<string, { task: Task; op: string; why: string }> => {
    const out = new Map<string, { task: Task; op: string; why: string }>();
    const qs = permissionQuestions(tree.env);
    for (const t of tree.list<Task>("task")) {
      if (t.retracted || t.proposal || isHanded(t) || (t.state !== "waiting" && t.state !== "parked")) continue;
      const w = t.awaitsPermission;
      if (w && !t.awaitsCheck) {
        const quiet = askQuietUntil(tree.env, w.hosts, qs, now) !== undefined;
        // (a wait for something else of the person's beside it — the agent's words — stays theirs; images somebody began to save too)
        const alone = t.awaits ? !t.awaits.again && !savedInInbox(shared, t).length : !t.wait && !t.sent && t.waitingOn === waitingForDecision(tree, t, w).waitingOn;
        if (quiet && t.state === "waiting" && alone) out.set(t.id, { task: underQuestion(tree, t, w, now), op: "task.park", why: `put aside: no browser for the agent, the person is asked only after the tries of ${steps.length > 1 ? "more than a day" : "its time"}` });
        else if (!quiet && t.state === "parked" && t.putOff?.why === "browser" && askedYet(tree.env, w.hosts, qs, now)) out.set(t.id, { task: underAsked(tree, t, w), op: "task.wait", why: `waits for the person's decision on ${w.hosts.join(", ")}` });
      } else if (asksForBrowser(t) && !t.putOff) {
        const since = t.awaitsBrowser!.since;
        const x = nextTry(undefined, { steps, now: Date.parse(since) || now });
        const said = { n: x.tries, since: humanWhen(x.since, tree.lang), time: humanWhen(x.until, tree.lang) };
        const task = { ...bare(t), state: "parked", parkedUntil: x.until.slice(0, 10), parkedReason: phrase(tree.lang, "browser.none.later", said), putOff: { why: "browser", until: x.until, since: x.since, tries: x.tries } } as Task;
        out.set(t.id, { task, op: "task.park", why: "put aside: no browser was connected, tried again by itself" });
      } else if (parkedIdle(t) && !t.putOff) {
        const s = silentArchive(tree, t.id);
        if (!s) continue;
        const x = nextTry(undefined, { steps, now: Date.parse(s.at) || now });
        out.set(t.id, { task: putOffSilent(tree, t, { host: s.host }, x), op: "task.park", why: `put aside: ${s.host} did not answer, tried again by itself` });
      }
    }
    return out;
  };
  if (!moved().size) return [];
  const ids: string[] = [];
  try {
    tree.atomically(() => {
      if (!writableUnasked(tree)) return;
      for (const [id, m] of moved()) {
        tree.put({ ...m.task, updated: isoNow() } as Task, { op: m.op, targets: [id], summary: `${id} ${m.why}` });
        ids.push(id);
      }
      if (ids.length) tree.commit(`Tasks over what did not go just then settled: ${ids.join(", ")}`);
    });
  } catch {
    return [];
  }
  return ids;
}
