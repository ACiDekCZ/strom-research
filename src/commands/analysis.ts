// search · searched · conflict · hypothesis · lesson · find · gaps

import { isArchive } from "../core/mode.ts";
import { weighedLine } from "./reviewsaid.ts";
import { bySaid } from "../core/decide.ts";
import { actsAsArchive } from "../core/state.ts";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { LIST_PAGE_MAX, counted, lines, moreLine, narrowLine, paginate, shellArg, table, truncate } from "../cli/format.ts";
import { UsageError } from "../core/errors.ts";
import {
  LESSON_DETAIL_MAX,
  LESSON_MAX,
  LESSON_SCOPES,
  SEARCH_METHODS,
  SEARCH_RESULTS,
  type AnyRecord,
  type Conflict,
  type Family,
  type Hypothesis,
  type HypothesisWrote,
  type Lesson,
  type Person,
  type RecordSet,
  type Research,
  type Search,
  type Source,
  type Task,
  type HypothesisVariant,
  type HypothesisProposal,
  type VariantLink,
  VARIANT_LINK_KINDS,
} from "../core/model.ts";
import { create, csvOpt, listOpt, normId, requireRecord, update } from "../core/records.ts";
import { ancestorGenerations, birthEvent, claimText, conflictTitle, deathEvent, displayName, familiesAsPartner, lifespan, parentsOf, primaryName, resolvePerson } from "../core/people.ts";
import { settledClaim, leadingLabel } from "../core/labels.ts";
import { sameFamily } from "../core/surnames.ts";
import { changeLines } from "../core/changelog.ts";
import { isAgent } from "../core/which.ts";
import { whoSaid } from "../cli/human.ts";
import { viaDevice, viaTaken } from "../core/devicevia.ts";
import { foldText } from "../core/text.ts";
import { bySomebody, theirsView } from "../core/theirs.ts";
import { FIND_ORDER, findGroups, findInFiles, findRecords, findTypes, hitSaid, parseQuery, type FindHit } from "../core/find.ts";
import { makeNote, makeNotes, splitText } from "../core/actions.ts";
import { takeSide } from "../core/sync.ts";
import { againAllowed, claimOf, earlierDecision, isEditConflict, sentDevices, weighedSources } from "../core/conflicts.ts";
import { proposalKind, proposalNow, reasonWords, staleProposal, opLine } from "../core/proposals.ts";
import { SETTLED } from "../core/proposalsettle.ts";
import { currentSession } from "../core/session.ts";
import { typeOfId, type Tree } from "../core/tree.ts";
import { resolveResearch } from "./research.ts";
import { agentDecided, agentMoves, baptismTasks, childLink, citedInSupport, decidedToRecord, LINK_HOW, moveByDecision, moveCommand, moveLink, moveOffer, MOVE_IS_USERS, undoMove, linkHints, linkText, personsLink, previousOf, recordedLinks, recordedText, reopenBlock, toLink, undoDecision, writeDecision, writeVariantLink, type DecisionUndone, type DecisionWritten } from "../core/hypolinks.ts";
import { yearsOption, yearsOverlap } from "../core/years.ts";
import { searchedAs } from "../core/evidence.ts";
import { refuseNegativeOverUnclear } from "./readings.ts";
import { coverageLine, searchCoverage } from "../core/coverage.ts";
import { hypothesisPeople } from "../core/directions.ts";
import { keepConflict } from "../core/sourceretract.ts";
import { applyConflict, applyOffer } from "../core/conflictapply.ts";
import { BIG_BRANCH, branchJoined } from "../core/kin.ts";
import { parentsHeld } from "../core/heldparents.ts";

function written(tree: Tree): string {
  return lines(...tree.written.map((o) => opLine(tree, o)));
}

function oneOf<T extends string>(v: unknown, allowed: readonly T[], name: string): T {
  if (!allowed.includes(v as T)) throw new UsageError(`${v === undefined ? "missing" : "invalid"} --${name}${v === undefined ? "" : ` "${String(v)}"`}`, { hint: allowed.join(", ") });
  return v as T;
}

function anyRefs(tree: Tree, refs: string[]): string[] {
  return refs.map((r) => {
    const id = normId(r);
    if (typeOfId(id)) {
      const rec = tree.get(id);
      if (!rec) throw new UsageError(`no record ${id}`);
      if (rec.mergedInto) throw new UsageError(`${id} was merged into ${rec.mergedInto}`, { hint: `use ${rec.mergedInto}`, code: "record.merged", params: { id, into: rec.mergedInto } });
      return id;
    }
    return resolvePerson(tree, r).id;
  });
}

/**
 * Whether a conflict is about a record (strom conflict list --about): named in its subject, a claim's source, the
 * user's edit (its fact, its sources) or the parents it is of — for a person also through their own facts and their
 * families (and those families' facts), for a family through its facts; a hypothesis (no conflict names one) through
 * the people and families it is about and those its variants would connect.
 */
function conflictConcerns(tree: Tree, id: string): (c: Conflict) => boolean {
  const ids = new Set<string>();
  const add = (ref: string) => {
    ids.add(ref);
    const rec = tree.get<AnyRecord>(ref);
    const families: Family[] = rec?.type === "person" ? familiesAsPartner(tree, ref) : rec?.type === "family" ? [rec as Family] : [];
    if (rec?.type === "person") for (const e of (rec as Person).events) ids.add(e.id);
    for (const f of families) {
      ids.add(f.id);
      for (const e of f.events) ids.add(e.id);
    }
  };
  add(id);
  const h = tree.get<AnyRecord>(id);
  if (h?.type === "hypothesis") for (const ref of [...(h as Hypothesis).subject, ...(h as Hypothesis).variants.flatMap((v) => v.linked ?? [])]) add(ref);
  return (c) =>
    c.subject.some((s) => ids.has(s)) ||
    c.claims.some((cl) => {
      const source = settledClaim(tree, c, cl).source;
      return source !== undefined && ids.has(source);
    }) ||
    (c.edit !== undefined && (ids.has(c.edit.event) || (c.edit.cites ?? []).some((ci) => ids.has(ci.source)))) ||
    (c.parents !== undefined && [c.parents.child, c.parents.from, c.parents.to ?? "", ...c.parents.partners].some((s) => ids.has(s)));
}

/**
 * Whether a hypothesis is about a person or family (strom hypothesis list --about): named in its subject, among the
 * people it is about (hypothesisPeople: its subject's, those its variants would connect or name), or in what its
 * variants' links have named; a person also through the families they are a partner of.
 */
function hypothesisConcerns(tree: Tree, id: string): (h: Hypothesis) => boolean {
  const ids = new Set([id, ...(typeOfId(id) === "person" ? familiesAsPartner(tree, id).map((f) => f.id) : [])]);
  return (h) =>
    h.subject.some((s) => ids.has(s)) ||
    hypothesisPeople(tree, h).some((p) => ids.has(p)) ||
    h.variants.some((v) => (v.linked ?? []).some((x) => ids.has(x)) || (v.links ?? []).some((l) => l.kind === "child" && l.family !== undefined && ids.has(l.family)));
}

/** The tasks that work on a conflict or hypothesis (--about X…/H…). */
function tasksAbout(tree: Tree, id: string): Task[] {
  return tree.list<Task>("task").filter((t) => t.subject.includes(id));
}

function taskLines(tree: Tree, id: string): string | undefined {
  // an archive (a research waiting for its agent too) says nothing of tasks
  if (actsAsArchive(tree)) return undefined;
  const tasks = tasksAbout(tree, id);
  return tasks.length ? `tasks  ${tasks.map((t) => `${t.id}${t.state === "open" ? "" : ` [${t.state}]`}`).join(" ")}` : undefined;
}

/** An agent's proposal, said: "proposed (for B)  <decision>  — by S0003, 2026-11-05; the user decides it". */
function proposalText(p: HypothesisProposal): string {
  return `proposed${p.abandon ? " (to abandon)" : p.variant ? ` (for ${p.variant})` : ""}  ${p.decision}${p.reason ? ` — again: ${p.reason}` : ""}  — by ${p.by}, ${p.at.slice(0, 10)}; the user decides it (strom hypothesis decide)`;
}

/** --reason of a command, trimmed; none when empty. */
function reasonOf(opts: Record<string, unknown>): string | undefined {
  return typeof opts.reason === "string" && opts.reason.trim() ? opts.reason.trim() : undefined;
}

/** A decided (or abandoned) hypothesis is decided (or proposed) again only with --reason: the earlier decision stays readable. */
function againNeedsReason(h: Hypothesis, reason: string | undefined, verb: "decide" | "propose"): void {
  const earlier = h.state !== "open" && h.decision ? h.decision : undefined;
  if (earlier && !reason)
    throw new UsageError(`${h.id} is already ${h.state}: "${truncate(earlier, 80)}"`, { hint: `${verb === "decide" ? "deciding" : "proposing"} again needs --reason (e.g. "the marriage entry of 1839 overturns it")`, code: "hypothesis.decided", params: { id: h.id, state: h.state } });
}

/**
 * The variant a hypothesis is decided (or proposed) for: none with --abandon; one whose variants say what they would
 * connect names it (the Strom app shows its links).
 */
function decidedVariant(h: Hypothesis, variant: unknown, abandon: boolean, verb: "decide" | "propose"): HypothesisVariant | undefined {
  const labels = h.variants.map((x) => x.label).join("|");
  if (variant !== undefined && abandon) throw new UsageError(`--variant names the variant it is ${verb === "decide" ? "decided" : "proposed"} for: not with --abandon`);
  const chosen = variant === undefined ? undefined : h.variants.find((x) => foldText(x.label) === foldText(String(variant)));
  if (variant !== undefined && !chosen) throw new UsageError(`no variant ${String(variant)} in ${h.id}`, { hint: h.variants.map((x) => x.label).join(", "), code: "hypothesis.no-variant", params: { id: h.id, variants: labels } });
  // variants that say what they would connect: the decision names which one holds (the Strom app shows its links)
  if (!abandon && !chosen && h.variants.some((v) => v.links?.length))
    throw new UsageError(`${h.id}: its variants say what they would connect — name the variant it is ${verb === "decide" ? "decided" : "proposed"} for (--variant ${labels})`, {
      hint: `strom hypothesis ${verb} ${h.id} --variant <${labels}> --decision "…"${h.state !== "open" ? ' --reason "…"' : ""} · none holds: --abandon`,
      code: "hypothesis.needs-variant",
      params: { id: h.id, variants: labels },
    });
  return chosen;
}

/**
 * What an agent the person lets decide (hypotheses.decide agent) may not decide: a decision of the person's, a variant
 * no cited record supports, a big branch off the tree without two sources or with an objection. Throws its refusal.
 */
function agentMayDecide(tree: Tree, h: Hypothesis, chosen: HypothesisVariant | undefined, abandon: boolean): void {
  const labels = h.variants.map((x) => x.label).join("|");
  const propose = `strom hypothesis propose ${h.id} --variant ${chosen?.label ?? `<${labels}>`} --decision "…"${h.state !== "open" ? ' --reason "…"' : ""}`;
  // a hypothesis of a house (spec 145 T34): only the person decides it, whoever else decides the others
  if (h.house)
    throw new UsageError(`${h.id} is a hypothesis of the house ${h.house.house}: only the user decides it`, {
      hint: h.state === "open" ? `${propose} — or write what a record says: strom house family result ${h.id} --outcome up|down|refuted …` : propose,
      code: "hypothesis.house",
    });
  if (h.state !== "open" && h.decidedBy === "user")
    throw new UsageError(`${h.id} was ${h.state} by the user: an agent never changes the user's decision`, { hint: `a new record that overturns it: propose it again — ${propose}`, code: "hypothesis.user" });
  if (abandon || !chosen) return;
  const cited = citedInSupport(tree, chosen);
  if (!cited.length)
    throw new UsageError(`${h.id} ${chosen.label}: no support of it cites a source (S…) — an agent decides only on a cited record`, {
      hint: `strom hypothesis argue ${h.id} ${chosen.label} --for "S… <what the record says>" first — or propose it: ${propose}`,
      code: "hypothesis.evidence",
    });
  const branch = branchJoined(tree, h, chosen);
  if (branch >= BIG_BRANCH && (new Set(cited).size < 2 || chosen.against.length))
    throw new UsageError(`${h.id} ${chosen.label} joins ${branch} people off the tree to it: the user decides it unless two sources support it and nothing objects`, {
      hint: `${propose} — and tell the user in a sentence`,
      code: "hypothesis.branch",
      params: { n: String(branch) },
    });
}

/**
 * A decided or abandoned hypothesis open again (strom hypothesis decide --reopen — the person's only: an agent's check
 * lets nothing through without a variant): refused once the tree records a link of its decision (the agent recorded it,
 * with its sources — decided again for another variant instead). The decision kept in a note and as `previous`; no
 * proposal comes back, and the person no longer leaves it open (What waits shows it again where the person decides).
 */
function reopenHypothesis(ctx: Context, tree: Tree, h0: Hypothesis, o: { said: string; reason: string | undefined; fromApp: boolean; others: boolean }) {
  const id = h0.id;
  if (o.said || o.others) throw new UsageError("--reopen decides nothing: it goes alone (with --reason)", { code: "hypothesis.reopen.alone" });
  if (h0.state === "open") throw new UsageError(`${id} is open`, { hint: `strom hypothesis show ${id}`, code: "hypothesis.reopen.open", params: { id } });
  const blocked = reopenBlock(tree, h0);
  if (blocked?.type === "tree")
    throw new UsageError(`${id}: the tree records its decision already (${blocked.count} link${blocked.count > 1 ? "s" : ""} recorded with their sources, not by the decision) — it is not opened again; decided again for another variant: strom hypothesis decide ${id} --variant <label> --decision "…" --reason "…"`, {
      code: "hypothesis.reopen.recorded",
      params: { id, n: String(blocked.count) },
    });
  if (blocked)
    throw new UsageError(`${id}: other work stands on what its decision wrote on the tree (${blocked.count} link${blocked.count > 1 ? "s" : ""}: another child, a fact or source of its family, a merge, or a family made since with its people) — it is not opened again; decided again for another variant: strom hypothesis decide ${id} --variant <label> --decision "…" --reason "…"`, {
      code: "hypothesis.reopen.work",
      params: { id, n: String(blocked.count) },
    });
  const inApp = o.fromApp && !isAgent(ctx.env);
  const reason = o.reason ?? (inApp ? ui(tree.lang, "ui.link.hypothesis.reopen.default") : undefined);
  // what the decision wrote on the tree taken off with it (nothing stands on it: reopenBlock)
  const undone = undoDecision(tree, h0, `${id} opened again${reason ? `: ${reason}` : ""}`);
  const h = update<Hypothesis>(
    tree,
    id,
    "hypothesis",
    (h) => {
      const previous = previousOf(h);
      const was = `earlier ${h.state}${agentDecided(h) ? " by the agent" : h.decidedIn === "app" ? " in the Strom app" : ""}${h.chosen ? ` for ${h.chosen}` : ""}: ${h.decision ?? ""} — opened again${inApp ? " in the Strom app" : ""}${reason ? `: ${reason}` : ""}`;
      const { chosen: _c, decision: _d, decidedBy: _b, decidedByAgent: _a, decidedAt: _t, decidedIn: _i, decidedVia: _v, leftOpen: _l, proposal: _p, previous: _was, wrote: _w, moveKept: _k, movedSeen: _s, ...rest } = h;
      return { ...rest, state: "open" as const, ...(previous ? { previous } : {}), notes: [...h.notes, makeNote(tree, truncate(was, 480))] };
    },
    { op: "hypothesis.reopen", summary: `${id} reopened${inApp ? " in the Strom app" : ""}`, ...(reason ? { reason } : {}) },
  );
  return { text: lines(written(tree), ...onTree(undefined, undone)), data: { hypothesis: h, ...(undone.undone.length ? { undone: undone.undone } : {}) } };
}

/** What a decision did on the tree, in a line each (the command's own words; the menu says it in the research language). */
function onTree(w: DecisionWritten | undefined, u: DecisionUndone | undefined): string[] {
  const say = (xs: { link: Parameters<typeof linkText>[0]; family: string }[]) => xs.map((x) => `${linkText(x.link)} (${x.family})`).join(" · ");
  return [
    u?.undone.length ? `taken off the tree: ${say(u.undone)}` : undefined,
    u?.kept.length ? `kept on the tree, other work stands on it: ${say(u.kept)}` : undefined,
    w?.wrote.length ? `on the tree now: ${say(w.wrote)}` : undefined,
    ...(w?.left ?? []).map((x) => `not written: ${linkText(x.link)} — ${x.why}`),
  ].filter((x): x is string => !!x);
}

function stillOpen(tree: Tree, id: string): string | undefined {
  if (actsAsArchive(tree)) return undefined;
  const open = tasksAbout(tree, id).filter((t) => !["done", "dropped"].includes(t.state));
  return open.length ? ui(tree.lang, "ui.conflict.tasks-open", { id, tasks: open.map((t) => t.id).join(", "), first: open[0]!.id }) : undefined;
}

// ── what a variant would connect (strom hypothesis link) ───────────────────

/** The next letter of a hypothesis's variants: after the last one used (A, B → C), never one before it. */
function nextLabel(labels: string[]): string {
  const letters = labels.filter((l) => /^[A-Z]$/.test(l)).map((l) => l.charCodeAt(0));
  const next = letters.length ? Math.max(...letters) + 1 : 65;
  if (next <= 90) return String.fromCharCode(next);
  for (let n = labels.length + 1; ; n++) if (!labels.includes(String(n))) return String(n);
}

/** IDs given to a link: repeated, or several in one value (commas or spaces). */
function idsOpt(v: unknown): string[] {
  return listOpt(v).flatMap((x) => x.split(/[\s,]+/)).filter(Boolean);
}

/** The link the options name (undefined: none — --remove alone), checked against the tree. */
function variantLink(tree: Tree, opts: Record<string, unknown>, extra: string[]): VariantLink | undefined {
  const more = extra.flatMap((x) => x.split(/[\s,]+/)).filter(Boolean);
  const kinds = VARIANT_LINK_KINDS.filter((k) => opts[k] !== undefined);
  if (kinds.length > 1) throw new UsageError(`one link at a time: ${kinds.map((k) => `--${k}`).join(", ")} given`, { hint: LINK_HOW });
  const kind = kinds[0];
  if (!kind) {
    if (!opts.remove) throw new UsageError("say what the variant would connect", { hint: LINK_HOW });
    if (more.length || opts.of !== undefined || opts.parents !== undefined) throw new UsageError("--of and --parents go with --child", { hint: LINK_HOW });
    return undefined;
  }
  if (kind === "child") {
    const children = idsOpt(opts.child);
    if (children.length !== 1) throw new UsageError("--child takes one person: the child", { hint: LINK_HOW });
    return childLink(tree, children[0]!, opts.of === undefined ? undefined : String(opts.of), [...idsOpt(opts.parents), ...more]);
  }
  if (opts.of !== undefined || opts.parents !== undefined) throw new UsageError("--of and --parents go with --child", { hint: LINK_HOW });
  return personsLink(tree, kind, [...idsOpt(opts[kind]), ...more]);
}

// ── searches ───────────────────────────────────────────────────────────────

function searchLine(s: Search): string[] {
  return [s.id, searchedAs(s), s.method, truncate(s.question, 60), s.scope.years ?? "", (s.scope.surnames ?? []).join(","), s.recordsets.join(" "), s.by === "main" ? "" : `by ${s.by}`];
}

/** What a found search needs before it: the source it found (N0181, N0187: the search written first). */
const FOUND_FIRST = "the source first, then the search: strom source add \"…\" … — in one batch the source add line first, ending #s, then search add … --found @s";

/** The options of strom search add, in the order the hint retypes them. */
const SEARCH_ADD_OPTS = ["recordset", "years", "surname", "place", "pages", "method", "result", "task", "by", "note"] as const;

/**
 * A found search typed without the source it found (1114 C10: four times in one session): the order, and this very
 * command again with --found — the next thing to run, once the source is recorded.
 */
function foundFirst(question: string, opts: Record<string, unknown>): UsageError {
  const said = SEARCH_ADD_OPTS.flatMap((o) => listOpt(opts[o]).flatMap((v) => [`--${o}`, shellArg(v)]));
  return new UsageError("result found needs --found <S…>: the source it found is recorded first", {
    code: "search.found.first",
    hint: lines(
      '1. strom source add "…" --kind … --recordset … --locator … (its answer names the source: S…)',
      `2. strom search add ${[shellArg(question), ...said, "--found", "<S…>"].join(" ")}`,
      "in one batch: the source add line first, ending #s, then search add … --found @s",
    ),
  });
}

register(
  {
    path: ["search", "add"],
    summary: "Record a search — ALSO when nothing was found (negative results are results)",
    group: "analysis",
    sheet: "found: in this order — strom source add … → strom search add … --result found --found <S…> (in a batch source add … #s, then --found @s)",
    tree: true,
    writes: true,
    description:
      "Every search is recorded, the one that found nothing too. A search that found something cites what it found, so\n" +
      "the source comes first, in this order:\n" +
      '  1. strom source add "…" --kind … --recordset … --locator …   (its answer names the source: S…)\n' +
      "  2. strom search add \"…\" … --result found --found <S…>\n" +
      "In one batch: the source add line first, ending #s, then search add … --found @s. A source found later is added\n" +
      "with strom search edit <Q…> --found <S…>.\n" +
      "A search that found nothing, or not all, is told when its --pages do not cover its --years or the years around a\n" +
      "date of its task's people estimated from an age (ABT 1761 ± search.ageMargin, default 5) — the same at session close\n" +
      "and task done; recorded all the same.",
    args: [{ name: "question", description: 'what was looked for: "Baptisms Novák 1903–1907"', required: true, readAs: ["query"] }],
    options: [
      { name: "recordset", type: "string", multiple: true, value: "<B…>", description: "where (repeatable)", aliases: ["where"] },
      { name: "years", type: "string", value: "<from-to>", description: "years covered" },
      { name: "surname", type: "string", multiple: true, value: "<name>", description: "surnames looked for (repeatable)", aliases: ["surnames"], mistaken: ["about"] },
      { name: "place", type: "string", multiple: true, value: "<name>", description: "places covered (repeatable)" },
      { name: "pages", type: "string", value: "<range>", description: "images/pages covered, e.g. 95-100" },
      { name: "method", type: "string", value: "<m>", description: SEARCH_METHODS.join(", ") },
      { name: "result", type: "string", value: "<r>", description: SEARCH_RESULTS.join(", ") },
      { name: "found", type: "string", multiple: true, value: "<S…>", description: "sources found (repeatable; required with --result found)" },
      { name: "task", type: "string", value: "<T…>", description: "task this search served (default: the task of the open session) — the people it is about are the task's", mistaken: ["about"] },
      { name: "by", type: "string", value: "<who>", description: "main (default; agent is the same), reader, user" },
      { name: "note", type: "string", value: "<text>", description: "what was illegible, what is left" },
    ],
    examples: [
      'strom search add "Křty Novák 1903-1907" --recordset B0001 --years 1903-1907 --surname Novák --method page-by-page --result negative --task T0001',
      'strom source add "Křest Jana Lhotáka 1905" --kind baptism --recordset B0001 --locator "fol. 12"',
      'strom search add "Křty Lhoták 1903-1907" --recordset B0001 --years 1903-1907 --method page-by-page --result found --found S0001',
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const recordsets = csvOpt(opts.recordset).map((b) => requireRecord<RecordSet>(tree, b, "recordset").id);
      const said: string[] = [];
      const years = yearsOption(opts.years, said);
      const findings = csvOpt(opts.found).map((s) => requireRecord(tree, s, "source").id);
      const result = oneOf(opts.result, SEARCH_RESULTS, "result");
      if (result === "found" && findings.length === 0) throw foundFirst(args[0]!.trim(), opts);
      // A search made in a session served that session's task, unless it says otherwise.
      const session = currentSession(tree, ctx.env, ctx.refs);
      const task = opts.task ? requireRecord(tree, String(opts.task), "task").id : session?.task;
      // searched in vain only once what a reader found unclear there was looked at closer
      if (result === "negative") refuseNegativeOverUnclear(tree, { recordsets, pages: opts.pages === undefined ? undefined : String(opts.pages), task }, session);
      // the images it names against the years it had to cover (spec 131): said, never refused — before it is written,
      // so it is not its own measure of the years its images hold
      const coverage = searchCoverage(tree, { recordsets, scope: { ...(years ? { years } : {}), ...(opts.pages ? { pages: String(opts.pages) } : {}) }, result, task }, ctx.settings.ageMargin(tree.config));
      const s = create<Search>(
        tree,
        "search",
        {
          question: args[0]!.trim(),
          recordsets,
          scope: {
            ...(years ? { years } : {}),
            ...(csvOpt(opts.surname).length ? { surnames: csvOpt(opts.surname) } : {}),
            ...(listOpt(opts.place).length ? { places: listOpt(opts.place) } : {}),
            ...(opts.pages ? { pages: String(opts.pages) } : {}),
          },
          method: oneOf(opts.method, SEARCH_METHODS, "method"),
          result,
          findings,
          task,
          // "agent": the agent of the session, the main one (what agents type for it)
          by: opts.by === undefined || (typeof opts.by === "string" && foldText(opts.by) === "agent") ? "main" : oneOf(opts.by, ["main", "reader", "user"] as const, "by"),
          note: opts.note as string | undefined,
        },
        (id) => `+${id} search [${result}] "${truncate(args[0]!, 50)}"`,
        [...recordsets, ...findings],
      );
      return { text: lines(written(tree), ...said, ...coverage.map(coverageLine)), data: { search: s, ...(coverage.length ? { coverage } : {}) } };
    },
  },
  {
    path: ["search", "list"],
    summary: "Searches done so far (newest first)",
    group: "analysis",
    tree: true, quotes: true,
    options: [{ name: "result", type: "string", value: "<r>", description: "only this result" }, { name: "full", type: "boolean", description: "--json: whole records instead of one row each" }],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      const all = tree
        .list<Search>("search")
        .filter((s) => !opts.result || s.result === opts.result)
        .reverse();
      const page = paginate(all, ctx.limit, ctx.page);
      const rows = opts.full ? page.items : page.items.map((s) => ({ id: s.id, result: s.result, method: s.method, question: s.question, years: s.scope.years, recordsets: s.recordsets }));
      return { text: all.length ? lines(table(page.items.map(searchLine)), moreLine(page, "strom search list")) : "no searches yet", data: { total: page.total, searches: rows } };
    },
  },
  {
    path: ["search", "show"],
    summary: "One search in full",
    group: "analysis",
    tree: true, quotes: true,
    args: [{ name: "search", description: "search ID (Q0001)", required: true }],
    run(ctx, { args }) {
      const s = requireRecord<Search>(ctx.tree(), args[0]!, "search");
      const text = lines(
        `${s.id} ${s.question}`,
        `result ${s.result} · method ${s.method} · by ${bySomebody(ctx.tree(), s.by)}${s.task ? ` · task ${s.task}` : ""}`,
        `where  ${s.recordsets.join(" ") || "(no record set)"}${s.scope.pages ? ` · pages ${s.scope.pages}` : ""}`,
        `scope  ${[s.scope.years, (s.scope.surnames ?? []).join(", "), (s.scope.places ?? []).join(", ")].filter(Boolean).join(" · ") || "(unspecified)"}`,
        s.findings.length ? `found  ${s.findings.join(" ")}` : undefined,
        ...s.notes.map((n) => `note   ${n.text}`),
      );
      return { text, data: { search: s } };
    },
  },
  {
    path: ["search", "edit"],
    summary: "Correct a search: where it looked (record sets, years, pages), what it found, its result",
    group: "analysis",
    tree: true,
    writes: true,
    description:
      "Only the options given change; lists (--recordset, --surname, --place, --found) replace the old ones; --note adds a note.\n" +
      "A search is evidence — a negative one above all: changing where it looked, how, or what came out needs --reason;\n" +
      "filling in what was not recorded doesn't. A source attached by mistake: --drop-found <S…> takes it off, --no-found\n" +
      "takes off every one; a search found with no source left says what it is now (--result negative|partial|inconclusive).",
    args: [{ name: "search", description: "search ID (Q0001)", required: true }],
    options: [
      { name: "question", type: "string", value: "<text>", description: "what was looked for" },
      { name: "recordset", type: "string", multiple: true, value: "<B…>", description: "where (repeatable; replaces)", aliases: ["where"] },
      { name: "no-recordset", type: "boolean", description: "it was not in a record set (a catalog, the web): take them off" },
      { name: "years", type: "string", value: "<from-to>", description: "years covered" },
      { name: "surname", type: "string", multiple: true, value: "<name>", description: "surnames looked for (repeatable; replaces)", aliases: ["surnames"] },
      { name: "place", type: "string", multiple: true, value: "<name>", description: "places covered (repeatable; replaces)" },
      { name: "pages", type: "string", value: "<range>", description: "images/pages covered" },
      { name: "method", type: "string", value: "<m>", description: SEARCH_METHODS.join(", ") },
      { name: "result", type: "string", value: "<r>", description: SEARCH_RESULTS.join(", ") },
      { name: "found", type: "string", multiple: true, value: "<S…>", description: "sources found (repeatable; replaces)" },
      { name: "drop-found", type: "string", multiple: true, value: "<S…>", description: "take off a source attached by mistake (repeatable; with --reason)" },
      { name: "no-found", type: "boolean", description: "take off every source found (with --reason)" },
      { name: "task", type: "string", value: "<T…>", description: "task this search served" },
      { name: "note", type: "string", value: "<text>", description: "add a note" },
    ],
    examples: [
      'strom search edit Q0001 --recordset B0002 --reason "the index belongs to the other volume"',
      'strom search edit Q0001 --pages 95-100 --note "images 101-104 unreadable"',
      'strom search edit Q0003 --drop-found S0002 --reason "attached to the wrong search"',
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const was = requireRecord<Search>(tree, args[0]!, "search");
      const id = was.id;
      if (opts["no-recordset"] && csvOpt(opts.recordset).length) throw new UsageError("--recordset or --no-recordset, not both");
      // the sources found: replaced (--found), one taken off (--drop-found) or every one (--no-found) — 1114 C9: --found ""
      // read as nothing to change
      const given = { found: opts.found !== undefined, drop: csvOpt(opts["drop-found"]).length > 0, none: !!opts["no-found"] };
      if ([given.found, given.drop, given.none].filter(Boolean).length > 1) throw new UsageError("--found, --drop-found or --no-found, one of them", { code: "search.found.which" });
      if (given.found && !csvOpt(opts.found).length)
        throw new UsageError("--found names no source", {
          code: "search.found.empty",
          hint: `a source attached by mistake: strom search edit ${id} --drop-found <S…> --reason "…" (every one: --no-found)`,
        });
      const dropped = csvOpt(opts["drop-found"]).map((s) => normId(s, "source"));
      for (const s of dropped)
        if (!was.findings.includes(s))
          throw new UsageError(`${id} has no source found ${s}`, { code: "search.found.not", hint: was.findings.length ? `its sources found: ${was.findings.join(" ")}` : `strom search show ${id}` });
      const findings = given.found ? csvOpt(opts.found).map((s) => requireRecord(tree, s, "source").id) : given.drop ? was.findings.filter((s) => !dropped.includes(s)) : given.none ? [] : undefined;
      const said: string[] = [];
      const years = yearsOption(opts.years, said);
      const scope: Search["scope"] = {
        ...(years ? { years } : {}),
        ...(csvOpt(opts.surname).length ? { surnames: csvOpt(opts.surname) } : {}),
        ...(listOpt(opts.place).length ? { places: listOpt(opts.place) } : {}),
        ...(opts.pages ? { pages: String(opts.pages) } : {}),
      };
      const change: Partial<Search> = {
        ...(typeof opts.question === "string" && opts.question.trim() ? { question: opts.question.trim() } : {}),
        ...(csvOpt(opts.recordset).length ? { recordsets: csvOpt(opts.recordset).map((b) => requireRecord<RecordSet>(tree, b, "recordset").id) } : {}),
        ...(opts["no-recordset"] ? { recordsets: [] } : {}),
        ...(opts.method !== undefined ? { method: oneOf(opts.method, SEARCH_METHODS, "method") } : {}),
        ...(opts.result !== undefined ? { result: oneOf(opts.result, SEARCH_RESULTS, "result") } : {}),
        ...(findings ? { findings } : {}),
        ...(opts.task ? { task: requireRecord(tree, String(opts.task), "task").id } : {}),
      };
      const note = typeof opts.note === "string" && opts.note.trim() ? makeNotes(tree, opts.note) : undefined;
      const fields = [...Object.keys(change), ...Object.keys(scope), ...(note ? ["note"] : [])];
      if (!fields.length) throw new UsageError("nothing to change", { hint: `strom help search edit` });
      const reason = typeof opts.reason === "string" && opts.reason.trim() ? opts.reason.trim() : undefined;
      const s = update<Search>(
        tree,
        id,
        "search",
        (cur) => {
          // found with nothing left: what it is now is said in the same command (a found search cites what it found)
          if ((given.drop || given.none) && (change.result ?? cur.result) === "found" && !change.findings!.length) {
            const taken = given.none ? "--no-found" : dropped.map((s) => `--drop-found ${s}`).join(" ");
            throw new UsageError(`${id} would be found with no source left: say what it is now`, {
              code: "search.found.none",
              params: { search: id },
              hint: `strom search edit ${id} ${taken} --result negative|partial|inconclusive --reason "…" — or --found <S…>: the source it did find`,
            });
          }
          // What was recorded as searched is evidence: overwriting it needs a reason, filling it in doesn't.
          const was: Record<string, unknown> = { recordsets: cur.recordsets, method: cur.method, result: cur.result, findings: cur.findings, ...cur.scope };
          const now: Record<string, unknown> = { ...change, ...scope };
          const overwritten = ["recordsets", "method", "result", "findings", "years", "surnames", "places", "pages"].filter((k) => {
            const old = was[k];
            const empty = old === undefined || (Array.isArray(old) && old.length === 0);
            return k in now && !empty && JSON.stringify(old) !== JSON.stringify(now[k]);
          });
          if (overwritten.length && !reason)
            throw new UsageError(`changing ${overwritten.join(", ")} of ${id} needs --reason`, { hint: 'a search is evidence: e.g. --reason "the index belongs to the other volume"' });
          const next: Search = { ...cur, ...change, scope: { ...cur.scope, ...scope }, ...(note ? { notes: [...cur.notes, ...note] } : {}) };
          if (next.result === "found" && next.findings.length === 0) throw new UsageError("result found needs --found <S…>", { hint: FOUND_FIRST });
          // made a negative, or its range changed: what a reader found unclear there is looked at closer first
          if (next.result === "negative" && (cur.result !== "negative" || "recordsets" in change || "pages" in scope))
            refuseNegativeOverUnclear(tree, { recordsets: next.recordsets, pages: next.scope.pages, task: next.task }, currentSession(tree, ctx.env, ctx.refs));
          return next;
        },
        { op: "search.edit", summary: `${id} ${fields.join(", ")}`, reason, targets: [...(change.recordsets ?? []), ...(change.findings ?? [])] },
      );
      // as at search add (spec 131): the images it names now against the years it had to cover, itself left out of the measure
      const coverage = searchCoverage(tree, s, ctx.settings.ageMargin(tree.config));
      return { text: lines(written(tree), ...said, ...coverage.map(coverageLine)), data: { search: s, ...(coverage.length ? { coverage } : {}) } };
    },
  },
  {
    path: ["searched"],
    summary: "Has anyone looked there already? (by record set, person, task, place or surname)",
    group: "analysis",
    tree: true, quotes: true,
    description: "Check this BEFORE searching: repeating a finished search is the most common waste.",
    args: [{ name: "what", description: "B0001, P0001, T0001, a place name or a surname", required: true, unless: ["surname", "task"] }],
    options: [
      { name: "years", type: "string", value: "<from-to>", description: "only searches overlapping these years" },
      { name: "surname", type: "string", multiple: true, value: "<name>", description: "only searches for this surname (repeatable: any of them; diacritics optional)", aliases: ["surnames"] },
      { name: "task", type: "string", value: "<T…>", description: "only searches done for this task" },
      { name: "full", type: "boolean", description: `every search in the text (else a page: --limit, at most ${LIST_PAGE_MAX}; --json always all)` },
    ],
    examples: ["strom searched B0001 --years 1903-1907", "strom searched Novák", "strom searched P0001", "strom searched B0001 --surname Novák --task T0001"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const surnames = csvOpt(opts.surname).map((x) => x.trim()).filter(Boolean);
      const task = typeof opts.task === "string" ? requireRecord(tree, opts.task, "task").id : undefined;
      // a surname's forms: the language's and the groups the user made one family (core/surnames.ts)
      const sameFamilyName = sameFamily(tree);
      const bySurname = (s: Search) => !surnames.length || (s.scope.surnames ?? []).some((x) => surnames.some((y) => foldText(x) === foldText(y) || sameFamilyName(x, y)));
      const byTask = (s: Search) => !task || s.task === task;
      const q = (args[0] ?? "").trim();
      const id = normId(q);
      let match: (s: Search) => boolean;
      let what = q;
      if (!q) {
        what = [...(surnames.length ? [surnames.join(", ")] : []), ...(task ? [task] : [])].join(" · ");
        match = () => true;
      } else if (typeOfId(id) === "task") {
        what = requireRecord(tree, id, "task").id;
        match = (s) => s.task === what;
      } else if (typeOfId(id) === "recordset") {
        what = requireRecord(tree, id, "recordset").id;
        match = (s) => s.recordsets.includes(id);
      }
      else if (typeOfId(id) === "person") {
        const p = resolvePerson(tree, id);
        const surs = p.names.map((n) => n.surname).filter(Boolean);
        what = `${p.id} ${displayName(p)}`;
        match = (s) => (s.scope.surnames ?? []).some((x) => surs.some((y) => sameFamilyName(x, y))) || (!!s.task && tree.get<{ subject?: string[] } & AnyRecord>(s.task) !== undefined && ((tree.get(s.task) as { subject?: string[] }).subject ?? []).includes(p.id));
      } else {
        const key = foldText(q);
        match = (s) =>
          (s.scope.surnames ?? []).some((x) => foldText(x) === key || sameFamilyName(x, q)) ||
          (s.scope.places ?? []).some((x) => foldText(x).includes(key)) ||
          foldText(s.question).includes(key) ||
          s.recordsets.some((b) => {
            const r = tree.get<RecordSet>(b);
            return !!r && (foldText(r.title).includes(key) || r.places.some((pl) => foldText(pl).includes(key)));
          });
      }
      const said: string[] = [];
      const years = yearsOption(opts.years, said);
      const hits = tree.list<Search>("search").filter((s) => match(s) && bySurname(s) && byTask(s) && yearsOverlap(s.scope.years, years));
      if (q) what = [what, ...(surnames.length ? [`surname ${surnames.join(", ")}`] : []), ...(task ? [`for ${task}`] : [])].join(" · ");
      const negative = hits.filter((s) => s.result === "negative").length;
      // a negative of an index is the index's: the book itself not searched in vain by it
      const ofIndex = hits.filter((s) => s.result === "negative" && s.method === "index").length;
      // a page at most (N0988, N1000, N1006, N1012: 200 searches of a surname, 33 kB — kept in a file the agent may not
      // read): its filters said first, the rest by --page, or all by --full; --json gives them all
      const page = opts.full ? paginate(hits, Math.max(1, hits.length), 1) : paginate(hits, Math.min(ctx.limit, LIST_PAGE_MAX), ctx.page);
      const command = ["strom searched", ...(q ? [shellArg(q)] : []), ...surnames.map((x) => `--surname ${shellArg(x)}`), ...(task ? [`--task ${task}`] : []), ...(typeof opts.years === "string" ? [`--years ${shellArg(opts.years)}`] : [])].join(" ");
      const narrow =
        page.items.length < hits.length
          ? narrowLine(counted(hits.length, "search", "searches"), command, [opts.years === undefined && "--years <from-to>", !surnames.length && "--surname <name>", !task && "--task <T…>"], "--full")
          : undefined;
      const text = hits.length
        ? lines(
            `${counted(hits.length, "search", "searches")} for ${what}${years ? ` in ${years}` : ""} — ${negative} negative${ofIndex ? ` (${ofIndex} in an index only — not the book searched in vain)` : ""}, ${hits.length - negative} with results`,
            narrow,
            table(page.items.map(searchLine)),
            moreLine(page, command),
          )
        : `nothing searched yet for ${what}${years ? ` in ${years}` : ""}`;
      return { text: lines(text, ...said), data: { searches: hits } };
    },
  },
);

// ── conflicts and hypotheses ───────────────────────────────────────────────

/** "A: claim", "B : claim", "3: claim" — one letter or a number before the colon; "Jan: …" is a claim, not a letter. */
const VARIANT_LABEL = /^(\p{L}|\p{N}{1,2})\s*:\s*(.+)$/su;

/**
 * A note strom wrote when a conflict was decided again (`strom conflict resolve`, kept in English in the record), as
 * the person reads it in the research's language (found: "earlier decided by the user (the research's value): …" in a
 * Czech research); any other note as it is.
 */
/** An open proposal of an agent: whose its value now is, in words ("an agent's proposal · now the user's value"). */
function proposalState(tree: Tree, lang: string, c: Conflict): string | undefined {
  if (!c.proposal || c.state !== "open") return undefined;
  // whose the value is now, as it is now (found by the verification of 066 U3: "now from the imported family tree"
  // after the person had written their own) — or that it changed since the proposal
  const now = proposalNow(tree, c, lang);
  return `${proposedBy(tree, lang, c)} · ${ui(lang, now?.stale ? "ui.conflict.proposal.stale" : nowKey(now?.kind ?? c.proposal.kind))}`;
}

/** Whose proposal it is: an agent's, or of the one a task was handed over to (spec 201). */
function proposedBy(tree: Tree, lang: string, c: Conflict): string {
  const of = c.proposal?.handover;
  const handed = of === undefined ? undefined : tree.list<Task>("task").flatMap((t) => t.handovers ?? []).find((h) => h.id === of);
  return handed ? ui(lang, "ui.conflict.proposal.handed", { from: handed.to }) : ui(lang, "ui.conflict.proposal");
}

/** Whose a proposal's value is now, in words ("now the user's value"). */
const nowKey = (kind: "user" | "import" | "research"): UIKey => (kind === "user" ? "ui.conflict.proposal.user" : kind === "import" ? "ui.conflict.proposal.import" : "ui.conflict.proposal.research");

/** The reasoning of a decision as the person reads it: a proposal settled by itself in the research's language. */
function reasoningWords(lang: string, text: string | undefined): string {
  const m = text?.startsWith(SETTLED) ? /^[^(]*\(([^,)]+)/u.exec(text) : null;
  return m ? ui(lang, "ui.conflict.proposal.settled", { ref: m[1]! }) : (text ?? "");
}

function decisionNote(lang: string, text: string): string {
  const earlier = /^earlier decided(?: by the (user|agent))?(?: \(the (user's|research's) value\))?: (.*?) — (.*)$/su.exec(text);
  if (earlier) {
    const [, by, value, resolution, reasoning] = earlier;
    const side = value ? ` (${ui(lang, value === "user's" ? "ui.conflict.earlier.side.user" : "ui.conflict.earlier.side.research")})` : "";
    return ui(lang, by === "user" ? "ui.conflict.earlier.user" : by === "agent" ? "ui.conflict.earlier.agent" : "ui.conflict.earlier", { side, resolution: resolution!, reasoning: reasoning! });
  }
  const again = /^decided again on ((?:S\d+(?:, )?)+): (.*)$/su.exec(text);
  return again ? ui(lang, "ui.conflict.again", { sources: again[1]!, reason: again[2]! }) : text;
}

register(
  {
    path: ["conflict", "add"],
    summary: "Record that sources disagree (never silently pick one)",
    group: "analysis",
    tree: true,
    writes: true,
    args: [{ name: "title", description: 'e.g. "Birth year of Antonín: 1811 or 1813?"', required: true }],
    options: [
      { name: "about", type: "string", multiple: true, value: "<who>", description: "person/record concerned (repeatable)" },
      { name: "claim", type: "string", multiple: true, value: "<S…: value>", description: 'a claim, e.g. "S0027: aged 27 at marriage 1839" (repeat for each; in a batch "@s: …" cites the source of the line ending #s)' },
      { name: "fact", type: "string", value: "<TAG>", description: "the fact it is about, by its GEDCOM tag: BIRT, DEAT, BAPM, BURI, MARR, NAME, SEX… (the Strom app shows it there)" },
      { name: "note", type: "string", value: "<text>", description: "short note" },
    ],
    examples: ['strom conflict add "Rok narození Josefa" --about P0002 --fact BIRT --claim "S0001: 27 let při sňatku 1839" --claim "S0002: 70 let při úmrtí 1883"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const claims = listOpt(opts.claim).map((c) => {
        // the source by its ID ("S0012: …"; "@S0012: …" names it too)
        const m = /^\s*@?\s*([Ss]\d+)\s*:\s*(.+)$/su.exec(c);
        if (m) return { source: requireRecord(tree, m[1]!, "source").id, value: m[2]!.trim() };
        // a batch's label no line of a batch put an ID in its place (found: "@s: …" kept as the claim, its source not
        // cited, the raw "@s:" in the Strom app and the GEDCOM) — never kept: said, with the way
        const lead = leadingLabel(c);
        if (lead)
          throw new UsageError(`--claim "${truncate(c.trim(), 60)}": @${lead.label} is no source — a label stands for a record only inside one batch, on a line after the one ending #${lead.label}`, {
            hint: `give the source's ID: --claim "S…: ${truncate(lead.rest.trim(), 40)}" (strom source list) — or in one batch: source add … #${lead.label}, then conflict add … --claim "@${lead.label}: …"`,
            code: "conflict.claim-label",
            params: { label: lead.label },
          });
        return { value: c.trim() };
      });
      if (claims.length < 2) throw new UsageError("a conflict needs at least two --claim", { hint: '--claim "S0027: 27 years" --claim "S0031: 70 years"' });
      const subject = anyRefs(tree, listOpt(opts.about));
      if (!subject.length) throw new UsageError("--about is required");
      const fact = typeof opts.fact === "string" ? opts.fact.trim().toUpperCase() : undefined;
      if (fact !== undefined && !/^(?:[A-Z]{3,4}|_[A-Z]{2,6})$/.test(fact)) throw new UsageError(`--fact is a GEDCOM tag (BIRT, DEAT, NAME, SEX…), not "${opts.fact}"`);
      // the user decided this fact (in the Strom app, at a terminal): an agent opens it again only on a source that
      // decision did not weigh, with a reason — never because it reads the same record again
      if (fact && tree.actor !== "user") {
        const reason = typeof opts.reason === "string" && opts.reason.trim() ? opts.reason.trim() : undefined;
        for (const d of tree.list<Conflict>("conflict").filter((c) => c.state === "resolved" && c.decidedBy === "user" && c.fact === fact && c.subject.some((s) => subject.includes(s)))) {
          const weighed = weighedSources(tree, d);
          const fresh = claims.map((c) => c.source).filter((s): s is string => !!s && !weighed.has(s));
          if (!fresh.length || !reason)
            throw new UsageError(`the user decided ${fact} of ${d.subject.join(", ")} in ${d.id}: "${truncate(d.resolution ?? "", 80)}" — an agent opens it again only on a source that decision did not weigh, with --reason`, {
              hint: `strom conflict show ${d.id}; a new record: strom conflict add … --claim "S…: …" --reason "<what it shows>" — or ask the user`,
              code: "conflict.user-decided",
              params: { id: d.id, resolution: d.resolution ?? "" },
            });
        }
      }
      const x = create<Conflict>(tree, "conflict", { title: args[0]!.trim(), ...(fact ? { fact } : {}), subject, claims, state: "open", note: opts.note as string | undefined }, (id) => `+${id} conflict "${truncate(args[0]!, 60)}"`, subject);
      return { text: written(tree), data: { conflict: x } };
    },
  },
  {
    path: ["conflict", "resolve"],
    summary: "Resolve a conflict with the reasoning",
    group: "analysis",
    tree: true,
    writes: true,
    description:
      "A decided conflict is decided again only with --reason (the earlier decision is kept in a note). One the user decided " +
      "(in the Strom app, or at a terminal) stands: an agent decides it again only on a source the decision did not weigh " +
      "(--source S…) and with --reason; a side once taken is not taken again — change the facts with the fact commands — " +
      "except whether a person stays in the tree (PERSON): the other side, with --reason, puts them back or takes them away. " +
      "An open conflict of the user's edit: an agent only once the user left it so (strom conflict leave).",
    args: [{ name: "conflict", description: "conflict ID (X0001)", required: true }],
    options: [
      { name: "resolution", type: "string", value: "<text>", description: "the conclusion (with --take: the value taken, by default)" },
      { name: "reasoning", type: "string", value: "<text>", description: "why — which evidence outweighs which" },
      { name: "take", type: "string", value: "<user|research>", description: "a conflict of the user's edit in the Strom app: whose value the fact keeps — the user's is written into it" },
      { name: "source", type: "string", multiple: true, value: "<S…>", description: "deciding again what the user decided: the new source it rests on (one none of its claims names)" },
      { name: "from-app", type: "boolean", description: "the side picked in the Strom app's link" },
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "conflict");
      const c0 = requireRecord<Conflict>(tree, id, "conflict");
      const take = opts.take === undefined ? undefined : String(opts.take).toLowerCase();
      if (take !== undefined && take !== "user" && take !== "research") throw new UsageError(`--take is user or research, not "${opts.take}"`, { code: "conflict.take", params: { take: String(opts.take) } });
      // a conflict of the user's edit in the Strom app: a fact's, a child's parents, a name's or a sex's
      const ofEdit = isEditConflict(c0);
      if (take && !ofEdit) throw new UsageError(`${id} is no conflict of an edit in the Strom app: write what you conclude with the commands that change facts, then resolve it with --resolution`, { hint: `strom conflict show ${id}`, code: "conflict.no-edit", params: { id } });
      // the conclusion naming one side's value exactly: that side taken (found on Mac: "tesař" resolved, the fact left
      // "kovář", the app then showing kovář in silence)
      const user = claimOf(c0, "user");
      const research = claimOf(c0, "research");
      // …with the source it rests on after it, as the decide link of the Strom app writes it: "4 MAR 1885 (S0004)"
      // (found: the user's value picked there closed the conflict and wrote nothing)
      const said = opts.resolution ? foldText(String(opts.resolution).replace(/\s*\((?:[Ss]\d+(?:\s*,\s*[Ss]\d+)*)\)\s*$/u, "")).trim() : undefined;
      // (as strom compares it, or in words as the person reads it)
      const names = (c: typeof user) => (c ? [c.value, claimText(tree, c0, c)].map((v) => foldText(v).trim()) : []);
      const side = (take as "user" | "research" | undefined) ?? (ofEdit && said ? (names(user).includes(said) ? "user" : names(research).includes(said) ? "research" : undefined) : undefined);
      // the decision the Strom app shows: the side's value in the research's language
      const resolution = opts.resolution ? String(opts.resolution) : side === "user" && user ? claimText(tree, c0, user) : side === "research" && research ? claimText(tree, c0, research) : undefined;
      // what is missing, said exactly (found on Mac: "--resolution and --reasoning" where --take gave the one)
      if (!resolution && !opts.reasoning)
        throw new UsageError("--resolution and --reasoning are required", ofEdit ? { hint: `or take a side: strom conflict resolve ${id} --take user|research --reasoning "<why>"`, code: "conflict.needs-side", params: { id } } : { code: "conflict.needs" });
      if (!opts.reasoning) throw new UsageError("--reasoning is required", { hint: `strom conflict resolve ${id} … --reasoning "<why>"`, code: "conflict.needs-reasoning", params: { id } });
      if (!resolution) throw new UsageError("--resolution is required", { ...(ofEdit ? { hint: `or take a side: strom conflict resolve ${id} --take user|research` } : {}), code: "conflict.needs-resolution", params: { id } });
      const reason = typeof opts.reason === "string" && opts.reason.trim() ? opts.reason.trim() : undefined;
      const sources = listOpt(opts.source).map((s) => requireRecord(tree, s, "source").id);
      // who decides: the user (in the Strom app through the bridge, or at a terminal), else an agent
      const by: "user" | "agent" = tree.actor === "user" ? "user" : "agent";
      const inApp = ctx.env.STROM_FOR_APP === "1" || (by === "user" && opts["from-app"] === true);
      // decided on a device of the home network (the gateway names it): which, kept with the decision (spec 174 U3)
      const via = inApp && viaTaken(ctx.env) ? viaDevice(ctx.env) : undefined;
      let did: string | undefined;
      let again: Conflict | undefined;
      const x = tree.withTreeLock(() => {
        // read afresh under the lock: decided meanwhile (another strom, the app) — never decided over in silence
        const now = tree.get<Conflict>(id)!;
        // the user's own edit against the research: the user's to decide, never an agent's — unless the user left it to
        // the agent (found: nothing kept an agent from closing it)
        if (now.state === "open" && by === "agent" && isEditConflict(now) && !now.leftToAgent && now.proposal)
          throw new UsageError(`${id} is a proposal to change ${proposalKind(tree, now) === "user" ? "the user's value" : "a value of an imported family tree"}: the user decides it (the app, or strom → What waits) — an agent only when the user leaves it to the agent`, {
            hint: `tell the user: ${id} waits for their decision`,
            code: "conflict.users",
            params: { id },
          });
        if (now.state === "open" && by === "agent" && isEditConflict(now) && !now.leftToAgent)
          throw new UsageError(`${id} is a conflict of the user's own edit in the Strom app: the user decides it (the app, or strom → What waits) — an agent only when the user leaves it to the agent`, {
            hint: `tell the user: ${id} waits for their decision`,
            code: "conflict.users",
            params: { id },
          });
        if (now.state === "resolved") {
          againAllowed(tree, now, { reason, sources, by, side });
          again = now;
        }
        if (side) did = takeSide(tree, now, side, String(opts.reasoning));
        const earlier = again ? [makeNote(tree, truncate(earlierDecision(again), 480))] : [];
        const newer = again && sources.length ? [makeNote(tree, truncate(`decided again on ${sources.join(", ")}: ${reason}`, 480))] : [];
        return update<Conflict>(
          tree,
          id,
          "conflict",
          (c) => {
            // decided (again): a mark of review of a source deleted goes (spec 117 K1.7)
            const { taken: _t, decidedIn: _i, decidedVia: _v, review: _r, ...rest } = c;
            return { ...rest, state: "resolved", resolution, reasoning: String(opts.reasoning), decidedBy: by, ...(inApp ? { decidedIn: "app" as const } : {}), ...(inApp && via ? { decidedVia: via } : {}), decidedAt: new Date().toISOString(), ...(side ? { taken: side } : {}), notes: [...c.notes, ...earlier, ...newer] };
          },
          {
            op: "conflict.resolve",
            // the reasoning of this decision in its operation: the history says each decision with its own, never the
            // last one's (found: four decisions of a person's place in the tree, each with the fourth's reasoning)
            summary: `${id} ${again ? "decided again" : "resolved"}${side ? ` — the ${side === "user" ? "user's edit" : "research's"} taken` : ""}${inApp ? " in the Strom app" : ""}; why: ${truncate(String(opts.reasoning), 300)}`,
            ...(reason ? { reason } : {}),
          },
        );
      });
      // what was saved, in the research's language — the user's decision, whoever typed it (found on Mac: "X0001
      // resolved — the user's edit taken" in a Czech research, through an agent); a conclusion of neither side leaves
      // the fact as it was — said, with how to take the user's
      const shown = lines(...changeLines(tree, tree.written, "", tree.lang).map((l) => l.text));
      const left = c0.edit && !side ? ui(tree.lang, "ui.conflict.left", { fact: c0.edit.event, value: research ? claimText(tree, c0, research) : "?", id }) : undefined;
      // the value chosen the fact does not hold: how to write it (spec 196 §G.5)
      const offer = applyOffer(tree, x);
      const apply = offer ? ui(tree.lang, "ui.conflict.apply.offer", { ...offer, id }) : undefined;
      return { text: lines(shown, left, apply, stillOpen(tree, id)), data: { conflict: x, ...(side ? { taken: side } : {}), ...(did ? { written: did } : {}), ...(offer ? { apply: offer } : {}) } };
    },
  },
  {
    path: ["conflict", "leave"],
    summary: "Leave a conflict of the user's edit to the agent to decide (the person's own)",
    group: "analysis",
    tree: true,
    writes: true,
    person: "Leaving a conflict of the user's own edit to the agent is the user's choice: the Strom app's link, never an agent",
    description: "What the Strom app's \"Leave it to the agent\" writes before the conversation about it: from then on an agent may decide it (strom conflict resolve).",
    args: [{ name: "conflict", description: "conflict ID (X0001)", required: true }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "conflict");
      const c0 = requireRecord<Conflict>(tree, id, "conflict");
      if (c0.state !== "open") throw new UsageError(`${id} is decided already`, { code: "conflict.decided", params: { id } });
      if (!isEditConflict(c0)) throw new UsageError(`${id} is no conflict of an edit in the Strom app: an agent decides it anyway`, { code: "conflict.no-edit", params: { id } });
      if (c0.leftToAgent) return { text: `${id}: left to the agent already`, data: { conflict: c0 } };
      const x = update<Conflict>(tree, id, "conflict", (c) => ({ ...c, leftToAgent: new Date().toISOString() }), { op: "conflict.leave", summary: `${id} left to the agent by the user` });
      return { text: written(tree), data: { conflict: x } };
    },
  },
  {
    path: ["conflict", "keep"],
    summary: "A decision stands though a source it stood on was deleted: its mark of review taken off (the person's own)",
    group: "analysis",
    tree: true,
    writes: true,
    person: "Whether a decision stands without the source the person deleted is the person's judgment: the Strom app or their terminal, never an agent",
    description:
      "A conflict that stood on a source the person deleted (strom source retract) is marked for review, its state kept.\n" +
      "Deciding it (again) takes the mark off; for a decided one this says the decision stands as it is. Refused for an\n" +
      "open conflict or one with no mark (conflict.notMarked). An agent may tell the person of the mark, never take it off.",
    args: [{ name: "conflicts", description: "conflict IDs (X0001 …)", required: true, variadic: true }],
    examples: ["strom conflict keep X0001"],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const kept = args.map((a) => keepConflict(tree, a).id);
      return { text: written(tree), data: kept.length === 1 ? { conflict: kept[0]!, conflicts: kept } : { conflicts: kept } };
    },
  },
  {
    path: ["conflict", "apply"],
    summary: "Write the value a decided conflict chose into the fact: its date or place (the person's own)",
    group: "analysis",
    tree: true,
    writes: true,
    person: "Writing a decision's value into the person's fact is the person's act: the Strom app or their terminal, never an agent",
    description:
      "A decided conflict of an event of a person or a couple whose conclusion is a date or a place (the Strom file's\n" +
      "_STROM_VALUE): that value written into the fact's date or place as the person's, citing the source of the claim\n" +
      "picked; the old value stays in the fact's history. Another record of the fact that holds the value now (a second\n" +
      "birth, the Strom app's alternative record) is retracted with the reason, its citations the fact's — nothing\n" +
      "deleted. --value and --expect: the value and the fact as the person saw them; either different now refuses\n" +
      "(conflict.changed). Refused: no conflict or fact (conflict.no-match), open (conflict.open), a conclusion that is\n" +
      "no date or place (conflict.no-value). The fact holding the value already: nothing changed.",
    args: [{ name: "conflict", description: "conflict ID (X0001)", required: true }],
    options: [
      { name: "value", type: "string", value: "<value>", description: "the value the decision chose, as the person saw it (refused if it chose another now)" },
      { name: "expect", type: "string", value: "<value>", description: "the fact's date or place as the person saw it (refused if it holds another now)" },
      { name: "from-app", type: "boolean", description: "asked by the Strom app's offer (confirmed in the terminal)" },
    ],
    examples: ["strom conflict apply X0002"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (opts["from-app"] === true && tree.actor === "user") tree.from = "app";
      const x = applyConflict(tree, args[0]!, { value: typeof opts.value === "string" ? opts.value : undefined, expect: typeof opts.expect === "string" ? opts.expect : undefined });
      const text = x.changed ? written(tree) : ui(tree.lang, "ui.conflict.apply.same", { event: x.event, value: x.value });
      return { text, data: x as unknown as Record<string, unknown> };
    },
  },
  {
    path: ["conflict", "list"],
    summary: "Conflicts between sources",
    group: "analysis",
    tree: true, quotes: true,
    description:
      "--about: only the conflicts about one person, hypothesis or source (also a family F… or a fact E…) — a person's\n" +
      "own facts and families count, a source counts where a claim or the user's edit cites it, a hypothesis through\n" +
      "the people and families it is about or its variants would connect.",
    options: [
      { name: "all", type: "boolean", description: "include resolved" },
      { name: "about", type: "string", value: "<P…|H…|S…>", description: "only the conflicts about this person, hypothesis or source (also F…, E…)" },
    ],
    examples: ["strom conflict list", "strom conflict list --about P0001", "strom conflict list --about S0002 --all --json"],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      const about = typeof opts.about === "string" ? anyRefs(tree, [opts.about])[0]! : undefined;
      const concerns = about ? conflictConcerns(tree, about) : undefined;
      const all = tree.list<Conflict>("conflict").filter((c) => (opts.all || c.state === "open") && (!concerns || concerns(c)));
      // an agent's proposals told apart: whose the value now is, and how the person takes or declines one
      const proposals = all.filter((c) => c.proposal && c.state === "open" && !staleProposal(tree, c));
      const stale = all.filter((c) => c.proposal && c.state === "open" && !!staleProposal(tree, c));
      const rows = all.map((c) => [c.id, proposalState(tree, tree.lang, c) ?? ui(tree.lang, c.state === "resolved" ? "ui.conflict.state.resolved" : "ui.conflict.state.open"), truncate(conflictTitle(tree, c), 60), c.subject.join(" ")]);
      return {
        text: all.length ? lines(
              table(rows),
              proposals.length ? ui(tree.lang, "ui.conflict.proposal.how", { id: proposals.length === 1 ? proposals[0]!.id : "X…" }) : undefined,
              stale.length ? ui(tree.lang, "ui.conflict.proposal.stale.how", { id: stale.length === 1 ? stale[0]!.id : "X…" }) : undefined,
            ) : ui(tree.lang, opts.all ? "ui.conflict.none.all" : "ui.conflict.none"),
        data: { ...(about ? { about } : {}), conflicts: all },
      };
    },
  },
  {
    path: ["conflict", "show"],
    summary: "One conflict with its claims",
    group: "analysis",
    tree: true, quotes: true,
    args: [{ name: "conflict", description: "conflict ID", required: true }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const c = requireRecord<Conflict>(tree, args[0]!, "conflict");
      // the person reads it in the research's language (found on Mac: "about", "claim" in a Czech research)
      const t = (k: UIKey) => ui(tree.lang, k);
      // a sex in words, as its title says it (found on Mac: "U", "F" under "Pohlaví — neznámé × žena")
      const value = (v: string) => (c.fact === "SEX" && /^[MFU]$/.test(v) ? t(v === "U" ? "ui.conflict.sex.U" : (`ui.show.sex.${v}` as UIKey)) : v);
      const state = t(c.state === "resolved" ? "ui.conflict.state.resolved" : "ui.conflict.state.open");
      // an agent's proposal: the value now and whose it is first, the value proposed after it, how to take or decline it
      const pr = c.proposal;
      const claimLine = (label: string, cl: Conflict["claims"][number], bare = false) => {
        const source = bare ? undefined : settledClaim(tree, c, cl).source;
        return `${label}  ${source ? `${source}: ` : ""}${value(claimText(tree, c, cl))}`;
      };
      // an open proposal: the value as it is now and whose it is now (found by the verification of 066 U3: the value and
      // its origin as they were when it was proposed, the person's newer value nowhere) — changed since: said so
      const now = pr && c.state === "open" ? proposalNow(tree, c, tree.lang) : undefined;
      const kind = now?.kind ?? pr?.kind ?? "import";
      const claims = pr
        ? [
            c.claims[0] ? claimLine(t(nowKey(kind)), c.claims[0], kind !== "import" || !!now?.stale) : undefined,
            now?.stale ? `${t("ui.conflict.proposal.was")}  ${value(now.was)}` : undefined,
            c.claims[1] ? claimLine(t("ui.conflict.proposal.new"), c.claims[1]) : undefined,
            ...c.claims.slice(2).map((cl) => claimLine(t("ui.conflict.claim"), cl)),
          ]
        : c.claims.map((cl) => claimLine(t("ui.conflict.claim"), cl));
      return {
        text: lines(
          `${c.id} ${conflictTitle(tree, c)}  [${pr ? `${state} · ${proposedBy(tree, tree.lang, c)}` : state}]`,
          `${t("ui.conflict.about")}  ${c.subject.join(" ")}`,
          // two sends of the Strom app (spec 094 K2.2): named by their devices
          sentDevices(tree.lang, c) ? ui(tree.lang, "ui.conflict.sent", sentDevices(tree.lang, c)!) : undefined,
          taskLines(tree, c.id),
          ...claims,
          c.weighed && c.state === "open" && !isArchive(tree) ? weighedLine(tree.lang, c.weighed) : undefined,
          c.resolution ? `\n${t("ui.conflict.resolution")}  ${c.resolution}${decidedWhere(tree, c)}\n${t("ui.conflict.reasoning")}  ${reasoningWords(tree.lang, c.reasoning)}` : undefined,
          ...c.notes.map((n) => `${t("ui.conflict.note")}  ${decisionNote(tree.lang, pr ? reasonWords(tree, tree.lang, n.text) : n.text)}`),
          pr && c.state === "open" ? `\n${ui(tree.lang, now?.stale ? "ui.conflict.proposal.stale.how" : "ui.conflict.proposal.how", { id: c.id })}` : undefined,
        ),
        data: { conflict: c, ...(now ? { now: { value: now.value, kind: now.kind, stale: now.stale } } : {}) },
      };
    },
  },
  {
    path: ["hypothesis", "add"],
    summary: "Record competing explanations (A/B/C) with support and objections",
    group: "analysis",
    tree: true,
    writes: true,
    description: 'The question and each claim name the people of the tree by name with the ID ("Jan Lhoták (P0001)"), never the ID alone: the user decides by reading them.',
    args: [{ name: "question", description: 'e.g. "Who was the father of Marie?"', required: true }],
    options: [
      { name: "about", type: "string", multiple: true, value: "<who>", description: "person/record concerned (repeatable)" },
      { name: "variant", type: "string", multiple: true, value: "<A: claim>", description: 'a variant, e.g. "A: the son of Jan Lhoták (P0001)" — a person of the tree by name with the ID (repeat)' },
      { name: "note", type: "string", value: "<text>", description: "short note" },
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      // the letters given first; a variant without one gets the next free letter — never one twice
      const given = listOpt(opts.variant).map((v) => ({ m: VARIANT_LABEL.exec(v.trim()), v }));
      const used = given.flatMap(({ m }) => (m ? [m[1]!.toUpperCase()] : []));
      const twice = used.find((l, i) => used.indexOf(l) !== i);
      if (twice) throw new UsageError(`variant ${twice} given twice: a letter is one variant's`, { hint: 'leave the letters out and strom gives them: --variant "<claim>" --variant "<claim>"' });
      const variants = given.map(({ m, v }) => {
        const label = m ? m[1]!.toUpperCase() : nextLabel(used);
        if (!m) used.push(label);
        return { label, claim: (m ? m[2]! : v).trim(), support: [], against: [] };
      });
      if (variants.length < 2) throw new UsageError("a hypothesis needs at least two --variant");
      const subject = anyRefs(tree, listOpt(opts.about));
      if (!subject.length) throw new UsageError("--about is required");
      const h = create<Hypothesis>(tree, "hypothesis", { question: args[0]!.trim(), subject, variants, state: "open", note: opts.note as string | undefined }, (id) => `+${id} hypothesis "${truncate(args[0]!, 60)}"`, subject);
      // a variant that names people by ID: what it would connect, said so the Strom app shows it
      const hints = linkHints(tree, h, h.variants.map((v) => v.label));
      return { text: lines(written(tree), ...hints), data: { hypothesis: h, ...(hints.length ? { linkHints: hints } : {}) } };
    },
  },
  {
    path: ["hypothesis", "argue"],
    summary: "Add support for or an objection to one variant",
    group: "analysis",
    tree: true,
    writes: true,
    args: [
      { name: "hypothesis", description: "hypothesis ID (H0001)", required: true },
      { name: "variant", description: "variant label, e.g. A", required: true },
    ],
    options: [
      { name: "for", type: "string", value: "<text>", description: "supporting evidence (cite S… inside)" },
      { name: "against", type: "string", value: "<text>", description: "objection" },
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (!opts.for && !opts.against) throw new UsageError("give --for or --against");
      const id = normId(args[0]!, "hypothesis");
      const h = update<Hypothesis>(tree, id, "hypothesis", (h) => {
        const v = h.variants.find((x) => foldText(x.label) === foldText(args[1]!));
        if (!v) throw new UsageError(`no variant ${args[1]} in ${id}`, { hint: h.variants.map((x) => x.label).join(", ") });
        if (opts.for) v.support.push(String(opts.for));
        if (opts.against) v.against.push(String(opts.against));
        return h;
      }, { op: "hypothesis.argue", summary: `${id} ${args[1]} ${opts.for ? "+for" : "+against"}` });
      return { text: written(tree), data: { hypothesis: h } };
    },
  },
  {
    path: ["hypothesis", "variant"],
    summary: "Add a variant to an open hypothesis — a new letter, never one used before",
    group: "analysis",
    tree: true,
    writes: true,
    description: "A variant's letter stays one claim's (the Strom app remembers it): a claim that changes whom it would connect is a new variant.",
    args: [
      { name: "hypothesis", description: "hypothesis ID (H0001)", required: true },
      { name: "claim", description: 'the claim, e.g. "the son of Jan Lhoták (P0001)" — a person of the tree by name with the ID (or "C: …" with its letter)', required: true },
    ],
    examples: ['strom hypothesis variant H0001 "syn Josefa z čp. 12"'],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "hypothesis");
      const m = VARIANT_LABEL.exec(args[1]!.trim());
      const claim = (m ? m[2]! : args[1]!).trim();
      if (!claim) throw new UsageError("the claim is empty");
      // (a writing command holds the tree's lock from its first read: the letter picked here is the one written)
      const now = requireRecord<Hypothesis>(tree, id, "hypothesis");
      if (now.state !== "open") throw new UsageError(`${id} is ${now.state}: a variant is added to an open hypothesis`, { hint: `strom hypothesis show ${id}` });
      if (m && now.variants.some((v) => foldText(v.label) === foldText(m[1]!)))
        throw new UsageError(`${id} has a variant ${m[1]} already: a letter is never used twice`, { hint: "leave the letter out: strom picks the next one" });
      const label = m ? m[1]!.toUpperCase() : nextLabel(now.variants.map((v) => v.label));
      const h = update<Hypothesis>(tree, id, "hypothesis", (h) => ({ ...h, variants: [...h.variants, { label, claim, support: [], against: [] }] }), {
        op: "hypothesis.variant",
        summary: `${id} +${label}: ${truncate(claim, 60)}`,
      });
      const hints = linkHints(tree, h, [label]);
      return { text: lines(written(tree), ...hints), data: { hypothesis: h, variant: label, ...(hints.length ? { linkHints: hints } : {}) } };
    },
  },
  {
    path: ["hypothesis", "link"],
    summary: "Say what a variant would connect — whose child, the same person, a couple, siblings — never a link of the tree",
    group: "analysis",
    tree: true,
    writes: true,
    description: [
      "A variant about a connection names its people by ID: the Strom app shows what it would connect (drawn apart, only",
      "for a look) and where the tree ends, the parents named but not linked. Nothing is linked in the tree until the",
      "hypothesis is decided and the link recorded (family add / family child). One link per call; a variant may have several.",
      "  --child P… --of F…           the child of a family of the tree",
      "  --child P… --parents P… [P…]  the child of one or two parents who have no family together",
      "  --same P… P…                 two records of one person",
      "  --partners P… P…             a couple",
      "  --siblings P… P… [P…]        siblings, their parents unknown",
      "--remove takes that link off again; --remove alone, every link of the variant.",
      "A variant's letter stays its claim's (the Strom app remembers it): links may be added to it, never links naming",
      "other people once it had some — that is a new variant (strom hypothesis variant). Deciding: decide --variant <label>.",
    ].join("\n"),
    args: [
      { name: "hypothesis", description: "hypothesis ID (H0001)", required: true },
      { name: "variant", description: "variant label, e.g. B", required: true },
      { name: "people", description: "the second (and further) person of --same, --partners, --siblings or --parents", variadic: true },
    ],
    options: [
      { name: "child", type: "string", value: "<P…>", description: "the child whose parents the variant names" },
      { name: "of", type: "string", value: "<F…>", description: "…the family of the tree it would be a child of" },
      { name: "parents", type: "string", multiple: true, value: "<P…>", description: "…or its one or two parents (no family of theirs)" },
      { name: "same", type: "string", multiple: true, value: "<P…>", description: "two records of one person" },
      { name: "partners", type: "string", multiple: true, value: "<P…>", description: "a couple" },
      { name: "siblings", type: "string", multiple: true, value: "<P…>", description: "two or more siblings" },
      { name: "remove", type: "boolean", description: "take the link off (alone: every link of the variant)" },
    ],
    examples: [
      "strom hypothesis link H0001 B --child P0006 --of F0001",
      "strom hypothesis link H0001 B --child P0006 --parents P0002 P0003",
      "strom hypothesis link H0001 B --same P0005 P0003",
      "strom hypothesis link H0001 A --remove",
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "hypothesis");
      const link = variantLink(tree, opts, args.slice(2));
      const h = writeVariantLink(tree, id, args[1]!, link, { remove: !!opts.remove });
      const v = h.variants.find((x) => foldText(x.label) === foldText(args[1]!))!;
      return {
        text: lines(written(tree), ...(v.links ?? []).map((l) => `  ${v.label} ⇢ ${linkText(l)}`)),
        data: { hypothesis: h, variant: v.label, links: v.links ?? [] },
      };
    },
  },
  {
    path: ["hypothesis", "propose"],
    summary: "Propose how a hypothesis is decided (or abandoned) — the user decides it, unless they let the agent decide",
    group: "analysis",
    tree: true,
    writes: true,
    description: [
      "Where the user decides the hypotheses (hypotheses.decide person; strom config where shows it), a hypothesis is",
      "theirs to decide: once the records point to one variant (or show that none can be decided), propose it and tell",
      "the user in a sentence — they decide it in strom's menu (What waits). A new proposal replaces the one before it;",
      "a decided hypothesis a new record overturns is proposed again with --reason. Nothing waits for the answer.",
      "Where the agent decides them (hypotheses.decide agent — the default where nothing is set), decide it yourself",
      `with strom hypothesis decide — propose only what is still the user's: a branch of ${BIG_BRANCH} or more people off the tree`,
      "without two sources or with an objection, or overturning the user's own decision.",
    ].join("\n"),
    args: [{ name: "hypothesis", description: "hypothesis ID (H0001)", required: true }],
    options: [
      { name: "decision", type: "string", value: "<text>", description: "which variant and why, as the decision would say it" },
      { name: "variant", type: "string", value: "<label>", description: "the variant to decide it for (always when its variants have links)" },
      { name: "abandon", type: "boolean", description: "none of the variants can be decided" },
    ],
    examples: ['strom hypothesis propose H0001 --variant B --decision "the marriage entry names the parents"', 'strom hypothesis propose H0002 --abandon --decision "no record tells them apart"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const decision = typeof opts.decision === "string" ? opts.decision.trim() : "";
      if (!decision) throw new UsageError("--decision is required: which variant and why");
      const id = normId(args[0]!, "hypothesis");
      const h0 = requireRecord<Hypothesis>(tree, id, "hypothesis");
      const reason = reasonOf(opts);
      const abandon = !!opts.abandon;
      againNeedsReason(h0, reason, "propose");
      const chosen = decidedVariant(h0, opts.variant, abandon, "propose");
      const proposal: HypothesisProposal = {
        ...(chosen ? { variant: chosen.label } : {}),
        decision,
        ...(abandon ? { abandon: true as const } : {}),
        ...(reason ? { reason } : {}),
        by: tree.actor,
        at: new Date().toISOString(),
      };
      const h = update<Hypothesis>(tree, id, "hypothesis", (h) => ({ ...h, proposal }), {
        op: "hypothesis.propose",
        summary: `${id} proposed ${abandon ? "to abandon" : `to decide${chosen ? ` for ${chosen.label}` : ""}`}${reason ? " again" : ""}`,
      });
      const say = actsAsArchive(tree) ? undefined : "the user decides it: tell them in a sentence what you propose and why (strom's menu, What waits, shows it) — the work goes on meanwhile";
      return { text: lines(written(tree), say), data: { hypothesis: h, proposal } };
    },
  },
  {
    path: ["hypothesis", "decide"],
    summary: "Decide a hypothesis (or abandon it) — again, with a reason, when a new record overturns the decision",
    group: "analysis",
    tree: true,
    writes: true,
    person: 'Deciding a hypothesis is the user\'s own (unless they let the agent decide them: hypotheses.decide agent): an agent proposes it (strom hypothesis propose H… --variant <label> --decision "…") and tells the user, who decides it in strom\'s menu (What waits)',
    agentMay: {
      when: 'the user let the agent decide the hypotheses (hypotheses.decide agent): --variant <label> (or --abandon) with --decision "…", the variant supported by a cited source (S…), a branch of 10 or more people off the tree only on two sources and no objection; never a decision of the user\'s',
      check(ctx, { opts }) {
        if (opts.proposed || opts["keep-open"] || (opts.variant === undefined && !opts.abandon)) return false;
        if (typeof opts.decision !== "string" || !opts.decision.trim()) return false;
        const tree = ctx.tree();
        return !actsAsArchive(tree) && ctx.settings.hypothesesDecide(tree.config) === "agent";
      },
    },
    description: [
      "Deciding again keeps the earlier decision in a note; it needs --reason.",
      "An agent's proposal (strom hypothesis propose): --proposed takes it as it is; --keep-open decides nothing and keeps",
      "the proposal in a note — an open hypothesis with no proposal is left open (What waits no longer shows it).",
      "An agent decides only where the user lets it (hypotheses.decide agent): a variant a cited source supports; a",
      `branch of ${BIG_BRANCH} or more people off the tree only on two sources and no objection, else it proposes; never the user's decision.`,
      "The user's decision is on the tree at once: whose child and which couple of its variant written as an agent records",
      "them (citing the first source its support cites); two records of one person and siblings stay the agent's work.",
      "Deciding again (or --abandon) takes off what the user's earlier decision wrote, but where other work stands on it.",
      "--reopen (the user's only) opens a decided or abandoned hypothesis again, taking off what its decision wrote, while",
      "no other work stands on it and the tree records no link of it the agent recorded; the decision stays readable in a note.",
    ].join("\n"),
    args: [{ name: "hypothesis", description: "hypothesis ID", required: true }],
    options: [
      { name: "decision", type: "string", value: "<text>", description: "which variant and why" },
      { name: "variant", type: "string", value: "<label>", description: "the variant it is decided for (always when its variants have links)" },
      { name: "abandon", type: "boolean", description: "none of the variants can be decided" },
      { name: "proposed", type: "boolean", description: "as the agent proposed it (its variant, decision and reason)" },
      { name: "keep-open", type: "boolean", description: "the proposal not taken: nothing decided, the proposal kept in a note (no proposal: the open hypothesis left open)" },
      { name: "reopen", type: "boolean", description: "a decided or abandoned hypothesis open again (the person's only): what its decision wrote on the tree taken off, while no other work stands on it; the decision kept in a note" },
      { name: "from-app", type: "boolean", description: "the variant picked in the Strom app's link (the person's decision, confirmed in the terminal)" },
    ],
    examples: ["strom hypothesis decide H0001 --proposed", 'strom hypothesis decide H0001 --variant A --decision "the baptism names both parents"', "strom hypothesis decide H0001 --keep-open", 'strom hypothesis decide H0003 --reopen --reason "the record needs another look"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "hypothesis");
      const h0 = requireRecord<Hypothesis>(tree, id, "hypothesis");
      const p = h0.proposal;
      const said = typeof opts.decision === "string" ? opts.decision.trim() : "";
      const now = new Date().toISOString();
      if (opts.reopen) return reopenHypothesis(ctx, tree, h0, { said, reason: reasonOf(opts), fromApp: opts["from-app"] === true, others: opts.variant !== undefined || !!opts.abandon || !!opts.proposed || !!opts["keep-open"] });
      if (opts["keep-open"]) {
        if (said || opts.variant !== undefined || opts.abandon || opts.proposed) throw new UsageError("--keep-open decides nothing: it goes alone");
        // an open hypothesis with no proposal: the person leaves it open — What waits no longer shows it until an
        // agent proposes how to decide it
        if (!p) {
          if (h0.state !== "open") throw new UsageError(`${id} has no proposal to leave (it is ${h0.state})`, { hint: `strom hypothesis show ${id}`, code: "hypothesis.decided", params: { id, state: h0.state } });
          const h = update<Hypothesis>(tree, id, "hypothesis", (h) => ({ ...h, leftOpen: now }), { op: "hypothesis.keep", summary: `${id} left open` });
          return { text: written(tree), data: { hypothesis: h } };
        }
        const what = `${p.abandon ? "abandon" : p.variant ? `decide for ${p.variant}` : "decide"}: ${p.decision}`;
        const h = update<Hypothesis>(
          tree,
          id,
          "hypothesis",
          (h) => {
            const { proposal: _was, ...rest } = h;
            return { ...rest, ...(h.state === "open" ? { leftOpen: now } : {}), notes: [...h.notes, makeNote(tree, truncate(`proposal not taken (${what})`, 480))] };
          },
          { op: "hypothesis.keep", summary: `${id} kept ${h0.state}: the proposal not taken` },
        );
        return { text: written(tree), data: { hypothesis: h } };
      }
      if (opts.proposed) {
        if (!p) throw new UsageError(`${id} has no proposal`, { hint: `strom hypothesis decide ${id} --variant <label> --decision "…"`, code: "hypothesis.no-proposal", params: { id } });
        if (opts.variant !== undefined || opts.abandon) throw new UsageError("--proposed takes the proposal as it is — another variant: --variant without --proposed");
      }
      const decision = said || (opts.proposed ? p!.decision : "");
      if (!decision) throw new UsageError("--decision is required", p ? { hint: `as proposed: strom hypothesis decide ${id} --proposed` } : {});
      const abandon = opts.proposed ? !!p!.abandon : !!opts.abandon;
      // proposed to abandon with the variant that speaks for it (a refuted hypothesis of a house: its B): none holds
      const variant = opts.proposed ? (abandon ? undefined : p!.variant) : opts.variant;
      const reason = reasonOf(opts) ?? (opts.proposed ? p!.reason : undefined);
      againNeedsReason(h0, reason, "decide");
      const chosen = decidedVariant(h0, variant, abandon, "decide");
      // an agent here: the person let it decide (hypotheses.decide agent — cli/main.ts let it through); what it may not
      // decide is refused, with the way to propose it instead
      const byAgent = isAgent(ctx.env);
      if (byAgent) agentMayDecide(tree, h0, chosen, abandon);
      const asProposed = !byAgent && !!p && !!p.abandon === abandon && (abandon || (p.variant ?? "") === (chosen?.label ?? ""));
      const who = tree.actor === "user" ? "agent" : tree.actor;
      // picked in the Strom app (its link, confirmed here): the person's own — never an agent's mark
      const inApp = !byAgent && opts["from-app"] === true;
      // decided on a device of the home network (the gateway names it): which, kept with the decision (spec 174 U3)
      const via = inApp && viaTaken(ctx.env) ? viaDevice(ctx.env) : undefined;
      // the person's decision is on the tree at once (spec 074 K1.5): what an earlier one of theirs wrote taken off first
      // (kept where other work stands on it — then it is the tree's own), the links of its variant written — never an
      // agent's (it records its decision itself, with its sources)
      // (an agent's earlier decision wrote only the children it moved: taken back with it too — spec 194 K5.1)
      const undone = h0.wrote?.length ? undoDecision(tree, h0, `${id} ${abandon ? "abandoned" : `decided again for ${chosen?.label ?? "none"}`}${reason ? `: ${reason}` : ""}`) : undefined;
      const wrote = !byAgent && chosen ? writeDecision(tree, chosen) : undefined;
      const h = update<Hypothesis>(
        tree,
        id,
        "hypothesis",
        (h) => {
          // A decision is overturned in the open: the earlier one stays readable.
          const earlier = h.state !== "open" && h.decision ? h.decision : undefined;
          const notes = earlier ? [...h.notes, makeNote(tree, truncate(`earlier ${h.state}${agentDecided(h) ? " by the agent" : h.decidedIn === "app" ? " in the Strom app" : ""}: ${earlier}`, 480))] : h.notes;
          // the decision replaced, for the Strom app (_PREV); none of an open one — an earlier one opened again stays
          const previous = previousOf(h) ?? h.previous;
          const { chosen: _was, proposal: _proposed, decidedBy: _by, decidedByAgent: _agent, leftOpen: _left, decidedIn: _in, decidedVia: _via, previous: _prev, wrote: _wrote, moveKept: _kept, movedSeen: _seen, ...rest } = h;
          const state = abandon ? ("abandoned" as const) : ("decided" as const);
          // the person's decision takes the agent's mark off; an agent's never sets the person's (an older strom reads
          // a decision without it as the agent's, as before)
          return { ...rest, state, decision, ...(chosen ? { chosen: chosen.label } : {}), ...(byAgent ? { decidedByAgent: who } : { decidedBy: "user" as const }), ...(inApp ? { decidedIn: "app" as const } : {}), ...(inApp && via ? { decidedVia: via } : {}), decidedAt: now, ...(previous ? { previous } : {}), ...(wrote?.wrote.length ? { wrote: wrote.wrote } : {}), notes };
        },
        { op: "hypothesis.decide", summary: `${id} ${abandon ? "abandoned" : "decided"}${chosen ? ` for ${chosen.label}` : ""}${reason ? " again" : ""}${asProposed ? " as proposed" : ""}${byAgent ? " by the agent" : ""}${inApp ? " in the Strom app" : ""}`, reason },
      );
      // an agent the person let decide moves the children its variant names out of their other birth parents' family
      // itself, as part of the decision (spec 194 K5.1, changed 2026-12-18): one change each, kept with the decision —
      // opening it again or deciding it otherwise puts them back; What waits says each with Undo
      const agentMoved: HypothesisWrote[] = [];
      if (byAgent && chosen && !actsAsArchive(tree))
        for (const l of chosen.links ?? []) {
          const o = moveOffer(tree, l);
          // the parents the user gave the child in the Strom app: never changed by an agent, the offer waits for the user
          if (!o || parentsHeld(tree, o.person, o.from)) continue;
          try {
            agentMoved.push(moveByDecision(tree, h, { person: o.person, to: o.to, from: o.from }, `${id} decided for ${chosen.label} by the agent${reason ? `: ${reason}` : ""}`, true));
          } catch (e) {
            if (!(e instanceof UsageError)) throw e;
          }
        }
      const hd = agentMoved.length
        ? update<Hypothesis>(tree, id, "hypothesis", (x) => ({ ...x, wrote: [...(x.wrote ?? []), ...agentMoved] }), { op: "hypothesis.move", summary: `${id}: ${agentMoved.map((w) => `${w.link.kind === "child" ? w.link.person : ""} moved from ${w.moved!.from} to ${w.family}`).join(", ")} by the agent's decision`, targets: agentMoved.flatMap((w) => (w.link.kind === "child" ? [w.link.person] : [])) })
        : h;
      // a baptism its variant rests on that no birth or baptism of the child cites: a task for the agent to record it
      // (spec 194 K5.3) — the person's decision only, never in an archive
      const baptisms = !byAgent && chosen && !actsAsArchive(tree) ? baptismTasks(tree, h, chosen) : [];
      // a child the tree refused (birth parents in another family): the move the person may make, said with its command
      // in the research language (spec 194 K5.2) — the offer waits in What waits too
      const notWritten = (wrote?.left ?? []).map((x) => {
        const move = moveOffer(tree, x.link);
        return move ? { ...x, move } : x;
      });
      // (an agent's decision: the offer waits for the person, the agent is told nothing it could not do)
      const moves = byAgent ? [] : notWritten.flatMap((x) => ("move" in x && x.move ? [ui(tree.lang, "ui.hypothesis.move.offer", { child: whoSaid(tree, x.move.person), from: whoSaid(tree, x.move.from), to: whoSaid(tree, x.move.to), command: moveCommand(id, x.move) })] : []));
      // decided: what its variant connects and the sources it names that its people's facts do not cite yet go on the
      // tree in the agent's next work (the brief lists them: decidedToRecord) — the person is told so in their language
      const todo = abandon ? undefined : decidedToRecord(tree).find((x) => x.hypothesis.id === id);
      const unrecorded = todo?.sources ?? [];
      // the agent that decided it records it now: what its variant connects and the sources it names (the brief lists them)
      // a link that moves a child out of its other birth parents' family is the user's own (spec 194 P5): never the
      // agent's to record — it is told the offer waits for the user
      const toMove = byAgent && todo ? todo.links.filter((l) => moveOffer(tree, l)) : [];
      const toRecord = todo ? [...todo.links.filter((l) => !toMove.includes(l)).map((l) => linkText(l)), ...unrecorded.map((s) => `${s.person}: ${s.sources.join(", ")}`)] : [];
      const movedSaid = agentMoved.map((w) => `moved on the tree by the decision: ${w.link.kind === "child" ? w.link.person : ""} out of ${w.moved!.from} into ${w.family} (the user may undo it in What waits)`);
      const agentNext = [...movedSaid, toRecord.length ? `record it on the tree now: ${toRecord.join(" · ")}` : undefined, ...toMove.map((l) => `${linkText(l)}: ${MOVE_IS_USERS}`)].filter((x): x is string => !!x);
      const next = (todo || agentMoved.length) && !actsAsArchive(tree) ? (byAgent ? `${agentNext.join("\n")} — and tell the user in a sentence what you decided and why${agentMoved.length ? ", and that the move can be undone in What waits" : ""}` : ui(tree.lang, todo?.links.length && unrecorded.length ? "ui.hypothesis.decided.next" : todo?.links.length ? "ui.hypothesis.decided.links" : "ui.hypothesis.decided.sources")) : undefined;
      return {
        text: lines(written(tree), ...onTree(wrote, undone), ...moves, next, stillOpen(tree, id)),
        data: { hypothesis: hd, ...(agentMoved.length ? { moved: agentMoved.map((w) => ({ person: w.link.kind === "child" ? w.link.person : "", from: w.moved!.from, to: w.family })) } : {}), ...(unrecorded.length ? { unrecorded } : {}), ...(notWritten.length ? { notWritten } : {}), ...(baptisms.length ? { tasks: baptisms } : {}), ...(undone?.undone.length ? { undone: undone.undone } : {}), ...(undone?.kept.length ? { kept: undone.kept } : {}) },
      };
    },
  },
  {
    path: ["hypothesis", "move"],
    summary: "Move a child into the family a decided hypothesis names, out of its other birth parents' — or leave it there (--keep)",
    group: "analysis",
    tree: true,
    writes: true,
    person: "Moving a child into another family after a decision is the user's own: the offer waits for them in What waits (strom's menu, the Strom app)",
    // refused to an agent before anything is read, with a code of its own (a session of an agent too; the Strom app's
    // bridge runs it as the person)
    refusesFirst(ctx) {
      if (isAgent(ctx.env))
        throw new UsageError("moving a child into another family after a decision is the user's own: an agent never moves it", {
          hint: "the user confirms the move: the offer waits for them in What waits (strom's menu, the Strom app) — tell them in a sentence",
          code: "move.person",
        });
    },
    description: [
      "A decided hypothesis whose variant names a child in a family, while the child has birth parents in another family,",
      "offers the move (said after the decision, and in What waits): the child taken out of its other birth parents'",
      "family and put into the one the variant names, citing the variant's first source — one change, kept with the",
      "decision: opening the hypothesis again or deciding it otherwise puts the child back where it was.",
      "--keep leaves the child where it is: the offer is closed and not shown again.",
      "A child an agent's decision moved (the person let it decide, spec 194 K5.1) is said in What waits: --undo puts it",
      "back where it was (the decision stays, the offer closed), --keep leaves it moved and the item goes.",
      "--from names the family the child was in when the offer was seen: another one now refuses the move (the parents",
      "changed meanwhile).",
    ].join("\n"),
    args: [{ name: "hypothesis", description: "the decided hypothesis (H0001)", required: true }],
    options: [
      { name: "person", type: "string", value: "<P…>", description: "the child the decided variant names" },
      { name: "to", type: "string", value: "<F…>", description: "the family the decided variant names it a child of" },
      { name: "from", type: "string", value: "<F…>", description: "the family of its birth parents the move was offered from (another now: refused)" },
      { name: "keep", type: "boolean", description: "leave the child where it is: the offer closed (a child an agent's decision moved: left moved)" },
      { name: "undo", type: "boolean", description: "a child the decision moved back where it was: the decision stays, the offer closed" },
    ],
    examples: ["strom hypothesis move H0001 --person P0002 --to F0003 --from F0001", "strom hypothesis move H0001 --person P0002 --to F0003 --keep", "strom hypothesis move H0001 --person P0002 --to F0003 --undo"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "hypothesis");
      const h0 = requireRecord<Hypothesis>(tree, id, "hypothesis");
      if (typeof opts.person !== "string" || typeof opts.to !== "string") throw new UsageError("--person and --to are needed: the child and the family the decided variant names", { hint: `strom hypothesis show ${id}` });
      const person = normId(opts.person, "person");
      const to = normId(opts.to, "family");
      const from = typeof opts.from === "string" ? normId(opts.from, "family") : undefined;
      if (opts.keep && opts.undo) throw new UsageError("--keep or --undo, not both");
      if (opts.undo) {
        const moved = (h0.wrote ?? []).find((w) => w.moved && w.link.kind === "child" && w.link.person === person && w.family === to);
        if (h0.state !== "decided") moveLink(tree, h0, person, to);
        if (!moved || (from !== undefined && moved.moved!.from !== from)) throw new UsageError(`${id} moved no child ${person} ${from ? `from ${from} ` : ""}to ${to}`, { hint: `strom hypothesis show ${id}`, code: "move.none", params: { id, person, to } });
        const { h } = undoMove(tree, h0, person, `${id}: the move undone by the user`);
        return { text: lines(written(tree), `back: ${person} from ${to} to ${moved.moved!.from}`), data: { hypothesis: h, moved: { person, from: to, to: moved.moved!.from } } };
      }
      // a child an agent's decision moved: left moved, no longer said in What waits
      if (opts.keep && agentMoves(tree, h0).some((m) => m.person === person && m.to === to)) {
        const h = update<Hypothesis>(tree, id, "hypothesis", (h) => ({ ...h, movedSeen: [...(h.movedSeen ?? []), person] }), { op: "hypothesis.keep", summary: `${id}: ${person} left moved to ${to}`, targets: [person] });
        return { text: written(tree), data: { hypothesis: h, kept: { person, to } } };
      }
      if (opts.keep) {
        moveLink(tree, h0, person, to);
        const h = update<Hypothesis>(tree, id, "hypothesis", (h) => ({ ...h, moveKept: [...(h.moveKept ?? []), person] }), { op: "hypothesis.keep", summary: `${id}: ${person} left in its family, not moved to ${to}`, targets: [person] });
        return { text: written(tree), data: { hypothesis: h, kept: { person, to } } };
      }
      const reason = `${id} decided for ${h0.chosen ?? "–"}${h0.decision ? `: ${truncate(h0.decision, 200)}` : ""}`;
      const w = moveByDecision(tree, h0, { person, to, ...(from ? { from } : {}) }, reason);
      const h = update<Hypothesis>(tree, id, "hypothesis", (h) => ({ ...h, wrote: [...(h.wrote ?? []), w] }), { op: "hypothesis.move", summary: `${id}: ${person} moved from ${w.moved!.from} to ${to}`, targets: [person] });
      return { text: lines(written(tree), `moved: ${person} from ${w.moved!.from} to ${to}`), data: { hypothesis: h, moved: { person, from: w.moved!.from, to } } };
    },
  },
  {
    path: ["hypothesis", "list"],
    summary: "Open hypotheses",
    group: "analysis",
    tree: true, quotes: true,
    options: [
      { name: "all", type: "boolean", description: "include decided and abandoned" },
      { name: "unlinked", type: "boolean", description: "only those no variant of which says what it would connect (strom hypothesis link), but those whose every variant naming people says what the tree records already" },
      { name: "about", type: "string", value: "<P…|F…>", description: "only the hypotheses about this person or family: its subject, or the people and families its variants would connect" },
    ],
    examples: ["strom hypothesis list", "strom hypothesis list --unlinked", "strom hypothesis list --about P0001"],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      // a hypothesis whose variants say only what the tree records already has nothing to link
      const linked = (h: Hypothesis) => h.variants.some((v) => v.links?.length) || (h.variants.some((v) => recordedLinks(tree, h, v).length) && !h.variants.some((v) => toLink(tree, h, v)));
      const about = typeof opts.about === "string" ? anyRefs(tree, [opts.about])[0]! : undefined;
      const concerns = about ? hypothesisConcerns(tree, about) : undefined;
      const all = tree.list<Hypothesis>("hypothesis").filter((h) => (opts.all || h.state === "open") && !(opts.unlinked && linked(h)) && (!concerns || concerns(h)));
      const links = (h: Hypothesis) => h.variants.reduce((n, v) => n + (v.links?.length ?? 0), 0);
      // an agent's proposal waiting for the user (an archive says nothing of an agent)
      const proposed = (h: Hypothesis) => (h.proposal && !actsAsArchive(tree) ? (h.proposal.abandon ? "proposed: abandon" : `proposed${h.proposal.variant ? `: ${h.proposal.variant}` : ""}`) : "");
      return {
        text: all.length
          ? table(all.map((h) => [h.id, h.state, truncate(h.question, 60), h.variants.map((v) => v.label).join("/"), links(h) ? `${links(h)} link${links(h) === 1 ? "" : "s"}` : "", proposed(h)]))
          : `no ${opts.all ? "" : "open "}${opts.unlinked ? "hypothesis without links" : about ? "hypothesis" : "hypotheses"}${about ? ` about ${about} → all of them: strom hypothesis list${opts.all ? "" : " --all"}` : ""}`,
        data: { ...(about ? { about } : {}), hypotheses: all },
      };
    },
  },
  {
    path: ["hypothesis", "show"],
    summary: "One hypothesis with all variants and arguments",
    group: "analysis",
    tree: true, quotes: true,
    args: [{ name: "hypothesis", description: "hypothesis ID", required: true }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const h = requireRecord<Hypothesis>(tree, args[0]!, "hypothesis");
      // a variant saying what the tree records already: no link to make, the hypothesis open until the records decide it
      const recorded = Object.fromEntries(h.variants.map((v) => [v.label, recordedLinks(tree, h, v)] as const).filter(([, l]) => l.length));
      return {
        text: lines(
          `${h.id} ${h.question}  [${h.state}]`,
          `about  ${h.subject.join(" ")}`,
          taskLines(tree, h.id),
          ...h.variants.flatMap((v) => [
            `\n${v.label}: ${v.claim}`,
            ...v.support.map((s) => `  + ${s}`),
            ...v.against.map((s) => `  − ${s}`),
            ...(v.links ?? []).map((l) => `  ⇢ ${linkText(l)}`),
            ...(recorded[v.label] ? [`  = ${recordedText(recorded[v.label]!)}`] : []),
          ]),
          h.decision ? `\ndecision${h.chosen ? ` (for ${h.chosen})` : ""}${agentDecided(h) ? ` by the agent (${h.decidedByAgent})` : ""}  ${h.decision}` : undefined,
          // an agent's proposal: the user decides it (an archive says nothing of an agent)
          h.proposal && !actsAsArchive(tree) ? `\n${proposalText(h.proposal)}` : undefined,
        ),
        data: { hypothesis: h, ...(Object.keys(recorded).length ? { recorded } : {}) },
      };
    },
  },
);

// ── lessons ────────────────────────────────────────────────────────────────

register(
  {
    path: ["lesson", "add"],
    summary: "Record something learned — attached to what it is about, one sentence",
    group: "analysis",
    tree: true,
    writes: true,
    description: `A lesson on a record set, archive or place is shown to whoever works with it next.\nRule: one sentence, max ${LESSON_MAX} characters (a longer one: its start is the rule, the rest goes into its detail); details in --detail.`,
    args: [{ name: "rule", description: "the lesson as one rule", required: true }],
    options: [
      { name: "scope", type: "string", value: "<scope>", description: `${LESSON_SCOPES.join(", ")} (default: from --on, else project)` },
      { name: "on", type: "string", value: "<B…|R…|L…>", description: "what it is about" },
      { name: "detail", type: "string", value: "<text>", description: "the longer story", max: LESSON_DETAIL_MAX },
    ],
    examples: ['strom lesson add "Folio = 2 × image + 1, checked at six anchors" --on B0001'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      let rule = args[0]!.trim();
      let detail = typeof opts.detail === "string" && opts.detail.trim() ? opts.detail.trim() : undefined;
      // a rule longer than one: its first sentence is the rule, the rest goes before its detail — said, never an
      // error the agent answers by cutting the lesson short (K3)
      if ([...rule].length > LESSON_MAX) {
        const was = [...rule].length;
        const { head, rest } = splitText(rule, LESSON_MAX - 2);
        rule = `${head} …`;
        detail = [`… ${rest}`, detail].filter(Boolean).join("\n");
        tree.notices.push(`note: the rule was ${was} characters (a rule holds ${LESSON_MAX}): its start is the rule, the rest went into its detail (strom show <K…>)`);
      }
      if (detail && [...detail].length > LESSON_DETAIL_MAX) throw new UsageError(`the rule's detail is ${[...detail].length} characters (max ${LESSON_DETAIL_MAX})`, { hint: "the lesson in short; a long story of a record set belongs in its notes: strom recordset edit B… --note \"…\"" });
      const target = opts.on ? normId(String(opts.on)) : undefined;
      const type = target ? typeOfId(target) : undefined;
      if (target && (!type || !["repository", "recordset", "place"].includes(type) || !tree.get(target)))
        throw new UsageError(`--on must be an existing record set, repository or place`);
      const scope = opts.scope ? oneOf(opts.scope, LESSON_SCOPES, "scope") : ((type as Lesson["scope"] | undefined) ?? "project");
      const l = create<Lesson>(tree, "lesson", { scope, target, rule, detail }, (id) => `+${id} lesson "${truncate(rule, 60)}"`, target ? [target] : []);
      return { text: written(tree), data: { lesson: l } };
    },
  },
  {
    path: ["lesson", "edit"],
    summary: "Correct a lesson: its rule, its detail, what it is about — a change with the reason",
    group: "analysis",
    tree: true,
    writes: true,
    description:
      "Only the options given change; --note adds a note. Changing the rule, the scope, what it is on, or a detail it\n" +
      `has needs --reason (a lesson found wrong or out of date); adding a detail it lacks doesn't. A rule over ${LESSON_MAX}\n` +
      "characters: its start is the rule, the rest goes before its detail.",
    args: [{ name: "lesson", description: "lesson ID (K0001)", required: true }],
    options: [
      { name: "rule", type: "string", value: "<text>", description: "the lesson as one rule, corrected" },
      { name: "detail", type: "string", value: "<text>", description: "the longer story (replaces it)", max: LESSON_DETAIL_MAX },
      { name: "scope", type: "string", value: "<scope>", description: LESSON_SCOPES.join(", ") },
      { name: "on", type: "string", value: "<B…|R…|L…>", description: "what it is about (its scope from it, unless --scope)" },
      { name: "note", type: "string", value: "<text>", description: "a note added to it" },
    ],
    examples: ['strom lesson edit K0001 --rule "Folio = 2 × image + 3 from image 120 on" --reason "the numbering jumps at image 120"', 'strom lesson edit K0001 --detail "Checked at images 10, 60, 118, 121, 200."'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = requireRecord<Lesson>(tree, args[0]!, "lesson").id;
      const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
      let rule = text(opts.rule);
      let detail = text(opts.detail);
      const note = text(opts.note);
      const reason = text(opts.reason);
      if (rule && [...rule].length > LESSON_MAX) {
        const was = [...rule].length;
        const { head, rest } = splitText(rule, LESSON_MAX - 2);
        rule = `${head} …`;
        detail = [`… ${rest}`, detail ?? tree.get<Lesson>(id)?.detail].filter(Boolean).join("\n");
        tree.notices.push(`note: the rule was ${was} characters (a rule holds ${LESSON_MAX}): its start is the rule, the rest went into its detail (strom show ${id})`);
      }
      if (detail && [...detail].length > LESSON_DETAIL_MAX) throw new UsageError(`the rule's detail is ${[...detail].length} characters (max ${LESSON_DETAIL_MAX})`, { hint: "the lesson in short; a long story of a record set belongs in its notes: strom recordset edit B… --note \"…\"" });
      const target = opts.on ? normId(String(opts.on)) : undefined;
      const type = target ? typeOfId(target) : undefined;
      if (target && (!type || !["repository", "recordset", "place"].includes(type) || !tree.get(target)))
        throw new UsageError(`--on must be an existing record set, repository or place`);
      const scope = opts.scope !== undefined ? oneOf(opts.scope, LESSON_SCOPES, "scope") : target ? (type as Lesson["scope"]) : undefined;
      const given: Partial<Lesson> = { ...(rule ? { rule } : {}), ...(detail ? { detail } : {}), ...(scope ? { scope } : {}), ...(target ? { target } : {}) };
      const l = update<Lesson>(
        tree,
        id,
        "lesson",
        (cur) => {
          if (cur.retracted) throw new UsageError(`${id} is retracted (${cur.retracted.reason}) — what holds now is a new lesson`, { hint: 'strom lesson add "…"' });
          const keys = (Object.keys(given) as (keyof Lesson)[]).filter((k) => cur[k] !== given[k]);
          if (!keys.length && !note) throw new UsageError("nothing to change", { hint: "strom help lesson edit" });
          // what a lesson says is what the next session goes by: changing it needs a reason, filling in a detail doesn't
          const changed = keys.filter((k) => cur[k] !== undefined);
          if (changed.length && !reason)
            throw new UsageError(`changing ${changed.map((k) => `--${k === "target" ? "on" : k}`).join(", ")} of ${id} needs --reason`, {
              hint: 'e.g. --reason "the numbering jumps at image 120"',
              code: "record.needs-reason",
              params: { id, fields: changed.map((k) => `--${k === "target" ? "on" : k}`).join(", ") },
            });
          return { ...cur, ...given, ...(note ? { notes: [...cur.notes, ...makeNotes(tree, note)] } : {}) };
        },
        { op: "lesson.edit", summary: `${id} ${[...Object.keys(given).map((k) => (k === "target" ? "on" : k)), ...(note ? ["note"] : [])].join(", ")}`, reason, targets: target ? [target] : [] },
      );
      return { text: written(tree), data: { lesson: l } };
    },
  },
  {
    path: ["lesson", "list"],
    summary: "Lessons (optionally only those about one record set, archive or place)",
    group: "analysis",
    tree: true, quotes: true,
    options: [
      { name: "on", type: "string", value: "<B…|R…|L…>", description: "only lessons about this" },
      { name: "scope", type: "string", value: "<scope>", description: `only lessons of this scope: ${LESSON_SCOPES.join(", ")}` },
    ],
    run(ctx, { opts }) {
      const target = opts.on ? normId(String(opts.on)) : undefined;
      const scope = opts.scope === undefined ? undefined : oneOf(opts.scope, LESSON_SCOPES, "scope");
      const all = ctx.tree().list<Lesson>("lesson").filter((l) => !l.retracted && (!target || l.target === target) && (!scope || l.scope === scope));
      return { text: all.length ? table(all.map((l) => [l.id, l.scope, l.target ?? "", l.rule])) : "no lessons", data: { lessons: all } };
    },
  },
);

// ── find and gaps ──────────────────────────────────────────────────────────

/** Rows a group of strom find shows when more than one type is searched (the rest: --type). */
const FIND_SHOWN = 5;

register(
  {
    path: ["find"],
    summary: "Full-text search across everything (people, houses, sources, transcripts, stories, tasks, notes), grouped by type",
    group: "analysis",
    tree: true,
    description:
      "Words in one argument must all be in one record; a text in quotation marks inside the argument (\"…\", „…“) is\n" +
      "found as written, in one field. Several arguments are several searches in one go (e.g. old codes of a converted\n" +
      "research) — each answered on its own. Found records come in groups by type (people first), each with the field\n" +
      `the text stands in (name, note, story, transcript, occupation, what…); a group shows ${FIND_SHOWN}, the rest through\n` +
      "--type. One type: all of it, paged (--limit, --page). The end says when the research's files (inputs/, notes/)\n" +
      "have the text too: strom grep shows those lines (--no-files: not looked for).\n" +
      "A word in any text (a name, a note); the facts recorded of people (how many millers, who lived at house 12,\nwho is related how): strom query.",
    args: [{ name: "text", description: "words to find (diacritics optional), \"a text\" in quotation marks as written; several arguments = several searches", required: true, variadic: true }],
    options: [
      { name: "type", type: "string", multiple: true, value: "<type>", description: `only these record types (comma-separated or repeated): ${FIND_ORDER.join(", ")}`, aliases: ["kind"] },
      { name: "no-files", type: "boolean", description: "do not look in the research's files (inputs/, notes/) for the text" },
    ],
    examples: ['strom find "čp. 12"', "strom find mlynar --type person,house", "strom find '\"mlýn vyhořel\"' olsinky", 'strom find "č. 12" "č. 15" mlynar'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const asked = csvOpt(opts.type).map((t) => t.toLowerCase());
      const { types, unknown } = findTypes(asked);
      if (unknown.length) throw new UsageError(`unknown type "${unknown[0]}"`, { hint: FIND_ORDER.join(", ") });
      const queries = [...new Set(args.map((a) => a.trim()).filter(Boolean))];
      if (!queries.length) throw new UsageError("what to find?", { hint: 'strom find "čp. 12"' });
      const found = findRecords(tree, queries, asked.length ? types : FIND_ORDER);
      // the groups and the counts in the research's language; the types in a command (--type person) as they are
      const lang = tree.lang;
      const files = (q: string) => (opts["no-files"] ? { count: 0, lines: 0 } : findInFiles(tree.root, parseQuery(q).plain));
      const again = (q: string) => `strom find ${shellArg(q)}`;
      const grepCmd = (q: string) => `strom grep ${shellArg(parseQuery(q).plain)}`;
      const one = types.length === 1 && asked.length > 0;
      const page = paginate(found.hits, ctx.limit, ctx.page);
      // a row: the ID, the record's name, where it was found and the text round it (~100 characters)
      const pad = (s: string, n: number) => s + " ".repeat(Math.max(0, n - [...s].length));
      const view = theirsView(tree);
      const row = (found: FindHit, q: string) => ((h) => `  ${pad(h.id, 7)}${pad(truncate(h.label, 34), 36)}${h.field}: ${truncate(h.snippet, 70)}`)(hitSaid(tree, view, found, q));
      // one search answered: its groups (each cut at FIND_SHOWN unless one type was asked), its count, its files
      const answer = (q: string, hits: FindHit[], cmd: string) => {
        const groups = findGroups(hits);
        const inFiles = files(q);
        const fileLine = inFiles.count ? ui(lang, "ui.find.files", { count: inFiles.count, command: grepCmd(q) }) : undefined;
        if (!hits.length) return { text: fileLine ? ui(lang, "ui.find.records.none", { files: fileLine }) : undefined, groups, files: inFiles };
        const shown = one ? page.items.filter((h) => hits.includes(h)) : hits;
        const text = lines(
          ...groups.map((g) => {
            const of = shown.filter((h) => h.type === g.type);
            const rows = one ? of : of.slice(0, FIND_SHOWN);
            const left = g.total - rows.length;
            return lines(`${ui(lang, `ui.find.type.${g.type}` as UIKey)} · ${g.total}`, ...rows.map((h) => row(h, q)), !one && left > 0 ? ui(lang, "ui.find.more", { n: left, command: `${cmd} --type ${g.type}` }) : undefined);
          }),
          `${ui(lang, "ui.find.summary", { n: hits.length, types: groups.length })}${fileLine ? ui(lang, "ui.find.also", { files: fileLine }) : ""}`,
        );
        return { text, groups, files: inFiles };
      };
      const fileData = (f: { count: number; lines: number }) => (f.count ? { files: { count: f.count, lines: f.lines } } : {});
      if (queries.length === 1) {
        const q = queries[0]!;
        const a = answer(q, found.hits, again(q));
        return {
          text: lines(a.text ?? ui(lang, "ui.find.none", { q }), one ? moreLine(page, `${again(q)} --type ${types[0]}`) || undefined : undefined),
          data: { total: found.hits.length, hits: page.items, groups: a.groups, ...fileData(a.files) },
        };
      }
      const answers = queries.map((q) => ({ q, a: answer(q, found.byQuery.get(q) ?? [], again(q)) }));
      return {
        text: lines(
          ...answers.filter(({ a }) => a.text).map(({ q, a }) => lines(q, a.text)),
          found.missing.filter((q) => !answers.find((x) => x.q === q)!.a.text).length
            ? ui(lang, "ui.find.none", { q: found.missing.filter((q) => !answers.find((x) => x.q === q)!.a.text).join(", ") })
            : undefined,
          one ? moreLine(page, `strom find ${queries.map(shellArg).join(" ")} --type ${types[0]}`) || undefined : undefined,
        ),
        data: {
          total: found.hits.length,
          hits: page.items,
          missing: found.missing,
          groups: findGroups(found.hits),
          queries: answers.map(({ q, a }) => ({ query: q, total: found.byQuery.get(q)?.length ?? 0, groups: a.groups, ...fileData(a.files) })),
        },
      };
    },
  },
  {
    path: ["gaps"],
    summary: "Where the most work is: people with missing birth, death, parents, marriage or evidence",
    group: "analysis",
    tree: true, quotes: true,
    options: [{ name: "research", type: "string", value: "<G…>", description: "only people in this research (with generations)" }],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      let people = tree.list<Person>("person").filter((p) => !p.retracted);
      let gens: Map<string, number> | undefined;
      if (opts.research) {
        const r = resolveResearch(tree, String(opts.research)) as Research;
        gens = ancestorGenerations(tree, r.focus, r.limits?.generations ?? 50);
        people = people.filter((p) => gens!.has(p.id));
      }
      const rows = people
        .map((p) => {
          const gaps: string[] = [];
          if (!birthEvent(p)) gaps.push("birth");
          if (!deathEvent(p)) gaps.push("death");
          if (parentsOf(tree, p.id).length < 2) gaps.push("parents");
          for (const f of familiesAsPartner(tree, p.id) as Family[]) if (!f.events.some((e) => e.kind === "MARR" && !e.retracted)) gaps.push(`marriage ${f.id}`);
          if (!p.events.some((e) => e.citations.length > 0) && !p.names.some((n) => n.citations?.length)) gaps.push("no evidence");
          return { p, gaps };
        })
        .filter((x) => x.gaps.length)
        .sort((a, b) => (gens ? gens.get(a.p.id)! - gens.get(b.p.id)! : 0) || b.gaps.length - a.gaps.length);
      const page = paginate(rows, ctx.limit, ctx.page);
      return {
        text: rows.length
          ? lines(table(page.items.map(({ p, gaps }) => [p.id, displayName(p), lifespan(p), gens ? `G${gens.get(p.id)}` : "", gaps.join(", ")])), moreLine(page, "strom gaps"))
          : "no gaps — every person has birth, death, parents and evidence",
        data: { total: rows.length, gaps: page.items.map(({ p, gaps }) => ({ id: p.id, name: displayName(p), gaps, generation: gens?.get(p.id) })) },
      };
    },
  },
);

/** Where a decided conflict was decided, after its decision: " (in the Strom app)", " (on the device …)" — none from an older strom. */
function decidedWhere(tree: Tree, c: Conflict): string {
  if (c.state !== "resolved" || !(c.decidedBy || c.decidedIn || c.decidedVia)) return "";
  return ` (${bySaid(tree, c)})`;
}
