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
//     catalogue the agent could not open (strom task park --down): one clock for the archive the same way (silentNow) —
//     one task tries, it answers and all of them are back at once; every try gone, one question for the archive.
//
// Beside the cause's clock each task counts its own tries that gave nothing (Task.tried): a cause that changes — no
// browser, then an archive, then another — begins no count anew; only a session that recorded something does.

import type { RecordSet, Session, Task } from "./model.ts";
import { now as isoNow, type Tree } from "./tree.ts";
import path from "node:path";
import { askedYet, askQuietUntil, onHost, permissionQuestions, underAsked, savedInInbox, setHosts, waitingForDecision } from "./archivewait.ts";
import { taskRecordsets } from "./frontier.ts";
import { levelAt } from "./archivetrouble.ts";
import { wayOf } from "./terms.ts";
import { bare, oneMore, triesGone, triesSaid } from "./putoff.ts";
import { endedSessions, MAX_IDLE_SESSIONS, parkedIdle, sessionWrites } from "./idlesessions.ts";
import { hostState } from "./net.ts";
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

export interface AfterTry {
  /** later: put aside until its time; hand: the person's from now on. */
  how: "later" | "hand";
  tries: number;
  since: string;
  /** When the next try is due (ISO). */
  until: string;
}

/** One more try that gave nothing, after `was`: when the next one is due (`own`: the task's own tries, where there are more of them), or that they are all gone with the time between them. */
export function nextTry(was: Pick<PutOff, "since" | "tries"> | undefined, o: { steps: number[]; now: number }, own = 0): AfterTry {
  const since = was?.since ?? new Date(o.now).toISOString();
  const tries = (was?.tries ?? 0) + 1;
  const until = new Date(o.now + o.steps[Math.min(Math.max(tries, own), o.steps.length) - 1]! * MINUTE).toISOString();
  return { how: triesGone({ since, tries }, o.steps, o.now) ? "hand" : "later", tries, since, until };
}

/** The last look of a cause: of its tasks' the one whose next try comes last. */
const latest = (tasks: readonly Task[]): PutOff | undefined => tasks.map((t) => t.putOff!).sort((a, b) => b.until.localeCompare(a.until))[0];

/**
 * One more try of a task that gave nothing, after the last look of its cause (`clock`): a time that runs already
 * (another task looked a while ago) is joined. The cause's tries and the task's own are counted each for itself: the
 * next try waits by the more of them, and the person is asked once either is gone — the task whose causes take turns is
 * never begun anew with each. `asked`: another task asks the person about the cause already, one question for all.
 * What is told (`x`) goes by the more of the two (core/putoff.ts triesSaid).
 */
function oneTry(t: Task, clock: PutOff | undefined, asked: boolean, cause: Pick<PutOff, "why" | "host" | "url">, o: { steps: number[]; now: number }): { putOff: PutOff; x: AfterTry; own: NonNullable<Task["tried"]> } {
  const own = oneMore(t, o.now);
  const joins = !!clock && Date.parse(clock.until) > o.now;
  const next: AfterTry = joins ? { how: "later", tries: clock.tries, since: clock.since, until: clock.until } : nextTry(clock, o, own.tries);
  const putOff: PutOff = { why: cause.why, until: next.until, since: next.since, tries: next.tries, ...(cause.host ? { host: cause.host } : {}), ...(cause.url ? { url: cause.url } : {}), at: new Date(o.now).toISOString() };
  const how = !asked && (next.how === "hand" || triesGone(own, o.steps, o.now)) ? "hand" : "later";
  return { putOff, x: { how, until: next.until, ...triesSaid(next, own) }, own };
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
export function browserOff(tasks: readonly Task[], now = Date.now()): { until: number; tries: number; since: string } | undefined {
  const last = latest(browserPutOff(tasks));
  const until = last ? Date.parse(last.until) || 0 : 0;
  return last && until > now ? { until, tries: last.tries, since: last.since } : undefined;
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
  // one task asks the person for all of them
  const asked = tasks.some((x) => x.id !== t.id && asksForBrowser(x));
  const { putOff, x, own } = oneTry(t, latest(browserPutOff(tasks)), asked, { why: "browser" }, o);
  const said = { n: x.tries, since: humanWhen(x.since, tree.lang), time: humanWhen(x.until, tree.lang) };
  if (x.how === "hand")
    return { task: { ...bare(t), state: "waiting", awaitsBrowser: { since: isoNow() }, wait: { kind: "other" }, waitingOn: phrase(tree.lang, "browser.none.gaveup", said), putOff, tried: own } as Task, x };
  return { task: { ...bare(t), state: "parked", parkedUntil: x.until.slice(0, 10), parkedReason: phrase(tree.lang, "browser.none.later", said), putOff, tried: own } as Task, x };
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

/** The tasks put off because this archive did not answer, still to be done here: of its site, `exact` of the very host. */
const silentPutOff = (tasks: readonly Task[], host: string, exact = false): Task[] =>
  tasks.filter((t) => t.putOff?.why === "archive" && ALIVE.has(t.state) && !t.retracted && !isHanded(t) && (exact ? t.putOff.host === host : onHost(t.putOff.host, host)));

/** A task that asks the person about an archive that did not answer in any try. */
const asksForSilent = (t: Task): boolean => t.state === "waiting" && t.putOff?.why === "archive";

/** Whether an archive is known not to answer: a task met it, its next look still to come or due. */
export const knownSilent = (tasks: readonly Task[], host: string): boolean => silentPutOff(tasks, host).length > 0;

/** An archive that did not answer, and when it is looked at again (ms); the tries so far, since when. */
export interface Silent {
  host: string;
  until: number;
  tries: number;
  since: string;
}

/**
 * The archives that did not answer, whose next look is still to come: one each — what goes only there stays out of the
 * queue until then (core/queue.ts waitsForSilent), one task looks for all of them, never each in a session of its own.
 */
export function silentNow(tasks: readonly Task[], now = Date.now()): Silent[] {
  const out: Silent[] = [];
  for (const host of new Set(tasks.flatMap((t) => (t.putOff?.why === "archive" && t.putOff.host ? [t.putOff.host] : [])))) {
    if (out.some((x) => onHost(x.host, host))) continue;
    const last = latest(silentPutOff(tasks, host));
    const until = last ? Date.parse(last.until) || 0 : 0;
    if (last && until > now) out.push({ host: last.host ?? host, until, tries: last.tries, since: last.since });
  }
  return out;
}

/**
 * Put aside after an archive (or a catalogue, `url`) did not answer: until the next try of it — of all its tasks, one
 * looks for them —, or the person's once every try is gone: one question for the archive, the others put aside and one
 * of them looking once a day. `reason`: the agent's words of what it looks for there.
 */
export function afterSilence(tree: Tree, t: Task, at: { host: string; url?: string; reason?: string }, o: { steps: number[]; now: number }): { task: Task; x: AfterTry } {
  const of = silentPutOff(tree.list<Task>("task"), at.host);
  const { putOff, x, own } = oneTry(t, latest(of), of.some((y) => y.id !== t.id && asksForSilent(y)), { why: "archive", host: at.host, ...(at.url ? { url: at.url } : {}) }, o);
  if (x.how === "hand") {
    const url = at.url ?? taskRecordsets(tree, t).sets.find((b) => setHosts(tree, b).some((h) => onHost(h, at.host)) && b.url)?.url ?? `https://${at.host}/`;
    const waitingOn = phrase(tree.lang, "archive.silent.gaveup", { reason: at.reason ?? phrase(tree.lang, "archive.silent.look"), host: at.host, n: x.tries, since: humanWhen(x.since, tree.lang) });
    return { task: { ...bare(t), state: "waiting", waitingOn, wait: { kind: "web", url }, putOff, tried: own } as Task, x };
  }
  const parkedReason = phrase(tree.lang, "archive.silent.later", { host: at.host, n: x.tries, time: humanWhen(x.until, tree.lang) });
  return { task: { ...bare(t), state: "parked", parkedUntil: x.until.slice(0, 10), parkedReason, putOff, tried: own } as Task, x };
}

// ── what it was goes again: every task of the cause back ─────────────────────

/** What stopped a task, as its tasks share it: no browser of the agent's, one archive that did not answer. */
export type Cause = { why: "browser" } | { why: "archive"; host: string };

/** The cause a task lies put aside over, or asks the person about (never one under an archive's own question). */
export function causeOf(t: Task): Cause | undefined {
  if (t.awaitsPermission) return undefined;
  if (asksForBrowser(t) || t.putOff?.why === "browser") return { why: "browser" };
  return t.putOff?.why === "archive" && t.putOff.host ? { why: "archive", host: t.putOff.host } : undefined;
}

/**
 * Every task of a cause back in the queue, its count gone: the archive answers again (`exact`: that very host), or the
 * person returned one of them (`person`: each of them begins anew). In the tree's lock, the commit the caller's.
 */
export function backAgain(tree: Tree, c: Cause, o: { why: string; exact?: boolean; person?: boolean }): string[] {
  const tasks = tree.list<Task>("task");
  const of = c.why === "archive" ? silentPutOff(tasks, c.host, o.exact) : tasks.filter((t) => browserPutOff([t]).length > 0 || asksForBrowser(t));
  for (const t of of) {
    const aside = t.state === "parked" || t.state === "waiting";
    const { putOff: _p, ...going } = t;
    const next = { ...(aside ? { ...bare(t), state: "open" } : going), updated: isoNow() } as Task;
    if (o.person) delete next.tried;
    tree.put(next, { op: aside ? "task.wake" : "task.edit", targets: [t.id], summary: aside ? `${t.id} wake: ${o.why}` : `${t.id}: ${o.why}, no try of it counted any more` });
  }
  return of.map((t) => t.id);
}

/** When a cause's last look was (ms): as it was kept, by an older strom from its time and its count. */
function lookedAt(p: PutOff, steps: readonly number[]): number {
  return Date.parse(p.at ?? "") || Date.parse(p.until) - steps[Math.min(Math.max(p.tries, 1), steps.length) - 1]! * MINUTE;
}

/** The archives put off that answer again since their last look, by the limiter's own record of their answers (core/net.ts okAt). */
export function answeringAgain(tree: Tree, o: { steps: readonly number[]; shared?: string }): string[] {
  const tasks = tree.list<Task>("task");
  const out: string[] = [];
  for (const host of new Set(tasks.flatMap((t) => (t.putOff?.why === "archive" && t.putOff.host ? [t.putOff.host] : [])))) {
    const of = silentPutOff(tasks, host, true);
    if (!of.length || !o.shared) continue;
    try {
      const s = hostState(path.join(o.shared, "net"), host);
      if (s.okAt && s.okAt > Math.max(...of.map((t) => lookedAt(t.putOff!, o.steps))) && !(s.silentRun && s.silentRun.at > s.okAt)) out.push(host);
    } catch {
      // its state unreadable: its tasks by their times
    }
  }
  return out;
}

/**
 * A session over that recorded something: of the archives put off, those that answered it — the limiter's record says
 * so, or its browser opened a page there — are no longer put off for any task. Not the one whose silence its last fetch
 * ended with.
 */
export function answeredIn(tree: Tree, s: Session): string[] {
  const settings = new Settings(tree.env, {});
  const o = { steps: settings.saveAgainMinutes(), shared: settings.shared()?.value };
  const silent = silentIn(tree, s.id);
  const since = Date.parse(s.started);
  const hosts = new Set(answeringAgain(tree, o));
  let opened: Set<unknown> | undefined;
  for (const t of tree.list<Task>("task")) {
    const p = t.putOff;
    if (p?.why !== "archive" || !p.host || hosts.has(p.host)) continue;
    // (the hook's record of the pages its browser was let to)
    opened ??= new Set(readJournal(path.join(metricsDir(tree.root), "fetch.jsonl")).filter((r) => r.via === "web" && r.decision !== "deny" && r.decision !== "ask" && Date.parse(String(r.at)) >= since).map((r) => r.host));
    if (opened.has(p.host)) hosts.add(p.host);
  }
  return [...hosts].filter((h) => !(silent && onHost(silent, h)) && silentPutOff(tree.list<Task>("task"), h, true).every((t) => lookedAt(t.putOff!, o.steps) < since));
}

/** A run of a fetch as its journal keeps it, of an archive that did not answer (an older strom: by its words alone). */
function silentRun(r: Record<string, unknown>): boolean {
  if (typeof r.down === "string") return true;
  const said = typeof r.stopped === "string" ? r.stopped : "";
  return /^strom failed: .*(?:timeout|fetch failed)|^no answer from |^[^\s:]+: no answer at |^[^\s:]+ answered 5\d\d /u.test(said);
}

/** The runs of the archives' fetches a session made, as their journal keeps them. */
const runsOf = (tree: Tree, sessions: ReadonlySet<string>): Record<string, unknown>[] =>
  readJournal(path.join(metricsDir(tree.root), "fetch.jsonl")).filter((r) => typeof r.session === "string" && sessions.has(r.session) && r.cmd !== "web" && r.via !== "web" && r.via !== "search");

/** The archive that did not answer the last fetch of a session, by the run's own record of it. */
export function silentIn(tree: Tree, session: string): string | undefined {
  const last = runsOf(tree, new Set([session])).at(-1);
  return last && silentRun(last) ? hostOf(last) : undefined;
}

/**
 * The archive that did not answer in the last ended session of a task, when that is why it recorded nothing: by the
 * run's own record of its fetches (.strom/metrics/fetch.jsonl) — an error of the network, 5xx, no answer in time.
 * Undefined: nothing recorded says so, never guessed.
 */
export function silentArchive(tree: Tree, taskId: string): { host: string; at: string } | undefined {
  const s = endedSessions(tree, taskId)[0];
  const host = s && silentIn(tree, s.id);
  return host ? { host, at: s.ended ?? s.updated } : undefined;
}

/**
 * How many of the last sessions that asked an archive, whatever their tasks, it did not answer and nothing was recorded:
 * two of two tasks say of it what two of one do (core/idlesessions.ts MAX_IDLE_SESSIONS).
 */
export function silentInRow(tree: Tree, host: string): number {
  const ended = tree.list<Session>("session").filter((s) => s.state !== "open" && s.task).sort((a, b) => (b.ended ?? b.updated).localeCompare(a.ended ?? a.updated));
  const by = new Map<string, Record<string, unknown>[]>();
  for (const r of runsOf(tree, new Set(ended.map((s) => s.id)))) by.set(r.session as string, [...(by.get(r.session as string) ?? []), r]);
  let n = 0;
  for (const s of ended) {
    const last = by.get(s.id)?.filter((r) => onHost(hostOf(r), host)).at(-1);
    if (!last) continue;
    if (!silentRun(last) || sessionWrites(tree, s.id) > 0) break;
    if (++n >= MAX_IDLE_SESSIONS) break;
  }
  return n;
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
        const { task, x } = afterSilence(tree, t, { host: s.host }, { steps, now: Date.parse(s.at) || now });
        if (x.how === "later") out.set(t.id, { task, op: "task.park", why: `put aside: ${s.host} did not answer, tried again by itself` });
      } else if (parkedIdle(t) && t.putOff?.why === "archive" && t.putOff.host) {
        // (an older strom put it aside for good once every try was gone: looked at once more, then one question for the archive)
        const { host, tries: n, until } = t.putOff;
        const parkedReason = phrase(tree.lang, "archive.silent.later", { host, n, time: humanWhen(until, tree.lang) });
        out.set(t.id, { task: { ...t, parkedUntil: until.slice(0, 10), parkedReason }, op: "task.park", why: `put aside: ${host} did not answer, tried again by itself` });
      }
    }
    return out;
  };
  const again = () => answeringAgain(tree, { steps, shared });
  if (!moved().size && !again().length) return [];
  const ids: string[] = [];
  try {
    tree.atomically(() => {
      if (!writableUnasked(tree)) return;
      for (const [id, m] of moved()) {
        tree.put({ ...m.task, updated: isoNow() } as Task, { op: m.op, targets: [id], summary: `${id} ${m.why}` });
        ids.push(id);
      }
      for (const host of again()) ids.push(...backAgain(tree, { why: "archive", host }, { why: `${host} answers again`, exact: true }));
      if (ids.length) tree.commit(`Tasks over what did not go just then settled: ${ids.join(", ")}`);
    });
  } catch {
    return [];
  }
  return ids;
}
