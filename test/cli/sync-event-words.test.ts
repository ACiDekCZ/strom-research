// The words of an event with a name ("Soud": "Pře o louku.") and of a military service are lines of the event's note in
// the Strom app. What the person does with them there is done to them: rewritten, they are the event's new words and no
// note beside the old ones; taken off, they are gone; set back after a send, they are as they were; the research's own
// since, a question. A note beside them stays a note. The app of a file that never had them takes nothing off.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { givenTo, open } from "../all-facts.ts";
import { hasGit, World } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { planSync, readGedcom, receiveTree } from "../../src/core/sync.ts";
import { eventWordsBridge, eventWordsGiven, settleEventWords } from "../../src/core/eventwords.ts";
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

/** A bridge starts and says so beside the research; one of an older strom (before 1.47.0-beta.4) says no more than that. */
let starts = 0;
function bridgeStarts(w: World, by: "older" | "this"): void {
  const started = new Date(Date.UTC(2026, 11, 25, 8, 0, starts++)).toISOString();
  if (by === "this") eventWordsBridge(w.cwd, started);
  fs.writeFileSync(path.join(w.cwd, ".strom", "live-last.json"), JSON.stringify({ port: 40000, token: "0".repeat(32), pid: 1, started, root: fs.realpathSync(w.cwd), ended: { at: started, reason: "stopped", kind: "stopped" } }));
}
/** The research as one an older strom made: nothing said of its events' words. */
const madeByOlder = (w: World) => fs.rmSync(path.join(w.cwd, ".strom", "event-words.json"), { force: true });
const headOf = (w: World) => /^1 _STROM_HEAD (.+)$/mu.exec(givenTo(w))![1]!;

test("a file of a strom that gave no words of an event with a name: none taken off, what is written there is a note", opts, async () => {
  const w = await research({ source: true });
  try {
    madeByOlder(w);
    const older = army(court(byHand(w)));
    assert.deepEqual(changes(w, older), [], "as an older strom gave it");
    await send(w, noteOf(older, "E0001", () => ["Vyhrál ji."]));
    assert.deepEqual(now(w), [["EVEN", "Soud", COURT, "1850", "Vyhrál ji."], ["MILI", undefined, ARMY, "1848", undefined]]);
    // a newer strom starts: the app is moved on by one commit, from there on a file without them is one they were taken off in
    assert.equal(settleEventWords(open(w)), true);
    assert.equal(settleEventWords(open(w)), false, "once");
    assert.deepEqual(open(w).config.settled?.filter((x) => x.startsWith("event-words")), ["event-words-1"]);
    await send(w, noteOf(byHand(w), idOf(w, "EVEN"), (l) => l.filter((x) => x !== COURT)));
    assert.deepEqual(now(w)[0], ["EVEN", "Soud", undefined, "1850", "Vyhrál ji."]);
  } finally {
    w.cleanup();
  }
});

// Found by the verifier (N1): back on an older strom for a while, the app loaded there, a newer one again — the first
// send of anything took the words of the research's one to four such events off, unasked and unsaid.
for (const kind of ["EVEN", "MILI"])
  for (const count of [1, 2, 4])
    test(`${count} × ${kind}: back on an older strom and here again, the words stay; taken off in a file of this strom, they go`, opts, async () => {
      const w = new World();
      try {
        await w.withTree("Lhotákovi");
        await w.ok(["lang", "cs"]);
        await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P0001
        await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F", "--note", "Dcera mlynáře."]); // P0002
        const said = Array.from({ length: count }, (_, i) => `Popis číslo ${"IVX"[i % 3]}${i}.`);
        for (const [i, v] of said.entries()) await w.ok(["event", "add", "P0001", kind, ...(kind === "EVEN" ? ["--label", `Spor ${i}`] : []), "--value", v, "--date", String(1850 + i)]);
        const values = () => now(w).map((e) => e[2]).sort();
        const bare = (t: string) => said.reduce((x, v) => x.replace(`\n2 NOTE ${v}`, ""), t);
        const marie = (t: string, to: string) => t.replace("\n1 NOTE Dcera mlynáře.", `\n1 NOTE ${to}`);
        const notes = () => open(w).get<Person>("P0002")!.notes;
        madeByOlder(w);
        bridgeStarts(w, "older");
        // the update: the app holds the older file with work not sent
        const before = byHand(w);
        assert.equal(settleEventWords(open(w)), true);
        bridgeStarts(w, "this");
        assert.deepEqual(changes(w, bare(before)), [], "the update alone: a file from before it takes nothing off");
        // back on the older one, whose bridge gives the app the same state without them (1.46.0) or with them (a beta before)
        bridgeStarts(w, "older");
        const loaded = byHand(w);
        for (const at of ["an older bridge still the last", "this strom started again"]) {
          assert.deepEqual(changes(w, bare(loaded)), [], at);
          assert.deepEqual(changes(w, loaded), [], at);
          if (at.startsWith("an")) assert.equal(settleEventWords(open(w)), true, "begun again, the app moved on"), bridgeStarts(w, "this");
        }
        const first = await send(w, marie(bare(loaded), "Dcera kováře."));
        assert.match(JSON.stringify(notes()), /Dcera kováře\./u);
        assert.deepEqual(values(), [...said].sort());
        // the next send of the same copy, still not loaded: nothing gone either
        await send(w, marie(bare(byHand(w, loaded.replace(/^1 (?:SOUR|VERS|_STROM_APP_TREE).*\n/gmu, ""), first.intake)), "Dcera tesaře."));
        assert.deepEqual(values(), [...said].sort());
        assert.deepEqual(waits(w), []);
        // …loaded from this strom: every one taken off at once is the person's word, unasked
        const mine = byHand(w);
        assert.deepEqual(changes(w, mine), [], "nothing changed, no change");
        await send(w, bare(mine));
        assert.deepEqual(values(), said.map(() => undefined));
        assert.deepEqual(waits(w), []);
      } finally {
        w.cleanup();
      }
    });

test("what tells that the app was given the words: a research of this strom from its start; else states after an older one, no more once another ran", opts, async () => {
  const w = await research();
  try {
    const first = headOf(w);
    assert.equal(eventWordsGiven(w.cwd, first), true, "made by this strom");
    assert.equal(settleEventWords(open(w)), false, "nothing to say, no commit");
    bridgeStarts(w, "this");
    bridgeStarts(w, "this");
    assert.equal(eventWordsGiven(w.cwd, first), true, "its own bridges change nothing");
    assert.equal(eventWordsGiven(w.cwd, undefined), false);
    // an older strom without a bridge (its version ran here): begun again too
    assert.equal(settleEventWords(open(w), { from: "1.46.0" }), true);
    assert.equal(eventWordsGiven(w.cwd, first), false);
    const second = headOf(w);
    assert.equal(eventWordsGiven(w.cwd, second), true);
    assert.equal(eventWordsGiven(w.cwd, second.slice(0, 9)), true, "a hash said short");
    assert.equal(settleEventWords(open(w), { from: "1.47.0-beta.4" }), false, "a strom that gives them");
    bridgeStarts(w, "older");
    assert.equal(eventWordsGiven(w.cwd, second), false, "an older bridge may have given this state again");
    bridgeStarts(w, "this");
    assert.equal(eventWordsGiven(w.cwd, second), false, "…and that stays so when a bridge of this strom starts first");
    assert.equal(settleEventWords(open(w)), true);
    assert.equal(eventWordsGiven(w.cwd, headOf(w)), true);
    assert.deepEqual(open(w).config.settled?.filter((x) => x.startsWith("event-words")), ["event-words-2"]);
    // an older bridge still at work: it gives files until it is taken over from — only then it begins again
    bridgeStarts(w, "older");
    const live = path.join(w.cwd, ".strom", "live.json");
    fs.writeFileSync(live, JSON.stringify({ pid: process.ppid }));
    assert.equal(settleEventWords(open(w)), false);
    assert.equal(eventWordsBridge(w.cwd, "2026-12-25T09:00:00.000Z"), true, "begun by the bridge that takes over");
    fs.writeFileSync(path.join(w.cwd, ".strom", "live-last.json"), JSON.stringify({ started: "2026-12-25T09:00:00.000Z" }));
    fs.rmSync(live);
    assert.equal(eventWordsGiven(w.cwd, headOf(w)), false);
    assert.equal(settleEventWords(open(w)), true, "…and the app moved on");
    assert.equal(eventWordsGiven(w.cwd, headOf(w)), true);
    assert.equal(eventWordsBridge(w.cwd, "2026-12-25T09:00:01.000Z"), false);
    // its folder .strom gone (a research packed, brought from another computer)
    madeByOlder(w);
    assert.equal(eventWordsGiven(w.cwd, headOf(w)), false);
  } finally {
    w.cleanup();
  }
});

// Found by the verifier (N2): what a send after it stands on had no such event, so its words were not told from its note.
for (const whole of [false, true])
  test(`${whole ? "the person" : "the event"} deleted and sent, set back and sent: the words rewritten or taken off then are done to them`, opts, async () => {
    for (const to of ["Pře o les.", undefined]) {
      const w = await research();
      try {
        await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]); // P0002
        const given = givenTo(w);
        // (an edit before it: the words set back are those the app had last, not those it loaded)
        // (the window says which send its data hold, as the app does)
        const window = (since?: string) => byHand(w, given, since).replace(/^1 _STROM_SINCE (.*)\n/mu, "$&1 _STROM_BASE $1\n");
        const mill = (since?: string) => court(window(since), "Pře o mlýn.");
        const s0 = await send(w, mill());
        const gone = (t: string) =>
          whole
            ? t.split(/\n(?=0 )/u).filter((r) => !/\n1 REFN P0001/u.test(r)).join("\n")
            : t.split(/\n(?=[01] )/u).filter((r) => !/\n2 _STROM_EID E000[12]/u.test(r)).join("\n");
        assert.notEqual(gone(mill()), mill());
        const s1 = await send(w, gone(mill(s0.intake)));
        const s2 = await send(w, mill(s1.intake));
        assert.deepEqual(now(w).map((e) => [e[2], e[4]]), [["Pře o mlýn.", undefined], [ARMY, undefined]], "set back");
        assert.deepEqual(changes(w, mill(s2.intake)), [], "sent again, nothing new");
        const edited = (since: string) => army(court(window(since), to), to && "Sloužil u jízdy.");
        const s3 = await send(w, edited(s2.intake));
        assert.deepEqual(now(w).map((e) => [e[2], e[4]]), [[to, undefined], [to && "Sloužil u jízdy.", undefined]]);
        assert.deepEqual(waits(w), []);
        assert.deepEqual(changes(w, edited(s3.intake)), []);
        assert.deepEqual(changes(w, byHand(w)), [], "loaded: nothing to send");
      } finally {
        w.cleanup();
      }
    }
  });

test("the bridges themselves: this strom's keep the proof, one after an older strom's begins it again with one commit", opts, async () => {
  const w = await research();
  const last = path.join(w.cwd, ".strom", "live-last.json");
  try {
    const first = headOf(w);
    await w.ok(["live", "start"]);
    assert.equal(eventWordsGiven(w.cwd, first), true);
    await w.ok(["live", "stop", "--forget"]);
    assert.equal(eventWordsGiven(w.cwd, first), true, "its address forgotten");
    await w.ok(["live", "start"]);
    await w.ok(["live", "stop"]);
    assert.equal(headOf(w), first, "no commit of theirs");
    // an older strom's bridge ran since: its start in the same note, nothing in ours
    fs.writeFileSync(last, JSON.stringify({ ...JSON.parse(fs.readFileSync(last, "utf8")), started: "2026-12-25T08:00:00.000Z" }));
    assert.equal(eventWordsGiven(w.cwd, first), false);
    await w.ok(["live", "start"]);
    await w.ok(["live", "stop"]);
    assert.notEqual(headOf(w), first);
    assert.equal(eventWordsGiven(w.cwd, first), false);
    assert.equal(eventWordsGiven(w.cwd, headOf(w)), true);
  } finally {
    await w.run(["live", "stop"]);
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
