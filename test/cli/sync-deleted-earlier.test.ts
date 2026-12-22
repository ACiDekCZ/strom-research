// What the user deleted in the Strom app and an older strom only noted (1222): one item of What waits (W-D) with the
// whole list, from what the inbox remembers of each send — whose, what, when it was sent, whether a record gives it. The
// chosen are taken away with their history, the others kept, or all kept; nothing goes by itself, decided once, all of
// it put back by --undo. Never listed: what is gone since, put back in the app, asked about, what the app was never
// given; none in an archive. In the terminal (strom sync deleted, the menu) and through the bridge. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { deletedMany, manyPeople, setUp, withWords } from "./sync-deleted.helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { receiveTree, receivedAll } from "../../src/core/sync.ts";
import { archiveWaiting, waitingFor } from "../../src/core/waiting.ts";
import { deletionsNoted } from "../../src/core/deletions.ts";
import type { Family, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
const APP = "https://beta.stromapp.info";

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const person = (w: World, id: string) => open(w).get<Person>(id)!;
const family = (w: World, id: string) => open(w).get<Family>(id)!;
const facts = (r: Person | Family, kind: string) => r.events.filter((e) => e.kind === kind && !e.retracted);

/** The research as the app is given it, in one tree of the app. */
const given = (w: World, tree = "treeA") => exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, `$11 _STROM_APP_TREE ${tree}\n`);
let sent = 0;
/** A send of the app through its inbox, written as the bridge writes it (or by an agent). */
async function send(w: World, text: string, as: { env: Record<string, string> } = FROM_APP): Promise<any> {
  const marked = text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SENT s${++sent}\n`);
  const r = receiveTree(w.cwd, w.env, marked, { plan: false });
  const out = await w.ok(["sync", r.file, "--apply", "--json"], as);
  return { ...out.json, intake: r.intake };
}
/** The copy as it is after that send: the user's further edits stand on it. */
const since = (text: string, intake: string) => text.replace(/^1 _STROM_SINCE .*\r?\n/mu, "").replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SINCE ${intake}\n`);
/** The record of a person or a family by its REFN, edited. */
const inRecord = (t: string, refn: string, edit: (r: string) => string) => {
  const out = t.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${refn}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${refn}`);
  return out;
};
/** A block of a record (its line and what is under it) out. */
const without = (r: string, line: RegExp) => {
  const lines = r.split("\n");
  const i = lines.findIndex((l) => line.test(l));
  assert.ok(i >= 0, `${line} in ${r}`);
  const level = Number(lines[i]![0]);
  let j = i + 1;
  while (j < lines.length && Number(lines[j]![0]) > level) j++;
  return [...lines.slice(0, i), ...lines.slice(j)].join("\n");
};
const xref = (t: string, id: string) => (assert.ok(t.includes(`\n0 @${id}@ `)), `@${id}@`);
/** Someone deleted in the app: their record and every line that names them. */
const withoutPerson = (t: string, id: string) => {
  const x = xref(t, id);
  return t.split(/\n(?=0 )/u).filter((r) => !r.startsWith(`0 ${x} `)).join("\n").split("\n").filter((l) => !new RegExp(`^1 (HUSB|WIFE|CHIL) ${x}$`, "u").test(l)).join("\n");
};
/** What the window's data hold, said by a newer app (_STROM_BASE). */
const base = (text: string, b: string) => text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_BASE ${b}\n`);
/** A deletion as an older strom kept it with the send: not written, "gone". */
const gone = (kind: string, params: Record<string, string>) => ({ kind, ...(params.person ? { person: params.person } : {}), ...(params.family ? { family: params.family } : {}), ...(params.fact ? { fact: params.fact } : {}), why: "report", code: "gone", params });
/**
 * A send that deleted things, as an older strom left it: an edit written (Jan's occupation), the deletions only noted.
 * Josef's occupation E0002, his other name (S1 gives it), Anna's death E0003, the child Marie of F1, the partner Petr of
 * F2, Jan (P5) whole, a note of Karel's; what is no deletion or cannot be told is left out.
 */
async function noted(w: World): Promise<{ text: string; intake: string }> {
  await w.ok(["note", "add", "P3", "Vyučil se ve Lhotě."], PERSON);
  const text = given(w);
  const r = await send(w, inRecord(text, "P0006", (x) => x.replace("\n1 REFN P0006", "\n1 OCCU mlynář\n1 REFN P0006")));
  note(w, r.intake, [
    gone("fact.gone", { person: "P0001", fact: "OCCU", event: "E0002" }),
    gone("name.gone", { person: "P0001", name: "Joseph /Lhottak/" }),
    gone("fact.gone", { person: "P0002", fact: "DEAT", event: "E0003" }),
    gone("child.gone", { family: "F0001", child: "P0004" }),
    gone("partner.gone", { family: "F0002", person: "P0006" }),
    gone("person.gone", { person: "P0005" }),
    gone("note.gone", { person: "P0003", note: "1" }),
    // never given to the app, no such fact; a detail of a fact; one an archive kept; another reason
    gone("fact.gone", { person: "P0001", fact: "OCCU", event: "E0099" }),
    gone("fact.part", { person: "P0003", fact: "CHR", event: "E0004" }),
    { ...gone("fact.gone", { person: "P0001", fact: "BIRT", event: "E0001" }), why: "kept", code: "kept" },
  ]);
  // (the file as the app sent it: Karel's note not in it any more)
  const kept = path.join(w.cwd, ".strom", "sync", receivedAll(w.cwd).find((x) => x.intake === r.intake)!.keptAs!);
  const was = fs.readFileSync(kept, "utf8");
  fs.writeFileSync(kept, inRecord(was, "P0003", (x) => without(x, /^1 NOTE Vyučil/u)));
  return { text: since(text, r.intake), intake: r.intake };
}
/** What a send of the inbox says it did not write, as an older strom would have kept it. */
function note(w: World, intake: string, notWritten: unknown[], count = notWritten.length) {
  const file = path.join(w.cwd, ".strom", "sync", `received-${intake}.json`);
  const r = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.ok(r.counted, "the state it was counted on");
  fs.writeFileSync(file, JSON.stringify({ ...r, notWritten, notWrittenCount: count }));
}
const whats = (w: World) => deletionsNoted(open(w)).map((d) => `${d.what} ${d.event ?? d.child ?? d.person ?? d.family}`);
const ALL = ["fact E0002", "name P0001", "fact E0003", "child P0004", "partner P0006", "person P0005", "note P0003"];
const keyOf = (w: World, what: string) => deletionsNoted(open(w)).find((d) => `${d.what} ${d.event ?? d.child ?? d.person ?? d.family}` === what)!.key;
const item = (w: World) => waitingFor(open(w)).filter((x) => x.item.kind === "deleted").map((x) => x.item);
const state = (w: World) => JSON.stringify([open(w).list<Person>("person"), open(w).list<Family>("family")].flat().map((r) => { const { updated: _u, ...x } = r as any; return [x.id, x.retracted?.reason, x.names, x.events?.filter((e: any) => !e.retracted).map((e: any) => [e.id, e.status, e.value, e.date]), x.children, x.partners, x.notes?.map((n: any) => n.text)]; }));

test("deletions an older strom only noted: one item with the whole list; the chosen taken away, the rest kept, never asked again; --undo puts all back", opts, async () => {
  const w = await setUp();
  try {
    await noted(w);
    assert.deepEqual(whats(w), ALL);
    const [it, ...more] = item(w);
    assert.equal(more.length, 0);
    assert.deepEqual([it!.id, it!.section, it!.group.key, it!.phase, it!.actions, it!.count], ["W-D", "decide", "app", "todo", ["answer"], 7]);
    assert.match(it!.what, /^7 údajů smazaných dříve v aplikaci Strom a dosud ve výzkumu – odvolat, nebo ponechat\?$/u);
    const list = (await w.ok(["sync", "deleted", "--json"])).json;
    assert.equal(list.count, 7);
    const by = (what: string) => list.items.find((d: any) => d.key === keyOf(w, what));
    assert.deepEqual([by("fact E0002").name, by("fact E0002").person, by("fact E0002").fact, by("fact E0002").backed], ["Josef Lhoták", "P0001", "OCCU", undefined]);
    assert.match(by("fact E0002").text, /tkadlec/u);
    assert.equal(by("name P0001").backed, true, "a record gives it");
    assert.match(by("note P0003").text, /Vyučil se ve Lhotě/u);
    assert.match(by("partner P0006").text, /Marie Lhotáková/u);
    assert.ok(list.items.every((d: any) => /^d[0-9a-f]{10}$/u.test(d.key) && !Number.isNaN(Date.parse(d.sentAt))));

    // an agent decides nothing
    const agent = await w.run(["sync", "deleted", "--keep"], { env: { CLAUDECODE: "1" } });
    assert.notEqual(agent.code, 0);
    assert.deepEqual(whats(w), ALL);

    const was = state(w);
    const take = ["fact E0002", "child P0004", "partner P0006", "person P0005", "note P0003"].map((x) => keyOf(w, x));
    const r = (await w.ok(["sync", "deleted", ...take.flatMap((k) => ["--take", k]), "--take", "d0000000000", "--json"], PERSON)).json;
    assert.deepEqual(r, { answer: "take", taken: 5, kept: 2, missing: ["d0000000000"] });
    assert.deepEqual(facts(person(w, "P0001"), "OCCU"), []);
    assert.ok(person(w, "P0001").events.some((e) => e.id === "E0002" && e.retracted), "its history is kept");
    assert.equal(facts(person(w, "P0002"), "DEAT").length, 1, "not chosen: kept");
    assert.ok(!family(w, "F0001").children.some((c) => c.person === "P0004"));
    assert.deepEqual(family(w, "F0002").partners, ["P0004"]);
    assert.ok(person(w, "P0005").retracted);
    assert.equal(person(w, "P0003").notes.length, 0);
    assert.deepEqual([whats(w), item(w)], [[], []]);
    assert.equal((await w.run(["check"])).code, 0);
    assert.equal((await w.run(["guard"])).code, 0);

    assert.deepEqual((await w.ok(["sync", "deleted", "--undo", "--json"], PERSON)).json, { answer: "undo", restored: 5 });
    assert.equal(state(w), was);
    assert.deepEqual(whats(w), ALL);

    assert.deepEqual((await w.ok(["sync", "deleted", "--keep", "--json"], PERSON)).json, { answer: "keep", taken: 0, kept: 7 });
    assert.equal(state(w), was);
    assert.deepEqual([whats(w), item(w)], [[], []]);
    const again = await w.run(["sync", "deleted", "--keep"], PERSON);
    assert.notEqual(again.code, 0, "nothing waits any more");
  } finally {
    w.cleanup();
  }
});

/**
 * 58 trades of Jan's (P5) and the couple's child Marie, Josef's other name and Karel's note deleted in the app in one send, as an older strom left
 * it: 61 not written, the first 50 kept with the send. In the file besides: a trade said anew without its ID, Tomáš's child moved to other parents.
 */
async function manyNoted(w: World): Promise<{ intake: string; kept: string; trades: string[] }> {
  await w.ok(["note", "add", "P3", "Vyučil se ve Lhotě."], PERSON);
  const trades = Array.from({ length: 58 }, (_, i) => `1 OCCU řemeslo ${i + 1}\n2 DATE ${1801 + i}`).join("\n");
  await send(w, inRecord(given(w), "P0005", (x) => x.replace("\n1 REFN P0005", `\n${trades}\n1 REFN P0005`)));
  const ids = facts(person(w, "P0005"), "OCCU").map((e) => e.id);
  assert.equal(ids.length, 58);
  const r = await send(w, inRecord(given(w), "P0006", (x) => x.replace("\n1 REFN P0006", "\n1 OCCU mlynář\n1 REFN P0006")));
  note(w, r.intake, ids.slice(0, 50).map((event) => gone("fact.gone", { person: "P0005", fact: "OCCU", event })), 61);
  const kept = path.join(w.cwd, ".strom", "sync", receivedAll(w.cwd).find((x) => x.intake === r.intake)!.keptAs!);
  let t = inRecord(fs.readFileSync(kept, "utf8"), "P0005", (x) => ids.reduce((y) => without(y, /^1 OCCU/u), x));
  t = inRecord(t, "F0001", (x) => without(x, /^1 CHIL @P0004@/u));
  t = inRecord(t, "P0001", (x) => without(x, /^1 NAME Joseph/u));
  t = inRecord(t, "P0003", (x) => without(x, /^1 NOTE Vyučil/u));
  t = inRecord(t, "P0002", (x) => x.replace(/^(1 DEAT(?:\r?\n[2-9].*)*?)\r?\n2 _STROM_EID E0003/mu, "$1").replace("2 DATE 1870", "2 DATE 1871"));
  t = inRecord(t, "F0003", (x) => without(x, /^1 CHIL @P0009@/u)).replace(/\n(?=0 TRLR)/u, "\n0 @X9@ FAM\n1 HUSB @P0005@\n1 CHIL @P0009@\n");
  fs.writeFileSync(kept, t);
  return { intake: r.intake, kept, trades: ids };
}

test("more than 50 deleted in one send: the rest is found by the file the app sent, all of them listed and decided; what is only changed or moved is none", opts, async () => {
  const w = await setUp();
  try {
    const { intake, kept, trades } = await manyNoted(w);
    const all = [...trades.map((e) => `fact ${e}`), "name P0001", "note P0003", "child P0004"];
    assert.deepEqual(whats(w).sort(), [...all].sort());
    assert.equal(item(w)[0]!.count, 61);
    const list = (await w.ok(["sync", "deleted", "--json"])).json;
    assert.deepEqual([list.count, list.items.length, list.more], [61, 61, undefined]);
    // known once: said the same with the file tidied away
    assert.ok(fs.existsSync(path.join(w.cwd, ".strom", "cache", `deleted-${intake}.json`)));
    fs.renameSync(kept, `${kept}-`);
    assert.equal((await w.ok(["sync", "deleted", "--json"])).json.count, 61);
    fs.renameSync(`${kept}-`, kept);
    const take = [`fact ${trades[57]}`, "child P0004"].map((x) => keyOf(w, x));
    assert.deepEqual((await w.ok(["sync", "deleted", ...take.flatMap((k) => ["--take", k]), "--json"], PERSON)).json, { answer: "take", taken: 2, kept: 59 });
    assert.deepEqual([facts(person(w, "P0005"), "OCCU").length, whats(w)], [57, []]);
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

for (const named of [true, false]) test("59 people deleted in one send with the only trade and the only death of the tree: an older strom did not count these two (a kind the file has nowhere) — " + (named ? "all of them listed, no more is said" : "told of an app that names its tree only"), opts, async () => {
  const w = await setUp();
  try {
    const more = Array.from({ length: 140 }, (_, i) => `0 @N${i + 1}@ INDI\n1 NAME ${i < 58 ? "Matěj" : "Klement"} ${i + 1} /Lhotský/\n1 SEX M\n1 BIRT\n2 DATE ${1701 + i}`).join("\n");
    await send(w, given(w).replace(/\n(?=0 TRLR)/u, `\n${more}\n`));
    const many = open(w).list<Person>("person").filter((p) => p.names[0]!.given.startsWith("Matěj")).map((p) => p.id);
    assert.equal(many.length, 58);
    const people = [...many, "P0005"];
    const r = await send(w, inRecord(given(w), "P0006", (x) => x.replace("\n1 REFN P0006", "\n1 NOTE Mlynář ve Lhotě.\n1 REFN P0006")));
    // as strom 1.45 kept it: 59 people and the child, 50 of them told
    note(w, r.intake, people.slice(0, 50).map((x) => gone("person.gone", { person: x })), 60);
    const kept = path.join(w.cwd, ".strom", "sync", receivedAll(w.cwd).find((x) => x.intake === r.intake)!.keptAs!);
    const was = fs.readFileSync(kept, "utf8");
    let t = people.reduce(withoutPerson, was);
    t = inRecord(t, "P0001", (x) => without(x, /^1 OCCU/u));
    t = inRecord(t, "P0002", (x) => without(x, /^1 DEAT/u));
    t = inRecord(t, "F0003", (x) => without(x, /^1 CHIL/u));
    // an app that does not name its tree may keep no such kind: the two are not told as deleted
    fs.writeFileSync(kept, named ? t : t.replace(/^1 _STROM_APP_TREE .*\r?\n/mu, ""));
    const all = [...people.map((x) => `person ${x}`), ...(named ? ["fact E0002", "fact E0003"] : []), "child P0009"];
    assert.deepEqual(whats(w).sort(), [...all].sort());
    const list = (await w.ok(["sync", "deleted", "--json"])).json;
    assert.deepEqual([list.count, list.items.length, list.more], [all.length, all.length, undefined]);
  } finally {
    w.cleanup();
  }
});

/**
 * 59 people, the only trade, the only death and a child's parents deleted in the Strom app 3.40.0, as strom 1.45 left it:
 * 60 not written, 50 kept — with the file the app itself wrote (test/fixtures/app-deleted), edited further.
 */
async function sentByApp(w: World, edit: (t: string) => string = (t) => t, count = 60): Promise<string[]> {
  await withWords(w);
  await send(w, given(w).replace(/\n(?=0 TRLR)/u, `\n${manyPeople()}\n`));
  const people = deletedMany(w);
  assert.equal(people.length, 59);
  const at = head(w);
  const r = await send(w, inRecord(given(w), "P0006", (x) => x.replace("\n1 REFN P0006", "\n1 NOTE Mlynář ve Lhotě.\n1 REFN P0006")));
  note(w, r.intake, people.slice(0, 50).map((x) => gone("person.gone", { person: x })), count);
  const kept = path.join(w.cwd, ".strom", "sync", receivedAll(w.cwd).find((x) => x.intake === r.intake)!.keptAs!);
  const file = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "app-deleted", "3.40.0.ged"), "utf8").replace(/\r\n/gu, "\n");
  const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id;
  fs.writeFileSync(kept, edit(file).replaceAll("@TREE@", id).replaceAll("@HEAD@", at));
  return [...people.map((x) => `person ${x}`), "fact E0002", "fact E0003", "child P0009"];
}
const edited = (t: string, was: string, now: string) => (assert.equal(t.split(was).length, 2, was), t.replace(was, now));
const listed = async (w: World) => {
  const list = (await w.ok(["sync", "deleted", "--json"])).json;
  return [list.count, list.items.length, list.more];
};

test("the file the app itself sent, 62 deleted: all of them listed — a marriage's note it keeps at the couple, a birth's at the person, what strom says beside a note (its status, the record's words) are no deleted notes", opts, async () => {
  const w = await setUp();
  try {
    const all = await sentByApp(w);
    assert.deepEqual(whats(w).sort(), [...all].sort());
    assert.deepEqual(await listed(w), [62, 62, undefined]);
  } finally {
    w.cleanup();
  }
});

test("the file the app itself sent, notes deleted and edited there too: a deleted one is listed (a marriage's, a birth's, a person's), an edited one is not", opts, async () => {
  const w = await setUp();
  try {
    const all = await sentByApp(
      w,
      (t) => {
        t = edited(t, "\n1 NOTE Svatba byla v domě nevěsty.", "");
        t = edited(t, "\n2 CONT Kmotr v zápise chybí.", "");
        t = edited(t, "\n1 NOTE Vyučil se ve Lhotě.", "");
        t = edited(t, "Birth: Rok podle věku při svatbě.", "Birth: Rok podle věku při úmrtí.");
        return edited(t, "1 NOTE Rodina žila ve Lhotě na gruntu.", "1 NOTE Rodina žila ve Lhotě na chalupě.");
      },
      63,
    );
    assert.deepEqual(whats(w).sort(), [...all, "note E0007", "note E0008", "note P0003"].sort());
    assert.deepEqual(await listed(w), [65, 65, undefined]);
    // the same state sent again with the marriage's note there, at the couple: put back in the app
    const kept = receivedAll(w.cwd).find((x) => x.notWrittenCount === 63)!.keptAs!;
    const again = fs.readFileSync(path.join(w.cwd, ".strom", "sync", kept), "utf8").replace("1 NOTE Rodina žila", "1 NOTE Rodina bydlela").replace("\n2 _STROM_EID E0007\n", "\n2 _STROM_EID E0007\n1 NOTE Svatba byla v domě nevěsty.\n");
    receiveTree(w.cwd, w.env, again, { plan: false });
    const back = receivedAll(w.cwd).find((x) => x.keptAs !== kept && x.notWrittenCount !== 63 && x.state === "pending");
    assert.ok(back, JSON.stringify(receivedAll(w.cwd).map((x) => x.state)));
    const f = path.join(w.cwd, ".strom", "sync", `received-${back.intake}.json`);
    fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, "utf8")), state: "nothing", keptAs: "kept/again.ged" }));
    fs.writeFileSync(path.join(w.cwd, ".strom", "sync", "kept", "again.ged"), again);
    assert.ok(!whats(w).includes("note E0007"));
    assert.ok(whats(w).includes("note E0008"));
  } finally {
    w.cleanup();
  }
});

test("more found in the file than the send said it did not write: what has a number is listed, the notes only counted; still more, none of it but the count", opts, async () => {
  const w = await setUp();
  try {
    const all = await sentByApp(w, (t) => edited(edited(t, "\n1 NOTE Svatba byla v domě nevěsty.", ""), "\n1 NOTE Vyučil se ve Lhotě.", ""), 61);
    assert.deepEqual(whats(w).sort(), [...all].sort());
    assert.deepEqual(await listed(w), [62, 62, 1]);
  } finally {
    w.cleanup();
  }
  const v = await setUp();
  try {
    await sentByApp(v, undefined, 55);
    assert.deepEqual(await listed(v), [50, 50, 5]);
  } finally {
    v.cleanup();
  }
});

test("more than 50 deleted in one send of an app that keeps no IDs of the facts: what the file says the same is there, one said otherwise may be any of them — said, never guessed", opts, async () => {
  const w = await setUp();
  try {
    const { kept } = await manyNoted(w);
    const t = fs.readFileSync(kept, "utf8").replace(/\n[2-9] _STROM_EID [^\n]*/gu, "");
    fs.writeFileSync(kept, inRecord(t, "P0005", (x) => x.replace("\n1 REFN P0005", "\n1 OCCU řemeslo 55\n2 DATE 1855\n1 OCCU kovář\n1 REFN P0005")));
    const list = (await w.ok(["sync", "deleted", "--json"])).json;
    // 57 trades gone but one of them only said otherwise: 50 kept with the send, the name, the note, the child; the rest is not told apart
    assert.deepEqual([list.count, list.more], [53, 8]);
  } finally {
    w.cleanup();
  }
});

test("more than 50 deleted in one send and its file tidied away: the kept ones are listed, how many more is said", opts, async () => {
  const w = await setUp();
  try {
    const { kept } = await manyNoted(w);
    fs.rmSync(kept);
    const list = (await w.ok(["sync", "deleted", "--json"])).json;
    assert.deepEqual([list.count, list.items.length, list.more], [50, 50, 11]);
    assert.match(item(w)[0]!.what, /^50 údajů .+ Nezapsaných zůstalo ještě 11 změn /u);
    assert.match((await w.ok(["sync", "deleted"])).out, /Nezapsaných zůstalo ještě 11 změn/u);
  } finally {
    w.cleanup();
  }
});

test("not listed: gone from the research since, put back in the app, asked about by a conflict, a send taken back, an archive; an unchanged tree sent again changes and asks nothing", opts, async () => {
  const w = await setUp();
  try {
    const { text, intake } = await noted(w);
    await w.ok(["event", "retract", "E3", "--reason", "omyl"], PERSON);
    assert.deepEqual(whats(w), ALL.filter((x) => x !== "fact E0003"));
    // the same state of the research sent again with all of it there: put back in the app
    const r = await send(w, inRecord(text, "P0006", (x) => x.replace("\n1 REFN P0006", "\n1 OCCU mlynář\n1 REFN P0006")));
    assert.deepEqual(r.changes.filter((c: any) => c.action !== "report"), [], JSON.stringify(r.changes));
    assert.deepEqual(whats(w), []);
    note(w, intake, [gone("fact.gone", { person: "P0002", fact: "DEAT", event: "E0003" })]);
    assert.deepEqual(whats(w), []);
  } finally {
    w.cleanup();
  }

  const a = await setUp();
  try {
    const { intake } = await noted(a);
    // a send that was taken back says nothing
    const file = path.join(a.cwd, ".strom", "sync", `received-${intake}.json`);
    const kept = fs.readFileSync(file, "utf8");
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(kept), state: "undone" }));
    assert.deepEqual(whats(a), []);
    fs.writeFileSync(file, kept);
    assert.deepEqual(whats(a), ALL);
    // a window that never loaded a thing deletes it: a question of its own, not in the list beside it
    const unsure = base(inRecord(since(given(a), intake), "P0001", (r) => without(r, /^1 OCCU /u)), "unsure");
    const r = await send(a, unsure);
    const asked = (r.conflicts ?? []).some((c: any) => c.gone);
    assert.equal(whats(a).includes("fact E0002"), !asked && facts(person(a, "P0001"), "OCCU").length === 1, JSON.stringify(r));

    const tree = open(a);
    tree.withTreeLock(() => {
      tree.updateConfig((c) => void (c.mode = "archive"), { op: "config.set", summary: "the research is an archive" });
      tree.commit("The research is an archive");
    });
    assert.deepEqual([deletionsNoted(open(a)), archiveWaiting(open(a)).filter((x) => x.item.kind === "deleted")], [[], []]);
  } finally {
    a.cleanup();
  }
});

test("the menu: the list with its numbers; the numbers chosen go, a number of none is said and asked again, 0 and Enter leave it waiting", opts, async () => {
  const w = await setUp();
  try {
    await noted(w);
    const at = async (answers: string[]) => (await w.ok([], { tty: true, answers })).out;
    const look = await at(["3", "1", "", "0", "0"]);
    assert.match(look, /7 údajů smazaných dříve v aplikaci Strom a dosud ve výzkumu – odvolat, nebo ponechat\?/u);
    assert.match(look, /1 {2}Josef Lhoták \[P0001\] – .*tkadlec.* · odesláno /u);
    assert.match(look, /dokládá záznam/u);
    assert.match(look, /6 {2}Jan Lhoták \[P0005\] – celá osoba · odesláno/u);
    assert.match(look, /\[1\] {2}Odvolat vybrané \(ostatní zůstanou\)\n +\[2\] {2}Ponechat vše\n\n *\[0\] {2}Zpět/u);
    assert.doesNotMatch(look, /(?<!\p{L})(vy|ty|váš|tvůj)(?!\p{L})/iu);
    assert.deepEqual(whats(w), ALL, "Enter decides nothing");
    await at(["3", "1", "1", "0", "0", "0"]);
    assert.deepEqual(whats(w), ALL, "0 at the numbers decides nothing");
    const out = await at(["3", "1", "1", "9", "1, 6-7", "0", "0"]);
    assert.match(out, /Takové číslo v seznamu není: 9\. Seznam má čísla 1 až 7\./u);
    assert.match(out, /Odvoláno: 3\. Ponecháno: 4\./u);
    assert.deepEqual(whats(w), []);
    assert.deepEqual([facts(person(w, "P0001"), "OCCU").length, !!person(w, "P0005").retracted, person(w, "P0003").notes.length], [0, true, 0]);
  } finally {
    w.cleanup();
  }
});

type Answer = { status: number; body: any; headers: http.IncomingHttpHeaders };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text || "{}"), headers: res.headers }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

test("the bridge: W-D in /status (feature waiting.deleted), its preview writes nothing, take/keep/undo, 400, 404, 503", { ...opts, skip: opts.skip || process.platform === "win32" }, async () => {
  const w = await setUp();
  Object.assign(w.env, { STROM_LOCK_WAIT_MS: "1500" });
  try {
    await noted(w);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const waits = async () => ((await request(`${url}/status?app=3.33.0`)).body.waiting as any[]).filter((x) => x.kind === "deleted");
    const { features } = (await request(`${url}/status?app=3.33.0`)).body;
    assert.ok(features.includes("waiting.deleted") && features.includes("sync.base"));
    const [it] = await waits();
    assert.deepEqual([it.id, it.section, it.group.key, it.actions, it.count], ["W-D", "decide", "app", ["answer"], 7]);
    const at = head(w);
    const p = await request(`${url}/waiting/W-D/preview`);
    assert.equal(p.status, 200, JSON.stringify(p.body));
    assert.deepEqual(p.body, (await w.ok(["sync", "deleted", "--json"])).json);
    assert.equal(head(w), at);
    const key = p.body.items.find((x: any) => x.event === "E0002").key;
    for (const body of [{}, { do: "take" }, { do: "take", items: [] }, { do: "take", items: ["E0002"] }, { do: "keep", items: [key] }, { do: "yes" }]) {
      const r = await request(`${url}/waiting/W-D`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "waiting.body"], JSON.stringify(body));
    }
    const nobody = await request(`${url}/waiting/W-D`, "POST", { do: "take", items: ["d0000000000"] });
    assert.deepEqual([nobody.status, nobody.body.code], [404, "waiting.none"], "none of them in the list: nothing kept on it");
    const lock = path.join(w.cwd, ".strom", "tree.lock");
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "a test" }));
    try {
      const busy = await request(`${url}/waiting/W-D`, "POST", { do: "keep" });
      assert.deepEqual([busy.status, busy.body.code, busy.headers["retry-after"] !== undefined], [503, "research.busy", true]);
    } finally {
      fs.rmSync(lock);
    }
    assert.equal(head(w), at);

    const took = await request(`${url}/waiting/W-D`, "POST", { do: "take", items: [key, "d0000000000"] });
    assert.deepEqual([took.status, took.body], [200, { answer: "take", taken: 1, kept: 6, missing: ["d0000000000"], head: head(w), parent: at }]);
    assert.equal(facts(person(w, "P0001"), "OCCU").length, 0);
    assert.deepEqual(await waits(), []);
    assert.equal((await request(`${url}/waiting/W-D/preview`)).status, 404);
    const late = await request(`${url}/waiting/W-D`, "POST", { do: "keep" });
    assert.deepEqual([late.status, late.body.code], [404, "waiting.none"]);
    const undo = await request(`${url}/waiting/W-D`, "POST", { do: "undo" });
    assert.deepEqual([undo.status, undo.body.answer, undo.body.restored], [200, "undo", 1]);
    assert.equal(facts(person(w, "P0001"), "OCCU").length, 1);
    assert.equal((await waits())[0].count, 7);
    const keep = await request(`${url}/waiting/W-D`, "POST", { do: "keep" });
    assert.deepEqual([keep.status, keep.body.answer, keep.body.taken, keep.body.kept], [200, "keep", 0, 7]);
    assert.deepEqual(await waits(), []);
    assert.ok(open(w).readOps().filter((o) => o.op.startsWith("sync.deleted")).every((o) => o.by === "user"));
    await w.ok(["live", "stop"]);
  } finally {
    w.cleanup();
  }
});
