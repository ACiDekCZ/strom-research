// The words of an event with a name ("Soud": "Pře o louku.") and of a military service are lines of the event's note in
// the Strom app. What the person does with them there is done to them: rewritten, they are the event's new words and no
// note beside the old ones; taken off, they are gone; set back after a send, they are as they were; the research's own
// since, a question. A note beside them stays a note. The app of a file that never had them takes nothing off.

import { test } from "node:test";
import assert from "node:assert/strict";
import { givenTo, open } from "../all-facts.ts";
import { hasGit, World } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { planSync, readGedcom, receiveTree } from "../../src/core/sync.ts";
import { EVENT_WORDS_SETTLED, settleEventWords } from "../../src/core/eventwords.ts";
import type { Conflict, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 600_000 };
const COURT = "Pře o louku.";
const ARMY = "Sloužil u pěšího pluku.";

/** A made-up person with an event with a name and a military service; `source`: a record gives them; `note`: a note beside the words. */
async function research(o: { source?: boolean; note?: string } = {}): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["source", "add", "Pozemková kniha Lhota", "--kind", "other", "--transcript", "Josef Lhoták."]); // S0001
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P0001
  const more = [...(o.source ? ["--cite", "S0001", "--information", "primary", "--status", "proven"] : []), ...(o.note ? ["--note", o.note] : [])];
  await w.ok(["event", "add", "P0001", "EVEN", "--label", "Soud", "--value", COURT, "--date", "1850", ...more]); // E0001
  await w.ok(["event", "add", "P0001", "MILI", "--value", ARMY, "--date", "1848", ...more]); // E0002
  return w;
}

/** The file as the app writes it back, by hand: its head and which send it is a copy of. */
const byHand = (w: World, text = givenTo(w), since?: string): string =>
  text
    .replace(/^1 SOUR STROM_RESEARCH\n(?:2 .*\n)*/mu, "1 SOUR STROM\n2 VERS 3.41.0\n")
    .replace(/^(1 _STROM_HEAD .*\n)/mu, `$11 _STROM_APP_TREE treeA\n${since ? `1 _STROM_SINCE ${since}\n` : ""}`);
/** The note of an event of the file, its lines edited. */
const noteOf = (text: string, id: string, edit: (lines: string[]) => string[]): string => {
  const records = text.split(/\n(?=[01] )/u).map((r) => {
    if (!r.includes(`\n2 _STROM_EID ${id}`)) return r;
    const was = /\n2 NOTE (.*(?:\n3 CONT.*)*)/u.exec(r);
    const lines = edit(was ? was[1]!.split(/\n3 CONT ?/u) : []);
    const rest = was ? r.replace(was[0], () => "") : r;
    return lines.length ? `${rest}\n2 NOTE ${lines.join("\n3 CONT ")}` : rest;
  });
  return records.join("\n");
};
const put = (text: string, was: string, now?: string) => (lines: string[]) => lines.flatMap((l) => (l === was ? (now ? [now] : []) : [l]));
const court = (t: string, now?: string) => noteOf(t, "E0001", put(t, COURT, now));
const army = (t: string, now?: string) => noteOf(t, "E0002", put(t, ARMY, now));

/** The number of the person's event of a kind now (a record's fact edited is another one). */
const idOf = (w: World, kind: string): string => open(w).get<Person>("P0001")!.events.find((e) => !e.retracted && e.kind === kind)!.id;

async function send(w: World, text: string): Promise<{ input: string; intake: string }> {
  const r = receiveTree(w.cwd, w.env, text, { plan: false });
  const out = await w.ok(["sync", r.file, "--apply", "--json"], { env: { STROM_FOR_APP: "1" } });
  return { input: (out.json as { input: string }).input, intake: r.intake };
}
const changes = (w: World, text: string): string[] => planSync(open(w), readGedcom(text, "cs"), "conflict", { sent: true }).changes.map((c) => `${c.kind} ${c.action}`);
/** The person's events now: what each says and its note. */
const now = (w: World) =>
  open(w)
    .get<Person>("P0001")!
    .events.filter((e) => !e.retracted)
    .map((e) => [e.kind, e.label, e.value, e.date, e.note])
    .sort((a, b) => (a[0]! < b[0]! ? -1 : 1));
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((c) => c.state === "open" && !c.retracted);
const both = (value: [string | undefined, string | undefined], note?: string) => [["EVEN", "Soud", value[0], "1850", note], ["MILI", undefined, value[1], "1848", note]];

for (const source of [false, true]) {
  const by = source ? "a record gives" : "no record gives";
  test(`words ${by}, rewritten in the app: the event's new words, no note beside; set back after the send, as they were with no question`, opts, async () => {
    const w = await research({ source });
    try {
      const given = givenTo(w);
      assert.match(given, /\n2 NOTE Pře o louku\./u);
      assert.deepEqual(changes(w, byHand(w)), [], "nothing changed, no change");
      assert.deepEqual(changes(w, byHand(w).normalize("NFD")), [], "its accents written apart, no change");
      const edited = (since?: string) => army(court(byHand(w, given, since), "Pře o les."), "Sloužil u jízdy.");
      const first = await send(w, edited());
      assert.deepEqual(now(w), both(["Pře o les.", "Sloužil u jízdy."]));
      assert.deepEqual(waits(w), []);
      // the app has not loaded the research since: the same window again, then its edit taken back
      assert.deepEqual(changes(w, edited(first.intake)), [], "sent again, nothing new");
      await send(w, byHand(w, given, first.intake));
      assert.deepEqual(now(w), both([COURT, ARMY]));
      assert.deepEqual(waits(w), []);
      // …and the same through strom sync undo
      const again = await send(w, byHand(w, noteOf(givenTo(w), idOf(w, "EVEN"), put(givenTo(w), COURT, "Pře o potok."))));
      assert.equal(now(w)[0]![2], "Pře o potok.");
      await w.ok(["sync", "undo", again.input, "--reason", "zpět"], { tty: true });
      assert.deepEqual(now(w), both([COURT, ARMY]));
    } finally {
      w.cleanup();
    }
  });

  test(`words ${by}, taken off in the app: gone, the event stays; set back, they are there again`, opts, async () => {
    const w = await research({ source });
    try {
      const given = givenTo(w);
      const first = await send(w, army(court(byHand(w, given))));
      assert.deepEqual(now(w), both([undefined, undefined]));
      assert.deepEqual(waits(w), []);
      await send(w, byHand(w, given, first.intake));
      assert.deepEqual(now(w), both([COURT, ARMY]));
      assert.deepEqual(waits(w), []);
    } finally {
      w.cleanup();
    }
  });

  test(`words ${by} and a note beside them: each its own, an edit of one leaves the other`, opts, async () => {
    const w = await research({ source, note: "Dle pamětníka." });
    try {
      const given = givenTo(w);
      assert.deepEqual(changes(w, byHand(w)), []);
      await send(w, army(court(byHand(w), "Pře o les."), "Sloužil u jízdy."));
      assert.deepEqual(now(w), both(["Pře o les.", "Sloužil u jízdy."], "Dle pamětníka."));
      // the note alone, and a line written under it
      const t = byHand(w);
      const notes = (text: string, id: string) => noteOf(text, id, (l) => l.map((x) => (x === "Dle pamětníka." ? "Dle kroniky." : x)).concat("Prý."));
      await send(w, notes(notes(t, idOf(w, "EVEN")), idOf(w, "MILI")));
      assert.deepEqual(now(w), both(["Pře o les.", "Sloužil u jízdy."], "Dle kroniky.\nPrý."));
      assert.deepEqual(waits(w), []);
      assert.ok(given);
    } finally {
      w.cleanup();
    }
  });

  test(`words ${by}, changed by the research since: the person's edit is asked about, never written over`, opts, async () => {
    for (const off of [false, true]) {
      const w = await research({ source });
      try {
        const t = byHand(w);
        await w.ok(["event", "edit", "E0001", "--value", "Pře o mlýn.", "--reason", "kniha"]);
        await w.ok(["event", "edit", "E0002", "--value", "Sloužil u dělostřelectva.", "--reason", "kniha"]);
        assert.deepEqual(changes(w, t).filter((c) => !c.endsWith(" report")), [], "unedited: the research's newer words stay");
        await send(w, off ? army(court(t)) : army(court(t, "Pře o les."), "Sloužil u jízdy."));
        assert.deepEqual(now(w), both(["Pře o mlýn.", "Sloužil u dělostřelectva."]));
        assert.equal(waits(w).length, 2, JSON.stringify(waits(w).map((c) => c.title)));
        for (const c of waits(w)) await w.ok(["conflict", "resolve", c.id, "--take", "user", "--reasoning", "platí"], { tty: true });
        assert.deepEqual(now(w), both(off ? [undefined, undefined] : ["Pře o les.", "Sloužil u jízdy."]));
      } finally {
        w.cleanup();
      }
    }
  });
}

test("a line written under the words is a note of the event; the words with no note keep standing", opts, async () => {
  const w = await research();
  try {
    await send(w, noteOf(noteOf(byHand(w), "E0001", (l) => [...l, "Vyhrál ji."]), "E0002", (l) => ["Podle vyprávění.", ...l]));
    assert.deepEqual(now(w), [["EVEN", "Soud", COURT, "1850", "Vyhrál ji."], ["MILI", undefined, ARMY, "1848", "Podle vyprávění."]]);
    // both at once: the words rewritten and a line under them
    await send(w, noteOf(byHand(w), "E0001", () => ["Pře o les.", "Prohrál ji."]));
    assert.deepEqual(now(w)[0], ["EVEN", "Soud", "Pře o les.", "1850", "Prohrál ji."]);
  } finally {
    w.cleanup();
  }
});

test("a file of a strom that gave no words of an event with a name: none taken off, what is written there is a note", opts, async () => {
  const w = await research({ source: true });
  try {
    const tree = open(w);
    tree.withTreeLock(() => {
      tree.updateConfig((c) => void (c.settled = (c.settled ?? []).filter((x) => x !== EVENT_WORDS_SETTLED)), { op: "tree.settle", summary: "a research of an older strom" });
      tree.commit("a research of an older strom");
    });
    const older = army(court(byHand(w)));
    assert.deepEqual(changes(w, older), [], "as an older strom gave it");
    await send(w, noteOf(older, "E0001", () => ["Vyhrál ji."]));
    assert.deepEqual(now(w), [["EVEN", "Soud", COURT, "1850", "Vyhrál ji."], ["MILI", undefined, ARMY, "1848", undefined]]);
    // told once by a newer strom: from that commit on a file without them is one they were taken off in
    assert.equal(settleEventWords(open(w)), true);
    assert.equal(settleEventWords(open(w)), false, "once");
    await send(w, noteOf(byHand(w), idOf(w, "EVEN"), (l) => l.filter((x) => x !== COURT)));
    assert.deepEqual(now(w)[0], ["EVEN", "Soud", undefined, "1850", "Vyhrál ji."]);
  } finally {
    w.cleanup();
  }
});

test("through the app itself: the words rewritten, taken off and set back in the note of the event", { ...opts, skip: opts.skip || !appSrc() }, async () => {
  const w = await research({ source: true });
  try {
    const parser: any = await appModule("ged-parser.ts");
    const exporter: any = await appModule("ged-exporter.ts");
    const given = givenTo(w);
    const data = parser.convertToStrom(parser.parseGedcom(given)).data;
    const research = { id: /^1 _STROM_TREE (.+)$/mu.exec(given)![1]!.trim(), head: /^1 _STROM_HEAD (.+)$/mu.exec(given)![1]!.trim(), appTree: "treeA" };
    const out = (edit: (e: any) => void, since?: string): string => {
      const d = structuredClone(data);
      for (const p of Object.values(d.persons) as any[]) for (const e of p.events ?? []) edit(e);
      return exporter.exportToGedcom(d, "Lhotákovi", { research: { ...research, ...(since ? { since } : {}) }, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content;
    };
    const words = (e: any, map: Record<string, string>) => {
      const key = ["note", "notes", "description"].find((k) => typeof e[k] === "string" && map[e[k]] !== undefined);
      if (!key) return;
      if (map[e[key]]) e[key] = map[e[key]];
      else delete e[key];
    };
    assert.deepEqual(changes(w, out(() => undefined)), []);
    const first = await send(w, out((e) => words(e, { [COURT]: "Pře o les.", [ARMY]: "Sloužil u jízdy." })));
    assert.deepEqual(now(w), both(["Pře o les.", "Sloužil u jízdy."]));
    const second = await send(w, out(() => undefined, first.intake));
    assert.deepEqual(now(w), both([COURT, ARMY]));
    await send(w, out((e) => words(e, { [COURT]: "", [ARMY]: "" }), second.intake));
    assert.deepEqual(now(w), both([undefined, undefined]));
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});
