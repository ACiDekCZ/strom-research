// strom fixes — what a fix of strom's left behind in this research (commands/fixchecks.ts): each check, what it found
// here (free: the research's own data, no agent, no network), what setting it right does and does not, and what it
// would take. The decision is the person's alone and is kept with the research (strom.json): set right, left as it is,
// or later (nothing kept: asked again). Setting it right that costs (readings again) starts only at a person's own
// terminal — never an agent, never a run nobody watches, never --yes; a few first (the most promising), then the rest,
// always whole readings (all the images of one, never a part of it).
// Another model or agent reading now (new-model) is offered the same way: what earlier readings left open, read again.

import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { resolveCommand } from "../cli/execute.ts";
import { counted, lines } from "../cli/format.ts";
import { line, saidLines, shown, spansOf } from "../cli/screen.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { UsageError } from "../core/errors.ts";
import { isArchive } from "../core/mode.ts";
import { refuseInArchive } from "../core/state.ts";
import { create } from "../core/records.ts";
import { phrase } from "../core/phrases.ts";
import type { Media, Task } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import {
  AGAIN_QUESTION,
  compareDocuments,
  compareReadings,
  checksHere,
  decide,
  decisionChange,
  decisionKeyOf,
  foundCount,
  estimateFix,
  fixCheck,
  fixEnv,
  fixStates,
  FIX_CHECKS,
  quietCheck,
  loadDocResult,
  byReading,
  defaultStage,
  readBefore,
  readersOf,
  readsOf,
  fixModelText as modelText,
  fixTextValues as textValues,
  stagesOf,
  townCount,
  type Compared,
  type Comparison,
  type FixCheck,
  type FixEstimate,
  type FixItem,
  type FixState,
  type Reason,
} from "./fixchecks.ts";
import type { ReadResult } from "../core/document.ts";
import { VERSION } from "../core/tree.ts";
import { applyNameRewrites, nameRewritesDone, undoNameRewrites, type NameNote, type NameRewrite } from "../core/participants.ts";
import { applyAppShapes, appShapesDone, undoAppShapes, type ShapeFix } from "../core/appshapefix.ts";
import { applyStreetPlaces, forgetTownAnswers, streetPlacesDone, undoStreetPlaces, type StreetFix, type StreetLeft, type StreetTown, type TownAnswers } from "../core/streetfix.ts";
import { applyEditDecisions, editDecisionsDone, undoEditDecisions, type EditDecisionFix, type EditDecisionLeft } from "../core/editdecisionfix.ts";
import { applyWokenWaits, undoWokenWaits, wokenWaitsDone, type WokenWaitFix, type WokenWaitLeft } from "../core/wokenwaitfix.ts";
import { applyReaders, readersDone, undoReaders, type ReaderFix, type ReaderKept } from "../core/readerfix.ts";
import { answerProven, applyProven, provenDone, provenToReview, undoProven, type ProvenFix, type ProvenLeft } from "../core/provenfix.ts";
import { applyOrigins, originsDone, undoOrigins, type OriginMark } from "../core/originfix.ts";
import { applyVerify, undoVerify, verifyDone, type VerifyItem } from "../core/verify.ts";
import { applyAppEdits, appEditsDone, undoAppEdits, type AppEditFix } from "../core/appeditfix.ts";
import { applyNameStatus, nameStatusDone, undoNameStatus, type NameStatusFix } from "../core/namestatusfix.ts";
import { applyContactResidences, contactResidencesDone, undoContactResidences, type ContactFix, type ContactLeft } from "../core/contactfix.ts";
import { applyHousePeople, housePeopleDone, undoHousePeople, type HousePeopleFix } from "../core/housepeople.ts";
import { applyHouseNumbers, houseNumbersDone, undoHouseNumbers, type HouseNumberFix, type HouseNumberLeft } from "../core/housenumberfix.ts";
import { applyBookCounts, bookCountsDone, undoBookCounts, type BookCountFix } from "../core/bookcountfix.ts";
import { applyImagePages, imagePagesDone, undoImagePages, type ImagePageFix, type ImagePageLeft } from "../core/imagepagefix.ts";
import { applyFactNumbers, askKey, type FactNumberFix, type FactNumberLeft, type NumberAnswers, type NumberedFact } from "../core/factnumberfix.ts";
import { againWaitsDone, applyAgainWaits, undoAgainWaits, type AgainWaitFix } from "../core/againwaitfix.ts";
import { applyChildOccupations, childOccupationsDone, undoChildOccupations, type ChildOccupationFix, type ChildOccupationLeft } from "../core/childoccupationfix.ts";
import { townAnswers } from "../core/streets.ts";
import { eventKey } from "../cli/human.ts";
import type { TreeConfig } from "../core/model.ts";
import { calibrationLabel } from "../core/viewsizes.ts";
import { calibrationKey, loadAliases, resolveKey, splitKey, UNKNOWN_KEY } from "../core/modelkey.ts";
import { agentsHere } from "../core/apps.ts";
import { Settings } from "../core/config.ts";
import { RUNNERS } from "../runners/index.ts";
import { loadReadings, type Block } from "./readings.ts";
import { pool } from "./read.ts";
import { readerAgent } from "./readers.ts";
import { findAgent, isAgent } from "../core/which.ts";
import { fromDevice, takeYes } from "../core/deviceagent.ts";
import { agentCliMissing, cliMissing } from "../core/agentcli.ts";
import { idOrder } from "../core/idorder.ts";
import { addAll } from "../core/longlists.ts";

/** Readings read first, to try it on. */
export const FIX_TRY = 3;
/** Readings shown as examples. */
const EXAMPLES = 5;
export const FIX_ORIGIN = "fix:";

type T = (key: UIKey, values?: Record<string, string | number>) => string;

/** An agent and model that reads the places again. */
interface Reader {
  agent: string;
  model: string | undefined;
}

/** The reader of strom read here now: the agent asked (--agent, else the research's), its model for handwriting. */
function readerNow(ctx: Context, tree: Tree, model?: string): Reader {
  const agent = readerAgent(ctx, tree);
  return { agent, model: model ?? ctx.settings.models(agent, tree.config).vision };
}

/** The agent and model as one key: the model an alias runs on, where this research saw it run. */
const readerKey = (tree: Tree, r: Reader) => resolveKey(calibrationKey(r.agent, r.model), loadAliases(tree.root));

/** `perReading`: after a trial, the real time each of its readers took, readers at once and all. */
function estimateOf(ctx: Context, tree: Tree, calls: number, o: { reader?: Reader; perReading?: number } = {}): FixEstimate {
  const { agent, model } = o.reader ?? readerNow(ctx, tree);
  return estimateFix(tree.root, { agent, model, calls, parallel: ctx.settings.readParallel(tree.config), ...(o.perReading !== undefined ? { perReading: o.perReading } : {}) });
}

const estimateText = (t: T, e: FixEstimate, agent: string, trial = false) =>
  t("ui.fixes.estimate", {
    level: t(`ui.fixes.level.${e.level}` as UIKey),
    calls: e.calls,
    minutes: e.minutes,
    basis: trial ? t("ui.fixes.basis.trial") : e.basis === "earlier" ? t("ui.fixes.basis.earlier", { n: e.earlier, agent }) : t("ui.fixes.basis.count"),
  });

/** " — cheap, about 3 min": what a choice would take, beside it. */
/** A text said after another (" — expensive…", " · read before") said on its own, in a column of a menu. */
const bare = (text: string) => text.replace(/^\s*[—–·]\s*/u, "");

const costText = (t: T, e: FixEstimate) => t("ui.fixes.cost", { level: t(`ui.fixes.level.${e.level}` as UIKey), minutes: e.minutes });

const stateText = (t: T, s: FixState) =>
  s.state === "pending"
    ? s.check.unit === "reading"
      ? t("ui.fixes.state.pending.readings", { count: s.found.readings })
      : s.check.unit === "place"
        ? t("ui.fixes.state.pending", { count: s.found.items.length })
        : t(`ui.fixes.state.pending.${s.check.unit}s` as UIKey, { count: foundCount(s.found) })
    : s.state === "nothing"
      ? t("ui.fixes.state.nothing")
      : t(`ui.fixes.state.${s.state}` as UIKey, { date: s.decision!.at.slice(0, 10) });


const REASONS: Reason[] = ["unclear", "differ", "conflict", "unconfirmed"];

/** "3 readings (7 places)": the readings of these places and the places, always both. */
const partText = (t: T, items: FixItem[]) => t("ui.fixes.part", { readings: new Set(items.map((i) => i.reading)).size, count: items.length });

/** The images of one reading: "M0001 (B0001:1), M0002 (B0001:2) … (3)". */
function imagesText(g: FixItem[]): string {
  const named = (i: FixItem) => `${i.media}${i.ref ? ` (${i.ref})` : ""}`;
  return g[0]!.document ? g[0]!.document.files.join(", ") : g.length > 2 ? `${named(g[0]!)}, ${named(g[1]!)} … (${g.length})` : g.map(named).join(", ");
}

/** One earlier reading, all its places: its images, why it is worth reading again, its sources. */
function exampleText(t: T, g: FixItem[]): string {
  const i = g[0]!;
  const unclear = g.reduce((n, x) => n + x.unclear, 0);
  const src = [...new Set(g.flatMap((x) => x.sources))].sort(idOrder);
  const sources = src.length ? ` · ${src.slice(0, 3).join(", ")}` : "";
  if (i.before !== undefined)
    return t("ui.fixes.new-model.example", {
      reading: i.reading,
      media: imagesText(g),
      before: modelText(t, i.before),
      reasons: [
        ...REASONS.filter((r) => g.some((x) => x.reasons?.includes(r))).map((r) => (r === "unclear" ? t("ui.fixes.unclear", { n: unclear }) : t(`ui.fixes.reason.${r}` as UIKey))),
        ...(g.some((x) => x.direct) ? [t("ui.fixes.reason.direct")] : []),
      ].join(", "),
      sources,
    });
  return t("ui.fixes.example", {
    reading: i.reading,
    media: imagesText(g),
    from: i.from ?? "",
    gain: String(i.gain ?? ""),
    sources,
    unclear: unclear ? ` · ${t("ui.fixes.unclear", { n: unclear })}` : "",
    estimated: g.some((x) => x.estimated) ? ` · ${t("ui.fixes.estimated")}` : "",
  });
}

/**
 * Many found, not all of them useful: what the narrower stages alone would take — the disputed readings, then with the
 * direct line (byReading puts them first).
 */
function stagesText(ctx: Context, tree: Tree, t: T, groups: FixItem[][]): string[] {
  if (groups.length <= FIX_TRY) return [];
  const st = stagesOf(groups);
  const line = (key: UIKey, n: number) => {
    const these = groups.slice(0, n).flat();
    const e = estimateOf(ctx, tree, readersOf(these));
    return t(key, { part: partText(t, these), level: t(`ui.fixes.level.${e.level}` as UIKey), calls: e.calls, minutes: e.minutes });
  };
  return [
    ...(st.disputed && st.disputed < st.all ? [line("ui.fixes.estimate.disputed", st.disputed)] : []),
    ...(st.direct > st.disputed && st.direct < st.all ? [line("ui.fixes.estimate.direct", st.direct)] : []),
  ];
}

/** What it found, in readings and their places: of new-model why each reading is worth reading again, how many of each. */
function foundText(t: T, s: FixState): string {
  const f = s.found;
  if (!f.items.length && !f.unjudged) return t("ui.fixes.found.none");
  const part = partText(t, f.items);
  if (f.models) {
    const groups = byReading(f.items);
    const n = (has: (i: FixItem) => boolean) => groups.filter((g) => g.some(has)).length;
    const why = REASONS.filter((r) => n((i) => !!i.reasons?.includes(r))).map((r) => t(`ui.fixes.found.${r}` as UIKey, { n: n((i) => !!i.reasons?.includes(r)) }));
    const direct = n((i) => !!i.direct);
    const documents = groups.filter((g) => g[0]!.document).length;
    return t("ui.fixes.found.readings", { part, documents: documents ? t("ui.fixes.found.documents", { n: documents }) : "", why: [...why, ...(direct ? [t("ui.fixes.found.direct", { n: direct })] : [])].join(", ") });
  }
  return t(!f.estimated ? "ui.fixes.found.exact" : !f.exact ? "ui.fixes.found.estimated" : "ui.fixes.found", { part, exact: f.exact, estimated: f.estimated }) + (f.unjudged ? t("ui.fixes.unjudged", { n: f.unjudged }) : "");
}

/** A participant as it is said: its name, its note after it in parentheses. */
const nameSaid = (n: NameNote) => `${n.name}${n.note ? ` (${n.note})` : ""}`;

/**
 * What a check that rewrites by rules does with what it found: each said, all set right, what it set right and not undone
 * yet, all put back; the person's question (English: an agent is told it) and the commit messages.
 */
interface Rewriter {
  example(t: T, item: unknown): string;
  /** More numbers of what was found, for its line (house-people: how many of each kind). */
  counts?(items: unknown[]): Record<string, number>;
  /** strom fixes show lists every one, not the first few. */
  whole?: true;
  /** One it found and leaves as it is, with why (street-places). */
  left?(t: T, item: unknown): string;
  /** `towns`: a person's answers on bare numbers kept with it (street-places). */
  apply(tree: Tree, items: unknown[], config: ((c: TreeConfig) => void) | undefined, towns?: TownAnswers, answers?: NumberAnswers): { changed: number; records: number };
  /** What only the person can tell of one it found, asked one by one (fact-numbers): answered all, else it is left. */
  questions?(t: T, item: unknown): { key: string; question: string; choices: { value: number; label: string }[] }[];
  done(tree: Tree): number;
  undo(tree: Tree, config: (c: TreeConfig) => void): { restored: number; records: number; left: number };
  ask: string;
  askUndo: string;
  fixed(key: string, n: number, records: number): string;
  undone(key: string, n: number, left: number): string;
}

const REWRITERS: Record<string, Rewriter> = {
  "participant-names": {
    // one name set apart: its fact, its role, before → after
    example: (t, item) => {
      const r = item as NameRewrite;
      return t("ui.fixes.participant-names.example", {
        event: r.event,
        role: t(`ui.show.role.${r.role}` as UIKey),
        before: nameSaid(r.before),
        name: r.after.name,
        note: r.after.note ? t("ui.fixes.participant-names.note", { note: r.after.note }) : "",
      });
    },
    apply: (tree, items, config) => applyNameRewrites(tree, items as NameRewrite[], VERSION, config),
    done: (tree) => nameRewritesDone(tree).length,
    undo: (tree, config) => undoNameRewrites(tree, config),
    ask: "Set the names of participants apart from their notes?",
    askUndo: "Put the names of participants back as they were?",
    fixed: (key, n, records) => `Fix ${key}: ${n} participant names set apart from their notes in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} participant names put back as they were${left ? `, ${left} changed since left` : ""}`,
  },
  "app-shapes": {
    // one thing a sync took for the user's edit: what, the research's value and the app's
    example: (t, item) => {
      const r = item as ShapeFix;
      return t(`ui.fixes.app-shapes.example.${r.kind}` as UIKey, { input: r.input, id: r.kind === "conflict" ? r.conflict : r.event, owner: r.owner, ours: r.ours, theirs: r.theirs });
    },
    apply: (tree, items, config) => applyAppShapes(tree, items as ShapeFix[], VERSION, config),
    done: (tree) => appShapesDone(tree).length,
    undo: (tree, config) => undoAppShapes(tree, config),
    ask: "Set right what an older strom took for edits in sends of the Strom app?",
    askUndo: "Put back what the fix of the Strom app's periods and ages set right?",
    fixed: (key, n, records) => `Fix ${key}: ${n} periods and ages of the Strom app taken as the research has them, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} periods and ages of the Strom app put back as the syncs left them${left ? `, ${left} changed since left` : ""}`,
  },
  "street-places": {
    // one fact: its place before → the municipality, the house it gets, the place record of the municipality
    example: (t, item) => {
      const r = item as StreetFix;
      return t("ui.fixes.street-places.example", {
        event: r.event,
        before: r.before.place,
        place: r.after.place,
        house: r.after.house && r.after.house !== r.before.house ? t("ui.fixes.street-places.house", { house: r.after.house }) : "",
        record: r.record ? ` (${r.record})` : "",
      });
    },
    left: (t, item) => {
      const r = item as StreetLeft;
      return t("ui.fixes.street-places.kept", { event: r.event, place: r.place, house: r.house, street: r.street });
    },
    apply: (tree, items, config, towns) => applyStreetPlaces(tree, items as StreetFix[], VERSION, config, towns),
    done: (tree) => streetPlacesDone(tree).length,
    undo: (tree, config) => undoStreetPlaces(tree, config),
    ask: "Set the streets and house numbers out of the places of facts into their houses?",
    askUndo: "Put the places and houses of the facts back as they were?",
    fixed: (key, n, records) => `Fix ${key}: ${n} places of facts set to the municipality, the street and the number to the house, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} places of facts put back as they were${left ? `, ${left} changed since left` : ""}`,
  },
  "edit-decisions": {
    // one conflict opened again: its title, its people, what the agent decided
    example: (t, item) => {
      const r = item as EditDecisionFix;
      return t("ui.fixes.edit-decisions.example", { conflict: r.conflict, title: r.title, subject: r.subject.join(", "), resolution: short(r.decided.resolution ?? "") });
    },
    left: (t, item) => {
      const r = item as EditDecisionLeft;
      return t(`ui.fixes.edit-decisions.kept.${r.why}` as UIKey, { conflict: r.conflict, title: r.title });
    },
    apply: (tree, items, config) => applyEditDecisions(tree, items as EditDecisionFix[], VERSION, config),
    done: (tree) => editDecisionsDone(tree).length,
    undo: (tree, config) => undoEditDecisions(tree, config),
    ask: "Open again for the user the disagreements with the user's own edits that an agent decided?",
    askUndo: "Close again as the agent decided them the disagreements the fix opened?",
    fixed: (key, n, records) => `Fix ${key}: ${n} disagreements with the user's own edits an agent decided opened again for the user, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} disagreements closed again as the agent decided them${left ? `, ${left} changed since left` : ""}`,
  },
  "woken-waits": {
    // one task set waiting again: what it is, the book whose images woke it, why that was wrong
    example: (t, item) => {
      const r = item as WokenWaitFix;
      return t(`ui.fixes.woken-waits.example.${r.why}` as UIKey, { task: r.task, what: short(r.what), recordset: r.recordset, date: r.woken.slice(0, 10) });
    },
    left: (t, item) => {
      const r = item as WokenWaitLeft;
      return t("ui.fixes.woken-waits.kept", { task: r.task, what: short(r.what), recordset: r.recordset });
    },
    apply: (tree, items, config) => applyWokenWaits(tree, items as WokenWaitFix[], VERSION, config),
    done: (tree) => wokenWaitsDone(tree).length,
    undo: (tree, config) => undoWokenWaits(tree, config),
    ask: "Set waiting again the tasks images woke though they waited for somebody's answer?",
    askUndo: "Put the tasks the fix set waiting again back in the queue?",
    fixed: (key, n, records) => `Fix ${key}: ${n} tasks images woke though they waited for somebody's answer set waiting again, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} tasks put back in the queue as images woke them${left ? `, ${left} changed since left` : ""}`,
  },
  readers: {
    // one source no more read by the user: its title, the first write of "user" a run of many wrote
    example: (t, item) => {
      const r = item as ReaderFix;
      return t("ui.fixes.readers.example", { source: r.source, title: short(r.title), date: r.at.slice(0, 10) });
    },
    left: (t, item) => {
      const r = item as ReaderKept;
      return t("ui.fixes.readers.kept", { source: r.source, title: short(r.title) });
    },
    apply: (tree, items, config) => applyReaders(tree, items as ReaderFix[], VERSION, config),
    done: (tree) => readersDone(tree).length,
    undo: (tree, config) => undoReaders(tree, config),
    ask: "Take \"read by the user\" from the sources only a run of many writes wrote (an import, a conversion, a batch)?",
    askUndo: "Give the sources the fix took it from \"read by the user\" back?",
    fixed: (key, n, records) => `Fix ${key}: ${n} sources no more read by the user, ${records} a person wrote by hand kept`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} sources read by the user again${left ? `, ${left} changed since left` : ""}`,
  },
  "proven-originals": {
    // one fact made probable: whose, what, when, the status it gets
    example: (t, item) => {
      const r = item as ProvenFix;
      return t("ui.fixes.proven-originals.example", { event: r.event, owner: r.owner, kind: kindWord(t, r.kind), date: r.date ?? "", to: t(r.to === "possible" ? "ui.st.possible" : "ui.st.probable") });
    },
    left: (t, item) => {
      const r = item as ProvenLeft;
      return t("ui.fixes.proven-originals.kept", { event: r.event, owner: r.owner, kind: kindWord(t, r.kind), date: r.date ?? "" });
    },
    apply: (tree, items, config) => applyProven(tree, items as ProvenFix[], VERSION, config),
    done: (tree) => provenDone(tree).length,
    undo: (tree, config) => undoProven(tree, config),
    ask: "Make probable the facts proven without the original record that no person made proven?",
    askUndo: "Make the facts the fix made probable proven again?",
    fixed: (key, n, records) => `Fix ${key}: ${n} facts proven without the original record made probable, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} facts proven again${left ? `, ${left} changed since left` : ""}`,
  },
  origins: {
    // one value marked: what it is, whose it is now said to be (an import's key, a source of an import its key)
    example: (t, item) => {
      const r = item as OriginMark;
      if (r.kind === "source") return t("ui.fixes.origins.example.source", { source: r.source, title: short(r.title), key: r.key });
      if (r.kind === "ids") return t("ui.fixes.origins.example.ids", { owner: r.owner, source: r.entry.source, xref: r.entry.xref ?? "" });
      const what = r.kind === "fact" ? `${r.event} · ${r.owner}` : r.kind === "name" ? `${r.person} · ${r.name.replace(/\//g, "").replace(/\s+/g, " ").trim()}` : `${r.person} · ${t("ui.conflict.sex")}`;
      return t(r.by === "user" ? "ui.fixes.origins.example.user" : r.by === "tree" ? "ui.fixes.origins.example.tree" : "ui.fixes.origins.example.import", { what, source: r.source ?? "" });
    },
    apply: (tree, items, config) => applyOrigins(tree, items as OriginMark[], VERSION, config),
    done: (tree) => originsDone(tree).length,
    undo: (tree, config) => undoOrigins(tree, config),
    ask: "Mark where the values came from (an imported family tree, the user's own)? Only marks: no value changes.",
    askUndo: "Take the marks of where the values came from off again?",
    fixed: (key, n, records) => `Fix ${key}: where the values came from marked, ${n} marks in ${records} records (only marks, no value changed)`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} marks of where the values came from taken off${left ? `, ${left} changed since left` : ""}`,
  },
  "verify-originals": {
    // one fact to verify against its original: what, when, whose
    example: (t, item) => {
      const r = item as VerifyItem;
      return t("ui.fixes.verify-originals.example", { event: r.event, kind: kindWord(t, r.kind), date: r.date ?? "", owner: r.owner });
    },
    apply: (tree, items, config) => applyVerify(tree, items as VerifyItem[], VERSION, config),
    done: (tree) => verifyDone(tree),
    undo: (tree, config) => undoVerify(tree, config),
    ask: "Queue the facts citing their original record, probable or possible still, to be verified against it (one task per person)?",
    askUndo: "Drop the tasks of verification the fix queued that nobody started?",
    fixed: (key, n, records) => `Fix ${key}: ${n} facts citing their original queued to be verified against it, in ${records} tasks`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} tasks of verification nobody started dropped${left ? `, ${left} at work or done left` : ""}`,
  },
  "name-status": {
    // one name made probable: whose, the name, the records of the research's that name the person so
    example: (t, item) => {
      const r = item as NameStatusFix;
      return t("ui.fixes.name-status.example", { person: r.person, name: r.name.replace(/\//g, "").replace(/\s+/g, " ").trim(), sources: r.sources.join(", "), to: t("ui.st.probable") });
    },
    apply: (tree, items, config) => applyNameStatus(tree, items as NameStatusFix[], VERSION, config),
    done: (tree) => nameStatusDone(tree).length,
    undo: (tree, config) => undoNameStatus(tree, config),
    ask: "Make probable the names with no status that a record of the research's names (never proven, never the user's own)?",
    askUndo: "Take the status the fix gave the names off again?",
    fixed: (key, n, records) => `Fix ${key}: ${n} names a record of the research's names made probable, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, the status taken off ${n} names${left ? `, ${left} changed since left` : ""}`,
  },
  "app-edits": {
    // one question closed: whose, the value there was, the one that holds
    example: (t, item) => {
      const r = item as AppEditFix;
      return t("ui.fixes.app-edits.example", { conflict: r.conflict, title: short(r.title), was: short(r.was) || "—", value: short(r.value) || "—" });
    },
    // each said: the person looks at what was closed for them
    whole: true,
    apply: (tree, items, config) => applyAppEdits(tree, items as AppEditFix[], VERSION, config),
    done: (tree) => appEditsDone(tree).length,
    undo: (tree, config) => undoAppEdits(tree, config),
    ask: "Close the questions of what the user changed in the Strom app that would not be asked now, with the user's value?",
    askUndo: "Open the questions the fix closed again, with the values as they were?",
    fixed: (key, n, records) => `Fix ${key}: ${counted(n, "question")} of the user's changes in the Strom app closed for the user, in ${counted(records, "record")}`,
    undone: (key, n, left) => `Fix ${key}: undone, ${counted(n, "question")} open again${left ? `, ${left} changed since left` : ""}`,
  },
  "contact-residences": {
    // one residence of a contact: whose, which, what becomes of it (its e-mails to the contact, or its label off the house)
    example: (t, item) => {
      const r = item as ContactFix;
      const result =
        r.how === "retract"
          ? t("ui.fixes.contact-residences.example.retract", { emails: r.emails.join(", ") })
          : t("ui.fixes.contact-residences.example.house", { house: r.house ?? "" });
      return t("ui.fixes.contact-residences.example", { owner: r.owner, event: r.event, result });
    },
    left: (t, item) => {
      const r = item as ContactLeft;
      return t("ui.fixes.contact-residences.kept", { owner: r.owner, event: r.event, why: t(`ui.fixes.contact-residences.kept.${r.why}` as UIKey) });
    },
    apply: (tree, items, config) => applyContactResidences(tree, items as ContactFix[], VERSION, config),
    done: (tree) => contactResidencesDone(tree).length,
    undo: (tree, config) => undoContactResidences(tree, config),
    ask: "Move the e-mails out of the residences that are contacts into the persons' contacts (the residences withdrawn)?",
    askUndo: "Put the residences of contacts back as they were and take off the e-mails the fix added?",
    fixed: (key, n, records) => `Fix ${key}: ${n} residences of contacts set right, their e-mails in the persons' contacts, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} residences of contacts put back as they were${left ? `, ${left} changed since left` : ""}`,
  },
  "house-numbers": {
    // one fact's house: whose, which, its house before (or its note) → after
    example: (t, item) => {
      const r = item as HouseNumberFix;
      return t(r.how === "note" ? "ui.fixes.house-numbers.example.note" : "ui.fixes.house-numbers.example", { owner: r.owner, event: r.event, before: r.before ?? "", after: r.after });
    },
    left: (t, item) => {
      const r = item as HouseNumberLeft;
      return t("ui.fixes.house-numbers.kept", { owner: r.owner, event: r.event, numbers: r.numbers.join(", ") });
    },
    apply: (tree, items, config) => applyHouseNumbers(tree, items as HouseNumberFix[], VERSION, config),
    done: (tree) => houseNumbersDone(tree).length,
    undo: (tree, config) => undoHouseNumbers(tree, config),
    ask: "Set the house numbers of facts right (the marker before a number taken off, a number of a note to the house)?",
    askUndo: "Put the houses of the facts back as they were?",
    fixed: (key, n, records) => `Fix ${key}: ${n} house numbers of facts set right, in ${records} records`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n} houses of facts put back as they were${left ? `, ${left} changed since left` : ""}`,
  },
  "book-counts": {
    // one book: which, its archive, its images on disk — and how another count is written instead
    example: (t, item) => {
      const r = item as BookCountFix;
      return t(r.archive ? "ui.fixes.book-counts.example" : "ui.fixes.book-counts.example.local", { recordset: r.recordset, title: short(r.title), archive: r.archive ?? "", n: r.images });
    },
    apply: (tree, items, config) => applyBookCounts(tree, items as BookCountFix[], VERSION, config),
    done: (tree) => bookCountsDone(tree).length,
    undo: (tree, config) => undoBookCounts(tree, config),
    ask: "Write each book's count of images as its images on disk 1…N say (another count: strom recordset edit B… --images <n>)?",
    askUndo: "Take off the counts of images the fix wrote on books?",
    fixed: (key, n, records) => `Fix ${key}: ${n === 1 ? "1 book's count" : `${n} books' counts`} of images written as their images on disk 1…N, in ${counted(records, "record")}`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n === 1 ? "1 book's count" : `${n} books' counts`} of images taken off${left ? `, ${left} changed since left` : ""}`,
  },
  "again-waits": {
    // one task: what it is, its book, the images its text names its wait did not hold
    example: (t, item) => {
      const r = item as AgainWaitFix;
      return t("ui.fixes.again-waits.example", { task: r.task, what: short(r.what), recordset: r.recordset, added: r.added, images: r.after.images });
    },
    apply: (tree, items, config) => applyAgainWaits(tree, items as AgainWaitFix[], VERSION, config),
    done: (tree) => againWaitsDone(tree).length,
    undo: (tree, config) => undoAgainWaits(tree, config),
    ask: "Let the tasks saving images once more wait for every image their text names (those whose new copy did not come counted missing)?",
    askUndo: "Put the waits of the tasks the fix set right back as they were?",
    fixed: (key, n, records) => `Fix ${key}: ${n === 1 ? "1 task saving images once more waits for every image its text names" : `${n} tasks saving images once more wait for every image their text names`}, in ${counted(records, "record")}`,
    undone: (key, n, left) => `Fix ${key}: undone, ${counted(n, "wait")} of tasks put back as they were${left ? `, ${left} changed since left` : ""}`,
  },
  "image-pages": {
    // one source: which, the image its entry is on, the page it gets — and one left, with why
    example: (t, item) => {
      const r = item as ImagePageFix;
      return t("ui.fixes.image-pages.example", { source: r.source, title: short(r.title), image: r.image, url: r.to, way: t(`ui.fixes.image-pages.way.${r.way}` as UIKey) });
    },
    left: (t, item) => {
      const r = item as ImagePageLeft;
      return t(r.image !== undefined ? "ui.fixes.image-pages.kept" : "ui.fixes.image-pages.kept.none", { source: r.source, title: short(r.title), image: r.image ?? 0, why: t(`ui.fixes.image-pages.kept.${r.why}` as UIKey) });
    },
    apply: (tree, items, config) => applyImagePages(tree, items as ImagePageFix[], VERSION, config),
    done: (tree) => imagePagesDone(tree).length,
    undo: (tree, config) => undoImagePages(tree, config),
    ask: "Give the sources linking their book the page of the image their entry is on?",
    askUndo: "Put the book's address back on the sources the fix gave an image's page?",
    fixed: (key, n, records) => `Fix ${key}: ${n === 1 ? "1 source links" : `${n} sources link`} the page of the image ${n === 1 ? "its" : "their"} entry is on instead of the book, in ${counted(records, "record")}`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n === 1 ? "1 source links" : `${n} sources link`} the book again${left ? `, ${left} changed since left` : ""}`,
  },
  "fact-numbers": {
    // one number: each fact of it, the one that keeps it first
    example: (t, item) => {
      const r = item as FactNumberFix;
      return t("ui.fixes.fact-numbers.example", { id: r.id, first: numberedFact(t, r.facts[0]!), others: r.facts.slice(1).map((f) => numberedFact(t, f)).join("; ") });
    },
    left: (t, item) => {
      const r = item as FactNumberLeft;
      return t(`ui.fixes.fact-numbers.kept.${r.why}` as UIKey, { id: r.id, record: r.record });
    },
    whole: true,
    counts: (items) => ({ asks: (items as FactNumberFix[]).reduce((n, f) => n + f.asks.length, 0) }),
    questions: (t, item) => {
      const r = item as FactNumberFix;
      return r.asks.map((a) => ({
        key: askKey(r.id, a.record),
        question: t("ui.fixes.fact-numbers.which", { id: r.id, record: a.title ? `${a.record} (${short(a.title)})` : a.record }),
        choices: a.facts.map((i) => ({ value: i, label: numberedFact(t, r.facts[i]!) })),
      }));
    },
    apply: (tree, items, config, _towns, answers) => applyFactNumbers(tree, items as FactNumberFix[], VERSION, config, answers),
    // nothing is put back: two facts would have one number again
    done: () => 0,
    undo: () => ({ restored: 0, records: 0, left: 0 }),
    ask: "Give each fact that shares its number with another a number of its own?",
    askUndo: "Give two facts one number again?",
    fixed: (key, n, records) => `Fix ${key}: ${n === 1 ? "1 fact" : `${n} facts`} given a number of ${n === 1 ? "its" : "their"} own, in ${counted(records, "record")}`,
    undone: (key) => `Fix ${key}: nothing to put back`,
  },
  "house-people": {
    // one holder or resident: the house, the item and its name, the person of the tree, what tells it
    example: (t, item) => {
      const r = item as HousePeopleFix;
      return t(r.off ? "ui.fixes.house-people.example.off" : "ui.fixes.house-people.example", { house: r.house, item: r.item, name: short(r.name), person: r.person, why: r.why.map((w) => t(`ui.fixes.house-people.why.${w}` as UIKey)).join(", ") });
    },
    counts: (items) => {
      const off = (items as HousePeopleFix[]).filter((r) => r.off).length;
      return { link: items.length - off, off };
    },
    whole: true,
    apply: (tree, items, config) => applyHousePeople(tree, items as HousePeopleFix[], VERSION, config),
    done: (tree) => housePeopleDone(tree).length,
    undo: (tree, config) => undoHousePeople(tree, config),
    ask: "Link the holders and residents of houses who are a person of the tree for certain to that person (their hypotheses of the family put aside), and make those linked by the name, municipality and years alone candidates again?",
    askUndo: "Put the links of holders and residents of houses back as they were before the fix?",
    fixed: (key, n, records) => `Fix ${key}: ${n === 1 ? "1 holder or resident" : `${n} holders and residents`} of houses set right (linked to the tree, or a candidate again), in ${counted(records, "record")}`,
    undone: (key, n, left) => `Fix ${key}: undone, ${n === 1 ? "1 holder or resident" : `${n} holders and residents`} of houses as before${left ? `, ${left} changed since left` : ""}`,
  },
  "child-occupations": {
    // one fact: whose, which, the column's words, the age then, the record whose transcript keeps them
    example: (t, item) => {
      const r = item as ChildOccupationFix;
      return t(r.sources.length ? "ui.fixes.child-occupations.example" : "ui.fixes.child-occupations.example.none", { owner: r.owner, event: r.event, value: short(r.value), age: r.age, sources: r.sources.join(", ") });
    },
    left: (t, item) => {
      const r = item as ChildOccupationLeft;
      return t("ui.fixes.child-occupations.kept", { owner: r.owner, event: r.event, value: short(r.value), age: r.age, why: t(`ui.fixes.child-occupations.kept.${r.why}` as UIKey) });
    },
    apply: (tree, items, config) => applyChildOccupations(tree, items as ChildOccupationFix[], VERSION, config),
    done: (tree) => childOccupationsDone(tree).length,
    undo: (tree, config) => undoChildOccupations(tree, config),
    ask: "Withdraw the occupations of children that are only a form's column (at home, child, none, pupil) — the words stay in the record's transcript?",
    askUndo: "Put the occupations of children the fix withdrew back as they were?",
    fixed: (key, n, records) => `Fix ${key}: ${counted(n, "column")} of occupations of children withdrawn, in ${counted(records, "record")}`,
    undone: (key, n, left) => `Fix ${key}: undone, ${counted(n, "occupation")} of children put back as they were${left ? `, ${left} changed since left` : ""}`,
  },
};

/** A kind of fact in the person's words: "narození"; a kind with no word as it is written. */
const kindWord = (t: T, kind: string) => {
  const key = eventKey(kind);
  return key ? t(key) : kind;
};

/** A fact of a shared number in the person's words: "narození 1812 – Jan Lhoták (P0001)". */
const numberedFact = (t: T, f: NumberedFact) =>
  `${f.kind === "EVEN" && f.label ? f.label : kindWord(t, f.kind)}${f.when ? ` ${f.when}` : ""} – ${f.name ? `${f.name} (${f.owner})` : f.owner}`;

/** A text said in one line of an example: at most 80 characters, "…" where cut. */
const short = (text: string) => {
  const one = text.replace(/\s+/gu, " ").trim();
  return one.length > 80 ? `${one.slice(0, 79).trimEnd()}…` : one;
};

const rewriterOf = (id: string): Rewriter => {
  const r = REWRITERS[id];
  if (!r) throw new Error(`no rewriter for ${id}`);
  return r;
};

/** The places of a municipality with numbers alone after its name, as written: the first few, how many in all. */
const townPlaces = (town: StreetTown) => (town.places.length > 3 ? `${town.places.slice(0, 3).join(", ")} … (${town.places.length})` : town.places.join(", "));

/** A line of what a check says, and whether it is said before its question (brief: what, how many, what it costs). */
type Told = readonly [string | undefined, boolean];

/** The lines told, in their order: all of them (strom fixes show), or the brief ones and the rest (behind [?] Details). */
function told(lines: readonly Told[]): { all: string[]; brief: string[]; more: string[] } {
  const kept = lines.filter((l): l is readonly [string, boolean] => l[0] !== undefined);
  return { all: kept.map((l) => l[0]), brief: kept.filter((l) => l[1]).map((l) => l[0]), more: kept.filter((l) => !l[1]).map((l) => l[0]) };
}

/** A check that rewrites by rules: what it is, what it found, examples, what setting it right does and does not. */
function rewriteDetail(t: T, s: FixState): string[] {
  return rewriteTold(t, s, true).all;
}

/** `whole`: every one found listed where the check does so (strom fixes show), else the first few. */
function rewriteTold(t: T, s: FixState, whole = false): ReturnType<typeof told> {
  const f = s.found;
  const rewrites = f.rewrites ?? [];
  const towns = f.towns ?? [];
  const id = s.check.id;
  // a check applied by itself once (verify-originals): what it found then and set right, its examples
  const done = !rewrites.length && !f.unsplit && f.done?.count ? f.done : undefined;
  const shown: unknown[] = done ? done.items : rewrites;
  const examples = whole && rewriterOf(id).whole ? shown.length : EXAMPLES;
  return told([
    [`${id} · ${t(`ui.fixes.${id}.name` as UIKey)} — ${stateText(t, s)}`, true],
    [t(`ui.fixes.${id}.what` as UIKey, { since: s.check.since }), false],
    [
      rewrites.length || f.unsplit
        ? t(`ui.fixes.${id}.found` as UIKey, { found: rewrites.length + (f.unsplit ?? 0), split: rewrites.length, unsplit: f.unsplit ?? 0, ...rewriterOf(id).counts?.(rewrites) })
        : done
          ? t(`ui.fixes.${id}.found` as UIKey, { found: done.count, split: done.count, unsplit: 0 })
          : towns.length
            ? undefined
            : t("ui.fixes.found.none"),
      true,
    ],
    // what it changes, as examples: seen before the question
    ...shown.slice(0, examples).map((r) => [rewriterOf(id).example(t, r), true] as const),
    [shown.length > examples ? t(`ui.fixes.${id}.more` as UIKey, { n: shown.length - examples, id }) : undefined, true],
    [done ? t(`ui.fixes.${id}.done` as UIKey, { n: done.count, records: done.records, id }) : undefined, false],
    // what it leaves as it is, each with why
    ...(f.left ?? []).slice(0, EXAMPLES).map((r) => [rewriterOf(id).left?.(t, r) ?? "", false] as const),
    [(f.left?.length ?? 0) > EXAMPLES ? t(`ui.fixes.${id}.more` as UIKey, { n: f.left!.length - EXAMPLES, id }) : undefined, false],
    // numbers alone after a municipality: each municipality, set right only on a person's word for all of it (asked
    // one by one after it, each with its own examples)
    [towns.length ? t("ui.fixes.street-places.bare") : undefined, false],
    ...towns.slice(0, EXAMPLES).map((x) => [t("ui.fixes.street-places.town", { town: x.town, n: x.fixes.length, places: townPlaces(x) }), false] as const),
    [towns.length > EXAMPLES ? t(`ui.fixes.${id}.more` as UIKey, { n: towns.length - EXAMPLES, id }) : undefined, false],
    [rewrites.length || towns.length ? t(`ui.fixes.${id}.does` as UIKey, { id }) : undefined, false],
    [rewrites.length || towns.length ? t(`ui.fixes.${id}.not` as UIKey, { id }) : undefined, false],
  ]);
}

/** What it is, what it found, what setting it right does and does not, and what it would take. */
function detail(ctx: Context, tree: Tree, t: T, s: FixState): string[] {
  if (s.check.remedy === "rewrite") return rewriteDetail(t, s);
  return detailTold(ctx, tree, t, s).all;
}

/**
 * Before the question at a person's terminal (spec 144 K6): what it is, how many it found, what it costs — the rest
 * (what happened, examples, what it does and does not, the narrower stages) behind [?] Details. Paid work stays clear
 * without it: the cost of each choice stands beside it too.
 */
function detailTold(ctx: Context, tree: Tree, t: T, s: FixState): ReturnType<typeof told> {
  if (s.check.remedy === "rewrite") return rewriteTold(t, s);
  const f = s.found;
  const agent = readerAgent(ctx, tree);
  const values = textValues(t, s);
  const groups = byReading(f.items);
  return told([
    [`${s.check.id} · ${t(`ui.fixes.${s.check.id}.name` as UIKey)} — ${stateText(t, s)}`, true],
    // new-model with nothing read with another model: nothing to say what changed
    [!f.models && s.check.id === "new-model" ? t(`ui.fixes.${s.check.id}.idle` as UIKey) : t(`ui.fixes.${s.check.id}.what` as UIKey, values), false],
    [foundText(t, s), true],
    ...groups.slice(0, EXAMPLES).map((g) => [exampleText(t, g), false] as const),
    [groups.length > EXAMPLES ? t("ui.fixes.more", { n: groups.length - EXAMPLES, id: s.check.id }) : undefined, false],
    [f.estimated ? t("ui.fixes.estimated.why") : undefined, false],
    [f.items.length ? t(`ui.fixes.${s.check.id}.does` as UIKey, values) : undefined, false],
    [f.items.length ? t(`ui.fixes.${s.check.id}.not` as UIKey, values) : undefined, false],
    [f.items.length ? estimateText(t, estimateOf(ctx, tree, readersOf(f.items)), agent) : undefined, true],
    ...stagesText(ctx, tree, t, groups).map((l) => [l, false] as const),
  ]);
}

function stateData(ctx: Context, tree: Tree, s: FixState, all = false) {
  if (s.check.remedy === "rewrite") {
    const rewrites = s.found.rewrites ?? [];
    // a check applied by itself once (verify-originals): what it found then and set right — nothing of it waits
    const done = !rewrites.length && !s.found.unsplit && s.found.done?.count ? s.found.done : undefined;
    const shown: unknown[] = done ? done.items : rewrites;
    return {
      id: s.check.id,
      since: s.check.since,
      paid: s.check.paid,
      remedy: s.check.remedy,
      state: s.state,
      ...(s.decision ? { decision: s.decision } : {}),
      found: {
        count: rewrites.length + (s.found.unsplit ?? 0) + townCount(s.found) + (done?.count ?? 0),
        split: rewrites.length + (done?.count ?? 0),
        unsplit: s.found.unsplit ?? 0,
        ...(s.found.towns ? { bare: townCount(s.found) } : {}),
      },
      ...(done ? { done: done.unit === "marks" ? { marks: done.count, records: done.records, people: done.people } : done.unit === "conflicts" ? { conflicts: done.count, records: done.records } : { facts: done.count, people: done.people, tasks: done.records, ...(done.at ? { at: done.at } : {}) } } : {}),
      items: all ? shown : shown.slice(0, EXAMPLES),
      ...(s.found.left ? { left: all ? s.found.left : s.found.left.slice(0, EXAMPLES) } : {}),
      // municipalities with numbers alone after the name: set right only on a person's answer for each (strom fixes run)
      ...(s.found.towns
        ? {
            towns: s.found.towns.map((x) => ({
              town: x.town,
              count: x.fixes.length,
              places: all ? x.places : x.places.slice(0, EXAMPLES),
              items: all ? x.fixes : x.fixes.slice(0, EXAMPLES),
            })),
          }
        : {}),
    };
  }
  const items = all ? s.found.items : s.found.items.slice(0, EXAMPLES);
  return {
    id: s.check.id,
    ...(s.key !== s.check.id ? { key: s.key } : {}),
    since: s.check.since,
    paid: s.check.paid,
    state: s.state,
    ...(s.decision ? { decision: s.decision } : {}),
    found: { count: s.found.items.length, readings: s.found.readings, exact: s.found.exact, estimated: s.found.estimated, unjudged: s.found.unjudged },
    ...(s.found.models ? { models: s.found.models } : {}),
    ...(s.found.items.length ? { estimate: estimateOf(ctx, tree, readersOf(s.found.items)), stages: stagesOf(byReading(s.found.items)) } : {}),
    items,
  };
}

function stateOfCheck(ctx: Context, tree: Tree, id: string): FixState {
  const check = fixCheck(id);
  if (!check) throw new UsageError(`no check "${id}"`, { hint: `strom fixes (the checks: ${FIX_CHECKS.map((c) => c.id).join(", ")})` });
  const env = fixEnv(ctx, tree);
  // a check this research has not (one that reads, in an archive): looked at alone, what waits not kept
  if (!checksHere(tree).includes(check)) return fixStates(tree, env, { checks: [check], keep: false })[0]!;
  return fixStates(tree, env, { keep: !ctx.backupFailed }).find((s) => s.check.id === id)!;
}

/**
 * Set a check that rewrites right at the person's terminal (participant-names, app-shapes): what it is and found, then
 * the choice — set them right, leave them as they are, or later (Enter). One operation and one commit, free, also in an
 * archive.
 */
async function runRewrite(ctx: Context, tree: Tree, t: T, s: FixState): Promise<{ decided?: "declined" | "fixed"; changed: number; records: number }> {
  const id = s.check.id;
  const out = (l = "") => ctx.io.stdout(l + "\n");
  const rewrites = s.found.rewrites ?? [];
  const towns = s.found.towns ?? [];
  // a question follows: what it is, how many and its examples before it, the rest behind [?] Details
  const said = detailTold(ctx, tree, t, s);
  const asks = rewrites.length > 0 || towns.length > 0;
  for (const l of asks ? said.brief : said.all) out(saidLines(l, ctx.style).join("\n"));
  if (!asks) return { changed: 0, records: 0 };
  const details = said.more.length ? { details: () => said.more.join("\n") } : {};
  const take: unknown[] = [];
  if (rewrites.length) {
    const choices = [{ label: t(`ui.fixes.${id}.all` as UIKey, { n: rewrites.length }) }, { label: t("ui.fixes.decline") }];
    // the person's yes on their device to this very question (the link's, cli/menu-links.ts fixesDo): taken once
    const onDevice = ctx.interactive && !isAgent(ctx.env) && takeYes(tree.root, ctx.env.STROM_DEVICE_YES, `fixes run ${id}`, fromDevice(ctx.env)?.id);
    const pick = onDevice ? 0 : await ctx.choose(t(`ui.fixes.${id}.ask` as UIKey), choices, choices.length, { back: t("ui.fixes.later"), ...details });
    if (pick === undefined) {
      out(saidLines(t("ui.fixes.later.said", { id }), ctx.style).join("\n"));
      return { changed: 0, records: 0 };
    }
    if (pick === 1) {
      tree.withTreeLock(() => {
        decide(tree, s.key, "declined");
        tree.commit(`Fix ${s.key}: left as it is`);
      });
      out(t("ui.fixes.declined", { id }));
      return { decided: "declined", changed: 0, records: 0 };
    }
    addAll(take, rewrites);
  }
  // numbers alone after a municipality ("Lhota 16"): the person's word for each municipality, its facts shown first
  // (Enter: later, nothing kept)
  const answers: TownAnswers = {};
  const kept: string[] = [];
  for (const town of towns) {
    out("");
    out(t("ui.fixes.street-places.town", { town: town.town, n: town.fixes.length, places: townPlaces(town) }));
    for (const r of town.fixes.slice(0, EXAMPLES)) out(rewriterOf(id).example(t, r));
    if (town.fixes.length > EXAMPLES) out(t(`ui.fixes.${id}.more` as UIKey, { n: town.fixes.length - EXAMPLES, id }));
    const choices = [{ label: t("ui.fixes.street-places.town.yes", { town: town.town, n: town.fixes.length }) }, { label: t("ui.fixes.street-places.town.no", { town: town.town }) }];
    const a = await ctx.choose(t("ui.fixes.street-places.town.ask", { town: town.town }), choices, choices.length, { back: t("ui.fixes.later"), ...details });
    if (a === undefined) continue;
    answers[town.key] = { town: town.town, houses: a === 0 };
    if (a === 0) addAll(take, town.fixes);
    else kept.push(town.town);
  }
  // what only the person can tell (fact-numbers: a record that may mean either fact), one by one — Enter: later, what it
  // is of left whole
  const w = rewriterOf(id);
  const replies: NumberAnswers = {};
  let waiting = 0;
  if (w.questions)
    for (const item of [...take]) {
      for (const q of w.questions(t, item)) {
        const a = await ctx.choose(q.question, q.choices.map((c) => ({ label: c.label })), q.choices.length, { back: t("ui.fixes.later"), ...details });
        if (a !== undefined) {
          replies[q.key] = q.choices[a]!.value;
          continue;
        }
        take.splice(take.indexOf(item), 1);
        waiting++;
        break;
      }
    }
  if (!take.length && !Object.keys(answers).length) {
    out(saidLines(t("ui.fixes.later.said", { id }), ctx.style).join("\n"));
    return { changed: 0, records: 0 };
  }
  const r = tree.withTreeLock(() => {
    // what it sets right, the answers and the decision: one operation, one commit
    const done = w.apply(tree, take, take.length ? decisionChange(s.key, "fixed") : undefined, answers, replies);
    if (done.changed) tree.commit(w.fixed(s.key, done.changed, done.records));
    else tree.commit(`Fix ${s.key}: numbers after a municipality answered (${Object.keys(answers).length})`);
    return done;
  });
  if (take.length) out(t(`ui.fixes.${id}.done` as UIKey, { n: r.changed, records: r.records, id }));
  if (waiting) out(saidLines(t("ui.fixes.later.said", { id }), ctx.style).join("\n"));
  if (kept.length) out(t("ui.fixes.street-places.town.kept", { towns: kept.join(", "), id }));
  return { ...(take.length ? { decided: "fixed" as const } : {}), changed: r.changed, records: r.records };
}

/** The person's own decision: in their terminal alone (an agent, a run nobody watches: exit 4, with the command). */
function personOnly(ctx: Context, t: T, question: string, set: string, says: "ui.fixes.person" | "ui.fixes.person.decide" = "ui.fixes.person"): void {
  ctx.requireHuman(question, set, "fixes", t(says, { command: set }), { window: false });
}

/** The earlier reader's blocks of the image read. */
function blocksOf(tree: Tree, stem: string, media: Media): Block[] {
  const r = loadReadings(tree).find((x) => x.stem === stem);
  return (r?.blocks ?? []).filter((b) => b.media === media.id || (b.recordset === media.recordset && b.num !== undefined && b.num === media.image));
}

interface Reread {
  item: FixItem;
  result: Compared;
  /** The facts each reading read that the other does not (differ, refined). */
  differs?: Pick<Comparison, "before" | "now">;
  reading?: string;
  secs: number;
  task?: string;
  /** Why nothing was read, where strom read said. */
  error?: string;
}

/** A comparison as a reading again keeps it: its result, and what differs where something does. */
function compared(c: Comparison | undefined): Pick<Reread, "result" | "differs"> {
  if (!c) return { result: "failed" };
  return { result: c.result, ...(c.before.length || c.now.length ? { differs: { before: c.before, now: c.now } } : {}) };
}

/** Each place read again, blind with the earlier question, from the sharper copy; the readings held against each other. */
async function readAgain(ctx: Context, tree: Tree, t: T, items: FixItem[], model?: string): Promise<Reread[]> {
  const { def } = resolveCommand(["read"]);
  const { def: doc } = resolveCommand(["document", "read"]);
  const byId = new Map(tree.list<Media>("media").map((m) => [m.id, m]));
  // the readers' own lines are the agent's: the person sees one line per place
  const quiet = Object.create(ctx) as Context;
  Object.defineProperty(quiet, "io", { value: { ...ctx.io, stdout: () => {}, stderr: () => {} } });
  let k = 0;
  const reads = readsOf(items);
  const why = (e: unknown) => (e instanceof Error ? e.message : String(e));
  return (await pool(reads, ctx.settings.readParallel(tree.config), async (group): Promise<Reread[]> => {
    const item = group[0]!;
    ctx.io.stdout(t("ui.fixes.reading", { k: ++k, n: reads.length, media: item.document ? item.reading : imagesText(group) }) + "\n");
    const began = Date.now();
    if (item.document) {
      // a document: a new reading of the same pages and parts beside the earlier one (never strom document again)
      const d = item.document;
      const opts = { readers: String(d.readers), again: item.reading, ...(model ? { model } : {}), ...(d.regions.length ? { region: d.regions } : {}), ...(d.note ? { note: d.note } : {}), ...(d.persons?.length ? { person: d.persons } : {}) };
      let now: ReadResult | undefined;
      let error: string | undefined;
      try {
        now = (await doc.run(quiet, { args: d.files, opts })).data as ReadResult | undefined;
      } catch (e) {
        error = why(e);
      }
      const before = loadDocResult(tree.root, item.reading);
      const secs = (Date.now() - began) / 1000;
      const c = before ? compareDocuments(before, now) : undefined;
      return [{ item, ...compared(c), ...(now?.id ? { reading: now.id } : {}), secs, ...(error ? { error } : {}) }];
    }
    const opts: Record<string, string | boolean> = { question: item.question || AGAIN_QUESTION, again: item.reading, ...(model ? { model } : {}), ...(item.crop ? { crop: item.crop } : {}), parallel: "1", ...(item.blind ? { blind: true } : {}), ...(item.context ? { context: item.context } : {}) };
    let reading: string | undefined;
    let error: string | undefined;
    try {
      const r = await def.run(quiet, { args: group.map((i) => i.media), opts });
      reading = (r.data as { reading?: string } | undefined)?.reading;
    } catch (e) {
      error = why(e);
    }
    // the time of the reading, shared by its images
    const secs = (Date.now() - began) / 1000 / group.length;
    return group.map((i) => {
      const m = byId.get(i.media);
      const now = reading && m ? blocksOf(tree, reading, m) : [];
      const before = m ? blocksOf(tree, i.reading, m) : [];
      return { item: i, ...compared(compareReadings(before, now, tree.lang)), ...(reading ? { reading } : {}), secs, ...(error ? { error } : {}) };
    });
  })).flat();
}

/** A task to hold the two readings against each other where they differ or the new one reads more; nothing overwritten. */
function tasksFor(tree: Tree, check: FixCheck, done: Reread[], now?: string): void {
  const lang = tree.lang;
  const p = check.phrases ?? "fix.reread";
  const label = (k: string) => (k === UNKNOWN_KEY ? phrase(lang, "fix.model.unknown") : calibrationLabel(k, phrase(lang, "fix.model.own")));
  for (const d of done) {
    if ((d.result !== "differ" && d.result !== "refined") || !d.reading) continue;
    const i = d.item;
    const task = create<Task>(
      tree,
      "task",
      {
        level: "verify",
        priority: d.result === "differ" ? 2 : 3,
        what: phrase(lang, `${p}.what`, { media: i.document ? i.document.files.join(", ") : i.media, old: i.reading, now: d.reading }),
        where: [...(i.document ? i.document.files : [i.media]), ...i.sources],
        why: [phrase(lang, `${p}.why.${d.result}`, { since: check.since, from: i.from ?? "", before: i.before ? label(i.before) : "", now: now ? label(now) : "" }), differsText(lang, d)].filter(Boolean).join(" "),
        doneWhen: phrase(lang, `${p}.done`, { old: i.reading, now: d.reading, sources: i.sources.join(", ") || i.media, show: i.document ? "strom document show" : "strom readings" }),
        subject: [...i.sources],
        state: "open",
        origin: `${FIX_ORIGIN}${check.id}`,
      } as never,
      (id) => `+${id} task "compare the readings ${i.reading} and ${d.reading} of ${i.document ? i.document.files.join(", ") : i.media}"`,
    );
    d.task = task.id;
  }
}

/** One sentence of what differs (the facts each read that the other does not), or what the new reading read beside. */
function differsText(lang: string, d: Reread): string {
  const list = (ws: string[]) => (ws.length ? ws.slice(0, 6).join(", ") + (ws.length > 6 ? ", …" : "") : "—");
  if (!d.differs) return "";
  if (d.result === "differ") return phrase(lang, "fix.differs", { before: list(d.differs.before), now: list(d.differs.now) });
  return d.differs.now.length ? phrase(lang, "fix.more", { now: list(d.differs.now) }) : "";
}

/** `secs`: the real time the readings took, readers at once and all. Its places: the same, refined, different. */
function summaryText(t: T, done: Reread[], secs: number): string[] {
  const n = (r: Compared) => done.filter((d) => d.result === r).length;
  const wall = Math.max(1, Math.ceil(secs / 60));
  const tasks = done.filter((d) => d.task).map((d) => d.task!);
  const error = done.find((d) => d.result === "failed" && d.error)?.error;
  return [
    t("ui.fixes.result", { part: partText(t, done.map((d) => d.item)), same: n("same"), refined: n("refined"), differ: n("differ"), minutes: wall }) + (n("failed") ? t("ui.fixes.result.failed", { n: n("failed") }) : ""),
    // why nothing was read, as strom read said it (the first one)
    error ? t("ui.fixes.result.why", { why: error }) : undefined,
    tasks.length ? t("ui.fixes.tasks", { tasks: tasks.join(", ") }) : undefined,
  ].filter((l): l is string => l !== undefined);
}

/** Why an agent cannot read here now (strom read would refuse it), else undefined. */
function notReady(ctx: Context, agent: string): string | undefined {
  const runner = RUNNERS[agent];
  if (!runner) return `strom reads with no agent "${agent}"`;
  if (agent === "script") return ctx.env.STROM_RUNNER_SCRIPT ? undefined : "STROM_RUNNER_SCRIPT names no script";
  return findAgent(runner.command, ctx.env) ? undefined : `${runner.command} is not installed here`;
}

/** The agents that can read here now, in strom's order. */
const readyHere = (ctx: Context) => Object.keys(RUNNERS).filter((a) => !notReady(ctx, a));

/** The agent asked (--agent, else the research's) cannot read here: said at once with those that can, nothing read. */
function requireReady(ctx: Context, tree: Tree, command: string): void {
  const agent = readerAgent(ctx, tree);
  const why = notReady(ctx, agent);
  if (!why) return;
  const ready = readyHere(ctx);
  // none can: its CLI missing said as strom read says it (agent.cli-missing), before anything is asked or estimated
  if (!ready.length && cliMissing(agent, ctx.env)) throw agentCliMissing(agent, ctx.env, command);
  throw new UsageError(`${agent} cannot read here: ${why}`, {
    hint: ready.length ? `ready to read here: ${ready.join(", ")} — ${command} --agent ${ready[0]}` : "no agent can read here — what is missing, strom doctor tells the user",
  });
}

/**
 * Who reads the places again: the agent asked (--agent) or the model given (--model) as said; else, where more agents
 * can read here, the person's choice — the one reading now first, each said with whether it read these before; where
 * the one now read them, another one here is recommended. Undefined: later.
 */
async function chooseReader(ctx: Context, tree: Tree, t: T, s: FixState, model: string | undefined, details: { details?: () => string } = {}): Promise<Reader | undefined> {
  const now = readerNow(ctx, tree, model);
  if (model || ctx.settings.agent(tree.config).source === "flag") return now;
  // only the agents that can read here (the one now too)
  const others = agentsHere(ctx.env)
    .filter((a) => a.cli && a.id !== now.agent && !notReady(ctx, a.id))
    .map((a) => ({ agent: a.id, model: ctx.settings.models(a.id, tree.config).vision }));
  const readers = [...(notReady(ctx, now.agent) ? [] : [now]), ...others];
  if (!others.length || !readers.length) {
    requireReady(ctx, tree, `strom fixes run ${s.check.id}`);
    return now;
  }
  const before = new Set([...readBefore(tree, s.found.items)].map((k) => splitKey(k).agent));
  const readBy = (r: Reader) => before.has(r.agent);
  const pick = readBy(now) ? Math.max(0, readers.findIndex((r) => !readBy(r))) : 0;
  // the reader in its column, what it costs as its value, whether it read them before faintly after it
  const choices = readers.map((r, i) => ({
    label: calibrationLabel(readerKey(tree, r), t("ui.settings.model.own")),
    value: bare(costText(t, estimateOf(ctx, tree, readersOf(s.found.items), { reader: r }))),
    extra: [readBy(r) ? t("ui.fixes.reader.before") : "", i === pick && pick > 0 ? t("ui.fixes.reader.other") : ""].map(bare).filter(Boolean).join(" · ") || undefined,
  }));
  const i = await ctx.choose(t("ui.fixes.reader.ask"), choices, pick, { back: t("ui.fixes.later"), ...details });
  return i === undefined ? undefined : readers[i];
}

/** The context the readers read in: the agent chosen, as if asked with --agent. */
function readerContext(ctx: Context, r: Reader): Context {
  if (r.agent === ctx.settings.agent().value && ctx.settings.agent().source === "flag") return ctx;
  const c = Object.create(ctx) as Context;
  Object.defineProperty(c, "settings", { value: new Settings(ctx.env, { ...ctx.settings.flags, agent: r.agent }, ctx.settings.config) });
  return c;
}

/**
 * Set one check right at the person's terminal: who reads, a few first, the disputed alone, with the direct line, or all,
 * then the rest — or left as it is, or later. Always whole readings, the most useful first (byReading).
 */
async function runCheck(ctx: Context, tree: Tree, t: T, s: FixState, opts: { first?: number; try: number; model?: string }): Promise<{ done: Reread[]; decided?: "declined" | "fixed" }> {
  const id = s.check.id;
  const out = (l = "") => ctx.io.stdout(l + "\n");
  let left = byReading(s.found.items).slice(0, opts.first ?? Infinity);
  const done: Reread[] = [];
  // what it is, how many, what it costs before the question; the rest behind [?] Details (each choice says its cost)
  const said = detailTold(ctx, tree, t, s);
  for (const l of said.brief) out(saidLines(l, ctx.style).join("\n"));
  const details = said.more.length ? { details: () => said.more.join("\n") } : {};
  const reader = await chooseReader(ctx, tree, t, s, opts.model, details);
  if (!reader) {
    out(saidLines(t("ui.fixes.later.said", { id }), ctx.style).join("\n"));
    return { done };
  }
  const rctx = readerContext(ctx, reader);
  const key = readerKey(tree, reader);
  // the real time the readings so far took (readers at once and all): the rest estimated by it
  const spent = { readings: 0, secs: 0 };
  let first = true;
  while (left.length) {
    const perReading = spent.readings ? spent.secs / spent.readings : undefined;
    const est = (groups: FixItem[][]) => estimateOf(ctx, tree, readersOf(groups.flat()), { reader, ...(perReading !== undefined ? { perReading } : {}) });
    // what is read in its column, how much and what it costs as its value
    const offer = (key: UIKey, n: number) => {
      const said = t(key, { part: partText(t, left.slice(0, n).flat()) });
      const at = said.indexOf(": ");
      const part = at > 0 ? said.slice(at + 2) : "";
      return { label: at > 0 ? said.slice(0, at) : said, value: [part, bare(costText(t, est(left.slice(0, n))))].filter(Boolean).join(" · "), n };
    };
    // a trial from the narrowest stage that holds any; then the disputed alone, with the direct line, all — each
    // offered where it is more than the one before and less than all
    const st = stagesOf(left);
    const few = Math.min(opts.try, defaultStage(left));
    const choices = [
      ...(left.length > few ? [offer(first ? "ui.fixes.try" : "ui.fixes.try.more", few)] : []),
      ...(st.disputed > few && st.disputed < left.length ? [offer("ui.fixes.disputed", st.disputed)] : []),
      ...(st.direct > Math.max(few, st.disputed) && st.direct < left.length ? [offer("ui.fixes.direct", st.direct)] : []),
      offer(first ? "ui.fixes.all" : "ui.fixes.rest", left.length),
      { label: t("ui.fixes.decline"), n: 0 },
    ];
    if (!first) out(estimateText(t, est(left), reader.agent, perReading !== undefined));
    // Enter: later — paid work starts on a choice of its own
    const pick = await ctx.choose(t(first ? "ui.fixes.ask" : "ui.fixes.ask.rest"), choices, choices.length, { back: t(first ? "ui.fixes.later" : "ui.fixes.end"), ...(first ? details : {}) });
    if (pick === undefined) {
      out(saidLines(t("ui.fixes.later.said", { id }), ctx.style).join("\n"));
      return { done };
    }
    if (pick === choices.length - 1) {
      tree.withTreeLock(() => {
        decide(tree, s.key, "declined");
        tree.commit(`Fix ${s.key}: left as it is${done.length ? ` after ${done.length} read again` : ""}`);
      });
      out(t("ui.fixes.declined", { id }));
      return { done, decided: "declined" };
    }
    const these = left.slice(0, choices[pick]!.n);
    left = left.slice(these.length);
    const began = Date.now();
    const read = await readAgain(rctx, tree, t, these.flat(), opts.model);
    const secs = (Date.now() - began) / 1000;
    spent.readings += readersOf(these.flat());
    spent.secs += secs;
    tree.withTreeLock(() => {
      tasksFor(tree, s.check, read, key);
      const fixed = !left.length && read.every((d) => d.result !== "failed");
      if (fixed) decide(tree, s.key, "fixed");
      const n = (r: Compared) => read.filter((d) => d.result === r).length;
      tree.commit(`Fix ${s.key}: ${read.length} read again with ${key} (same ${n("same")}, refined ${n("refined")}, differ ${n("differ")}${n("failed") ? `, not read ${n("failed")}` : ""})${fixed ? "; set right" : ""}`);
    });
    done.push(...read);
    out(lines(...summaryText(t, read, secs)));
    first = false;
    // most of its places not read (the reader refused them, strom read did): nothing more offered to be paid for — what
    // failed and why said, the rest waits as it was
    if (left.length && read.filter((d) => d.result === "failed").length * 2 > read.length) {
      out(t("ui.fixes.failed.stop", { id }));
      return { done };
    }
  }
  const failed = new Set(done.filter((d) => d.result === "failed").map((d) => d.item.reading)).size;
  out(failed ? t("ui.fixes.failed.left", { n: failed, id }) : t("ui.fixes.done"));
  return { done, ...(failed ? {} : { decided: "fixed" as const }) };
}

function positive(v: unknown, name: string, fallback?: number): number | undefined {
  if (v === undefined) return fallback;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new UsageError(`--${name} is a whole number from 1`, { hint: `strom fixes run <check> --${name} 5` });
  return n;
}

const SET_RIGHT_HELP =
  "Setting a check right that costs (readings again) only a person starts, at their own terminal — neither an agent nor\n" +
  "a run nobody watches (STROM_NONINTERACTIVE), and never --yes: an agent tells the person the command. It shows what\n" +
  `it is first, then offers to try it on the ${FIX_TRY} most promising readings, says how they came out (same, refined,\n` +
  "different, the real time) and offers the rest with the estimate made again from their times — or to end there.\n" +
  "Always whole readings (all the images of one, a document whole), never a part of one; counts are readings, with their\n" +
  "places beside them, the estimate in reader calls (strom read's readers it starts). An agent that cannot read here\n" +
  "(--agent unknown, its CLI not installed) is refused at once, with those that can.";

register(
  {
    path: ["fixes"],
    summary: "What a fix of strom's left behind in this research: each check, what it found, its estimate (free)",
    group: "history",
    tree: true,
    description:
      "A fix of strom's holds from then on; what was done before it stays as it was. Each check finds, in the research's\n" +
      "own data (free: no agent, no network), what a fix left behind here — the places, readings and sources, why — and\n" +
      "says what setting it right does and does not do and what it would take: cheap, medium or expensive, the number of\n" +
      "readings and about how long (by the earlier readers here). Nothing is ever overwritten: a reading again stands\n" +
      "beside the earlier one, a difference becomes a task. The person decides: set it right (strom fixes run), leave it as\n" +
      "it is (strom fixes decline) or later (nothing kept). The decision is kept with the research (strom.json \"fixes\")\n" +
      "and holds on every computer. strom doctor and the menu say when one waits. In an archive only participant-names,\n" +
      "app-shapes, street-places, contact-residences, house-numbers, book-counts, image-pages, fact-numbers and app-edits.\n" +
      "The checks: blind-reduced — a reading of a part of an image (strom read --crop) read from the whole image, reduced,\n" +
      "where a sharper copy of the part was at hand (strom before 1.19.0); where this computer has no record of the\n" +
      "reading's views, the place is estimated from the sources' entries on the image, and said so.\n" +
      "new-model — the agent or model reading now is another than the one that read earlier: the earlier readings (strom\n" +
      "read and documents) where something stayed open — places not read ([?], illegible), blind readers who differed, an\n" +
      "open conflict or a reading never confirmed at the source; one whose model nobody knows only with places not read.\n" +
      "Which model reads better is never guessed from its name: it says what read before and what reads now, and that a\n" +
      "model is newer only of the same line. Asked once for each agent and model (\"fixes\" keyed new-model:<agent model>):\n" +
      "another model reading later asks again. The model a reading ran on: its report's head, else this computer's records\n" +
      "of its readers (.strom/metrics/readers.jsonl), else unknown. The most useful first, by stage: disputed (blind readers\n" +
      "who differed, an open conflict, a reading not confirmed at the source), then the direct line, then the rest (places\n" +
      "not read); dates and witnesses only order within a stage.\n" +
      "participant-names — a participant's name that carries what the record says of them (status, occupation, village,\n" +
      "house number, a number, the entry): set apart by rules (no agent, no network, free, also in an archive) into the name\n" +
      "and the note, a note there kept and the rest added to it; a name that cannot be set apart for sure is left and\n" +
      "counted; nobody is linked to a person. One operation, one commit; strom fixes undo participant-names puts it back.\n" +
      "app-shapes — what a strom before 1.22.0 took for the user's edit in a send of the Strom app that only gave a period\n" +
      "as a range (FROM x TO y sent back as BET x AND y, FROM x as AFT x, TO y as BEF y) or an age without its units of\n" +
      "nothing (0y 2m 26d as 2m 26d): found in what each sync wrote and set right by rules (free, also in an archive) — a\n" +
      "conflict of the user's edit closed for the research's value, a fact the send added beside the research's same one\n" +
      "withdrawn (the research's put back where the send withdrew it), a date or age the send changed so put back. Nothing\n" +
      "else. One operation, one commit; strom fixes undo app-shapes puts it back.\n" +
      "street-places — a fact whose place holds a street or a house number (\"Lhota, Dlouhá 12\", strom before 1.22.0):\n" +
      "set right by rules (free, also in an archive) — the place the municipality as the research writes it elsewhere, the\n" +
      "street and the number the fact's house where it has none (or has the number alone); a fact whose house says another\n" +
      "thing is left and listed with why (--json: left). A street is told by its word (ulice, nám., Straße, ул.), a house\n" +
      "number's marker (č. p., Nr.), a part after the municipality of words and a house number (Lhota, Dlouhá 12 — never\n" +
      "the municipality's own name with a number), or as a street the research's own houses name at that municipality.\n" +
      "A number alone after the name (Lhota 16) is no street by the rules — it may be a house or a part of the\n" +
      "municipality (Praha 5): each municipality the research writes is offered on its own, with its facts (--json: towns),\n" +
      "and the person says at their terminal whether its numbers are houses — yes sets them right with the rest (a new\n" +
      "number there refused from then on), no is not asked again (strom fixes reopen street-places asks again); never\n" +
      "offered where the number names a part: a municipality numbered by its parts (assets/terms/streets.json), a place\n" +
      "record of the name with its number, a street there (Lhota 2, Dlouhá 12). The answers are kept with the research.\n" +
      "One operation, one commit; strom fixes undo street-places puts it back, the answers with it.\n" +
      "edit-decisions — a disagreement between the research and the user's own edit in the Strom app that an agent\n" +
      "decided before strom 1.26.0 (since then the user's alone, unless left to the agent: strom conflict leave): set right\n" +
      "by rules (free) — each opened again for the user's decision, what the agent decided kept in a note on it; no fact\n" +
      "is touched. One whose user's value the agent took (the fact holds it) or decided again on a new source after the\n" +
      "user's own decision is left and listed with why. Not in an archive. One operation, one commit; strom fixes undo\n" +
      "edit-decisions closes each again as it was, where nothing changed since.\n" +
      "woken-waits — a task waiting for somebody's answer that images of a book registered put back in the queue before\n" +
      "strom 1.26.0: the person's check of a site, or a letter, the family or a site that waited on another book (its last\n" +
      "operation that wake): set right by rules (free) — each waiting again as it waited, what it waits on and the site\n" +
      "kept, a request sent before put back from the history (strom task sent); the wake's note stays. One taken up since\n" +
      "(changed after the wake, or worked on) is left and listed. Not in an archive. One operation, one commit; strom\n" +
      "fixes undo woken-waits puts each back in the queue, where nothing changed since.\n" +
      "readers — a source counted as read by the user before strom 1.29.0 for a write of \"user\" alone (an import, the\n" +
      "conversion of an old research, a batch, a script): since then only a real reading counts — a transcript typed by\n" +
      "hand at the person's own terminal, confirmed or verified in the Strom app. Set right by itself once, when this strom\n" +
      "first starts or its bridge does (free): a source only runs of many writes wrote is no more read by the user (one the\n" +
      "research read stays so, the rest may be read); one written by hand stays read by the user. Not in an archive (who\n" +
      "read a source decides what is read again). One operation, one commit; strom fixes undo readers gives the reading back.\n" +
      "proven-originals — a fact proven before strom 1.29.0 with no citation of the original record (a copy, an index, a\n" +
      "transcript, the Strom app's word for a source): since then proven needs the original record itself with primary\n" +
      "information. Set right by itself once, as readers: each becomes probable (possible where no record backs it), the\n" +
      "reason in the history; one the user made proven stays and waits in What waits (strom fixes review proven-originals\n" +
      "keep|lower). Also in an archive. One operation, one commit; strom fixes undo proven-originals makes them proven again.\n" +
      "origins — before strom 1.30.0 nothing said where a value came from: an imported family tree of another program (a\n" +
      "lead an agent changes only on a record), the user (an agent only proposes) or the research. Marked by itself once,\n" +
      "as readers — only marks, no value, citation or status changes: a fact or name citing the family tree's source (its\n" +
      "file still readable, not the Strom app's) the import's, its source a key (R1…); one citing a send or a file of the\n" +
      "Strom app, or a file no more readable, the user's; the user's wins. One operation, one commit (the one before it is\n" +
      "the way back too); strom fixes undo origins takes the marks off.\n" +
      "verify-originals — before strom 1.30.0 a fact of a birth, a baptism, a marriage, a death or a burial citing its\n" +
      "original record (primary information) yet probable or possible waited for nobody to look at the original. Queued by\n" +
      "itself once, as readers: one task of verification per person (a marriage per family), after the lines' work — only\n" +
      "people linked to the tree, off side branches, not living; no fact changes (the agent ends each with strom verify\n" +
      "done). Not in an archive. One operation, one commit; strom fixes undo verify-originals drops the tasks nobody started.\n" +
      "name-status — before strom 1.36.0 a name had no status: a record naming the person was cited by the name and said\n" +
      "nothing of how sure it is. Set right by itself once, as readers: a name with no status citing a record of the\n" +
      "research's (QUAY 2 or 3: an original, or a copy of primary information; no index, no compiled work) becomes probable —\n" +
      "never proven (only a reading of the original says that: strom cite P… S… --status proven), never a name the user\n" +
      "confirmed against the scan or wrote, never on a citation an import brought (the family tree's source, the import\n" +
      "that gave the name, a source of the Strom app the research never read). Set right in an archive too, never shown there.\n" +
      "One operation, one commit; strom fixes undo name-status takes the status off each name still as the fix left it.\n" +
      "contact-residences — an e-mail of a family tree taken in that became a residence before strom 1.37.0 (since then\n" +
      "the person's contact, strom person show): a residence of nothing but a note of e-mail lines (\"E-mail: x\", the\n" +
      "Strom app's older form), an empty one an import of another program's GEDCOM made of 1 RESI / 2 EMAIL (the e-mail\n" +
      "read again from the file kept in inputs/, the person by the xref the import left; none found there: left as it is,\n" +
      "not offered), one whose house is the label of an address (\"Email\": taken off always). Set right by rules on the\n" +
      "person's word alone (free, also in an archive): the e-mails join the person's contact (each once), the residence\n" +
      "withdrawn with the reason — never deleted; one citing a record, with people at it or a note of its own beside the\n" +
      "e-mail is left and listed with why (--json: left). One operation, one commit; strom fixes undo contact-residences\n" +
      "puts the residences back and takes off only the e-mails the fix added.\n" +
      "house-numbers — one house of a municipality written as two before strom 1.38.0 (since then a house is a record of\n" +
      "its own, strom house): a marker before a number alone taken off (\"čp. 16\", \"Haus Nr. 16\" → \"16\"), a marker before a\n" +
      "street taken off (\"čp. Dlouhá 12\" → \"Dlouhá 12\"), the one house number of a fact's note its house where it has none\n" +
      "(\"Adresa: čp. 13\" → \"13\"; the note stays). The markers are the words of assets/terms/streets.json. A note naming\n" +
      "more numbers than one is left and listed (--json: left). Set right by rules on the person's word alone (free, also\n" +
      "in an archive); one operation, one commit; strom fixes undo house-numbers puts the houses back as they were.\n" +
      "book-counts — a book downloaded whole with no count of its images before strom 1.38.0 (since then the count is\n" +
      "written from the archive's catalogue or after a whole book on disk): its tasks still need it, its archive lets it be\n" +
      "downloaded whole, its images registered run 1…N with no gap (N at least 2) — offered to download by hand for ever.\n" +
      "Set right on the person's word alone (free, also in an archive): its count N written (one operation per book, one\n" +
      "commit). Another count from the archive's page: strom recordset edit B… --images <n> first — the book is then no\n" +
      "longer found. strom fixes undo book-counts takes off the counts still as written.\n" +
      "again-waits — a task saving images once more (strom media save --again) before strom 1.38.0 waited for fewer images\n" +
      "than its own text names and counted the copies registered before as saved. Its text (what, else done-when) read for\n" +
      "image numbers and ranges (\"23–25 and 40\"), never a number of the book's title, years or call number, only images\n" +
      "registered for the book; set right by rules (free, never in an archive — an agent's work): its wait holds them all,\n" +
      "those whose new copy did not come since counted missing (awaits.again); strom fixes undo again-waits puts the waits\n" +
      "back as they were.\n" +
      "child-occupations — a form's column of occupations of a child written as a fact OCCU before strom 1.43.0 (\"at home\",\n" +
      "\"child\", \"none\", \"pupil\" in any language of strom's list, of a person certainly under 15 at its date — its own, else\n" +
      "its record's — the birth known; since then strom event add refuses it). Withdrawn on the person's word alone (free,\n" +
      "never in an archive — an agent's work), the reason naming the record whose transcript keeps the words; the person's\n" +
      "own value, one confirmed against the scan and an imported family tree's are left and listed with why (--json: left);\n" +
      "an adult's (\"a woman in the household\") is never found. strom fixes undo child-occupations puts them back.\n" +
      "image-pages — a source of a scan linking its book at the archive, not the image its entry is on, before strom 1.45.0\n" +
      "(the Strom app opened the book's first image). The image: its clip's or cited image, else its --image. Its page only\n" +
      "when certain, from the book's images registered with their page (nothing fetched): an image's own page, the book's\n" +
      "list of images noted from its page at the archive (strom recordset pages), one address between the book's known\n" +
      "pages, beyond them the shape strom's list of archives gives the portal's file names, every known page of the book\n" +
      "following it. Left and listed with why (--json: left): a source the person wrote, no image number, no page of the\n" +
      "book known (strom recordset pages: the books whose list would give it), its known pages not one address, outside\n" +
      "them. Set right on the person's word\n" +
      "alone (free, also in an archive; one operation per source, one commit); strom fixes undo image-pages puts the book's\n" +
      "address back where the page is still as written.\n" +
      "fact-numbers — two facts with one number (E…), given by a strom before 1.46.0 (a process ended between its writes);\n" +
      "since then a number is never given twice, and event, cite, show and the app's sync refuse one two facts have, both\n" +
      "said. The fact that had it first keeps it, the others get a new one, the sources of each stay; what refers to the\n" +
      "number goes with the fact it is certainly of (the only one there when it was written, or of the person or family it\n" +
      "names); a record that may mean either is asked of the person (--json: asks), a text that says the number is listed\n" +
      "(--json: left), never rewritten. On the person's word alone (free, also in an archive; one operation, one commit).\n" +
      "Not undone: two facts would have one number again.\n" +
      "house-people — a holder or a resident of a house written with no person before strom 1.45.0 who is a person of the\n" +
      "tree for certain: the given name and surname, and the spouse the record names, or their years and a fact of theirs in\n" +
      "that house — and nobody else it could be (since then strom links them itself after the house's research); by the\n" +
      "name, the municipality and the years alone a candidate only, and a link strom made by those alone is taken back\n" +
      "(off). Linked on the person's word alone (free, never in an archive), their open hypothesis of the family\n" +
      "put aside; what the person decided and the last 100 years never touched. strom fixes undo house-people puts\n" +
      "the links and the hypotheses back as they were.\n" +
      "app-edits — before strom 1.47.0 a value the user changed in the Strom app that a record gave otherwise, and a\n" +
      "child's parents, always waited as a question. Since then it holds at once, unless the research wrote another value\n" +
      "since that the app had not loaded. Set right by itself once, as readers, also in an archive: an open question that\n" +
      "would not be asked now is closed with the user's value (the record's fact withdrawn, kept with its source), only\n" +
      "where that is certain — the send said the state it had loaded and the fact, or the child's family, is now as it was\n" +
      "there; so is a proposal that only fills in the user's fact from a record. A question that came only of the app's\n" +
      "file having the same words elsewhere in the fact is closed with the research's value. A side that lacks a date,\n" +
      "a place or words the fact has waits (taken off or lost: not known), as does a birth, a wedding or another fact there\n" +
      "is one of beside which the research wrote another since, and the rest; one decided, or left to the agent, is never\n" +
      "touched. strom fixes show app-edits lists each; one operation, one commit; strom fixes undo\n" +
      "app-edits puts the values back and opens the questions again.\n" +
      SET_RIGHT_HELP,
    examples: ["strom fixes", "strom fixes show blind-reduced", "strom fixes show new-model", "strom fixes show participant-names", "strom fixes show app-shapes", "strom fixes show street-places", "strom fixes show edit-decisions", "strom fixes show woken-waits", "strom fixes show readers", "strom fixes show proven-originals", "strom fixes show origins", "strom fixes show verify-originals", "strom fixes show name-status", "strom fixes show contact-residences", "strom fixes show house-numbers", "strom fixes show book-counts", "strom fixes show again-waits", "strom fixes show child-occupations", "strom fixes show image-pages", "strom fixes show house-people", "strom fixes --json"],
    run: (ctx: Context) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      // an archive: nobody reads there, nothing of an agent said — only what is rewritten by rules
      const archive = isArchive(tree);
      const states = fixStates(tree, fixEnv(ctx, tree), { keep: !ctx.backupFailed });
      const pending = states.filter((s) => s.state === "pending");
      // on a person's terminal wrapped to it, a check's further lines under its name (off a terminal: as it is)
      const shownLine = (text: string, hang = 0) => line(spansOf(text), ctx.style, hang);
      const text = lines(
        shownLine(t(archive ? "ui.fixes.title.archive" : "ui.fixes.title")),
        ...states.map((s) => shownLine(`  ${s.check.id} · ${t(`ui.fixes.${s.check.id}.name` as UIKey)} — ${stateText(t, s)}`, 2 + shown(s.check.id) + 3)),
        pending.length ? "" : undefined,
        pending.length ? shownLine(t("ui.fixes.next", { id: pending[0]!.check.id }), 2) : undefined,
      );
      return { text, data: { checks: states.map((s) => stateData(ctx, tree, s)) } };
    },
  },
  {
    path: ["fixes", "show"],
    summary: "One check of strom's fixes whole: what it is, what it found here, what setting it right does, the estimate (free)",
    group: "history",
    tree: true,
    args: [{ name: "check", description: "the check, e.g. blind-reduced", required: true }],
    examples: ["strom fixes show blind-reduced", "strom fixes show new-model --json"],
    run: (ctx: Context, { args }) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      const check = fixCheck(args[0]!);
      if (isArchive(tree) && !(check && quietCheck(check))) return { text: t("ui.fixes.none"), data: { checks: [] } };
      // the estimate is of the agent asked: one that cannot read here said at once
      if (check?.remedy !== "rewrite" && ctx.settings.agent(tree.config).source === "flag") requireReady(ctx, tree, `strom fixes show ${args[0]}`);
      const s = stateOfCheck(ctx, tree, args[0]!);
      const text = lines(...detail(ctx, tree, t, s), "", s.state === "pending" ? t("ui.fixes.decide", { id: s.check.id }) : s.state === "declined" ? t("ui.fixes.reopen.how", { id: s.check.id }) : undefined);
      return { text, data: stateData(ctx, tree, s, true) };
    },
  },
  {
    path: ["fixes", "run"],
    summary: "Set a check of strom's fixes right — a person at their own terminal only (paid: readings again)",
    group: "history",
    tree: true,
    description:
      "What it is, what it found and the estimate first; then the choice: try it on a few first, all of them, leave it as\n" +
      "it is, or later (Enter: later). Each place is read again as the earlier reading asked (its question, blind as it\n" +
      "was) from the sharper copy; the new reading stands beside the earlier one, and where they differ or the new one reads\n" +
      "more, a task to hold them against each other is added (strom task list). Nothing is overwritten. new-model reads\n" +
      "with the agent and model reading now: a strom read again with its question and part, a document as a new reading of\n" +
      "the same pages and parts (strom document read, its own D…), the earlier one kept. Without a check: each that waits\n" +
      "in turn. The most useful first, by stage: disputed (readers who differed, a conflict, not confirmed at the source),\n" +
      "then the direct line, then the rest; a trial is taken from the narrowest stage that holds any, and the disputed alone\n" +
      "and with the direct line are offered beside all, each with what it would take.\n" +
      "Who reads: --agent and --model; else, where more agents can read here, the person chooses — each said with whether\n" +
      "it read these before, another one recommended where the one now did. After the first few, the rest is estimated\n" +
      "again by the real time they took; where most of a round was not read, its reason is said and nothing more is\n" +
      "offered (what was not read waits as it was). An earlier reading that kept no question (an older tool's report) is\n" +
      "read again for the whole of it. A reading a fix made (read again beside an earlier one) is never offered by a fix\n" +
      "again, nor is a reading whose place was estimated once one of its places was read again.\n" +
      "participant-names, app-shapes, street-places, contact-residences, house-numbers, book-counts, image-pages and fact-numbers read nothing: set right as shown (strom fixes show <check>), all or none, in one\n" +
      "operation and one commit, free, also in an archive; strom fixes undo <check> puts it back (never fact-numbers). So do edit-decisions,\n" +
      "woken-waits, again-waits, child-occupations, house-people and readers, never in an archive (an agent's work); readers, proven-originals, origins, verify-originals, name-status and app-edits are set right by themselves once,\n" +
      "run again only after strom fixes undo or reopen.\n" +
      SET_RIGHT_HELP,
    args: [{ name: "check", description: "the check (default: each that waits)" }],
    options: [
      { name: "first", type: "string", value: "<n>", description: "only the n most promising readings (each whole)" },
      { name: "try", type: "string", value: "<n>", description: `readings read first, to try it on (default ${FIX_TRY})` },
      { name: "model", type: "string", value: "<model>", description: "the readers' model (default: the agent's model.vision); with --agent: another agent reads" },
    ],
    examples: ["strom fixes run blind-reduced", "strom fixes run new-model --first 10", "strom fixes run blind-reduced --agent codex", "strom fixes run participant-names"],
    run: async (ctx: Context, { args, opts }) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      const asked = args[0] ? fixCheck(args[0]) : undefined;
      // an archive: what is rewritten by rules only, nothing of an agent's work (nobody reads there; with no check, its
      // checks are those alone)
      if (args[0] && !(asked && quietCheck(asked))) refuseInArchive(tree, "strom fixes run", ctx.settings.agent(tree.config).value);
      const set = `strom fixes run${args[0] ? ` ${args[0]}` : ""}`;
      if (ctx.yes) throw new UsageError("--yes never sets a fix right: a person chooses at their terminal", { hint: set });
      // who reads, before anything is offered: the agent asked, or with nothing asked, any here
      if (typeof opts.model === "string" && !opts.model.trim()) throw new UsageError("--model names a model", { hint: `${set} --model <model>` });
      const first = positive(opts.first, "first");
      const tryN = positive(opts.try, "try", FIX_TRY)!;
      const all = args[0] ? [stateOfCheck(ctx, tree, args[0])] : fixStates(tree, fixEnv(ctx, tree), { keep: !ctx.backupFailed }).filter((s) => s.state === "pending");
      // first what is rewritten by rules: free, nobody reads (participant-names, app-shapes, street-places)
      const rewrites = all.filter((s) => s.check.remedy === "rewrite");
      const states = all.filter((s) => s.check.remedy !== "rewrite");
      const results: { id: string; decided?: string; read?: number; tasks?: string[]; changed?: number; records?: number }[] = [];
      const found = rewrites.filter((s) => foundCount(s.found));
      if (found.length) {
        personOnly(ctx, t, found.length === 1 ? rewriterOf(found[0]!.check.id).ask : "Set right what strom's fixes rewrite by rules?", set, "ui.fixes.person.decide");
        for (const s of rewrites) {
          const r = await runRewrite(ctx, tree, t, s);
          results.push({ id: s.check.id, ...(r.decided ? { decided: r.decided } : {}), changed: r.changed, records: r.records });
        }
      }
      // nothing to read again: said so, before who reads or whose choice it is
      if (!states.some((s) => s.found.items.length)) {
        if (results.length) return { text: "", data: { checks: results } };
        if (rewrites.length) {
          // a check that rewrites with nothing found: what it is, all the same
          ctx.io.stdout(lines(...rewrites.flatMap((s) => detail(ctx, tree, t, s))) + "\n");
          return { text: "", data: { checks: rewrites.map((s) => ({ id: s.check.id, changed: 0, records: 0 })) } };
        }
        return { text: t("ui.fixes.none"), data: { checks: states.map((s) => ({ id: s.check.id, read: 0, tasks: [] })) } };
      }
      if (ctx.settings.agent(tree.config).source === "flag" || typeof opts.model === "string" || !readyHere(ctx).length) requireReady(ctx, tree, set);
      personOnly(ctx, t, "Read places of this research again (paid readings)?", set);
      for (const s of states) {
        if (!s.found.items.length) {
          ctx.io.stdout(lines(...detail(ctx, tree, t, s)) + "\n");
          results.push({ id: s.check.id, read: 0, tasks: [] });
          continue;
        }
        const r = await runCheck(ctx, tree, t, s, { ...(first ? { first } : {}), try: tryN, ...(typeof opts.model === "string" ? { model: opts.model } : {}) });
        results.push({ id: s.check.id, ...(r.decided ? { decided: r.decided } : {}), read: r.done.length, tasks: r.done.filter((d) => d.task).map((d) => d.task!) });
      }
      return { text: "", data: { checks: results } };
    },
  },
  {
    path: ["fixes", "decline"],
    summary: "Leave a check of strom's fixes as it is: not offered again (the person's own decision)",
    group: "history",
    tree: true,
    args: [{ name: "check", description: "the check, e.g. blind-reduced", required: true }],
    examples: ["strom fixes decline blind-reduced"],
    run: (ctx: Context, { args }) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      const s = stateOfCheck(ctx, tree, args[0]!);
      personOnly(ctx, t, `Leave ${s.check.id} as it is?`, `strom fixes decline ${s.check.id}`, "ui.fixes.person.decide");
      tree.withTreeLock(() => {
        decide(tree, s.key, "declined");
        tree.commit(`Fix ${s.key}: left as it is`);
      });
      return { text: t("ui.fixes.declined", { id: s.check.id }), data: { id: s.check.id, decision: "declined" } };
    },
  },
  {
    path: ["fixes", "reopen"],
    summary: "Ask a check of strom's fixes again: its decision taken back (the person's own)",
    group: "history",
    tree: true,
    args: [{ name: "check", description: "the check, e.g. blind-reduced", required: true }],
    examples: ["strom fixes reopen blind-reduced"],
    run: (ctx: Context, { args }) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      const s = stateOfCheck(ctx, tree, args[0]!);
      personOnly(ctx, t, `Ask ${s.check.id} again?`, `strom fixes reopen ${s.check.id}`, "ui.fixes.person.decide");
      // street-places: the answers on numbers after a municipality asked again too
      const answered = s.check.id === "street-places" && Object.keys(townAnswers(tree.root)).length > 0;
      if (s.decision || answered)
        tree.withTreeLock(() => {
          if (answered) forgetTownAnswers(tree, s.decision ? decisionChange(s.key, undefined) : undefined);
          else decide(tree, s.key, undefined);
          tree.commit(`Fix ${s.key}: asked again`);
        });
      return { text: t("ui.fixes.reopened", { id: s.check.id }), data: { id: s.check.id, decision: null } };
    },
  },
  {
    path: ["fixes", "undo"],
    summary: "Put back what a check that rewrites set right (participant-names, app-shapes, street-places, edit-decisions, woken-waits, readers, proven-originals, origins, verify-originals, name-status, contact-residences, house-numbers, book-counts, again-waits, child-occupations, image-pages, house-people, app-edits): as it was before the fix (the person's own)",
    group: "history",
    tree: true,
    person: "Putting a fix back is the person's own decision, at their own terminal: never done by an agent",
    description:
      "Each name and note the fix set apart is put back as it was (participant-names); each conflict open again, each fact\n" +
      "withdrawn back and each date and age as the sync left it (app-shapes); each fact's place and house as they were\n" +
      "(street-places); each disagreement closed again as the agent decided it (edit-decisions); each task back in the\n" +
      "queue as the images woke it (woken-waits); each source read by the user again (readers); each fact proven again\n" +
      "(proven-originals); each mark of where a value came from taken off (origins); each task of verification nobody started\n" +
      "dropped (verify-originals); each name's status taken off (name-status); each residence of a contact back and the\n" +
      "e-mails the fix added taken off the contact (contact-residences); each fact's house as it was (house-numbers); each\n" +
      "book's count of images taken off (book-counts); each task's wait of images as it was (again-waits); each\n" +
      "occupation of a child withdrawn back with its status (child-occupations); each source's address the book's again\n" +
      "(image-pages); each holder or resident of a house linked or not as before, their hypothesis too (house-people); each\n" +
      "question closed with the user's value open again, the values as they were (app-edits) —\n" +
      "where it is still as the fix left it; one\n" +
      "changed since is left as it is and counted (fact-numbers is never put back: two facts would have one number again). One step of the history (one operation, one commit); the fix is then left as it is\n" +
      "(strom fixes reopen asks again). Also in an archive (edit-decisions, woken-waits, readers, origins, verify-originals, name-status, again-waits, child-occupations and house-people not).",
    args: [{ name: "check", description: "the check, e.g. participant-names", required: true }],
    examples: ["strom fixes undo participant-names", "strom fixes undo app-shapes", "strom fixes undo street-places", "strom fixes undo edit-decisions", "strom fixes undo readers", "strom fixes undo proven-originals", "strom fixes undo origins", "strom fixes undo verify-originals", "strom fixes undo name-status", "strom fixes undo contact-residences", "strom fixes undo house-numbers", "strom fixes undo book-counts", "strom fixes undo again-waits", "strom fixes undo child-occupations", "strom fixes undo image-pages", "strom fixes undo house-people", "strom fixes undo app-edits"],
    run: (ctx: Context, { args }) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      const check = fixCheck(args[0]!);
      if (!check) throw new UsageError(`no check "${args[0]}"`, { hint: `strom fixes (the checks: ${FIX_CHECKS.map((c) => c.id).join(", ")})` });
      if (check.remedy !== "rewrite")
        throw new UsageError(`${check.id} reads again and overwrites nothing: there is nothing to put back`, { hint: `strom fixes show ${check.id}` });
      const set = `strom fixes undo ${check.id}`;
      // an archive says nothing of an agent's work
      if (check.agentWork) refuseInArchive(tree, set, ctx.settings.agent(tree.config).value);
      const w = rewriterOf(check.id);
      if (!w.done(tree)) return { text: t(`ui.fixes.${check.id}.nothing` as UIKey), data: { id: check.id, restored: 0, left: 0 } };
      if (ctx.yes) throw new UsageError("--yes never puts a fix back: a person chooses at their terminal", { hint: set });
      personOnly(ctx, t, w.askUndo, set, "ui.fixes.person.decide");
      const key = decisionKeyOf(tree, check, fixEnv(ctx, tree));
      const r = tree.withTreeLock(() => {
        const done = w.undo(tree, decisionChange(key, "declined", { undone: true }));
        tree.commit(w.undone(key, done.restored, done.left));
        return done;
      });
      return {
        text: t(`ui.fixes.${check.id}.undone` as UIKey, { n: r.restored, left: r.left ? t(`ui.fixes.${check.id}.left` as UIKey, { n: r.left }) : "" }),
        data: { id: check.id, restored: r.restored, records: r.records, left: r.left, decision: "declined" },
      };
    },
  },
  {
    path: ["fixes", "review"],
    summary: "Answer the facts the user made proven without the original record (proven-originals): keep them proven, or make them probable (the person's own)",
    group: "history",
    tree: true,
    person: "How sure the person's own facts are is the person's decision, at their own terminal: never made by an agent",
    description:
      "The facts the user made proven before strom 1.29.0 with no citation of the original record stay proven after the\n" +
      "fix proven-originals and wait in What waits as one item. keep: they stay proven and are not asked again; lower: each\n" +
      "becomes probable (possible where no record backs it), the reason in the history. Without facts named, all that wait;\n" +
      "with them (E… IDs), only those. One operation, one commit. --json: the facts that wait (reviewed, left).",
    args: [
      { name: "check", description: "the check: proven-originals", required: true },
      { name: "answer", description: "keep | lower", required: true },
      { name: "facts", description: "the facts (E… IDs; default: all that wait)", variadic: true },
    ],
    examples: ["strom fixes review proven-originals keep", "strom fixes review proven-originals lower E0001 E0002"],
    run: (ctx: Context, { args }) => {
      const tree = ctx.tree();
      const t: T = (key, values = {}) => ui(tree.lang, key, values);
      const [id, answer, ...facts] = args as [string, string, ...string[]];
      if (id !== "proven-originals") throw new UsageError(`only proven-originals waits for the person's review, not "${id}"`, { hint: "strom fixes review proven-originals keep|lower" });
      if (answer !== "keep" && answer !== "lower") throw new UsageError(`answer keep or lower, not "${answer}"`, { hint: "strom fixes review proven-originals keep|lower [<fact>…]" });
      const waiting = provenToReview(tree);
      const asked = facts.length ? waiting.filter((w) => facts.some((f) => f.toUpperCase() === w.event)) : waiting;
      if (!asked.length) return { text: t("ui.fixes.review.nothing"), data: { id, answer, reviewed: 0, left: waiting.length } };
      const set = `strom fixes review proven-originals ${answer}${facts.length ? ` ${facts.join(" ")}` : ""}`;
      personOnly(ctx, t, answer === "keep" ? `Keep ${asked.length} facts proven?` : `Make ${asked.length} facts probable?`, set, "ui.fixes.person.decide");
      const n = tree.withTreeLock(() => {
        const done = answerProven(tree, asked.map((a) => a.event), answer);
        if (done) tree.commit(answer === "keep" ? `Fix proven-originals: ${done} facts the user made proven kept proven` : `Fix proven-originals: ${done} facts the user made proven made probable`);
        return done;
      });
      return {
        text: t(answer === "keep" ? "ui.fixes.review.kept" : "ui.fixes.review.lowered", { n }),
        data: { id, answer, reviewed: n, left: provenToReview(tree).length },
      };
    },
  },
);
