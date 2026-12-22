// strom sync: what the user writes at the end of a long note in the Strom app comes in (1222). The longer a note, the
// more words the research had "said" already — a line made of them alone was taken for the app's own shape of it. Kept
// with the text as written: a person's note, a couple's, a fact's (behind its last word, behind strom's own line), a
// story, a transcript; any script, decomposed; the same file sent again brings nothing. And the note of a fact the user
// adds there — a burial, an exhumation — goes to the research and back.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Family, Person, Source } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const PERSON = { tty: true };
/** As the Strom app's bridge writes a send: the person's. */
const FROM_APP = { env: { STROM_FOR_APP: "1" } };

const get = <T>(w: World, id: string): T => Tree.open(w.cwd, w.env).get(id as never) as T;
async function exported(w: World): Promise<string> {
  const ged = path.join(w.dir, "strom.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
  return fs.readFileSync(ged, "utf8");
}
/** Sent and written, then sent again: nothing more, nor from the research's own next file. */
async function sent(w: World, text: string): Promise<{ changes: { kind: string; action: string; text?: string }[]; input: string }> {
  const file = path.join(w.dir, "z-aplikace.ged");
  fs.writeFileSync(file, text);
  const r = (await w.ok(["sync", file, "--apply", "--json"], FROM_APP)).json;
  fs.writeFileSync(path.join(w.dir, "znovu.ged"), text);
  assert.deepEqual((await w.ok(["sync", path.join(w.dir, "znovu.ged"), "--json"], PERSON)).json.changes, [], "sent again: nothing");
  fs.writeFileSync(path.join(w.dir, "vlastni.ged"), await exported(w));
  assert.deepEqual((await w.ok(["sync", path.join(w.dir, "vlastni.ged"), "--json"], PERSON)).json.changes, [], "the research's own file: nothing");
  return r;
}
function put(text: string, find: string | RegExp, by: string): string {
  const out = text.replace(find, () => by);
  assert.notEqual(out, text, `not in the file: ${find}`);
  return out;
}

const LONG = [
  "Otec koupil dům ve Lhotě roku 1871 a syn v něm žil s rodinou.",
  "Matka pocházela ze mlýna, dům po otci zdědil nejstarší syn.",
  "Rodina prodala pole a koupila louku u potoka.",
];
const RUSSIAN = ["Отец купил дом в деревне, сын жил там с семьёй.", "Мать была с мельницы, дом получил старший сын."];

for (const c of [
  { what: "a line of the note's own words", lines: LONG, added: "Syn zdědil dům." },
  { what: "the same decomposed (NFD)", lines: LONG, added: "Matka zdědila louku, syn pole.".normalize("NFD") },
  { what: "in a script that is not Latin", lines: RUSSIAN, added: "Сын купил дом." },
])
  test(`written at the end of a long note of a person and of a couple: ${c.what}`, opts, async () => {
    const w = new World();
    try {
      await w.withTree("Lhotákovi");
      await w.ok(["lang", "cs"]);
      await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON);
      await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F"], PERSON);
      await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"], PERSON);
      await w.ok(["note", "add", "P1", c.lines.join("\n")], PERSON);
      await w.ok(["note", "add", "F1", c.lines.join("\n")], PERSON);
      const last = c.lines.at(-1)!;
      const r = await sent(w, put(await exported(w), new RegExp(`2 CONT ${last}`, "gu"), `2 CONT ${last}\n2 CONT ${c.added}`));
      const added = c.added.normalize("NFC");
      for (const id of ["P0001", "F0001"]) {
        const said = get<Person | Family>(w, id).notes.map((n) => n.text).join("\n");
        assert.equal(said.split(added).length, 2, `${id}: once — ${said}`);
        for (const l of c.lines) assert.ok(said.includes(l), `${id}: ${l}`);
      }
      await w.ok(["sync", "undo", r.input], PERSON);
      assert.deepEqual(get<Person>(w, "P0001").notes.map((n) => n.text), [c.lines.join("\n")]);
    } finally {
      w.cleanup();
    }
  });

test("written behind a fact's note, behind strom's own line there and behind a birth's note the app keeps in the person's", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1850", "--place", "Lhota", "--note", "Narozen ve mlýně u potoka."], PERSON);
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1901", "--place", "Lhota"], PERSON);
    await w.ok(["event", "add", "P1", "BURI", "--date", "1901", "--place", "Lhota", "--note", "Hrob u zdi."], PERSON);
    const t = await exported(w);
    const lead = "Vodítko — nedoloženo záznamem.";
    // the app keeps a birth's note in the person's own, under its label
    let app = put(t, `2 NOTE ${lead}\n3 CONT Narozen ve mlýně u potoka.\n`, "");
    app = put(app, "3 CONT Hrob u zdi.", "3 CONT Hrob u zdi. Zeď u potoka.");
    app = put(app, /(1 DEAT\r?\n2 DATE 1901\r?\n2 PLAC Lhota\r?\n2 NOTE )Vodítko — nedoloženo záznamem\./u, `1 DEAT\n2 DATE 1901\n2 PLAC Lhota\n2 NOTE ${lead} Zemřel ve mlýně.`);
    app = put(app, "1 REFN P0001\n2 TYPE strom-research\n", `1 REFN P0001\n2 TYPE strom-research\n1 NOTE Birth: ${lead}\n2 CONT Narozen ve mlýně u potoka. Mlýn Lhota.\n`);
    const r = await sent(w, app);
    const p = get<Person>(w, "P0001");
    const note = (kind: string) => p.events.find((e) => e.kind === kind && !e.retracted)!.note;
    assert.equal(note("BURI"), "Hrob u zdi. Zeď u potoka.", JSON.stringify(r.changes));
    assert.equal(note("DEAT"), "Zemřel ve mlýně.", JSON.stringify(r.changes));
    assert.equal(note("BIRT"), "Narozen ve mlýně u potoka.");
    assert.deepEqual(p.notes.map((n) => n.text), ["Mlýn Lhota."], JSON.stringify(r.changes));
  } finally {
    w.cleanup();
  }
});

test("written at the end of a transcript: comes in whole", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["source", "add", "Křest Václava Lhotáka 1850", "--kind", "baptism", "--transcript", "Václav, syn Jana Lhotáka ze Lhoty."], PERSON);
    await w.ok(["event", "add", "P1", "CHR", "--date", "1850", "--place", "Lhota", "--cite", "S1"], PERSON);
    await sent(w, put(await exported(w), "Václav, syn Jana Lhotáka ze Lhoty.", "Václav, syn Jana Lhotáka ze Lhoty. Syn Jana."));
    const all = JSON.stringify(Tree.open(w.cwd, w.env).list<Source>("source")) + JSON.stringify(Tree.open(w.cwd, w.env).list("conflict"));
    assert.ok(all.includes("ze Lhoty. Syn Jana."), all);
  } finally {
    w.cleanup();
  }
});

test("written at the end of a story: comes in whole", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1850"], PERSON);
    await w.ok(["story", "set", "P1", "--title", "Dům ve Lhotě", "--text", LONG.join(" "), "--fact", "E0001"], PERSON);
    const last = LONG.at(-1)!;
    await sent(w, put(await exported(w), "louku u potoka.", "louku u potoka. Syn prodal dům."));
    const text = get<Person>(w, "P0001").story?.text ?? "";
    assert.ok(text.endsWith(`${last} Syn prodal dům.`), text);
  } finally {
    w.cleanup();
  }
});

test("the note of a fact the user adds in the app — a burial, an exhumation, a cremation, an event of their own, what an occupation says besides — is kept and goes back", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON);
    const facts = [
      ["BURI", "1 BURI\n2 DATE 1901", "Hrob u zdi."],
      ["EVEN", "1 EVEN\n2 TYPE Exhumation\n2 DATE 1920", "Přenesen do rodinné hrobky."],
      ["CREM", "1 CREM\n2 DATE 1921", "Popel v urně."],
      ["EVEN", "1 EVEN\n2 TYPE Úraz\n2 DATE 1890", "Упал с воза."],
      ["OCCU", "1 OCCU kovář\n2 DATE 1880", "Dílna za mostem."],
    ] as const;
    const at = "1 REFN P0001\n2 TYPE strom-research\n";
    const r = await sent(w, put(await exported(w), at, at + facts.map(([, l, n]) => `${l}\n2 NOTE ${n.normalize("NFD")}\n`).join("")));
    const p = get<Person>(w, "P0001");
    assert.deepEqual(p.events.map((e) => [e.kind, e.note]), facts.map(([k, , n]) => [k, n]), JSON.stringify(r.changes));
    const back = await exported(w);
    for (const [, , n] of facts) assert.equal(back.split(n).length, 2, `goes back once: ${n}`);
  } finally {
    w.cleanup();
  }
});

test("the app's JSON brings the note of a new fact as its GEDCOM does; strom's own words there are not the user's", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON);
    const id = Tree.open(w.cwd, w.env).config.id;
    const json = {
      version: 25,
      research: { id, head: (await exported(w)).match(/^1 _STROM_HEAD (\S+)/m)?.[1] },
      persons: {
        p1: {
          id: "p1", firstName: "Václav", lastName: "Lhoták", gender: "male", refn: "P0001",
          events: [
            { id: "e1", type: "exhumation", date: "1920", note: "Vodítko — nedoloženo záznamem.\nPřenesen do rodinné hrobky." },
            { id: "e2", type: "occupation", date: "1880", note: "kovář\nDílna za mostem." },
          ],
        },
      },
      partnerships: {},
    };
    const file = path.join(w.dir, "strom.json");
    fs.writeFileSync(file, JSON.stringify(json));
    const r = (await w.ok(["sync", file, "--apply", "--json"], FROM_APP)).json;
    assert.deepEqual(get<Person>(w, "P0001").events.map((e) => [e.kind, e.value, e.note]), [["EVEN", undefined, "Přenesen do rodinné hrobky."], ["OCCU", "kovář", "Dílna za mostem."]], JSON.stringify(r));
  } finally {
    w.cleanup();
  }
});
