// What goes along with a task handed over (spec 201 U2b, K1.1): the records of the research its work needs — never the
// whole of it —, each by the rules of core/handfields.ts, with no link to a record left behind. Read only: the preview
// and the package (core/taskpack.ts) are made of the same cut.
//
// The people, by how near they are to whom the task is about:
//   0  whom it is about: whole
//   1  their parents, partners, children, brothers and sisters, and the families between them: whole
//   2  the grandparents, the partners' parents, the partners of the children and of the brothers and sisters, who took
//      part in the events of 0, whom its open questions name: a name, a sex, birth and death — no source, no note
//   3  anyone else one of these families names: a stand-in (its number is in `stubs`)
// A living person, for another person, is a stand-in without a name wherever they are (their number is in `hidden`).
//
// Who is living is judged on the whole research, never on the cut (livingOfTree).

import fs from "node:fs";
import path from "node:path";
import type {
  AnyRecord, Conflict, Event, Family, House, Hypothesis, Input, Lesson, Media, Person, Place, RecordSet, RecordType, Research, Search, Source, Task,
} from "./model.ts";
import { typeOfId, type Tree } from "./tree.ts";
import { UsageError } from "./errors.ts";
import { idOrder } from "./idorder.ts";
import { FIELDS, OFF, citedBy, ending, livingIn, outgoing, ruleIn, type Audience, type Living, type Rule, type Table } from "./handfields.ts";
import { hypothesisPeople } from "./directions.ts";
import { beforeHanded } from "./handover.ts";
import { dropTexts } from "./tasktexts.ts";
import { birthEvent, deathEvent, displayName, familiesAsChild, familiesAsPartner, primaryName, sameSurname } from "./people.ts";
import { booksOfTask, liveBook } from "./books.ts";
import { houseIndex, housesOfTask, houseWork, regionOfTask, townOfTask } from "./houses.ts";
import { recordIndex } from "./placeid.ts";
import { inputPath, parseImageList } from "./media.ts";
import { isScan } from "./pack.ts";
import { listsForTask } from "./regionsources.ts";
import { taskKind } from "./taskkind.ts";
import { archiveLevel } from "./terms.ts";
import { clipText } from "./text.ts";
import { validateRecord } from "./validate.ts";
import { exportGedcom } from "../gedcom/export.ts";
import { livingOf, rawRecords } from "../gedcom/privacy.ts";
import { labels } from "../gedcom/labels.ts";

/** At most so many people go along for the book, the source or the house a task is about. */
export const PEOPLE_OF_RECORD_MAX = 200;

/** An image or a file: what it is of the research, where it is on the disk, how big. */
export interface CutFile {
  id: string;
  /** On this computer; never in the package. */
  file: string;
  /** The content's SHA-256, as the record says it. */
  sha: string;
  /** With the dot, in small letters. */
  ext: string;
  bytes: number;
  mime: string;
  /** The sources (and the materials) it goes with. */
  of: string[];
}

/** An image or a file that stays unless the person adds it, and why. */
export interface LeftFile {
  id: string;
  why: "family" | "living" | "archive" | "without";
  bytes: number;
  /** Of `archive`: the site whose terms do not let it be passed on unasked. */
  host?: string;
}

export interface TaskCut {
  /** The task as it goes; of several the first one. */
  task: Task;
  /** All of them as they go, in the order given. */
  tasks: Task[];
  /** Every record that goes, the task among them, by type and number. */
  records: AnyRecord[];
  /** Ring 0 and 1, whole. */
  whole: string[];
  /** Ring 2: a name, a birth, a death. */
  named: string[];
  /** Ring 3: a name alone. */
  stubs: string[];
  /** The living, for another person: only that they are. */
  hidden: string[];
  files: CutFile[];
  left: LeftFile[];
  /** Images and files the research knows of and this computer has not. */
  missing: string[];
  /** Whom of the living the task is about, for another person: only the person's word lets it go. */
  about: string[];
  /** The same by the tasks it is of: only those about somebody living. */
  aboutOf: Map<string, string[]>;
  living: Living;
  /** The texts of `drop` found and left out. */
  dropped: string[];
  /** The images and materials that stay here unless the person adds them, added or not: why. */
  stays: Map<string, { why: LeftFile["why"]; host?: string }>;
}

export interface CutOptions {
  audience: Audience;
  /** Images and materials the person adds (M…, I…) or keeps here. */
  with?: readonly string[];
  without?: readonly string[];
  living?: Living;
  shared?: string;
  /** What went once is made again (core/taskbase.ts): the files of these images and materials, no other, whether they are on this computer or not. */
  went?: readonly string[];
  /** The texts that stay here (core/tasktexts.ts textKey). */
  drop?: readonly string[];
}

const OF_SOURCES: ReadonlySet<RecordType> = new Set<RecordType>(["source", "recordset", "repository", "input", "media"]);

/** Who is living, judged on the whole research as its GEDCOM file says it (spec 151: no data is living). */
export function livingOfTree(tree: Tree, currentYear = new Date().getFullYear()): Living {
  // a person is living by their facts and their kin's: the thousands of sources, books and materials a long research has
  // say nothing of it in the file, and are not read for it
  const view = Object.create(tree) as Tree;
  view.list = <T extends AnyRecord>(type: RecordType) => (OF_SOURCES.has(type) ? [] : tree.list<T>(type));
  const ids = new Set([...livingOf(rawRecords(exportGedcom(view, { for: "standard" }).text), currentYear)].map((x) => x.slice(1, -1)));
  // the same answer as over every record: the others name nobody a rule of the living asks about
  const read: RecordType[] = ["person", "family", "conflict", "hypothesis", "house"];
  return livingIn(read.flatMap((t) => tree.list<AnyRecord>(t)), ids, { label: labels(tree.lang)("livingPerson"), ...(tree.config.id ? { tree: tree.config.id } : {}) });
}

/** A record as it stands: one merged into another is that one; one taken back is none. */
function standing<T extends AnyRecord>(tree: Tree, id: string): T | undefined {
  let r = tree.get<AnyRecord & { mergedInto?: string }>(id);
  for (let i = 0; r?.mergedInto && i < 8; i++) r = tree.get(r.mergedInto);
  return r && !OFF(r) ? (r as unknown as T) : undefined;
}

/** What a task is about, as it stands; refused when a record of it is gone, or when it names nothing to go along. */
function subjectsOf(tree: Tree, t: Task): AnyRecord[] {
  const out = new Map<string, AnyRecord>();
  for (const id of t.subject) {
    const r = standing(tree, id);
    if (!r) throw new UsageError(`${t.id} is about ${id}, which was taken back`, { hint: `name whom it is about now: strom task edit ${t.id} --about <P…>`, code: "task.hand-gone", params: { task: t.id, id } });
    out.set(r.id, r);
  }
  return [...out.values()];
}

/** Refused: a task that names no record says nothing its work could begin with. */
function nothingToCut(t: Task): UsageError {
  return new UsageError(`${t.id} names no person, book, place or house`, {
    hint: `add whom or what it is about: strom task edit ${t.id} --about <P…> — or the book it is to be searched in: --where <B…>`,
    code: "task.hand-nothing",
    params: { task: t.id },
  });
}

class Rings {
  /** Each person's ring, the nearest. */
  readonly of = new Map<string, 0 | 1 | 2>();
  /** The families that go whole, and those of which only who belongs to them. */
  readonly whole = new Set<string>();
  readonly bare = new Set<string>();
  private readonly tree: Tree;

  constructor(tree: Tree) {
    this.tree = tree;
  }

  add(id: string, ring: 0 | 1 | 2): void {
    const was = this.of.get(id);
    if ((was === undefined || ring < was) && standing<Person>(this.tree, id)?.id === id) this.of.set(id, ring);
  }

  at(...rings: number[]): string[] {
    return [...this.of].filter(([, r]) => rings.includes(r)).map(([id]) => id);
  }

  /** The kin of ring 0. */
  kin(): void {
    const asChild = (id: string) => familiesAsChild(this.tree, id).filter((f) => !OFF(f));
    const asPartner = (id: string) => familiesAsPartner(this.tree, id).filter((f) => !OFF(f));
    const parents = new Set<string>();
    const partners = new Set<string>();
    const others = new Set<string>(); // children, brothers and sisters
    for (const id of this.at(0)) {
      for (const f of asChild(id)) {
        this.whole.add(f.id);
        f.partners.forEach((p) => parents.add(p));
        f.children.forEach((c) => others.add(c.person));
      }
      for (const f of asPartner(id)) {
        this.whole.add(f.id);
        f.partners.forEach((p) => partners.add(p));
        f.children.forEach((c) => others.add(c.person));
      }
    }
    for (const id of [...parents, ...partners, ...others]) this.add(id, 1);
    for (const id of [...parents, ...partners])
      for (const f of asChild(id)) {
        if (!this.whole.has(f.id)) this.bare.add(f.id);
        f.partners.forEach((p) => this.add(p, 2));
      }
    for (const id of others)
      for (const f of asPartner(id)) {
        if (!this.whole.has(f.id)) this.bare.add(f.id);
        f.partners.forEach((p) => this.add(p, 2));
      }
  }
}

/** An event of someone of whom only the least goes: when and where, by no source. */
const bareEvent = (e: Event): Event => ({ id: e.id, kind: e.kind, ...(e.date ? { date: e.date } : {}), ...(e.place ? { place: e.place } : {}), status: "possible", citations: [] });

export function namedOnly(p: Person): Person {
  const n = primaryName(p);
  const events = [birthEvent(p), deathEvent(p)].filter((e): e is Event => !!e).map(bareEvent);
  return { id: p.id, type: "person", created: p.created, updated: p.updated, names: [{ given: n.given, surname: n.surname }], sex: p.sex, events, notes: [] };
}

/** A stand-in: who it is, nothing else. */
const stub = (p: Person): Person => ({ ...namedOnly(p), events: [] });

function bareFamily(f: Family): Family {
  const marr = f.events.find((e) => e.kind === "MARR" && !e.retracted && e.status !== "retracted");
  return {
    id: f.id, type: "family", created: f.created, updated: f.updated,
    partners: [...f.partners],
    children: f.children.map((c) => ({ person: c.person, relation: c.relation, ...(c.relations ? { relations: { ...c.relations } } : {}) })),
    events: marr ? [bareEvent(marr)] : [],
    notes: [],
    ...(f.noCouple ? { noCouple: true as const } : {}),
    ...(f.union ? { union: f.union } : {}),
    ...(f.husb ? { husb: f.husb } : {}),
  };
}

/** Every source cited by a living person or by what is about one: its scan shows them too. */
function citedByLiving(tree: Tree, living: Living): Set<string> {
  const out = new Set<string>(living.sources);
  for (const id of [...living.ids, ...living.about.keys()]) {
    const r = tree.get(id);
    if (r && !OFF(r)) citedBy(r, out);
  }
  return out;
}

/** What the work of one task needs, before it is known how each record of it goes. */
interface Part {
  t: Task;
  subjects: AnyRecord[];
  /** Whom of the living it is about. */
  about: string[];
  rings: Rings;
  /** The conflicts, hypotheses, sources, books, houses… it names. */
  seeds: Map<string, AnyRecord>;
  books: Map<string, RecordSet>;
  houses: Set<string>;
  places: Set<string>;
  sources: Set<string>;
  inputs: Set<string>;
  repositories: Set<string>;
  files: string[];
  questions: Map<string, Conflict | Hypothesis>;
}

/** The circle of one task; refused when it is no task, or names nothing its work could begin with. */
function partOf(tree: Tree, taskId: string, o: CutOptions, all: Living, cites: Map<string, Set<string>> = new Map()): Part {
  const found = tree.get<Task>(taskId);
  if (found?.type !== "task") throw new UsageError(`no task ${taskId}`, { hint: "strom task list", code: "task.none", params: { id: taskId } });
  // handed over already (its file made again): as it was before
  const t: Task = beforeHanded(found);
  const other = o.audience === "other";
  const subjects = subjectsOf(tree, t);
  const about = outgoing({ ...t, subject: subjects.map((r) => r.id) }, o.audience, all).living;

  // ---- whom and what it is about
  const rings = new Rings(tree);
  const seeds = new Map<string, AnyRecord>(); // the conflicts, hypotheses, sources, books, houses… it names
  const zero = (ids: readonly (string | undefined)[]) => {
    for (const id of ids) {
      if (!id) continue;
      if (typeOfId(id) === "family") {
        const f = standing<Family>(tree, id);
        if (f) rings.whole.add(f.id), zero([...f.partners, ...f.children.map((c) => c.person)]);
      } else if (typeOfId(id) === "person") {
        const p = standing<Person>(tree, id);
        if (p) rings.add(p.id, 0);
      }
    }
  };
  for (const r of subjects) {
    if (r.type === "person" || r.type === "family") zero([r.id]);
    else seeds.set(r.id, r);
    if (r.type === "conflict") zero([...r.subject, r.parents?.child, r.parents?.from, r.parents?.to]);
    if (r.type === "hypothesis") zero([...r.subject, ...hypothesisPeople(tree, r)]);
  }
  const books = new Map(booksOfTask(tree, t).map((b) => [b.id, b]));
  for (const r of seeds.values()) if (r.type === "recordset") books.set(r.id, r);
  const houses = new Set([...housesOfTask(t), ...(t.houses ?? []), ...[...seeds.values()].filter((r) => r.type === "house").map((r) => r.id)].map((id) => standing<House>(tree, id)?.id).filter((x): x is string => !!x));
  const places = new Set([townOfTask(t), ...[...seeds.values()].filter((r) => r.type === "place").map((r) => r.id)].map((id) => id && standing<Place>(tree, id)?.id).filter((x): x is string => !!x));
  const sources = new Set([...seeds.values()].filter((r) => r.type === "source").map((r) => r.id));
  const inputs = new Set([...seeds.values()].filter((r) => r.type === "input").map((r) => r.id));
  const repositories = new Set([...seeds.values(), ...t.where.map((w) => (typeOfId(w.trim()) === "repository" ? standing(tree, w.trim()) : undefined))].filter((r) => r?.type === "repository").map((r) => r!.id));
  const files = (t.files ?? []).map((f) => f.input);
  // words where to look that are a record: it goes along
  for (const w of t.where.map((x) => x.trim())) if (typeOfId(w) === "source" && standing(tree, w)) sources.add(standing(tree, w)!.id);
  const line = [...seeds.values()].every((r) => r.type === "research"); // a whole line is no task's cut
  if (!rings.of.size && line && !sources.size && !books.size && !houses.size && !places.size && !repositories.size && !files.length) throw nothingToCut(t);

  rings.kin();
  const open = <T extends Conflict | Hypothesis>(type: "conflict" | "hypothesis") => tree.list<T>(type).filter((r) => !OFF(r) && r.state === "open");
  const isZero = (id: string) => rings.of.get(id) === 0;
  const questions = new Map<string, Conflict | Hypothesis>();
  for (const r of seeds.values()) if (r.type === "conflict" || r.type === "hypothesis") questions.set(r.id, r);
  if (rings.of.size) {
    const own = new Set([...rings.at(0), ...rings.whole].filter((id) => typeOfId(id) !== "family" || standing<Family>(tree, id)?.partners.some(isZero)));
    for (const c of open<Conflict>("conflict")) if (c.subject.some((id) => own.has(id))) questions.set(c.id, c);
    for (const h of open<Hypothesis>("hypothesis")) if (h.subject.some((id) => own.has(id)) || hypothesisPeople(tree, h).some(isZero)) questions.set(h.id, h);
  }
  // who took part in the events of ring 0, and whom its open questions name
  const zeroOwners = [...rings.at(0).map((id) => tree.get<Person>(id)!), ...[...rings.whole].map((id) => tree.get<Family>(id)!).filter((f) => f.partners.some(isZero))];
  const zeroEvents = zeroOwners.flatMap((r) => r.events).filter((e) => !e.retracted && e.status !== "retracted");
  for (const e of zeroEvents) for (const x of e.participants ?? []) if (x.person) rings.add(x.person, 2);
  for (const q of questions.values()) {
    const named = q.type === "hypothesis" ? hypothesisPeople(tree, q) : [...q.subject, q.parents?.child, ...(q.parents?.partners ?? [])];
    for (const id of named) {
      if (!id) continue;
      if (typeOfId(id) === "person") rings.add(id, 2);
      if (typeOfId(id) !== "family") continue;
      const f = standing<Family>(tree, id);
      if (f && !rings.whole.has(f.id)) rings.bare.add(f.id), f.partners.forEach((p) => rings.add(p, 2));
    }
    if (q.type === "hypothesis")
      for (const l of q.variants.flatMap((v) => v.links ?? [])) {
        const f = l.kind === "child" && l.family ? standing<Family>(tree, l.family) : undefined;
        if (f && !rings.whole.has(f.id)) rings.bare.add(f.id), f.partners.forEach((p) => rings.add(p, 2));
      }
  }
  // the houses the events of ring 0 were in
  const houseList = tree.list<House>("house").filter((h) => !OFF(h));
  if (houseList.length && zeroEvents.some((e) => e.house && e.place)) {
    const placeOf = houseIndex(tree).placeOf;
    for (const e of zeroEvents) {
      if (!e.house || !e.place) continue;
      const at = placeOf(e.place)?.id;
      for (const h of houseList) if (at && h.place === at && h.house === e.house) houses.add(h.id);
    }
  }
  // a task about no person: whom its source, its book or its house is about, so that the work knows them by name
  if (!rings.of.size) {
    const near = new Set<string>();
    for (const id of houses) for (const x of [...tree.get<House>(id)!.holders, ...tree.get<House>(id)!.residents]) if (x.person) near.add(x.person);
    const from = new Set(sources);
    for (const i of inputs) for (const p of tree.get<Input>(i)?.persons ?? []) near.add(p);
    // about a source or a material: whom that one names, not everybody of its book
    const ofBook = new Set(sources.size || inputs.size ? [] : books.keys());
    for (const s of tree.list<Source>("source")) if (!OFF(s) && ((s.recordset && ofBook.has(s.recordset)) || (s.input && inputs.has(s.input)))) from.add(s.id);
    if (from.size && !places.size)
      for (const r of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
        if (OFF(r)) continue;
        let cited = cites.get(r.id);
        if (!cited) citedBy(r, (cited = new Set())), cites.set(r.id, cited);
        if ([...cited].some((s) => from.has(s))) (r.type === "person" ? [r.id] : r.partners).forEach((p) => near.add(p));
      }
    // a living one says nothing here, not even that there is one
    [...near].filter((id) => !(other && all.ids.has(id))).sort(idOrder).slice(0, PEOPLE_OF_RECORD_MAX).forEach((id) => rings.add(id, 2));
  }
  return { t, subjects, about, rings, seeds, books, houses, places, sources, inputs, repositories, files, questions };
}

/** Why a task cannot go along with others, before anything of them is cut; none: it can. */
export function whyNotCut(tree: Tree, taskId: string, o: CutOptions, living: Living): UsageError | undefined {
  try {
    partOf(tree, taskId, o, living);
    return undefined;
  } catch (e) {
    if (e instanceof UsageError) return e;
    throw e;
  }
}

/** The records a task's work needs, as they go to another person or to the person's own computer. */
export const cutTask = (tree: Tree, taskId: string, o: CutOptions): TaskCut => cutTasks(tree, [taskId], o);

/**
 * The same of several tasks that go as one: each needs what it would alone, a record two of them need goes once, by the
 * nearer of its rings. Who is living, and what of them stays here, is one for all: whom one task hides no other shows.
 */
export function cutTasks(tree: Tree, taskIds: readonly string[], o: CutOptions): TaskCut {
  const other = o.audience === "other";
  const all = o.living ?? livingOfTree(tree);
  const cites = new Map<string, Set<string>>();
  const parts = [...new Set(taskIds)].map((id) => partOf(tree, id, o, all, cites));
  const first = parts[0]!.t.id;
  const about = [...new Set(parts.flatMap((p) => p.about))];
  // about somebody living: their years stay here in every text, not in the task's alone
  const living: Living = about.length ? { ...all, asked: [...new Set([...(all.asked ?? []), ...about])] } : all;
  const union = <T>(of: (p: Part) => Iterable<T>): Set<T> => new Set(parts.flatMap((p) => [...of(p)]));
  const rings = new Rings(tree);
  for (const p of parts) {
    for (const [id, ring] of p.rings.of) rings.add(id, ring);
    for (const id of p.rings.whole) rings.whole.add(id);
    for (const id of p.rings.bare) rings.bare.add(id);
  }
  const books = new Map(parts.flatMap((p) => [...p.books]));
  const [houses, places, sources, inputs, repositories] = [union((p) => p.houses), union((p) => p.places), union((p) => p.sources), union((p) => p.inputs), union((p) => p.repositories)];
  const questions = new Map(parts.flatMap((p) => [...p.questions]));

  // ---- the records, each as it goes
  const out = new Map<string, AnyRecord>();
  const go = (r: AnyRecord | undefined): boolean => {
    if (!r) return false;
    if (out.has(r.id)) return true;
    const x = OFF(r) ? undefined : outgoing(r, o.audience, living).record;
    if (x) out.set(r.id, x);
    return !!x;
  };
  const stories = parts.filter((p) => taskKind(p.t) === "story");
  const story = new Set(stories.flatMap((p) => [...p.rings.at(0), ...p.houses]));
  const untold = <T extends AnyRecord & { story?: unknown }>(r: T): T => {
    if (!r.story || story.has(r.id) || (r.type === "family" && stories.some((p) => p.t.subject.includes(r.id)))) return r;
    const { story: _s, ...rest } = r;
    return rest as T;
  };
  const stubs = new Set<string>();
  const hidden = new Set<string>();
  const person = (id: string, ring: 0 | 1 | 2 | 3) => {
    const p = standing<Person>(tree, id);
    if (!p || out.has(p.id)) return;
    const isLiving = other && living.ids.has(p.id);
    if (isLiving) hidden.add(p.id);
    else if (ring === 3) stubs.add(p.id);
    go(ring < 2 ? untold(p) : ring === 2 ? namedOnly(p) : stub(p));
  };
  for (const [id, ring] of rings.of) person(id, ring);
  for (const id of rings.whole) go(untold(tree.get<Family>(id)!));
  for (const id of rings.bare) if (!rings.whole.has(id)) go(bareFamily(tree.get<Family>(id)!));
  for (const f of [...out.values()]) if (f.type === "family") for (const id of [...f.partners, ...f.children.map((c) => c.person)]) person(id, 3);
  for (const id of houses) go(untold(tree.get<House>(id)!));
  // a task of houses: the sources of its region, as the research has them listed (after the houses: a record that goes whole, whole)
  for (const p of parts)
    if (houseWork(p.t) || regionOfTask(p.t)) for (const h of listsForTask(tree, p.t, [townOfTask(p.t), ...[...p.houses].map((id) => tree.get<House>(id)?.place)].filter((x): x is string => !!x))) go(h);
  for (const q of questions.values()) go(q);

  // the sources these stand on (as they go: what only the living cite is gone from them)
  for (const r of out.values()) citedBy(r, sources);
  if (story.size) for (const id of story) for (const s of (out.get(id) as Person | undefined)?.story?.sources ?? []) sources.add(s);
  for (const id of sources) go(tree.get<Source>(id));

  // what was looked for already, and what was not found
  const lookedFor = parts.map((p) => {
    const near = new Set(p.rings.at(0, 1));
    const surnames = [...near].flatMap((id) => (other && living.ids.has(id) ? [] : (tree.get<Person>(id)?.names ?? []).map((n) => n.surname))).filter(Boolean);
    return { id: p.t.id, books: p.books, subjects: new Set(p.subjects.map((r) => r.id)), near, surnames };
  });
  const aboutSame = (task: string | undefined, among: ReadonlySet<string>): boolean => !!task && !!tree.get<Task>(task)?.subject.some((id) => among.has(id));
  for (const s of tree.list<Search>("search")) {
    if (OFF(s)) continue;
    const concerns = lookedFor.some(({ id, books, subjects, near, surnames }) =>
      s.task === id || aboutSame(s.task, subjects) ||
      (s.recordsets.some((b) => books.has(liveBook(tree, b)?.id ?? b)) && (!near.size || aboutSame(s.task, near) || (s.scope.surnames ?? []).some((x) => surnames.some((n) => sameSurname(x, n))))));
    if (concerns) go(s);
  }

  // where they come from
  const recordset = (id: string | undefined) => {
    const b = id ? liveBook(tree, id) : undefined;
    if (b && go(b) && b.repository) repositories.add(b.repository);
  };
  for (const id of books.keys()) recordset(id);
  const outOf = <T extends AnyRecord>(type: RecordType): T[] => [...out.values()].filter((r) => r.type === type) as unknown as T[];
  for (const s of outOf<Source>("source")) {
    recordset(s.recordset);
    if (s.repository) repositories.add(s.repository);
    if (s.input) inputs.add(s.input);
  }
  for (const s of outOf<Search>("search")) s.recordsets.forEach(recordset);
  const files = parts.flatMap((p) => p.files.map((id) => ({ id, of: p.t.id })));
  for (const { id } of files) if (typeOfId(id) === "input") inputs.add(id);
  for (const id of inputs) go(standing<Input>(tree, id));

  // the places, with all that lies above them
  const placeOf = recordIndex(tree);
  const place = (ref: string | undefined) => {
    let p = ref ? (standing<Place>(tree, ref) ?? undefined) : undefined;
    if (ref && p?.type !== "place") p = placeOf(ref);
    for (let i = 0; p && i < 12 && !out.has(p.id); i++) {
      if (!go(p)) return;
      p = p.parent ? standing<Place>(tree, p.parent) : undefined;
    }
  };
  for (const id of places) {
    place(id);
    for (const j of tree.get<Place>(id)?.jurisdictions ?? []) {
      j.recordsets?.forEach(recordset);
      if (j.repository) repositories.add(j.repository);
    }
    const names = new Set([id, ...(tree.get<Place>(id)?.names ?? []).map((n) => n.name)]);
    for (const b of tree.list<RecordSet>("recordset")) if (!OFF(b) && b.places.some((x) => names.has(x) || placeOf(x)?.id === id)) recordset(b.id);
  }
  for (const h of outOf<House>("house")) place(h.place);
  for (const r of [...outOf<Person>("person"), ...outOf<Family>("family")]) for (const e of r.events) place(e.place);
  for (const b of outOf<RecordSet>("recordset")) b.places.forEach(place);
  for (const id of repositories) go(standing(tree, id));

  // the lessons of these books, archives and places, and those of the method
  for (const l of tree.list<Lesson>("lesson")) if (!OFF(l) && (l.scope === "method" || (l.target && out.has(l.target)))) go(l);

  // ---- the images and the files
  const went = o.went && new Set(o.went);
  const wanted = new Set([...(o.with ?? []), ...(went ?? [])]);
  const unwanted = new Set(o.without ?? []);
  const shown = other ? citedByLiving(tree, living) : new Set<string>();
  const imagesOf = (s: Source) => [...new Set([...(s.media ?? []), ...(s.clips ?? []).map((c) => c.media)])];
  // an image that also carries the record of a living person, under whichever source
  const shownImages = new Set([...shown].flatMap((id) => (tree.get<Source>(id) ? imagesOf(tree.get<Source>(id)!) : [])));
  const taken = new Map<string, CutFile>();
  const left = new Map<string, LeftFile>();
  const missing = new Set<string>();
  const fileOf = (r: Media | Input): string | undefined => (r.type === "input" ? inputPath(tree, r) : o.shared ? path.join(o.shared, r.file) : undefined);
  const levels = new Map<string, string | undefined>();
  const restricted = (m: Media, s?: Source): string | undefined => {
    if (!other || went || !isScan(m)) return undefined;
    const url = [m.url, s?.url, m.recordset ? liveBook(tree, m.recordset)?.url : undefined].find((u) => u && URL.canParse(u));
    if (!url) return undefined;
    const host = new URL(url).host;
    if (!levels.has(host)) levels.set(host, notToPassOn(tree, url, o.shared) ? host : undefined);
    return levels.get(host);
  };
  /** Why an image stays here, for another person: no scan, it shows someone living, its archive's terms. */
  const staysFor = (m: Media, s?: Source): { why: LeftFile["why"]; host?: string } | undefined => {
    if (!other) return undefined;
    if (!isScan(m)) return { why: "family" };
    const host = restricted(m, s);
    // (of an archive that does not let it be passed on as well: said beside it)
    if (shownImages.has(m.id)) return { why: "living", ...(host ? { host } : {}) };
    return host ? { why: "archive", host } : undefined;
  };
  const stays = new Map<string, { why: LeftFile["why"]; host?: string }>();
  const file = (r: Media | Input, of: string, why?: { why: LeftFile["why"]; host?: string }) => {
    if (why && !stays.has(r.id)) stays.set(r.id, why);
    const at = fileOf(r);
    const had = taken.get(r.id);
    if (had) {
      if (!had.of.includes(of)) had.of.push(of);
      // one source of it shows a living person: it stays, whichever other cites it
      if (why && !wanted.has(r.id)) taken.delete(r.id), left.set(r.id, { id: r.id, bytes: had.bytes, ...why });
      return;
    }
    if (went) {
      if (went.has(r.id)) taken.set(r.id, { id: r.id, file: "", sha: r.sha ?? "", ext: ending(r.file ?? ""), bytes: r.size ?? 0, mime: r.mime ?? "application/octet-stream", of: [of] });
      return;
    }
    if (left.has(r.id)) return;
    const st = at ? fs.statSync(at, { throwIfNoEntry: false }) : undefined;
    if (!at || !st?.isFile()) return void ((r.type === "media" || r.file) && missing.add(r.id));
    const here = unwanted.has(r.id) ? { why: "without" as const } : wanted.has(r.id) ? undefined : why;
    if (here) return void left.set(r.id, { id: r.id, bytes: st.size, ...here });
    const sha = r.sha ?? "";
    taken.set(r.id, { id: r.id, file: at, sha, ext: ending(at), bytes: st.size, mime: r.mime ?? "application/octet-stream", of: [of] });
  };
  for (const { id } of outOf<Source>("source")) {
    const s = tree.get<Source>(id)!;
    for (const mid of imagesOf(s)) {
      const m = standing<Media>(tree, mid);
      if (m) file(m, s.id, staysFor(m, s));
    }
  }
  // a file of the person's: with a task about it (or for which it came), else only when the person adds it
  const asked = new Set([...parts.flatMap((p) => [...p.seeds.values()].filter((r) => r.type === "input").map((r) => r.id)), ...files.map((f) => f.id)]);
  // (one about somebody living alone has no record that goes; that it stays here is said all the same)
  for (const id of inputs) {
    const i = standing<Input>(tree, id);
    if (!i) continue;
    const ofLiving = outgoing(i, o.audience, living).living.length > 0 || (!!i.source && shown.has(i.source));
    file(i, i.source ?? i.id, !other ? undefined : ofLiving ? { why: "living" } : asked.has(i.id) ? undefined : { why: "family" });
  }
  for (const { id, of } of files) {
    const m = typeOfId(id) === "media" ? standing<Media>(tree, id) : undefined;
    if (m) file(m, of, staysFor(m));
  }
  // the images one waited for by their numbers
  for (const { t } of parts) {
    if (!t.awaits?.recordset) continue;
    const set = new Set(awaited(t));
    if (set.size) for (const m of tree.list<Media>("media")) if (!OFF(m) && m.recordset === t.awaits.recordset && m.image !== undefined && set.has(m.image)) file(m, t.id, staysFor(m));
  }
  for (const id of wanted) {
    const r = standing<Media | Input>(tree, id);
    if (r?.type !== "media" && r?.type !== "input") throw new UsageError(`no image or material ${id}`, { hint: `what stays here is in the preview: strom task hand ${first} --to <name>`, code: "task.hand-with", params: { task: first, id } });
    if (!taken.has(r.id)) file(r, first, r.type === "media" ? staysFor(r) : other ? { why: "family" } : undefined);
    // a material about a living person alone goes on the person's word, what is written of it does not
    if (r.type === "input" && !out.has(r.id) && taken.has(r.id)) out.set(r.id, { id: r.id, type: "input", created: r.created, updated: r.updated, name: `${r.id}${ending(r.name)}`, kind: r.kind, state: "processed", ...(r.sha ? { sha: r.sha } : {}), ...(r.mime ? { mime: r.mime } : {}), ...(r.size !== undefined ? { size: r.size } : {}), notes: [] } as Input);
  }
  for (const f of taken.values()) {
    const r = tree.get<Media | Input>(f.id)!;
    if (r.type === "media") {
      go(r);
      recordset(r.recordset);
    }
    // in the package by its content, whatever its record says of where it was here
    const x = out.get(f.id) as Media | Input | undefined;
    if (x && r.type === "input" && f.sha) x.file = `media:media/${f.sha.slice(0, 2)}/${f.sha.slice(2, 4)}/${f.sha}${f.ext}`;
  }
  for (const i of outOf<Input>("input")) if (!taken.has(i.id)) delete i.file;
  // an archive a book of an image brought
  for (const b of outOf<RecordSet>("recordset")) if (b.repository && !out.has(b.repository)) go(standing(tree, b.repository));

  // ---- the tasks, and a research of their own for them
  const goes = parts.map(({ t, subjects, houses: at }) => {
    const subject = subjects.map((r) => r.id);
    const task = outgoing({ ...t, subject, where: t.where.map((w) => (typeOfId(w.trim()) === "recordset" ? (liveBook(tree, w.trim())?.id ?? w) : w)) }, o.audience, living).record!;
    if (at.size && housesOfTask(t).length) task.houses = [...new Set([...housesOfTask(t), ...(task.houses ?? [])])].filter((id) => out.has(id));
    return task;
  });
  for (const research of researchesOf(tree, parts, goes, o.audience, living, out)) out.set(research.id, research);
  for (const task of goes) out.set(task.id, task);
  const ids = new Set(goes.map((t) => t.id));
  for (const s of outOf<Search>("search")) {
    const by = tree.get<Search>(s.id)?.task;
    if (by && ids.has(by)) s.task = by;
  }

  const whole = [...out.values()].map((r) => within(r, out, (id) => nameFor(tree, id, other ? living : undefined))).sort(byTypeAndNumber);
  const { records, dropped } = o.drop?.length ? dropTexts(whole, new Set(o.drop)) : { records: whole, dropped: [] };
  for (const r of records) {
    const wrong = validateRecord(r)[0];
    if (wrong && !validateRecord(tree.get(r.id) ?? r).length)
      throw new UsageError(`${r.id} cannot go with ${first}: ${wrong.path} ${wrong.message}`, { hint: `strom check — then strom task hand ${first} again`, code: "task.hand-record", params: { task: first, id: r.id } });
  }
  const ringOf = (...n: number[]) => rings.at(...n).filter((id) => out.has(id) && !hidden.has(id)).sort(idOrder);
  const tasks = goes.map((t) => records.find((r) => r.id === t.id) as Task);
  return {
    task: tasks[0]!, tasks,
    records,
    whole: ringOf(0, 1), named: ringOf(2), stubs: [...stubs].sort(idOrder), hidden: [...hidden].sort(idOrder),
    files: [...taken.values()].sort((a, b) => idOrder(a.id, b.id)),
    left: [...left.values()].sort((a, b) => idOrder(a.id, b.id)),
    missing: [...missing].sort(idOrder),
    about, aboutOf: new Map(parts.filter((p) => p.about.length).map((p) => [p.t.id, p.about])), living, dropped, stays,
  };
}

/** The numbers of the images a task waits for, at most 200. */
function awaited(t: Task): number[] {
  return (t.awaits && parseImageList(t.awaits.images))?.slice(0, 200) ?? [];
}

/** Whether an archive's terms keep its images from being passed on unasked: known, and not simply allowed. */
export function notToPassOn(tree: Tree, url: string, shared: string | undefined): boolean {
  try {
    const { level } = archiveLevel(tree.env, { url, tree, readOnly: true, ...(shared ? { net: path.join(shared, "net") } : {}) });
    return level === "restricted" || level === "manual" || level === "forbidden";
  } catch {
    return false;
  }
}

/** At most so many characters of what several tasks of one research ask. */
const QUESTION_MAX = 300;

/** The researches the tasks are of there: one for the tasks of each, of whom they are about; none where nobody goes along. */
function researchesOf(tree: Tree, parts: readonly Part[], goes: readonly Task[], audience: Audience, living: Living, out: ReadonlyMap<string, AnyRecord>): Research[] {
  const made = new Map<string, { research: Research; asks: string[] }>();
  const dead = (id: string) => out.has(id) && !(audience === "other" && living.ids.has(id));
  for (const [i, { t, rings }] of parts.entries()) {
    const was = t.research ? tree.get<Research>(t.research) : undefined;
    const zero = rings.at(0);
    const focus = (was && zero.includes(was.focus) ? was.focus : undefined) ?? zero.find(dead) ?? zero[0] ?? rings.at(1, 2).find(dead);
    if (!focus) continue;
    const id = was?.id ?? "G0001";
    const had = made.get(id);
    goes[i]!.research = id;
    // its question is of the whole line; the tasks' own words say what is asked here
    const asks = outgoing(t, audience, living).record!.what;
    if (had) {
      had.asks.push(asks);
      continue;
    }
    const at = was ?? t;
    const base: Research = {
      ...(was && !OFF(was) ? was : { name: "G0001", direction: "ancestors", question: "", limits: {} }),
      id, type: "research", created: at.created, updated: at.updated, focus, state: "active", priority: 3, notes: [],
    } as Research;
    made.set(id, { research: outgoing(base, audience, living).record!, asks: [asks] });
  }
  return [...made.values()].map(({ research, asks }) => ({ ...research, question: asks.length > 1 ? clipText(asks.join(" · "), QUESTION_MAX).text : asks[0]!, notes: [] }));
}

/** The name of a person left behind, for an event they took part in. */
function nameFor(tree: Tree, id: string, living: Living | undefined): string | undefined {
  if (living?.ids.has(id)) return living.label;
  const p = standing<Person>(tree, id);
  return p ? displayName(p) : undefined;
}

const ORDER = Object.keys(FIELDS);
export const byTypeAndNumber = (a: AnyRecord, b: AnyRecord): number => ORDER.indexOf(a.type) - ORDER.indexOf(b.type) || Number(a.id.slice(1)) - Number(b.id.slice(1));

// ------------------------------------------------------------------------------------------- no link to what stays behind

type Obj = Record<string, unknown>;
const ID = /^[A-Z]\d{4,}$/;
const GONE = Symbol("gone");
/** Not our numbers: another program's, an archive's. */
const FOREIGN = new Set(["id", "refs", "fetched", "sha", "callNumber", "retractedNotes"]);
/** What another program's family tree wrote, whatever it looks like (core/citedfiles.ts): the path of a file, the mark of a citation. */
export const writtenElsewhere = (key: string, k: string): boolean => (k === "file" || k === "key") && (key === "cited" || key === "files");
/** An item is nothing without these. */
const NEEDED = new Set(["media", "input"]);
/** What is nothing without a link of its own, by the field it is in: the check of a hypothesis of a house, whom it is about. */
const NOTHING_WITHOUT: Readonly<Record<string, readonly string[]>> = { check: ["task"], aside: ["person"], task: ["id"], house: ["house", "to"] };
/** Lists that are never empty: without them what they are in goes. */
const NEVER_EMPTY = new Set(["of", "families"]);

/**
 * A record without its links to records that do not go; an item that is nothing without one goes with it. `part`: it
 * holds only a part of a fact (core/tasknumbers.ts valueHere) — that no source is in it says nothing of the fact. Who
 * wrote a thing is always said, by a word where the session does not go (it never does): a mark of nobody is none.
 */
export function within(r: AnyRecord, out: ReadonlyMap<string, AnyRecord>, nameOf: (id: string) => string | undefined, part = false): AnyRecord {
  const outside = (v: unknown): v is string => typeof v === "string" && ID.test(v) && typeOfId(v) !== undefined && !out.has(v);
  const walk = (v: unknown, rule: Rule | Table | undefined, key: string): unknown => {
    const text = typeof rule === "string" && "TWNU".includes(rule);
    if (typeof v === "string") return !outside(v) || (text && key !== "place") ? v : key === "by" ? "research" : GONE;
    if (key === "where") return v; // words: a number among them is one of them
    if (Array.isArray(v)) return v.map((x) => walk(x, text ? "+" : rule, key)).filter((x) => x !== GONE);
    if (!v || typeof v !== "object") return v;
    const o: Obj = {};
    for (const [k, x] of Object.entries(v)) {
      if (outside(k)) continue; // a map by people
      if (writtenElsewhere(key, k) || (FOREIGN.has(k) && !(k === "id" && key === "task" && outside(x)))) {
        o[k] = x;
        continue;
      }
      const sub = ruleIn(rule, k, x);
      const y = walk(x, sub, k);
      if (y !== GONE) {
        // what a list was made for, empty now
        if (NEVER_EMPTY.has(k) && key !== "" && Array.isArray(y) && !y.length) return GONE;
        o[k] = y;
        continue;
      }
      if (sub === "D!" || (NEEDED.has(k) && key !== "") || (rule === "V" && (k === "source" || NOTHING_WITHOUT[key]?.includes(k)))) return GONE;
      if (k === "person" && !o.name && !(v as Obj).name) {
        const name = nameOf(x as string);
        if (!name) return GONE;
        o.name = name;
      }
      if (key === "roleAt" || key === "parents") return GONE;
    }
    if (!Object.keys(o).length && Object.keys(v).length) return GONE;
    return o;
  };
  const x = walk(r, FIELDS[r.type], "") as AnyRecord;
  if (part) return x;
  const events = (x as { events?: Event[] }).events;
  // a fact all of whose sources stayed here is no proven one there
  for (const e of events ?? []) if ((e.status === "proven" || e.status === "probable") && !e.citations?.length) e.status = "possible";
  return x;
}
