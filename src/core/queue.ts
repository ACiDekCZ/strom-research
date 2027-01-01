// The order of the task queue. A research spreads out: the nearest ancestors
// first, but no line takes every session — a line that just had sessions waits
// while the others get theirs, a task tried again and again sinks instead of
// being taken forever, and work that needs a download comes after what can be
// done now. The stories of the ancestors come after all the research — also
// after work that waits for a download: they are never what a session is
// spent on instead of the research. Working alone (strom run) they still get
// their turn: after STORY_EVERY sessions without one, a story first. In a
// conversation the user leads, and a story is written when they want it. Work
// about people nothing links to the tree waits until the user asks for it or a
// hypothesis joins them (core/kin.ts offTree). A task to say what the variants of hypotheses would connect comes first
// (core/hypolinks.ts linksFirst): short work, and the Strom app shows the variants "not linked yet" until it is done.
// Work that needs images of an archive whose images wait for the person's decision waits for it (core/archivewait.ts):
// a session spent on it finds nothing and asks again. Work whose archive strom leaves alone for a while (it went
// silent, or asked to slow down: core/leftalone.ts) waits until it takes requests again — a session on it would only be
// told so. The tasks of history (the experiment experiments.history, core/pastevents.ts: the places of the facts mapped
// to regions, a region's events) come after everything — after the stories and the work that waits for a download —
// except at history's turn (experiments.historyPace, core/pastevents.ts historyTurn: now and then by chance between
// the sessions of the family research), when one of them comes first — the one a recent session made needed first —,
// and only where they are asked for (`history`: strom run, strom task next --history): in a conversation the user
// leads, and the agent never takes one by itself. Out of the queue while the experiment is off, in an archive, or
// while another tree builds the region's catalog (core/pastevents.ts historyHeld). Strategies (setting
// queue.strategy): balanced (the default), depth (stay on the line of the last sessions), priority (strict priority).
// Work off the lines of a research with several (core/offline.ts: a side branch no line reaches, helping none) comes as
// the person chose, on three floors, the lower winning — the task (strom task order: next — before everything but the
// work at hand, once, the last chosen first; last — after everything), its branch (strom offline set), the tree
// (queue.offLine) —, whatever the strategy: occasional (the default) — after the lines' work, but after OFF_LINE_SHARE
// − 1 sessions since the last one off the lines one comes forward, the nearest to a line, then the cheapest; at once
// when the lines have nothing to do —; last — after all the lines' work, also after their stories and what waits for a
// download, before the tasks of history —; normal — as the lines' work; never — out of the queue (nothing deleted). A
// task that helps a line goes with that line (a branch added to a line too). A session at work on it goes on. Nothing
// is kept for the turn: it is counted from the sessions.
// The tasks of verification against the originals (core/verify.ts, core/verifyfacts.ts): the sweep's (verify:auto) and
// the person's bulk one (verify:bulk, a family tree's leads' search too) come after the lines' work, whatever the
// strategy (a bulk one's try first, as the person's "verify": queueAt next — two tries in the order they were made),
// but after VERIFY_EVERY − 1 sessions since the last one on them one comes forward, the nearest ancestor first; never
// in a loop (each fact once,
// its task done when every fact of it has its result). The person's "verify" of a person, a family or a fact
// (verify:asked, verify:search) comes first (queueAt next), like strom task order next. One whose originals have no
// image here waits for the download as any work that reads records.

import { awaitsReview } from "./taskreview.ts";
import { INSTRUCTION_ORIGIN, type OffLine, type Research, type Session, type Strategy, type Task } from "./model.ts";
import { parentsOf } from "./people.ts";
import { taskRecordsets } from "./frontier.ts";
import { now, type Tree } from "./tree.ts";
import { aboutPeople, effectiveDirection, scopes } from "./directions.ts";
import { workOrder } from "./order.ts";
import { offTree } from "./kin.ts";
import { forStory } from "./stories.ts";
import { HYPOTHESIS_LINKS_TRIES, linksFirst } from "./hypolinks.ts";
import { setsWithImages } from "./mediaindex.ts";
import { heldOn, onHost, permissionQuestions, quietUntil } from "./archivewait.ts";
import type { PendingQuestion } from "./terms.ts";
import { asleepHosts, asleepOn, type Asleep } from "./leftalone.ts";
import { forHistory, HISTORY_PLACES_ORIGIN, historyHeld, historyOrder, historyTurn, type HistoryTurn } from "./pastevents.ts";
import { Settings } from "./config.ts";
import { censusHidden } from "./census.ts";
import { houseAutoTask, houseChain, houseHidden, regionOfTask, regionsTried } from "./houses.ts";
import { personQueued, placesFirst } from "./placeid.ts";
import { branchModeOf, placer, readOffline, reasonOf, type LineReason, type Placed } from "./offline.ts";
import { isBulkTry, readsOriginals, VERIFY_EVERY, verifiesInTurn, verifyLacksImages } from "./verifyfacts.ts";
import { booksOfTask } from "./books.ts";
import { idOrder } from "./idorder.ts";
import { inHandedWork, isSmall } from "./smalltree.ts";
import { timeUp, triesSaid } from "./putoff.ts";
import { browserOff, needsBrowser, silentNow, type Cause, type Silent } from "./putaside.ts";

export const LEVEL_ORDER: Record<string, number> = { intake: 0, locate: 1, link: 2, verify: 3, enrich: 4, request: 5, narrate: 6 };

/** Levels that read records: without images of their record sets they can only ask the user for them. */
const NEEDS_IMAGES = new Set(["link", "verify"]);

/** How many of the last sessions count as "recent" when spreading the work over the lines. */
const RECENT = 4;

/** Sessions without a story after which a story waiting to be written comes first, once. */
export const STORY_EVERY = 5;

/** queue.sameBook: at most this many sessions in a row on one book, then the queue's own order again. */
export const SAME_BOOK_MAX = 5;

/** A generation for work about no ancestor (a sibling, a side line, a book): after the close ancestors. */
const OFF_LINE_GENERATION = 4;

/** Why a task stands where it does, for the app: the person's own choice, its line, the line it helps, off the lines, its line paused. */
export type Reason =
  | { kind: "own"; do: "next" | "last" }
  | LineReason;

export interface Ranked {
  task: Task;
  /** Why it stands where it does, in a few words. */
  why: string;
  /** The same for a program; none for a task about nobody. */
  reason?: Reason;
  /** Off the lines, helping none: how it is taken (occasional, last; nothing while taken as the lines' work). */
  offLine?: OffLine;
  /** It belongs to no line but helps this one (or the tree, when the line is not known): how. */
  helps?: { by: NonNullable<Placed["helps"]>; research?: string };
  /** Its branch off the lines (B-P…), also when added to a line. */
  branch?: string;
  /** The line it belongs to, or the one it helps (core/offline.ts Placed.research): none off the lines. */
  research?: string;
  /** The person's own choice for it (strom task order). */
  own?: "next" | "last";
  /** Off the lines, taken now and then: this one's turn has come (it stands before the lines' work). */
  turn?: true;
  /** queue.sameBook: of the book the last session worked in (its ID), so before the rest. */
  sameBook?: string;
}

/**
 * The person's own choice of a task's turn as it holds now: "next" only until a session on it ends after it was chosen
 * (strom closes it then; a session ended by an older strom counts too).
 */
export function ownTurn(t: Task, ended: Pick<Session, "task" | "ended" | "updated" | "from">[]): "next" | "last" | undefined {
  const q = t.queueAt;
  if (!q) return undefined;
  if (q.do === "last") return "last";
  // the person's instruction keeps its place at the front until it is done (several sessions of a large one), unless
  // the person moved it (spec 173 V2)
  if (t.origin === INSTRUCTION_ORIGIN && t.instruction && q.at === t.instruction.at) return "next";
  // (the taking in of a result is no session on it)
  return ended.some((s) => s.task === t.id && !s.from && (s.ended ?? s.updated) > q.at) ? undefined : "next";
}

/**
 * A task's own turn as it was before the person changed it (POST /queue/<T…> was, strom task order --json): {} when it
 * had none, else its choice and when it was made — "next" only while it holds (ownTurn).
 */
export function turnWas(t: Task, ended: Pick<Session, "task" | "ended" | "updated" | "from">[]): { own?: "next" | "last"; at?: string } {
  const own = ownTurn(t, ended);
  return own && t.queueAt ? { own, at: t.queueAt.at } : {};
}

/** How far back a turn may be put back as it was (strom task order --restore, POST /queue/<T…> {do: restore}). */
export const RESTORE_DAYS = 30;

/**
 * A turn to put back exactly as it was (strom task order --restore <next|last>@<ISO>, the Strom app's "back"): next or
 * last, at a time no later than now and no more than RESTORE_DAYS before it — the time as an ISO instant (UTC, as strom
 * writes it); else why not.
 */
export function restoredTurn(own: unknown, at: unknown, nowMs = Date.now()): { do: "next" | "last"; at: string } | { bad: string } {
  const shape = `<next|last>@<ISO time, at most ${RESTORE_DAYS} days ago, not later than now>`;
  if (own !== "next" && own !== "last") return { bad: `the turn: ${shape}` };
  if (typeof at !== "string" || at.length > 40 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/u.test(at)) return { bad: `the time: ${shape}` };
  const ms = Date.parse(at);
  if (Number.isNaN(ms)) return { bad: `the time: ${shape}` };
  if (ms > nowMs) return { bad: `the time is later than now: ${shape}` };
  if (ms < nowMs - RESTORE_DAYS * 86_400_000) return { bad: `the time is more than ${RESTORE_DAYS} days ago: ${shape}` };
  return { do: own, at: new Date(ms).toISOString() };
}

/**
 * Whether a task the person's own images woke (saved into its folder of the shared inbox, sent for it from the Strom
 * app, strom media add --inbox; never a connector's or the agent's own download) goes ahead in the queue — written as
 * strom task order next is (Task.queueAt, the same time for all woken at once: among them the queue's own order), so it
 * holds once, until a session on it ends (core/session.ts onceDone): one that goes wrong sinks as any other. The
 * person's own order wins: not one with a turn of its own (next, last), one off the lines whose branch or tree the
 * person set to last or never, or one of a line paused or ended. Lazy: nothing is read until a task is asked about.
 */
export function goesAhead(tree: Tree): (t: Task) => boolean {
  let ready: { ended: Session[]; stopped: Set<string>; all: ReturnType<typeof scopes>; placeOf: (t: Task) => Placed; choices: ReturnType<typeof readOffline>; offLine: OffLine } | undefined;
  const get = () => {
    if (ready) return ready;
    const all = scopes(tree);
    ready = {
      ended: tree.list<Session>("session").filter((s) => s.state !== "open" && s.task),
      stopped: new Set(tree.list<Research>("research").filter((r) => r.state !== "active").map((r) => r.id)),
      all,
      placeOf: placer(tree, all),
      choices: readOffline(tree),
      offLine: new Settings(tree.env, {}).offLine(tree.config),
    };
    return ready;
  };
  return (t) => {
    const r = get();
    if (ownTurn(t, r.ended)) return false;
    const p = r.placeOf(t);
    if (r.stopped.has(effectiveDirection(tree, t, r.all) ?? p.research ?? "")) return false;
    if (p.off) {
      const mode = branchModeOf(r.choices, r.offLine, p.branch).mode;
      if (mode === "last" || mode === "never") return false;
    }
    return true;
  };
}

/**
 * An open task whose images wait for the person's decision about an archive: it needs images none of its record sets
 * has, and every record set of it with an address lies on a host with a question that waits (core/archivewait.ts) —
 * the question, else undefined. Out of the queue until the person decides.
 */
export function waitsForDecision(tree: Tree, qs: PendingQuestion[] = permissionQuestions(tree.env), withImages?: Set<string | undefined>): (t: Task) => PendingQuestion | undefined {
  if (!qs.length) return () => undefined;
  let sets = withImages;
  return (t) => {
    if (!NEEDS_IMAGES.has(t.level)) return undefined;
    sets ??= setsWithImages(tree);
    return lacksImages(tree, t, sets) ? heldOn(tree, t, qs) : undefined;
  };
}

/** Levels whose work asks an archive for its images or its indexes (the user's material, a request, a story: none). */
export const ASKS_ARCHIVE = new Set(["locate", "link", "verify", "enrich"]);

/**
 * An open task whose archive strom leaves alone now (core/leftalone.ts): its level asks an archive, every record set of
 * it with an address lies on a host left alone, and — reading records (link, verify) — none of them has images here
 * yet: the host and until when (the task back in the queue then), else undefined. Nothing written: computed afresh.
 */
export function waitsForArchive(tree: Tree, asleep: Asleep[] = asleepHosts(tree), withImages?: Set<string | undefined>): (t: Task) => Asleep | undefined {
  if (!asleep.length) return () => undefined;
  let sets = withImages;
  return (t) => {
    if (!ASKS_ARCHIVE.has(t.level)) return undefined;
    if (NEEDS_IMAGES.has(t.level)) {
      sets ??= setsWithImages(tree);
      if (!lacksImages(tree, t, sets)) return undefined; // its images here: it reads them
    }
    return asleepOn(tree, t, asleep);
  };
}

/**
 * An open task out of the queue while no browser of the agent's is connected (core/putaside.ts): it found none, or the
 * images it lacks go only through the browser — until when (ms), else undefined. One task looks when the time comes, never each of them in a session of its own.
 */
export function waitsForNoBrowser(tree: Tree, withImages?: Set<string | undefined>, tasks: Task[] = tree.list<Task>("task")): (t: Task) => { until: number; tries: number; since: string } | undefined {
  const off = browserOff(tasks);
  if (!off) return () => undefined;
  let sets = withImages;
  const needs = needsBrowser(tree, (t) => NEEDS_IMAGES.has(t.level) && lacksImages(tree, t, (sets ??= setsWithImages(tree))));
  return (t) => (needs(t) ? off : undefined);
}

/**
 * An open task out of the queue while its archive did not answer and its next look is still to come (core/putaside.ts
 * silentNow): it met the silence itself, or it needs that archive and nothing else (as waitsForArchive) — which, until
 * when, else undefined. One task looks for all of them when the time comes.
 */
export function waitsForSilent(tree: Tree, withImages?: Set<string | undefined>, tasks: Task[] = tree.list<Task>("task")): (t: Task) => Silent | undefined {
  const silent = silentNow(tasks);
  if (!silent.length) return () => undefined;
  const needs = waitsForArchive(tree, silent, withImages);
  return (t) => {
    const own = t.putOff?.why === "archive" ? t.putOff.host : undefined;
    const on = own ? silent.find((x) => onHost(own, x.host)) : undefined;
    if (on) return on;
    const a = needs(t);
    return a && silent.find((x) => x.host === a.host);
  };
}

/** What holds an open task out of the queue that one look for all would bring back (no browser, a silent archive), else undefined. */
export function heldCauses(tree: Tree): (t: Task) => Cause | undefined {
  const withImages = setsWithImages(tree);
  const silent = waitsForSilent(tree, withImages);
  const noBrowser = waitsForNoBrowser(tree, withImages);
  return (t) => {
    if (t.state !== "open") return undefined;
    const s = silent(t);
    return s ? { why: "archive", host: s.host } : noBrowser(t) ? { why: "browser" } : undefined;
  };
}

/** A task out of the queue only because what it needs does not go just now, and comes back by itself (rankTasks `aside`). */
export interface Aside {
  /**
   * browser: none of the agent's connected; asked: the same, its archive's question kept and not shown yet
   * (core/archivewait.ts quietUntil); archive: it did not answer; asleep: the limiter leaves it alone (core/leftalone.ts).
   */
  why: "browser" | "asked" | "archive" | "asleep";
  /** When it is tried again (ms). */
  until: number;
  tries: number;
  since?: string;
  host?: string;
  /** asked: the archive's name. */
  title?: string;
}

/** A task that needs images none of its record sets has yet. */
export function lacksImages(tree: Tree, t: Task, withImages: Set<string | undefined> = setsWithImages(tree)): boolean {
  if (!NEEDS_IMAGES.has(t.level)) return false;
  // a verification against the originals: none of the originals its facts cite is here (core/verifyfacts.ts)
  if (readsOriginals(t)) return verifyLacksImages(tree, t, withImages);
  return !taskRecordsets(tree, t).sets.some((b) => withImages.has(b.id));
}

export function effectiveState(t: Task, today: string): Task["state"] {
  if (t.state === "parked" && timeUp(t, today)) return "open";
  return t.state;
}

/**
 * Every ancestor of the focus with its generation and its line: the focus, each
 * parent and each grandparent are lines of their own; everyone further back
 * belongs to the line of the grandparent they descend through.
 */
export function ancestorLines(tree: Tree, focus: string, max = 50): Map<string, { gen: number; line: string }> {
  const out = new Map([[focus, { gen: 1, line: focus }]]);
  let current = [focus];
  for (let g = 2; g <= max && current.length; g++) {
    const next: string[] = [];
    for (const id of current)
      for (const p of parentsOf(tree, id))
        if (!out.has(p.id)) {
          out.set(p.id, { gen: g, line: g <= 3 ? p.id : out.get(id)!.line });
          next.push(p.id);
        }
    current = next;
  }
  return out;
}

/**
 * The open tasks in the order to work on them, each with the reason. `awake`: as if every archive left alone took
 * requests again (strom run asks what would come then). `history`: the tasks of history too (strom run, or asked for by
 * name: strom task next --history) — never otherwise.
 */
/**
 * The chain of a house's tasks kept in the ranked rows (spec 145 T1): a task with tasks alive ahead of it waits while
 * one of them is at work or none of them is in the rows (held, waiting), else it comes right after the last of them —
 * whatever was moved to the top. The sources of a region (spec 209) come right before the first task that waits for
 * them; a region's task that is not in the rows holds nothing. In place.
 */
function houseOrder<R extends { task: Task }>(rows: R[], ahead: (t: Task) => Task[], day: string): void {
  const ids = new Set(rows.map((r) => r.task.id));
  const region = (t: Task) => regionOfTask(t) !== undefined;
  const before = new Map(rows.map((r) => [r.task.id, ahead(r.task).filter((x) => !region(x) || x.state === "doing" || ids.has(x.id))]));
  for (let gone = true; gone; ) {
    gone = false;
    for (let i = rows.length - 1; i >= 0; i--) {
      const { id } = rows[i]!.task;
      const of = before.get(id)!;
      if (!of.length || !(of.some((x) => effectiveState(x, day) === "doing" || (region(x) && !ids.has(x.id))) || !of.some((x) => ids.has(x.id)))) continue;
      rows.splice(i, 1);
      ids.delete(id);
      gone = true;
    }
  }
  for (const r of rows.filter((x) => region(x.task)).reverse()) {
    const first = rows.findIndex((x) => before.get(x.task.id)!.some((y) => y.id === r.task.id));
    const at = rows.indexOf(r);
    if (first < 0 || first > at) continue;
    rows.splice(at, 1);
    rows.splice(first, 0, r);
  }
  // after its last task ahead (a chain is three long at most: skeleton, house, look)
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const r of [...rows]) {
      const of = before.get(r.task.id)!;
      if (!of.length) continue;
      const at = rows.indexOf(r);
      const last = Math.max(...of.map((x) => rows.findIndex((y) => y.task.id === x.id)));
      if (last > at) {
        rows.splice(at, 1);
        rows.splice(last, 0, r);
        moved = true;
      }
    }
    if (!moved) break;
  }
}

export function rankTasks(tree: Tree, tasks: Task[], strategy: Strategy = "balanced", opts: { storyTurn?: boolean; awake?: boolean; history?: boolean | "only"; turn?: HistoryTurn; offLine?: OffLine; sameBook?: boolean; aside?: Map<string, Aside> } = {}): Ranked[] {
  const today = now().slice(0, 10);
  const researches = tree.list<Research>("research");
  // a direction the user paused or ended: its tasks wait (one at work goes on) — those of an ended line within an
  // active one count toward the narrowest active line their people are in (core/directions.ts effectiveDirection)
  const stopped = new Set(researches.filter((r) => r.state !== "active").map((r) => r.id));
  const all = scopes(tree);
  // where each task stands among the lines: its own, the one it helps, or off them (core/offline.ts)
  const placeOf = placer(tree, all);
  const placed = new Map<string, Placed>();
  const placing = (t: Task) => placed.get(t.id) ?? (placed.set(t.id, placeOf(t)), placed.get(t.id)!);
  // work about people nothing links to the tree waits for the user or for the hypothesis that joins them (core/kin.ts)
  const off = offTree(tree);
  const withImages = setsWithImages(tree);
  // work whose images wait for the person's decision about an archive: a session on it would only ask again
  const decision = waitsForDecision(tree, permissionQuestions(tree.env), withImages);
  // work whose archive is left alone for a while (silent, slow down): a session on it would only be told so
  const asleep = opts.awake ? () => undefined : waitsForArchive(tree, asleepHosts(tree), withImages);
  // work only the agent's browser does, none connected now: one task looks again when the time comes (core/putaside.ts)
  const noBrowser = waitsForNoBrowser(tree, withImages);
  // work of an archive that did not answer: one task looks for all of it the same way
  const silent = waitsForSilent(tree, withImages);
  // out of the queue only for one of these: told apart for those who ask (opts.aside) — so they come after all the rest
  const quiet = new Map<string, number | undefined>();
  const quietOf = (q: PendingQuestion) => {
    const key = `${q.host} ${q.at}`;
    if (!quiet.has(key)) quiet.set(key, quietUntil(tree.env, q));
    return quiet.get(key);
  };
  const notNow = (t: Task): boolean => {
    const s = silent(t);
    const b = s ? undefined : noBrowser(t);
    const q = s || b ? undefined : decision(t);
    const z = s || b || q ? undefined : asleep(t);
    const until = s?.until ?? b?.until ?? (q ? quietOf(q) : undefined) ?? z?.until;
    if (until === undefined) return !!q;
    // its own tries beside the cause's (core/putoff.ts)
    const said = (x: { tries: number; since: string }) => triesSaid(x, t.tried);
    opts.aside?.set(t.id, s ? { why: "archive", until, host: s.host, ...said(s) } : b ? { why: "browser", until, ...said(b) } : q ? { why: "asked", until, tries: 0, since: q.at, host: q.host, title: q.title ?? q.host } : { why: "asleep", until, tries: 0, host: z!.host });
    return true;
  };
  // work off the lines: as the person chose for the task, its branch, the tree (one at work goes on)
  const settings = new Settings(tree.env, {});
  const offLine = opts.offLine ?? settings.offLine(tree.config);
  const share = settings.offLineShare(tree.config);
  const choices = readOffline(tree);
  const ended = tree
    .list<Session>("session")
    .filter((s) => s.state !== "open" && s.task)
    .sort((a, b) => (b.ended ?? b.updated).localeCompare(a.ended ?? a.updated));
  const own = (t: Task) => (t.state === "doing" ? undefined : ownTurn(t, ended));
  /** How a task off the lines is taken (undefined: it is not off them). */
  const modeOf = (t: Task) => {
    const p = placing(t);
    return p.off ? branchModeOf(choices, offLine, p.branch).mode : undefined;
  };
  // a task that helps a line waits with it while it is paused or ended; the person's own turn takes one off the lines
  // census records off (spec 106): their tasks held, back by themselves once on (core/census.ts)
  const censusHide = censusHidden(settings.census(tree.config), today);
  // the history of the houses off (spec 030 part 2): the houses' tasks raised by themselves held the same way (core/houses.ts)
  const houseHide = houseHidden(tree, settings.houses(tree.config), today);
  // the chain of a house's tasks in its order: skeleton, house, look (spec 145 T1), whatever was moved to the top
  const houseAhead = houseChain(tree, today);
  let regionsDone: Set<string> | undefined;
  const waits = (t: Task) =>
    t.state !== "doing" &&
    (awaitsReview(t) || censusHide(t) || houseHide(t) || (stopped.size > 0 && stopped.has(effectiveDirection(tree, t, all) ?? placing(t).research ?? "")) || off(t) || (modeOf(t) === "never" && !own(t)) || notNow(t));
  // the tasks of history: only where asked for, and not while the experiment is off, in an archive, or held by another tree
  let held: ((t: Task) => string | undefined) | undefined;
  const history = (t: Task) => {
    if (!opts.history) return false;
    held ??= historyHeld(tree, settings.shared()?.value, settings);
    return !held(t);
  };
  // "only": the tasks of history alone, in their order whatever the pace (strom run --history, the person's word)
  // a new wording proposed for a transcript the person read is their decision alone, never work of the queue (core/proposal.ts)
  // the small research of a task handed over (core/smalltree.ts): that task and what came of it here, whoever they are
  // about — the settings of this computer (houses, census, work off the lines) hold back none of them
  const small = isSmall(tree);
  const waitsSmall = (t: Task) => !inHandedWork(tree, t) || (t.state !== "doing" && (awaitsReview(t) || (stopped.size > 0 && stopped.has(effectiveDirection(tree, t, all) ?? "")) || notNow(t)));
  const open = tasks.filter((t) => !t.proposal && ["open", "doing"].includes(effectiveState(t, today)) && (small ? opts.history !== "only" && !waitsSmall(t) : forHistory(t) ? history(t) : opts.history !== "only" && !waits(t)));
  const lines = new Map<string, Map<string, { gen: number; line: string }>>();
  const linesOf = (researchId: string | undefined) => {
    const r = researches.find((x) => x.id === researchId) ?? (researches.length === 1 ? researches[0] : undefined);
    if (!r || r.direction !== "ancestors") return undefined;
    if (!lines.has(r.id)) lines.set(r.id, ancestorLines(tree, r.focus));
    return lines.get(r.id);
  };
  /** The nearest ancestor a task is about: its generation and line. */
  const place = (t: Task) => {
    // a task of no research of its own: the direction its people are in (directions.ts), as the menu and the app say
    const map = linesOf(effectiveDirection(tree, t, all));
    // a family's task: its partners' (a couple's story)
    const found = [...t.subject, ...aboutPeople(tree, t.subject)].map((s) => map?.get(s)).filter((x): x is { gen: number; line: string } => !!x);
    return found.sort((a, b) => a.gen - b.gen)[0];
  };
  // the order of work of the lines (core/order.ts): a weight for balanced and depth (the first active line +2, the
  // last 0), strictly one line after another for priority; a task goes with the line it belongs to or helps
  const working = workOrder(researches.filter((r) => r.state === "active" && !r.retracted));
  const linePlace = new Map(working.map((r, i) => [r.id, i]));
  const lineBonus = (i: number | undefined) => (i === undefined || working.length < 2 ? 0 : (2 * (working.length - 1 - i)) / (working.length - 1));
  const tasksById = new Map(tree.list<Task>("task").map((t) => [t.id, t]));
  const recentLines = ended.slice(0, RECENT).map((s) => {
    const t = tasksById.get(s.task!);
    return t ? (place(t)?.line ?? `task:${t.id}`) : undefined;
  });
  // A story's turn: STORY_EVERY sessions since the last one on a story (or ever), and one waits.
  const sinceStory = ended.findIndex((s) => {
    const t = tasksById.get(s.task!);
    return !!t && forStory(t);
  });
  const storyDue = !!opts.storyTurn && strategy !== "priority" && (sinceStory === -1 ? ended.length : sinceStory) >= STORY_EVERY;
  // the places to map: before the research whenever one is open (a small step the regions need); a region's turn
  // (experiments.historyPace): its first task before the research, once in a while
  let turn = opts.turn;
  const histOrder = () => historyOrder((turn ??= historyTurn(tree, settings.shared()?.value, settings)));
  const histTasks = opts.history ? open.filter(forHistory) : [];
  const order = histTasks.length ? histOrder() : () => 0;
  const firstOfHistory = [...histTasks].sort((a, b) => order(a) - order(b) || a.created.localeCompare(b.created))[0];
  // the places to map and a place whose history the person asked for: the next session's, whatever the pace
  const turnTask =
    firstOfHistory && (firstOfHistory.origin === HISTORY_PLACES_ORIGIN || turn?.placeAsked?.task === firstOfHistory.id || turn?.now || opts.history === "only") ? firstOfHistory.id : undefined;
  let asked: boolean | undefined;
  const tries = new Map<string, number>();
  for (const s of ended) tries.set(s.task!, (tries.get(s.task!) ?? 0) + 1);
  // occasional: the sessions since the last one off the lines; at OFF_LINE_SHARE − 1 one of them comes forward — the
  // nearest to a line, then the cheapest (its level, fewer tries)
  const lastOff = ended.findIndex((s) => {
    const t = tasksById.get(s.task!);
    return !!t && !forHistory(t) && !!placing(t).off;
  });
  const sinceOff = lastOff === -1 ? ended.length : lastOff;
  const forward =
    sinceOff >= share - 1
      ? open
          .filter((t) => t.state !== "doing" && !forHistory(t) && modeOf(t) === "occasional" && !own(t))
          .sort(
            (a, b) =>
              (placing(a).dist ?? 99) - (placing(b).dist ?? 99) ||
              (LEVEL_ORDER[a.level] ?? 9) - (LEVEL_ORDER[b.level] ?? 9) ||
              (tries.get(a.id) ?? 0) - (tries.get(b.id) ?? 0) ||
              a.created.localeCompare(b.created),
          )[0]?.id
      : undefined;

  // the verification against the originals (the sweep's, a bulk one: core/verify.ts): after the lines' work, but after
  // VERIFY_EVERY sessions since the last one on it one comes forward — the nearest ancestor, then the oldest
  const inTurn = (t: Task) => verifiesInTurn(t) && t.state !== "doing" && !own(t);
  const lastVerify = ended.findIndex((s) => {
    const t = tasksById.get(s.task!);
    return !!t && verifiesInTurn(t);
  });
  const sinceVerify = lastVerify === -1 ? ended.length : lastVerify;
  const sameBook = sameBookTurn(tree, ended, tasksById, withImages, opts.sameBook ?? settings.sameBook(tree.config));
  const verifyAhead =
    sinceVerify >= VERIFY_EVERY
      ? open
          .filter(inTurn)
          .map((t) => ({ t, gen: place(t)?.gen ?? OFF_LINE_GENERATION }))
          .sort((a, b) => a.gen - b.gen || a.t.created.localeCompare(b.t.created) || idOrder(a.t.id, b.t.id))[0]?.t.id
      : undefined;

  // the tries of a bulk verification (verify bulk --try): one block among the person's "next" choices, at the time of
  // the latest try — within it the tries in the order they were made, the older one's tasks first (each "next" else
  // the latest chosen first)
  const bulkTry = (t: Task) => !forHistory(t) && isBulkTry(t) && own(t) === "next";
  const triesAt = open.filter(bulkTry).reduce((m, t) => (t.queueAt!.at > m ? t.queueAt!.at : m), "");
  // the person's instructions (spec 173 V2): one block at the front too, at the time of the latest — within it the one
  // given first first, so a later instruction goes after an earlier one and both before the rest
  const instructed = (t: Task) => !forHistory(t) && t.origin === INSTRUCTION_ORIGIN && !!t.instruction && t.queueAt?.at === t.instruction.at && own(t) === "next";
  const instructedAt = open.filter(instructed).reduce((m, t) => (t.queueAt!.at > m ? t.queueAt!.at : m), "");
  const rows = open.map((t) => {
    const hist = forHistory(t);
    const p = hist ? {} : placing(t);
    const lineAt = p.research !== undefined ? linePlace.get(p.research) : undefined;
    const at = place(t);
    const gen = at?.gen ?? OFF_LINE_GENERATION;
    const line = at?.line ?? `task:${t.id}`;
    const recent = recentLines.filter((l) => l === line).length;
    // returned to the agent by the person (What waits, spec 089): only the sessions since count against it
    const tried = t.retried ? ended.filter((s) => s.task === t.id && (s.ended ?? s.updated) > t.retried!.at).length : (tries.get(t.id) ?? 0);
    // … and while that turn holds, its images are the agent's browser's to fetch, not the person's to download
    const returned = !!t.retried && !hist && own(t) === "next";
    const intake = t.level === "intake" ? 3 : 0;
    const score =
      strategy === "depth"
        ? 2 * t.priority + intake + 2 * recent - 0.5 * (gen - 1) - 1.5 * tried + lineBonus(lineAt)
        : strategy === "priority"
          ? 0
          : 2 * t.priority + intake - (gen - 1) - 2 * recent - 1.5 * tried + lineBonus(lineAt);
    const blocked = !returned && lacksImages(tree, t, withImages);
    // queue.sameBook: the next task of the book the last session worked in, its images on disk (one that can be done now)
    const inBook = !!sameBook && !blocked && !forHistory(t) && booksOfTask(tree, t).some((b) => b.id === sameBook.book);
    const storyTurn = storyDue && forStory(t);
    // what the variants of hypotheses would connect: short work the Strom app waits for — before all else (core/hypolinks.ts)
    const first = linksFirst(t, tried);
    // the places the person asked to be identified (the app, a link, the terminal): on top of the research's queue
    const placesAsked = !first && placesFirst(t, () => (asked ??= personQueued(tree)));
    // the person's own turn holds for a task of history too (POST /queue/<T…> next, strom history plan --first, strom
    // history first): next before the rest of the queue, as any task (spec 171 V2, 1206 finding N1)
    const mine = own(t);
    const mode = hist ? undefined : modeOf(t);
    const ahead = t.id === forward;
    // off the lines: forward at its turn (occasional), after the lines' work (occasional, last), in its place (normal)
    const verifying = !hist && inTurn(t);
    const verifyNow = verifying && t.id === verifyAhead;
    const offRank = verifying ? (verifyNow ? -1 : 1) : t.state === "doing" || !mode || mode === "normal" ? 0 : ahead ? -1 : 1;
    const branch = p.branch ? ` (branch ${p.branch})` : "";
    const why = [
      t.state === "doing" ? "in progress" : undefined,
      mine === "next" ? (t.origin === INSTRUCTION_ORIGIN && t.instruction && t.queueAt?.at === t.instruction.at ? "the person's instruction: first, until done" : "the person's choice: next, once") : mine === "last" ? "the person's choice: at the end" : undefined,
      mode === "occasional"
        ? ahead
          ? `off the lines${branch}: its turn, ${sinceOff} sessions since the last one off them (queue.offLineShare ${share}; nearest to a line first)`
          : `off the lines${branch}, helping none: after the lines' work, one in ${share} sessions (queue.offLine occasional; how it helps a line: strom task edit --helps)`
        : mode === "last"
          ? `off the lines${branch}, helping none: after the lines' work (offLine last; how it helps a line: strom task edit --helps)`
          : mode === "never"
            ? `off the lines${branch}: not researched, but the person's choice takes it`
            : mode === "normal"
              ? `off the lines${branch}: as the lines' work (offLine normal)`
              : undefined,
      p.helps
        ? `helps ${p.research ?? "the tree"}: ${
            p.helps === "question"
              ? "a hypothesis or conflict of the line"
              : p.helps === "joins"
                ? "it would join people to the tree"
                : p.helps === "partner"
                  ? "the partner of a person of the line"
                  : p.helps === "branch"
                    ? `its branch ${p.branch} was added to the line`
                    : "the agent's reason (--helps)"
          }`
        : undefined,
      hist ? historyWhy(turn!, t, t.id === turnTask, t.id === firstOfHistory?.id) : undefined,
      houseAutoTask(t) ? `the history of the houses: after the research of the family${regionOfTask(t) !== undefined ? ", a region's sources before its municipalities and houses" : ""}` : undefined,
      verifying
        ? verifyNow
          ? `verification against the originals: its turn, ${sinceVerify} sessions since the last one on it (one in ${VERIFY_EVERY}; the nearest ancestor first)`
          : `verification against the originals: after the lines' work, one in ${VERIFY_EVERY} sessions comes forward`
        : undefined,
      first ? `the hypotheses' links first: short, the Strom app waits for them (until tried ${HYPOTHESIS_LINKS_TRIES}×)` : undefined,
      placesAsked ? "places the person asked to be identified: on top of the queue" : undefined,
      storyTurn ? STORY_WHY : undefined,
      blocked ? "needs images the user has to download" : undefined,
      returned ? "the person returned it to the agent (What waits): its images through the agent's browser" : undefined,
      inBook ? `the same book as the last session (${sameBook!.book}, its images on disk: queue.sameBook; ${sameBook!.inRow} in a row so far, at most ${SAME_BOOK_MAX})` : undefined,
      `p${t.priority}`,
      t.level === "intake" ? "the user's material" : at ? `generation ${gen}` : "not about an ancestor",
      lineAt !== undefined && working.length > 1 ? `line ${lineAt + 1} of ${working.length}` : undefined,
      recent ? `its line had ${recent} of the last ${RECENT} sessions` : undefined,
      tried ? `tried ${tried}×` : undefined,
    ].filter((x): x is string => !!x);
    const reason: Reason | undefined = mine ? { kind: "own", do: mine } : reasonOf(p, offLine, mode, hist ? new Set() : stopped);
    const extra = {
      ...(reason ? { reason } : {}),
      ...(mode && mode !== "normal" ? { offLine: mode } : {}),
      ...(p.helps ? { helps: { by: p.helps, ...(p.research ? { research: p.research } : {}) } } : {}),
      ...(p.branch ? { branch: p.branch } : {}),
      ...(p.research ? { research: p.research } : {}),
      ...(mine ? { own: mine } : {}),
      ...(ahead || verifyNow ? { turn: true as const } : {}),
      ...(inBook ? { sameBook: sameBook!.book } : {}),
    };
    return { task: t, why, storyTurn, extra, own: mine === "next" ? -1 : mine === "last" ? 1 : 0, nextAt: mine === "next" ? (bulkTry(t) ? triesAt : instructed(t) ? instructedAt : t.queueAt!.at) : "", tryAt: mine === "next" && (bulkTry(t) || instructed(t)) ? t.queueAt!.at : "", offLine: offRank, doing: t.state === "doing" ? 0 : 1, hist: !hist ? 0 : t.id === turnTask ? -1 : 1, house: !hist && houseAutoTask(t) ? (regionOfTask(t) !== undefined && !(regionsDone ??= regionsTried(tree)).has(t.id) ? 1 : 2) : 0, horder: hist ? order(t) : 0, first: first || placesAsked ? 0 : 1, blocked: blocked ? 1 : 0, inBook: inBook ? 0 : 1, story: storyTurn ? 0 : forStory(t) ? 2 : 1, score, gen, lineRank: lineAt ?? working.length };
  });
  const cmp = (a: (typeof rows)[number], b: (typeof rows)[number]) =>
        a.doing - b.doing ||
        // the person's own turn: next before everything but the work at hand (the last chosen first: the latest "do it
        // next" goes next), last after everything
        a.own - b.own ||
        b.nextAt.localeCompare(a.nextAt) ||
        // two tries of a bulk verification: the older one's tasks first
        a.tryAt.localeCompare(b.tryAt) ||
        // the tasks of history after everything — but at history's turn its first one before all — the needed one first
        a.hist - b.hist ||
        a.horder - b.horder ||
        // the houses' tasks raised by themselves after the research of the family (spec 030 part 2), a municipality's
        // skeleton before its houses (made first)
        a.house - b.house ||
        // work off the lines: one at its turn forward, the rest after all the lines' work, whatever the strategy
        a.offLine - b.offLine ||
        // the links of hypothesis variants before the research and a story's turn
        a.first - b.first ||
        // a story's turn first (working alone); otherwise the stories after all the research
        a.story - b.story ||
        // work that can be done now comes before work that waits for the user's download
        a.blocked - b.blocked ||
        // priority: strictly the lines' order of work, the tasks of no line after them
        (strategy === "priority" ? a.lineRank - b.lineRank : 0) ||
        // queue.sameBook: the tasks of the book the last session read, its images on disk, before the rest (of its line)
        a.inBook - b.inBook ||
        (strategy === "priority" ? b.task.priority - a.task.priority || a.gen - b.gen : b.score - a.score) ||
        (LEVEL_ORDER[a.task.level] ?? 9) - (LEVEL_ORDER[b.task.level] ?? 9) ||
        a.task.created.localeCompare(b.task.created);
  rows.sort(cmp);
  // a story's turn is one session's: the first story in the order takes it, the others keep their place after the
  // research (strom run takes one story, then a session has had a story — what the queue shows says the same)
  const turnStory = rows.find((r) => r.storyTurn);
  if (turnStory && rows.some((r) => r.storyTurn && r !== turnStory)) {
    for (const r of rows)
      if (r.storyTurn && r !== turnStory) {
        r.storyTurn = false;
        r.story = 2;
      }
    rows.sort(cmp);
  }
  houseOrder(rows, houseAhead, today);
  return rows.map(({ task, why, storyTurn, extra }) => ({ task, why: why.map((w) => (w === STORY_WHY ? (storyTurn ? `a story's turn: none in the last ${STORY_EVERY} sessions` : undefined) : w)).filter(Boolean).join(" · "), ...extra }));
}

/**
 * queue.sameBook: the book the last session worked in (named by its task, its images on disk) and how many sessions in
 * a row worked in it — undefined when off, when no such book, or after SAME_BOOK_MAX sessions in a row on it.
 */
function sameBookTurn(tree: Tree, ended: Session[], tasksById: Map<string, Task>, withImages: Set<string>, on: boolean): { book: string; inRow: number } | undefined {
  if (!on || !ended.length) return undefined;
  const booksOf = (s: Session) => {
    const t = tasksById.get(s.task!);
    return t ? booksOfTask(tree, t).map((b) => b.id) : [];
  };
  const book = booksOf(ended[0]!).find((id) => withImages.has(id));
  if (!book) return undefined;
  let inRow = 0;
  while (inRow < ended.length && booksOf(ended[inRow]!).includes(book)) inRow++;
  return inRow < SAME_BOOK_MAX ? { book, inRow } : undefined;
}

/** The place of a story's turn among the reasons of a task (filled in once the one story of the turn is known). */
const STORY_WHY = "\u0000story";

/**
 * What strom run takes when it works alone: now and then a story's turn (one story first), the tasks of history by
 * their pace. Every place that shows the person or the Strom app what comes next goes by it (the menu before strom
 * run, the bridge's queue and the places it tells of tasks) — a conversation is the user's to lead, its order (strom
 * task next, task list, session start) has no story's turn and no history unless asked for.
 */
export const RUN_TURNS = { storyTurn: true, history: true } as const;

/** The queue in the order strom run takes it (RUN_TURNS): the tasks it would take, each with the reason. */
export function runOrder(tree: Tree, tasks: Task[] = tree.list<Task>("task"), strategy: Strategy = new Settings(tree.env, {}).strategy(tree.config), aside?: Map<string, Aside>): Ranked[] {
  return rankTasks(tree, tasks, strategy, { ...RUN_TURNS, ...(aside ? { aside } : {}) });
}

/** Why a task of history stands where it does: history's turn now, when it comes, the place that put it first. */
function historyWhy(turn: HistoryTurn, t: Task, now: boolean, first: boolean): string {
  if (t.origin === HISTORY_PLACES_ORIGIN) return "the places of the facts to map: before the research whatever the pace — a small step the regions need";
  if (turn.placeAsked?.task === t.id) return `the history of ${turn.placeAsked.place} and its surroundings, asked for by the person: before the research whatever the pace`;
  const pace = `pace ${turn.pace}`;
  const prefer = first && turn.prefer ? ` · first of history: a recent session worked at ${turn.prefer.place}` : "";
  if (now) return `history's turn: ${turn.since} sessions since its last (${pace})${prefer}`;
  if (turn.pace === "idle" || turn.in === undefined) return `the history of the places: after all the research (${pace})${prefer}`;
  return `the history of the places: after the research, its turn in ~${turn.in} sessions (${pace})${prefer}`;
}
