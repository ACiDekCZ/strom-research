// The bridge's part of handing tasks over in the Strom app (spec 201 U1). Reading, looking through the texts, calling a
// file off and putting one aside are plain requests of the bridge. What hands a task over, takes it back or shows a file
// is the person's: only a request the app paired on this computer sealed (POST <token>/device/x, core/live-here.ts) gets
// here (`act`); the same asked plainly is refused, whoever says it — the address and an Origin are what any program on
// this computer may say. A device of the home network asks its gateway, which says it here by a ticket of its own
// (core/live-here.ts ofDevice, spec 201 V4). The agent's look at a result (spec 201 U18) is started and stopped plainly: it only proposes, and
// nothing it proposes is written but by a sealed `accept`.
//
// Nothing here writes into the research. A strom of its own does (commands/handoverapp.ts), with a ticket for this one
// request (core/handkept.ts); the one that makes a file goes on when the bridge ends.

import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { ui } from "../cli/ui.ts";
import { revealFile } from "./chromium.ts";
import type { DecideAnswer } from "./decide.ts";
import { EXIT, isDiskFull, StromError } from "./errors.ts";
import { FROM_NAME_MAX } from "./handfile.ts";
import { cameAs, FILE_SHA, putAside, putFile } from "./handin.ts";
import { mimeOfForeign } from "./media.ts";
import { cancelJob, JOB_ID, jobRuns, jobSaid, cutAccept, listJobs, newJobId, readJob, settleJobs, type SettleOptions } from "./handjobs.ts";
import { answeredBefore, askedWhat, forgetOld, handoverDir, issueTicket, keepAnswer, keptFile, markRead, TICKET_ENV, type Keyed } from "./handkept.ts";
import { HAND_TASKS_MAX, taskOfHandover } from "./handover.ts";
import type { Env } from "./paths.ts";
import { committed, errorText, forApp, refusal } from "./receive.ts";
import { errorSaid } from "./errorsaid.ts";
import { keptNames, reviewAtWork, reviewBefore, reviewOf, reviewSaid, reviewState, stopReview, type Judged } from "./resultreview.ts";
import { stromLauncher } from "./self.ts";
import { viaEnv } from "./devicevia.ts";
import type { AppClient } from "./model.ts";
import { settleFound } from "./taskfound.ts";
import { LEFT_MAX } from "./taskresult.ts";
import { Tree, type KnownTree } from "./tree.ts";
import { spawnRun, type StromResult } from "./warmwriter.ts";
import { openInto } from "./inside.ts";

type Json = Record<string, unknown>;

/** What the bridge lends. */
export interface HandoverBridge {
  root: string;
  env: Env;
  note: (text: string) => void;
  track: (child: ChildProcess) => void;
  head: () => string;
  /** The folder of the shared images. */
  shared: () => string;
  /** The researches of this computer. */
  known: () => KnownTree[];
  /** The research is being written now, by whoever: why it is not read. */
  busy: () => Json | undefined;
  /** Nobody researches here (an archive, the sample; a research waiting for its agent is none): why nothing is handed over. */
  closed: () => string | undefined;
}

export const HAND_BODY_MAX = 64 * 1024;
const SMALL_BODY_MAX = 4096;
/** What only the person does, in the paired app; those a later strom does are refused the same. */
const PERSONS = new Set(["hand", "open", "return", "accept", "undo", "again", "take-back", "hand-again", "snooze", "reveal"]);
const ACTS = new Set(["hand", "open", "return", "accept", "undo", "again", "take-back", "hand-again", "snooze", "reveal"]);
/** Those a strom of its own makes for a while: a job the app follows. */
const MAKES = new Set(["hand", "again", "return", "open", "accept"]);
/** A result says in words what is left, one taken in what the person decided of each thing; what opens a file names it alone. */
const LONG_BODY = new Set(["hand", "again", "return", "accept"]);
/** What a job was, for the bridge's log. */
const MADE: Record<string, [done: string, not: string]> = {
  hand: ["handed over", "a task was not handed over"], again: ["handed over", "a task was not handed over"],
  return: ["returned", "a result was not returned"], open: ["opened", "a task somebody sent was not opened"], accept: ["its result taken in", "a result was not taken in"],
};
/** How long the strom that makes a file has to say it does (it reads the whole research first). */
const BEGIN_MS = 60_000;
/** A result is taken in at once, most of the time: the app waits so long for it, then follows the job. */
const QUICK_MS = 2000;
/** How long a look at a result has to begin before it is said to be on its way (the app waits 15 s for an answer). */
const QUEUED_MS = 10_000;
/** How long what a look at work is of is not read again: the app asks how it stands every two seconds. */
const JUDGED_MS = 30_000;

const ASK = /^[\w-]{8,64}$/;
const TASK = /^T\d{4,9}$/;
const LINE = /^G\d{4,9}$/;
const FILE_ID = /^[MI]\d{4,9}$/;
const KEY = /^[0-9a-f]{16}$/;
const HANDOVER = /^[A-Za-z0-9][\w-]{0,63}$/;
const STATE = /^[0-9a-f]{64}$/;
/** The hash of a plan (core/taskplan.ts). */
const PLAN = /^[0-9a-f]{8}$/;
const NAME_MAX = 200;
const LIST_MAX = 2000;
/** An item of a plan, by the key that stays (commands/acceptapp.ts). */
const ITEM = /^[0-9a-f]{12}$/;
const ITEMS_MAX = 5000;
/** Items of a plan, each once. */
const itemsOf = (v: unknown): string[] | undefined => (Array.isArray(v) && v.length <= ITEMS_MAX && v.every((x) => typeof x === "string" && ITEM.test(x)) ? [...new Set(v as string[])] : undefined);
const SAME = new Set(["same", "other", "later"]);

const isObj = (v: unknown): v is Json => !!v && typeof v === "object" && !Array.isArray(v);
const listOf = (v: unknown, one: RegExp): string[] | undefined =>
  v === undefined ? [] : Array.isArray(v) && v.length <= LIST_MAX && v.every((x) => typeof x === "string" && one.test(x)) ? [...new Set(v as string[])] : undefined;
/** One task or more, each once. */
const tasksOf = (v: unknown): string[] | undefined => ((ids) => (ids?.length && ids.length <= HAND_TASKS_MAX ? ids : undefined))(listOf(v, TASK));
const count = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const bad = (what: string, field: string): DecideAnswer => [400, refusal(`the request: ${what}`, "handover.body", { field })];

/** The status of a refusal, by its code. */
function statusOf(code: string): number {
  if (code === "handover.person" || code === "handover.locked") return 403;
  if (code === "task.none" || code === "handover.none" || code === "handover.file-gone" || code === "handover.no-scan") return 404;
  if (code === "handover.too-big" || code === "task.return-big") return 413;
  if (code === "review.none") return 404;
  if (code === "disk.full") return 507;
  if (code === "handover.body" || code === "handover.broken" || code === "handover.over" || code === "handover.app") return 400;
  return /^(?:task|handover|archive|agent|result|review)(?:\.|$)/.test(code) ? 409 : 400;
}

/** How the terminal does it. */
const TERMINAL: Record<string, string> = { return: "strom task return", open: "strom unpack", accept: "strom task accept" };

/** What a strom of its own refused, as the app reads it: one shape, everything the code says in `params`. */
function refusalFrom({ code, stdout, stderr }: Pick<StromResult, "code" | "stdout" | "stderr">): DecideAnswer {
  const data = jsonOf(stdout) ?? {};
  const why = String(data.message ?? stderr.trim().split("\n").find((l) => l.startsWith("error:"))?.slice(6).trim() ?? `exit ${code}`);
  if (code === EXIT.locked) return [503, { ...refusal(why, "research.busy"), retry: 5 }, { "Retry-After": "5" }];
  let said = typeof data.code === "string" && data.code ? data.code : isDiskFull(why) ? "disk.full" : "handover.failed";
  const params: Json = { ...(isObj(data.params) ? data.params : {}), ...(isObj(data.details) ? data.details : {}) };
  // what the terminal says one by one, the app by one code
  if (said === "task.held") Object.assign(params, { state: "doing" }), (said = "task.hand-state");
  else if (said === "task.hand-state" && typeof data.textCode === "string" && params.state === undefined) params.state = data.textCode.split(".").at(-1);
  else if (said === "task.return-big") said = "handover.too-big";
  else if (said === "task.return-no-task") said = "handover.none";
  else if (said === "taskpack.result") Object.assign(params, { field: "file" }), (said = "handover.body");
  else if (["task.hand-to", "task.hand-from", "task.hand-with", "record.unknown", "usage"].includes(said)) said = "handover.body";
  const status = statusOf(said);
  // as POST tasks/<T>/undo says it
  const blocked = said === "task.undo.blocked" ? params.blocked : undefined;
  if (blocked) delete params.blocked;
  return [status, { error: why, code: said, text: why, ...(Object.keys(params).length ? { params } : {}), ...(blocked ? { blocked } : {}) }];
}

function jsonOf(text: string): Json | undefined {
  try {
    const v: unknown = JSON.parse(text);
    return isObj(v) ? v : undefined;
  } catch {
    return undefined;
  }
}

/** A name as a person writes one, in one line. */
const nameOk = (v: unknown, max: number, empty = false): v is string => typeof v === "string" && [...v.trim()].length <= max && (empty || v.trim() !== "") && !/\p{Cc}/u.test(v);

export interface HandoverRoutes {
  /** A plain request below <token>/handover (true: answered). */
  answer: (req: http.IncomingMessage, res: http.ServerResponse, origin: string | undefined, ...path: (string | undefined)[]) => boolean;
  /** The person's request the paired app sealed, or a device of the home network (`via`): POST device/handover/<act>. */
  act: (parts: readonly string[], body: Json, writing: (what: string, fn: () => Promise<DecideAnswer>) => Promise<DecideAnswer | undefined>, via?: AppClient) => Promise<DecideAnswer | undefined>;
  /** What a strom that ended by force left (as the bridge starts). */
  settle: () => void;
}

export function handoverRoutes(b: HandoverBridge): HandoverRoutes {
  const tree = () => Tree.open(b.root, b.env);
  const send = (res: http.ServerResponse, [status, body, headers]: DecideAnswer) => {
    if (!res.headersSent && !res.destroyed) res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }).end(JSON.stringify(body));
  };
  const fileGone: DecideAnswer = [404, refusal("the file is not here any more: choose it again", "handover.file-gone")];
  const personOnly = (what: string): DecideAnswer => {
    let lang = "en";
    try {
      lang = tree().lang;
    } catch {
      // said in English
    }
    return [403, { ...refusal(`${what} is done by the person in the Strom app paired on this computer (POST device/here, then device/x) or in the terminal (${TERMINAL[what] ?? "strom task hand"}), not through the bridge`, "handover.person", { action: what }), text: ui(lang, "ui.here.refused.handover"), pair: "device/here" }];
  };
    const closedNow = (): DecideAnswer | undefined => {
    const why = b.closed();
    return why === undefined ? undefined : [409, { ...refusal("nobody researches here: no task is handed over", "handover.archive"), reasonCode: why }];
  };
  const busyNow = (): DecideAnswer | undefined => {
    const why = b.busy();
    return why && [503, { ...refusal("the research is being written: ask again in a while", "research.busy"), retry: 5, ...why }, { "Retry-After": "5" }];
  };

  // ------------------------------------------------------------------------------------------------- strom of its own

  /** An error of strom's own: where it happened is the log's, the app reads its sentence. */
  const broke = (e: unknown): DecideAnswer => {
    b.note(`a request of the tasks handed over failed: ${errorText(e)}`);
    return [500, refusal(errorSaid(e), "handover.failed")];
  };

  /** A strom that reads, ended when nobody waits for its answer any more. */
  const look = (args: string[], res: http.ServerResponse, done: (a: DecideAnswer) => void) => {
    let child: ChildProcess | undefined;
    const run = spawnRun(b.root, forApp(b.env, b.root), (c) => b.track((child = c)));
    res.once("close", () => {
      if (!res.writableFinished) child?.kill();
    });
    const ask = (again: boolean) => run(["handover", "look", ...args, "--json"], (r) => {
      if (r.error) return done(broke(r.error));
      const data = jsonOf(r.stdout);
      if (r.code === 0 && data) return done([200, data]);
      const no = refusalFrom(r);
      const { code, params } = no[1] as { code?: string; params?: Json };
      // a result written by a strom that ended before it was saved: saved, and read again
      if (code !== "task.accept-cut" || again) return done(no);
      void settleCut(String(params?.task ?? "")).then(() => ask(true));
    });
    ask(false);
  };

  /** A strom that writes one request of the person's. */
  const doIt = (t: Keyed, act: string, request: Json, via?: AppClient) =>
    new Promise<DecideAnswer>((resolve) => {
      const run = spawnRun(b.root, { ...forApp(b.env, b.root), ...viaEnv(via), [TICKET_ENV]: issueTicket(t, act, request) }, b.track);
      run(["handover", "do", act, "--json"], (r) => {
        if (r.error) return resolve(broke(r.error));
        const data = jsonOf(r.stdout);
        if (r.code !== 0 || !data) return resolve(refusalFrom(r));
        const c = committed(data, b.head);
        resolve([200, { ...c.data, head: c.head, ...(c.parent !== undefined ? { parent: c.parent } : {}) }]);
      });
    });

  let cut: Promise<void> | undefined;
  /** What a taking in ended by force left, settled by a strom of its own: it alone writes the history. One at a time. */
  const settleCut = (task?: string): Promise<void> =>
    (cut ??= doIt(tree(), "settle", task ? { task } : {}).then(([status, said]) => {
      cut = undefined;
      if (status !== 200) b.note(`a result taken in that ended on the way was not settled: ${String((said as Json).code)}`);
    }));

  /** A strom that goes on whatever becomes of the bridge; `ended`: what it said, or that it did not start. */
  const detached = (t: Keyed, act: string, request: Json, name: string, via: AppClient | undefined, ended: (r: Pick<StromResult, "code" | "stdout" | "stderr"> | Error) => void): ChildProcess => {
    const dir = path.join(handoverDir(b.root), "out");
    fs.mkdirSync(dir, { recursive: true });
    const [out, err] = [path.join(dir, `${name}.json`), path.join(dir, `${name}.err`)];
    const fds = [openInto(out, "w"), openInto(err, "w")] as const;
    const { command, args } = stromLauncher();
    const child = spawn(command, [...args, "handover", "make", act, "--json"], {
      cwd: b.root, env: { ...forApp(b.env, b.root), ...viaEnv(via), [TICKET_ENV]: issueTicket(t, act, request) }, stdio: ["ignore", ...fds], detached: true, windowsHide: true,
    });
    fds.forEach((fd) => fs.closeSync(fd));
    child.on("error", ended);
    child.on("exit", (code) => {
      const said = { code, stdout: fs.readFileSync(out, "utf8"), stderr: fs.readFileSync(err, "utf8") };
      [out, err].forEach((f) => fs.rmSync(f, { force: true }));
      ended(said);
    });
    child.unref();
    return child;
  };

  /** The strom that makes a file: its answer is that it makes it, or why it does not. */
  const makeIt = (t: Keyed, act: string, request: Json & { job: string }, via?: AppClient) =>
    new Promise<DecideAnswer>((resolve) => {
      let answered = false;
      const answer = (a: DecideAnswer) => {
        if (answered) return;
        answered = true;
        clearInterval(looking);
        resolve(a);
      };
      const child = detached(t, act, request, request.job, via, (said) => {
        if (said instanceof Error) return answer(broke(said));
        const j = readJob(t, request.job);
        const [done, not] = MADE[act]!;
        b.note(j ? `${j.id} (${j.tasks.join(", ")} ${done} by the Strom app): ${j.state}${j.code ? ` — ${j.code}` : ""}` : `${not} by the Strom app: ${String(refusalFrom(said)[1].code)}`);
        const data = act === "accept" && said.code === 0 ? jsonOf(said.stdout) : undefined;
        if (data) return answer([200, { ...data, head: b.head() }]);
        answer(j && act !== "accept" ? [202, { job: j.id }] : refusalFrom(said));
      });
      const from = Date.now();
      // (for tests alone: how long, whatever else the computer does)
      const quick = Number(b.env.STROM_TEST_HANDOVER_QUICK ?? QUICK_MS);
      const looking = setInterval(() => {
        if ((act !== "accept" || Date.now() - from > quick) && readJob(t, request.job)) answer([202, { job: request.job }]);
        else if (Date.now() - from > BEGIN_MS) child.kill(), answer([503, { ...refusal("the research did not come free in time", "research.busy"), retry: 5 }, { "Retry-After": "5" }]);
      }, 40);
    });

  // ------------------------------------------------------------------------------------- the agent's look at a result

  /** The looks on their way: asked for, their strom not at work yet; `begun` once it is, or why it will not be. */
  const starting = new Map<string, { auto: boolean; begun: Promise<DecideAnswer> }>();
  /** A look that was on its way when the app was answered, and did not begin after all. */
  const fell = new Map<string, { at: number; code: string; auto: boolean }>();
  /** What a look at work is of, as it was read last. */
  let judged: { sha: string; head: string; at: number; of: Aside } | undefined;
  interface Aside { handover: string; seq: number; items: Judged[]; waits: string[] }

  const queued = (auto: boolean) => ({ state: "queued", auto, done: 0, total: 0 });

  /** Start the look; one at the same file already at work is that one, whatever it is of. `request.auto`: the agent decides it. */
  const startReview = async (sha: string, request: Json, via?: AppClient): Promise<DecideAnswer> => {
    const t = tree();
    if (!t.key) return [409, refusal("the research has no seal key on this computer: nothing of it is handed over from here", "handover.no-key")];
    const auto = request.auto === true;
    let begun = starting.get(sha)?.begun;
    // one the person asked for is at work: it decides nothing, and is not another one
    const plain = (by: { auto: boolean } | undefined): boolean => auto && by?.auto === false;
    const mine = (): DecideAnswer => [409, refusal("the agent is looking at this result already", "review.running", { file: sha })];
    if (plain(starting.get(sha))) return mine();
    if (!begun) {
      const now = reviewAtWork(t);
      if (now?.file === sha) return plain(now) ? mine() : [202, reviewState(t, sha)];
      // the agent had its turn at deciding it: how that ended
      const had = auto ? reviewOf(t, sha) : undefined;
      if (had?.automatic && had.auto) return [200, reviewState(t, sha)];
      const other = now?.file ?? [...starting.keys()][0];
      if (other) return [409, refusal("the agent is looking at another result of this research", "review.running", { file: other })];
      fell.delete(sha);
      begun = beginReview(t, sha, request, via).finally(() => starting.delete(sha));
      starting.set(sha, { auto, begun });
      void begun.then(([status, said]) => status === 202 || fell.set(sha, { at: Date.now(), code: String((said as Json).code), auto }));
    }
    let timer: NodeJS.Timeout | undefined;
    const late = new Promise<DecideAnswer>((resolve) => (timer = setTimeout(() => resolve([202, queued(auto)]), Number(b.env.STROM_TEST_REVIEW_QUEUED ?? QUEUED_MS))));
    const got = await Promise.race([begun, late]);
    clearTimeout(timer);
    // (said now: it is no news later)
    if (got[0] !== 202) fell.delete(sha);
    return got;
  };

  const beginReview = (t: Keyed, sha: string, request: Json, via?: AppClient) =>
    new Promise<DecideAnswer>((resolve) => {
      const from = Date.now();
      const begun = (): boolean => (reviewOf(t, sha)?.started ?? 0) >= from;
      const looking = setInterval(() => begun() && over([202, reviewState(t, sha)]), 40);
      const over = (a: DecideAnswer) => (clearInterval(looking), resolve(a));
      try {
        detached(t, "review", request, `review-${sha.slice(0, 16)}-${from}`, via, (said) => {
          const r = begun() ? reviewState(t, sha) : undefined;
          const no = r ? undefined : said instanceof Error ? broke(said) : refusalFrom(said);
          b.note(r ? `a result looked at by the agent: ${r.state}, ${r.done}/${r.total}${r.code ? ` — ${r.code}` : ""}` : `a result was not looked at: ${String((no![1] as Json).code)}`);
          over(no ?? [202, r!]);
        });
      } catch (e) {
        over(broke(e));
      }
    });

  /** How the look stands and what it proposes over the plan as it is now. */
  const reviewNow = (sha: string, res: http.ServerResponse, done: (a: DecideAnswer) => void) => {
    const t = tree();
    const way = starting.get(sha);
    if (way) return done([200, { ...queued(way.auto), proposals: [], skipped: [] }]);
    const no = fell.get(sha);
    if (no && !((reviewOf(t, sha)?.started ?? 0) > no.at)) return done([200, { ...queued(no.auto), state: "failed", proposals: [], skipped: [], code: "review.failed", params: { reason: no.code } }]);
    // (none was ever looked at: nothing is read)
    if (!keptNames(b.root).length) return done([200, { ...reviewSaid(undefined, []) }]);
    const say = (of: Aside) => done([200, { ...reviewSaid(reviewOf(t, sha), of.items, reviewBefore(t, sha, of.handover, of.seq), of.waits) }]);
    const head = b.head();
    if (judged?.sha === sha && judged.head === head && Date.now() - judged.at < JUDGED_MS && reviewOf(t, sha)?.state === "running") return say(judged.of);
    const busy = busyNow();
    if (busy) return done(busy);
    look(["review", sha], res, (a) => {
      if (a[0] !== 200) return done(a);
      judged = { sha, head, at: Date.now(), of: a[1] as unknown as Aside };
      say(judged.of);
    });
  };

  const stopNow = async (sha: string): Promise<DecideAnswer> => {
    // (one on its way is stopped once it is there to be)
    await starting.get(sha)?.begun;
    try {
      return [200, await stopReview(tree(), sha)];
    } catch (e) {
      return e instanceof StromError && e.code === "review.none" ? [404, refusal(e.message, e.code)] : broke(e);
    }
  };

  // ------------------------------------------------------------------------------------------------- the person's

  /** The request of `hand` and `again`, checked; its form alone — what it means is the research's to say. */
  const handBody = (body: Json, again: boolean): Json | DecideAnswer => {
    const { tasks, to, fromName, expect } = body;
    const ids = tasksOf(tasks);
    if (!ids) return bad(`"tasks": the tasks by their IDs, at most ${HAND_TASKS_MAX}`, "tasks");
    if (!isObj(to) || (to.kind !== "person" && to.kind !== "computer") || !nameOk(to.name, NAME_MAX)) return bad('"to": {"kind": "person" | "computer", "name"}', "to");
    if (fromName !== undefined && !nameOk(fromName, FROM_NAME_MAX, true)) return bad(`"fromName": at most ${FROM_NAME_MAX} characters`, "fromName");
    const lists = { with: listOf(body.with, FILE_ID), without: listOf(body.without, FILE_ID), drop: listOf(body.drop, KEY), aboutLiving: listOf(body.aboutLiving, TASK) };
    for (const [field, v] of Object.entries(lists)) if (!v) return bad(`"${field}": a list of ${field === "drop" ? "texts by their keys" : "IDs"}`, field);
    if (!isObj(expect) || !count(expect.bytes) || !count(expect.texts)) return bad('"expect": {"bytes", "texts"} of the preview', "expect");
    if (again && (typeof body.handover !== "string" || !HANDOVER.test(body.handover))) return bad('"handover": the hand-over a new file is made instead of', "handover");
    return {
      tasks: ids, to: { kind: to.kind, name: to.name }, ...(fromName === undefined ? {} : { fromName }), with: lists.with, without: lists.without, drop: lists.drop,
      aboutLiving: lists.aboutLiving, expect: { bytes: expect.bytes, texts: expect.texts }, ...(again ? { handover: body.handover } : {}),
    };
  };

  /** The request of `return`: of each task that goes whether it is done, and of one that is not what is left. */
  const returnBody = (body: Json): Json | DecideAnswer => {
    const all = Array.isArray(body.tasks) && body.tasks.every(isObj) ? (body.tasks as Json[]) : [];
    const ids = tasksOf(all.map((one) => one.id));
    if (ids?.length !== all.length) return bad(`"tasks": 1–${HAND_TASKS_MAX} tasks, each once, as {"id", "done", "left"?}`, "tasks");
    const tasks: Json[] = [];
    for (const one of all) {
      if (typeof one.done !== "boolean") return bad('"done": true or false', "done");
      const left = one.left ?? undefined;
      if (left !== undefined && (typeof left !== "string" || left.length > LEFT_MAX)) return bad(`"left": at most ${LEFT_MAX} characters`, "left");
      if (!one.done && !left?.trim()) return bad('"left": what is left to do, of a task that is not done', "left");
      tasks.push({ id: one.id, done: one.done, ...(one.done || left === undefined ? {} : { left: left.trim() }) });
    }
    if (body.state !== undefined && (typeof body.state !== "string" || !STATE.test(body.state))) return bad('"state": the one of the preview', "state");
    return { tasks, ...(body.state === undefined ? {} : { state: body.state }) };
  };

  /** The request of `accept`: the plan the person saw and what they said of its items, or a result of their own computer. */
  const acceptBody = (body: Json): Json | DecideAnswer => {
    const { file, own, base, take, same, skip, review, auto } = body;
    if (typeof file !== "string" || !FILE_SHA.test(file)) return bad('"file": the SHA-256 of the file put aside', "file");
    if (own !== undefined && typeof own !== "boolean") return bad('"own": true or false', "own");
    if (auto !== undefined && typeof auto !== "boolean") return bad('"auto": true or false', "auto");
    if (auto) {
      // the agent decides, over the plan as it was opened: nothing of it is said beside
      if (typeof base !== "string" || !PLAN.test(base)) return bad('"base": the one of the plan', "base");
      const none = (v: unknown): boolean => v === undefined || (Array.isArray(v) ? !v.length : isObj(v) && !Object.keys(v).length);
      return none(take) && none(same) && none(skip) && !review ? { file, base, auto } : bad('"auto": without "take", "same", "skip" and "review", the agent decides', "auto");
    }
    if (own) return [take, same, skip, review].every((x) => x === undefined) ? { file, own } : bad('"own": without "take", "same", "skip" and "review", nobody was asked', "own");
    if (typeof base !== "string" || !PLAN.test(base)) return bad('"base": the one of the plan', "base");
    const taken = itemsOf(take);
    if (!taken) return bad('"take": the keys of the changes taken', "take");
    if (same !== undefined && (!isObj(same) || !Object.entries(same).every(([k, v]) => ITEM.test(k) && SAME.has(String(v))))) return bad('"same": {"<key>": "same" | "other" | "later"}', "same");
    const out = skip === undefined ? [] : itemsOf(skip);
    if (!out) return bad('"skip": the keys of the new details left out', "skip");
    if (review !== undefined && typeof review !== "boolean") return bad('"review": true or false', "review");
    return { file, base, take: taken, ...(same === undefined ? {} : { same }), ...(out.length ? { skip: out } : {}), ...(review ? { review } : {}) };
  };

  /** The answers being made, by their `ask`: the same one asked again meanwhile waits for the same answer. */
  const making = new Map<string, { what: string; answer: Promise<DecideAnswer | undefined> }>();

  const act: HandoverRoutes["act"] = async (parts, body, writing, via) => {
    const [what, ...more] = parts;
    if (!what || more.length || !ACTS.has(what)) return [404, refusal("no such action of the app here", "device.unknown-action", { action: `device/handover/${parts.join("/")}`.slice(0, 80) })];
    const makes = MAKES.has(what);
    const max = LONG_BODY.has(what) ? HAND_BODY_MAX : SMALL_BODY_MAX;
    if (Buffer.byteLength(JSON.stringify(body)) > max) return bad(`at most ${max} bytes`, "size");
    const shut = closedNow();
    if (shut) return shut;
    const ask = body.ask;
    if (typeof ask !== "string" || !ASK.test(ask)) return bad('"ask": a name of its own for each request', "ask");
    let request: Json;
    if (what === "open") {
      if (typeof body.file !== "string" || !FILE_SHA.test(body.file)) return bad('"file": the SHA-256 of the file put aside', "file");
      request = { file: body.file };
    } else if (makes) {
      const got = what === "return" ? returnBody(body) : what === "accept" ? acceptBody(body) : handBody(body, what === "again");
      if (Array.isArray(got)) return got;
      request = got;
    } else if (what === "reveal" && body.result !== undefined) {
      if (typeof body.result !== "string" || !HANDOVER.test(body.result) || body.handover !== undefined) return bad('"result": the result it is about, without "handover"', "result");
      request = { result: body.result };
    } else if (what === "undo") {
      if (typeof body.result !== "string" || !HANDOVER.test(body.result)) return bad('"result": the result it is about', "result");
      request = { result: body.result };
    } else {
      if (typeof body.handover !== "string" || !HANDOVER.test(body.handover)) return bad('"handover": the hand-over it is about', "handover");
      const some = body.tasks === undefined || what === "snooze" || what === "reveal" ? undefined : tasksOf(body.tasks);
      if (body.tasks !== undefined && !some) return bad('"tasks": of a file of several, some of them by their IDs', "tasks");
      request = { handover: body.handover, ...(some ? { tasks: some } : {}) };
    }
    const asked = askedWhat(what, body);
    const t = tree();
    if (!t.key) return [409, refusal("the research has no seal key on this computer: nothing of it is handed over from here", "handover.no-key")];
    const other = () => bad('"ask" was given to another request', "ask");
    for (let now = making.get(ask); now; now = making.get(ask)) {
      if (now.what !== asked) return other();
      const got = await now.answer;
      // none: the app that asked first stopped waiting before its turn came, nothing was written
      if (got) return got;
    }
    // (no answer of its own is kept: how it stands is in what the look keeps, and the same file is decided once)
    if (request.auto) return startReview(request.file as string, request, via);
    const before = answeredBefore(t, ask);
    if (before) return before.what === asked ? [before.status, before.body] : other();
    // a bridge that ended before it kept its answer: the file is being made, or made
    const job = makes ? listJobs(t).find((j) => j.ask === ask) : undefined;
    if (job) return job.what === asked ? [202, { job: job.id }] : other();
    const answer = (async () => {
      const got = what === "reveal" ? reveal(t, request) : await writing(`${what} ${String((request.tasks as (string | { id: string })[] | undefined)?.map((x) => (typeof x === "string" ? x : x.id)).join(" ") ?? request.task ?? request.handover ?? (what === "undo" ? "a result" : what === "accept" ? "a result" : "a task somebody sent"))}`, () => (makes ? makeIt(t, what, { ...request, ask, what: asked, job: newJobId() }, via) : doIt(t, what, request, via)));
      if (got && got[0] < 300) keepAnswer(t, { ask, what: asked, at: Date.now(), status: got[0], body: got[1] as Json });
      return got;
    })();
    making.set(ask, { what: asked, answer });
    try {
      return await answer;
    } finally {
      making.delete(ask);
    }
  };

  const reveal = (t: Tree, { handover, result }: Json): DecideAnswer => {
    if (handover !== undefined && !taskOfHandover(t, String(handover))) return [404, refusal("no such hand-over here", "handover.none")];
    const file = keptFile(t, String(result ?? handover));
    if (!file) return [404, refusal("the file is not where it was written", "handover.file-gone")];
    return [200, { shown: revealFile(file, b.env) }];
  };

  // ------------------------------------------------------------------------------------------------- plain requests

  /** The question of a preview or its texts, as the options of strom handover look. */
  const asked = (q: URLSearchParams): string[] | DecideAnswer => {
    const [line, several] = [q.get("line"), q.get("tasks")];
    const to = q.get("to") ?? "";
    if ([line, several, q.get("task")].filter((x) => x !== null).length > 1) return bad("one of task, tasks and line", "task");
    if (line !== null && !LINE.test(line)) return bad("line=G0001", "line");
    const ids = several === null ? undefined : tasksOf(several.split(","));
    if (several !== null && !ids) return bad(`tasks=T0001,T0002, at most ${HAND_TASKS_MAX}`, "tasks");
    const task = line ?? ids?.join(",") ?? q.get("task") ?? "";
    if (line === null && !ids && !TASK.test(task)) return bad("task=T0001", "task");
    if (to !== "person" && to !== "computer") return bad("to=person or to=computer", "to");
    const out = [task, ...(ids || line !== null ? ["--several"] : []), "--to", to];
    for (const [name, one] of [["with", FILE_ID], ["without", FILE_ID], ["drop", KEY]] as const) {
      const v = q.get(name);
      if (!v) continue;
      const list = listOf(v.split(","), one);
      if (!list) return bad(`${name}: ${name === "drop" ? "texts by their keys" : "IDs"} with commas`, name);
      out.push(`--${name}`, list.join(","));
    }
    const again = q.get("again");
    if (again) {
      if (!HANDOVER.test(again)) return bad("again: a hand-over", "again");
      out.push("--again", again);
    }
    return out;
  };

  const readJson = (req: http.IncomingMessage, max: number, done: (body: Json | undefined) => void) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size <= max) chunks.push(c);
    });
    req.on("end", () => done(size > max ? undefined : jsonOf(Buffer.concat(chunks).toString("utf8") || "{}")));
  };

  const textsRead = (req: http.IncomingMessage, res: http.ServerResponse) =>
    readJson(req, HAND_BODY_MAX, (body) => {
      const keys = body && listOf(body.keys, KEY);
      const to = body?.to ?? "person";
      if (!body || !keys || typeof body.task !== "string" || !TASK.test(body.task) || (to !== "person" && to !== "computer")) return send(res, bad('{"task": "T0001", "keys": ["…"], "to"?: "person" | "computer"}', "keys"));
      markRead(b.root, keys);
      look(["unread", body.task, "--to", to], res, (a) => send(res, a));
    });

  /** The bytes of a scan of the file, as the image they are; what is none is only a file to be saved. */
  const sendScan = (res: http.ServerResponse, { data, name }: Json, id: string) => {
    if (res.headersSent || res.destroyed) return;
    const bytes = Buffer.from(String(data), "base64");
    const mime = mimeOfForeign(bytes.subarray(0, 16), "", "");
    const shows = mime.startsWith("image/");
    res.writeHead(200, {
      "Content-Type": shows ? mime : "application/octet-stream", "Content-Length": String(bytes.length), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
      ...(shows ? {} : { "Content-Disposition": `attachment; filename="${id}${path.extname(String(name)).replace(/[^.\w]/gu, "").slice(0, 8)}"` }),
    }).end(bytes);
  };

  const settling: SettleOptions = { note: b.note, opened: (id) => settleFound(b.env, b.known, id) };

  /** A job as it is; one whose strom ended by force is settled first (never while the research is written: asked again in a second). */
  const jobNow = (id: string): DecideAnswer => {
    const t = tree();
    let j = readJob(t, id);
    if (!j) return [404, refusal("no such file is being made", "handover.none", { job: id.slice(0, 40) })];
    if (j.state === "running" && !jobRuns(j) && !b.busy()) {
      if (j.kind === "accept") void settleCut();
      else settleJobs(t, settling);
      j = readJob(t, id) ?? j;
    }
    return [200, jobSaid(j)];
  };

  const answer: HandoverRoutes["answer"] = (req, res, origin, sub, act, rest, tail, past) => {
    const get = req.method === "GET";
    const say = (a: DecideAnswer) => (req.resume(), send(res, a), true);
    // (never read, whatever it carries and whoever says it is)
    if (req.method === "POST" && sub && !act && PERSONS.has(sub)) return say(personOnly(sub));
    if (get && !act && (sub === "preview" || sub === "texts")) {
      const q = new URL(req.url ?? "", "http://x").searchParams;
      const args = asked(q);
      const seq = q.get("seq");
      if (seq !== null && !/^\d{1,15}$/.test(seq)) return say(bad("seq: a whole number", "seq"));
      if (typeof args[0] !== "string") return say(args as DecideAnswer);
      const held = closedNow() ?? busyNow();
      if (held) return say(held);
      req.resume();
      look([sub, ...(args as string[])], res, ([status, body, headers]) => send(res, [status, seq === null ? body : { seq: Number(seq), ...(body as Json) }, headers]));
      return true;
    }
    if (get && sub === "return" && act === "preview" && !rest) {
      const tasks = new URL(req.url ?? "", "http://x").searchParams.get("tasks");
      const list = tasks === null ? [] : listOf(tasks.split(","), TASK);
      if (!list) return say(bad("tasks=T0001", "tasks"));
      const held = closedNow() ?? busyNow();
      if (held) return say(held);
      req.resume();
      look(["return", ...(list.length ? [list.join(",")] : [])], res, (a) => send(res, a));
      return true;
    }
    if (get && sub === "jobs" && act && !rest) return say(JOB_ID.test(act) ? jobNow(act) : [404, refusal("no such file is being made", "handover.none", { job: act.slice(0, 40) })]);
    if (get && sub === "files" && act && !rest) {
      if (!FILE_SHA.test(act)) return say(bad("files/<sha256>", "file"));
      const held = closedNow() ?? (putAside(b.shared(), act) ? busyNow() : fileGone);
      if (held) return say(held);
      req.resume();
      look(["file", act], res, (a) => send(res, a));
      return true;
    }
    // what became of a result, whether it was taken in at all (a request cut off on its way)
    if (get && sub === "results" && act && !rest) {
      if (!HANDOVER.test(act)) return say(bad("results/<result>", "result"));
      const held = closedNow() ?? busyNow();
      if (held) return say(held);
      req.resume();
      look(["result", act], res, (a) => send(res, a));
      return true;
    }
    // what taking a result in would do, the rest of its new ones, a scan as it is in the file (spec 201 U5)
    if (get && sub === "files" && act && !past && ((rest === "plan" && (!tail || tail === "new")) || (rest === "scan" && tail))) {
      if (!FILE_SHA.test(act)) return say(bad("files/<sha256>", "file"));
      const q = new URL(req.url ?? "", "http://x").searchParams;
      const [base, from] = [q.get("base") ?? "", q.get("from") ?? ""];
      if (tail === "new" && rest === "plan" && (!PLAN.test(base) || !/^\d{1,7}$/.test(from))) return say(bad("plan/new?base=<the plan's>&from=200", PLAN.test(base) ? "from" : "base"));
      if (rest === "scan" && !FILE_ID.test(tail!)) return say(bad("scan/<M…>", "scan"));
      const held = closedNow() ?? (putAside(b.shared(), act) ? busyNow() : fileGone);
      if (held) return say(held);
      req.resume();
      if (rest === "plan") look(tail ? ["plan-new", act, "--base", base, "--from", from] : ["plan", act], res, (a) => send(res, a));
      else look(["scan", act, "--scan", tail!], res, (a) => (a[0] === 200 ? sendScan(res, a[1] as Json, tail!) : send(res, a)));
      return true;
    }
    // the agent's look at a result: how it stands, what it proposes
    if (get && sub === "files" && act && rest === "review" && !tail) {
      if (!FILE_SHA.test(act)) return say(bad("files/<sha256>", "file"));
      const held = closedNow() ?? (putAside(b.shared(), act) ? undefined : fileGone);
      if (held) return say(held);
      req.resume();
      reviewNow(act, res, (a) => send(res, a));
      return true;
    }
    if (req.method !== "POST" && req.method !== "PUT") return false;
    if (!origin) return say([403, refusal("only the Strom app may write here", "app.only")]);
    if (req.method === "POST" && sub === "texts-read" && !act) {
      const held = closedNow() ?? busyNow();
      if (held) return say(held);
      textsRead(req, res);
      return true;
    }
    if (req.method === "POST" && sub === "files" && act && rest === "review" && (!tail || (tail === "stop" && !past))) {
      if (!FILE_SHA.test(act)) return say(bad("files/<sha256>", "file"));
      const shut = closedNow();
      if (shut) return say(shut);
      if (tail) return req.resume(), void stopNow(act).then((a) => send(res, a)), true;
      readJson(req, HAND_BODY_MAX, (body) => {
        const { base, items } = body ?? {};
        const keys = itemsOf(items ?? []);
        if (typeof base !== "string" || !PLAN.test(base)) return send(res, bad('"base": the one of the plan', "base"));
        if (!keys || (items !== undefined && !keys.length)) return send(res, bad('"items": the keys of the items looked at again', "items"));
        const held = putAside(b.shared(), act) ? busyNow() : fileGone;
        if (held) return send(res, held);
        startReview(act, { file: act, base, ...(items === undefined ? {} : { items: keys }) }).then((a) => send(res, a), (e: unknown) => send(res, broke(e)));
      });
      return true;
    }
    if (req.method === "PUT" && sub === "files" && act && !rest) {
      if (!FILE_SHA.test(act)) return say(bad("files/<sha256>", "file"));
      const shut = closedNow();
      if (shut) return say(shut);
      let name: string | undefined;
      try {
        name = decodeURIComponent(String(req.headers["x-strom-name"] ?? ""));
      } catch {
        return say(bad("X-Strom-Name: the file's name as encodeURIComponent writes it", "name"));
      }
      putFile(req, b.shared(), act, cameAs(name, act), (s) => send(res, "code" in s ? [s.status, refusal(s.why, s.code, s.params as never)] : [s.status, { file: act, bytes: s.bytes }]));
      return true;
    }
    if (req.method === "POST" && sub === "jobs" && act && rest === "cancel") {
      const got = JOB_ID.test(act) ? cancelJob(tree(), act) : undefined;
      if (!got) return say([404, refusal("no such file is being made", "handover.none", { job: act.slice(0, 40) })]);
      // called off with its strom dead already: what it left goes now
      if (!got.late && !jobRuns({ ...got.job, state: "running" }) && !b.busy()) settleJobs(tree(), settling);
      return say(got.late ? [409, { ...refusal("it is being saved: it cannot be called off any more", "handover.too-late", { job: act }), job: jobSaid(got.job) }] : [200, jobSaid(got.job)]);
    }
    return false;
  };

  const settle = () => {
    forgetOld(path.join(handoverDir(b.root), "out"), 24 * 3_600_000);
    const t = tree();
    settleJobs(t, settling);
    if (cutAccept(t)) void settleCut();
  };
  return { answer, act, settle };
}
