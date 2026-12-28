// Two people joined in the Strom app as its file says it, for the tests of it (sync-merge.test.ts, sync-merge-sequences.test.ts).

import assert from "node:assert/strict";
import { World } from "../helpers.ts";
import type { Person } from "../../src/core/model.ts";
import { PERSON, inRecord, open, send, waits, without, withoutPerson } from "./sync-delete-matrix.helpers.ts";

export const S1 = ["--cite", "S1", "--status", "probable"];
export const S2 = ["--cite", "S2", "--status", "probable"];
export const BURI = ["BURI", "--date", "1850-05-01"];
export const HOME = ["RESI", "--date", "1850", "--place", "Lhota"];

/** Matouš (P0001) and Matoušek (P0002), each with these facts, two sources. */
export async function world(one: string[][], two: string[][]): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  for (const s of ["Zápis ve Lhotě", "Zápis v Dolní Lhotě"]) await w.ok(["source", "add", s, "--kind", "death", "--transcript", "Zapsáno."], PERSON);
  for (const [id, n, facts] of [["P0001", "Matouš", one], ["P0002", "Matoušek", two]] as const) {
    await w.ok(["person", "add", `${n} /Lhoták/`, "--sex", "M"], PERSON);
    for (const f of facts) await w.ok(["event", "add", id, ...f], PERSON);
  }
  return w;
}
export const factsIn = (r: string) => r.split(/\n(?=1 )/u).filter((f) => /^1 (?:BURI|RESI|OCCU)\b/u.test(f));
export const inOne = (text: string, id: string) => {
  let out = "";
  inRecord(text, id, (r) => ((out = r), ""));
  return out;
};
export const bare = (f: string) => (/\n2 _STROM_EID/u.test(f) ? without(f, /^2 _STROM_EID/u) : f);
/** The file of `gone` joined into `kept`: the facts of the one kept first, the other's after them without their numbers. */
export function joined(text: string, kept = "P0001", gone = "P0002"): string {
  let theirs: string[] = [];
  inRecord(text, gone, (r) => ((theirs = factsIn(r)), ""));
  const t = inRecord(withoutPerson(gone)(text), kept, (r) => [r, ...theirs.map(bare)].join("\n"));
  return t.replace(/^(1 _STROM_HEAD .*\n)/mu, `$11 _STROM_MERGED ${gone}\n2 _INTO ${kept}\n`);
}
/** Each fact of a person: its day, place, house, sources of the two (`+` the app's edits), who is at it. */
export const facts = (w: World, id = "P0001") =>
  open(w)
    .get<Person>(id)!
    .events.filter((e) => !e.retracted)
    .map((e) => [e.kind, e.date ?? "", e.house ?? "", e.citations.map((c) => c.source).filter((s) => s < "S0003").sort().join("+"), (e.participants ?? []).map((p) => p.name).join()].join("|"))
    .sort();
export const said = (r: { changes: any[] }) => r.changes.filter((c) => c.code !== "person.merged").map((c) => `${c.kind} ${c.action}`);
export const answer = async (w: World, side: "user" | "research") => {
  for (const x of waits(w)) await w.ok(["conflict", "resolve", x.id, "--take", side, "--reasoning", "The app's word."], PERSON);
};
/** The one fact of the file that says this, edited; `""` — taken out. */
export const edit = (text: string, id: string, what: RegExp, by: (f: string) => string) =>
  inRecord(text, id, (r) => {
    let n = 0;
    const out = r.split(/\n(?=1 )/u).flatMap((f) => (what.test(f) ? (n++, [by(f)].filter(Boolean)) : [f]));
    assert.equal(n, 1, `${what} once`);
    return out.join("\n");
  });
