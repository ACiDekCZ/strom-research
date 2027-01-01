// What one commit of a research saved, as a person reads it — in the research
// language, records by their names: "New person: Jan Novák (*1905) [P0001]",
// "Downloaded 7 images: Kniha N 1850 (images 16–22)". Made from the operations
// the commit logged (data/ops/*.jsonl, each line one operation); a commit
// without them by the subjects strom writes itself (the readers' notes, the
// clips, the transcripts) — its upkeep (the agents' instructions, an export)
// and a subject it does not know say nothing. For the Strom app (the bridge's
// /log and change events): strom's own commit subjects and the summaries of its
// operations are English and name records by their IDs — never shown as they are.

import { agentDecided } from "./hypolinks.ts";
import type { Op, Tree } from "./tree.ts";
import type { AnyRecord, Conflict, Family, House, Hypothesis, Input, Lesson, Media, Person, Place, RecordSet, Repository, Research, Search, Session, Source, Task } from "./model.ts";
import { conflictTitle, displayName, lifespan } from "./people.ts";
import { ownerName, cardFact } from "./overview.ts";
import { phrase, PHRASES, type PhraseKey } from "./phrases.ts";
import { clock } from "./net.ts";
import { eventName, humanDate, humanPlace, humanTask, humanWhen } from "../cli/human.ts";
import { UI, ui, type UIKey } from "../cli/ui.ts";
import { actsAsArchive } from "./state.ts";
import { BULK_SUMMARY } from "./queuebulk.ts";

/** Operations nobody needs to read: what another line says already, or bookkeeping. */
const QUIET = new Set(["session.metrics", "session.readers", "task.start", "task.continue", "session.note", "tree.settle", "seal.adopt", "seal.unite"]);

/** The one-line form of an operation, by its kind: {who} a person or family, {name} the record. */
/** What strom mode logs (core/mode.ts), as the history says it. */
const MODE_SAID: Record<string, PhraseKey> = { "the research is an archive": "log.mode.archive", "the research works with an agent again": "log.mode.research" };

/** The settings of a research said turned on or off (strom config set): each value, which of the two it is. */
const SETTING_ON_OFF: Record<string, Record<string, "on" | "off">> = {
  ...Object.fromEntries(["stories", "stories.sources", "stories.history", "queue.suggestLines", "queue.sameBook"].map((k) => [k, { yes: "on", no: "off" }])),
  ...Object.fromEntries(["sync.review", "agent.addons", "experiments.history", "experiments.placeHistory", "experiments.historyPlaces", "intake.auto", "census", "houses", "houses.look", "houses.privatePictures", "regions.auto", "read.together"].map((k) => [k, { on: "on", off: "off" }])),
  // the question before a sort: ask — the question on
  "sort.confirm": { ask: "on", no: "off" },
};

/** The settings of a research said with their number. */
const SETTING_NUMBERS = new Set(["brief.budget", "run.minutes", "read.parallel", "web.perHost", "queue.offLineShare", "queue.suggestTasks", "search.ageMargin", "books.minTasks", "queue.suggestPersons", "queue.suggestAgainDays", "excerpts.mb", "sync.importAsk"]);

/**
 * A setting of the research changed (the summary strom config set writes: "tree setting <key> = <value>", "tree setting
 * <key> removed") in the research's language: its name, and what it is now where it can be said in words.
 */
export function settingSaid(summary: string, lang: string): string {
  const m = /^tree setting (\S+)(?: = (.*)| removed)?$/u.exec(summary);
  if (!m) return "";
  const key = m[1]!;
  const value = m[2]?.trim();
  const nameKey = `log.setting.name.${key}` as PhraseKey;
  if (!(nameKey in PHRASES)) return phrase(lang, "log.setting", { key });
  const name = phrase(lang, nameKey);
  if (value === undefined) return phrase(lang, summary.endsWith(" removed") ? "log.setting.default" : "log.setting", summary.endsWith(" removed") ? { name } : { key: name });
  const turned = SETTING_ON_OFF[key]?.[value];
  if (turned) return phrase(lang, turned === "on" ? "log.setting.on" : "log.setting.off", { name });
  if (SETTING_NUMBERS.has(key) && /^\d+(?:\.\d+)?$/u.test(value)) return phrase(lang, "log.setting.to", { name, value });
  const valueKey = `log.setting.value.${key}.${value}` as PhraseKey;
  if (valueKey in PHRASES) return phrase(lang, "log.setting.to", { name, value: phrase(lang, valueKey) });
  return phrase(lang, "log.setting", { key: name });
}

const SAID: Record<string, PhraseKey> = {
  "person.add": "log.person.add",
  "person.name": "log.person.name",
  "person.edit": "log.person.edit",
  "person.cite": "log.person.cite",
  "person.retract": "log.person.retract",
  "family.add": "log.family.add",
  "family.edit": "log.family.edit",
  "family.cite": "log.family.cite",
  "source.add": "log.source.add",
  "source.edit": "log.source.edit",
  "recordset.add": "log.recordset.add",
  "recordset.edit": "log.recordset.edit",
  "recordset.calibrate": "log.recordset.calibrate",
  "task.add": "log.task.add",
  "task.done": "log.task.done",
  "task.park": "log.task.park",
  "task.drop": "log.task.drop",
  "task.undo": "log.task.undo",
  "task.wait": "log.task.wait",
  "task.hand": "log.task.hand",
  "task.back": "log.task.back",
  "task.open": "log.task.open",
  "task.accept": "log.task.accept",
  "task.accept.undo": "log.task.accept.undo",
  "task.return": "log.task.return",
  "task.wake": "log.task.wake",
  "task.answer": "log.task.answer",
  "task.answer.edit": "log.task.answer.edit",
  "task.answer.undo": "log.task.answer.undo",
  "task.edit": "log.task.edit",
  "task.sent": "log.task.sent",
  "task.unsent": "log.task.unsent",
  "task.sent.date": "log.task.sent.date",
  "session.start": "log.session.start",
  "session.close": "log.session.close",
  "lesson.add": "log.lesson.add",
  "lesson.edit": "log.lesson.edit",
  "hypothesis.add": "log.hypothesis.add",
  "hypothesis.argue": "log.hypothesis.argue",
  "hypothesis.link": "log.hypothesis.link",
  "hypothesis.variant": "log.hypothesis.variant",
  "hypothesis.decide": "log.hypothesis.decide",
  "hypothesis.propose": "log.hypothesis.propose",
  "hypothesis.keep": "log.hypothesis.keep",
  "hypothesis.move": "log.hypothesis.move",
  "hypothesis.reopen": "log.hypothesis.reopen",
  "conflict.add": "log.conflict.add",
  "conflict.resolve": "log.conflict.resolve",
  "conflict.leave": "log.conflict.leave",
  "conflict.edit": "log.conflict.edit",
  "conflict.settle": "log.conflict.settle",
  "place.add": "log.place.add",
  "place.edit": "log.place.edit",
  "place.jurisdiction": "log.place.edit",
  "repository.add": "log.repository.add",
  "repository.edit": "log.repository.edit",
  "story.set": "log.story.set",
  "story.approve": "log.story.approve",
  "story.discard": "log.story.discard",
  "story.retract": "log.story.retract",
  "story.restore": "log.story.restore",
  "note.add": "log.note.add",
  "note.edit": "log.note.edit",
  "note.retract": "log.note.retract",
  "note.restore": "log.note.restore",
  "input.add": "log.input.add",
  "input.sync": "log.input.sync",
  "input.done": "log.input.done",
  "input.sync.undo": "log.input.sync.undo",
  "person.restore": "log.person.restore",
  "family.retract": "log.family.retract",
  "source.retract": "log.source.retract",
  "source.sync": "log.source.edit",
  "source.media": "log.source.edit",
  "source.clips": "log.source.edit",
  "person.import": "log.person.add",
  "family.import": "log.family.add",
  "media.retract": "log.media.retract",
  "input.skip": "log.input.skip",
  "input.sort": "log.input.sort",
  "input.note": "log.input.edit",
  "input.amend": "log.input.edit",
  "input.imported": "log.input.done",
  "input.cited": "log.input.cited",
  "input.files": "log.input.files",
  "place.retract": "log.place.retract",
  "repo.retract": "log.repository.retract",
  "name.cite": "log.person.cite",
  "research.add": "log.research.add",
  "research.edit": "log.research.edit",
  "research.pause": "log.research.pause",
  "research.resume": "log.research.resume",
  "research.done": "log.research.done",
};

/** An operation with no line of its own: said by the kind of record it changed, never by its English summary. */
const RECORD_SAID: Record<string, PhraseKey> = {
  person: "log.person.edit",
  family: "log.family.edit",
  source: "log.source.edit",
  recordset: "log.recordset.edit",
  media: "log.media.edit",
  input: "log.input.edit",
  task: "log.task.edit",
  place: "log.place.edit",
  repository: "log.repository.edit",
  research: "log.research.edit",
  hypothesis: "log.hypothesis.argue",
};
/** The kind of record an operation is about, when its record is not there to say it. */
const OP_RECORD: Record<string, string> = { repo: "repository", name: "person" };

const EVENT_SAID: Record<string, PhraseKey> = {
  "event.add": "log.event.add",
  "event.edit": "log.event.edit",
  "event.cite": "log.event.cite",
  "event.retract": "log.event.retract",
};

const SEARCH_SAID: Record<string, PhraseKey> = {
  found: "log.search.found",
  negative: "log.search.negative",
  partial: "log.search.partial",
  inconclusive: "log.search.inconclusive",
};

function short(text: string, max = 90): string {
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > max ? `${one.slice(0, max - 1).trimEnd()}…` : one;
}

/** Image numbers as ranges: 16–22, 30. */
function ranges(ns: number[]): string {
  const sorted = [...new Set(ns)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j]! + 1) j++;
    out.push(j > i ? `${sorted[i]}–${sorted[j]}` : String(sorted[i]));
    i = j;
  }
  return out.join(", ");
}

/** What a line of the history is about, for the Strom app's filters: people, sources and their images, stories, the rest. */
export type ChangeKind = "person" | "source" | "story" | "other";

function kindOf(op: string): ChangeKind {
  const [record] = op.split(".");
  if (record === "person" || record === "family" || record === "event") return "person";
  if (record === "source" || record === "media" || record === "recordset" || record === "repository") return "source";
  if (record === "story") return "story";
  return "other";
}

/** A fact of a person or a family as a person reads it ("narození: 3. 4. 1842, Sloup"); undefined when it is not there. */
export function factSaid(tree: Tree, owner: string | undefined, eventId: string | undefined, lang: string): string | undefined {
  const e = (owner ? tree.get<Person | Family>(owner) : undefined)?.events.find((x) => x.id === eventId);
  if (!e) return undefined;
  const f = cardFact(tree, e);
  const what = [f.value, humanDate(f.date, lang), humanPlace(f.place, f.house, lang)].filter(Boolean).join(", ");
  return `${eventName(f.kind, lang, f.label)}${what ? `: ${what}` : ""}`;
}

/** How many sources a line of the history names at most (the Strom app opens each from it). */
export const LINE_SOURCES_MAX = 20;

/** A source named by its ID in a summary of any script (never \b, which knows only ASCII letters). */
const SOURCE_IN = /(?<![\p{L}\p{M}\p{N}])S\d+(?![\p{L}\p{M}\p{N}])/gu;

/**
 * The sources an operation is about, by the IDs the research has them under now: those it changed (its targets) and,
 * a citation, those it cites or cites no more (its summary names them), a fact added, those it cites now — a source
 * merged into another as that one.
 */
function sourcesOf(tree: Tree, o: Op): string[] {
  const ids = o.targets.filter((t) => /^S\d+$/.test(t));
  if (/\.cite$/.test(o.op)) ids.push(...(o.summary.match(SOURCE_IN) ?? []));
  // a fact added: the sources it cites (as it stands now — what the app would open to check it)
  if (o.op === "event.add") {
    const owner = tree.get<Person | Family>(o.targets[0] ?? "");
    const fact = owner?.events.find((e) => e.id === o.targets[1]);
    if (fact && !fact.retracted) ids.push(...fact.citations.map((c) => c.source));
  }
  const now = ids.map((id) => {
    let r = tree.get<Source>(id);
    for (let hops = 0; r?.mergedInto && hops < 10; hops++) r = tree.get<Source>(r.mergedInto) ?? r;
    return r?.id ?? id;
  });
  return [...new Set(now)].slice(0, LINE_SOURCES_MAX);
}

/**
 * Lines of what a commit saved, in the research language, each with what it is about and the sources it names (for
 * the Strom app to open them: /log `sources`); its subject when it logged no operation.
 */
export function changeLines(tree: Tree, ops: Op[], subject: string, lang: string, was?: Tree, tasks?: boolean): { text: string; kind: ChangeKind; sources?: string[] }[] {
  // an archive, or a research waiting for its agent, says nothing of tasks: what it keeps put aside for the agent is
  // no "new task" a person reads (found in an archive: "Nový úkol: …" in status and history, task list empty)
  const saysTasks = tasks ?? !actsAsArchive(tree);
  const get = <T extends AnyRecord>(id: string | undefined) => (id ? tree.get<T>(id) : undefined);
  const who = (id: string | undefined): string => {
    const r = get<Person | Family>(id);
    if (!r) return id ?? "";
    if (r.type === "person") {
      const span = lifespan(r);
      return `${displayName(r)}${span ? ` (${span})` : ""} [${r.id}]`;
    }
    return (r.type as string) === "family" ? ownerName(tree, r.id) : r.id;
  };
  const task = (id: string | undefined) => {
    const t = get<Task>(id);
    return t ? short(humanTask(tree, t.what, lang)) : (id ?? "");
  };
  const name = (id: string | undefined): string => {
    const r = get<Person | Family | Source | RecordSet | Task | Session | Research | Search | Lesson | Hypothesis | Conflict | Place | Repository | Input | Media | House>(id);
    if (!r) return id ?? "";
    switch (r.type) {
      case "media": {
        const title = get<RecordSet>(r.recordset)?.title;
        return title ? (r.image !== undefined ? phrase(lang, "log.image", { name: short(title), image: r.image }) : short(title)) : r.from ? short(r.from) : r.id;
      }
      case "person":
      case "family":
        return who(r.id);
      case "task":
        return task(r.id);
      case "session":
        return r.task ? task(r.task) : r.id;
      case "conflict":
        return short(conflictTitle(tree, r));
      case "source":
      case "recordset":
        return short(r.title);
      case "research":
      case "repository":
      case "input":
        return short(r.name);
      case "search":
        return short(r.question);
      case "lesson":
        return short(r.rule);
      case "hypothesis":
        return short(r.question);
      case "place":
        return r.names[0]?.name ?? r.id;
      case "house": {
        const town = get<Place>(r.place)?.names[0]?.name;
        return short(r.name ?? `${town ? `${town} ` : ""}${r.house}`);
      }
      default:
        return (r as { id: string }).id;
    }
  };
  const fact = (owner: string | undefined, eventId: string | undefined, at: Tree = tree): string | undefined => factSaid(at, owner, eventId, lang);

  /** A fact as an operation's summary names it, its record gone since ("+E0274 BIRT P0076 MAR 1776 [probable]"). */
  const factOf = (summary: string): string | undefined => {
    const m = /^\+E\d+ (\S+) \S+(?: (.+?))? \[\p{L}+\]$/u.exec(summary);
    if (!m) return undefined;
    const when = humanDate(m[2], lang);
    return `${eventName(m[1]!, lang)}${when ? `: ${when}` : ""}`;
  };
  /** What an operation with no line of its own changed: by the kind of its record, with its name; nothing when not known. */
  const changed = (o: Op): string => {
    const [first] = o.targets;
    if (!first) return "";
    const [record = ""] = o.op.split(".");
    const rec = get(first);
    const type = rec?.type ?? (record === "event" ? (first.startsWith("F") ? "family" : "person") : (OP_RECORD[record] ?? record));
    const key = RECORD_SAID[type] ?? (rec ? "log.record.edit" : undefined);
    return key ? phrase(lang, key, { who: who(first), name: name(first) }) : "";
  };

  const out: { text: string; kind: ChangeKind; sources?: string[] }[] = [];
  let kind: ChangeKind = "other";
  let cites: string[] = [];
  // lines said first, whatever their operation's place: what the change was (a conflict decided), its effects after it
  let leads = 0;
  // each line said, by its text: a send of a large tree says a hundred thousand, never looked through for each
  const saidAs = new Map<string, (typeof out)[number]>();
  const say = (line: string, lead = false) => {
    if (!line) return;
    const had = saidAs.get(line);
    if (!had) {
      const said = { text: line, kind, ...(cites.length ? { sources: cites } : {}) };
      saidAs.set(line, said);
      if (lead) out.splice(leads++, 0, said);
      else out.push(said);
    }
    // the same line of another operation: its sources too
    else for (const id of cites) if (!had.sources?.includes(id) && (had.sources?.length ?? 0) < LINE_SOURCES_MAX) had.sources = [...(had.sources ?? []), id];
  };
  // a person a conflict's decision removed or put back (whether they stay in the tree: PERSON): said in the decision's
  // line, never apart as "(and 1 more change)" (found: a person removed and put back four times, each said nowhere)
  const effects = new Map<string, Op>();
  for (const o of ops) {
    if (o.op !== "conflict.resolve" || !o.targets[0]) continue;
    const x = get<Conflict>(o.targets[0]);
    if (x?.fact !== "PERSON" || !(/; why: /.test(o.summary) || x.reasoning?.trim())) continue;
    const p = ops.find((y) => (y.op === "person.retract" || y.op === "person.restore") && y.targets[0] === x.subject[0] && `${y.summary} ${y.reason ?? ""}`.includes(`(${x.id})`));
    if (p) effects.set(x.id, p);
  }
  const folded = new Set(effects.values());
  // Images downloaded: one line for each book, whatever their order.
  const images = new Map<string, number[]>();
  for (const o of ops) {
    if (QUIET.has(o.op) || folded.has(o)) continue;
    if (!saysTasks && o.op.startsWith("task.")) continue;
    kind = kindOf(o.op);
    cites = sourcesOf(tree, o);
    // many tasks of the queue at once (strom task bulk, the Strom app's selection; spec 180): one line, how many
    const bulk = o.op.startsWith("task.") && o.targets.length > 1 ? BULK_SUMMARY.exec(o.summary) : null;
    if (bulk) {
      say(phrase(lang, `log.task.bulk.${bulk[1]!}` as PhraseKey, { n: Number(bulk[2]) }));
      continue;
    }
    const [first, second] = o.targets;
    // several tasks that went as one file: one line, how many and which
    if (["task.hand", "task.back", "task.open", "task.accept"].includes(o.op) && o.targets.length > 1) {
      const said = o.targets.slice(0, 3).map((id) => name(id)).join(" · ");
      say(phrase(lang, `log.${o.op}` as PhraseKey, { name: `(${o.targets.length}) ${said}${o.targets.length > 3 ? " …" : ""}` }));
      continue;
    }
    if (o.op === "media.add") {
      // a part of an image fetched sharper is no new scan: said as a part of its image, apart from the new scans
      const m = get<Media>(first);
      const key = `${m?.part ? "part" : "scan"}:${m?.recordset ?? ""}`;
      if (!images.has(key)) {
        images.set(key, []);
        out.push({ text: `\u0000media:${key}`, kind: "source" }); // its place in the order, filled in below
      }
      if (m?.image !== undefined) images.get(key)!.push(m.image);
      continue;
    }
    // the numbers of images set right (strom media renumber, spec 148): one line for each image, by its number now
    if (o.op === "media.renumber") {
      for (const id of o.targets.filter((t) => /^M\d+$/u.test(t))) say(phrase(lang, "log.media.renumber", { name: name(id) }));
      continue;
    }
    // a citation taken off (an undo of a send): said as that, never as "a record for" (found on Mac: "E0013 cites no
    // more S0007: sync I0014 undone" in English to a person)
    if (/^\S+ cites no more /.test(o.summary)) {
      const f = fact(first, second ?? /^(E\d+) /.exec(o.summary)?.[1]);
      say(f ? phrase(lang, "log.event.uncite", { who: who(first), fact: f }) : phrase(lang, o.op === "family.cite" ? "log.family.uncite" : "log.person.uncite", { who: who(first) }));
      continue;
    }
    // a citation put back (an undo of a send that had taken it off): said as that, never as a new record for the fact
    // (found on Mac: "Doklad k údaji: … narození: 1904" before an undo — taken off, or kept?)
    if (o.op === "event.cite" && /^\S+ cites \S+(?:, \S+)* again: /.test(o.summary)) {
      const f = fact(first, second ?? /^(E\d+) /.exec(o.summary)?.[1]);
      if (f) {
        say(phrase(lang, "log.event.recite", { who: who(first), fact: f }));
        continue;
      }
    }
    // the user's main citation of a fact (spec 095 K2.2): chosen, or cancelled
    if (o.op === "event.main") {
      const f = fact(first, second ?? /^(E\d+) /.exec(o.summary)?.[1]);
      if (f) {
        say(phrase(lang, / has no main citation /.test(o.summary) || / main citation none again/.test(o.summary) ? "log.event.main.off" : "log.event.main", { who: who(first), fact: f }));
        continue;
      }
    }
    if (EVENT_SAID[o.op]) {
      // an undo names its fact in what it says, its owner alone in its targets
      const id = second ?? /^(E\d+) /.exec(o.summary)?.[1];
      const f = fact(first, id);
      // what it was before too, where a preview knows it (an undo of a send: "narození: 1871 → 1870")
      const before = was && o.op === "event.edit" ? fact(first, id, was) : undefined;
      // a fact no longer there (taken off since): as its summary names it, else by its person
      const g = f ?? (o.op === "event.add" ? factOf(o.summary) : undefined);
      say(g ? phrase(lang, EVENT_SAID[o.op]!, { who: who(first), fact: before && f && before !== f ? `${before} → ${f.replace(/^[^:]*: /, "")}` : g }) : changed(o));
      continue;
    }
    if (o.op === "search.add" || o.op === "search.edit") {
      const s = get<Search>(first);
      say(s ? phrase(lang, SEARCH_SAID[s.result] ?? "log.search.found", { name: short(s.question) }) : changed(o));
      continue;
    }
    if (o.op === "family.child") {
      // a child moved there names the child in what it says, the family alone in its targets
      say(phrase(lang, "log.family.child", { who: who(first), child: who(second ?? /\+child (P\d+)/.exec(o.summary)?.[1]) }));
      continue;
    }
    // a hypothesis an agent decided (hypotheses.decide agent, spec 060 K2.1): its own line — which, for what, and why
    if (o.op === "hypothesis.decide" && / by the agent$/u.test(o.summary)) {
      const m = /^(H\d+) (decided|abandoned)(?: for (\S+))?/u.exec(o.summary);
      const h = get<Hypothesis>(first);
      // the decision as the agent wrote it while it stands; decided again since (the person): what it was about
      const decision = h?.type !== "hypothesis" ? "" : agentDecided(h) && h.decision && (h.chosen ?? "") === (m?.[3] ?? "") ? short(h.decision) : short(h.question);
      if (m) {
        say(m[2] === "abandoned" ? phrase(lang, "log.hypothesis.abandon.agent", { id: m[1]!, decision }) : phrase(lang, "log.hypothesis.decide.agent", { id: m[1]!, variant: m[3] ?? "", decision }));
        continue;
      }
    }
    // a hypothesis the person decided in the Strom app (its link, confirmed in the terminal — spec 074) or opened
    // again there: which, for what, and why
    if ((o.op === "hypothesis.decide" || o.op === "hypothesis.reopen") && / in the Strom app$/u.test(o.summary)) {
      const m = /^(H\d+) (decided|abandoned|reopened)(?: for (\S+))?/u.exec(o.summary);
      const h = get<Hypothesis>(first);
      const decision = h?.type !== "hypothesis" ? "" : h.decidedIn === "app" && h.decision && (h.chosen ?? "") === (m?.[3] ?? "") ? short(h.decision) : short(h.question);
      if (m) {
        say(phrase(lang, m[2] === "reopened" ? "log.hypothesis.reopen.app" : m[2] === "abandoned" ? "log.hypothesis.abandon.app" : "log.hypothesis.decide.app", { id: m[1]!, variant: m[3] ?? "", decision: m[2] === "reopened" && h?.type === "hypothesis" ? short(h.question) : decision }));
        continue;
      }
    }
    // what the line is about besides its person, from what the operation says of it: the name, the note, the fact
    if (o.op === "person.name" || o.op === "name.remove") {
      const m = o.op === "person.name" ? /^\S+ name (.+?)(?: \([\w-]+\))?(?: ← \S+)?$/.exec(o.summary) : /^\S+ name (.+?) removed[:,]/.exec(o.summary);
      say(m ? phrase(lang, o.op === "person.name" ? "log.name.add" : "log.name.remove", { name: m[1]!.replace(/\//g, " ").replace(/\s+/g, " ").trim(), who: who(first) }) : o.op === "person.name" ? phrase(lang, "log.person.name", { who: who(first) }) : changed(o));
      continue;
    }
    if (o.op === "name.retract" || o.op === "name.restore") {
      const m = /^\S+ name (.+?) (?:retracted|restored)(?:;|$)/.exec(o.summary);
      say(m ? phrase(lang, o.op === "name.retract" ? "log.name.retract" : "log.name.restore", { name: m[1]!.replace(/\//g, " ").replace(/\s+/g, " ").trim(), who: who(first) }) : changed(o));
      continue;
    }
    if (o.op === "name.primary") {
      // both surnames (spec 192): the name of two the person is shown by
      const m = /^\S+ shown by (.+?)(?: \(both surnames: (.+?)\))?( again \(|(?: \(was |$))/.exec(o.summary);
      say(m ? phrase(lang, m[3] === " again (" ? "log.name.primary.clear" : m[2] ? "log.name.primary.both" : "log.name.primary", { name: (m[2] ?? m[1]!).replace(/\//g, " ").replace(/\s+/g, " ").trim(), who: who(first) }) : changed(o));
      continue;
    }
    if (o.op === "name.now") {
      const m = /^\S+ name after the marriage now (.+?)(?: \(was |$)/.exec(o.summary);
      say(m ? phrase(lang, "log.name.now", { name: m[1]!.replace(/\//g, " ").replace(/\s+/g, " ").trim(), who: who(first) }) : changed(o));
      continue;
    }
    if (o.op === "note.remove") {
      const m = /^\S+ note "(.*)" removed:/.exec(o.summary);
      say(m ? phrase(lang, "log.note.remove", { note: m[1]!, name: name(first) }) : changed(o));
      continue;
    }
    if (o.op === "event.status" || o.op === "event.restore") {
      const f = fact(first, /^(E\d+)/.exec(o.summary)?.[1]);
      say(f ? phrase(lang, o.op === "event.status" ? "log.event.status" : "log.event.restore", { who: who(first), fact: f }) : changed(o));
      continue;
    }
    if (o.op === "person.merge" || o.op === "family.merge") {
      say(phrase(lang, "log.merge", { who: who(second) }));
      continue;
    }
    // the data brought to a newer schema: said in the research's language (found on Mac: "schema 2: the operations…" in
    // a Czech history), as the person was told when it happened
    if (o.op === "tree.migrate") {
      const step = `ui.migrated.${/^schema (\d+):/.exec(o.summary)?.[1]}` as UIKey;
      say(step in UI ? ui(lang, "ui.migrated", { step: ui(lang, step) }) : phrase(lang, "log.migrate"));
      continue;
    }
    // an archive's hourly cap nearly used up by the research's requests (strom fetch): said once at each share reached
    if (o.op === "net.cap") {
      const m = /^(\S+): (\d+) of its (\d+) requests an hour used; the next frees at (\S+)$/.exec(o.summary);
      const at = m ? Date.parse(m[4]!) : NaN;
      say(m && Number.isFinite(at) ? phrase(lang, "log.net.cap", { host: m[1]!, used: m[2]!, cap: m[3]!, time: clock(at, Date.parse(o.at) || Date.now()) }) : "");
      continue;
    }
    // an archive's host refused strom's requests (strom fetch, a test, a probe): who, why, until when
    if (o.op === "net.refused") {
      const m = /^(\S+): refused \((\w+), HTTP (\S+)\); left alone until (.+); connector (\S+)$/.exec(o.summary);
      if (!m) {
        say("");
        continue;
      }
      const at = Date.parse(m[4]!);
      say(
        m[2] === "client"
          ? phrase(lang, "log.net.refused.client", { host: m[1]! })
          : m[2] === "login"
            ? phrase(lang, "log.net.refused.login", { host: m[1]!, connector: m[5]! })
            : phrase(lang, "log.net.refused", { host: m[1]!, status: m[3]!, time: Number.isFinite(at) ? clock(at, Date.parse(o.at) || Date.now()) : m[4]! }),
      );
      continue;
    }
    // strom mode: said in the research's language (found on Windows: "the research is an archive" in a Czech history)
    if (o.op === "config.set" && MODE_SAID[o.summary]) {
      say(phrase(lang, MODE_SAID[o.summary]!));
      continue;
    }
    // a setting of the research (strom config set): said in words — what was turned on or off, a number, a choice — never
    // its key nor the English summary (a key strom does not name: the key, as before)
    if (o.op === "config.set") {
      say(settingSaid(o.summary, lang));
      continue;
    }
    // the forms of a surname the person made one family (quality/surnames.json): the forms, never the English summary
    if (o.op.startsWith("surname.")) {
      const kind = o.op.slice("surname.".length);
      const forms = /^[^:]*: (.*?)(?: \([^()]*\))?$/su.exec(o.summary)?.[1] ?? "";
      const k = `log.surname.${kind}` as PhraseKey;
      say(kind === "undo" ? phrase(lang, "log.surname.undo") : kind in { group: 1, ungroup: 1, reject: 1, unreject: 1 } ? phrase(lang, k, { forms: short(forms, 120) }) : changed(o));
      continue;
    }
    // the research's own forms of occupations (quality/occupations.json): the forms, never the English summary
    if (o.op === "occupation.add" || o.op === "occupation.remove") {
      const forms = /^[^:]*: (.*?)(?: \(one with [^()]*\))?$/su.exec(o.summary)?.[1] ?? "";
      say(phrase(lang, o.op === "occupation.add" ? "log.occupation.add" : "log.occupation.remove", { forms: short(forms, 120) }));
      continue;
    }
    // the bound of a lineage the person set in the Strom app (quality/lineages.json): the person by name, never the summary
    if (o.op === "lineage.set" || o.op === "lineage.undo") {
      const m = /^(\S+) (begins a lineage|carries no lineage|lineage as computed)/u.exec(o.summary);
      const person = who(o.targets[0] ?? m?.[1]);
      say(
        o.op === "lineage.undo"
          ? phrase(lang, "log.lineage.undo", { who: person })
          : m?.[2] === "begins a lineage"
            ? phrase(lang, "log.lineage.founder", { who: person })
            : m?.[2] === "carries no lineage"
              ? phrase(lang, "log.lineage.nocarry", { who: person })
              : phrase(lang, "log.lineage.none", { who: person }),
      );
      continue;
    }
    // the name of a lineage the person gave in the Strom app (quality/lineage-names.json)
    if (o.op === "lineage.name" || o.op === "lineage.name.undo") {
      const said = /^\S+ names a lineage ("(?:[^"\\]|\\.)*") \(/su.exec(o.summary)?.[1];
      const name = said && String(JSON.parse(said));
      const person = who(o.targets[0]);
      say(phrase(lang, o.op === "lineage.name.undo" ? "log.lineage.name.undo" : name ? "log.lineage.name" : "log.lineage.name.none", { who: person, name: name ?? "" }));
      continue;
    }
    // the person's choice for a branch off the lines, or an answer to a line proposed for it (quality/offline.json)
    if (o.op === "offline.set" || o.op === "offline.answer") {
      say(phrase(lang, o.op === "offline.set" ? "log.offline.set" : "log.offline.answer", { who: who(o.targets[0]) }));
      continue;
    }
    // a suggestion of a new line closed by the person, or opened again (quality/suggest.json, quality/offline.json; spec 183)
    if (o.op === "suggest.close" || o.op === "suggest.reopen") {
      say(phrase(lang, o.op === "suggest.close" ? "log.suggest.close" : "log.suggest.reopen", { who: who(o.targets[0]) }));
      continue;
    }
    // the names of participants set apart from their notes by strom's fix, or put back (quality/participant-names.json)
    if (o.op === "participant.fix" || o.op === "participant.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "participant.fix" ? "log.participant.fix" : "log.participant.unfix", { n }));
      continue;
    }
    // periods and ages of the Strom app taken in the research's own form by strom's fix, or put back (quality/app-shapes.json)
    if (o.op === "appshape.fix" || o.op === "appshape.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "appshape.fix" ? "log.appshape.fix" : "log.appshape.unfix", { n }));
      continue;
    }
    // the places of facts set to the municipality by strom's fix (the street and the number to the house), or put back
    // (quality/street-places.json)
    if (o.op === "streetplace.fix" || o.op === "streetplace.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "streetplace.fix" ? "log.streetplace.fix" : "log.streetplace.unfix", { n }));
      continue;
    }
    // the e-mails of residences that were contacts moved to the persons' contacts by strom's fix, or put back
    // (quality/contact-residences.json)
    if (o.op === "contact.fix" || o.op === "contact.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "contact.fix" ? "log.contact.fix" : "log.contact.unfix", { n }));
      continue;
    }
    // the occupations of children that were a form's column withdrawn by strom's fix, or put back
    // (quality/child-occupations.json)
    if (o.op === "childocc.fix" || o.op === "childocc.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "childocc.fix" ? "log.childocc.fix" : "log.childocc.unfix", { n }));
      continue;
    }
    // the house numbers of facts set right by strom's fix (a marker taken off, a note's number the house), or put back
    // (quality/house-numbers.json)
    if (o.op === "housenumber.fix" || o.op === "housenumber.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "housenumber.fix" ? "log.housenumber.fix" : "log.housenumber.unfix", { n }));
      continue;
    }
    // two facts of one number told apart by strom's fix (quality/fact-numbers.json)
    if (o.op === "factnumber.fix") {
      say(phrase(lang, "log.factnumber.fix", { n: String((o.summary.match(/ → E/gu) ?? []).length) }));
      continue;
    }
    // people of houses who are in the tree linked by strom's fix, or off it again (quality/house-people.json)
    if (o.op === "housepeople.fix" || o.op === "housepeople.unfix") {
      const linked = /linked to the tree: (\d+) in /u.exec(o.summary)?.[1];
      const off = /off the tree again: (\d+) in /u.exec(o.summary)?.[1];
      if (linked) say(phrase(lang, "log.housepeople.fix", { n: linked }));
      if (off) say(phrase(lang, "log.housepeople.unfix", { n: off }));
      continue;
    }
    // disagreements with the user's own edits an agent decided, opened again for the user by strom's fix, or closed again
    // (quality/edit-decisions.json)
    if (o.op === "editdecision.fix" || o.op === "editdecision.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "editdecision.fix" ? "log.editdecision.fix" : "log.editdecision.unfix", { n }));
      continue;
    }
    // questions of what the user changed in the Strom app closed for the user by strom's fix, or open again
    // (quality/app-edits.json)
    if (o.op === "appedits.fix" || o.op === "appedits.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "appedits.fix" ? "log.appedits.fix" : "log.appedits.unfix", { n }));
      continue;
    }
    // tasks images woke though they waited for somebody's answer, set waiting again by strom's fix, or put back in the
    // queue (quality/woken-waits.json)
    if (o.op === "wokenwait.fix" || o.op === "wokenwait.unfix") {
      const n = /: (\d+) in /u.exec(o.summary)?.[1] ?? String(o.targets.length);
      say(phrase(lang, o.op === "wokenwait.fix" ? "log.wokenwait.fix" : "log.wokenwait.unfix", { n }));
      continue;
    }
    // the user confirming the research's transcript in the Strom app, or taking it back: what it does to how sure the
    // source's facts may be (spec 022 O6) — proven only on the original record with primary information
    if (o.op === "source.confirm" || o.op === "source.unconfirm") {
      const key = o.op === "source.unconfirm" ? "log.source.unconfirm" : / may be proven$/u.test(o.summary) ? "log.source.confirm.proves" : "log.source.confirm";
      say(phrase(lang, key, { name: name(first) }));
      continue;
    }
    // sources counted as read by the user for a write of the user alone, set right by strom's fix, or given the reading
    // back (quality/readers.json); the sources kept as the user's own change nothing a person sees
    if (o.op === "readers.fix" || o.op === "readers.unfix") {
      const n = Number(/: (\d+) in /u.exec(o.summary)?.[1] ?? o.targets.length);
      if (n) say(phrase(lang, o.op === "readers.fix" ? "log.readers.fix" : "log.readers.unfix", { n }));
      continue;
    }
    // facts proven without the original record: made probable by strom's fix (those a person made proven left to look
    // at), proven again, kept or made probable by the person (quality/proven.json)
    if (o.op === "proven.fix" || o.op === "proven.unfix" || o.op === "proven.keep" || o.op === "proven.lower") {
      const n = Number(/: (\d+)(?: in |$)/u.exec(o.summary)?.[1] ?? o.targets.length);
      const key = o.op === "proven.fix" ? "log.proven.fix" : o.op === "proven.unfix" ? "log.proven.unfix" : o.op === "proven.keep" ? "log.proven.keep" : "log.proven.lower";
      if (n) say(phrase(lang, key, { n }));
      const review = o.op === "proven.fix" ? Number(/, (\d+) a person made proven/u.exec(o.summary)?.[1] ?? 0) : 0;
      if (review) say(phrase(lang, "log.proven.fix.review", { n: review }));
      continue;
    }
    // the research returned to its state after an earlier change (strom history back): one line, the day of then
    if (o.op === "tree.return") {
      // the sources it brought back as they were — never one it took out (the app would open a retracted record)
      const taken = (id: string) => !!get<Source>(id)?.retracted;
      cites = sourcesOf(tree, { ...o, targets: o.targets.filter((id) => !taken(id) || get<Source>(id)?.mergedInto) }).filter((id) => !taken(id));
      const at = /^Return to the state of (\S+) \(/u.exec(o.summary)?.[1];
      say(at ? phrase(lang, "log.tree.return", { when: humanWhen(at, lang) }) : changed(o));
      continue;
    }
    // the person's answers whether the numbers after a municipality's name are houses (quality/street-places.json)
    if (o.op === "streetplace.towns") {
      const n = /: (\d+) answer/u.exec(o.summary)?.[1];
      if (n) say(phrase(lang, "log.streetplace.towns", { n }));
      continue;
    }
    // a finding the person marked no error (quality/dismissed.json): its people by name, never the English summary
    if (o.op === "quality.dismiss" || o.op === "quality.undo") {
      const m = /^[^:]*: (\S+)((?: P\d+)*)(?: \((.*)\))?$/su.exec(o.summary);
      if (!m || (!m[2]!.trim() && !m[3])) {
        say(changed(o));
        continue;
      }
      const persons = m[2]!.trim().split(" ").filter(Boolean).map((id) => name(id)).join(", ");
      // a finding of no people (a house's, spec 168 V5): what it is of alone
      const what = !persons
        ? short(m[3]!, 60)
        : m[1] === "possibleDuplicate"
          ? phrase(lang, "log.quality.two", { persons })
          : (m[1] === "eventAfterDeath" || m[1] === "weddingAfterDeath") && m[3]
            ? phrase(lang, "log.quality.afterdeath", { persons, subject: short(m[3], 60) })
            : `${persons}${m[3] ? ` (${short(m[3], 60)})` : ""}`;
      say(o.op === "quality.undo" ? phrase(lang, "log.quality.undo", { what }) : m[1] === "possibleDuplicate" ? what : phrase(lang, "log.quality.dismiss", { what }));
      continue;
    }
    // what the Strom app sent: said so, never "material from the family" with the file's name (found on Mac)
    if (o.op === "input.add" || o.op === "input.sync" || o.op === "input.sync.undo") {
      const i = get<Input & { sync?: unknown }>(first);
      if (i?.name?.startsWith("strom-app-")) {
        say(phrase(lang, o.op === "input.sync.undo" ? "log.input.app.undo" : "log.input.app"));
        continue;
      }
      if (i?.sync && o.op === "input.add") {
        say(phrase(lang, "log.input.sync", { name: name(first) }));
        continue;
      }
    }
    // a file that came for a task: only that it came, never words as the person's
    if (o.op === "task.file") {
      say(phrase(lang, / — waits for its answer$/u.test(o.summary) ? "log.task.file.follows" : "log.task.file", { name: name(first), inputs: o.targets.slice(1).join(", ") }));
      continue;
    }
    // a source the person deleted (spec 117 R9), and put back: its title and ID, the citations and stories it took
    const deleted = o.op === "source.retract" ? /^(S\d+(?:, S\d+)*) deleted by the user[^:]*: (\d+) citation\(s\), (\d+) story\(ies\)/u.exec(o.summary) : undefined;
    if (deleted) {
      const ids = deleted[1]!.split(", ");
      say(phrase(lang, "log.source.deleted", { name: ids.map((id) => name(id)).join(", "), id: ids.join(", "), cites: Number(deleted[2]), stories: Number(deleted[3]) }));
      continue;
    }
    const restored = o.op === "source.restore" ? /^(S\d+(?:, S\d+)*) restored by the user: (\d+) citation\(s\) back/u.exec(o.summary) : undefined;
    if (restored) {
      const ids = restored[1]!.split(", ");
      say(phrase(lang, "log.source.restored", { name: ids.map((id) => name(id)).join(", "), id: ids.join(", "), cites: Number(restored[2]) }));
      continue;
    }
    if (o.op === "conflict.keep") {
      say(phrase(lang, "log.conflict.keep", { name: name(first) }));
      continue;
    }
    // a conflict decided: the decision and why, first — the fact it took back or wrote is its effect (found in an
    // archive: "Odvoláno: …" alone in the history, the decision and its reason nowhere)
    if (o.op === "conflict.resolve") {
      // this decision's own reasoning, from its operation (a conflict decided again keeps only the last in its record);
      // an operation written before it said its reasoning: the record's
      const reasoning = (/; why: (.*)$/su.exec(o.summary)?.[1] ?? get<Conflict>(first)?.reasoning)?.trim();
      const effect = effects.get(first ?? "")?.op;
      const key = effect === "person.retract" ? "log.conflict.decided.removed" : effect === "person.restore" ? "log.conflict.decided.restored" : "log.conflict.decided";
      say(reasoning ? phrase(lang, key, { name: name(first), reasoning: short(reasoning, 120) }) : phrase(lang, "log.conflict.resolve", { name: name(first) }), true);
      continue;
    }
    const key = SAID[o.op];
    say(key ? phrase(lang, key, { who: who(first), name: name(first) }) : changed(o));
  }
  const lines = out.map(({ text: line, kind, sources }) => {
    if (!line.startsWith("\u0000media:")) return { text: line, kind, ...(sources ? { sources } : {}) };
    const key = line.slice("\u0000media:".length);
    const part = key.startsWith("part:");
    const book = key.slice(key.indexOf(":") + 1);
    // each image once: parts of one image fetched again and again are one line of that image
    const ns = [...new Set(images.get(key) ?? [])];
    const title = get<RecordSet>(book)?.title;
    const n = Math.max(ns.length, 1);
    const text = part
      ? !title || !ns.length
        ? phrase(lang, "log.media.part.loose", { n })
        : phrase(lang, ns.length === 1 ? "log.media.part.one" : "log.media.part", { name: title, image: ns[0]!, images: ranges(ns) })
      : !title
        ? phrase(lang, "log.media.loose", { n })
        : ns.length === 1
          ? phrase(lang, "log.media.one", { name: title, image: ns[0]! })
          : phrase(lang, "log.media", { name: title, n, images: ns.length ? ranges(ns) : "" });
    return { text, kind };
  });
  if (lines.length) return lines;
  const said = subjectLine(tree, subject, lang);
  return said ? [said] : [];
}

/**
 * A commit with no operation to say, by the subject strom wrote for it (English, records by their IDs): the work of
 * the readers in the research language; its upkeep — the agents' instructions written again, an export, what stays out
 * of the history, a seal — and any subject strom does not know: nothing (never the English subject to a person).
 */
function subjectLine(tree: Tree, subject: string, lang: string): { text: string; kind: ChangeKind } | undefined {
  // the readers' notes of a book's images (B0013-75-93), or of images named one by one (M0750, M0750-M0751-…)
  const reading = /^Reading (B\d+)-(\d+)-(\d+): (\d+) images?/.exec(subject);
  if (reading) return { text: phrase(lang, "log.reading", { name: tree.get<RecordSet>(reading[1]!)?.title ?? reading[1]!, n: reading[4]!, images: reading[2] === reading[3] ? reading[2]! : `${reading[2]}–${reading[3]}` }), kind: "source" };
  const one = /^Reading (M\d+(?:-M\d+)*)\S*: (\d+) images?/.exec(subject);
  if (one) {
    const media = one[1]!.split("-").map((id) => tree.get<Media>(id)).filter((m): m is Media => !!m);
    const books = [...new Set(media.map((m) => m.recordset))];
    const title = books.length === 1 && books[0] ? tree.get<RecordSet>(books[0])?.title : undefined;
    const ns = media.map((m) => m.image).filter((n): n is number => n !== undefined);
    return {
      text: title && ns.length && ns.length === media.length ? phrase(lang, "log.reading", { name: title, n: one[2]!, images: ranges(ns) }) : phrase(lang, "log.reading.loose", { n: one[2]! }),
      kind: "source",
    };
  }
  const clips = /^Clips: (\d+) of (\d+) entries/.exec(subject);
  if (clips) return { text: phrase(lang, "log.clips", { n: clips[1]!, total: clips[2]! }), kind: "source" };
  const transcripts = /^Transcripts: (\d+) of (\d+) entries/.exec(subject);
  if (transcripts) return { text: phrase(lang, "log.transcripts", { n: transcripts[1]!, total: transcripts[2]! }), kind: "source" };
  const created = /^Create tree "(.*)"$/.exec(subject);
  if (created) return { text: phrase(lang, "log.tree.create", { name: created[1]! }), kind: "other" };
  if (/^Repair: restore the sealed state/.test(subject)) return { text: phrase(lang, "log.repair"), kind: "other" };
  if (subject === "Results after a conversation with the agent") return { text: phrase(lang, "log.chat.saved"), kind: "other" };
  return undefined;
}
