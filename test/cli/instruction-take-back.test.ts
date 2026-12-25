// A task of the person's instruction only adds — and what looks wrong is taken back only on the person's yes to exactly
// that (D15b, T2759). Before: the retraction refused, the agent asked, the person answered "Potvrzuji: odvolej …", the
// task woke and was refused again — a loop. Now the agent asks with strom task wait T… --take-back <ID>; the person's
// answer (theirs alone) lets this task take back what it names, nothing else; any other answer: it stays, never asked
// again. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { answerAllows, idsNamed, takeBackWords } from "../../src/core/takeback.ts";
import type { Person, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-odvolani" };

test("what an answer allows: a yes and no word of a no, folded, any language of the list; the IDs it names of those asked, else all", () => {
  const asked = ["E0002", "E0003"];
  assert.deepEqual(answerAllows("Potvrzuji: odvolej E0002", asked), ["E0002"]);
  assert.deepEqual(answerAllows("POTVRZUJI, ODVOLEJ E2".normalize("NFD"), asked), ["E0002"], "decomposed, upper case, a short ID");
  assert.deepEqual(answerAllows("ano", asked), asked, "a yes naming none: all asked");
  assert.deepEqual(answerAllows("Ano, P0001 to není", asked), asked, "an ID not asked is no choice among them");
  assert.deepEqual(answerAllows("Yes, retract both", asked), asked);
  assert.deepEqual(answerAllows("Ja, zurückziehen", asked), asked);
  assert.deepEqual(answerAllows("Tak, wycofaj E0003", asked), ["E0003"]);
  for (const no of ["ne", "Ne, nechat", "nepotvrzuji", "ano, ale počkej", "no", "Nein", "nie", "Да", "はい", "", "E0002"])
    assert.deepEqual(answerAllows(no, asked), [], no);
  assert.deepEqual(answerAllows("ano", []), [], "nothing asked: nothing allowed");
  assert.deepEqual(idsNamed("odvolej e12 a P0003; E0002x ne"), ["E0012", "P0003"]);
});

/** Václav Lhoták (P1, born 1890) with two occupations of before (E2, E3); a task of the research's own (T1). */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]); // P1, E1
    await w.ok(["event", "add", "P1", "OCCU", "--value", "rolník", "--date", "1920"]); // E2
    await w.ok(["event", "add", "P1", "OCCU", "--value", "kovář", "--date", "1925"]); // E3
    await w.ok(["task", "add", "Křest Václava Lhotáka", "--level", "locate", "--where", "matriky Lhoty", "--why", "otec", "--done-when", "zápis nalezen", "--about", "P1"]); // T1
  });
  return w;
}

const task = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Task>(id)!;
const fact = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Person>("P0001")!.events.find((e) => e.id === id)!;

test("an instruction's task takes back on the person's yes alone: refused and asked, the answer written by the person only, a yes lets exactly that, any other answer never — no loop", opts, async () => {
  const w = await setUp();
  try {
    const t = (await w.ok(["task", "add", "Opravit povolání Václava Lhotáka: rolník je omyl", "--instruction", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    // refused, and the way said: the person's yes asked — never "confirm in an ordinary task"
    const refused = await w.run(["event", "retract", "E2", "--reason", "omyl", "--json"], { env: AGENT });
    assert.notEqual(refused.code, 0);
    assert.equal(refused.json.code, "task.add-only");
    assert.match(refused.json.hint, new RegExp(`strom task wait ${t.id} --take-back E0002`, "u"));
    assert.doesNotMatch(refused.json.hint, /ordinary task/u);
    // only a task of an instruction asks; only what the research has and has not taken back
    const ordinary = await w.run(["task", "wait", "T1", "--take-back", "E2", "--on", "Rolník je omyl.", "--json"], { env: AGENT });
    assert.equal(ordinary.json.code, "task.take-back-ordinary");
    assert.notEqual((await w.run(["task", "wait", t.id, "--take-back", "E99", "--on", "Rolník je omyl."], { env: AGENT })).code, 0);
    assert.notEqual((await w.run(["task", "wait", t.id, "--take-back", "E2", "--images", "B1:1", "--on", "x"], { env: AGENT })).code, 0);

    await w.ok(["task", "wait", t.id, "--take-back", "E2,E3", "--on", "E0002 (rolník) a E0003 (kovář) podle pokynu omyl.".normalize("NFD")], { env: AGENT });
    const waiting = task(w, t.id);
    assert.equal(waiting.state, "waiting");
    assert.deepEqual(waiting.wait?.takeBack, ["E0002", "E0003"]);
    assert.equal(waiting.wait?.kind, "other");
    assert.match(waiting.waitingOn!, /Odvolání E0002, E0003 v tomto úkolu jen s odpovědí „ano“/u);
    await w.ok(["session", "close", "--summary", "čeká na odpověď", "--next", "odvolat po odpovědi"], { env: AGENT });

    // the answer is the person's alone: an agent's goes to a window, none here — nothing written
    assert.equal((await w.run(["task", "wake", t.id, "--answer", "Potvrzuji: odvolej E0002"], { env: AGENT })).code, 4);
    assert.equal(task(w, t.id).answers, undefined);
    await w.ok(["task", "wake", t.id, "--answer", "Potvrzuji: odvolej E0002"], { tty: true });
    assert.deepEqual(task(w, t.id).answers!.at(-1)!.takeBack, { asked: ["E0002", "E0003"], allowed: ["E0002"] });

    // the same task's next session: E2 taken back, E3 (not named in the yes) still refused, never asked again
    await w.ok(["session", "start", t.id], { env: AGENT });
    await w.ok(["event", "retract", "E2", "--reason", "omyl podle pokynu"], { env: AGENT });
    assert.equal(fact(w, "E0002").status, "retracted");
    const e3 = await w.run(["event", "retract", "E3", "--reason", "omyl", "--json"], { env: AGENT });
    assert.equal(e3.json.code, "task.add-only");
    assert.match(e3.json.hint, /did not allow taking E0003 back/u);
    assert.match(e3.json.hint, /never asked again/u);
    // a value changed is still no taking back
    const value = await w.run(["event", "edit", "E3", "--value", "zámečník", "--reason", "x", "--json"], { env: AGENT });
    assert.equal(value.json.code, "task.add-only");
    assert.notEqual(fact(w, "E0003").status, "retracted");
    await w.ok(["session", "close", "--done", "E0002 odvoláno, E0003 ponecháno", "--next", "nic"], { env: AGENT });
  } finally {
    w.cleanup();
  }
});

test("an answer that is no yes allows nothing (the person's no, in the Strom app too); a later yes of the person holds", opts, async () => {
  const w = await setUp();
  try {
    const t = (await w.ok(["task", "add", "Projít povolání Václava Lhotáka", "--instruction", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    await w.ok(["task", "wait", t.id, "--take-back", "E3", "--on", "E0003 (kovář) podle pokynu omyl."], { env: AGENT });
    await w.ok(["session", "close", "--summary", "čeká", "--next", "x"], { env: AGENT });
    // given in the Strom app (its bridge runs it as the person's)
    await w.ok(["task", "wake", t.id, "--answer", "Ne, nechat"], { env: { STROM_FOR_APP: "1" } });
    assert.deepEqual(task(w, t.id).answers!.at(-1)!.takeBack, { asked: ["E0003"], allowed: [] });
    await w.ok(["session", "start", t.id], { env: AGENT });
    const r = await w.run(["event", "retract", "E3", "--reason", "omyl", "--json"], { env: AGENT });
    assert.equal(r.json.code, "task.add-only");
    assert.match(r.json.hint, /did not allow/u);
    // asked once more all the same: the person's later yes holds
    await w.ok(["task", "wait", t.id, "--take-back", "E3", "--on", "E0003 (kovář) znovu."], { env: AGENT });
    await w.ok(["session", "close", "--summary", "čeká", "--next", "x"], { env: AGENT });
    await w.ok(["task", "wake", t.id, "--answer", "ano"], { env: { STROM_FOR_APP: "1" } });
    await w.ok(["session", "start", t.id], { env: AGENT });
    await w.ok(["event", "retract", "E3", "--reason", "omyl podle pokynu"], { env: AGENT });
    assert.equal(fact(w, "E0003").status, "retracted");
  } finally {
    w.cleanup();
  }
});

test("the words of the Strom app's Yes and No: the research's language, else English; each read as a yes and a no", () => {
  assert.deepEqual(takeBackWords("cs"), { yes: "ano", no: "ne" });
  assert.deepEqual(takeBackWords("de-AT"), { yes: "ja", no: "nein" });
  assert.deepEqual(takeBackWords("pl"), { yes: "tak", no: "nie" });
  assert.deepEqual(takeBackWords("uk"), { yes: "yes", no: "no" });
  for (const lang of ["cs", "en", "de", "pl", "uk"]) {
    const { yes, no } = takeBackWords(lang);
    assert.deepEqual(answerAllows(yes, ["E0003"]), ["E0003"], lang);
    assert.deepEqual(answerAllows(no, ["E0003"]), [], lang);
  }
});

const APP = "https://beta.stromapp.info";
function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

test("bridge: the wait to take back carried where the app reads it (/status waiting, GET /tasks/<T…>) with the Yes and No words; the app's Yes read as the terminal's (feature task.takeBack)", { ...opts, skip: opts.skip || process.platform === "win32" }, async () => {
  const w = await setUp();
  try {
    const t = (await w.ok(["task", "add", "Projít povolání Václava Lhotáka", "--instruction", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    await w.ok(["task", "wait", t.id, "--take-back", "E3,E2", "--on", "E0003 (kovář) a E0002 (rolník) podle pokynu omyl."], { env: AGENT });
    await w.ok(["session", "close", "--summary", "čeká", "--next", "x"], { env: AGENT });
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const s = (await request(`${url}/status?app=3.30.0`)).body;
    assert.ok(s.features.includes("task.takeBack"));
    const item = (s.waiting as { id: string; wait?: unknown; actions: string[] }[]).find((x) => x.id === t.id);
    assert.deepEqual(item?.wait, { takeBack: ["E0003", "E0002"], yes: "ano", no: "ne" }, JSON.stringify(s.waiting));
    assert.ok(item!.actions.includes("answer"));
    const detail = (await request(`${url}/tasks/${t.id}`)).body;
    assert.deepEqual(detail.wait, { takeBack: ["E0003", "E0002"], yes: "ano", no: "ne" });
    assert.equal(detail.takeBack, undefined, "nothing answered yet");
    // the app's Yes: the word it was given, read as the terminal reads it
    const yes = await request(`${url}/waiting/${t.id}`, "POST", { do: "answer", text: item!.wait && (item!.wait as { yes: string }).yes });
    assert.equal(yes.status, 200, JSON.stringify(yes.body));
    const a = task(w, t.id).answers!.at(-1)!;
    assert.deepEqual([a.givenIn, a.answer, a.takeBack], ["app", "ano", { asked: ["E0003", "E0002"], allowed: ["E0003", "E0002"] }]);
    const after = (await request(`${url}/tasks/${t.id}`)).body;
    assert.equal(after.wait, undefined, "it waits no more");
    assert.deepEqual(after.takeBack, { asked: ["E0003", "E0002"], allowed: ["E0003", "E0002"] });
    assert.ok(!((await request(`${url}/status?app=3.30.0`)).body.waiting as { id: string }[]).some((x) => x.id === t.id));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
