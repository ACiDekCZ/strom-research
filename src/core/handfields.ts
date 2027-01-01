// What of each record goes out with a task handed over (spec 201 K1.3): the rule of every field of the model, as data
// (FIELDS, TREE_FIELDS), and the one function that applies them (outgoing) — pure: no file, no clock, no tree read; the
// caller says who is living (livingIn). Nothing is written here and no package made: which records go is the caller's.
//
// A field the table does not name never goes; a field of core/model.ts without its rule fails the type check here and
// test/unit/handfields.test.ts. The rules:
//
//   +   goes
//   D   goes unless it is of a living person: a record or an item about one leaves it out, and so does a list or a value
//       that names one (or a source only the living cite)
//   D!  as D, and the item it is in goes with it (a citation without its source says nothing)
//   T   as D, and the text goes through livingTextScrub, written by someone: a living person is named by the label
//   W   as T, the words of a record (a transcript, a title, a page): the label in brackets, as what is left out of one
//   N   a file's name: one that names a living person is the record's ID with the file's ending
//   U   an address: without a login and a session, none of this computer
//   V   only to the person's own computer, whole
//   -   never, not even there
//   R:… set anew by SET, the same for both
//
// To the person's own computer +, D, T, W, N, U and V go in full words. From every text and address, for both: paths of
// the disk, passwords and keys, addresses of this computer, the tree's ID; for another person e-mail addresses too.
//
// Left to the caller: links to records it does not take along, the values of R:cut, and what no machine tells — a
// living person who is not in the tree, or whose surname or given name stands alone (a preview shows it).

import type {
  AnyRecord, ChildLink, Citation, Conflict, Event, Family, FactConfirmed, House, HouseItem, HouseSource, Hypothesis, HypothesisVariant,
  Input, Lesson, Media, MediaLink, Name, Note, Person, Place, RecordSet, RecordType, Region, Repository, Research, Search, Session, Source,
  Story, Task, TreeConfig, ValueOrigin, VariantLink,
} from "./model.ts";
import { AUTOMATION, INSTRUCTION_ORIGIN } from "./model.ts";
import { HANDED_EXT } from "./media.ts";
import { foldWord, wordsOf } from "./nameforms.ts";
import { addPartners, livingTextScrub, markNicknames, type NamedPerson, type TextName, type TextScrub } from "../gedcom/livingtexts.ts";

// ---------------------------------------------------------------------------------------------------------- the rules

/** What is set anew, by its name after `R:` (`owner`: the record or the item it is in). */
const SET = {
  /** Who wrote it: the person, or the research (the sessions of this one mean nothing there). */
  by: (v) => (v === "user" ? "user" : "research"),
  /** Who searched: the person, or an agent. */
  searcher: (v) => (v === "user" ? "user" : "main"),
  /** Left out: the caller sets it (the research of the task, the task of a search). */
  cut: () => undefined,
  /** A research's name says whose it is: its ID. */
  id: (_, owner) => owner.id,
  active: () => "active",
  open: () => "open",
  middle: () => 3,
  cli: () => "cli",
  processed: () => "processed",
  /** The person's instruction stays one (its agent only adds); of any other task it says nothing there. */
  origin: (_, owner) => (owner.instruction ? INSTRUCTION_ORIGIN : "user"),
  /** Leave to download is given there, by its own person: only what is stricter goes. */
  automation: (v) => (v !== "allowed" && AUTOMATION.some((a) => a === v) ? v : "unknown"),
  /** Where the shared store has it, by its content; never the name it had. */
  stored: (v, owner) => storedAt(v, owner, ""),
  storedInput: (v, owner) => storedAt(v, owner, "media:"),
} satisfies Record<string, (value: unknown, owner: Obj) => unknown>;

type Obj = Record<string, unknown>;
type Anew = `R:${keyof typeof SET}`;
export type Rule = "+" | "D" | "D!" | "T" | "W" | "N" | "U" | "V" | "-" | Anew;
export interface Table {
  readonly [field: string]: Rule | Table;
}

/** An object of a rule of its own for each field; whole only where nothing of it goes to another person. */
type Elem<T> = T extends readonly (infer E)[] ? E : T;
type Inside<T> = Exclude<Elem<NonNullable<T>>, string | number | boolean>;
type Keys<T> = T extends unknown ? keyof T : never;
type At<T, K extends PropertyKey> = T extends unknown ? (K extends keyof T ? T[K] : never) : never;
type RuleOf<T> = [Inside<T>] extends [never] ? Rule : string extends keyof Inside<T> ? Rule : "V" | "-" | Anew | Fields<Inside<T>>;
type Fields<T> = { readonly [K in Keys<T>]: RuleOf<At<T, K>> };

const BASE = { id: "+", type: "+", created: "+", updated: "+", retractedNotes: "V", retracted: "-", mergedInto: "-" } as const;
const NOTE = { at: "+", text: "T", whole: "T", by: "R:by", edits: "V" } as const satisfies Fields<Note>;
const CITATION = { source: "D!", locator: "W", quote: "W", information: "+", main: { by: "+", at: "+" } } as const satisfies Fields<Citation>;
/** `tree` says the value came from another tree: nothing to who works on this one. */
const ORIGIN = { by: "+", source: "D", parts: "+", tree: "-" } as const satisfies Fields<ValueOrigin<string>>;
/** That the person confirmed a value goes, so that no agent writes over it there. */
const CONFIRMED = { at: "+", by: "+" } as const satisfies Fields<FactConfirmed>;
const EVENT = {
  id: "D", kind: "D", date: "D", place: "T", house: "D", age: "D", ages: "D", status: "D", chosen: "D",
  cause: "T", value: "T", label: "T", note: "T",
  participants: { role: "+", person: "D", name: "T", note: "T" },
  citations: CITATION, origin: ORIGIN, confirmed: CONFIRMED,
  share: { id: "D", role: "T" }, roleAt: { role: "D", at: "D", kind: "D" },
  uncited: "V", noteEdits: "V", retractedNotes: "V", retracted: "V", was: "V", verified: "V",
} as const satisfies Fields<Event>;
const NAME = {
  given: "D", surname: "D", prefix: "D", suffix: "D", kind: "D", primary: "D", both: "D", marriedNow: "D", status: "D",
  citations: CITATION, origin: ORIGIN, confirmed: CONFIRMED, was: "V", verified: "V",
} as const satisfies Fields<Name>;
/** The caller sends a story only where the task is about it. */
const STORY = {
  status: "+", facts: "+", sources: "D", at: "+", title: "T", text: "T", note: "T", by: "R:by",
  history: "V", dropped: "V", seen: "V", draft: "V",
} as const satisfies Fields<Story>;
const REFS = { system: "D", id: "D" } as const;
const REGION = { x: "+", y: "+", w: "+", h: "+" } as const satisfies Fields<Region>;
const CHILD = { person: "+", relation: "+", relations: "+" } as const satisfies Fields<ChildLink>;
/** A link naming a living person goes whole: half of one would say something else. */
const VARIANT_LINK = { kind: "+", person: "D!", family: "D!", parents: "D!", persons: "D!" } as const satisfies Fields<VariantLink>;
const VARIANT = { label: "T", claim: "T", support: "D", against: "D", links: VARIANT_LINK, linked: "D" } as const satisfies Fields<HypothesisVariant>;
const MEDIA_LINK = { type: "+", ref: "D!", event: "+", order: "+", at: "+", input: "V", retracted: "V" } as const satisfies Fields<MediaLink>;
const ITEM = { id: "+", origin: "+", at: "V" } as const satisfies Fields<HouseItem>;
const HOUSE_SOURCE = { source: "D", page: "W", url: "U" } as const satisfies Fields<HouseSource>;
/** Who held or lived in a house: of a living one only that somebody did. */
const DWELLER = { ...ITEM, name: "T", person: "D", link: "V", unlinked: "V", from: "T", to: "T", died: "T", certainty: "+", sources: HOUSE_SOURCE } as const;

/** The rule of every field of every record. */
export const FIELDS = {
  person: {
    ...BASE, names: NAME, sex: "D", sexOrigin: ORIGIN, events: EVENT, refs: REFS, marriageOrder: { families: "+", manual: "+" },
    story: STORY, notes: NOTE,
    retractedNames: "V", sexWas: "V", retractedStories: "V", originalIds: "V", contact: "V",
  } satisfies Fields<Person>,
  family: {
    ...BASE, partners: "+", children: CHILD, events: EVENT, citations: CITATION, refs: REFS, noCouple: "+", union: "+", husb: "+",
    story: STORY, notes: NOTE,
    retractedStories: "V", originalIds: "V",
  } satisfies Fields<Family>,
  research: {
    ...BASE, direction: "+", focus: "+", limits: { generations: "+", before: "+" }, question: "T",
    name: "R:id", state: "R:active", priority: "R:middle", stateSince: "R:cut", order: "R:cut", parent: "R:cut",
    review: "V", notes: "V",
    // the person's own, for their eyes only
    ownNote: "-",
  } satisfies Fields<Research>,
  source: {
    ...BASE, kind: "+", recordset: "+", repository: "+", input: "+", date: "T", language: "+", information: "+", form: "+", accessed: "+",
    media: "+", clips: { media: "+", region: REGION },
    title: "W", author: "W", locator: "W", folio: "W", image: "W", callNumber: "W", transcript: "W", translation: "W", notes: NOTE,
    url: "U",
    app: "V", reading: "V", readingEntry: "V", readings: "V", readDecided: "V", read: "V", imported: "V", cited: "V",
    // the tasks as they were before a source was deleted, with all they waited for
    deleted: "-",
  } satisfies Fields<Source>,
  repository: { ...BASE, name: "T", country: "+", region: "+", url: "U", terms: "T", automation: "R:automation", notes: NOTE } satisfies Fields<Repository>,
  recordset: {
    ...BASE, title: "W", repository: "+", callNumber: "W", kinds: "+", places: "+", years: "T", access: "+", url: "U", images: "+",
    calibration: { image: "+", page: "W" }, layout: "T", duplicates: { of: "+", reason: "T" },
    imagePages: { runs: { from: "+", to: "+", at: "U" }, images: "+", page: "U", at: "+", by: "R:by", connector: "+" }, catalog: "U",
    notes: NOTE,
  } satisfies Fields<RecordSet>,
  place: {
    ...BASE, names: { name: "T", lang: "+", from: "+", to: "+", kind: "+" }, kind: "+", coords: { lat: "+", lon: "+" }, unlocated: "T", parent: "+",
    jurisdictions: { kind: "+", name: "T", from: "+", to: "+", repository: "+", recordsets: "+" }, locating: "V", notes: NOTE,
  } satisfies Fields<Place>,
  search: {
    ...BASE, question: "T", recordsets: "+", scope: { years: "T", surnames: "T", places: "T", pages: "T" }, method: "+", result: "+", findings: "T",
    // (the reading and its letter: of this research alone)
    task: "R:cut", by: "R:searcher", together: "-", notes: NOTE,
  } satisfies Fields<Search>,
  task: {
    ...BASE, level: "+", priority: "+", subject: "+", houses: "+", kinds: "+", regions: "+", extend: "+", scope: { kind: "+", sources: "+", people: "+" }, reread: "-", refresh: "-",
    lookDo: "+", lookFind: "+", lookLocate: "+", lookPoint: { lat: "+", lon: "+" }, lookAddress: { at: "+", found: "+", failed: "+" },
    files: { input: "+", asked: "T", at: "+", by: "R:by" },
    what: "T", where: "T", why: "T", doneWhen: "T", result: "T", notes: NOTE,
    answers: { by: "+", asked: "T", url: "U", check: "+", answer: "T", at: "+", whole: "T", via: "-", givenIn: "-", device: "-", takeBack: "-", waited: "-" },
    instruction: { text: "T", materials: "+", at: "+", from: "R:cli", by: "R:by" },
    model: "V", listWork: "V",
    research: "R:cut", state: "R:open", origin: "R:origin",
    // what it waits for, its place in the queue, what was settled on it: the research's that hands it over
    parkedUntil: "-", parkedReason: "-", parkedFor: "-", postponed: "-", putOff: "-", tried: "-", heldBy: "-", heldFrom: "-", waitingOn: "-", awaits: "-", awaitsCheck: "-",
    awaitsPermission: "-", awaitsBrowser: "-", wait: "-", taken: "-", sent: "-", splitFrom: "-", auditFix: "-", auditKept: "-", wholeFix: "-", produced: "-",
    helps: "-", queueAt: "-", droppedBy: "-", asked: "-", retried: "-", proposal: "-", shorterNote: "-", handed: "-", handovers: "-", undone: "-",
    review: "-", reviewKept: "-", reviewDone: "-", reviewNoted: "-", reviewDropped: "-", listAdded: "-",
  } satisfies Fields<Task>,
  conflict: {
    ...BASE, fact: "+", subject: "D", state: "+", decidedAt: "+", decidedBy: "+", primary: "D", title: "T", resolution: "T", reasoning: "T", notes: NOTE,
    parents: { child: "D!", from: "D!", partners: "D!", to: "D!", at: "+" },
    claims: { source: "D", value: "T", note: "T", text: "T", sent: { input: "V", client: "-" } },
    edit: "V", gone: "V", along: "V", alongBack: "V", older: "V", proposal: "V", leftToAgent: "V", taken: "V", review: "V", weighed: "-",
    decidedIn: "-", decidedVia: "-",
  } satisfies Fields<Conflict>,
  hypothesis: {
    ...BASE, subject: "D", state: "+", chosen: "+", decidedAt: "+", decidedBy: "+", question: "T", variants: VARIANT, decision: "T", notes: NOTE,
    previous: "V", leftOpen: "V", proposal: "V", wrote: "V", moveKept: "V", house: "V",
    decidedByAgent: "-", decidedIn: "-", decidedVia: "-", movedSeen: "-",
  } satisfies Fields<Hypothesis>,
  lesson: { ...BASE, scope: "+", target: "+", rule: "T", detail: "T", notes: NOTE } satisfies Fields<Lesson>,
  input: {
    ...BASE, sha: "+", size: "+", mime: "+", kind: "+", date: "T", materialKind: "+", orient: "+",
    source: "D", persons: "D", families: "D", links: MEDIA_LINK, houses: "D",
    name: "N", text: "W", title: "T", notes: NOTE,
    file: "R:storedInput", state: "R:processed",
    // `from` is who gave it: a living relative, mostly
    from: "V", imported: "V", batch: "V", declined: "V", declinedHouses: "V", sorted: "V", read: "V", hidden: "V", origin: "V", working: "V",
    titled: "V", list: "V", witness: "V", ownResearch: "V", noSort: "V", regions: "V", regionsProposed: "V", cited: "V",
    path: "-",
  } satisfies Fields<Input>,
  session: {
    ...BASE, task: "V", research: "V", state: "V", started: "V", ended: "V", summary: "V", next: "V",
    runner: "-", worker: "-", agent: "-", model: "-", effort: "-", device: "-", strom: "-", from: "-", endedBy: "-", unsaved: "-", metrics: "-", notes: "-",
  } satisfies Fields<Session>,
  media: {
    ...BASE, sha: "+", mime: "+", size: "+", width: "+", height: "+", recordset: "+", image: "+", part: REGION, page: "W", accessed: "+",
    entries: { from: "+", to: "+" }, fetched: { connector: "+", book: "+", via: "+" }, notes: NOTE,
    file: "R:stored", url: "U",
    from: "V", list: "V", renumbered: "V",
  } satisfies Fields<Media>,
  house: {
    ...BASE, place: "+", house: "+", town: "+", name: "T", text: "T", story: STORY, notes: NOTE,
    numbers: { ...ITEM, number: "T", from: "T", to: "T", certainty: "+", sources: HOUSE_SOURCE, text: "T", proposed: "V", confirmed: "V", notSame: "V" },
    location: { lat: "+", lon: "+", how: "+", certainty: "+", sources: HOUSE_SOURCE, origin: "+", confirmed: "V", confirmedPoint: "V" },
    timeline: { ...ITEM, date: "T", kind: "+", text: "T", certainty: "+", sources: HOUSE_SOURCE, material: "+" },
    holders: { ...DWELLER, how: "+" },
    residents: { ...DWELLER, role: "+" },
    unknown: { ...ITEM, text: "T", question: "T", about: "+", against: "+", source: "D", years: { from: "+", to: "+" }, reads: { at: "+", from: "+", to: "+", found: "+", text: "T", task: "R:cut", source: "D", page: "W" }, settled: { at: "+", by: "+" } },
    maps: { ...ITEM, kind: "+", url: "U", manual: "+", sheet: "T", label: "T", layer: "T" },
    passed: { ...ITEM, what: "T", source: "D", url: "U", found: "+", checklist: "+", range: { extent: "+", years: "T", pages: "T" }, of: "+", left: "+", unavailable: "+", task: "-" },
    manual: { ...ITEM, what: "T", url: "U", why: "T" },
    archiveOnly: { ...ITEM, archive: "T", fond: "T", signature: "T", what: "T", url: "U" },
    fieldNames: { ...ITEM, name: "T", kind: "+", lat: "+", lon: "+", house: "+", url: "U", source: "D" },
    streets: { ...ITEM, name: "T", was: "T", from: "T", renumbered: "T", text: "T", url: "U", source: "D" },
    regions: {
      ...ITEM, key: "+", name: "T", country: "+", names: "T", was: "+", done: "+", base: "+", used: "+",
      gaps: "-",
      sources: { ...ITEM, kind: "+", what: "T", url: "U", years: "T", by: "+", opened: "+", of: "+", none: "+", found: "+", gone: "+", failed: "+", added: "+", ids: "+", why: "T", off: { at: "+", by: "+", why: "T" } },
    },
    nameBy: "V", look: "V", lookCheck: "V", pictureSearch: "V", locationSearch: "V", pictures: "V", sensitive: "V", byUser: "V", same: "V",
    notSameAs: "V", hideLocation: "V", reveal: "V", window: "V", done: "V",
  } satisfies Fields<House>,
} as const satisfies Record<RecordType, Table>;

/** The words in what goes whole (`V`): never a link, whatever they look like. */
const WORDS: ReadonlySet<string> = new Set(["text", "title", "reason", "why", "verifiedWhy", "checkWhy", "decision", "name", "given", "surname", "note", "value", "xref", "shows", "license", "credit"]);

/** The rule of a field inside what `rule` is of. */
export function ruleIn(rule: Rule | Table | undefined, field: string, value: unknown): Rule | Table | undefined {
  const of = typeof rule === "object" ? (Object.hasOwn(rule, field) ? rule[field] : undefined) : rule;
  return of === "V" && WORDS.has(field) && [value].flat().every((x) => typeof x === "string") ? "T" : of;
}

/** The settings of a research: its language; the rest is set there anew or is the other's own. The caller writes them. */
export const TREE_FIELDS = {
  lang: "+",
  schema: "R:cut", id: "R:cut", name: "R:cut", created: "R:cut", createdWith: "R:cut", mainPerson: "R:cut", stories: "R:cut", houses: "R:cut",
  experimentsHistory: "R:cut", experimentsHistoryPlaces: "R:cut", experimentsPlaceHistory: "R:cut",
  mode: "-", demo: "-", migratedWith: "-", agent: "-", models: "-", briefBudget: "-", gedcomFor: "-", gedcomLiving: "-", stromVersion: "-",
  runMinutes: "-", webPerHost: "-", readParallel: "-", queueStrategy: "-", queueOffLine: "-", queueOffLineShare: "-", queueSuggestLines: "-",
  queueSuggestTasks: "-", queueSuggestPersons: "-", queueSuggestAgainDays: "-", booksMinTasks: "-", syncImportAsk: "-", searchAgeMargin: "-",
  queueSameBook: "-", experimentsHistoryPace: "-", experimentsHistoryMode: "-", historyKinds: "-", census: "-", excerptsQuality: "-",
  excerptsFor: "-", excerptsMb: "-", settled: "-", fixes: "-", handover: "-",
} as const satisfies Fields<TreeConfig>;

// ---------------------------------------------------------------------------------------------------------- the living

/** For whom the records are: another person, or the person's own computer. */
export type Audience = "other" | "own";

/** Who is living and what names them, for the records of one research (livingIn). */
export interface Living {
  ids: ReadonlySet<string>;
  /** The families, conflicts and hypotheses about a living person: whom of the living. */
  about: ReadonlyMap<string, readonly string[]>;
  /** The sources only the living cite: they go with none. */
  sources: ReadonlySet<string>;
  /** What stands for a living person ("Living person", in the research's language). */
  label: string;
  /** The tree's ID: never in a text. */
  tree?: string;
  scrub?: Pick<TextScrub, "free" | "record">;
  /** The years the facts of a living person and of their marriages say. */
  years?: ReadonlyMap<string, ReadonlySet<string>>;
  /** Whom of the living a task handed over is about: their years stay here wherever a text says them, not beside their name alone. */
  asked?: readonly string[];
  /** The whole names of the living written together, folded (jitkalhotakova), none of them a dead person's. */
  together: readonly string[];
}

export const OFF = (r: { retracted?: unknown; mergedInto?: unknown }): boolean => !!r.retracted || !!r.mergedInto;
const PERSON_IDS = /(?<![\p{L}\p{M}\p{N}])P\d{4,}(?![\p{L}\p{M}\p{N}])/gu;
const SOURCE_ID = /^S\d{4,}$/;
const YEAR = /(?<!\d)\d{4}(?!\d)/gu;

/**
 * The living of a research, of all its records (never a part: a living person outside it is named in its texts too) and
 * the IDs of the people judged living (gedcom/privacy.ts livingOf, on the whole tree). A purely computed answer.
 */
export function livingIn(records: Iterable<AnyRecord>, ids: ReadonlySet<string>, o: { label: string; tree?: string }): Living {
  const all = [...records].filter((r) => !OFF(r));
  const families = new Map(all.filter((r): r is Family => r.type === "family").map((f) => [f.id, f]));
  const about = new Map<string, readonly string[]>();
  const livingOf = (list: readonly (string | undefined)[]): string[] =>
    [...new Set(list.flatMap((id) => (id === undefined ? [] : id.startsWith("F") ? (families.get(id)?.partners ?? []) : [id])))].filter((id) => ids.has(id));
  const say = (id: string, people: string[]) => people.length && about.set(id, people);
  for (const f of families.values()) say(f.id, livingOf(f.partners));
  for (const r of all) {
    if (r.type === "conflict") say(r.id, livingOf(r.subject));
    if (r.type !== "hypothesis") continue;
    // whom it would connect; while no variant says it, whom its words name (core/directions.ts hypothesisPeople)
    const links = r.variants.flatMap((v) => v.links ?? []);
    const named = links.length
      ? links.flatMap((l) => (l.kind === "child" ? [l.person, l.family, ...(l.parents ?? [])] : l.persons))
      : [r.question, ...r.variants.map((v) => v.claim)].flatMap((t) => t.match(PERSON_IDS) ?? []);
    say(r.id, livingOf([...r.subject, ...named]));
  }

  const cited = { living: new Set<string>(), others: new Set<string>() };
  for (const r of all) {
    if (r.type === "person" || r.type === "family" || r.type === "conflict" || r.type === "hypothesis" || r.type === "house")
      citedBy(r, ids.has(r.id) || about.has(r.id) ? cited.living : cited.others);
  }

  const years = new Map<string, Set<string>>();
  const yearsIn = (id: string, events: readonly { date?: string }[]) => {
    if (!ids.has(id)) return;
    const of = years.get(id) ?? new Set<string>();
    for (const e of events) for (const y of e.date?.match(YEAR) ?? []) of.add(y);
    if (of.size) years.set(id, of);
  };
  for (const r of all) {
    if (r.type === "person") yearsIn(r.id, r.events);
    else if (r.type === "family") for (const p of r.partners) if (p) yearsIn(p, r.events);
  }

  const people = all.filter((r): r is Person => r.type === "person").map(namedPerson);
  addPartners(new Map(people.map((p) => [p.id, p])), [...families.values()].map((f) => f.partners));
  const hidden = people.filter((p) => ids.has(p.id));
  const kept = people.filter((p) => !ids.has(p.id));
  const whole = (list: readonly NamedPerson[]) => new Set(list.flatMap(togetherOf));
  const dead = whole(kept);
  // the words of a record are read as closely as what someone wrote (a protected file leaves a short name and a nickname
  // in them): here they go to one person who may know whose they are
  const naming = (to: string) => livingTextScrub(hidden.map((p) => ({ ...p, to, number: to })), kept)?.free;
  const free = naming(o.label);
  const record = naming(`[${o.label}]`);
  return {
    ids, about, label: o.label, years,
    sources: new Set([...cited.living].filter((s) => !cited.others.has(s))),
    together: [...whole(hidden)].filter((n) => !dead.has(n)),
    ...(o.tree ? { tree: o.tree } : {}),
    ...(free && record ? { scrub: { free, record } } : {}),
  };
}

/** The sources a record stands on (what was taken back or never cited is none). */
export function citedBy(v: unknown, out: { add: (id: string) => unknown }): void {
  if (typeof v === "string") return void (SOURCE_ID.test(v) && out.add(v));
  if (Array.isArray(v)) return v.forEach((x) => citedBy(x, out));
  if (!v || typeof v !== "object" || (v as { retracted?: unknown }).retracted) return;
  for (const [k, x] of Object.entries(v)) if (k !== "uncited" && k !== "was" && !k.startsWith("retracted")) citedBy(x, out);
}

/** A person with every name they go by, those taken back too, as the texts of a protected file know them. */
export function namedPerson(p: Person): NamedPerson {
  const names = [...p.names, ...(p.retractedNames ?? [])].map((n): TextName => ({ given: n.given, surname: n.surname, ...(n.kind === "alias" || n.kind === "religious" ? { other: true } : {}) }));
  markNicknames(names);
  return { id: p.id, sex: p.sex, names };
}

/** A person's whole names as a file's name may run them together, folded: given names and surname, either first. */
function togetherOf(p: NamedPerson): string[] {
  const surnames = p.names.flatMap((n) => wordsOf(n.surname)).map(foldWord);
  return p.names.flatMap((n) => wordsOf(n.given)).map(foldWord).flatMap((g) => surnames.flatMap((s) => (s === g ? [] : [g + s, s + g])));
}

// ------------------------------------------------------------------------------------------------------------ the texts

/** What stands for what does not go. */
const LEFT_OUT = "[…]";

const ADDRESS = /(?:https?|ftp|file|strom[a-z+.-]*):\/\/[^\s<>"„“”]+/giu;
/** What opens as anything but a page: javascript:, data:, mailto: (host:8080 is none of them). */
const NO_PAGE = /^\s*(?!https?:|ftp:)[a-z][a-z\d+-]*:(?!\d)/iu;
const THIS_NETWORK = /^[a-z][a-z+.-]*:\/\/(?:localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[[0-9a-f:]*\]|10(?:\.\d+){3}|192\.168(?:\.\d+){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d+){2}|169\.254(?:\.\d+){2}|[^/?#:]+\.(?:local|lan))(?=[:/?#]|$)/iu;
/** The parameters of an address that sign someone in (compared without case, - and _). */
const SIGNS_IN = /^(?:(?:j|php|asp|aspnet)?sess(?:ion)?(?:id|key|token)?|aspsessionid.*|sid|cfid|cftoken|(?:access|id|refresh|auth|csrf|xsrf)?token|auth|authorization|apikey|secret|password|passwd|pwd|pass|login|user(?:name|id)?|e?mail|ticket|jwt|sig|signature|xamz.*)$/iu;

/** An address without a login and a session; none: it is of this computer, or a link that opens strom. */
function cleanAddress(url: string): string | undefined {
  if (!/^(?:https?|ftp):/iu.test(url)) return undefined;
  const open = url.replace(/^([a-z]+:\/\/)[^/?#]*@/iu, "$1");
  if (THIS_NETWORK.test(open)) return undefined;
  const signs = (name: string, value: string) => SIGNS_IN.test(name.replace(/[-_.]/gu, "")) || (/^key$/iu.test(name) && value.length >= 20);
  return open
    .replace(/([?&;#])([^=&;?#/]+)=([^&;?#/]*)/gu, (all, sep: string, name: string, value: string) => (signs(name, value) ? (sep === "?" || sep === "#" ? sep : "") : all))
    .replace(/([?#])[&;]+/gu, "$1")
    .replace(/\?(?=#|$)|#$/gu, "")
    .replace(/\?$/u, "");
}

const PICTURES = "jpe?g|png|gif|webp|tiff?|heic|bmp|pdf|docx?|odt|rtf|txt|md|html?|json|csv|xlsx?|ged|zip|mp[34]|m4a|wav|mov";
/** A path of the disk: a home, a volume, a drive, a share — its folders with spaces too, to the file's ending. */
const SEGMENT = "[^\\s/\\\\\"'<>|]+(?: [^\\s/\\\\\"'<>|]+){0,3}";
const REST = `(?:${SEGMENT}[/\\\\])*(?:${SEGMENT}\\.(?:${PICTURES})(?![\\p{L}\\p{N}])|[^\\s/\\\\"'<>|,;)]*)`;
const PATH = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}/\\\\:.~_-])(?:~[/\\\\]|/(?:Users|home|root|Volumes|private|tmp|var|mnt|media|opt|etc|srv)/|[A-Za-z]:[/\\\\]|\\\\\\\\(?=[^\\s\\\\]+\\\\))${REST}`,
  "gu",
);
const SECRETS: readonly [RegExp, string][] = [
  [/-----BEGIN [A-Z ]+-----[\s\S]*?(?:-----END [A-Z ]+-----|$)/gu, LEFT_OUT],
  [/(?<![\p{L}\p{N}])(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/\S*)?/giu, LEFT_OUT],
  [/(?<![\p{L}\p{N}])(?:sk|pk|rk)[-_][\w-]{16,}|(?<![\p{L}\p{N}])(?:gh[pousr]_|github_pat_|npm_|xox[a-z]-|glpat-|AKIA|AIza)[\w-]{12,}|(?<![\p{L}\p{N}])eyJ[\w-]+\.[\w-]+(?:\.[\w-]+)?/gu, LEFT_OUT],
  [/(?<![\p{L}\p{M}\p{N}])((?:password|passwd|pwd|passwort|kennwort|heslo|hasło|token|secret|api[ _-]?key)\p{Zs}*[:=]\p{Zs}*|bearer\p{Zs}+)(?!\[…\])[^\s,;]+/giu, `$1${LEFT_OUT}`],
];
/** A key or a token as such: letters and digits in one long run, no word and no number of a record. */
const LONG_RUN = /(?<![\p{L}\p{N}_-])(?:(?=[A-Za-z]*[0-9])(?=[0-9]*[A-Za-z])[A-Za-z0-9]{32,}|(?=[\w-]*[0-9])(?=[\w-]*[a-z])(?=[\w-]*[A-Z])[\w-]{40,})(?![\p{L}\p{N}_-])/gu;
const EMAIL = /[\p{L}\p{M}\p{N}._%+'-]+@[\p{L}\p{M}\p{N}-]+(?:\.[\p{L}\p{M}\p{N}-]+)+/gu;
const FILE_NAME = new RegExp(`[\\p{L}\\p{M}\\p{N}][\\p{L}\\p{M}\\p{N}_.-]*\\.(?:${PICTURES})(?![\\p{L}\\p{N}])`, "giu");

interface Reader extends Living {
  other: boolean;
}

/** A text without what is of this computer: paths, keys, addresses here, the tree's ID; e-mails for another person. */
function plain(text: string, cx: Reader, oneWord = true): string {
  let out = "";
  let from = 0;
  const words = (s: string) => {
    for (const [re, to] of SECRETS) s = s.replace(re, to);
    return (oneWord || /\s/u.test(text) ? s.replace(LONG_RUN, LEFT_OUT) : s).replace(PATH, LEFT_OUT);
  };
  for (const m of text.matchAll(ADDRESS)) {
    const url = cleanAddress(m[0]);
    out += words(text.slice(from, m.index)) + (url === undefined || (cx.other && namesLiving(decoded(url), cx)) ? LEFT_OUT : url);
    from = m.index + m[0].length;
  }
  out += words(text.slice(from));
  if (cx.tree) out = out.replace(new RegExp(cx.tree.replace(/[^\p{L}\p{N}]/gu, "[-]?"), "giu"), LEFT_OUT);
  return cx.other ? out.replace(EMAIL, LEFT_OUT) : out;
}

function decoded(url: string): string {
  try {
    return decodeURIComponent(url.replace(/\+/gu, " "));
  } catch {
    return url;
  }
}

/** Whether a name of a file or an address names a living person: jitka-lhotakova.jpg, LhotákováJitka, jitkalhotakova1. */
function namesLiving(name: string, cx: Living): boolean {
  if (!cx.scrub) return false;
  const words = name.normalize("NFC").replace(/(\p{Ll}\p{M}*)(?=\p{Lu})/gu, "$1 ").split(/[^\p{L}\p{M}]+/gu).filter(Boolean);
  const said = words.map((w) => w.charAt(0).toLocaleUpperCase() + w.slice(1)).join(" ");
  if (cx.scrub.free(said) !== said) return true;
  return words.map(foldWord).some((w) => cx.together.some((n) => w.includes(n)));
}

/** How far from the name of a living person a year of theirs is theirs, in characters of one sentence. */
const BESIDE = 40;
/** The day and the month before a year, in figures or with the month's name; what stands after it (1990-05-03). */
const DAY_BEFORE = "(?:(?<![\\p{L}\\p{M}\\p{N}])\\d{1,2}[\\s\\u00a0]?[./-]?[\\s\\u00a0]?(?:(?:\\d{1,2}|[\\p{L}\\p{M}]{3,16})[\\s\\u00a0]?[./,-]?[\\s\\u00a0]?)?)?";
const DAY_AFTER = "(?:[-/.]\\d{1,2}(?:[-/.]\\d{1,2})?)?(?![\\p{L}\\p{N}])";

/** The dates of the living out of a text that goes: `whole`, wherever they stand; else beside who stands for them. */
function withoutYears(text: string, years: Iterable<string>, label: string, whole: boolean): string {
  const list = [...new Set(years)].join("|");
  if (!list) return text;
  const date = new RegExp(`${DAY_BEFORE}(?<![\\p{L}\\p{M}\\p{N}])(?:${list})${DAY_AFTER}`, "gu");
  const addresses = [...text.matchAll(ADDRESS)].map((m) => [m.index, m.index + m[0].length] as const);
  const near = (from: number, to: number): boolean => {
    const before = text.slice(Math.max(0, from - BESIDE - label.length), from);
    const after = text.slice(to, to + BESIDE + label.length);
    const [b, a] = [before.lastIndexOf(label), after.indexOf(label)];
    return (b >= 0 && !/[.!?;\n]\s+\p{Lu}/u.test(before.slice(b + label.length))) || (a >= 0 && !/[.!?;\n]\s/u.test(after.slice(0, a)));
  };
  return text.replace(date, (m: string, at: number) => (addresses.some(([f, t]) => at >= f && at < t) || !(whole || near(at, at + m.length)) ? m : LEFT_OUT));
}

/** A text as it goes: of the living, for another person, only what stands for them. */
function textOf(text: string, kind: "free" | "record", cx: Reader): string {
  const out = plain(text, cx);
  if (!cx.other || !cx.scrub) return out;
  const named = out.replace(FILE_NAME, (f) => (namesLiving(f.slice(0, f.lastIndexOf(".")), cx) ? LEFT_OUT : f));
  // a name as strom compares it (Given /Surname/) is one too
  const bare = named.replace(/(?<=^|\s)\/([^/\n]+)\/(?=$|[\s,.;:)])/gu, "$1");
  const clean = cx.scrub[kind](bare);
  const said = clean === bare ? cx.scrub[kind](named) : clean;
  // the words of a record stay as they were read: a year of an entry is the record's
  if (kind === "record" || !cx.years?.size) return said;
  const theirs = (cx.asked ?? []).flatMap((id) => [...(cx.years!.get(id) ?? [])]);
  const free = theirs.length ? withoutYears(said, theirs, cx.label, true) : said;
  return free.includes(cx.label) ? withoutYears(free, [...cx.years.values()].flatMap((y) => [...y]), cx.label, false) : free;
}

function storedAt(file: unknown, owner: Obj, before: string): string | undefined {
  const sha = owner.sha;
  if (typeof file !== "string" || typeof sha !== "string" || !/^[0-9a-f]{64}$/.test(sha)) return undefined;
  return `${before}media/${sha.slice(0, 2)}/${sha.slice(2, 4)}/${sha}${ending(file)}`;
}

/** The ending a file goes with: .jpg; none when it says a program or a page of the web (media.ts HANDED_EXT). */
export function ending(file: string): string {
  const ext = /\.[a-z0-9]{1,5}$/iu.exec(file)?.[0].toLowerCase() ?? "";
  return HANDED_EXT.has(ext) ? ext : "";
}

// ------------------------------------------------------------------------------------------------------ what goes out

/** What goes out of a record, and whom of the living it is about. */
export interface Outgoing<T extends AnyRecord = AnyRecord> {
  /** The record as it goes; none: nothing of it does. */
  record?: T;
  /**
   * The living people the record is about, for another person: a task about one is not refused — what goes is the
   * protected record, and the caller asks the person first (spec 201, decision 2). Empty for the person's own computer.
   */
  living: string[];
}

/**
 * A record as it goes out with a task handed over: by the rule of each field, for another person with the living
 * protected. The record given is never changed; what comes out, given again, comes out the same.
 */
export function outgoing<T extends AnyRecord>(record: T, audience: Audience, living: Living): Outgoing<T> {
  const cx: Reader = { ...living, other: audience === "other" };
  const whom = cx.other ? livingOfRecord(record, cx) : [];
  if (whom.length && record.type === "task") cx.asked = whom;
  if (OFF(record) || (cx.other && (record.type === "session" || cx.sources.has(record.id)))) return { living: whom };
  // the living themselves, and what is asked about them: a stand-in, a family's bare shape, nothing
  if (whom.length && record.type === "person") return { record: standIn(record, cx.label) as T, living: whom };
  if (whom.length && record.type === "family") return { record: familyShape(record) as T, living: whom };
  if (cx.other && (record.type === "conflict" || record.type === "hypothesis") && record.subject.some((id) => ofLiving(id, cx))) return { living: whom };
  if (cx.other && record.type === "input") {
    const of = [...(record.persons ?? []), ...(record.families ?? []), ...(record.links ?? []).map((l) => l.ref)];
    if (of.length && of.every((id) => ofLiving(id, cx))) return { living: whom };
  }

  const out = itemOf(record as unknown as Obj, FIELDS[record.type], cx)!;
  if (cx.other && record.type === "house") {
    if (record.sensitive?.length || record.hideLocation) delete out.location;
    out.timeline = (out.timeline as { id: string }[]).filter((e) => !record.sensitive?.includes(e.id));
  }
  // a date with a year of somebody living left out of it is none
  if ((record.type === "source" || record.type === "input") && out.date !== record.date) delete out.date;
  // where the images of a book are, all of it or none
  const pages = out.imagePages as RecordSet["imagePages"];
  if (pages && (!pages.page || pages.runs.some((r) => !r.at))) delete out.imagePages;
  return { record: out as unknown as T, living: whom };
}

/** The living people a record is about. */
function livingOfRecord(r: AnyRecord, cx: Living): string[] {
  const about = (id: string) => (cx.ids.has(id) ? [id] : (cx.about.get(id) ?? []));
  if (r.type === "task") return [...new Set(r.subject.flatMap(about))];
  if (r.type === "input") return [...new Set([...(r.persons ?? []), ...(r.families ?? []), ...(r.links ?? []).map((l) => l.ref)].flatMap(about))];
  return [...about(r.id)];
}

const ofLiving = (id: unknown, cx: Living): boolean => typeof id === "string" && (cx.ids.has(id) || cx.about.has(id) || cx.sources.has(id));

/** Who stands for a living person: that there is one, nothing of them. */
function standIn(p: Person, label: string): Person {
  return { id: p.id, type: "person", created: p.created, updated: p.updated, names: [{ given: label, surname: "" }], sex: p.sex, events: [], notes: [] };
}

/** A family of a living partner: who belongs to it, and whether they married or parted — no day, no place, no record. */
function familyShape(f: Family): Family {
  const bare = (kind: string) => f.events.filter((e) => e.kind === kind && !withdrawn(e as unknown as Obj)).slice(0, 1);
  return {
    id: f.id, type: "family", created: f.created, updated: f.updated,
    partners: [...f.partners],
    children: f.children.map((c) => ({ person: c.person, relation: c.relation, ...(c.relations ? { relations: { ...c.relations } } : {}) })),
    // none cites anything, so none is proven by anything
    events: ["MARR", "DIV"].flatMap(bare).map((e) => ({ id: e.id, kind: e.kind, status: "possible", citations: [] })),
    notes: [],
    ...(f.noCouple ? { noCouple: true } : {}),
    ...(f.union ? { union: f.union } : {}),
    ...(f.husb ? { husb: f.husb } : {}),
  };
}

/** An item taken back, or one only proposed or refused: said by its marks, which stay here — without them it would read as a fact. */
const withdrawn = (v: Obj): boolean => !!v.retracted || v.status === "retracted" || v.proposed === true || !!v.notSame;

/** That the item a value is in goes with it (D!). */
const GONE = Symbol("gone");

const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** An object by the rules of its fields; none: nothing of it goes. */
function itemOf(v: Obj, table: Table, cx: Reader): Obj | undefined {
  // an item about a living person, by the number or by the name alone: only what says nothing of them
  const named = v.person === undefined && typeof v.name === "string" && textOf(v.name, "free", cx) !== plain(v.name, cx);
  const about = cx.other && table.person === "D" && (named || ofLiving(v.person, cx));
  const out: Obj = {};
  for (const [key, x] of Object.entries(v)) {
    const rule = Object.hasOwn(table, key) ? table[key] : undefined;
    if (x === undefined || rule === undefined || (about && rule !== "+")) continue;
    const y = typeof rule === "string" ? valueOf(x, rule, v, cx) : insideOf(x, rule, cx);
    if (y === GONE) return undefined;
    if (y !== undefined) out[key] = y;
  }
  if (about && table.name) out.name = cx.label;
  return Object.keys(out).length || !Object.keys(v).length ? out : undefined;
}

function insideOf(v: unknown, table: Table, cx: Reader): unknown {
  if (Array.isArray(v)) return v.filter((x) => isObj(x) && !(cx.other && withdrawn(x))).flatMap((x) => itemOf(x, table, cx) ?? []);
  return isObj(v) ? itemOf(v, table, cx) : undefined;
}

function valueOf(v: unknown, rule: Rule, owner: Obj, cx: Reader): unknown {
  switch (rule) {
    case "+":
      return structuredClone(v);
    case "D":
      return known(v, cx);
    case "D!": {
      const y = known(v, cx);
      return y === undefined || (Array.isArray(y) && y.length < (v as unknown[]).length) ? GONE : y;
    }
    case "T":
      return each(v, (s) => (cx.other && ofLiving(s, cx) ? undefined : textOf(s, "free", cx)));
    case "W":
      return each(v, (s) => textOf(s, "record", cx));
    case "N":
      return each(v, (s) => fileName(s, owner, cx));
    case "U":
      return each(v, (s) => {
        if (NO_PAGE.test(s)) return undefined;
        const url = plain(s, cx);
        return url === LEFT_OUT || (cx.other && textOf(url, "free", cx) !== url) ? undefined : url;
      });
    case "V":
      return cx.other ? undefined : wholeOf(v, cx);
    case "-":
      return undefined;
    default:
      return SET[rule.slice(2) as keyof typeof SET](v, owner);
  }
}

/** A value, a list or a map by people without the living. */
function known(v: unknown, cx: Reader): unknown {
  if (!cx.other) return structuredClone(v);
  if (Array.isArray(v)) return v.filter((x) => !ofLiving(x, cx));
  if (isObj(v)) return Object.fromEntries(Object.entries(v).filter(([k]) => !ofLiving(k, cx)));
  return ofLiving(v, cx) ? undefined : v;
}

/** A text or a list of them, each by `f`; what is no text stays. */
function each(v: unknown, f: (s: string) => string | undefined): unknown {
  if (Array.isArray(v)) return v.map((x) => each(x, f)).filter((x) => x !== undefined);
  return typeof v === "string" ? f(v) : structuredClone(v);
}

/** For the person's own computer: whole, only what is of this one left out. */
function wholeOf(v: unknown, cx: Reader): unknown {
  // one word there is a value (a content's hash, a foreign ID), no text a key was written into
  if (typeof v === "string") return plain(v, cx, false);
  if (Array.isArray(v)) return v.map((x) => wholeOf(x, cx));
  return isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, wholeOf(x, cx)])) : v;
}

/** A text kept beside the records (a reader's report, a session's words): without what is of this computer. */
export function ownText(text: string, living: Living, audience: Audience = "own"): string {
  return plain(text, { ...living, other: audience === "other" });
}

/** A file's name without its folders; one that names a living person, for another: the record's ID. */
function fileName(name: string, owner: Obj, cx: Reader): string {
  const base = name.slice(Math.max(name.lastIndexOf("/"), name.lastIndexOf("\\")) + 1);
  const end = ending(base);
  const hides = cx.other && (namesLiving(end ? base.slice(0, -end.length) : base, cx) || textOf(base, "free", cx) !== base);
  return hides || !base ? `${String(owner.id)}${end}` : plain(base, cx);
}
