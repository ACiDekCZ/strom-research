// What goes out with a task handed over (core/handfields.ts, spec 201 K1.3): every field of core/model.ts has its rule
// (the types read from the source, so that a new field fails here), and what comes out names no living person nor says
// anything of this computer — of a record of each type with every text of it poisoned, and of records as they are.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { FIELDS, TREE_FIELDS, livingIn, outgoing, type Living, type Rule, type Table } from "../../src/core/handfields.ts";
import type { AnyRecord, Conflict, Event, Family, House, Hypothesis, Input, Media, Person, RecordSet, Research, Source, Task } from "../../src/core/model.ts";
import { validateRecord } from "../../src/core/validate.ts";

// ------------------------------------------------------------------------------------------------- the model, as read

interface Model {
  interfaces: Map<string, { bases: string[]; body: string }>;
  aliases: Map<string, string>;
}

const OPEN = "{[(<";
const CLOSE = "}])>";

/** Cuts a piece of source at a separator outside every bracket and string. */
function cut(s: string, at: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  let quote = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (quote) quote = c === quote ? "" : quote;
    else if (c === '"') quote = c;
    else if (OPEN.includes(c)) depth++;
    else if (CLOSE.includes(c)) depth--;
    else if (c === at && !depth) {
      out.push(s.slice(from, i));
      from = i + 1;
    }
  }
  return [...out, s.slice(from)].map((x) => x.trim()).filter(Boolean);
}

function closing(s: string, at: number): number {
  let depth = 0;
  for (let i = at; i < s.length; i++) {
    if (s[i] === "{") depth++;
    if (s[i] === "}" && !--depth) return i;
  }
  throw new Error("no end of a type");
}

function readModel(source: string): Model {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
  const interfaces: Model["interfaces"] = new Map();
  for (const m of text.matchAll(/^export interface (\w+)(?:<[^{]*?>)?(?: extends ([^{]+))? \{/gm)) {
    const start = m.index + m[0].length - 1;
    interfaces.set(m[1]!, { bases: cut(m[2] ?? "", ","), body: text.slice(start + 1, closing(text, start)) });
  }
  const aliases = new Map([...text.matchAll(/^export type (\w+)(?:<.*?>)? =\s*/gm)].map((m) => [m[1]!, cut(text.slice(m.index + m[0].length), ";")[0]!]));
  return { interfaces, aliases };
}

/** The fields of a type, each with its type; none: a plain value (or a map of them). Throws for what it cannot read. */
function fieldsOf(model: Model, type: string): Map<string, string> | undefined {
  const t = type.trim().replace(/^readonly /, "");
  const merge = (parts: string[]) => {
    const all = parts.map((p) => fieldsOf(model, p)).filter((x) => x !== undefined);
    if (!all.length) return undefined;
    const out = new Map<string, string>();
    for (const [k, v] of all.flatMap((m) => [...m])) out.set(k, out.has(k) && out.get(k) !== v ? `${out.get(k)} | ${v}` : v);
    return out;
  };
  const union = cut(t, "|");
  if (union.length > 1 || t.startsWith("|")) return merge(union);
  const both = cut(t, "&");
  if (both.length > 1) return merge(both);
  if (/^\(typeof \w+\)\[number\]$/.test(t)) return undefined;
  if (t.endsWith("[]")) return fieldsOf(model, t.slice(0, -2));
  if (t.startsWith("(") && t.endsWith(")")) return fieldsOf(model, t.slice(1, -1));
  if (/^(?:string|number|boolean|true|false|never|undefined|unknown|".*"|-?\d+)$/.test(t)) return undefined;
  if (t.startsWith("{")) {
    const fields = cut(t.slice(1, -1), ";").map((f) => /^(\w+)\??:\s*([\s\S]+)$/.exec(f));
    if (fields.some((f) => !f)) throw new Error(`cannot read the type ${t}`);
    return new Map(fields.map((f) => [f![1]!, f![2]!]));
  }
  const map = /^Record<string, ([\s\S]+)>$/.exec(t);
  if (map) return /^\w+$/.test(map[1]!) && !fieldsOf(model, map[1]!) ? undefined : new Map([["*", map[1]!]]);
  const of = /^(?:Partial|Omit|Pick)<([\s\S]+)>$/.exec(t);
  if (of) return fieldsOf(model, cut(of[1]!, ",")[0]!);
  const member = /^(\w+)\["(\w+)"\]$/.exec(t);
  if (member) return fieldsOf(model, fieldsOf(model, member[1]!)!.get(member[2]!)!);
  // of another file: an object as far as this one can say
  if (t.startsWith("import(")) return new Map([["*", "unknown"]]);
  if (/^[A-Z]$/.test(t)) return undefined; // the parameter of a generic one: which of its fields
  const name = t.replace(/<[\s\S]*>$/, "");
  const known = model.interfaces.get(name);
  if (known) return new Map([...known.bases.flatMap((b) => [...fieldsOf(model, b)!]), ...fieldsOf(model, `{${known.body}}`)!]);
  if (model.aliases.has(name)) return fieldsOf(model, model.aliases.get(name)!);
  throw new Error(`cannot read the type ${t}`);
}

/** The names of the types a type is made of, however deep. */
function madeOf(model: Model, type: string, seen = new Set<string>()): Set<string> {
  for (const [, name, member] of type.matchAll(/(?<!")\b([A-Z]\w*)\b(?!")(?:\["(\w+)"\])?/g)) {
    if (member) madeOf(model, fieldsOf(model, name!)!.get(member)!, seen);
    if (member || !name) continue;
    if (seen.has(name)) continue;
    seen.add(name);
    const i = model.interfaces.get(name);
    if (i) madeOf(model, `${i.bases.join(" ")} ${i.body}`, seen);
    else if (model.aliases.has(name)) madeOf(model, model.aliases.get(name)!, seen);
  }
  return seen;
}

const WHOLE = (r: Rule | Table): boolean => r === "V" || r === "-" || (typeof r === "string" && r.startsWith("R:"));

/** What the table lacks or has beside the model. */
function missing(model: Model, type: string, table: Table, at: string): string[] {
  const fields = fieldsOf(model, type)!;
  const out = Object.keys(table).filter((k) => !fields.has(k)).map((k) => `${at}.${k}: a rule of no field`);
  for (const [name, t] of fields) {
    const rule = Object.hasOwn(table, name) ? table[name] : undefined;
    const path = `${at}.${name}`;
    if (rule === undefined) out.push(`${path}: no rule`);
    else if (typeof rule !== "string") out.push(...(fieldsOf(model, t) ? missing(model, t, rule, path) : [`${path}: rules of fields it has not`]));
    else if (!WHOLE(rule) && fieldsOf(model, t)) out.push(`${path}: "${rule}" needs a rule for each of its fields`);
    else if (rule === "V") out.push(...["AppClient", "Task", "SessionMetrics"].filter((x) => madeOf(model, t).has(x)).map((x) => `${path}: whole with ${x} in it`));
  }
  return out;
}

const SOURCE = fs.readFileSync(new URL("../../src/core/model.ts", import.meta.url), "utf8");

function allMissing(source: string): string[] {
  const model = readModel(source);
  const records = new Map(cut(model.aliases.get("AnyRecord")!, "|").map((name) => [JSON.parse(fieldsOf(model, name)!.get("type")!) as string, name]));
  const out = Object.keys(FIELDS).filter((t) => !records.has(t)).map((t) => `${t}: no such record`);
  for (const [type, name] of records) out.push(...(type in FIELDS ? missing(model, name, FIELDS[type as keyof typeof FIELDS], name) : [`${name}: no rules`]));
  return [...out, ...missing(model, "TreeConfig", TREE_FIELDS, "TreeConfig")];
}

test("every field of the model has its rule", () => {
  assert.deepEqual(allMissing(SOURCE), []);
});

test("a new field without a rule is told, wherever it is", () => {
  const into = (after: string) => {
    assert.equal(SOURCE.split(after).length, 2, after);
    return allMissing(SOURCE.replace(after, `${after}\n  surprise?: string;`));
  };
  assert.deepEqual(into("export interface Lesson extends BaseRecord {"), ["Lesson.surprise: no rule"]);
  assert.deepEqual(into("export interface TreeConfig {"), ["TreeConfig.surprise: no rule"]);
  // of every record, of an item deep in some, of an object written in place
  assert.equal(into("export interface BaseRecord {").length, Object.keys(FIELDS).length);
  assert.ok(into("export interface Citation {").includes("Person.events.citations.surprise: no rule"));
  assert.ok(into("export interface HouseItem {").includes("House.streets.surprise: no rule"));
  assert.deepEqual(allMissing(SOURCE.replace("limits?: { generations?: number;", "limits?: { surprise?: string; generations?: number;")), ["Research.limits.surprise: no rule"]);
  // a plain value that became an object, and a type of record
  assert.deepEqual(allMissing(SOURCE.replace("doneWhen: string;", "doneWhen: { text: string };")), ['Task.doneWhen: "T" needs a rule for each of its fields']);
  assert.ok(allMissing(SOURCE.replace("| Search | Task |", "| Search | Task | Letter |").concat('\nexport interface Letter extends BaseRecord {\n  type: "letter";\n}\n')).includes("Letter: no rules"));
});

// ------------------------------------------------------------------------------------------------------- made-up people

const AT = "2026-12-01T10:00:00.000Z";
const TREE = "0f8c2a51-7d3e-4b60-9a1f-5c2e8d7b4a90";
const base = (id: string) => ({ id, created: AT, updated: AT });
const note = (text: string, by = "N0007") => ({ text, at: AT, by });
const event = (id: string, kind: string, more: Partial<Event> = {}): Event => ({ id, kind, status: "proven", citations: [{ source: "S0001" }], ...more });

/** Living: Jitka, by every name she goes by; Анна, of another script. */
const JITKA: Person = {
  ...base("P0050"), type: "person", sex: "F", notes: [note("Volala 2. 5.")],
  names: [
    { given: "Jitka", surname: "Kvrdlišová", kind: "birth" }, { given: "Jitka", surname: "Lhotáková", kind: "married" }, { given: "Jituš", surname: "", kind: "alias" },
    { given: "Jitka", surname: "Kovářových", kind: "alias" }, { given: "Judith", surname: "Lhotakiana", kind: "alias" },
  ],
  events: [event("E0050", "BIRT", { date: "3 MAY 1961", place: "Lhota", citations: [{ source: "S0050" }, { source: "S0001" }] })],
  contact: { emails: ["jituska@example.com"] },
};
const ANNA: Person = { ...base("P0051"), type: "person", sex: "F", names: [{ given: "Анна", surname: "Лготакова" }], events: [], notes: [] };
const ORVALD: Person = { ...base("P0001"), type: "person", sex: "M", names: [{ given: "Orvald", surname: "Lhoták" }], events: [event("E0001", "DEAT", { date: "1902" })], notes: [] };
/** Dead, and one of her names is Jitka's too. */
const STARA: Person = { ...base("P0002"), type: "person", sex: "F", names: [{ given: "Jitka", surname: "Tarnwecková" }], events: [event("E0002", "DEAT", { date: "1910" })], notes: [] };
const COUPLE: Family = { ...base("F0001"), type: "family", partners: ["P0001", "P0002"], children: [{ person: "P0050", relation: "birth" }], events: [event("E0003", "MARR", { date: "1880" })], notes: [] };
const HERS: Family = {
  ...base("F0002"), type: "family", partners: ["P0050"], children: [{ person: "P0051", relation: "birth", relations: { P0050: "birth" } }], union: "divorced", husb: "P0050",
  events: [event("E0004", "MARR", { date: "1985", place: "Lhota", participants: [{ role: "witness", name: "Karel Lhotský" }] }), event("E0005", "RESI", { place: "Lhota" })], notes: [note("Svatba v Lhotě.")],
};
const PEOPLE: AnyRecord[] = [JITKA, ANNA, ORVALD, STARA, COUPLE, HERS];
const who = (more: AnyRecord[] = []): Living => livingIn([...PEOPLE, ...more], new Set(["P0050", "P0051"]), { label: "Žijící osoba", tree: TREE });
const LIVING = who();

const NAMES = ["Jitka Lhotáková", "Jitky Lhotákové", "Lhotáková Jitka", "Jitka Kvrdlišová", "J. Lhotáková", "Jituš", "Jitka Kovářových", "Judith Lhotakiana", "Анна Лготакова", "P0050"];
const NAME_LEFT = /Lhot[aá]kov|Kvrdli|Jituš|Kovářov|Judith|Lhotakiana|Лготаков|P005[01]/u;
const TOKEN = "q7Zt0bVn3XyLw9KdR5sPfHa2GmUe8JcTi4Bo6NvEx1A";
const HERE = [
  "/Users/jan/Moje fotky/svatba 1985.jpg", "C:\\Users\\Jan\\Dokumenty\\rod.ged", "~/Documents/rod/strom.json", "\\\\nas\\rodina\\sken.png", "file:///home/jan/rod.pdf",
  "http://127.0.0.1:4417/5f0c9d3e8a7b41c2a6d4e9f80b1c2d3e/status", `strom-research://send?tree=${TREE}`, TREE, TOKEN, "sk-ant-abc123def456ghi789", "heslo: Tajne123",
  "https://jan:tajne@archiv.example.org/kniha/12?jsessionid=AB12&strana=3",
];
const HERE_LEFT = /Users|jan\b|Dokumenty|Documents|rodina|127\.0|5f0c9d|0f8c2a51|q7Zt|sk-ant|Tajne|tajne|sessionid|strom-research/iu;
const POISON = `Kmotra ${NAMES.join(", dále ")}. ${HERE.join(" ; ")} ; jituska@example.com ; foto-jitka-lhotakova.jpg`;

const said = (v: unknown): string => JSON.stringify(v) ?? "";
/** What goes to another, checked: it says nothing it must not, the record given stays, the second time is the same. */
function sent<T extends AnyRecord>(record: T, living = LIVING): T {
  const before = said(record);
  const { record: out } = outgoing(record, "other", living);
  assert.ok(out, `${record.id} goes`);
  assert.equal(said(record), before, "the record given is not changed");
  assert.deepEqual(outgoing(out, "other", living).record, out, "the second time the same");
  assert.deepEqual(validateRecord(out), [], `${record.id} is a record`);
  return out;
}

// ----------------------------------------------------------------------------------------------- every text of each type

/** An object with every field of a table: poison in every text, a living person where someone is meant. */
function poisoned(table: Table): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(table).map(([k, rule]) => [k, typeof rule !== "string" ? [poisoned(rule)] : rule === "+" ? "x" : rule === "D" || rule === "D!" ? ["P0050", "F0002"] : POISON]),
  );
}

/** A record of a type with everything poisoned, of the shape the function reads. */
function poisonedRecord(type: keyof typeof FIELDS): AnyRecord {
  const p = poisoned(FIELDS[type]);
  for (const k of ["retracted", "mergedInto"]) delete p[k];
  return { ...p, id: "Z0001", type, sha: "a".repeat(64), partners: [], subject: [], persons: ["P0001", "P0050"], sensitive: [], ...(type === "input" ? { name: "/Users/jan/Fotky/jitka-lhotakova.jpg" } : {}) } as unknown as AnyRecord;
}

test("no text of any record names a living person or this computer", () => {
  for (const type of Object.keys(FIELDS) as (keyof typeof FIELDS)[]) {
    const record = poisonedRecord(type);
    const before = said(record);
    const out = outgoing(record, "other", LIVING).record;
    if (type === "session") {
      assert.equal(out, undefined);
      continue;
    }
    const text = said(out);
    assert.doesNotMatch(text, NAME_LEFT, type);
    assert.doesNotMatch(text, HERE_LEFT, type);
    assert.doesNotMatch(text, /@|F0002|lhotakova/u, type);
    assert.equal(said(record), before, type);
    assert.deepEqual(outgoing(out!, "other", LIVING).record, out, type);
    // the person's own computer: the living whole, nothing of this one
    const own = outgoing(record, "own", LIVING).record!;
    assert.doesNotMatch(said(own), HERE_LEFT, type);
    assert.match(said(own), /Jitka Lhotáková/u, type);
    assert.deepEqual(outgoing(own, "own", LIVING).record, own, type);
  }
});

test("a text keeps the names of the dead and what is no name of the living", () => {
  const text = (t: string) => sent({ ...ORVALD, notes: [note(t)] }).notes[0]!.text;
  assert.equal(text("Orvald Lhoták a Jitka Tarnwecková, dcera Jitka Lhotáková."), "Orvald Lhoták a Jitka Tarnwecková, dcera Žijící osoba.");
  // a name written decomposed, as another system does; another script
  assert.equal(text("Dcera Jitka Lhotáková.".normalize("NFD")).normalize("NFC"), "Dcera Žijící osoba.");
  assert.equal(text("Дочь Анна Лготакова, Лгота."), "Дочь Žijící osoba, Лгота.");
  assert.equal(text("Viz P0050 a P0001, E0050."), "Viz Žijící osoba a P0001, E0050.");
  // the name of a place and of a field are texts too
  const at = sent({ ...ORVALD, events: [event("E0012", "DEAT", { place: "Lhota, u Jitky Lhotákové" })] }).events[0]!;
  assert.equal(at.place, "Lhota, u Žijící osoba");
  // what looks like a path, a key or a login and is none
  const same = "Kniha 12/1845, fol. 3/4, sign. NA/ZM/12; https://archiv.example.org/kniha/12?strana=3#obr5 a uuid:3b1e4c52-7d3e-4b60-9a1f-5c2e8d7b4a11, matrika-lhota-narozeni-1784-1820-strana-012.";
  assert.equal(text(same), same);
  assert.equal(text("Kniha https://jan@archiv.example.org/k?sid=9f&strana=3&token=x."), "Kniha https://archiv.example.org/k?strana=3");
});

// ------------------------------------------------------------------------------------------------- records as they are

test("the years of the living: in a task about one of them wherever they stand, elsewhere beside who stands for them", () => {
  const jitka: AnyRecord = { ...PEOPLE.find((p) => p.id === "P0050")!, events: [{ id: "E0901", kind: "BIRT", date: "3 MAY 1990", status: "possible", citations: [] }] } as AnyRecord;
  const others = PEOPLE.filter((p) => p.id !== "P0050");
  const living = livingIn([jitka, ...others], new Set(["P0050", "P0051"]), { label: "Žijící osoba", tree: TREE });
  const [n] = (jitka as Person).names;
  const name = `${n!.given} ${n!.surname}`;
  const said = (text: string, more: Partial<Living> = {}, audience: "own" | "other" = "other") => (outgoing({ ...ORVALD, notes: [note(text)] }, audience, { ...living, ...more }).record as Person).notes[0]!.text;
  for (const [text, out] of [
    [`${name} (nar. 1990)`, "Žijící osoba (nar. […])"],
    [`${name}, 3. 5. 1990 v porodnici`, "Žijící osoba, […] v porodnici"],
    [`${name}, 3. května 1990`, "Žijící osoba, […]"],
    [`${name}, 5/1990`, "Žijící osoba, […]"],
    [`narozena 1990-05-03: ${name}`, "narozena […]: Žijící osoba"],
    // no year of theirs, a number of something else, another sentence
    [`${name}, sešit 1850`, "Žijící osoba, sešit 1850"],
    [`${name}, složka 19901, S1990`, "Žijící osoba, složka 19901, S1990"],
    [`Kniha je z roku 1990. Ptát se: je tam ${name}`, "Kniha je z roku 1990. Ptát se: je tam Žijící osoba"],
  ] as const) {
    assert.equal(said(text), out);
    assert.equal(said(out), out);
  }
  // a task about her: wherever it stands, NFD and an address as they were
  const asked = { asked: ["P0050"] };
  assert.equal(said("Najít zápis z 3. května 1990 v knize narozených".normalize("NFD"), asked).normalize("NFC"), "Najít zápis z […] v knize narozených");
  assert.equal(said("https://example.org/kniha/1990/5 z roku 1990", asked), "https://example.org/kniha/1990/5 z roku […]");
  assert.equal(said("Najít zápis z roku 1990"), "Najít zápis z roku 1990");
  // the person's own computer: as it is
  assert.equal(said(`${name} (nar. 1990)`, asked, "own"), `${name} (nar. 1990)`);
});

test("several people under one surname and a name in small letters: none of the living goes", () => {
  // Jitka's husband; her married name is not recorded
  const wife: Person = { ...JITKA, names: [JITKA.names[0]!] };
  const husband: Person = { ...base("P0052"), type: "person", sex: "M", names: [{ given: "Prokop", surname: "Lhoták" }], events: [], notes: [] };
  const couple: Family = { ...HERS, partners: ["P0052", "P0050"] };
  const living = livingIn([wife, husband, ORVALD, couple], new Set(["P0050", "P0052"]), { label: "Žijící osoba", tree: TREE });
  const text = (t: string) => sent({ ...ORVALD, notes: [note(t)] }, living).notes[0]!.text;
  assert.equal(text("Dopis: Prokop a Jitka Lhotákovi, dům Prokopa a Jitky Lhotákových."), "Dopis: Žijící osoba a Žijící osoba, dům Žijící osoba a Žijící osoba.");
  assert.equal(text("Orvald a Jitka Lhotákovi; Prokop a Orvald Lhotákovi"), "Orvald Lhoták a Žijící osoba; Žijící osoba a Orvald Lhotákovi");
  assert.equal(text("volal prokop lhoták, orvald lhoták ne"), "volal Žijící osoba, orvald lhoták ne");
  assert.equal(text("Orvald a Barbora Lhotákovi, Orvald a Jitka Tarnweckovi"), "Orvald a Barbora Lhotákovi, Orvald a Jitka Tarnweckovi");
  // the words of a record: what changed shows
  assert.equal((sent({ ...base("S0009"), type: "source", title: "Prokop a Jitka Lhotákovi, 1985", kind: "other", form: "original", information: "primary", notes: [] } as unknown as AnyRecord, living) as Source).title, "[Žijící osoba] a [Žijící osoba], 1985");
  // alone under his surname, and a given name in another language of the registers
  assert.equal(text("Psala Jitka Lhotáková, jitka lhotáková; Procopius Lhoták"), "Psala Žijící osoba, Žijící osoba; Žijící osoba");
  assert.equal(text("Procopius Novák, Jitka, Barbora Lhotáková"), "Procopius Novák, Jitka, Barbora Lhotáková");
  // a dead couple of the same given names bears it too
  const dead = livingIn([wife, husband, ORVALD, STARA, COUPLE, couple], new Set(["P0050", "P0052"]), { label: "Žijící osoba", tree: TREE });
  assert.equal(sent({ ...ORVALD, notes: [note("Orvald a Jitka Lhotákovi")] }, dead).notes[0]!.text, "Orvald a Jitka Lhotákovi");
});

test("a living person: a stand-in; her family: who belongs to it, never when or where", () => {
  const p = outgoing(JITKA, "other", LIVING);
  assert.deepEqual(p, { living: ["P0050"], record: { ...base("P0050"), type: "person", names: [{ given: "Žijící osoba", surname: "" }], sex: "F", events: [], notes: [] } });
  assert.deepEqual(sent(JITKA), p.record);
  assert.deepEqual(outgoing(HERS, "other", LIVING).living, ["P0050"]);
  assert.deepEqual(sent(HERS), {
    ...base("F0002"), type: "family", partners: ["P0050"], children: [{ person: "P0051", relation: "birth", relations: { P0050: "birth" } }],
    events: [{ id: "E0004", kind: "MARR", status: "possible", citations: [] }], notes: [], union: "divorced", husb: "P0050",
  });
  // a couple of the dead goes whole, a living child in it by the number alone
  assert.deepEqual(sent(COUPLE), COUPLE);
  assert.deepEqual(outgoing(COUPLE, "other", LIVING).living, []);
});

test("a fact of the dead: the living at it are named by nobody's name, the rest is as it was", () => {
  const e = event("E0010", "BURI", {
    date: "1902", place: "Lhota", note: "Hrob platí Jitka Lhotáková.", ages: { P0050: "40y", P0001: "70y" },
    participants: [{ person: "P0050", role: "informant", note: "vnučka z Prahy" }, { name: "Jitka Lhotáková", role: "witness" }, { name: "Karel Lhotský", role: "witness" }],
    citations: [{ source: "S0001", locator: "fol. 3", quote: "ohlásila Jitka Lhotáková", main: { by: "user", at: AT } }, { source: "S0050" }],
    confirmed: { at: AT, by: "user" }, origin: { by: "import", source: "S0001", tree: true }, noteEdits: [{ ...note("Dříve."), reason: "překlep" }],
  });
  const gone = event("E0011", "OCCU", { value: "kovář", status: "retracted", retracted: { at: AT, reason: "omyl" } });
  const { ages, ...rest } = e;
  const out = sent({ ...ORVALD, events: [{ ...rest }, gone], story: { title: "Orvald", status: "final", text: "Dědeček Jitky Lhotákové.", facts: ["E0010"], at: AT, by: "user" } });
  assert.deepEqual(out.events, [
    {
      id: "E0010", kind: "BURI", status: "proven", date: "1902", place: "Lhota", note: "Hrob platí Žijící osoba.",
      participants: [{ role: "informant", name: "Žijící osoba" }, { name: "Žijící osoba", role: "witness" }, { name: "Karel Lhotský", role: "witness" }],
      citations: [{ source: "S0001", locator: "fol. 3", quote: "ohlásila [Žijící osoba]", main: { by: "user", at: AT } }],
      confirmed: { at: AT, by: "user" }, origin: { by: "import", source: "S0001" },
    },
  ]);
  // what is written of a living one named by the name alone goes no more than of one linked; of somebody else it does
  const at = (participants: Event["participants"]) => sent({ ...ORVALD, events: [event("E0010", "BURI", { participants })] }).events[0]!.participants;
  assert.deepEqual(
    at([{ name: "Jitka Lhotáková", role: "witness", note: "vnučka, nar. 1958" }, { name: "Lhotáková Jitka, z Prahy", role: "other", note: "tel. 777 123 456" }, { name: "Karel Lhotský", role: "witness", note: "soused" }]),
    [{ name: "Žijící osoba", role: "witness" }, { name: "Žijící osoba", role: "other" }, { name: "Karel Lhotský", role: "witness", note: "soused" }],
  );
  assert.equal(out.story!.text, "Dědeček Žijící osoba.");
  assert.equal(out.story!.by, "user");
  assert.deepEqual(sent({ ...COUPLE, events: [event("E0003", "MARR", { ages })] }).events[0]!.ages, { P0001: "70y" });
});

test("a source: its words without the living, its address without a login; one only the living cite stays here", () => {
  const s: Source = {
    ...base("S0001"), type: "source", kind: "burial", title: "Matrika zemřelých Lhota", information: "primary", form: "original", locator: "fol. 3",
    transcript: "Orvald Lhoták, ohlásila Jitka Lhotáková", url: "https://jan:tajne@archiv.example.org/k/12;jsessionid=AB?strana=3&PHPSESSID=77#obr",
    notes: [note("Opis od Jitky Lhotákové.", "user")], imported: { key: "x", file: "/Users/jan/rod.ged" }, readings: ["D1"], app: { read: true },
  };
  const out = sent(s);
  assert.deepEqual(out, {
    ...base("S0001"), type: "source", kind: "burial", title: "Matrika zemřelých Lhota", information: "primary", form: "original", locator: "fol. 3",
    transcript: "Orvald Lhoták, ohlásila [Žijící osoba]", url: "https://archiv.example.org/k/12?strana=3#obr", notes: [{ text: "Opis od Žijící osoba.", at: AT, by: "user" }],
  });
  assert.equal(outgoing({ ...s, id: "S0050" }, "other", LIVING).record, undefined);
  assert.ok(outgoing({ ...s, id: "S0050" }, "own", LIVING).record);
  // a book's images on an address of this computer: none of them, never half of it
  const book: RecordSet = { ...base("B0001"), type: "recordset", title: "Lhota N 1", kinds: ["baptism"], places: [], access: "online-free", calibration: [], notes: [], imagePages: { runs: [{ from: 1, to: 9, at: "https://archiv.example.org/{n}" }], images: 9, page: "https://archiv.example.org/k", at: AT, by: "N0007" } };
  assert.equal(sent(book).imagePages!.by, "research");
  assert.equal(sent({ ...book, imagePages: { ...book.imagePages!, runs: [{ from: 1, to: 9, at: "http://localhost:99/{n}" }] } }).imagePages, undefined);
  assert.equal(sent({ ...base("R0001"), type: "repository", name: "Archiv", automation: "allowed", notes: [] } as AnyRecord as never as Source & { automation: string }).automation, "unknown");
});

test("a house: a living holder or resident is somebody; a point left out and what is sensitive stay here", () => {
  const item = (id: string) => ({ id, origin: "research" as const });
  const h: House = {
    ...base("A0001"), type: "house", place: "L0001", house: "12", name: "U Lhotáků",
    numbers: [{ ...item("n1"), number: "12", certainty: "high" }, { ...item("n2"), number: "7", certainty: "guess", proposed: true }],
    location: { lat: 50, lon: 15, how: "cadastre", certainty: "high", origin: "user" },
    timeline: [{ ...item("e1"), kind: "built", text: "Postaven.", certainty: "high" }, { ...item("e2"), kind: "transfer", text: "Zabaven.", certainty: "high" }],
    holders: [{ ...item("h1"), name: "Orvald Lhoták", person: "P0001", from: "1880", to: "1902", how: "purchase", certainty: "high", link: { by: "user", at: AT } }, { ...item("h2"), name: "Jitka Lhotáková", person: "P0050", from: "1990", how: "inheritance", certainty: "high" }],
    residents: [{ ...item("r1"), name: "Jitka Lhotáková", role: "farmer", from: "1990" }],
    maps: [], passed: [], manual: [{ ...item("m1"), what: "Zeptat se Jitky Lhotákové", url: "http://192.168.1.5/foto" }], unknown: [], archiveOnly: [], notes: [], byUser: true,
  };
  const out = sent(h);
  assert.deepEqual(out.numbers, [{ id: "n1", origin: "research", number: "12", certainty: "high" }]);
  assert.deepEqual(out.location, { lat: 50, lon: 15, how: "cadastre", certainty: "high", origin: "user" });
  assert.deepEqual(out.holders, [{ id: "h1", origin: "research", name: "Orvald Lhoták", person: "P0001", from: "1880", to: "1902", how: "purchase", certainty: "high" }, { id: "h2", origin: "research", how: "inheritance", certainty: "high", name: "Žijící osoba" }]);
  assert.equal(out.residents[0]!.name, "Žijící osoba");
  assert.deepEqual(out.manual, [{ id: "m1", origin: "research", what: "Zeptat se Žijící osoba" }]);
  assert.equal(sent({ ...h, hideLocation: true }).location, undefined);
  const sensitive = sent({ ...h, sensitive: ["e2"] });
  assert.equal(sensitive.location, undefined);
  assert.deepEqual(sensitive.timeline.map((e) => e.id), ["e1"]);
  assert.deepEqual(outgoing({ ...h, sensitive: ["e2"], hideLocation: true }, "own", LIVING).record!.location, h.location);
});

test("a conflict and a hypothesis: about a living person none; of the dead without the living in them", () => {
  const x: Conflict = {
    ...base("X0001"), type: "conflict", title: "Kdy zemřel", fact: "DEAT", subject: ["P0001"], state: "resolved", resolution: "Platí matrika, ne Jitka Lhotáková.", decidedBy: "user", decidedVia: { id: "d1", name: "Honzův telefon" },
    claims: [{ source: "S0050", value: "1902", note: "vzpomínka", text: "Řekla Jitka Lhotáková", sent: { input: "I0001", client: { id: "d1", name: "Honzův telefon" } } }, { source: "S0001", value: "1903" }], notes: [],
  };
  const out = sent(x);
  assert.deepEqual(out.claims, [{ value: "1902", note: "vzpomínka", text: "Řekla Žijící osoba" }, { source: "S0001", value: "1903" }]);
  assert.equal(out.resolution, "Platí matrika, ne Žijící osoba.");
  assert.doesNotMatch(said(outgoing(x, "own", LIVING).record), /telefon/u);
  const about: Conflict = { ...x, id: "X0002", subject: ["P0001", "F0002"] };
  assert.deepEqual(outgoing(about, "other", who([about])), { living: ["P0050"] });
  // a name as strom compares it
  assert.equal(sent({ ...x, claims: [{ value: "Jitka /Lhotáková/" }, { value: "Orvald /Lhoták/" }] }).claims.map((c) => c.value).join(", "), "Žijící osoba, Orvald /Lhoták/");

  const h: Hypothesis = {
    ...base("H0001"), type: "hypothesis", question: "Čí je?", subject: ["P0001"], state: "open", notes: [],
    variants: [{ label: "A", claim: "Otec Jitky Lhotákové", support: ["S0001", "S0050"], against: [], links: [{ kind: "same", persons: ["P0001", "P0050"] }, { kind: "partners", persons: ["P0001", "P0002"] }], linked: ["P0001", "P0050"] }, { label: "B", claim: "Jiný", support: [], against: [] }],
  };
  assert.deepEqual(sent(h, who([h])).variants, [{ label: "A", claim: "Otec Žijící osoba", support: ["S0001"], against: [], links: [{ kind: "partners", persons: ["P0001", "P0002"] }], linked: ["P0001"] }, { label: "B", claim: "Jiný", support: [], against: [] }]);
});

test("a task: about a living person it goes protected and says whom to ask about; nothing of its waiting goes", () => {
  const t: Task = {
    ...base("T0042"), type: "task", level: "locate", priority: 4, what: "Najít křest: Jitka Lhotáková", where: ["B0001", "kronika Jitky Lhotákové"], why: "Chybí", doneWhen: "Zápis", subject: ["P0050"], research: "G0001",
    state: "waiting", waitingOn: "předáno: Karel Lhotský", wait: { kind: "other", to: "Karel Lhotský", human: true }, sent: { at: AT, by: "user" }, origin: "list:rodina", notes: [note("Poslat na jituska@example.com")], produced: ["S0050"],
    handed: { id: "u1", on: "předáno: Karel Lhotský", before: { state: "open" } }, handovers: [{ id: "u1", to: "Karel Lhotský", at: AT, by: "user", token: "abc", hidden: ["P0050"] }],
    answers: [{ by: "person", asked: "Kde?", answer: "Ptát se Jitky Lhotákové", at: AT, via: "window", device: { id: "d1", name: "Honzův telefon" } }], lookFind: true,
  };
  const { record, living } = outgoing(t, "other", LIVING);
  assert.deepEqual(living, ["P0050"]);
  assert.deepEqual(record, {
    ...base("T0042"), type: "task", level: "locate", priority: 4, what: "Najít křest: Žijící osoba", where: ["B0001", "kronika Žijící osoba"], why: "Chybí", doneWhen: "Zápis", subject: ["P0050"], state: "open", origin: "user",
    notes: [{ text: "Poslat na […]", at: AT, by: "research" }], answers: [{ by: "person", asked: "Kde?", answer: "Ptát se Žijící osoba", at: AT }], lookFind: true,
  });
  sent(t);
  // of a family, a conflict, a hypothesis: the living in them
  const h: Hypothesis = { ...base("H0002"), type: "hypothesis", question: "Je P0051 dcera P0001?", subject: ["P0001"], state: "open", variants: [], notes: [] };
  const asked = (subject: string[]) => outgoing({ ...t, subject }, "other", who([h])).living;
  assert.deepEqual([asked(["F0002"]), asked(["H0002"]), asked(["P0001", "F0001"])], [["P0050"], ["P0051"], []]);
  // to the person's own computer whole, and nobody to ask about; what was handed over stays here
  const own = outgoing(t, "own", LIVING);
  assert.deepEqual(own.living, []);
  assert.equal(own.record!.what, t.what);
  assert.equal(own.record!.notes[0]!.text, "Poslat na jituska@example.com");
  assert.doesNotMatch(said(own.record), /telefon|Karel|handed|waiting|token/u);
  assert.equal(outgoing({ ...t, instruction: { text: "Hledej", materials: [], from: "app", at: AT, by: "user" } }, "other", LIVING).record!.origin, "instruction");
});

test("a file: its name when it names nobody living, its place by its content; one of the living alone stays here", () => {
  const sha = "ab".repeat(32);
  const i: Input = { ...base("I0007"), type: "input", name: "svatba 1880.JPG", file: "inputs/svatba 1880.JPG", path: "/Users/jan/Fotky/svatba 1880.JPG", sha, from: "Jitka Lhotáková", kind: "photo", state: "new", persons: ["P0001", "P0050"], notes: [] };
  const out = sent(i);
  assert.deepEqual(out, { ...base("I0007"), type: "input", name: "svatba 1880.JPG", file: `media:media/ab/ab/${sha}.jpg`, sha, kind: "photo", state: "processed", persons: ["P0001"], notes: [] });
  for (const name of ["jitka-lhotakova.jpg", "LhotákováJitka_1975.jpg", "jitkalhotakova1.jpg", "foto Jitky Lhotákové.jpg", "jitus.jpg", "/x/Jitka_Lhotáková.jpg".normalize("NFD")]) assert.equal(sent({ ...i, name }).name, "I0007.jpg", name);
  for (const name of ["jitka-tarnweckova.jpg", "orvald-lhotak.jpg", "jitka.jpg"]) assert.equal(sent({ ...i, name }).name, name);
  assert.equal(outgoing({ ...i, name: "C:\\Fotky\\jitka-lhotakova.jpg" }, "own", LIVING).record!.name, "jitka-lhotakova.jpg");
  assert.deepEqual(outgoing({ ...i, persons: ["P0050"] }, "other", LIVING), { living: ["P0050"] });
  const m: Media = { ...base("M0001"), type: "media", sha, file: "media/ab/ab/jitka.jpg", mime: "image/jpeg", size: 9, from: "jitka-lhotakova.jpg", url: "https://archiv.example.org/i?token=x", notes: [] };
  assert.deepEqual(sent(m), { ...base("M0001"), type: "media", sha, file: `media/ab/ab/${sha}.jpg`, mime: "image/jpeg", size: 9, url: "https://archiv.example.org/i", notes: [] });
  // a page of the web and a program go without their ending; an address that opens as no page does not go
  for (const [name, ext] of [["x.html", ""], ["x.command", ""], ["x.PDF", ".pdf"]] as const) assert.equal(sent({ ...m, file: `media/ab/ab/${name}` }).file, `media/ab/ab/${sha}${ext}`);
  for (const url of ["javascript:alert(1)", " data:text/html,x", "mailto:jana@example.org", "file:///x"]) assert.equal(sent({ ...m, url }).url, undefined, url);
  assert.equal(sent({ ...m, url: "archiv.example.org:8080/i" }).url, "archiv.example.org:8080/i");
});

test("what is taken back or merged goes to nobody; a research goes by its number; an unknown field never", () => {
  assert.equal(outgoing({ ...ORVALD, retracted: { at: AT, reason: "x" } }, "own", LIVING).record, undefined);
  assert.equal(outgoing({ ...ORVALD, mergedInto: "P0002" }, "other", LIVING).record, undefined);
  const g: Research = { ...base("G0001"), type: "research", name: "Předci Jitky Lhotákové", focus: "P0050", direction: "ancestors", state: "paused", priority: 1, order: 2, notes: [note("x")] };
  assert.deepEqual(outgoing(g, "own", LIVING).record, { ...base("G0001"), type: "research", name: "G0001", focus: "P0050", direction: "ancestors", state: "active", priority: 3, notes: [note("x")] });
  assert.doesNotMatch(said(sent({ ...ORVALD, newer: "x" } as Person)), /newer/u);
  // nobody living: every name stays
  const nobody = livingIn(PEOPLE, new Set(), { label: "Žijící osoba" });
  assert.deepEqual(outgoing(JITKA, "other", nobody).record!.names, JITKA.names);
});
