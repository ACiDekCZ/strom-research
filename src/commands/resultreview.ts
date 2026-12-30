// The agent's look at a result before it is taken in (spec 201 U18): what of the plan is looked at and by what words, the
// readers that look, what they proposed. What is kept, what holds and what is asked: core/resultreview.ts. The person
// starts it (strom task accept <file> --review; the bridge for the Strom app); it writes nothing into the research.

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Context } from "../cli/context.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { JUDGE_ENV } from "../core/helpmode.ts";
import { canonicalize } from "../core/json.ts";
import { mediaMime, regionText, SCAN_MIME } from "../core/media.ts";
import type { Citation, Event, Family, Media, Person, Region, Source } from "../core/model.ts";
import { familiesAsChild, familiesAsPartner } from "../core/people.ts";
import {
  forgetStop, holdReview, keepReview, parseReview, printOf, proposalOf, reviewBatches, reviewBefore, reviewOf, reviewPrompt, reviewsDir, reviewSaid, stopAsked,
  type Judged, type JudgeItem, type JudgeKind, type ReviewKept, type ReviewSaid, type SourceSaid, type Unseen,
} from "../core/resultreview.ts";
import type { AgentSaid, Choice } from "../core/taskdecide.ts";
import { skippable, type PlanEntry, type PlanItem, type TaskPlan } from "../core/taskplan.ts";
import type { HandedOver, TakenResult } from "../core/taskresultin.ts";
import { clipText } from "../core/text.ts";
import type { KnownTree, Tree } from "../core/tree.ts";
import { makeView } from "../core/views.ts";
import { limitResets } from "../core/planlimit.ts";
import { AGENTS } from "../core/which.ts";
import { fileRefusal } from "../core/handin.ts";
import { takenResults } from "../core/handover.ts";
import { appPlan, isOffered, keySaid, movedError, planOfAside, resultAside, SaidToApp, type AppPlan } from "./acceptapp.ts";
import { pool } from "./read.ts";
import { readers } from "./readers.ts";
import { writeInto } from "../core/inside.ts";

type Obj = Record<string, unknown>;
const EVERY_MS = 1000;
const BEAT_MS = 15_000;
/** Of one text the agent gets, of a transcript, and how many facts of a person. */
const TEXT = 1200;
const FACTS = 14;
/** Scans of one source, and sources of one item whose scans are looked at. */
const SCANS = 2;
const LOOKED = 3;

/** The plan of a result with what it was read of. */
export interface PlanRead {
  plan: TaskPlan;
  h: HandedOver;
  r: TakenResult;
}

const KIND: Partial<Record<PlanItem["sort"], JudgeKind>> = { change: "change", gone: "change", back: "change", task: "change", both: "conflict", user: "conflict" };
/** A key names the place and, after it, the value proposed: the place alone. */
const stemOf = (key: string): string => key.replace(/=[0-9a-f]{8}$/u, "");
/** When and by whom is no part of what a proposal rests on. */
const bare = (v: unknown): unknown => (v === undefined || v === null ? null : JSON.parse(JSON.stringify(canonicalize(v), (k, x) => (["created", "updated", "by", "origin", "updatedBy", "createdBy"].includes(k) ? undefined : x))));

type Raw = { kind: JudgeKind; said: Obj; x: PlanEntry & Partial<Pick<PlanItem, "sort" | "reason" | "into" | "like">>; cites: readonly Citation[] };

/** The items of a plan that are looked at: each change, person and conflict, and a new detail with a scan in the file. A source or a person is none: other items stand on them. */
class Judge {
  readonly s: SaidToApp;
  readonly raw: Raw[];
  private readonly tree: Tree;
  private readonly plan: TaskPlan;

  constructor(tree: Tree, { plan, r }: PlanRead, said: AppPlan) {
    this.tree = tree;
    this.plan = plan;
    this.s = new SaidToApp(tree, plan, new Set(r.files.map((f) => f.id)));
    const items = new Map(plan.items.map((x) => [keySaid(x.key), x]));
    // only what can be left out by itself: a "leave it out" of anything else could not be kept
    const added = newOnes(plan);
    const of = (all: readonly Obj[], from: ReadonlyMap<string, PlanEntry>): Raw[] =>
      all.flatMap((said) => {
        const x = from.get(String(said.key)) as Raw["x"] | undefined;
        if (!x) return [];
        const kind = from === added ? "new" : x.sort && isOffered(x as PlanItem) ? "same" : KIND[x.sort!];
        return kind ? [{ kind, said, x, cites: kind === "same" ? this.factsOf(x.id).flatMap((e) => e.citations) : (x.cites ?? []) }] : [];
      });
    this.raw = [...of(said.changes, items), ...of(said.same, items), ...of(said.conflicts, items), ...of(said.new.filter((n) => n.scan && n.kind === "fact"), added)];
  }

  private factsOf(id: string): Event[] {
    const p = this.s.known(id);
    return p?.type === "person" || p?.type === "family" ? p.events.filter((e) => e.status !== "disproven") : [];
  }

  /** What a source says, by its words: its number is another one once it is here. */
  private sourcePrint(c: Citation): unknown {
    const s = this.s.known(c.source) as Source | undefined;
    return s?.type === "source" ? [s.title, s.folio ?? "", s.locator ?? c.locator ?? "", s.image ?? "", s.transcript ?? ""] : null;
  }

  judged({ kind, x, cites }: Raw): Judged {
    const here = this.tree.get(kind === "same" ? x.like! : x.id) as Person | undefined;
    const events = (kinds?: string): unknown => (here && "events" in here ? here.events.filter((e) => kinds === undefined || e.kind === kinds).map((e) => [e.kind, e.date, e.place, e.value, e.status]) : []);
    const research = kind === "same" ? [x.like, here?.names, here?.sex, events()] : kind === "new" ? [x.id, x.from, events(x.kind ?? "")] : [x.id, x.from, x.sort === "back" ? events(x.kind) : null];
    const theirs = kind === "same" ? ((p) => [p?.names, p?.sex, this.factsOf(x.id).map((e) => [e.kind, e.date, e.place, e.value])])(this.s.known(x.id) as Person | undefined) : [x.to, x.reason, x.into];
    return { key: keySaid(x.key), kind, stem: stemOf(x.key), research: printOf(bare(research)), file: printOf(bare([theirs, cites.map((c) => this.sourcePrint(c))])) };
  }

  private families(id: string): { asChild: Family[]; asPartner: Family[] } {
    const come = this.plan.fresh.filter((f): f is Family => f.type === "family");
    return {
      asChild: [...familiesAsChild(this.tree, id), ...come.filter((f) => f.children.some((c) => c.person === id))],
      asPartner: [...familiesAsPartner(this.tree, id), ...come.filter((f) => f.partners.includes(id))],
    };
  }

  person(id: string): Obj {
    const p = this.s.known(id);
    if (p?.type !== "person") return { name: this.s.name(id) };
    const { asChild, asPartner } = this.families(id);
    const names = (ids: readonly string[]): string[] => [...new Set(ids)].filter((x) => x !== id).slice(0, 12).map((x) => ((y) => [y.name, y.born || y.died ? `(${y.born ?? "?"}–${y.died ?? ""})` : ""].filter(Boolean).join(" "))(this.s.person(x)));
    const some = (k: string, v: unknown[]): Obj => (v.length ? { [k]: v } : {});
    return {
      name: this.s.name(id), ...(p.sex && p.sex !== "U" ? { sex: p.sex } : {}),
      ...some("facts", [...this.factsOf(id), ...asPartner.flatMap((f) => f.events)].slice(0, FACTS).map((e) => clipText(this.s.fact(e), 200).text)),
      ...some("parents", names(asChild.flatMap((f) => f.partners))), ...some("partners", names(asPartner.flatMap((f) => f.partners))), ...some("children", names(asPartner.flatMap((f) => f.children.map((c) => c.person)))),
    };
  }

  /** The records an item rests on, those of the result first, then what the research has for the value it holds. */
  sources({ kind, x, cites }: Raw): { s: Source; said: SourceSaid & Obj }[] {
    const ours = kind === "same" ? this.factsOf(x.like!) : x.fact ? this.factsOf(x.id).filter((e) => e.id === x.fact) : [];
    const seen = new Set<string>();
    return [...cites.map((c) => ({ c, of: "result" })), ...ours.flatMap((e) => e.citations.map((c) => ({ c, of: "research" })))].flatMap(({ c, of }) => {
      const s = this.s.known(c.source);
      if (s?.type !== "source" || seen.has(s.id)) return [];
      seen.add(s.id);
      const words = s.transcript ? clipText(this.s.short(s.transcript), TEXT).text : "";
      return [{ s, said: { ...(this.s.sourceOf(s, c.locator) as unknown as SourceSaid), of, ...(words ? { transcript: words } : {}) } }];
    }).slice(0, 8);
  }

  about({ kind, said, x }: Raw): Obj {
    const { n: _n, key: _k, sort, tasks: _t, source: _s, scan: _c, person, tree: _tree, result: _r, brings: _b, ...words } = said;
    const cut = Object.fromEntries(Object.entries(words).map(([k, v]) => [k, typeof v === "string" ? clipText(v, TEXT).text : v]));
    if (kind === "same") return { research: this.person(x.like!), result: this.person(x.id) };
    const what: Obj = sort === "back" ? { asks: "to take this back in the research" } : sort === "gone" ? { asks: "to write this again: it was taken back in the research meanwhile" } : sort === "task" ? { asks: "to add this task to the research" } : {};
    return { ...what, ...cut, ...(person ? { person: this.person(x.type === "task" ? ((x.to as { subject?: string[] }).subject?.[0] ?? x.id) : x.id) } : {}) };
  }
}

/** What each item is known by and rests on now: enough to say what still holds. */
export function judgedOf(tree: Tree, read: PlanRead, said = appPlan(tree, read.plan, read.h.handover, read.r)): Judged[] {
  const j = new Judge(tree, read, said);
  return j.raw.map((x) => j.judged(x));
}

/** The proposals to a result as they stand over this plan (GET …/review; the answers filled in at the terminal). */
export function proposalsOf(tree: Tree, sha: string, read: PlanRead, said?: AppPlan): ReviewSaid {
  const own = reviewOf(tree, sha);
  const before = reviewBefore(tree, sha, read.h.handover.id, read.plan.result.seq);
  if (!own && !before) return reviewSaid(undefined, []);
  return reviewSaid(own, judgedOf(tree, read, said), before);
}

/** How a kept key of what waits is known in the app: a new record is shown by its number there. */
export const waitsSaid = (key: string): string => keySaid(/^[A-Z]\d+$/u.test(key) ? `new:${key}` : key);

/** What a file put aside has to be looked at, for the bridge: it says itself how the look stands (core/resultreview.ts reviewSaid). */
export function lookJudged(tree: Tree, known: KnownTree[], shared: string, sha: string): { handover: string; seq: number; items: Judged[]; waits: string[] } {
  const read = planOfAside(tree, resultAside(known, shared, sha));
  const taken = takenResults(read.h.handover).find((x) => x.id === read.plan.result.id);
  return { handover: read.h.handover.id, seq: read.plan.result.seq, items: judgedOf(tree, read), waits: (taken?.waits ?? []).map(waitsSaid) };
}

/** The look the person asked for in the Strom app, over the plan they saw: another one by now is said, nothing is looked at. */
export async function reviewAside(ctx: Context, tree: Tree, known: KnownTree[], shared: string, ask: { file: string; base: string; items?: string[] }): Promise<ReviewSaid> {
  const read = planOfAside(tree, resultAside(known, shared, ask.file));
  if (read.plan.hash !== ask.base) throw movedError(appPlan(tree, read.plan, read.h.handover, read.r));
  try {
    return await runReview(ctx, tree, { ...read, sha: ask.file, shared, ...(ask.items ? { items: ask.items } : {}) });
  } catch (e) {
    throw fileRefusal(e);
  }
}

/** The new details one of which may be left out by itself, by the keys the agent and the app know them by. */
export const newOnes = (plan: TaskPlan): Map<string, PlanEntry> => new Map([...skippable(plan).values()].map((x) => [keySaid(x.key), x]));

/**
 * What of the proposals still holds, for the taking in: said beside what the person decided (core/taskdecide.ts); and
 * the new details the person leaves out. `bad`: a key that is none of them.
 */
export function withProposals(plan: TaskPlan, r: ReviewSaid | undefined, skip: readonly string[] = [], bad: (key: string) => Error = () => new UsageError("no such new detail")): Pick<Choice, "skip" | "proposed"> {
  const fresh = newOnes(plan);
  const keys = new Map([...plan.items.map((x) => [keySaid(x.key), x.key] as const), ...[...fresh].map(([k, x]) => [k, x.key] as const)]);
  const proposed = new Map((r?.proposals ?? []).flatMap((p): [string, AgentSaid][] => {
    const key = keys.get(p.key);
    return p.valid && key !== undefined ? [[key, { choice: p.choice, reason: p.reason, ...(p.source ? { source: { title: p.source.title, ...(p.source.page ? { page: p.source.page } : {}) } } : {}), by: r!.agent ?? "agent" }]] : [];
  }));
  const out = [...new Set(skip)].map((k) => {
    const x = fresh.get(k);
    if (!x) throw bad(k);
    return x.key;
  });
  return { ...(out.length ? { skip: out } : {}), ...(proposed.size ? { proposed } : {}) };
}

/** The scans of a result as views a reader opens: those in the file from it, one known here from the store. */
class Scans {
  private readonly at = new Map<string, string>();
  private readonly tree: Tree;
  private readonly shared: string;
  private readonly r: TakenResult;
  private readonly dir: string;
  private readonly size: { max: number; min: number; liftMax: number };
  private readonly known: ReadonlyMap<string, string>;

  constructor(tree: Tree, shared: string, { plan, r }: PlanRead, dir: string, size: { max: number; min: number; liftMax: number }) {
    this.tree = tree;
    this.shared = shared;
    this.r = r;
    this.dir = dir;
    this.size = size;
    this.known = new Map(plan.known.map((k) => [k.is, k.id]));
  }

  /** Where the image is on this disk, and what a view of it is called; none: no image strom draws. */
  private file(media: string): { file: string; key: string } | undefined {
    const here = this.tree.get<Media>(media);
    if (here?.type === "media" && here.file && fs.existsSync(path.join(this.shared, here.file)))
      return SCAN_MIME.test(mediaMime(here, this.shared)) ? { file: path.join(this.shared, here.file), key: here.id } : undefined;
    const f = this.r.files.find((x) => x.id === media || x.id === this.known.get(media));
    if (!f || !/^\.(jpe?g|png|webp|tiff?|gif|bmp)$/iu.test(f.ext)) return undefined;
    const file = path.join(this.dir, `${f.sha}${f.ext.toLowerCase()}`);
    if (!fs.existsSync(file)) writeInto(file, this.r.read(f), { mode: 0o600 });
    // (never by the number alone: the research may have another image of it)
    return { file, key: `H${f.sha.slice(0, 12)}` };
  }

  of(s: Source): string[] {
    const wanted: { media: string; region?: Region }[] = s.clips?.length ? s.clips : (s.media ?? []).map((media) => ({ media }));
    return wanted.slice(0, SCANS).flatMap(({ media, region }) => {
      const id = `${media} ${region ? regionText(region) : ""}`;
      if (!this.at.has(id)) {
        let view = "";
        try {
          const f = this.file(media);
          if (f) view = makeView(this.tree, f.file, f.key, { ...(region ? { crop: regionText(region) } : {}), ...this.size }, { reader: true }).file;
        } catch {
          // a damaged image: judged by the words alone, the agent is told there is no scan
        }
        this.at.set(id, view);
      }
      return this.at.get(id) ? [this.at.get(id)!] : [];
    });
  }
}

export interface ReviewAsk extends PlanRead {
  /** The SHA-256 of the file. */
  sha: string;
  shared: string;
  /** Only these, looked at again; by their keys. */
  items?: readonly string[];
  auto?: boolean;
  /** It is at work: what it is of. Said once, before the first reader starts. */
  begin?: (r: ReviewKept) => void;
  /** Once it is over, before how it ended is said (it is at work till then): what became of it (commands/resultauto.ts). */
  decide?: (r: ReviewKept, ended: ReviewKept["state"]) => Partial<ReviewKept>;
}

/** The items asked for, by their keys: one that is not looked at is refused. */
export function askedKeys(items: readonly Judged[], asked: readonly string[] | undefined): Set<string> {
  const all = new Set(items.map((x) => x.key));
  const no = asked?.find((k) => !all.has(k));
  if (no !== undefined) throw new UsageError(`${no} is nothing of this result the agent looks at`, { hint: "changes, people, conflicts and new details with a scan: strom task accept <file.zip> --json", code: "handover.body", params: { field: "items" } });
  return asked ? new Set(asked) : all;
}

/** Look at a result: runs till every item had its turn, the person stops it, or no reader can go on. What is proposed is kept as it comes. */
export async function runReview(ctx: Context, tree: Tree, o: ReviewAsk): Promise<ReviewSaid> {
  const judge = new Judge(tree, o, appPlan(tree, o.plan, o.h.handover, o.r));
  const judged = judge.raw.map((x) => judge.judged(x));
  const asked = askedKeys(judged, o.items);
  const release = holdReview(tree.root);
  const dir = path.join(reviewsDir(tree.root), o.sha.slice(0, 16));
  let timer: NodeJS.Timeout | undefined;
  const calledOff = new AbortController();
  const stopNow = (): void => calledOff.abort();
  // Ctrl-C stops the look and the command goes on (the person decides by what was proposed); asked to end, or its
  // terminal closed, it ends once the agent did
  let ending: number | undefined;
  const signals: Partial<Record<NodeJS.Signals, () => void>> = {
    SIGINT: stopNow,
    ...(process.platform === "win32" ? {} : { SIGTERM: () => ((ending = 143), stopNow()), SIGHUP: () => ((ending = 129), stopNow()) }),
  };
  try {
    forgetStop(tree.root, o.sha);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const now = Date.now();
    const was = reviewOf(tree, o.sha);
    const keys = judged.filter((x) => asked.has(x.key)).map((x) => x.key);
    const kept: ReviewKept = {
      file: o.sha, handover: o.h.handover.id, result: o.plan.result.id, seq: o.plan.result.seq, tasks: o.plan.tasks?.map((t) => t.id) ?? [o.plan.task], state: "running", auto: o.auto === true, base: o.plan.hash, agent: "",
      started: now, beat: now, pid: process.pid, keys, done: 0, total: keys.length, proposals: { ...was?.proposals }, unseen: Object.fromEntries(keys.map((k) => [k, "noAnswer" as Unseen])),
      ...(o.decide || was?.automatic ? { automatic: true as const } : {}),
    };
    const before = reviewBefore(tree, o.sha, o.h.handover.id, o.plan.result.seq);
    let turned = false;
    const end = (state: ReviewKept["state"], why?: Unseen, more: Pick<ReviewKept, "code" | "params"> = {}): ReviewSaid => {
      if (why) for (const k of Object.keys(kept.unseen)) kept.unseen[k] = why;
      Object.assign(kept, more);
      // (once: what failed after it is no other decision)
      if (o.decide && turned) kept.state = kept.written ? "written" : state;
      else if (o.decide) {
        turned = true;
        keepReview(tree, kept);
        Object.assign(kept, o.decide(kept, state));
        if (kept.state === "running") kept.state = state;
      } else kept.state = state;
      kept.ended = Date.now();
      keepReview(tree, kept);
      return reviewSaid(kept, judged, before);
    };
    // everything it could be asked it said before
    if (o.decide && !keys.length) {
      kept.agent = was?.agent ?? "";
      keepReview(tree, kept);
      o.begin?.(kept);
      return end("done");
    }
    let r0;
    try {
      r0 = readers(ctx, tree, o.shared, "review", "1", {}, dir, { stem: `${o.sha.slice(0, 8)}-${now.toString(36)}` });
    } catch (e) {
      const said = end("failed", "failed", { code: "review.no-agent" });
      // (written without it all the same)
      if (said.written) return said;
      throw e;
    }
    kept.agent = AGENTS.find((a) => a.id === r0.agent)?.name ?? r0.agent;
    if (r0.model) kept.model = r0.model;
    keepReview(tree, kept);
    o.begin?.(kept);
    for (const [s, f] of Object.entries(signals)) process.once(s, f);

    try {
      const scans = new Scans(tree, o.shared, o, dir, { max: r0.viewMax, min: r0.viewMin, liftMax: r0.viewLift });
      const items = judge.raw.flatMap((raw, i): JudgeItem[] => {
        if (!asked.has(judged[i]!.key)) return [];
        const sources = judge.sources(raw);
        let left = LOOKED;
        const views = sources.flatMap(({ s }, n) => {
          const all = left > 0 ? scans.of(s) : [];
          if (all.length) left--;
          return all.map((view) => ({ source: n + 1, view }));
        });
        return [{ ...judged[i]!, about: judge.about(raw), sources: sources.map((x) => x.said), views }];
      });
      const numbers = new Map(items.map((x, i) => [x.key, i + 1]));
      const byNumber = new Map(items.map((x, i) => [i + 1, x]));

      /** What a report says by now, of the items its reader was given. */
      const take = (text: string, of: ReadonlySet<string>, whole: boolean): boolean => {
        let fresh = false;
        for (const a of parseReview(text, whole)) {
          const x = byNumber.get(a.item);
          const p = x && of.has(x.key) && x.key in kept.unseen ? proposalOf(x, a) : undefined;
          if (!p) continue;
          kept.proposals[x!.key] = p;
          delete kept.unseen[x!.key];
          kept.done++;
          fresh = true;
        }
        return fresh;
      };
      const reading = new Map<string, ReadonlySet<string>>();
      timer = setInterval(() => {
        try {
          if (stopAsked(tree.root, o.sha)) stopNow();
          let fresh = false;
          for (const [report, of] of reading) if (fs.existsSync(report)) fresh = take(fs.readFileSync(report, "utf8"), of, false) || fresh;
          if (fresh || Date.now() - kept.beat > BEAT_MS) keepReview(tree, kept);
        } catch {
          // the disk said no this time: said again in a second, and at the end
        }
      }, EVERY_MS);

      let over: { why: Unseen; code: NonNullable<ReviewKept["code"]>; params?: Record<string, unknown> } | undefined;
      let broken = false;
      const batches = reviewBatches(items);
      await pool(batches, r0.parallel, async (batch, k) => {
        if (calledOff.signal.aborted) return;
        const name = String(k + 1);
        const of = new Set(batch.map((x) => x.key));
        const report = path.join(r0.reportsDir, `${r0.stem}-${name}.md`);
        reading.set(report, of);
        const token = randomBytes(12).toString("hex");
        const got = await r0.read(name, [...new Set(batch.flatMap((x) => x.views.map((v) => v.view)))], `Result ${o.plan.result.seq} · ${k + 1}/${batches.length}`, (draft) => reviewPrompt(batch, numbers, draft, tree.lang, token), { signal: calledOff.signal, env: { [JUDGE_ENV]: "1" } });
        reading.delete(report);
        take(got.text, of, true);
        if (got.outcome === "limit") over ??= { why: "limit", code: "review.limit", ...((at) => (at ? { params: { at } } : {}))(limitResets(got)) };
        else if (got.outcome === "auth") over ??= { why: "failed", code: "review.no-agent" };
        else if (got.outcome !== "ok" && got.outcome !== "stopped") {
          broken = true;
          for (const key of of) if (key in kept.unseen) kept.unseen[key] = "failed";
        }
        if (over) stopNow();
        // (one stopped, or of an agent that never says it: not known, never 0)
        if (r0.cost() || !r0.partial()) kept.usd = r0.cost();
        keepReview(tree, kept);
      }, () => calledOff.signal.aborted);
      clearInterval(timer);
      const all = !Object.keys(kept.unseen).length;
      if (all) return end("done");
      if (over) return end("failed", over.why, { code: over.code, ...(over.params ? { params: over.params } : {}) });
      if (calledOff.signal.aborted) return end("stopped", "stopped");
      return broken && !kept.done ? end("failed", "failed", { code: "review.failed" }) : end("done");
    } catch (e) {
      // a bridge lives on after it: never left as being at work
      end("failed", "failed", { code: "review.failed" });
      throw e;
    }
  } finally {
    clearInterval(timer);
    for (const [s, f] of Object.entries(signals)) process.off(s, f);
    forgetStop(tree.root, o.sha);
    fs.rmSync(dir, { recursive: true, force: true });
    release();
    if (ending !== undefined) process.exit(ending);
  }
}
