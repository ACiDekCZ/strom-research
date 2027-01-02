// Whose a task about nobody is (a house, a book, a source, a place, the history of a region): work of a line when it
// serves the people of that line — else of no line, and the common queue alone has it. A line's run, session, list and
// hand-over then take what is theirs, never every house and book of the tree. Judged afresh from the tree as it is,
// nothing written. A task about nobody serves a line when it is about
//   - a house one of its people lived in or held (by the house's record, or by a fact of theirs in it), with what the
//     queue does before that house: its municipality's skeleton, the sources of its region (core/houses.ts houseChain);
//   - a source or a book one of its people cites, or a book an open task of the line is to be searched in;
//   - a place where one of its people has an event: the place itself, its history, the history of its region;
//   - or when its words name one of the people or the houses of the line, by the ID or by the whole name.
// With one line alone that has not ended, every task about nobody is its: there is nobody else's it could be.

import { aboutPeople } from "./directions.ts";
import { linePeople } from "./frontier.ts";
import { houseChain, houseIndex, houseOfTask, housesOfTask, townOfTask, type HouseIndex } from "./houses.ts";
import type { AnyRecord, Conflict, Event, Family, House, Hypothesis, Input, Media, Person, Place, Research, Source, Task } from "./model.ts";
import { placeRecordOf, readPlaces, regionOfTask as historyRegionOf } from "./pastevents.ts";
import { familiesAsChild, familiesAsPartner } from "./people.ts";
import { placeOfTask } from "./placehistory.ts";
import { PLACES_IDENTIFY_ORIGIN, readPlacesFile } from "./placeid.ts";
import { personNow } from "./quality.ts";
import { appHouseKey, houseMarkers } from "./streets.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";

/** The records a text names by their IDs: persons, families, houses, sources, books, places (any script around them). */
const NAMED_ID = /(?<![\p{L}\p{M}\p{N}])[PFASBL]\d{4,}(?![\p{L}\p{M}\p{N}])/gu;
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const words = (text: string): string[] => foldText(text).match(WORD) ?? [];

/** A task whose books are the line's: not finished, not dropped. */
const AHEAD: ReadonlySet<string> = new Set(["open", "doing", "parked", "waiting"]);

/** The one line of the tree that has not ended (active or paused), when there is no other. */
export function onlyLine(tree: Tree): string | undefined {
  const open = tree.list<Research>("research").filter((r) => !r.retracted && r.state !== "done");
  return open.length === 1 ? open[0]!.id : undefined;
}

/** Sequences of folded words looked for in a text, by their first word. */
class Phrases {
  private readonly by = new Map<string, string[][]>();
  add(sequence: string[]): void {
    if (sequence.length) this.by.set(sequence[0]!, [...(this.by.get(sequence[0]!) ?? []), sequence]);
  }
  in(text: string[]): boolean {
    return text.some((w, i) => this.by.get(w)?.some((s) => s.every((x, k) => text[i + k] === x)));
  }
}

/** What the people of a line have to do with: worked out once a version of the tree, each part when first asked. */
class LineWork {
  readonly people: ReadonlySet<string>;
  private readonly tree: Tree;
  private readonly research: Research;
  private facts?: { sources: Set<string>; books: Set<string>; places: Set<string> };
  private homes?: { ids: Set<string>; keys: Set<string>; at: Set<string>; named: Phrases };
  private names?: Phrases;
  private before?: Set<string>;
  private regions?: Set<string>;
  private readonly index: () => HouseIndex;

  constructor(tree: Tree, research: Research) {
    this.tree = tree;
    this.research = research;
    this.people = new Set(linePeople(tree, research).keys());
    this.index = () => houseIndex(tree);
  }

  private persons(): Person[] {
    return [...this.people].map((id) => this.tree.get<Person>(id)).filter((p): p is Person => p?.type === "person" && !p.retracted);
  }

  /** The sources and books its people cite and the books its open tasks are to be searched in, the places of their events. */
  private cited(): NonNullable<LineWork["facts"]> {
    if (this.facts) return this.facts;
    const { tree } = this;
    const sources = new Set<string>();
    const places = new Set<string>();
    const cite = (c: readonly { source: string }[] | undefined) => c?.forEach((x) => sources.add(x.source));
    const events = (all: readonly Event[]) => {
      for (const e of all) {
        if (e.retracted) continue;
        cite(e.citations);
        if (e.place?.trim()) places.add(foldText(e.place));
      }
    };
    for (const p of this.persons()) {
      events(p.events);
      for (const n of p.names) cite(n.citations);
      for (const f of familiesAsPartner(tree, p.id)) {
        events(f.events);
        cite(f.citations);
      }
      // the record that names them the child of their parents
      for (const f of familiesAsChild(tree, p.id)) cite(f.citations);
    }
    // "Lhota čp. 12" and "Lhota, okres Horní" are in Lhota
    for (const at of [...places]) for (let i = 1; i < at.length; i++) if (at[i] === " " || at[i] === ",") places.add(at.slice(0, i));
    const books = new Set<string>();
    const book = (source: string) => {
      const s = tree.get<Source>(source);
      if (s?.type === "source" && s.recordset) books.add(s.recordset);
    };
    sources.forEach(book);
    for (const t of tree.list<Task>("task")) {
      if (t.retracted || !AHEAD.has(t.state) || !(t.research === this.research.id || aboutPeople(tree, t.subject).some((p) => this.people.has(p)))) continue;
      for (const w of t.where) if (/^B\d+$/u.test(w)) books.add(w);
    }
    return (this.facts = { sources, books, places });
  }

  /** The houses its people lived in or held: the records, the keys of the facts' houses, and how a text names them. */
  private houses(): NonNullable<LineWork["homes"]> {
    if (this.homes) return this.homes;
    const { tree } = this;
    const ids = new Set<string>();
    const keys = new Set<string>();
    const at = new Set<string>();
    const named = new Phrases();
    const index = this.index();
    const ours = (persons: Iterable<string>) => [...persons].some((p) => this.people.has(p));
    for (const h of index.houses.values()) if (ours(h.persons)) for (const k of [h.key, ...h.keys]) keys.add(k);
    for (const h of tree.list<House>("house")) {
      if (h.retracted || h.town) continue;
      const r = index.records.get(h.id);
      const facts = [...(r?.own ? [r.own] : []), ...(r?.joined ?? [])];
      if (!facts.some((x) => ours(x.persons)) && ![...h.residents, ...h.holders].some((x) => x.person && this.people.has(personNow(tree, x.person)))) continue;
      ids.add(h.id);
      if (r) keys.add(r.key);
      // its own name, when it is more than one word (one alone may be anything)
      const name = h.name ? words(h.name) : [];
      if (name.length > 1) named.add(name);
      for (const n of tree.get<Place>(h.place)?.names ?? []) at.add(`${words(n.name).join(" ")}|${appHouseKey(h.house)}`);
    }
    return (this.homes = { ids, keys, at, named });
  }

  /** Whether a text names a house of the line as a municipality and a number: "Lhota čp. 12", "Lhota, Haus Nr. 12". */
  private saysHouse(text: string): boolean {
    const markers = houseMarkers(text);
    if (!markers.length) return false;
    const { at } = this.houses();
    if (!at.size) return false;
    return markers.some((m) => {
      const number = /^[\s.]*(\p{N}+(?:\/\p{N}+)?\p{L}?)(?![\p{L}\p{M}\p{N}])/u.exec(text.slice(m.end))?.[1];
      if (!number) return false;
      const before = words(text.slice(0, m.start)).slice(-6);
      return before.some((_, i) => at.has(`${before.slice(i).join(" ")}|${appHouseKey(number)}`));
    });
  }

  /** Whether a text says the whole name of one of its people (given and surname, in either order), or a house's own. */
  private saysName(text: string): boolean {
    if (!this.names) {
      this.names = new Phrases();
      for (const p of this.persons())
        for (const n of p.names) {
          const given = words(n.given ?? "");
          const surname = words(n.surname ?? "");
          if (!given.length || !surname.length) continue;
          this.names.add([...given, ...surname]);
          this.names.add([...surname, ...given]);
        }
    }
    const said = words(text);
    return this.names.in(said) || this.houses().named.in(said);
  }

  private hasPlace(id: string): boolean {
    const p = this.tree.get<Place>(id);
    return p?.type === "place" && p.names.some((n) => this.cited().places.has(foldText(n.name)));
  }

  private hasRegion(region: string): boolean {
    if (!this.regions) {
      this.regions = new Set();
      const recordOf = placeRecordOf(this.tree.list<Place>("place"));
      for (const [key, m] of Object.entries(readPlaces(this.tree))) {
        const record = recordOf(key);
        if (this.cited().places.has(foldText(key)) || (record !== undefined && this.hasPlace(record))) for (const r of m.regions) this.regions.add(r.id);
      }
    }
    return this.regions.has(region);
  }

  /** Whether a record is the line's: one of its people or their couples, their house, source, book, place. */
  private hasRecord(id: string, deep = true): boolean {
    const r = this.tree.get<AnyRecord>(id);
    switch (r?.type) {
      case "person":
        return this.people.has(personNow(this.tree, id));
      case "family":
        return (r as Family).partners.some((p) => this.people.has(p));
      case "house":
        return (r as House).town ? this.hasPlace((r as House).place) : this.houses().ids.has(id);
      case "source": {
        const book = (r as Source).recordset;
        return this.cited().sources.has(id) || (!!book && this.cited().books.has(book));
      }
      case "recordset":
        return this.cited().books.has(id);
      case "place":
        return this.hasPlace(id);
      case "media":
        return !!(r as Media).recordset && this.cited().books.has((r as Media).recordset!);
      case "input":
        return !!(r as Input).persons?.some((p) => this.people.has(personNow(this.tree, p))) || (!!(r as Input).source && this.hasRecord((r as Input).source!));
      // a question about records: theirs
      case "conflict":
      case "hypothesis":
        return deep && (r as Conflict | Hypothesis).subject.some((s) => this.hasRecord(s, false));
      default:
        return false;
    }
  }

  /** What the queue does before the houses of the line: held back while it is alive, they would never come without it. */
  private isBefore(t: Task): boolean {
    if (!this.before) {
      const chain = houseChain(this.tree);
      this.before = new Set();
      const add = (x: Task) => {
        for (const y of chain(x))
          if (!this.before!.has(y.id)) {
            this.before!.add(y.id);
            add(y);
          }
      };
      for (const x of this.tree.list<Task>("task")) if (!x.retracted && AHEAD.has(x.state) && houseOfTask(x) !== undefined && this.ofHouse(x)) add(x);
    }
    return this.before.has(t.id);
  }

  private ofHouse(t: Task): boolean {
    return housesOfTask(t).some((h) => this.houses().ids.has(h) || this.houses().keys.has(h));
  }

  /** Whether a task about nobody (none of its subjects a person or a couple) and of no line serves this one. */
  serves(t: Task): boolean {
    if ([...t.subject, ...t.where, ...(t.houses ?? [])].some((id) => this.hasRecord(id)) || this.ofHouse(t)) return true;
    const place = placeOfTask(t) ?? townOfTask(t);
    if (place && this.hasPlace(place)) return true;
    const region = historyRegionOf(t);
    if (region && this.hasRegion(region)) return true;
    // the places waiting to be identified or put into regions: some of them where its people were
    if (t.origin === PLACES_IDENTIFY_ORIGIN && Object.values(readPlacesFile(this.tree).queue).some((q) => this.cited().places.has(foldText(q.form)))) return true;
    if (t.where.some((w) => this.cited().places.has(foldText(w)))) return true;
    const text = [t.what, ...t.where, t.why, t.doneWhen].join("\n");
    if ((`${t.what}\n${t.where.join("\n")}`.match(NAMED_ID) ?? []).some((id) => this.hasRecord(id))) return true;
    // whom or which house the reasons name counts too; a book or a source there is only what the task came from
    if ((text.match(NAMED_ID) ?? []).some((id) => /^[PFA]/u.test(id) && this.hasRecord(id))) return true;
    return this.saysName(text) || this.saysHouse(text) || this.isBefore(t);
  }
}

const works = new WeakMap<Tree, { version: number; of: Map<string, LineWork> }>();

/** Whether a task about nobody and of no line is work of this line (above); its people are worked out once a version of the tree. */
export function servesLine(tree: Tree, research: Research): (t: Task) => boolean {
  let had = works.get(tree);
  if (had?.version !== tree.version) works.set(tree, (had = { version: tree.version, of: new Map() }));
  let work = had.of.get(research.id);
  if (!work) had.of.set(research.id, (work = new LineWork(tree, research)));
  const w = work;
  return (t) => w.serves(t);
}
