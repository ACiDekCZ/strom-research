// A review of a person (strom review): the research goes straight to one
// person, and strom works out what is worth doing about them — what the tree
// already says of them outside their data, entries whose images are there but
// were not read whole, facts that rest on a single reading, a second reading
// by the model the user now reads with, conflicts left open. Birth, parents
// and the story come from the frontier and the stories, as in any research.
// Each kind is at most one task per person at a time, and what a task of that
// kind took up is never proposed again.

import { sharedNumber } from "./sharednumber.ts";
import { noteWhole } from "./model.ts";
import type { Conflict, Event, Family, Hypothesis, Lesson, Person, RecordSet, Research, Search, Session, Source, Task } from "./model.ts";
import { dateYears } from "./gdate.ts";
import { hypothesisPeople } from "./directions.ts";
import { birthEstimate, RECORD_KINDS, recordsetsCovering, researchPeople } from "./frontier.ts";
import { birthEvent, displayName, familiesAsPartner, lifespan } from "./people.ts";
import { phrase, type PhraseKey } from "./phrases.ts";
import { foldText } from "./text.ts";
import { weighedSources } from "./conflicts.ts";
import { loadState } from "./document.ts";
import { readersSettled, userReading } from "./readers.ts";
import { sourceWrites, type Tree } from "./tree.ts";
import { parseYears } from "./years.ts";
import { originalCites } from "./verifyfacts.ts";

export type ReviewProposal = Omit<Task, "id" | "type" | "created" | "updated" | "notes" | "state">;

export const REVIEW_KINDS = ["mentions", "entries", "verify", "reread", "conflicts", "marriage", "death"] as const;
export type ReviewKind = (typeof REVIEW_KINDS)[number];

/** At most so many records, entries or facts in one task: a session's worth. */
export const REVIEW_BATCH = 8;

const OPEN = new Set(["open", "doing", "parked", "waiting"]);
const CLOSED = new Set(["done", "dropped"]);
const BIRTHS_AND_MARRIAGES = new Set(["BIRT", "CHR", "BAPM", "MARR"]);

export const reviewOrigin = (kind: ReviewKind) => `review:${kind}`;

/** The words of a text, folded: any script, any accent. */
function words(text: string): string[] {
  return foldText(text).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

/** Does the text name the person: a given name next to the surname, in either order? */
function names(p: Person): string[][] {
  const out: string[][] = [];
  for (const n of p.names) {
    const given = words(n.given)[0];
    const surname = words(n.surname);
    if (!given || !surname.length) continue;
    out.push([given, ...surname], [...surname, given]);
  }
  return out;
}

function mentions(text: string | undefined, phrases: string[][]): boolean {
  if (!text) return false;
  const w = words(text);
  return phrases.some((ph) => w.some((_, i) => ph.every((x, j) => w[i + j] === x)));
}

/** The facts that are a person's: their own and those of their marriages. */
function factsOf(tree: Tree, p: Person): { event: Event; family?: Family }[] {
  return [...p.events.map((event) => ({ event })), ...familiesAsPartner(tree, p.id).flatMap((family) => family.events.map((event) => ({ event, family })))].filter((x) => !x.event.retracted);
}

/** Every source the person's data already rests on: their facts, names, families, and the facts they took part in. */
function citedFor(tree: Tree, p: Person): Set<string> {
  const out = new Set<string>();
  for (const { event, family } of factsOf(tree, p)) {
    for (const c of event.citations) out.add(c.source);
    for (const c of family?.citations ?? []) out.add(c.source);
  }
  for (const n of p.names) for (const c of n.citations ?? []) out.add(c.source);
  // the record naming a family — a child's baptism names its parents — also without a fact of the family
  for (const f of tree.list<Family>("family"))
    if (!f.retracted && (f.partners.includes(p.id) || f.children.some((c) => c.person === p.id))) for (const c of f.citations ?? []) out.add(c.source);
  for (const other of tree.list<Person>("person"))
    for (const e of other.events) if (e.participants?.some((x) => x.person === p.id)) for (const c of e.citations) out.add(c.source);
  for (const f of tree.list<Family>("family"))
    for (const e of f.events) if (e.participants?.some((x) => x.person === p.id)) for (const c of e.citations) out.add(c.source);
  // a record the user decided against (a conflict of their edit, their value taken: the record's fact withdrawn) was
  // weighed: never a "mention" to read again, nor a new conflict to open on it
  const families = new Set(familiesAsPartner(tree, p.id).map((f) => f.id));
  for (const c of tree.list<Conflict>("conflict"))
    if (c.state === "resolved" && c.decidedBy === "user" && c.subject.some((s) => s === p.id || families.has(s))) for (const s of weighedSources(tree, c)) out.add(s);
  return out;
}

/** How a person without a record of their own stands: no record at all, named in one (a child's baptism, a family), or only leads. */
export type UnprovenKind = "none" | "named" | "leads";

export interface Unproven {
  person: Person;
  kind: UnprovenKind;
  /** The records that name them all the same. */
  sources: string[];
  /** Born less than DEATH_AFTER_YEARS ago, no death recorded: alive, most likely — the family's to tell, not the registers'. */
  living: boolean;
}

/**
 * The people no record of their own proves: not one fact of theirs proven or
 * probable — the living among them marked. Each with how they stand — a record names them elsewhere, their
 * facts are only leads, or nothing but a note says where they come from.
 */
export function unprovenPeople(tree: Tree): Unproven[] {
  const out: Unproven[] = [];
  for (const p of tree.list<Person>("person")) {
    if (p.retracted) continue;
    const facts = p.events.filter((e) => !e.retracted && e.status !== "retracted" && e.status !== "disproven");
    if (facts.some((e) => e.status === "proven" || e.status === "probable")) continue;
    const sources = [...citedFor(tree, p)];
    const kind: UnprovenKind = facts.some((e) => e.citations.length) ? "leads" : sources.length ? "named" : "none";
    out.push({ person: p, kind, sources, living: livingBorn(tree, p) !== undefined });
  }
  return out;
}

/**
 * Most likely alive: born (or, by their marriage or eldest child, about) less than DEATH_AFTER_YEARS ago, and no
 * death recorded — the year, else undefined. Their records are the family's; the registers of those years are
 * mostly closed.
 */
export function livingBorn(tree: Tree, p: Person): number | undefined {
  if (p.events.some((e) => !e.retracted && e.status !== "disproven" && DEATHS.has(e.kind))) return undefined;
  const born = birthEstimate(tree, p, tree.lang).year;
  return born !== undefined && born > new Date().getFullYear() - DEATH_AFTER_YEARS ? born : undefined;
}

/**
 * The models that read each source: the sessions that recorded or corrected it — and "user" for a real reading of the
 * user's alone (core/readers.ts): the app's transcript that counts, the transcript confirmed in the app or typed by hand
 * at the person's terminal. A write of "user" in the history is none once the readers are set right (READERS_SETTLED):
 * an import, a conversion, a batch, a script or an agent strom does not know write as "user" too.
 */
export function readersOf(tree: Tree): Map<string, Set<string>> {
  const model = new Map(tree.list<Session>("session").map((s) => [s.id, s.model ?? "unknown"]));
  const settled = readersSettled(tree);
  const sources = tree.list<Source>("source");
  // a source the user wrote in the Strom app: theirs is a reading only when it counts (Source.app), whoever ran the
  // sync; an agent read it when it edited it
  const fromApp = new Map(sources.filter((s) => s.app).map((s) => [s.id, s.app!]));
  const out = new Map<string, Set<string>>();
  const add = (id: string, who: string) => (out.get(id) ?? out.set(id, new Set()).get(id)!).add(who);
  for (const [id, app] of fromApp) if (app.read) add(id, "user");
  // an entry of a reading of a document the app sent back: its readers read it (their model), not whoever ran the sync
  const readings = new Set<string>();
  for (const s of sources) {
    if (s.reading) {
      readings.add(s.id);
      if (!out.has(s.id)) out.set(s.id, new Set([loadState(tree.root, s.reading)?.model ?? "unknown"]));
    }
    // the user's own reading of the transcript as it is now: typed by hand, confirmed in the app, kept by the fix
    if (userReading(s)) add(s.id, "user");
  }
  // (the writes of the sources from their own file: the history whole read only for its new logs — K071)
  for (const op of sourceWrites(tree)) {
    // a write of "user" is no reading of theirs once the readers are set right (before: as an older strom counted it)
    if (op.by === "user" && settled) continue;
    const who = op.by === "user" ? "user" : (model.get(op.by) ?? "unknown");
    for (const id of op.targets) {
      if (!id.startsWith("S")) continue;
      if ((fromApp.has(id) || readings.has(id)) && (op.op === "source.add" || !model.has(op.by))) continue;
      add(id, who);
    }
  }
  return out;
}

/**
 * A second reading by `model` is worth it: every reading of the source was by
 * another model, none by the user. A reading by a model nobody recorded counts
 * only when asked (`unknown`): the sessions before strom kept the model — as
 * does a source nobody read (a lead: its transcript nobody's reading).
 */
export function readByOthers(readers: Set<string> | undefined, model: string, unknown = true): boolean {
  if (readers?.has("user")) return false;
  // nobody read it (what a write of "user" wrote is no reading): worth a reading as one by a model nobody recorded is
  if (!readers?.size) return unknown;
  if (!unknown && readers.has("unknown")) return false;
  return ![...readers].some((m) => m !== "unknown" && sameModel(m, model));
}

/** "claude-opus-5-5" is the model "opus" named: an alias and a full name are the same model when one holds the other. */
export function sameModel(a: string, b: string): boolean {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  return x === y || x.includes(y) || y.includes(x);
}

/** What the tree says of the person outside their data: sources not cited for them, notes, the diary, searches, lessons. */
function mentionsOf(tree: Tree, p: Person, cited: Set<string>): string[] {
  const phrases = names(p);
  if (!phrases.length) return [];
  // a long note of the user's own tree by its whole text
  const noted = (notes: { text: string; whole?: string }[] | undefined) => (notes ?? []).some((n) => mentions(noteWhole(n), phrases));
  const hits: string[] = [];
  for (const s of tree.list<Source>("source"))
    if (!s.retracted && !cited.has(s.id) && (mentions(s.transcript, phrases) || mentions(s.translation, phrases) || mentions(s.title, phrases) || noted(s.notes))) hits.push(s.id);
  for (const o of tree.list<Person>("person")) if (o.id !== p.id && !o.retracted && noted(o.notes)) hits.push(o.id);
  for (const f of tree.list<Family>("family")) if (!f.retracted && !f.partners.includes(p.id) && noted(f.notes)) hits.push(f.id);
  // work on the person themselves is recorded where it belongs; a find made while looking for someone else often is not
  const ownTasks = new Set(tree.list<Task>("task").filter((t) => t.subject.includes(p.id)).map((t) => t.id));
  const elsewhere = (task: string | undefined) => !task || !ownTasks.has(task);
  for (const s of tree.list<Search>("search"))
    if (!s.retracted && elsewhere(s.task) && (s.findings.some((x) => mentions(x, phrases)) || noted(s.notes))) hits.push(s.id);
  for (const s of tree.list<Session>("session")) if (elsewhere(s.task) && (noted(s.notes) || mentions(s.summary, phrases))) hits.push(s.id);
  for (const l of tree.list<Lesson>("lesson")) if (!l.retracted && (mentions(l.rule, phrases) || mentions(l.detail, phrases))) hits.push(l.id);
  return hits;
}

/** Entries of the person's facts whose images are there but were not read whole: no transcript, or a baptism or marriage without its godparents or witnesses. */
function entriesOf(tree: Tree, p: Person): string[] {
  const out = new Set<string>();
  for (const { event } of factsOf(tree, p))
    for (const c of event.citations) {
      const s = tree.get<Source>(c.source);
      if (!s || s.type !== "source" || s.retracted || !s.media?.length) continue;
      if (!s.transcript?.trim() || (BIRTHS_AND_MARRIAGES.has(event.kind) && !event.participants?.length)) out.add(s.id);
    }
  return [...out];
}

/**
 * A fact's second reading is written already: verified against its originals (strom verify done — a blind reading
 * that agreed, or kept as it is with the reason: no agreement), those it cites now all looked at then. Read again
 * only with a new original cited (as the sweep: core/verify.ts).
 */
function verifiedAlready(tree: Tree, event: Event): boolean {
  const cites = event.verified?.cites;
  return !!cites && originalCites(tree, event).every((s) => cites.includes(s));
}

/** Facts that rest on one reading of an image: probable, from a record strom has the image of — not verified already, nor confirmed by the person. */
function singleReadings(tree: Tree, p: Person): string[] {
  return factsOf(tree, p)
    .filter(({ event }) => event.status === "probable" && !event.confirmed && !verifiedAlready(tree, event) && event.citations.some((c) => tree.get<Source>(c.source)?.media?.length))
    .map(({ event }) => event.id);
}

/**
 * The facts a task of the review took up: its where — and the facts its text names, as strom wrote them (a task of
 * an older strom whose where an agent pointed at a book lost them there: never proposed again all the same).
 */
function factsTaken(t: Task): string[] {
  return [...t.where, ...(t.what.match(/E\p{N}{4,}/gu) ?? [])];
}

/**
 * A task of a second reading (review:reread) for `model`: the model it keeps — or, one an older strom made, the model
 * its text names (each language's text names it as it was asked).
 */
function rereadFor(t: Task, model: string): boolean {
  if (t.model) return sameModel(t.model, model);
  return `${t.what} ${t.why}`.toLowerCase().includes(model.toLowerCase());
}

/**
 * The second readings by `model` the research took up (K065): the facts its tasks hold, in any state — never proposed
 * again, nor counted for the hint —, and the sources of the facts of those done: read by `model` now, as the task asked
 * (each entry read blind with it: agreed → noted on the fact, differs → a conflict), for every fact that rests on them.
 */
export function rereadsTaken(tree: Tree, model: string): { facts: Set<string>; read: Set<string>; tasks: Task[] } {
  const tasks = tree.list<Task>("task").filter((t) => t.origin === reviewOrigin("reread") && rereadFor(t, model));
  const facts = new Set(tasks.flatMap(factsTaken));
  const read = new Set<string>();
  const done = new Set(tasks.filter((t) => t.state === "done").flatMap(factsTaken));
  for (const o of [...tree.list<Person>("person"), ...tree.list<Family>("family")])
    for (const e of o.events) {
      if (done.has(e.id)) for (const c of e.citations) read.add(c.source);
      // a fact verified in a session of `model` (strom verify done): its originals read again blind by `model` then —
      // a second reading by the same model would be the same reading
      else if (e.verified?.model && sameModel(e.verified.model, model)) for (const s of e.verified.cites) read.add(s);
    }
  return { facts, read, tasks };
}

/**
 * A fact that rests only on readings by another model than `model`: proven or probable, from records strom has the
 * images of, each read by other models alone — none by the user, none by `model` (a second reading of it done), none
 * by a model nobody recorded (not known to be another: the sessions before strom kept the model, a lead nobody read).
 * The same for the hint (readByOtherModels) and the review's proposals (K065).
 */
function restsOnOthers(tree: Tree, event: Event, model: string, readers: Map<string, Set<string>>, read: Set<string>): boolean {
  if (event.retracted || (event.status !== "proven" && event.status !== "probable")) return false;
  const cited = event.citations.filter((c) => tree.get<Source>(c.source)?.media?.length);
  return cited.length > 0 && cited.every((c) => !read.has(c.source) && readByOthers(readers.get(c.source), model, false));
}

/** Facts from records whose every reading was by another model than `model`. */
function rereads(tree: Tree, p: Person, model: string, readers: Map<string, Set<string>>, read: Set<string>): string[] {
  return factsOf(tree, p)
    .filter(({ event }) => restsOnOthers(tree, event, model, readers, read))
    .map(({ event }) => event.id);
}

function openConflicts(tree: Tree, p: Person): string[] {
  const families = new Set(familiesAsPartner(tree, p.id).map((f) => f.id));
  const about = (subject: string[]) => subject.includes(p.id) || subject.some((s) => families.has(s));
  return [
    ...tree.list<Conflict>("conflict").filter((c) => c.state === "open" && about(c.subject)),
    ...tree.list<Hypothesis>("hypothesis").filter((h) => h.state === "open" && hypothesisPeople(tree, h).includes(p.id)),
  ].map((x) => x.id);
}

/** The tasks strom proposes for the people of a person research (strom review). */
export function reviewProposals(tree: Tree, research: Research): ReviewProposal[] {
  if (research.direction !== "person") return [];
  const lang = tree.lang;
  const tasks = tree.list<Task>("task").filter((t) => t.origin.startsWith("review:") || t.origin.startsWith("descend:"));
  const reread = research.review?.reread;
  const readers = reread ? readersOf(tree) : undefined;
  const again = reread ? rereadsTaken(tree, reread) : undefined;
  // facts whose check of a single reading is done (or dropped): read again with the model all the same
  const verified = new Set(tasks.filter((t) => t.origin === reviewOrigin("verify") && CLOSED.has(t.state)).flatMap(factsTaken));
  const out: ReviewProposal[] = [];
  for (const [id] of researchPeople(tree, research)) {
    const p = tree.get<Person>(id);
    if (!p || p.type !== "person" || p.retracted) continue;
    const name = `${displayName(p)}${lifespan(p) ? ` (${lifespan(p)})` : ""}`;
    const propose = (kind: ReviewKind, level: Task["level"], found: string[], values: Record<string, string | number> = {}) => {
      // a second reading: the tasks of the same model's — another model's took nothing of it
      const kindOf = kind === "reread" && again ? again.tasks : tasks.filter((t) => t.origin === reviewOrigin(kind));
      // one at a time; what a task of this kind took up — for anyone: a marriage is the couple's — is not proposed again
      if (kindOf.some((t) => t.subject.includes(id) && OPEN.has(t.state))) return;
      const taken = new Set([...kindOf.flatMap(factsTaken), ...out.filter((o) => o.origin === reviewOrigin(kind)).flatMap((o) => o.where)]);
      const fresh = found.filter((x) => !taken.has(x));
      if (!fresh.length) return;
      const batch = fresh.slice(0, REVIEW_BATCH);
      const more = fresh.length - batch.length;
      const v = { name, id, list: batch.join(", "), count: batch.length, more: more ? phrase(lang, "review.more", { count: more }) : "", research: research.name, ...values };
      out.push({
        level,
        priority: 3,
        what: phrase(lang, `review.${kind}.what` as PhraseKey, v),
        where: batch,
        why: phrase(lang, `review.${kind}.why` as PhraseKey, v),
        doneWhen: phrase(lang, `review.${kind}.done` as PhraseKey, v),
        subject: [id],
        research: research.id,
        origin: reviewOrigin(kind),
        ...(kind === "reread" && reread ? { model: reread } : {}),
      });
    };
    propose("mentions", "enrich", mentionsOf(tree, p, citedFor(tree, p)));
    propose("entries", "enrich", entriesOf(tree, p));
    // the people without a record want one of their own first: checking what their family's facts rest on can wait
    if (!research.review?.unproven) {
      const single = singleReadings(tree, p);
      propose("verify", "verify", single);
      // a fact on one reading is checked first (verify); once that is done, read again with the model as any other
      if (reread && readers && again) propose("reread", "verify", rereads(tree, p, reread, readers, again.read).filter((e) => !single.includes(e) || verified.has(e)), { model: reread });
    }
    propose("conflicts", "verify", openConflicts(tree, p));
    out.push(...gaps(tree, research, p, name, tasks));
  }
  return out;
}

/** Someone born this many years ago or earlier has died: a death is looked for. */
export const DEATH_AFTER_YEARS = 100;

const MARRIAGES = new Set(["MARR", "MARB"]);
const DEATHS = new Set(["DEAT", "BURI"]);

const childBirth = (tree: Tree, id: string) => {
  const c = tree.get<Person>(id);
  return c?.type === "person" ? birthEvent(c) : undefined;
};

const firstYear = (e: Event | undefined) => (e?.date ? dateYears(e.date)[0] : undefined);

/**
 * The marriage of a couple with children and none recorded, and the death of
 * someone born long enough ago: where the books are known, search them (link);
 * where not, find them first (locate). A book searched for it is not proposed
 * again, nor a locate done; after both, the user decides.
 */
function gaps(tree: Tree, research: Research, p: Person, name: string, tasks: Task[]): ReviewProposal[] {
  const lang = tree.lang;
  const out: ReviewProposal[] = [];
  const gap = (kind: "marriage" | "death", about: string, place: string | undefined, books: RecordSet[], values: Record<string, string | number>) => {
    // …also what a line of descendants raised for it by itself (core/descend.ts)
    const mine = tasks.filter((t) => (t.origin === reviewOrigin(kind) || t.origin === `descend:${kind}`) && t.subject.includes(about));
    if (mine.some((t) => OPEN.has(t.state))) return;
    const tried = new Set(mine.filter((t) => t.level === "link").flatMap((t) => t.where));
    const fresh = books.filter((b) => !tried.has(b.id));
    const v = { name, research: research.name, place: place ?? "", at: place ? phrase(lang, "link.place", { place }) : "", ...values };
    const base = { priority: 3, subject: [p.id, ...(about !== p.id ? [about] : [])], research: research.id, origin: reviewOrigin(kind) };
    if (fresh.length)
      out.push({ ...base, level: "link", what: phrase(lang, `review.${kind}.what`, v), where: fresh.map((b) => b.id), why: phrase(lang, `review.${kind}.why`, v), doneWhen: phrase(lang, `review.${kind}.done`, v) });
    else if (place && !mine.some((t) => t.level === "locate"))
      out.push({ ...base, level: "locate", what: phrase(lang, `review.${kind}.locate.what`, v), where: [phrase(lang, "locate.where", { place })], why: phrase(lang, "review.locate.why", v), doneWhen: phrase(lang, "locate.done") });
  };
  // a marriage: a couple with children, no marriage recorded — before the eldest child, where it was born
  for (const f of familiesAsPartner(tree, p.id)) {
    if (f.retracted || f.partners.length < 2 || f.events.some((e) => MARRIAGES.has(e.kind) && !e.retracted)) continue;
    // the couple's marriage once: whoever of them is reviewed first
    if (out.some((o) => o.subject.includes(f.id)) || tasks.some((t) => t.origin === reviewOrigin("marriage") && t.subject.includes(f.id) && !t.subject.includes(p.id))) continue;
    const kids = f.children
      .map((c) => childBirth(tree, c.person))
      .map((e) => ({ year: firstYear(e), place: e?.place }))
      .filter((k): k is { year: number; place: string | undefined } => k.year !== undefined)
      .sort((a, b) => a.year - b.year);
    const eldest = kids[0];
    if (!eldest) continue;
    const partner = tree.get<Person>(f.partners.find((x) => x !== p.id)!);
    const books = recordsetsCovering(tree, eldest.place, eldest.year - 3, RECORD_KINDS.MARR!);
    gap("marriage", f.id, eldest.place, books, { partner: partner ? displayName(partner) : "?", year: eldest.year, years: `${eldest.year - 8}–${eldest.year}` });
  }
  // a death: none recorded, born long ago — after the last record of them, where they lived then
  if (!p.events.some((e) => DEATHS.has(e.kind) && !e.retracted)) {
    const born = firstYear(birthEvent(p));
    const dated = [
      ...factsOf(tree, p).map(({ event }) => event),
      ...familiesAsPartner(tree, p.id).flatMap((f) => f.children.map((c) => childBirth(tree, c.person))),
    ]
      .filter((e): e is Event => !!e && !e.retracted && firstYear(e) !== undefined)
      .sort((a, b) => firstYear(b)! - firstYear(a)!);
    const last = dated[0];
    const lastYear = firstYear(last);
    const old = born ?? (lastYear !== undefined ? lastYear - 20 : undefined);
    if (last && lastYear !== undefined && old !== undefined && old <= new Date().getFullYear() - DEATH_AFTER_YEARS) {
      const place = dated.find((e) => e.place)?.place;
      // the books of the place from the last record on
      const books = recordsetsCovering(tree, place, undefined, RECORD_KINDS.DEAT!).filter((b) => {
        const to = parseYears(b.years)?.to;
        return to === undefined || to >= lastYear;
      });
      gap("death", p.id, place, books, { year: lastYear });
    }
  }
  return out;
}

/** At most so many facts and people named by the hint (the count says all of them). */
export const REREAD_SAID = 20;

/** The facts the hint names, a person's or a couple's (the first partner), with whom `strom review` reaches each. */
export interface RereadFact {
  fact: string;
  person: string;
}

/**
 * The facts of the tree that rest only on readings by another model than `model` — for a hint, never a task by itself:
 * how many, by which models, the first ones with their people (K065). Exactly what `strom review <person> --reread`
 * proposes for them: every person's own facts and their marriages', what a second reading took up not counted.
 */
export function readByOtherModels(tree: Tree, model: string): { facts: number; models: string[]; ids: RereadFact[] } {
  const readers = readersOf(tree);
  const taken = rereadsTaken(tree, model);
  const models = new Set<string>();
  const ids: RereadFact[] = [];
  let facts = 0;
  const count = (e: Event, person: string) => {
    if (taken.facts.has(e.id) || !restsOnOthers(tree, e, model, readers, taken.read)) return;
    facts++;
    if (ids.length < REREAD_SAID) ids.push({ fact: e.id, person });
    for (const c of e.citations) if (tree.get<Source>(c.source)?.media?.length) for (const m of readers.get(c.source) ?? []) models.add(m);
  };
  const alive = (id: string) => {
    const p = tree.get<Person>(id);
    return p?.type === "person" && !p.retracted;
  };
  for (const p of tree.list<Person>("person")) if (!p.retracted) for (const e of p.events) count(e, p.id);
  // a marriage: its couple's — reviewed with either partner
  for (const f of tree.list<Family>("family")) {
    if (f.retracted) continue;
    const partner = f.partners.find(alive);
    if (partner) for (const e of f.events) count(e, partner);
  }
  return { facts, models: [...models], ids };
}

/** The line of a text that names the person, as the text has it — a long one cut round the name (≤ 200 characters). */
function lineNaming(text: string | undefined, phrases: string[][], surnames: string[] = []): string | undefined {
  const line = text?.split("\n").find((l) => mentions(l, phrases))?.trim();
  if (!line || line.length <= 200) return line;
  const lower = line.toLocaleLowerCase();
  const at = Math.max(0, ...surnames.map((x) => lower.indexOf(x.toLocaleLowerCase())).filter((i) => i >= 0).slice(0, 1));
  const from = Math.max(0, Math.min(at - 80, line.length - 198));
  return `${from ? "…" : ""}${line.slice(from, from + 198).trim()}…`;
}

/** What a review task is about, one line each, so the session needs no extra command: the line naming the person, a fact with its records and images. */
export function reviewItems(tree: Tree, task: Task): string[] {
  const p = task.subject.map((id) => tree.get<Person>(id)).find((x): x is Person => x?.type === "person");
  const phrases = p ? names(p) : [];
  const surnames = p ? p.names.map((n) => n.surname).filter(Boolean) : [];
  const said = (text: string | undefined) => lineNaming(text, phrases, surnames);
  const notesLine = (notes: { text: string; whole?: string }[] | undefined) => (notes ?? []).map((n) => said(noteWhole(n))).find(Boolean);
  return task.where.map((id) => {
    const r = tree.get(id) as (Source | Person | Family | Search | Session | Lesson | Conflict | Hypothesis | undefined);
    if (/^E\d+$/.test(id)) {
      const owners = tree.factOwners(id);
      if (owners.length > 1) return `  ${sharedNumber(tree, id, owners).message.replace(/ — nothing done$/u, "")}`;
      const hit = owners[0] ? tree.get<Person | Family>(owners[0])?.events.find((e) => e.id === id) : undefined;
      if (!hit) return `  ${id} (no longer there)`;
      const records = hit.citations.map((c) => {
        const s = tree.get<Source>(c.source);
        return `${c.source}${s?.media?.length ? ` (${s.media.join(" ")})` : ""}`;
      });
      return `  ${id} ${hit.kind}${hit.date ? ` ${hit.date}` : ""}${hit.place ? `, ${hit.place}` : ""}${hit.value ? ` "${hit.value}"` : ""} [${hit.status}] — ${records.join(", ") || "no record"}`;
    }
    if (!r) return `  ${id} (no longer there)`;
    switch (r.type) {
      case "source": {
        const line = said(r.transcript) ?? said(r.translation) ?? notesLine(r.notes);
        return `  ${r.id} ${r.title}${r.locator ? ` · ${r.locator}` : ""}${r.media?.length ? ` · images ${r.media.join(" ")}` : " · no image"}${r.transcript ? "" : " · no transcript"}${line ? `\n      “${line}”` : ""}`;
      }
      case "person":
        return `  ${r.id} ${displayName(r)}, a note: “${notesLine(r.notes) ?? ""}”`;
      case "family":
        return `  ${r.id} family ${r.partners.join(" & ")}, a note: “${notesLine(r.notes) ?? ""}”`;
      case "search":
        return `  ${r.id} search "${r.question}": “${r.findings.map((f) => said(f)).find(Boolean) ?? notesLine(r.notes) ?? ""}”`;
      case "session":
        return `  ${r.id} session diary${r.task ? ` (${r.task})` : ""}: “${notesLine(r.notes) ?? said(r.summary) ?? ""}”`;
      case "lesson":
        return `  ${r.id} lesson: “${said(r.rule) ?? said(r.detail) ?? r.rule}”`;
      case "conflict":
        return `  ${r.id} conflict: ${r.title}`;
      case "hypothesis":
        return `  ${r.id} hypothesis: ${r.question}`;
      default:
        return `  ${id}`;
    }
  });
}
