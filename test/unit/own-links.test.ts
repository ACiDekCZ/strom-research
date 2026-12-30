// Every record the person's own computer gets is a sound one, whatever in it names something that does not go with the
// task — the session that wrote a fact, corrected a note or proved a name above all (core/taskcut.ts within, spec 201 U1).
// Of whole records (test/whole-records.ts), and of them with each word of theirs being a number itself. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { FIELDS, outgoing, type Living, type Rule, type Table } from "../../src/core/handfields.ts";
import type { AnyRecord } from "../../src/core/model.ts";
import { within } from "../../src/core/taskcut.ts";
import { recordHere, theirsIn, type Taking } from "../../src/core/tasknumbers.ts";
import { linkedWithin, takenRecord } from "../../src/core/taskopen.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { AT, SESSION, wholeRecords } from "../whole-records.ts";

type Raw = Record<string, unknown>;
type At = (string | number)[];
const NOBODY = { ids: new Set(), about: new Map(), sources: new Set(), label: "", together: [] } as unknown as Living;
const wrong = (r: AnyRecord): string[] => validateRecord(r).map((p) => `${r.id} ${p.path} ${p.message}`);

/** Whether a place in a record is in what goes whole: links the cut does not look for, so that nothing of theirs need go. */
function whole(r: AnyRecord, at: At): boolean {
  let rule: Rule | Table | undefined = FIELDS[r.type] as Table;
  for (const k of at) if (typeof k === "string" && typeof rule === "object") rule = rule[k];
  return rule === "V";
}
/** What goes with a record: all it names itself but its session, nothing of what is named in what goes whole. */
const beside = (r: AnyRecord): Map<string, AnyRecord> => new Map([[r.id, r], ...words(r).filter((at) => !whole(r, at)).map((at) => [String(at.reduce((o: any, k) => o[k], r)), r] as const).filter(([id]) => id !== SESSION)]);
const went = (r: AnyRecord): AnyRecord => within(outgoing(r, "own", NOBODY).record!, beside(r), () => undefined);

/** Where each word of a record is. */
function words(v: unknown, at: At = []): At[] {
  if (typeof v === "string") return [at];
  return v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => words(x, [...at, Array.isArray(v) ? Number(k) : k])) : [];
}
function set(r: AnyRecord, at: At, value: string): AnyRecord {
  const out = JSON.parse(JSON.stringify(r)) as AnyRecord; // (nothing of it shared)
  let o = out as unknown as Record<string | number, any>;
  for (const k of at.slice(0, -1)) o = o[k];
  o[at.at(-1)!] = value;
  return out;
}
/** Never a word somebody wrote nor a link: a day, an address. */
const MADE = /^\d{4}-|^https?:/;
/** Each record as it is, and with one word of what goes whole a number of what does not go; only what is a sound record. */
function* each(ids: string[]): Generator<{ r: AnyRecord; what: string }> {
  for (const r of wholeRecords()) {
    yield { r, what: r.id };
    for (const at of words(r)) for (const id of ids) {
      if (!whole(r, at) || MADE.test(String(at.reduce((o: any, k) => o[k], r)))) continue;
      // only a session writes; what strom counts its own items by is never such a number
      if ((at.at(-1) === "by" && !id.startsWith("N")) || ["id", "item"].includes(String(at.at(-1)))) continue;
      const x = set(r, at, id);
      if (!validateRecord(x).length) yield { r: x, what: `${r.id} ${at.join(".")} ${id}` };
    }
  }
}

test("the whole records hold every field that goes to the own computer whole", () => {
  const left: string[] = [];
  const look = (table: Table, values: unknown[], at: string): void => {
    for (const [k, rule] of Object.entries(table)) {
      const of = values.flatMap((v) => (v && typeof v === "object" ? [(v as Raw)[k]] : [])).flat().filter((v) => v !== undefined);
      if (rule === "V" && !of.length) left.push(`${at}.${k}`);
      else if (typeof rule === "object" && of.length) look(rule, of, `${at}.${k}`);
    }
  };
  for (const r of wholeRecords()) {
    assert.deepEqual(wrong(r), []);
    look(FIELDS[r.type] as Table, [r], r.type);
  }
  assert.deepEqual(left, []);
  assert.deepEqual(Object.keys(FIELDS).filter((t) => t !== "session" && !wholeRecords().some((r) => r.type === t)), []);
});

test("a record stays sound without what does not go, whatever of it names that; so does the one opened from it", () => {
  const bad: string[] = [];
  let n = 0;
  for (const { r, what } of each(["N0999", "P0999"])) {
    n++;
    const x = went(r);
    const taken = takenRecord(x, "own", new Set());
    if (validateRecord(x).length) bad.push(`${what}: ${wrong(x).join(", ")}`);
    else if (taken) assert.doesNotThrow(() => linkedWithin([taken], beside(r)), what);
  }
  assert.ok(n > 500, String(n));
  assert.deepEqual(bad.slice(0, 20), []);
});

test("who wrote it is told by a word, its text and day stay as they are", () => {
  const [p] = wholeRecords() as any[];
  const x = went(p) as any;
  // (a note taken back goes as it was written, core/taskcut.ts FOREIGN)
  assert.ok(!JSON.stringify(x, (k, v) => (k === "retractedNotes" ? undefined : v)).includes(SESSION));
  for (const at of [(r: any) => r.events[0].verified, (r: any) => r.names[0].verified, (r: any) => r.events[0].noteEdits[0], (r: any) => r.notes[0].edits[0], (r: any) => r.retractedNames[0].retracted]) {
    assert.deepEqual([at(x).by, at(x).at, at(x).reason, at(x).text], ["research", AT, at(p).reason, at(p).text]);
  }
});

test("taken in from there: numbers of there in such fields get the ones of here, a session of there is the one that takes it in", () => {
  const bad: string[] = [];
  for (const { r, what } of each(["N900002", "P900007", "S900007"])) {
    const t = { ids: new Map([["P900007", "P0044"]]), now: (id: string) => id, by: "N0050", at: AT, audience: "own" } as unknown as Taking;
    const x = recordHere(r, t);
    const y = [...theirsIn(x), ...wrong(x)];
    if (y.length) bad.push(`${what}: ${y.join(", ")}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
  const p = set(wholeRecords()[0]!, ["events", 0, "verified", "by"], "N900002");
  const t = { ids: new Map(), now: (id: string) => id, by: "N0050", at: AT, audience: "own" } as unknown as Taking;
  assert.equal((recordHere(p, t) as any).events[0].verified.by, "N0050");
});

test("what another program's family tree wrote is no number of ours: a path that looks like one goes and comes as it is", () => {
  const of = (type: string) => wholeRecords().find((r) => r.type === type)!;
  const t = { ids: new Map([["P900007", "P0044"]]), now: (id: string) => id, by: "N0050", at: AT, audience: "own" } as unknown as Taking;
  for (const word of ["P0999", "P900007", "E900007", "S0901"]) {
    for (const [r, at] of [[of("source"), ["cited", "files", 0, "file"]], [of("source"), ["cited", "key"]], [of("input"), ["cited", 0, "file"]]] as [AnyRecord, At][]) {
      const x = set(r, at, word);
      const along = new Map([...beside(x), ["S0901", x], ["M0901", x]]); // the family tree itself goes too
      for (const y of [within(outgoing(x, "own", NOBODY).record!, along, () => undefined), recordHere(x, t)]) assert.equal(at.reduce((o: any, k) => o[k], y), word, `${r.id} ${at.join(".")} ${word}`);
    }
  }
});

test("a day of a source with a year of somebody living left out of it: no day at all, the source goes", () => {
  const living = { ...NOBODY, ids: new Set(["P0050"]), asked: ["P0050"], years: new Map([["P0050", new Set(["1990"])]]), together: ["vojtechlhotak"], scrub: { free: (x: string) => x, record: (x: string) => x } } as unknown as Living;
  const s = { ...(wholeRecords().find((r) => r.type === "source") as any), date: "3 MAY 1990" } as AnyRecord;
  assert.deepEqual(wrong(s), []);
  assert.equal((went(s) as any).date, "3 MAY 1990");
  assert.deepEqual([wrong(outgoing(s, "other", living).record!), (outgoing(s, "other", living).record as any).date], [[], undefined]);
});
