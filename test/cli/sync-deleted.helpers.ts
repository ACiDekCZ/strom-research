// The research of the tests of what was deleted in the Strom app before (sync-deleted-earlier.test.ts), and of the file
// the app itself sent of it (test/fixtures/app-deleted/make.ts). Made-up names only.

import { World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Person } from "../../src/core/model.ts";

const PERSON = { tty: true };

/**
 * Josef (P1: a birth of S1, an occupation of no record, a second name of S1, a second name of none) and Anna (P2: a death
 * of no record, its age and cause), married (F1, no record) with Karel (P3: a christening of S3 with a godfather) and
 * Marie (P4: nothing of a record); Jan (P5: nothing); Marie's marriage with Petr (F2, P6: no record, no child); Tomáš and Eva (P7, P8) with Vít (P9, F3: no record).
 */
export async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."]); // S0001
    await w.ok(["source", "add", "Křest Karla Lhotáka 1840", "--kind", "baptism", "--transcript", "Karel, syn Josefa Lhotáka."]); // S0002
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", "--place", "Lhota", "--cite", "S1"], PERSON); // E0001
    await w.ok(["event", "add", "P1", "OCCU", "--value", "tkadlec", "--date", "1850"], PERSON); // E0002
    await w.ok(["name", "add", "P1", "Joseph /Lhottak/", "--cite", "S1"], PERSON);
    await w.ok(["person", "add", "Anna /Lhotecká/", "--sex", "F"], PERSON);
    await w.ok(["event", "add", "P2", "DEAT", "--date", "1870", "--place", "Lhota", "--age", "55", "--cause", "souchotiny"], PERSON); // E0003
    await w.ok(["person", "add", "Karel /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["event", "add", "P3", "CHR", "--date", "1840", "--place", "Lhota", "--cite", "S2", "--with", "godparent:Matěj Lhotský"], PERSON); // E0004
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"], PERSON);
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["person", "add", "Petr /Lhotský/", "--sex", "M"], PERSON);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3", "--child", "P4"], PERSON);
    await w.ok(["event", "add", "F1", "MARR", "--date", "1835", "--place", "Lhota", "--with", "witness:Václav Lhotský"], PERSON); // E0005
    await w.ok(["family", "add", "--partner", "P6", "--partner", "P4"], PERSON);
    await w.ok(["event", "add", "F2", "MARR", "--date", "1865", "--place", "Lhota"], PERSON); // E0006
    for (const [n, s] of [["Tomáš /Lhotský/", "M"], ["Eva /Lhotská/", "F"], ["Vít /Lhotský/", "M"]] as const) await w.ok(["person", "add", n, "--sex", s], PERSON); // P0007–P0009
    await w.ok(["family", "add", "--partner", "P7", "--partner", "P8", "--child", "P9"], PERSON);
  });
  return w;
}

/** 138 people more, 58 of them Matěj, as a file of the app brings them. */
export const manyPeople = () => Array.from({ length: 138 }, (_, i) => `0 @N${i + 1}@ INDI\n1 NAME ${i < 58 ? "Matěj" : "Klement"} ${i + 1} /Lhotský/\n1 SEX M\n1 BIRT\n2 DATE ${1701 + i}`).join("\n");

/** The people of the research who are Matěj, and Jan (P5): 59. */
export const deletedMany = (w: World) => [...Tree.open(w.cwd, w.env).list<Person>("person").filter((p) => p.names[0]!.given.startsWith("Matěj")).map((p) => p.id), "P0005"];

/**
 * What the research says besides a fact's own note, and its own notes of every kind: a marriage with a note (E0007), a
 * birth with a note and the record's words (E0008), a possible one (E0009), a couple's note, a person's, two stories.
 */
export async function withWords(w: World): Promise<void> {
  await w.ok(["event", "add", "F3", "MARR", "--date", "1842", "--place", "Lhota", "--note", "Svatba byla v domě nevěsty."], PERSON);
  await w.ok(["event", "add", "P7", "BIRT", "--date", "1815", "--place", "Lhota", "--cite", "S1", "--quote", "syn Jana Lhotského, podruha", "--note", "Kmotr v zápise chybí."], PERSON);
  await w.ok(["event", "add", "P8", "BIRT", "--date", "1820", "--cite", "S2", "--status", "possible", "--note", "Rok podle věku při svatbě."], PERSON);
  await w.ok(["note", "add", "F1", "Rodina žila ve Lhotě na gruntu."], PERSON);
  await w.ok(["note", "add", "P3", "Vyučil se ve Lhotě."], PERSON);
  await w.ok(["story", "set", "P3", "--text", "Karel se narodil ve Lhotě.", "--title", "Karel ze Lhoty", "--fact", "E4", "--final"], PERSON);
  await w.ok(["story", "set", "F1", "--text", "Josef a Anna se vzali ve Lhotě.", "--title", "Svatba ve Lhotě", "--fact", "E5", "--final"], PERSON);
}
