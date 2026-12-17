// The Strom app's own lists, views of the table and portraits' crops in its GEDCOM (spec 168 U2, core/apprecords.ts):
// read as they came (`_DATA` literally, "@@" never undone), their references the file's people and families alone,
// written back so that a cut into CONC lines never splits a character — joined, the very same text.

import { test } from "node:test";
import assert from "node:assert/strict";
import { GedWriter } from "../../src/gedcom/lines.ts";
import { parseGedcomText } from "../../src/gedcom/parse.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { APP_DATA_MAX, cropOfObje, gedAppRecords, mapRefs, withoutAppRecords } from "../../src/core/apprecords.ts";

const file = (lines: string[]) => parseGedcomText([...lines, "0 TRLR", ""].join("\n"));
const head = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.50.0", "1 CHAR UTF-8"];

test("the header's marks, each item as it came; one unreadable or too large said, never taken; _STROM_NOTERR passed by", () => {
  const big = JSON.stringify({ name: "x".repeat(APP_DATA_MAX) });
  const { records } = file([
    ...head,
    "1 _STROM_LISTS Y", "2 _DROP favorites", "2 _DROP favorites", "2 _DROP Ženy z Lhoty",
    "1 _STROM_VIEWS Y",
    "1 _STROM_CROPS Y",
    "0 @L1@ _STROM_LIST", "1 _STROM_ID l-1", "1 _UPD 2026-11-20T10:00:00.000Z", '1 _DATA {"name":"Lhotákovi ","per', '2 CONC sons":["@I1@","@@I2@@",3]}',
    "0 @L2@ _STROM_LIST", "1 _STROM_ID l-2", "1 _UPD 2026-11-21T10:00:00Z", "1 _DEL Y",
    "0 @L3@ _STROM_LIST", "1 _STROM_ID l-3", "1 _UPD 2026-11-21T10:00:00Z", "1 _DATA [1,2]",
    "0 @L4@ _STROM_LIST", "1 _STROM_ID l-4", "1 _UPD včera", '1 _DATA {"name":"a"}',
    "0 @L5@ _STROM_LIST", "1 _UPD 2026-11-21T10:00:00Z", '1 _DATA {"name":"a"}',
    "0 @L6@ _STROM_LIST", "1 _STROM_ID l-6", "1 _UPD 2026-11-21T10:00:00Z", `1 _DATA ${big}`,
    "0 @V1@ _STROM_VIEW", "1 _STROM_ID 視点", "1 _UPD 2026-11-22T08:00:00+01:00", '1 _DATA {"columns":["name"]}',
    "0 @N1@ _STROM_NOTERR", "1 _STROM_KIND houseNoLocation", "1 _STROM_KEY lhota|9",
  ]);
  const got = gedAppRecords(records, records.find((r) => r.tag === "HEAD"));
  assert.deepEqual(got.lists, { drop: ["favorites", "Ženy z Lhoty"] });
  assert.equal(got.views, true);
  assert.equal(got.crops, true);
  assert.deepEqual(got.items, [
    { kind: "list", id: "l-1", upd: "2026-11-20T10:00:00.000Z", data: { name: "Lhotákovi ", persons: ["@I1@", "@@I2@@", 3] } },
    { kind: "list", id: "l-2", upd: "2026-11-21T10:00:00Z", del: true },
    { kind: "view", id: "視点", upd: "2026-11-22T08:00:00+01:00", data: { columns: ["name"] } },
  ]);
  assert.deepEqual(got.left, [
    { kind: "list", id: "l-3", code: "app.unreadable" },
    { kind: "list", id: "l-4", code: "app.unreadable" },
    { kind: "list", code: "app.unreadable" },
    { kind: "list", id: "l-6", code: "app.tooLarge" },
  ]);
  // a name in NFD (copied on a Mac) kept composed, keys too; the item's id the same
  const nfd = file([...head, "0 @L1@ _STROM_LIST", `1 _STROM_ID ${"lé".normalize("NFD")}`, "1 _UPD 2026-11-20T10:00:00Z", `1 _DATA ${JSON.stringify({ ["jméno".normalize("NFD")]: "Lhoták – Лхотак".normalize("NFD") })}`]);
  assert.deepEqual(gedAppRecords(nfd.records, nfd.records[0]).items, [{ kind: "list", id: "lé", upd: "2026-11-20T10:00:00Z", data: { jméno: "Lhoták – Лхотак" } }]);
  // none of the header's marks: none said
  const bare = file([...head]);
  assert.deepEqual(gedAppRecords(bare.records, bare.records[0]), { items: [], left: [] });
});

test("only strings that are a whole @X@ are references; keys and other text never", () => {
  const data = { "@I1@": "@I1@", name: "@I1@ and @F1@", list: ["@I1@", "@F1@", "@I9@", "@S1@", 7, null, { at: "@F1@" }] };
  const ref = (x: string) => ({ I1: "@P0007@", F1: null, I9: "@P0010@" })[x];
  assert.deepEqual(mapRefs(data, ref), { "@I1@": "@P0007@", name: "@I1@ and @F1@", list: ["@P0007@", null, "@P0010@", "@S1@", 7, null, { at: null }] });
});

test("a portrait's crop: its frame and lines as they came; none without a frame", () => {
  const { records } = file([...head, "0 @I1@ INDI", "1 OBJE", "2 FILE x.jpg", "2 _STROM_CROP 0.1,0.2,0.3,0.4", "3 _STROM_SHA " + "a".repeat(64), "3 _FAM @F1@", "3 _TURN 1", "3 _MIRROR Y", "1 OBJE", "2 _STROM_CROP"]);
  const [one, two] = records.find((r) => r.tag === "INDI")!.children.filter((c) => c.tag === "OBJE");
  assert.deepEqual(cropOfObje(one!), { box: "0.1,0.2,0.3,0.4", lines: [["_STROM_SHA", "a".repeat(64)], ["_FAM", "@F1@"], ["_TURN", "1"], ["_MIRROR", "Y"]] });
  assert.equal(cropOfObje(two!), undefined);
});

test("fuzz: a _DATA cut into CONC lines anywhere — emoji, combining marks, CJK, '@', runs of spaces — joined is the very same text", () => {
  const pieces = ["👩🏽‍🌾", "🇨🇿", "é", "Lhoták", "李", "漢字", "@", "@@", "  ", " ", "ж", "ạ̈", "\\\"", "x"];
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let round = 0; round < 300; round++) {
    let name = "";
    const n = 1 + Math.floor(next() * 400);
    for (let i = 0; i < n; i++) name += pieces[Math.floor(next() * pieces.length)];
    const text = JSON.stringify({ name, persons: ["@P0001@"] });
    const w = new GedWriter();
    w.record("@L1@", "_STROM_LIST");
    w.literal(1, "_DATA", text);
    const lines = w.toString().split("\n");
    for (const l of lines) assert.ok(Buffer.byteLength(l, "utf8") <= 255, l);
    assert.doesNotMatch(w.toString(), /�/u);
    const node = parseGedcomText(w.toString()).records[0]!.children.find((c) => c.tag === "_DATA")!;
    assert.equal(node.raw ?? node.value, text, `round ${round}`);
    // its lines no warning of the export's check (a person sees it at each export of a long list)
    assert.deepEqual(validateGedcom(["0 HEAD", "1 CHAR UTF-8", ...lines.filter(Boolean), "0 TRLR"].join("\n")).filter((f) => /CONC/u.test(f.message)), [], `round ${round}`);
    // a combining mark never begins a line, an emoji's parts never on two
    for (const l of lines.filter((x) => x.startsWith("2 CONC "))) assert.doesNotMatch(l.slice(7), /^[̀-ͯ‍\u{1F3FB}-\u{1F3FF}]/u, l);
  }
});

test("what an agent may search of a file: the lists, views, crops and the header's marks emptied, every other line where it was", () => {
  const text = ["0 HEAD", "1 _STROM_LISTS Y", "2 _DROP favorites", "1 CHAR UTF-8", "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 OBJE", "2 _STROM_CROP 0,0,1,1", "3 _FAM @F1@", "2 FILE x.jpg", "0 @L1@ _STROM_LIST", "1 _STROM_ID l", '1 _DATA {"name":"Лхотаки"}', "2 CONC x", "0 TRLR"].join("\n");
  assert.deepEqual(withoutAppRecords(text).split("\n"), ["0 HEAD", "", "", "1 CHAR UTF-8", "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 OBJE", "", "", "2 FILE x.jpg", "", "", "", "", "0 TRLR"]);
});
