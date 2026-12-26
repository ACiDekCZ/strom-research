// The names of the living in the texts of a protected GEDCOM file (B078): the notes, stories, events, witnesses and
// sources of the dead name a protected living person as the file does. The made-up people and sentences of the first
// part are the Strom app's own (its living-texts.test.ts), so the same names end the same in both; then what a file
// adds — a text cut into CONC lines in the middle of a name, another script, what stays to the byte.

import { test } from "node:test";
import assert from "node:assert/strict";
import { protectGedcom, rawRecords, type ProtectOptions } from "../../src/gedcom/privacy.ts";
import { GedWriter, MAX_LINE_BYTES, joinText } from "../../src/gedcom/lines.ts";
import { SURNAME_GROUPS_MARK } from "../../src/gedcom/export.ts";
import { isListedGiven, listedGivenNames } from "../../src/core/givennamelists.ts";
import { foldWord } from "../../src/core/nameforms.ts";
import { appModule, appSrc } from "../strom-app-src.ts";

const MODES = ["initials", "surname", "hidden", "omit"] as const;
type Mode = (typeof MODES)[number];
type Row = { id: string; names: [name: string, type?: string][]; sex: "M" | "F"; dead?: boolean };

/** Jitka Kvrdlišová (living, married Lhotáková, "Jituš") beside the dead Orvald, whose note a test gives. */
const JITKA: Row = { id: "P0103", names: [["Jitka /Kvrdlišová/", "birth"], ["Jitka /Lhotáková/", "married"], ["Jituš", "aka"]], sex: "F" };
const ORVALD: Row = { id: "P0001", names: [["Orvald /Tarnweck/"]], sex: "M", dead: true };
const dead = (id: string, name: string, sex: "M" | "F"): Row => ({ id, names: [[name]], sex, dead: true });

function people(w: GedWriter, rows: Row[], more: (w: GedWriter, r: Row) => void = () => {}): void {
  for (const r of rows) {
    w.record(`@${r.id}@`, "INDI");
    for (const [name, type] of r.names) {
      w.line(1, "NAME", name);
      if (type) w.line(2, "TYPE", type);
    }
    w.line(1, "SEX", r.sex);
    if (r.dead) w.line(1, "DEAT", "Y");
    more(w, r);
    w.line(1, "REFN", r.id);
  }
}

function file(rows: Row[], body: (w: GedWriter, r: Row) => void, after: (w: GedWriter) => void = () => {}): string {
  const w = new GedWriter();
  w.line(0, "HEAD");
  w.line(1, "SOUR", "STROM_RESEARCH");
  people(w, rows, body);
  after(w);
  w.line(0, "TRLR");
  return w.toString();
}

const livingIn = (rows: Row[]) => new Set(rows.filter((r) => !r.dead).map((r) => `@${r.id}@`));
const options = (mode: Mode, rows: Row[]): ProtectOptions => ({ mode, living: livingIn(rows), livingLabel: "Žijící osoba", omittedLabel: "žijící osoba (vynechána)" });

/** The text of the first line of a tag under a record, its CONC and CONT joined. */
function textAt(ged: string, xref: string, ...tags: string[]): string {
  let n = rawRecords(ged).find((r) => r.xref === xref)!;
  for (const t of tags) n = n.children.find((c) => c.tag === t)!;
  return joinText(n.value, n.children.filter((c) => c.tag === "CONC" || c.tag === "CONT")).replace(/@@/g, "@");
}

/** The note of the dead Orvald as the file of a mode has it. */
function noteOut(text: string, mode: Mode = "initials", more: Row[] = [], who: Row = JITKA): string {
  const rows = [ORVALD, who, ...more];
  const ged = file(rows, (w, r) => r === ORVALD && w.text(1, "NOTE", text));
  return textAt(protectGedcom(ged, options(mode, rows)).text, "@P0001@", "NOTE");
}

test("each mode: a whole name in its case forms, birth and married surname, an initial, a nickname, the number", () => {
  const text = "Dopis od Jitky Lhotákové, Jitce Kvrdlišové, Lhotáková Jitka, J. Lhotáková; říkali jí Jituš; viz P0103 i P0001.";
  const said = (to: string, number = to) => `Dopis od ${to}, ${to}, ${to}, ${to}; říkali jí ${to}; viz ${number} i P0001.`;
  assert.equal(noteOut(text, "initials"), said("J. L."));
  assert.equal(noteOut(text, "surname"), said("Žijící osoba Kvrdlišová"));
  assert.equal(noteOut(text, "hidden"), said("Žijící osoba"));
  assert.equal(noteOut(text, "omit"), said("žijící osoba (vynechána)", "…"));
});

test("a sentence keeps one full stop, an ellipsis stays", () => {
  assert.equal(noteOut("Psala Jitka Lhotáková. Pak odešla."), "Psala J. L. Pak odešla.");
  assert.equal(noteOut("Psala Jitka Lhotáková..."), "Psala J. L....");
});

test("a given name, a surname or a description alone stays", () => {
  const text = "Jitka to ví. Lhotákovi bydleli vedle. Dcera, učitelka v Harrowmooru, má dopisy.";
  for (const mode of MODES) assert.equal(noteOut(text, mode), text, mode);
});

test("a dead namesake keeps the name; only the living person's number goes, and says who is meant", () => {
  const namesake = [dead("P0200", "Jitka /Lhotáková/", "F")];
  assert.equal(noteOut("Kmotra Jitka Lhotáková, dům J. Lhotákové, viz P0103.", "initials", namesake), "Kmotra Jitka Lhotáková, dům J. Lhotákové, viz J. L.");
  assert.equal(noteOut("Kmotra Jitka Lhotáková (P0103).", "initials", namesake), "Kmotra J. L.");
  for (const mode of MODES) assert.match(noteOut("Kmotra Jitka Lhotáková.", mode, namesake), /^Kmotra Jitka Lhotáková\.$/u, mode);
});

test("a short name one of the dead may bear stays, another one goes", () => {
  const josefa = [dead("P0200", "Josefa /Lhotáková/", "F")];
  assert.equal(noteOut("J. Lhotáková a Jitka Lhotáková", "initials", josefa), "J. Lhotáková a J. L.");
  assert.equal(noteOut("Dům J. Lhotákové", "initials", josefa), "Dům J. Lhotákové");
  assert.equal(noteOut("Dům J. Lhotákové", "initials", [dead("P0200", "Barbora /Lhotáková/", "F")]), "Dům J. L.");
});

test("case forms do not take a man for a woman of the same stem", () => {
  const jana: Row = { id: "P0103", names: [["Jana /Tlumivarová/"]], sex: "F" };
  assert.equal(noteOut("Grunt Jana Tlumivara; list Jany Tlumivarové.", "initials", [dead("P0200", "Jan /Tlumivar/", "M")], jana), "Grunt Jana Tlumivara; list J. T.");
});

test("a nickname that is someone else's name stays; another spelling of the surname alone too", () => {
  const who: Row = { id: "P0103", names: [["Kvetomila /Zelvodná/"], ["Velena", "aka"], ["Zelwodna", "aka"]], sex: "F" };
  assert.equal(noteOut("Velena přišla.", "initials", [dead("P0200", "Velena /Pelvorad/", "F")], who), "Velena přišla.");
  assert.equal(noteOut("Velena přišla.", "initials", [], who), "K. Z. přišla.");
  assert.equal(noteOut("Rod Zelwodna; Kvetomila Zelwodna.", "initials", [], who), "Rod Zelwodna; K. Z.");
});

test("a comma in a list of people joins no name", () => {
  for (const text of ["Svědci Eva Lhotáková, Jitka a Pavel.", "Svědkyně: Lhotáková, Jitka Nováková.", "Eva, Jitka, Lhotáková."]) assert.equal(noteOut(text), text);
  assert.equal(noteOut("Svědkyně: Lhotáková, Jitka."), "Svědkyně: J. L.");
});

test("a name the tree does not have in the middle, initials of both, a number in brackets after a short name", () => {
  assert.equal(noteOut("Jitka Marie Lhotáková; J. M. Lhotáková; Lhotáková J. M.; J. Lhotáková (P0103)"), "J. L.; J. L.; J. L.; J. L.");
});

// ------------------------------------------------------------------------------- several people under one surname

/** Prokop Lhoták, the living husband of Jitka, and their living son Vít. */
const FAMILY: Row[] = [{ id: "P0104", names: [["Prokop /Lhoták/"]], sex: "M" }, { id: "P0105", names: [["Vít /Lhoták/"]], sex: "M" }];
const DEAD_LHOTAKS = [dead("P0201", "Orvald /Lhoták/", "M"), dead("P0202", "Barbora /Lhotáková/", "F")];

test("a couple and a list under one surname: every living one of them, in any case and language", () => {
  const family = (text: string, mode: Mode = "initials") => noteOut(text, mode, [...FAMILY, ...DEAD_LHOTAKS]);
  for (const [text, out] of [
    ["Prokop a Jitka Lhotákovi.", "P. L. a J. L."],
    ["Manželé Jitka a Prokop Lhotákovi žili v Lhotě.", "Manželé J. L. a P. L. žili v Lhotě."],
    ["Prokop, Jitka a Vít Lhotákovi", "P. L., J. L. a V. L."],
    ["dům Prokopa a Jitky Lhotákových", "dům P. L. a J. L."],
    ["dopis Vítovi a Jitce Lhotákovým", "dopis V. L. a J. L."],
    ["s Vítem a Jitkou Lhotákovými", "s V. L. a J. L."],
    ["Prokop & Jitka Lhotákovi; Prokop s Jitkou Lhotákovi", "P. L. & J. L.; P. L. s J. L."],
    ["Prokop a Jitka Lhotáková", "P. L. a J. L."],
    ["Prokop und Jitka Lhoták; Prokop u. Jitka Lhoták", "P. L. und J. L.; P. L. u. J. L."],
    ["Prokop and Jitka Lhotáks, Prokop, Jitka, and Vít Lhoták", "P. L. and J. L., P. L., J. L., and V. L."],
    ["Prokop i Jitka Lhotákowie", "P. L. i J. L."],
    ["PROKOP A JITKA LHOTÁKOVI", "P. L. A J. L."],
    ["Prokop (1950) a Jitka (P0103) Lhotákovi.", "P. L. (1950) a J. L."],
    ["Lhotákovi Prokop a Jitka", "P. L. a J. L."],
    ["manželé Lhotákovi (Prokop, Jitka a Vít)", "manželé Lhotákovi (P. L., J. L. a V. L.)"],
    ["Prokop a Jitka Lhotákovi".normalize("NFD"), "P. L. a J. L."],
  ] as const) assert.equal(family(text), out, text);
  assert.equal(family("Prokop a Jitka Lhotákovi.", "hidden"), "Žijící osoba a Žijící osoba.");
  assert.equal(family("Prokop a Jitka Lhotákovi.", "surname"), "Žijící osoba Lhoták a Žijící osoba Kvrdlišová.");
  const kowalski: Row = { id: "P0103", names: [["Zyta /Kowalska/"]], sex: "F" };
  assert.equal(noteOut("Bogdan i Zyta Kowalscy; Bogdana i Zyty Kowalskich", "initials", [{ id: "P0104", names: [["Bogdan /Kowalski/"]], sex: "M" }], kowalski), "B. K. i Z. K.; B. K. i Z. K.");
});

test("a list of the living and the dead: the dead keep their name and the surname", () => {
  const family = (text: string) => noteOut(text, "initials", [...FAMILY, ...DEAD_LHOTAKS]);
  assert.equal(family("Prokop a Barbora Lhotákovi"), "P. L. a Barbora Lhotákovi");
  assert.equal(family("Orvald a Jitka Lhotákovi žili"), "Orvald Lhoták a J. L. žili");
  assert.equal(family("dům Orvalda a Jitky Lhotákových"), "dům Orvalda Lhotákových a J. L.");
  assert.equal(family("Orvald, Jitka a Barbora Lhotákovi"), "Orvald, J. L. a Barbora Lhotákovi");
  assert.equal(family("Lhotákovi Prokop a Barbora"), "Lhotákovi P. L. a Barbora");
  // somebody the tree does not have
  assert.equal(family("Kvido a Jitka Lhotákovi"), "Kvido Lhotákovi a J. L.");
});

test("a list of the dead, of another surname or of given names alone stays", () => {
  const family = (text: string) => noteOut(text, "initials", [...FAMILY, ...DEAD_LHOTAKS, dead("P0203", "Jitka /Lhotáková/", "F")], FAMILY[0]);
  for (const text of [
    "Orvald a Barbora Lhotákovi", "Lhotákovi Orvald, Barbora a Jitka", "Orvald a Jitka Lhotákovi", "Prokop a Jitka Novákovi", "Prokop a Jitka, Lhota",
    "Prokop Novák a Barbora Lhotáková", "Barbora Lhotáková, Prokop a Vít", "Prokop z Lhoty u Orvalda Lhotáka", "Prokop a Karel Novák a Barbora Lhotáková",
  ]) assert.equal(family(text), text);
  // the genitive of two men is no name of two women; a man's surname names no woman
  const jana: Row = { id: "P0103", names: [["Jana /Tlumivarová/"]], sex: "F" };
  const men = (text: string) => noteOut(text, "initials", [dead("P0200", "Jan /Tlumivar/", "M"), dead("P0201", "Horymír /Tlumivar/", "M")], jana);
  for (const text of ["dům Jana a Horymíra Tlumivarových", "synové Jana (1700) a Jana Tlumivara", "s Janem a Horymírem Tlumivarovými"]) assert.equal(men(text), text);
  assert.equal(men("dům Jany a Horymíra Tlumivarových"), "dům J. T. a Horymíra Tlumivarových");
});

test("a place joined with a given name is no list of people; a real list of the same surname is", () => {
  const rough: Row = { id: "P0103", names: [["Alžběta /Hrubá/"]], sex: "F" };
  const more: Row[] = [
    { id: "P0104", names: [["Jiří /Brod/"]], sex: "M" }, { id: "P0105", names: [["Prokop /Hrubý/"]], sex: "M" }, { id: "P0106", names: [["Jitka /Lhotáková/"]], sex: "F" },
    dead("P0205", "Kunhilda /Tarnwecková/", "F"),
  ];
  const out = (text: string) => noteOut(text, "initials", more, rough);
  // a surname in the shape of an adjective before a word that is nobody's given name, in any case
  for (const text of ["Hrubá Skála a Alžběta", "z Hrubé Skály a Alžběty", "v Hrubé Skále, Alžběta a Prokop", "Alžběta a Dolní Hrubá", "Jiří a Český Brod"]) assert.equal(out(text), text);
  assert.equal(out("Hrubá Skála a Alžběta".normalize("NFD")).normalize("NFC"), "Hrubá Skála a Alžběta");
  for (const [text, want] of [
    // a given name of the tree or of the lists, whoever bears it
    ["Hrubá Kunhilda a Alžběta", "Hrubá Kunhilda a A. H."],
    ["Hrubá Marcela a Alžběta", "Hrubá Marcela a A. H."],
    ["Alžběta a Marcela Hrubá", "A. H. a Marcela Hrubá"],
    ["Hrubá Alžběta a Marcela", "A. H. a Marcela"],
    // the plural, a surname of another shape, anything but a space between
    ["u Hrubých Kvida a Alžběty", "u Hrubých Kvida a A. H."],
    ["Lhotáková Norberta a Jitka", "Lhotáková Norberta a J. L."],
    ["Hrubá K a Alžběta", "Hrubá K a A. H."],
    ["Hrubá P0109 a Alžběta", "Hrubá P0109 a A. H."],
    ["Jitka a Tarnweckové Lhotáková", "J. L. a Tarnweckové Lhotáková"],
    ["Hrubá: Norberta a Alžběta", "Hrubá: Norberta a A. H."],
    ["Alžběta a Prokop Hrubí", "A. H. a P. H."],
    ["Kolín Zálabí a Jiří Brod", "Kolín Zálabí a J. B."],
  ] as const) assert.equal(out(text), want, text);
  // another script has no such adjectives: a list as before
  const boris: Row = { id: "P0103", names: [["Борис /Лхотак/"]], sex: "M" };
  assert.equal(noteOut("Борис и Вера Лхотак", "initials", [], boris), "Б. Л. и Вера Лхотак");
});

test("a common given name or pet name is no place, though nobody in the tree bears it", () => {
  const rough: Row = { id: "P0103", names: [["Bohdana /Škvrnitá/"]], sex: "F" };
  const out = (text: string) => noteOut(text, "initials", [], rough);
  for (const n of ["Květa", "Jarka", "Vanesa", "Máňa", "Maruška", "Bětka", "Míla"]) assert.equal(out(`Škvrnitá ${n} a Bohdana`), `Škvrnitá ${n} a B. Š.`);
  assert.equal(out("Škvrnitá Skála a Bohdana"), "Škvrnitá Skála a Bohdana");
});

test("in capitals an \"A\" between a name and a place is the word \"and\", else a middle initial", () => {
  const ota: Row = { id: "P0103", names: [["Ota /Úlehla/"]], sex: "M" };
  const out = (text: string, more: Row[] = []) => noteOut(text, "initials", more, ota);
  for (const text of ["OTA A MALÁ ÚLEHLA – VÝLET", "VÝLET: OTA A DOLNÍ ÚLEHLA"]) assert.equal(out(text), text);
  assert.equal(out("OTA A MALÁ ÚLEHLA".normalize("NFD")).normalize("NFC"), "OTA A MALÁ ÚLEHLA");
  for (const [text, want] of [
    // an initial: with its full stop, before the surname, before a given name or a word that is no adjective
    ["OTA A. MALÁ ÚLEHLA", "O. Ú."],
    ["OTA A ÚLEHLA", "O. Ú."],
    ["OTA A NORBERT ÚLEHLA", "O. Ú. A NORBERT ÚLEHLA"],
    ["OTA A NORWIN ÚLEHLA", "O. Ú. A NORWIN ÚLEHLA"],
    ["Ota A Malá Úlehla", "O. Ú."],
  ] as const) assert.equal(out(text), want, text);
  const more: Row[] = [{ id: "P0104", names: [["Alžběta /Hrubá/"]], sex: "F" }, { id: "P0105", names: [["Jana /Malá/"], ["Jana /Kvrdlišová/", "married"]], sex: "F" }];
  assert.equal(out("HRUBÁ A. A ALŽBĚTA", more), "A. H. A ALŽBĚTA");
  // the adjective is a protected surname
  assert.equal(out("JANA A MALÁ – VÝLET", more), "J. K. – VÝLET");
});

test("the lists of given names are the Strom app's, form by form (only where the app's folder is here)", { skip: !appSrc() }, async () => {
  const app = await appModule<{ GIVEN_NAME_GENDER: Record<string, string>; AMBIGUOUS_GIVEN_NAMES: string[] }>("given-name-gender.ts");
  const names = [...Object.keys(app!.GIVEN_NAME_GENDER), ...app!.AMBIGUOUS_GIVEN_NAMES];
  assert.ok(names.length > 2900);
  assert.deepEqual(names.filter((n) => !isListedGiven(foldWord(n))), []);
  assert.deepEqual([...listedGivenNames()].filter((n) => !names.some((x) => foldWord(x) === foldWord(n))), []);
});

test("a couple under the husband's surname the wife has not recorded", () => {
  const rows: Row[] = [ORVALD, { id: "P0103", names: [["Jitka /Kvrdlišová/"]], sex: "F" }, FAMILY[0]!];
  const ged = file(rows, (w, r) => r === ORVALD && w.text(1, "NOTE", "Prokop a Jitka Lhotákovi; Prokop a Jitka Kvrdlišovi"), (w) => {
    w.record("@F0001@", "FAM");
    w.line(1, "HUSB", "@P0104@");
    w.line(1, "WIFE", "@P0103@");
  });
  assert.equal(textAt(protectGedcom(ged, options("initials", rows)).text, "@P0001@", "NOTE"), "P. L. a J. K.; Prokop Kvrdlišovi a J. K.");
});

test("a whole name in small letters goes, ordinary words of the same letters stay", () => {
  const family = (text: string) => noteOut(text, "initials", [...FAMILY, ...DEAD_LHOTAKS]);
  assert.equal(family("psala jitka lhotáková, lhotáková jitka, jitka lhotakova"), "psala J. L., J. L., J. L.");
  assert.equal(family("dopis od jitky lhotákové; Jitka lhotáková"), "dopis od J. L.; J. L.");
  assert.equal(family("orvald lhoták a jitka to ví"), "orvald lhoták a jitka to ví");
  const dana: Row = { id: "P0103", names: [["Dana /Malá/"]], sex: "F" };
  for (const text of ["daň daná malá", "daně malé i velké", "Dana malá, sestra větší"]) assert.equal(noteOut(text, "initials", [], dana), text);
  assert.equal(noteOut("přišla dana malá", "initials", [], dana), "přišla D. M.");
});

// ------------------------------------------------------------ a partner's surname, a given name in another language

/** Orvald's note over Jitka Kvrdlišová, her living husband Prokop Lhoták and their son; `couples` more, of the dead. */
function wedded(text: string, o: { more?: Row[]; couples?: [string, string][]; wife?: Row; husband?: string } = {}): string {
  const wife: Row = o.wife ?? { id: "P0103", names: [["Jitka /Kvrdlišová/"]], sex: "F" };
  const rows: Row[] = [ORVALD, wife, { ...FAMILY[0]!, names: [[`Prokop /${o.husband ?? "Lhoták"}/`]] }, FAMILY[1]!, ...(o.more ?? DEAD_LHOTAKS)];
  const ged = file(rows, (w, r) => r === ORVALD && w.text(1, "NOTE", text), (w) => {
    for (const [i, [husband, wife]] of ([["P0104", "P0103"], ...(o.couples ?? [])] as [string, string][]).entries()) {
      w.record(`@F000${i + 1}@`, "FAM");
      w.line(1, "HUSB", `@${husband}@`);
      w.line(1, "WIFE", `@${wife}@`);
    }
  });
  return textAt(protectGedcom(ged, options("initials", rows)).text, "@P0001@", "NOTE");
}

test("a woman under her partner's surname not recorded as hers: alone, in any case, with another name", () => {
  for (const [text, out] of [
    ["Psala Jitka Lhotáková.", "Psala J. K."],
    ["dopis od Jitky Lhotákové, s Jitkou Lhotákovou", "dopis od J. K., s J. K."],
    ["Lhotáková Jitka; Lhotáková, Jitka", "J. K.; J. K."],
    ["Jitka Kvrdlišová Lhotáková, Jitka Lhotáková Kvrdlišová", "J. K., J. K."],
    ["Jitka Marie Lhotáková", "J. K."],
    ["Jitka Lhoták; Jitka Lhotáks Brief", "J. K.; J. K. Brief"],
    ["psala jitka lhotáková", "psala J. K."],
    ["Prokop a Jitka Lhotákovi; Prokop a Jitka Kvrdlišovi", "P. L. a J. K.; Prokop Kvrdlišovi a J. K."],
    ["Psala Jitka Lhotáková.".normalize("NFD"), "Psala J. K."],
  ] as const) assert.equal(wedded(text), out, text);
  for (const [his, hers] of [["Kvrdlný", "Kvrdlná"], ["Tlumiwski", "Tlumiwska"], ["Tlumivek", "Tlumivková"], ["Tlumiver", "Tlumiverová"], ["Tlumivra", "Tlumivrová"], ["Jarní", "Jarní"], ["Ashgrove", "Ashgrove"], ["Λοτάκης", "Λοτάκης"]] as const)
    assert.equal(wedded(`Psala Jitka ${hers}, pak odešla`, { husband: his, more: [] }), "Psala J. K., pak odešla", hers);
});

test("a partner's surname: a dead namesake, a man of a like name, a short name or either word alone stay", () => {
  for (const text of ["Kmotra Jitka Lhotáková", "od Jitky Lhotákové", "Lhotáková Jitka", "jitka lhotáková"])
    assert.equal(wedded(text, { more: [dead("P0203", "Jitka /Lhotáková/", "F")] }), text);
  for (const text of ["J. Lhotáková", "Jitka a Lhotákovi", "Jitka, Lhotáková", "Barbora Lhotáková", "Eva Lhotáková, Jitka"]) assert.equal(wedded(text), text);
  const jana: Row = { id: "P0103", names: [["Jana /Kvrdlišová/"]], sex: "F" };
  assert.equal(wedded("grunt Jana Lhotáka, Janem Lhotákem; Jany Lhotákové", { wife: jana, more: [] }), "grunt Jana Lhotáka, Janem Lhotákem; J. K.");
});

test("a dead woman who would bear a partner's surname only by the same guess does not keep it", () => {
  const more = [dead("P0203", "Jitka /Tlumivarová/", "F"), ...DEAD_LHOTAKS];
  assert.equal(wedded("Jitka Lhotáková", { more, couples: [["P0201", "P0203"]] }), "J. K.");
});

test("a given name in another language of the registers goes beside the surname only", () => {
  const jiri: Row = { id: "P0103", names: [["Jiří /Lhoták/"]], sex: "M" };
  const out = (text: string, more: Row[] = DEAD_LHOTAKS, who = jiri) => noteOut(text, "initials", more, who);
  for (const [text, want] of [
    ["Georgius Lhoták, Georg Lhoták; Lhoták Georgius", "J. L., J. L.; J. L."],
    ["dům Georga Lhotáka", "dům J. L."],
    ["Georgius a Lhoták; Georg Novák; Georg", "Georgius a Lhoták; Georg Novák; Georg"],
    ["Georgius a Barbora Lhotákovi", "J. L. a Barbora Lhotákovi"],
  ] as const) assert.equal(out(text), want, text);
  // a dead man of that name in any language keeps it, and so does another name of the same letters
  for (const first of ["Georg", "Jiří"]) assert.equal(out("Georgius Lhoták", [dead("P0203", `${first} /Lhoták/`, "M")]), "Georgius Lhoták", first);
  const named = (first: string): Row => ({ ...jiri, names: [[`${first} /Lhoták/`]] });
  for (const text of ["Johanna Lhoták", "Johanna Lhotáková", "Josef Lhoták"]) assert.equal(out(text, [], named("Jan")), text);
  assert.equal(out("Paula Lhoták", [], named("Pavel")), "Paula Lhoták");
  assert.equal(wedded("Catharina Lhotáková", { wife: { id: "P0103", names: [["Kateřina /Kvrdlišová/"]], sex: "F" } }), "K. K.");
});

test("who stays of a list keeps the surname written as theirs too, never the husband's form after a wife", () => {
  const family = (text: string) => noteOut(text, "initials", [...FAMILY, ...DEAD_LHOTAKS]);
  assert.equal(family("Orvald und Jitka Lhoták"), "Orvald Lhoták und J. L.");
  assert.equal(family("Orvald a Jitka Lhotáková"), "Orvald a J. L.");
  const anna = { more: [...DEAD_LHOTAKS, dead("P0203", "Anna /Tlumivarová/", "F")], couples: [["P0201", "P0203"]] as [string, string][] };
  assert.equal(wedded("Anna a Jitka Lhotáková", anna), "Anna a J. K.");
  assert.equal(wedded("Anna a Jitka Lhotákovi", anna), "Anna Lhotákovi a J. K.");
});

test("the Czech reflexive \"se\" joins nobody", () => {
  const shed: Row = { id: "P0103", names: [["Vít /Kůlna/"]], sex: "M" };
  const text = "S VÍTEM [čp. 5] SE V KŮLNĚ NIKDO NESEŠEL";
  assert.equal(noteOut(text, "initials", [], shed), text);
  assert.equal(noteOut("Zuzana se Vítem Kůlnou", "initials", [{ id: "P0104", names: [["Zuzana /Kůlna/"]], sex: "F" }], shed), "Z. K. se V. K.");
});

test("the words of a record: a partner's surname and another language in square brackets", () => {
  const rows: Row[] = [ORVALD, { id: "P0103", names: [["Kateřina /Kvrdlišová/"]], sex: "F" }, FAMILY[0]!];
  const ged = file(rows, () => {}, (w) => {
    w.record("@F0001@", "FAM");
    w.line(1, "HUSB", "@P0104@");
    w.line(1, "WIFE", "@P0103@");
    w.record("@S0001@", "SOUR");
    w.line(1, "TITL", "Kateřina Lhotáková, Procopius Lhoták, 1985");
  });
  assert.equal(textAt(protectGedcom(ged, options("initials", rows)).text, "@S0001@", "TITL"), "[K. K.], [P. L.], 1985");
});

const N = "Jitka Lhotáková";

/** Every kind of text of the dead a file has, each naming the living Jitka. */
function everyText(n = N, short = "J. Lhotáková"): string {
  return file(
    [ORVALD, JITKA],
    (w, r) => {
      if (r !== ORVALD) return;
      w.line(1, "OCCU", `o ${n}`);
      w.line(1, "EVEN", `v ${n}`);
      w.line(2, "TYPE", `l ${n}`);
      w.line(2, "PLAC", "Lhota");
      w.line(2, "CAUS", `ec ${n}`);
      w.text(2, "NOTE", `en ${n}`);
      w.line(2, "_WITN", n);
      w.text(3, "NOTE", `wn ${n}`);
      w.line(2, "SOUR", "@S0001@");
      w.line(3, "PAGE", `fol. 1, ${n}`);
      w.line(3, "DATA");
      w.text(4, "TEXT", `${n}, ${short}`);
      w.line(1, "_STORY");
      w.line(2, "TITL", `t ${n}`);
      w.text(2, "TEXT", `x ${n}\n\n${n} y`);
      w.text(1, "NOTE", `n ${n}`);
      w.line(1, "OBJE");
      w.line(2, "FILE", `x/${n}.jpg`);
      w.line(2, "TITL", `mt ${n}`);
    },
    (w) => {
      w.record("@F0001@", "FAM");
      w.line(1, "HUSB", "@P0001@");
      w.text(1, "NOTE", `pn ${n}`);
      w.record("@S0001@", "SOUR");
      w.line(1, "TITL", `Letters of ${n}`);
      w.line(1, "PAGE", `ref ${n}`);
      w.text(1, "TEXT", `Milá ${n}, ${short}. Jitka.`);
      w.text(1, "NOTE", `lent by ${n}\n\nPřepis:\nMilá ${n}, ${short}\n\nPřeklad:\nDear ${n}, ${short}`);
      w.line(1, "OBJE");
      w.line(2, "TITL", `cap ${n}`);
    },
  );
}

test("every kind of text: by its rule, a record's words only in square brackets", () => {
  const rows = [ORVALD, JITKA];
  const out = protectGedcom(everyText(), options("initials", rows)).text;
  const at = (...tags: string[]) => textAt(out, "@P0001@", ...tags);
  assert.equal(at("OCCU"), "o J. L.");
  assert.equal(at("EVEN"), "v J. L.");
  assert.equal(at("EVEN", "TYPE"), "l J. L.");
  assert.equal(at("EVEN", "CAUS"), "ec J. L.");
  assert.equal(at("EVEN", "NOTE"), "en J. L.");
  assert.equal(at("EVEN", "_WITN"), "J. L.");
  assert.equal(at("EVEN", "_WITN", "NOTE"), "wn J. L.");
  assert.equal(at("EVEN", "SOUR"), "@S0001@");
  assert.equal(at("EVEN", "SOUR", "PAGE"), "fol. 1, [J. L.]");
  assert.equal(at("EVEN", "SOUR", "DATA", "TEXT"), "[J. L.], J. Lhotáková");
  assert.equal(at("_STORY", "TITL"), "t J. L.");
  assert.equal(at("_STORY", "TEXT"), "x J. L.\n\nJ. L. y");
  assert.equal(at("NOTE"), "n J. L.");
  assert.equal(at("OBJE", "TITL"), "mt J. L.");
  assert.equal(textAt(out, "@F0001@", "NOTE"), "pn J. L.");
  const source = (...tags: string[]) => textAt(out, "@S0001@", ...tags);
  assert.equal(source("TITL"), "Letters of [J. L.]");
  assert.equal(source("PAGE"), "ref [J. L.]");
  assert.equal(source("TEXT"), "Milá [J. L.], J. Lhotáková. Jitka.");
  assert.equal(source("NOTE"), "lent by J. L.\n\nPřepis:\nMilá [J. L.], J. Lhotáková\n\nPřeklad:\nDear [J. L.], J. Lhotáková");
  assert.equal(source("OBJE", "TITL"), "cap [J. L.]");
  for (const mode of MODES) {
    const text = protectGedcom(everyText(), options(mode, rows)).text;
    assert.doesNotMatch(text.replace(/^2 FILE .*$/gmu, ""), /Jitka Lhotákov/u, mode);
    for (const l of text.split("\n")) assert.ok(Buffer.byteLength(l) <= MAX_LINE_BYTES, l);
  }
});

test("texts that name nobody living stay to the byte, in every mode", () => {
  const ged = everyText("Ilvaine Ashgrove", "I. Ashgrove");
  const own = (text: string) => ["@P0001@", "@F0001@", "@S0001@"].map((x) => new RegExp(`^0 ${x} [^]*?(?=^0 )`, "mu").exec(text)![0]).join("");
  for (const mode of MODES) assert.equal(own(protectGedcom(ged, options(mode, [ORVALD, JITKA])).text), own(ged), mode);
});

test("a long text cut in the middle of a name: judged whole, cut again within the line's limit", () => {
  const rows = [ORVALD, JITKA];
  let inside = 0;
  for (let pad = 190; pad < 260; pad++) {
    const text = `${"ž".repeat(20)} ${"a".repeat(pad - 41)} Jitky Lhotákové a ${"dům ".repeat(90)}Lhotáková Jitka, klíč @ P0103.\nDruhý odstavec.`;
    const ged = file(rows, (w, r) => r === ORVALD && w.text(1, "NOTE", text));
    if (!ged.includes("Jitky Lhotákové")) inside++;
    const out = protectGedcom(ged, options("initials", rows)).text;
    assert.equal(textAt(out, "@P0001@", "NOTE"), text.replace("Jitky Lhotákové", "J. L.").replace("Lhotáková Jitka", "J. L.").replace("P0103.", "J. L."), String(pad));
    for (const l of out.split("\n")) assert.ok(Buffer.byteLength(l) <= MAX_LINE_BYTES, String(pad));
    assert.match(out, /@@/u);
  }
  assert.ok(inside > 10, `the name was cut in ${inside} of the files`);
});

test("another script, a decomposed name and a name with no capitals of its script", () => {
  const eleni: Row = { id: "P0103", names: [["Ελένη /Λοτάκη/"]], sex: "F" };
  assert.equal(noteOut("Κουμπάρα Ελένη Λοτάκη, σπίτι.", "initials", [], eleni), "Κουμπάρα Ε. Λ., σπίτι.");
  const nfd: Row = { ...JITKA, names: JITKA.names.map(([n, t]) => [n.normalize("NFD"), t] as [string, string?]) };
  const rows = [ORVALD, nfd];
  const raw = file(rows, () => {}).replace("1 REFN P0001", "1 NOTE U Jitky Lhotákové\n1 REFN P0001".normalize("NFD"));
  assert.equal(textAt(protectGedcom(raw, options("initials", rows)).text, "@P0001@", "NOTE"), "U J. L.");
  const hebrew: Row = { id: "P0103", names: [["רבקה /לוטק/"]], sex: "F" };
  assert.doesNotMatch(noteOut("אצל רבקה לוטק בבית", "hidden", [], hebrew), /רבקה/u);
});

test("a cut protects the living outside it and keeps a dead namesake outside it", () => {
  const velena: Row = { id: "P0300", names: [["Velena /Pelvorad/"]], sex: "F" };
  const all = [ORVALD, JITKA, velena, dead("P0200", "Jitka /Lhotáková/", "F")];
  const ged = file([ORVALD], (w) => w.text(1, "NOTE", "Psala Jitka Lhotáková a Velena Pelvorad (P0300)."));
  const whole = rawRecords(file(all, () => {}));
  for (const mode of MODES) {
    const out = protectGedcom(ged, { ...options(mode, all), whole });
    assert.equal(textAt(out.text, "@P0001@", "NOTE"), "Psala Jitka Lhotáková a žijící osoba (vynechána).", mode);
    assert.equal(out.living, 0, mode);
  }
});

test("a living person the file keeps in full stays named, and so does a namesake of theirs", () => {
  const ged = file([ORVALD, JITKA], (w, r) => r === ORVALD && w.text(1, "NOTE", "Psala Jitka Lhotáková (P0103)."));
  const out = protectGedcom(ged, { ...options("initials", [ORVALD, JITKA]), living: new Set() }).text;
  assert.equal(textAt(out, "@P0001@", "NOTE"), "Psala Jitka Lhotáková (P0103).");
});

test("the header: the tree's name through the rules, the app's list of surname forms as it is", () => {
  const rows = [ORVALD, JITKA];
  const list = `${SURNAME_GROUPS_MARK}: Jitka Lhotáková`;
  const ged = file(rows, () => {}).replace("1 SOUR STROM_RESEARCH", `1 SOUR STROM_RESEARCH\n1 NOTE Rodina Jitky Lhotákové\n1 NOTE ${list}`);
  const out = protectGedcom(ged, options("initials", rows)).text;
  assert.match(out, /^1 NOTE Rodina J\. L\.$/mu);
  assert.ok(out.includes(`1 NOTE ${list}\n`));
});
