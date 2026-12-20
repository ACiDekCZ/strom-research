// The checks of a tree the Strom app makes too (spec 196): an alternative birth or death of another date, siblings of
// one given name, a mother's children born too close, a woman of her husband's surname (a lead), an exhumation no event
// after a death — the same findings as the app's on the shared cases (test/fixtures/quality/cases.json), decomposed
// input the same; a finding the person marked "not an error" is not found, an open conflict of the fact says it already.

import "../helpers.ts"; // run alone too: never the person's home and settings
import { after, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { create } from "../../src/core/records.ts";
import { importGedcom } from "../../src/core/import.ts";
import { treeChecks } from "../../src/core/treechecks.ts";
import { afterDeath } from "../../src/core/afterdeath.ts";
import { check, hasErrors } from "../../src/core/check.ts";
import { askOf, dismiss } from "../../src/core/quality.ts";
import { addMonths, dateDays, monthExact } from "../../src/core/gdate.ts";
import { altRecordOf, isExhumation } from "../../src/core/labelkind.ts";
import { report } from "../../src/commands/checks.ts";
import type { Conflict, Family, Person } from "../../src/core/model.ts";

const clock = fixedClock();
after(() => clock.stop());

const here = path.dirname(fileURLToPath(import.meta.url));
const CASES = JSON.parse(fs.readFileSync(path.join(here, "..", "fixtures", "quality", "cases.json"), "utf8")) as {
  kinds: string[];
  cases: { name: string; ged: string; findings: { kind: string; persons: string[]; subject?: string }[] }[];
};

/** The kinds the research computes; possibleDuplicate is the app's alone. */
const OURS = new Set(["altBirthDiffers", "altDeathDiffers", "sameNameSibling", "siblingsTooClose", "surnameAsHusband", "eventAfterDeath"]);

function folder(t: TestContext): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-treechecks-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A research of one GEDCOM file taken in; its people by their REFN (P0001 of the file → the research's ID, and back). */
function treeOf(t: TestContext, ged: string): { tree: Tree; byRefn: Map<string, string>; refnOf: Map<string, string> } {
  const tree = Tree.create(path.join(folder(t), "Lhotákovi"), "Lhotákovi", "cs", process.env);
  importGedcom(tree, ged, { input: "I0001", name: "case.ged", sha: crypto.createHash("sha256").update(ged).digest("hex") });
  const byRefn = new Map<string, string>();
  const refnOf = new Map<string, string>();
  for (const p of tree.list<Person>("person")) {
    const refn = p.refs?.find((r) => r.system === "refn")?.id;
    if (refn) {
      byRefn.set(refn, p.id);
      refnOf.set(p.id, refn);
    }
  }
  return { tree, byRefn, refnOf };
}

const key = (f: { kind: string; persons: string[]; subject?: string }) => `${f.kind} ${[...f.persons].sort().join(",")}${f.subject ? ` ${f.subject}` : ""}`;

/** What the research finds of the kinds it computes, its people as the file's REFN. */
function found(tree: Tree, refnOf: Map<string, string>): string[] {
  const all = [
    ...treeChecks(tree).map((f) => ({ kind: f.kind, persons: f.persons, subject: f.subject })),
    ...afterDeath(tree).map((a) => ({ kind: a.kind, persons: [a.person], subject: a.year })),
  ];
  return all.map((f) => key({ ...f, persons: f.persons.map((id) => refnOf.get(id) ?? id) })).sort();
}

test("the shared cases: the findings the app has of the kinds the research computes, decomposed input the same", (t) => {
  assert.deepEqual(CASES.kinds, ["altBirthDiffers", "altDeathDiffers", "sameNameSibling", "siblingsTooClose", "surnameAsHusband", "eventAfterDeath", "possibleDuplicate"]);
  assert.ok(CASES.cases.length >= 27);
  for (const c of CASES.cases) {
    const want = c.findings.filter((f) => OURS.has(f.kind)).map(key).sort();
    for (const [form, ged] of [["NFC", c.ged.normalize("NFC")], ["NFD", c.ged.normalize("NFD")]] as const) {
      const { tree, refnOf } = treeOf(t, ged);
      assert.deepEqual(found(tree, refnOf), want, `${c.name} (${form})`);
    }
    // a pair the app may say is one person twice is never siblings of one name (K2.2)
    for (const d of c.findings.filter((f) => f.kind === "possibleDuplicate"))
      assert.ok(!want.includes(key({ kind: "sameNameSibling", persons: d.persons })), c.name);
  }
});

test("dates to the day: as loose as written, the month's end, nine months on", () => {
  const day = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86_400_000;
  assert.deepEqual(dateDays("12 MAR 1850"), { first: day(1850, 3, 12), last: day(1850, 3, 12) });
  assert.deepEqual(dateDays("FEB 1852"), { first: day(1852, 2, 1), last: day(1852, 2, 29) });
  assert.deepEqual(dateDays("1850"), { first: day(1850, 1, 1), last: day(1850, 12, 31) });
  assert.deepEqual(dateDays("ABT 1850"), { first: day(1848, 1, 1), last: day(1852, 12, 31) });
  assert.deepEqual(dateDays("BEF 1850"), { first: day(1830, 1, 1), last: day(1850, 12, 31) });
  assert.deepEqual(dateDays("AFT 12 MAR 1850"), { first: day(1850, 3, 12), last: day(1870, 3, 12) });
  assert.deepEqual(dateDays("BET 1849 AND MAR 1850"), { first: day(1849, 1, 1), last: day(1850, 3, 31) });
  assert.deepEqual(dateDays("abt 1850"), dateDays("ABT 1850"));
  assert.equal(dateDays("Michaelmas 1850"), undefined);
  assert.equal(dateDays(undefined), undefined);
  // a year below 100 is no year of the 20th century
  assert.deepEqual(dateDays("12 MAR 861"), { first: day(861, 3, 12) + 0, last: day(861, 3, 12) });
  assert.equal(addMonths(day(1850, 3, 10), 9), day(1850, 12, 10));
  assert.equal(addMonths(day(1851, 5, 31), 9), day(1852, 2, 29));
  assert.equal(addMonths(day(1850, 5, 31), 9), day(1851, 2, 28));
  assert.ok(monthExact("MAR 1850") && monthExact("12 MAR 1850"));
  assert.ok(!monthExact("1850") && !monthExact("ABT MAR 1850") && !monthExact("BET MAR 1850 AND APR 1850") && !monthExact(undefined));
});

test("the app's alternative records and an exhumation: any of its languages, any case and accents; the value alone is none", () => {
  assert.equal(altRecordOf({ kind: "EVEN", label: "Narození (alternativní záznam)" }), "BIRT");
  assert.equal(altRecordOf({ kind: "EVEN", label: "narozeni (ALTERNATIVNI zaznam)".normalize("NFD") }), "BIRT");
  assert.equal(altRecordOf({ kind: "EVEN", label: "Zgon (alternatywny zapis)" }), "DEAT");
  assert.equal(altRecordOf({ kind: "EVEN", label: "Birth record" }), undefined);
  assert.equal(altRecordOf({ kind: "BIRT", label: "Death (alternative record)" }), undefined);
  for (const label of ["Exhumace", "EXHUMATION", "exhumierung", "Ekshumacja", "Exhumácia", "Exhumace".normalize("NFD"), "exhumacia"])
    assert.ok(isExhumation({ kind: "EVEN", label }), label);
  assert.ok(isExhumation({ kind: "EVEN", label: "Exhumace", value: "ostatky do hrobky" }));
  assert.ok(isExhumation({ kind: "EVEN", label: "Exhumace", value: "Exhumace" }), "1 EVEN Exhumace without a TYPE, as the app reads it");
  assert.ok(isExhumation({ kind: "EVEN", label: "Exhumace".normalize("NFD"), value: "exhumace" }));
  assert.ok(!isExhumation({ kind: "EVEN", label: "Přenesení ostatků" }));
  assert.ok(!isExhumation({ kind: "BURI", label: "Exhumace" }));
  assert.ok(!isExhumation({ kind: "EVEN", label: "Эксгумация" }), "a word the app does not write is none");
});

const GED = (body: string) => `0 HEAD\n1 GEDC\n2 VERS 5.5.1\n1 CHAR UTF-8\n${body}0 TRLR\n`;

test("K1.1 boundaries: the same day, a month holding the day, a misread day; retracted facts and people say nothing", (t) => {
  const person = (n: number, births: string[]) => `0 @I${n}@ INDI\n1 NAME Josef /Lhoták/\n1 SEX M\n1 REFN P${String(n).padStart(4, "0")}\n${births.map((d) => `1 BIRT\n2 DATE ${d}\n`).join("")}`;
  const { tree, byRefn, refnOf } = treeOf(
    t,
    GED(
      person(1, ["12 MAR 1850", "12 MAR 1850"]) +
        person(2, ["12 MAR 1850", "MAR 1850"]) +
        person(3, ["MAR 1850", "14 MAR 1850"]) +
        person(4, ["12 MAR 1850", "13 MAR 1850", "1849", "SEP 1849"]) +
        person(5, ["BET 1849 AND 1851", "1852"]) +
        person(6, ["ABT 1850", "1853"]) +
        person(7, ["1850", "861"]),
    ),
  );
  assert.deepEqual(found(tree, refnOf), ["altBirthDiffers P0004 1849", "altBirthDiffers P0004 1850", "altBirthDiffers P0005 1852", "altBirthDiffers P0006 1853", "altBirthDiffers P0007 0861"]);
  // a fact taken back is not sent, a person taken back or merged is no one
  const p4 = tree.get<Person>(byRefn.get("P0004")!)!;
  tree.put({ ...p4, events: p4.events.map((e) => (e.date === "13 MAR 1850" ? { ...e, status: "disproven" as const } : e)) }, { op: "event.edit", targets: [p4.id], summary: "test" });
  const p5 = tree.get<Person>(byRefn.get("P0005")!)!;
  tree.put({ ...p5, retracted: { at: "2026-11-18T12:00:00Z", reason: "test" } }, { op: "person.retract", targets: [p5.id], summary: "test" });
  assert.deepEqual(found(tree, refnOf), ["altBirthDiffers P0004 1849", "altBirthDiffers P0006 1853", "altBirthDiffers P0007 0861"]);
});

test("K1.1: an open conflict of the fact says it already; a resolved one does not hide it", (t) => {
  const { tree, byRefn, refnOf } = treeOf(t, GED("0 @I1@ INDI\n1 NAME Josef /Lhoták/\n1 SEX M\n1 REFN P0001\n1 BIRT\n2 DATE 1850\n1 BIRT\n2 DATE 1848\n1 DEAT\n2 DATE 1901\n1 DEAT\n2 DATE 1905\n"));
  const id = byRefn.get("P0001")!;
  assert.deepEqual(found(tree, refnOf), ["altBirthDiffers P0001 1848", "altDeathDiffers P0001 1905"]);
  const conflict = create<Conflict>(tree, "conflict", { title: "birth", fact: "BIRT", subject: [id], claims: [{ value: "1850" }, { value: "1848" }], state: "open" } as never, (c) => `+${c} conflict`);
  assert.deepEqual(found(tree, refnOf), ["altDeathDiffers P0001 1905"], "the birth's conflict hides the birth alone");
  tree.put({ ...tree.get<Conflict>(conflict.id)!, state: "resolved" }, { op: "conflict.resolve", targets: [conflict.id], summary: "test" });
  assert.deepEqual(found(tree, refnOf), ["altBirthDiffers P0001 1848", "altDeathDiffers P0001 1905"]);
});

test("K2.1: a stand-in birth year of a death and its age, a child of unknown relation is one's own, unknown sex fits", (t) => {
  const { tree, refnOf } = treeOf(
    t,
    GED(
      // the elder's birth from the age at death (†1850 aged 70: born 1779–1780), the younger *1790 (Lhotimír of an unknown sex)
      "0 @I1@ INDI\n1 NAME Lhotimír /Lhoták/\n1 SEX M\n1 REFN P0001\n1 DEAT\n2 DATE 1850\n2 AGE 70y\n1 FAMC @F1@\n" +
        "0 @I2@ INDI\n1 NAME Lhotimír /Lhoták/\n1 SEX U\n1 REFN P0002\n1 BIRT\n2 DATE 1790\n1 FAMC @F1@\n2 PEDI unknown\n" +
        // a child adopted is no child of one's own
        "0 @I3@ INDI\n1 NAME Lhotimír /Lhoták/\n1 SEX M\n1 REFN P0003\n1 BIRT\n2 DATE 1800\n1 FAMC @F1@\n2 PEDI adopted\n" +
        "0 @I4@ INDI\n1 NAME Ludmila /Lhotová/\n1 SEX F\n1 REFN P0004\n1 FAMS @F1@\n" +
        "0 @F1@ FAM\n1 WIFE @I4@\n1 CHIL @I1@\n1 CHIL @I2@\n1 CHIL @I3@\n",
    ),
  );
  assert.deepEqual(found(tree, refnOf), ["sameNameSibling P0001,P0002"]);
});

test("K2.1 any script: one given name in Cyrillic, decomposed the same", (t) => {
  const ged = GED(
    "0 @I1@ INDI\n1 NAME Йосиф /Лхотак/\n1 SEX M\n1 REFN P0001\n1 BIRT\n2 DATE 1801\n1 FAMC @F1@\n" +
      "0 @I2@ INDI\n1 NAME Йосиф /Лхотак/\n1 SEX M\n1 REFN P0002\n1 BIRT\n2 DATE 1809\n1 FAMC @F1@\n" +
      "0 @I3@ INDI\n1 NAME Йосиф Й. /Лхотак/\n1 SEX M\n1 REFN P0003\n1 BIRT\n2 DATE 1812\n1 FAMC @F1@\n" +
      "0 @I4@ INDI\n1 NAME Ёлка /Лхотак/\n1 SEX F\n1 REFN P0004\n1 FAMS @F1@\n" +
      "0 @F1@ FAM\n1 WIFE @I4@\n1 CHIL @I1@\n1 CHIL @I2@\n1 CHIL @I3@\n",
  );
  for (const g of [ged, ged.normalize("NFD")]) {
    const { tree, refnOf } = treeOf(t, g);
    assert.deepEqual(found(tree, refnOf), ["sameNameSibling P0001,P0002"]);
  }
});

test("K4.1: no couple of partners; a divorced couple is one; one finding of a couple of two families", (t) => {
  const { tree, byRefn, refnOf } = treeOf(
    t,
    GED(
      "0 @I1@ INDI\n1 NAME Marie /Lhotáková/\n1 SEX F\n1 REFN P0001\n1 FAMS @F1@\n1 FAMS @F2@\n" +
        "0 @I2@ INDI\n1 NAME Jan /Lhoták/\n1 SEX M\n1 REFN P0002\n1 FAMS @F1@\n1 FAMS @F2@\n" +
        "0 @I3@ INDI\n1 NAME Eva /Lhotová/\n1 SEX F\n1 REFN P0003\n1 FAMS @F3@\n" +
        "0 @I4@ INDI\n1 NAME Petr /Lhota/\n1 SEX M\n1 REFN P0004\n1 FAMS @F3@\n" +
        "0 @F1@ FAM\n1 HUSB @I2@\n1 WIFE @I1@\n1 MARR\n2 DATE 1870\n" +
        "0 @F2@ FAM\n1 HUSB @I2@\n1 WIFE @I1@\n1 DIV\n2 DATE 1880\n" +
        "0 @F3@ FAM\n1 HUSB @I4@\n1 WIFE @I3@\n",
    ),
  );
  assert.deepEqual(found(tree, refnOf), ["surnameAsHusband P0001,P0002", "surnameAsHusband P0003,P0004"]);
  // partners, never married (as the app's married-suggestion reads its partnership): no marriage, no lead
  const f3 = tree.list<Family>("family").find((f) => f.partners.includes(byRefn.get("P0004")!))!;
  tree.put({ ...f3, union: "partners" }, { op: "family.edit", targets: [f3.id], summary: "test" });
  assert.deepEqual(found(tree, refnOf), ["surnameAsHusband P0001,P0002"]);
});

test("a finding marked not an error is not found; strom check: warnings to look into, a hint blocks nothing and is no warning", (t) => {
  const { tree, byRefn } = treeOf(
    t,
    GED(
      "0 @I1@ INDI\n1 NAME Marie /Lhotáková/\n1 SEX F\n1 REFN P0001\n1 BIRT\n2 DATE 12 MAR 1850\n1 BIRT\n2 DATE 1849\n1 FAMS @F1@\n" +
        "0 @I2@ INDI\n1 NAME Jan /Lhoták/\n1 SEX M\n1 REFN P0002\n1 FAMS @F1@\n" +
        "0 @F1@ FAM\n1 HUSB @I2@\n1 WIFE @I1@\n",
    ),
  );
  const [w, h] = [byRefn.get("P0001")!, byRefn.get("P0002")!];
  const ours = () => check(tree).filter((f) => f.params?.kind);
  const first = ours();
  assert.deepEqual(
    first.map((f) => [f.level, f.code, f.params]),
    [
      ["warn", "alt-birth", { kind: "altBirthDiffers", persons: w, subject: "1849", detail: "* 12 MAR 1850 / 1849" }],
      ["info", "surname-as-husband", { kind: "surnameAsHusband", persons: [w, h].sort().join(","), detail: "Lhotáková ~ Lhoták" }],
    ],
  );
  assert.match(first[0]!.hint!, new RegExp(`strom quality dismiss altBirthDiffers ${w} --subject 1849`));
  assert.match(first[1]!.hint!, new RegExp(`strom quality dismiss surnameAsHusband ${[w, h].sort().join(" ")}$`));
  // a hint: no error, not counted as a warning, shown apart
  const hint = first.filter((f) => f.level === "info");
  assert.equal(hasErrors(hint), false);
  const r = report(hint, "ok");
  assert.equal(r.exitCode, 0);
  assert.equal(r.data.ok, true);
  assert.match(r.text, /^ok\n\n1 hint — leads, nothing wrong:\n/);
  const both = report(first, "ok");
  assert.match(both.text, /0 errors, 1 warning\n\n1 hint/);
  assert.match(report(first, "ok", "cs").text, /0 chyb, 1 varování\n\n1 stopa/);
  // marked: not found again
  dismiss(tree, askOf(tree, "altBirthDiffers", [w], "1849"), "research");
  dismiss(tree, askOf(tree, "surnameAsHusband", [h, w]), "research");
  assert.deepEqual(ours(), []);
  assert.equal(treeChecks(tree, true).length, 2, "marked: still there when asked for them all");
});
