// The person's answer to a task from the Strom app (spec 185, feature waiting.answer.edit): first in the queue once
// answered (--first), "answered" on the queue's items while no session took the task, set right or taken back
// (strom task answer, POST tasks/<T…>/answer) — the wait back as it was before the answer (a letter sent: its day);
// the first answer holds (409 waiting.answered); a file before its text (X-Strom-Answer-Follows) and the app of today
// (the file woke the task, its text a moment later); the person's alone, a device's too, never an agent's.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { update } from "../../src/core/records.ts";
import { ANSWERED_TEXT_MAX, answeredOf } from "../../src/core/answered.ts";
import type { PersonAnswer, Task } from "../../src/core/model.ts";
import { get, post } from "./sync.helpers.ts";

const opts = { skip: !hasGit };
const bridged = { skip: !hasGit || process.platform === "win32" };
const app = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };
const APP = { STROM_FOR_APP: "1" };
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-odpoved" };
const DEV = "dv_abcdefghijklmnop";
const DEVICE_NAME = "Telefon Lhotáků · Лгота";
const png = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", "png-bw.png"));
const sha = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");

function put(url: string, body: Buffer, headers: Record<string, string>): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: "PUT", agent: false, headers: { "Content-Length": String(body.length), "Content-Type": "application/octet-stream", ...headers } }, (res) => {
      let b = "";
      res.on("data", (d) => (b += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: b }));
    });
    req.on("error", reject);
    req.end(body);
  });
}

/** A letter to the registry of Lhota sent (T1), another letter (T2), the family (T3, T4), an open task (T5). */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/"]);
    const add = (what: string) => w.ok(["task", "add", what, "--level", "request", "--where", "matrika Lhota", "--why", "rodiče", "--done-when", "odpověď", "--about", "P1", "--anyway"]);
    for (const what of ["Opis křtu Jana", "Opis sňatku Jana", "Vzpomínky na Jana", "Fotografie Jana", "Křest Jana"]) await add(what);
    await w.ok(["task", "wait", "T1", "--on", "Odpověď matriky na žádost o opis křtu.", "--kind", "letter", "--to", "Matriční úřad Lhota"]);
    await w.ok(["task", "wait", "T2", "--on", "Odpověď matriky na žádost o opis sňatku.", "--kind", "letter", "--to", "Matriční úřad Lhota"]);
    await w.ok(["task", "wait", "T3", "--on", "Vzpomínky rodiny na Jana.", "--kind", "family"]);
    await w.ok(["task", "wait", "T4", "--on", "Fotografie Jana od rodiny.", "--kind", "family"]);
    await w.ok(["task", "sent", "T1"]);
  });
  return w;
}

const task = async (w: World, id: string): Promise<Task> => (await w.ok(["task", "show", id, "--json"])).json.task;

/** Rewrites a task as an older strom left it (no record of its wait on the answer). */
function olderAnswer(w: World, ref: string): void {
  const id = `T${ref.slice(1).padStart(4, "0")}`;
  const tree = Tree.open(w.cwd, w.env);
  tree.withTreeLock(() => {
    update<Task>(tree, id, "task", (t) => ({ ...t, answers: t.answers!.map(({ waited: _w, ...a }) => a as PersonAnswer) }), { op: "task.edit", summary: `${id} as an older strom wrote it` });
    tree.commit("An older answer");
  });
}

test("answered.text: at most 200 characters as people see them, NFC, cut at a whole character with … — its part before … begins the whole answer", () => {
  const pieces = ["a", "Ž", "Ž".normalize("NFD"), "é̂", "👨‍👩‍👧‍👦", "🇨🇿", "👍🏽", "漢", "字", "Лгота", " ", "ि", "क्षि", "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}"];
  const graphemes = (s: string) => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((g) => g.segment);
  let seed = 185;
  const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2147483648), seed % n);
  const cases: string[] = [];
  // CJK and emoji right at the boundary of the cut, then random mixes of every length around it
  for (const tail of ["漢字", "👨‍👩‍👧‍👦👨‍👩‍👧‍👦", "é̂x", "Ž".normalize("NFD").repeat(3)]) for (const k of [198, 199, 200, 201]) cases.push("x".repeat(k) + tail + "konec");
  for (let i = 0; i < 300; i++) cases.push(Array.from({ length: 150 + rnd(120) }, () => pieces[rnd(pieces.length)]!).join(""));
  for (const whole of cases) {
    const t = { id: "T0001", type: "task", state: "open", answers: [{ by: "person", asked: "x", answer: whole.slice(0, 500), whole, at: "2026-12-13T10:00:00.000Z" }] } as unknown as Task;
    const a = answeredOf({ config: {} } as Tree, t, new Map())!;
    const nfc = whole.normalize("NFC");
    assert.equal(a.text, a.text.normalize("NFC"));
    assert.ok(graphemes(a.text).length <= ANSWERED_TEXT_MAX, `${graphemes(a.text).length} graphemes`);
    if (!a.cut) {
      assert.equal(a.text, nfc.trim());
      continue;
    }
    assert.ok(a.text.endsWith("…"));
    const part = a.text.slice(0, -1);
    assert.ok(nfc.startsWith(part), "the part before … begins the whole answer");
    // at a whole character: the graphemes of the part are the whole answer's first ones
    const g = graphemes(part);
    assert.deepEqual(g, graphemes(nfc).slice(0, g.length));
  }
  // a check of a site, no words, a task taken up by a session since: nothing answered
  const at = "2026-12-13T10:00:00.000Z";
  const base = { id: "T0002", type: "task", state: "open" } as unknown as Task;
  assert.equal(answeredOf({ config: {} } as Tree, { ...base, answers: [{ by: "person", asked: "x", check: "works", at }] } as Task, new Map()), undefined);
  assert.equal(answeredOf({ config: {} } as Tree, { ...base, answers: [{ by: "person", asked: "x", answer: " ", at }] } as Task, new Map()), undefined);
  assert.equal(answeredOf({ config: {} } as Tree, { ...base, answers: [{ by: "person", asked: "x", answer: "Lhota", at }] } as Task, new Map([["T0002", { id: "N0001", started: at }]])), undefined);
  assert.equal(answeredOf({ config: {} } as Tree, { ...base, state: "waiting", answers: [{ by: "person", asked: "x", answer: "Lhota", at }] } as Task, new Map()), undefined);
  assert.equal(answeredOf({ config: {} } as Tree, { ...base, answers: [{ by: "person", asked: "x", answer: "Lhota", at }] } as Task, new Map([["T0002", { id: "N0001", started: "2026-12-13T09:00:00.000Z" }]]))?.text, "Lhota");
});

test("strom task answer: first in the queue once answered, answered in show and list, set right, taken back as the wait was (a letter sent: its day); refused: changed since, taken by a session, no wait kept, an agent", opts, async () => {
  const w = await world();
  try {
    const before = await task(w, "T1");
    assert.ok(before.sent);
    const words = "Matrika poslala opis: Jan Lhoták pokřtěn v Lhotě 1885.".normalize("NFD");
    const r = await w.ok(["task", "wake", "T1", "--answer", words, "--first", "--json"], { env: APP });
    assert.equal(r.json.pos, 1, "first in the queue");
    const a = r.json.answered;
    assert.deepEqual([a.text, a.givenIn, a.by, a.undo, a.cut], [words.normalize("NFC"), "app", "person", true, undefined]);
    const woken = await task(w, "T1");
    assert.equal(woken.queueAt?.do, "next");
    assert.equal(woken.answers!.at(-1)!.waited?.sent?.at, before.sent!.at);
    // --first goes with --answer
    assert.equal((await w.run(["task", "wake", "T2", "--first", "--json"], { env: APP })).json?.code, "task.first");
    // shown: the line in task show, the mark in task list, answered in --json
    assert.match((await w.ok(["task", "show", "T1"])).out, /answered .* in the Strom app — waits for the agent's next session \(strom task answer T0001 --edit "…" \| --undo\)/);
    assert.deepEqual((await w.ok(["task", "show", "T1", "--json"])).json.answered.at, a.at);
    assert.match((await w.ok(["task", "list"])).out, /T0001.*\[answered\]/);
    assert.equal((await w.ok(["task", "list", "--json"])).json.tasks.find((t: { id: string }) => t.id === "T0001").answered.at, a.at);
    // an agent never: neither sets it right nor takes it back
    const agent = await w.run(["task", "answer", "T1", "--undo", "--json"], { env: AGENT });
    assert.equal(agent.json?.code, "task.answer-person");
    // changed since the answer the app saw: nothing written
    const stale = await w.run(["task", "answer", "T1", "--edit", "Jiný text", "--expect", "2000-01-01T00:00:00.000Z", "--json"], { env: APP });
    assert.deepEqual([stale.json?.code, stale.json?.params?.at], ["answer.changed", a.at]);
    // set right: new words, a new at, the wait kept for taking it back
    const fixed = await w.ok(["task", "answer", "T1", "--edit", "Opis přišel: Jan Lhoták, Лгота 1885.", "--expect", a.at, "--json"], { env: APP });
    assert.deepEqual([fixed.json.state, fixed.json.answered.text, fixed.json.answered.undo], ["open", "Opis přišel: Jan Lhoták, Лгота 1885.", true]);
    assert.ok(fixed.json.answered.at >= a.at);
    // taken back: the letter waits again as it did — sent, its day; the place ahead the answer gave goes
    const undone = await w.ok(["task", "answer", "T1", "--undo", "--expect", fixed.json.answered.at, "--json"], { env: APP });
    assert.equal(undone.json.state, "waiting");
    const back = await task(w, "T1");
    assert.deepEqual([back.state, back.waitingOn, back.wait?.kind, back.wait?.to, back.sent?.at, back.queueAt, back.answers], ["waiting", before.waitingOn, "letter", "Matriční úřad Lhota", before.sent!.at, undefined, undefined]);
    assert.equal((await w.run(["task", "answer", "T1", "--undo", "--json"], { env: APP })).json?.code, "answer.none");
    // from the person's terminal (a window of the system here): asked there, given in the terminal
    const terminal = await w.ok(["task", "wake", "T3", "--answer", "Babička Lhotáková vzpomíná na mlýn.", "--json"], { dialog: true });
    assert.equal(terminal.json.answered.givenIn, "terminal");
    assert.equal((await w.ok(["task", "answer", "T3", "--edit", "Babička vzpomíná na mlýn v Lhotě.", "--json"], { dialog: true })).json.answered.givenIn, "terminal");
    // a session took the task after the answer (even one that gave it back): the agent's now
    const session = (await w.ok(["session", "start", "T3", "--json"], { env: AGENT })).json.session.id as string;
    const taken = await w.run(["task", "answer", "T3", "--edit", "Jinak", "--json"], { env: APP });
    assert.deepEqual([taken.json?.code, taken.json?.params?.session], ["answer.taken", session]);
    assert.equal((await w.ok(["task", "show", "T3", "--json"])).json.answered, undefined);
    // an answer an older strom wrote (no wait kept with it): only set right
    await w.ok(["task", "wake", "T4", "--answer", "Fotografie jsou u tety v Lhotě.", "--json"], { env: APP });
    olderAnswer(w, "T4");
    assert.equal((await w.ok(["task", "show", "T4", "--json"])).json.answered.undo, false);
    assert.equal((await w.run(["task", "answer", "T4", "--undo", "--json"], { env: APP })).json?.code, "answer.no-undo");
    await w.ok(["task", "answer", "T4", "--edit", "Fotografie má teta Lhotáková.", "--json"], { env: APP });
    // the words: one of --edit, --undo; at most 4000 characters
    assert.equal((await w.run(["task", "answer", "T4", "--json"], { env: APP })).json?.code, "answer.body");
    assert.equal((await w.run(["task", "answer", "T4", "--edit", "x".repeat(4001), "--json"], { env: APP })).json?.code, "answer.body");
    assert.match((await w.ok(["check"])).out, /^ok/);
  } finally {
    w.cleanup();
  }
});

test("the bridge: answered on the queue's items, set right and taken back (POST tasks/<T…>/answer, text in the research's language), the first answer holds; a device's write names it", bridged, async () => {
  const w = await world();
  await w.ok(["lang", "cs"]);
  await w.ok(["config", "set", "devices.mode", "on"], { tty: true });
  const key = crypto.randomBytes(32).toString("base64url");
  fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "devices.json"), JSON.stringify({ devices: [{ id: DEV, name: DEVICE_NAME, kind: "phone", via: "app", pairedAt: "2026-12-01T10:00:00.000Z", lastSeenAt: null, address: "", key }] }), { mode: 0o600 });
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    const status = JSON.parse((await get(`${info.url}/status`)).body) as { features: string[]; waiting: { id: string; at: string }[] };
    assert.ok(status.features.includes("waiting.answer.edit"));
    const at2 = status.waiting.find((i) => i.id === "T0002")!.at;
    const answer = (id: string, body: Record<string, unknown>, headers: Record<string, string> = {}) => post(`${info.url}/waiting/${id}`, JSON.stringify(body), { ...app, ...headers });
    const edit = (id: string, body: Record<string, unknown>, headers: Record<string, string> = {}) => post(`${info.url}/tasks/${id}/answer`, JSON.stringify(body), { ...app, ...headers });
    for (const first of [false, "yes", 1]) assert.equal(JSON.parse((await answer("T0002", { do: "answer", text: "Lhota", first })).body).code, "waiting.bad-body");
    const words = "Matrika odpověděla: sňatek v Lhotě 1910.";
    const ok = await answer("T0002", { do: "answer", text: words, expect: at2, first: true }, { "X-Strom-Device": DEV });
    assert.equal(ok.status, 200, ok.body);
    const okb = JSON.parse(ok.body);
    assert.deepEqual([okb.task, okb.state, okb.pos, okb.answered.text, okb.answered.givenIn, okb.answered.device?.id], ["T0002", "open", 1, words, "app", DEV]);
    // on the queue's items: /status, GET /queue
    const item = (JSON.parse((await get(`${info.url}/status`)).body).queue as { id: string; answered?: { at: string } }[]).find((q) => q.id === "T0002")!;
    assert.equal(item.answered?.at, okb.answered.at);
    const page = JSON.parse((await get(`${info.url}/queue`)).body) as { items: { id: string; answered?: { at: string; undo: boolean } }[] };
    assert.deepEqual(page.items.find((q) => q.id === "T0002")!.answered, okb.answered);
    // a second answer: the first holds, the second sees it
    const twice = await answer("T0002", { do: "answer", text: "Jiná odpověď" });
    const tb = JSON.parse(twice.body);
    assert.deepEqual([twice.status, tb.code, tb.answer.text, tb.answer.at, tb.answer.device?.id], [409, "waiting.answered", words, okb.answered.at, DEV]);
    assert.match(tb.text, /odpověď/u, "said in the research's language");
    // set right (by the device: named on its operation) and refused
    const bad = await edit("T0002", { do: "edit", text: "", expect: okb.answered.at });
    assert.deepEqual([bad.status, JSON.parse(bad.body).code], [400, "answer.body"]);
    assert.match(JSON.parse(bad.body).text, /Odpověď nebyla srozumitelná/u);
    assert.deepEqual([(await edit("T0002", { do: "edit", text: "x" })).status, (await edit("T0002", { do: "edit", text: "x", expect: okb.answered.at, more: 1 })).status], [400, 400]);
    // N1 (1213): the body whole but its "expect" — said so, the code as before (the app reads it)
    for (const body of [{ do: "edit", text: "x" }, { do: "undo" }, { do: "edit", text: "x", expect: " " }]) {
      const r = await edit("T0002", body);
      const rb = JSON.parse(r.body);
      assert.deepEqual([r.status, rb.code, rb.params?.missing], [400, "answer.body", "expect"], JSON.stringify(body));
      assert.match(rb.text, /^Odpověď nebyla srozumitelná: chybí „expect“/u, rb.text);
    }
    // anything else wrong with the body: the words as before, nothing of expect
    for (const body of [{ do: "edit", text: "" }, { do: "edit" }, { do: "redo", text: "x" }]) {
      const rb = JSON.parse((await edit("T0002", body)).body);
      assert.deepEqual([rb.code, rb.params?.missing], ["answer.body", undefined], JSON.stringify(body));
      assert.doesNotMatch(rb.text, /expect/u, rb.text);
    }
    const none = await edit("T0099", { do: "undo", expect: okb.answered.at });
    assert.deepEqual([none.status, JSON.parse(none.body).code, JSON.parse(none.body).text], [404, "task.none", "Takový úkol ve výzkumu není."]);
    const changed = await edit("T0002", { do: "edit", text: "Oprava", expect: "2000-01-01T00:00:00.000Z" });
    assert.deepEqual([changed.status, JSON.parse(changed.body).code, JSON.parse(changed.body).params], [409, "answer.changed", { id: "T0002", at: okb.answered.at }]);
    const fixed = await edit("T0002", { do: "edit", text: "Oprava: sňatek v Лготе 1910.".normalize("NFD"), expect: okb.answered.at }, { "X-Strom-Device": DEV });
    assert.equal(fixed.status, 200, fixed.body);
    const fb = JSON.parse(fixed.body);
    assert.deepEqual([fb.task, fb.state, fb.answered.text, fb.answered.device?.id, typeof fb.head], ["T0002", "open", "Oprava: sňatek v Лготе 1910.".normalize("NFC"), DEV, "string"]);
    const last = (await task(w, "T2")).answers!.at(-1)!;
    assert.deepEqual([last.device?.id, last.givenIn], [DEV, "app"]);
    // taken back: waiting again, the place ahead gone
    const undone = await edit("T0002", { do: "undo", expect: fb.answered.at });
    assert.equal(undone.status, 200, undone.body);
    assert.deepEqual([JSON.parse(undone.body).state, JSON.parse(undone.body).waitingOn], ["waiting", "Odpověď matriky na žádost o opis sňatku."]);
    assert.equal((await task(w, "T2")).queueAt, undefined);
    const gone = await edit("T0002", { do: "undo", expect: fb.answered.at });
    assert.deepEqual([gone.status, JSON.parse(gone.body).code, JSON.parse(gone.body).text], [404, "answer.none", "Úkol nemá odpověď čekající na agenta."]);
    // a session took it after the answer: 409 answer.taken {session}, nothing answered on its item
    const at3 = (JSON.parse((await get(`${info.url}/status`)).body).waiting as { id: string; at: string }[]).find((i) => i.id === "T0003")!.at;
    const a3 = JSON.parse((await answer("T0003", { do: "answer", text: "Vzpomínky Lhotáků", expect: at3 })).body).answered;
    const session = (await w.ok(["session", "start", "T3", "--json"], { env: AGENT })).json.session.id as string;
    const taken = await edit("T0003", { do: "edit", text: "Jinak", expect: a3.at });
    assert.deepEqual([taken.status, JSON.parse(taken.body).code, JSON.parse(taken.body).params], [409, "answer.taken", { id: "T0003", session }]);
    assert.match(JSON.parse(taken.body).text, /Agent už odpověď převzal/u);
    // a task the agent took: the answer it waits for no more (404 waiting.none as before)
    assert.equal(JSON.parse((await answer("T0003", { do: "answer", text: "Znovu" })).body).code, "waiting.none");
    // an older strom's answer: only set right
    await answer("T0004", { do: "answer", text: "Fotografie u tety" });
    olderAnswer(w, "T4");
    const at4 = (await task(w, "T4")).answers!.at(-1)!.at;
    const noUndo = await edit("T0004", { do: "undo", expect: at4 });
    assert.deepEqual([noUndo.status, JSON.parse(noUndo.body).code], [409, "answer.no-undo"]);
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});

test("the bridge: a file before its text — X-Strom-Answer-Follows keeps the task waiting, the text then with the expect from before the file; today's app (the file woke it): its text within 10 minutes added", bridged, async () => {
  const w = await world();
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    const waiting = async () => JSON.parse((await get(`${info.url}/status`)).body).waiting as { id: string; at: string }[];
    const at1 = (await waiting()).find((i) => i.id === "T0001")!.at;
    const send = (b: Buffer, h: Record<string, string>) => put(`${info.url}/media/${sha(b)}`, b, { ...app, ...h });
    // the header alone, or not 1: refused
    for (const h of [{ "X-Strom-Answer-Follows": "1" }, { "X-Strom-Task": "T0001", "X-Strom-Answer-Follows": "yes" }] as Record<string, string>[]) {
      const bad = await send(png, h);
      assert.deepEqual([bad.status, JSON.parse(bad.body).code, JSON.parse(bad.body).params], [400, "media.bad-header", { header: "X-Strom-Answer-Follows" }]);
    }
    const file = await send(png, { "X-Strom-Task": "T0001", "X-Strom-Answer-Follows": "1", "X-Strom-Name": encodeURIComponent("opis-křtu.png") });
    assert.equal(file.status, 200, file.body);
    assert.deepEqual([JSON.parse(file.body).state, JSON.parse(file.body).follows], ["waiting", true]);
    const held = await task(w, "T1");
    assert.deepEqual([held.state, held.files?.length, held.where.includes(JSON.parse(file.body).handed)], ["waiting", 1, true]);
    // the text with the expect the app had before the file: taken
    const text = await post(`${info.url}/waiting/T0001`, JSON.stringify({ do: "answer", text: "Opis křtu v příloze.", expect: at1 }), app);
    assert.equal(text.status, 200, text.body);
    assert.deepEqual([JSON.parse(text.body).state, (await task(w, "T1")).files?.length], ["open", 1]);
    // today's app: the file wakes the task, the text a moment later — added to it as it is
    const at3 = (await waiting()).find((i) => i.id === "T0003")!.at;
    const woke = await send(png, { "X-Strom-Task": "T0003" });
    assert.equal(JSON.parse(woke.body).state, "open");
    const late = await post(`${info.url}/waiting/T0003`, JSON.stringify({ do: "answer", text: "Fotka dopisu od babičky Lhotákové.", expect: at3 }), app);
    assert.equal(late.status, 200, late.body);
    const lb = JSON.parse(late.body);
    assert.deepEqual([lb.state, lb.answered.text, lb.answered.undo], ["open", "Fotka dopisu od babičky Lhotákové.", false]);
    // …and once more: the first answer holds
    assert.equal(JSON.parse((await post(`${info.url}/waiting/T0003`, JSON.stringify({ do: "answer", text: "Znovu" }), app)).body).code, "waiting.answered");
    // more than 10 minutes after the file: no answer taken any more
    await send(png, { "X-Strom-Task": "T0004" });
    const tree = Tree.open(w.cwd, w.env);
    tree.withTreeLock(() => {
      update<Task>(tree, "T0004", "task", (t) => ({ ...t, files: t.files!.map((f) => ({ ...f, at: new Date(Date.parse(f.at) - 11 * 60_000).toISOString() })) }), { op: "task.edit", summary: "T0004 its file earlier" });
      tree.commit("Earlier file");
    });
    const old = await post(`${info.url}/waiting/T0004`, JSON.stringify({ do: "answer", text: "Pozdě" }), app);
    assert.deepEqual([old.status, JSON.parse(old.body).code], [404, "waiting.none"]);
    assert.match((await w.ok(["check"])).out, /^ok/);
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});

test("the bridge: GET tasks/<T…>/answer — the answer's words whole (the queue's label holds 200), set right from them nothing lost; 404 answer.none once taken back, task.none (1219)", bridged, async () => {
  const w = await world();
  await w.ok(["lang", "cs"]);
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    const status = JSON.parse((await get(`${info.url}/status`)).body) as { features: string[]; waiting: { id: string; at: string }[] };
    assert.ok(status.features.includes("waiting.answer.whole"));
    const at2 = status.waiting.find((i) => i.id === "T0002")!.at;
    // longer than the label: Czech, decomposed, Cyrillic, an emoji at the 200th character
    const words = ("Matrika odpověděla: sňatek Jana Lhotáka v Lhotě 1910, svědci z Лготы. ".repeat(3) + "👨‍👩‍👧 " + "Poznámka k opisu na konci: ověřit faru.".repeat(4)).normalize("NFD");
    const whole = words.normalize("NFC");
    assert.ok([...whole].length > ANSWERED_TEXT_MAX);
    const ok = await post(`${info.url}/waiting/T0002`, JSON.stringify({ do: "answer", text: words, expect: at2 }), app);
    assert.equal(ok.status, 200, ok.body);
    const okb = JSON.parse(ok.body);
    assert.equal(okb.answered.cut, true, "the label cut");
    const one = await get(`${info.url}/tasks/T0002/answer`);
    assert.equal(one.status, 200, one.body);
    const ob = JSON.parse(one.body);
    assert.deepEqual(ob, { task: "T0002", at: okb.answered.at, givenIn: "app", by: "person", undo: true, whole });
    assert.equal(JSON.parse((await get(`${info.url}/tasks/t2/answer`)).body).whole, whole, "the ID as people write it");
    // set right from the whole words: one letter changed, nothing else lost
    const fixedWords = whole.replace("ověřit faru", "ověřit faru v Lhotě");
    const fixed = await post(`${info.url}/tasks/T0002/answer`, JSON.stringify({ do: "edit", text: fixedWords, expect: ob.at }), app);
    assert.equal(fixed.status, 200, fixed.body);
    const again = JSON.parse((await get(`${info.url}/tasks/T0002/answer`)).body);
    assert.equal(again.whole, fixedWords);
    assert.equal(again.at, JSON.parse(fixed.body).answered.at);
    assert.equal((await task(w, "T2")).answers!.at(-1)!.whole ?? (await task(w, "T2")).answers!.at(-1)!.answer, fixedWords);
    // the queue's label as before: 200 characters, cut
    const label = (JSON.parse((await get(`${info.url}/status`)).body).queue as { id: string; answered?: { text: string; cut?: true } }[]).find((q) => q.id === "T0002")!.answered!;
    assert.deepEqual([[...label.text].length <= ANSWERED_TEXT_MAX, label.cut], [true, true]);
    // taken back: none waits; no such task
    assert.equal((await post(`${info.url}/tasks/T0002/answer`, JSON.stringify({ do: "undo", expect: again.at }), app)).status, 200);
    const gone = await get(`${info.url}/tasks/T0002/answer`);
    assert.deepEqual([gone.status, JSON.parse(gone.body).code, JSON.parse(gone.body).text], [404, "answer.none", "Úkol nemá odpověď čekající na agenta."]);
    const none = await get(`${info.url}/tasks/T0099/answer`);
    assert.deepEqual([none.status, JSON.parse(none.body).code], [404, "task.none"]);
    // a task never answered (T5)
    assert.equal(JSON.parse((await get(`${info.url}/tasks/T0005/answer`)).body).code, "answer.none");
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});
