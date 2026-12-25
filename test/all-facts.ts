// A made-up research with every kind of fact it can write, each in every shape it can have (a value with a name and
// without, a place, a house, an age, a cause, a note, people named at it, a date of each form), one fact a person (one a
// couple): what the Strom app makes of each on the way there and back is seen fact by fact. Every fact given by a record.

import { execFileSync } from "node:child_process";
import { World } from "./helpers.ts";
import { Tree } from "../src/core/tree.ts";
import { exportGedcom } from "../src/gedcom/export.ts";
import type { Event, Family, Name, Person } from "../src/core/model.ts";
import { validateRecord } from "../src/core/validate.ts";

/** The kinds of a person and of a couple: those the research names, and those an import of a family tree brings. */
export const PERSON_KINDS = ["BIRT", "CHR", "BAPM", "CHRA", "DEAT", "BURI", "CREM", "ADOP", "GRAD", "RETI", "OCCU", "RESI", "EDUC", "RELI", "EMIG", "IMMI", "NATU", "CENS", "PROB", "WILL", "CONF", "FCOM", "ORDN", "NATI", "TITL", "MILI", "EVEN", "FACT", "BLES", "CAST", "DSCR", "IDNO", "PROP", "BARM"];
export const COUPLE_KINDS = ["MARR", "MARB", "MARC", "MARL", "MARS", "ANUL", "DIVF", "DIV", "ENGA", "CENS", "RESI", "EVEN", "FACT"];

type Shape = Partial<Event> & { as: string };
const VALUE = "Zdědil grunt po otci.";
/** What a fact can say, in every company that matters. */
const SHAPES: Shape[] = [
  { as: "value", value: VALUE },
  { as: "value-at", value: VALUE, date: "1840", place: "Lhota" },
  { as: "label", label: "Jmenování" },
  { as: "label-at", label: "Jmenování", date: "1840", place: "Lhota" },
  { as: "both", label: "Jmenování", value: VALUE },
  { as: "both-at", label: "Jmenování", value: VALUE, date: "4 MAR 1840", place: "Lhota, Čechy" },
  { as: "date", date: "ABT 1840" },
  { as: "place", place: "Lhota" },
  { as: "all", label: "Jmenování", value: VALUE, date: "BET 1838 AND 1841", place: "Lhota", house: "13", cause: "souchotiny", age: "27y 3m", note: "Dle matriky.\nPsáno německy.", participants: [{ name: "Matěj Lhotecký", role: "witness" }, { role: "godparent", name: "Eva Lhotská", note: "teta" }] },
  { as: "value-note", value: VALUE, date: "1840", note: "Dle matriky." },
  { as: "long", value: `${"Zdědil grunt po otci a vyplatil sourozence. ".repeat(8)}Konec.`, date: "1840" },
  { as: "house", place: "Lhota", house: "Dlouhá 12", date: "AFT 1840" },
  { as: "period", date: "FROM 1839 TO 1845", value: VALUE },
];
const DATES = ["1840", "MAR 1840", "4 MAR 1840", "ABT MAR 1840", "CAL 1840", "EST 1840", "BEF 4 MAR 1840", "AFT 1840", "BET 4 MAR 1840 AND 1841", "FROM 1839 TO 1845", "FROM 1839", "TO 1845", "0987"];
const AGES = ["27y", "27y 3m", "0y 2m 26d", "3d", "INFANT", "STILLBORN", "CHILD", "<1y", ">70y"];
const NAMES: Name[][] = [
  [{ given: "Jan", surname: "Lhoták", prefix: "Ing.", suffix: "ml." }],
  [{ given: "Anna", surname: "Lhotáková" }, { given: "Anna", surname: "Dvorská", kind: "married" }, { given: "Andulka", surname: "", kind: "alias" }],
  [{ given: "", surname: "Lhotský" }],
  [{ given: "Božena", surname: "" }],
  [{ given: "Josef", surname: "Lhoták" }, { given: "František", surname: "Lhoták", kind: "religious" }],
];

export interface AllFacts {
  w: World;
  /** Which fact each of the research's is, for a message: "EVEN value". */
  what: Map<string, string>;
}

/** The research. */
export async function allFacts(): Promise<AllFacts> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["source", "add", "Matrika Lhota 1812", "--kind", "birth", "--date", "1812", "--transcript", "Josef, syn Jana Lhotáka."]); // S0001
  const what = new Map<string, string>();
  const tree = open(w);
  tree.withTreeLock(() => {
    const now = "2026-12-01T10:00:00.000Z";
    const fact = (kind: string, s: Partial<Event>): Event => ({ id: tree.allocate("E"), kind, ...s, status: "proven", citations: [{ source: "S0001", locator: "fol. 3" }] }) as Event;
    let n = 0;
    const person = (names: Name[], events: Event[], sex = "M") => {
      const id = tree.allocate("P");
      tree.put({ id, type: "person", created: now, updated: now, names: names.map((x) => ({ ...x, status: "proven", citations: [{ source: "S0001" }] })), sex, events, notes: [] } as unknown as Person, { op: "person.add", targets: [id], summary: `+${id}` });
      return id;
    };
    const next = (): Name[] => [{ given: `Osoba${++n}`, surname: "Lhoták" }];
    const shaped = (kind: string, s: Shape) => {
      const { as, ...rest } = s;
      const e = fact(kind, rest);
      what.set(e.id, `${kind} ${as}`);
      return e;
    };
    // a shape the research itself refuses (an occupation of no value) is none of its facts
    const takes = (kind: string, s: Shape) => {
      const { as: _as, ...rest } = s;
      const e = { id: "E0001", kind, ...rest, status: "proven", citations: [{ source: "S0001" }] };
      return !validateRecord({ id: "P0001", type: "person", created: now, updated: now, names: [{ given: "Jan", surname: "Lhoták", status: "proven", citations: [{ source: "S0001" }] }], sex: "M", events: [e], notes: [] } as unknown as Person).length;
    };
    for (const kind of PERSON_KINDS) for (const s of SHAPES) if (takes(kind, s)) person(next(), [shaped(kind, s)]);
    for (const date of DATES) for (const kind of ["BIRT", "OCCU", "EVEN"]) person(next(), [shaped(kind, { as: `date ${date}`, date, ...(kind === "BIRT" ? {} : { value: VALUE }) })]);
    for (const age of AGES) for (const kind of ["DEAT", "EVEN"]) person(next(), [shaped(kind, { as: `age ${age}`, date: "1840", age, ...(kind === "EVEN" ? { label: "Nemoc" } : {}) })]);
    for (const names of NAMES) person(names, [shaped("BIRT", { as: "of a name", date: "1812", place: "Lhota" })], names[0]!.given === "Jan" || names[0]!.given === "Josef" ? "M" : "F");
    // facts of one kind and one day beside each other, told apart by their words alone
    person(next(), [shaped("EVEN", { as: "twin 1", value: "Koupil pole.", date: "1840", place: "Lhota" }), shaped("EVEN", { as: "twin 2", value: "Prodal louku.", date: "1840", place: "Lhota" }), shaped("EVEN", { as: "twin 3", label: "Koupil pole.", date: "1840", place: "Lhota" })]);
    for (const kind of COUPLE_KINDS)
      for (const s of SHAPES) {
        if (!takes(kind, s)) continue;
        const [a, b] = [person(next(), []), person(next(), [], "F")];
        const { age, ...rest } = s;
        const id = tree.allocate("F");
        const e = shaped(kind, { ...rest, ...(age ? { ages: { [a]: age, [b]: "24y" } } : {}) });
        tree.put({ id, type: "family", created: now, updated: now, partners: [a, b], children: [], events: [e], notes: [] } as unknown as Family, { op: "family.add", targets: [id], summary: `+${id}` });
      }
    tree.commit("all facts");
  });
  return { w, what };
}

export const open = (w: World): Tree => {
  const t = Tree.open(w.cwd, w.env);
  t.personWrites = true;
  return t;
};
export const headOf = (w: World): string => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();

/** The research as an app of today is given it. */
export const givenTo = (w: World): string => exportGedcom(open(w), { for: "strom", head: headOf(w), verify: new Map(), coupleResi: true, noCouple: true, titles: true, readings: true, sourceFields: true, mainCitations: true, factStatus: true } as never).text;
