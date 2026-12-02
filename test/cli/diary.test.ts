// strom diary (spec 142): the research's diary day by day — the sessions with their task, line, the books and images
// looked through, what came of them and the next step, and a few sentences of each day — made of what the research
// holds, nothing written. On fixed clocks away from midnight (ZAKLAD §10), with made-up data only.

import { test, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { diary, localDay } from "../../src/core/diary.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };

/**
 * Runs strom at a local moment of November 2026 (the clock moves on from there while the command runs). The stamps of
 * the operations never go back within a process (core/tree.ts stamp): each test of this file keeps to days of its own,
 * later than the one before.
 */
async function at<T>(day: number, hour: number, minute: number, fn: () => Promise<T>): Promise<T> {
  const c = fixedClock(new Date(2026, 10, day, hour, minute, 0).getTime());
  try {
    return await fn();
  } finally {
    c.stop();
  }
}

/** A research of the Lhoták family: its line, an archive and a book, two people. */
async function research(w: World, day: number): Promise<void> {
  await at(day, 12, 0, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Žofie Lhotákové", "--new-person", "Žofie /Lhotáková/", "--sex", "F", "--born", "ABT 1890"]);
    await w.ok(["repo", "add", "Archiv ze Lhoty"]);
    await w.ok(["recordset", "add", "Lhota 4, N 1880–1900", "--repo", "R0001", "--kinds", "baptism", "--places", "Lhota", "--years", "1880-1900", "--access", "online-free"]);
    await w.ok(["task", "add", "Křest P0001", "--level", "link", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis", "--about", "P0001"]);
  });
}

test("the diary of a day: the day in a few sentences, then each session — task, line, the book and images, result, summary, next step", opts, async () => {
  const w = new World();
  await research(w, 15);
  await at(16, 10, 0, async () => {
    await w.ok(["session", "start"]);
    await w.ok(["search", "add", "Křty Lhoták 1888–1892", "--recordset", "B0001", "--pages", "12-30", "--years", "1888-1892", "--method", "page-by-page", "--result", "negative"]);
    // a name in another script, typed decomposed
    await w.ok(["person", "add", "Иван /Лхотак/".normalize("NFD"), "--sex", "M", "--born", "1861"]);
    await w.ok(["event", "add", "P0001", "OCCU", "--value", "švadlena", "--date", "1910"]);
    await w.ok(["session", "close", "--continue", "--summary", "Křest Žofie v knize Lhota 4 nenalezen, otec snad Иван. Rejstřík chybí, prošlo se stránku po stránce.", "--next", "projít knihu B0001 od snímku 31."]);
  });
  const day = await at(16, 18, 0, () => w.ok(["diary"]));
  const out = day.out;
  assert.match(out, /^Deník výzkumu – Lhotákovi\n\n16\. 11\. – sezení: 1 · úkoly hotové: 0, odložené: 0 · nové osoby: 1 · nové údaje: 2/);
  // the day in a few sentences (K3.1): whom, what was found, what in vain, what stays open
  assert.match(out, /\n {2}Práce se týkala: Žofie Lhotáková\.\n/);
  assert.match(out, /\n {2}Našlo se: nové osoby \(1\): Иван Лхотак; nové údaje \(2\): .*Иван Лхотак – narození 1861.*Žofie Lhotáková – povolání švadlena 1910\.\n/u);
  assert.match(out, /\n {2}Marně se hledalo: Křty Lhoták 1888–1892\.\n/);
  assert.match(out, /\n {2}Zůstává otevřené: projít knihu Lhota 4, N 1880–1900 od snímku 31\.\n/, "the book by its title, the agent's full stop not doubled");
  // the session: its line, its task in words, where it looked (book, archive, images), the result, the summary whole
  assert.match(out, /\n {2}10:00–10:0\d · Předci Žofie Lhotákové\n/);
  assert.match(out, /\n {4}Úkol: .+ \(pokračuje příště\)\n/);
  assert.match(out, /\n {4}Hledalo se: Křty Lhoták 1888–1892 – Lhota 4, N 1880–1900 \(Archiv ze Lhoty\), snímky 12–30: nic nenalezeno\n/);
  // its search in vain decides the result; the person it added is shown apart (win139 P5, a session continued)
  assert.match(out, /\n {4}Přidáno do stromu: Иван Лхотак \(\*1861\) \[P0002\]\n/);
  assert.match(out, /\n {4}Výsledek: nenalezeno\n/);
  assert.match(out, /\n {4}Souhrn: Křest Žofie v knize Lhota 4 nenalezen, otec snad Иван\. Rejstřík chybí, prošlo se stránku po stránce\.\n/, "the summary whole");
  assert.match(out, /\n {4}Další krok: projít knihu Lhota 4, N 1880–1900 od snímku 31\.\n$/);
  assert.doesNotMatch(out, /\b[SMQBTN]\d{4}\b/u, "no record's ID but a person's");
  // the same for the app: the records' IDs there
  const json = (await at(16, 18, 0, () => w.ok(["diary", "--json"]))).json;
  assert.equal(json.days.length, 1);
  const d = json.days[0];
  assert.equal(d.day, "2026-11-16");
  assert.deepEqual([d.sessions, d.persons, d.facts, d.tasksDone], [1, 1, 2, 0]);
  assert.ok(d.summary.length >= 3 && d.summary.length <= 5, d.summary.join(" | "));
  const e = d.entries[0];
  assert.equal(e.line.id, "G0001");
  assert.equal(e.task.outcome, "continued");
  assert.deepEqual(e.searches.map((q: { id: string; book: { id: string }; archive: { name: string }; pages: string; result: string }) => [q.id, q.book.id, q.archive.name, q.pages, q.result]), [["Q0001", "B0001", "Archiv ze Lhoty", "12-30", "negative"]]);
  assert.ok(e.persons.some((p: { name: string }) => p.name === "Иван Лхотак".normalize("NFC")), "names in NFC");
  assert.equal(e.result, "not-found");
  assert.equal(e.interrupted, false);
  // nothing written: the research as it was
  const tree = Tree.open(w.cwd, w.env);
  const ops = tree.readOps().length;
  await at(16, 18, 0, () => w.ok(["diary", "--days", "3"]));
  assert.equal(Tree.open(w.cwd, w.env).readOps().length, ops);
  w.cleanup();
});

test("days back, one line, a session over midnight on its first day, an interrupted one, a day with nothing", opts, async () => {
  const w = new World();
  await research(w, 19);
  await at(19, 12, 30, () => w.ok(["research", "new", "Potomci Иван Лхотак", "--new-person", "Иван /Лхотак/", "--sex", "M", "--direction", "descendants"]));
  // the 20th: a session of the first line, closed with nothing written (its agent died)
  await at(20, 9, 0, async () => {
    await w.ok(["session", "start", "--research", "G0001"]);
    await w.ok(["search", "add", "Křty Lhoták 1885–1890", "--recordset", "B0001", "--pages", "1-11", "--method", "page-by-page", "--result", "negative"]);
    await w.ok(["session", "close", "--interrupted"]);
  });
  // the 21st at 23:50: a session of the second line, its work after midnight
  await at(21, 23, 50, () => w.ok(["session", "start", "--research", "G0002"]));
  await at(22, 0, 10, async () => {
    await w.ok(["event", "add", "P0002", "OCCU", "--value", "kovář", "--date", "1900"]);
    await w.ok(["session", "close", "--continue", "--summary", "Povolání z matriky.", "--next", "sňatek kolem 1885"]);
  });
  const three = (await at(22, 12, 0, () => w.ok(["diary", "--days", "3"]))).out;
  // the newest first; the session over midnight is the 21st's, nothing on the 22nd
  assert.match(three, /^Deník výzkumu – Lhotákovi\n\n21\. 11\. – sezení: 1 .*nové údaje: 1/);
  assert.match(three, /\n20\. 11\. – sezení: 1 /);
  assert.doesNotMatch(three, /22\. 11\. –/);
  assert.match(three, /\n {2}23:50–00:1\d · Potomci Иван Лхотак\n/);
  // a session without a task: whom it was about is its line's person (ověření 142 U1)
  const days = (await at(22, 12, 0, () => w.ok(["diary", "--days", "3", "--json"]))).json.days as { day: string; about: { name: string }[]; entries: { task?: unknown; about: { name: string }[] }[] }[];
  const d21 = days.find((d) => d.day === "2026-11-21")!;
  assert.equal(d21.entries[0]!.task, undefined, "no task");
  assert.deepEqual(d21.entries[0]!.about.map((p) => p.name), ["Иван Лхотак"]);
  assert.deepEqual(d21.about.map((p) => p.name), ["Иван Лхотак"]);
  assert.match(three, /\n {2}Práce se týkala: Иван Лхотак\.\n/u);
  assert.doesNotMatch(three, /Sezení bez úkolu o konkrétní osobě/u);
  assert.match(three, /\n {4}Přerušeno, bez zápisu\.\n/, "interrupted, said with what it did write");
  assert.match(three, /\n {4}Hledalo se: Křty Lhoták 1885–1890 – .*snímky 1–11: nic nenalezeno/);
  // one line
  const one = (await at(22, 12, 0, () => w.ok(["diary", "--days", "3", "--line", "G0001"]))).out;
  assert.match(one, /^Deník výzkumu – Lhotákovi · Předci Žofie Lhotákové\n/);
  assert.doesNotMatch(one, /Potomci/);
  // today, nothing: the last day with work said
  const today = (await at(22, 12, 0, () => w.ok(["diary"]))).out;
  assert.match(today, /Dne 22\. 11\. žádné sezení\.\nPoslední práce: 21\. 11\. \(strom diary --day 2026-11-21\)\./);
  const json = (await at(22, 12, 0, () => w.ok(["diary", "--json"]))).json;
  assert.deepEqual([json.days.length, json.last], [0, "2026-11-21"]);
  assert.equal((await at(22, 12, 0, () => w.ok(["diary", "--day", "yesterday", "--json"]))).json.days[0].day, "2026-11-21");
  // in English, and asked wrong
  const en = (await at(22, 12, 0, () => w.ok(["diary", "--day", "2026-11-20", "--lang", "en"]))).out;
  assert.match(en, /^Research diary – Lhotákovi\n\n20 Nov – sessions: 1 /);
  assert.match(en, /Interrupted, nothing written\./);
  for (const bad of [["--day", "16. 11."], ["--day", "2026-02-30"], ["--days", "0"], ["--line", "G0099"]]) assert.notEqual((await w.run(["diary", ...bad])).code, 0, bad.join(" "));
  w.cleanup();
});

test("an older research: a session of no line says so", opts, async () => {
  const w = new World();
  await research(w, 23);
  await at(24, 10, 0, async () => {
    await w.ok(["session", "start"]);
    await w.ok(["session", "close", "--continue", "--summary", "Prošlo se.", "--next", "dál"]);
  });
  // as an older strom wrote it: no line on the session or its task
  for (const dir of ["sessions", "tasks"])
    for (const f of fs.readdirSync(path.join(w.cwd, "data", dir))) {
      const file = path.join(w.cwd, "data", dir, f);
      const rec = JSON.parse(fs.readFileSync(file, "utf8"));
      delete rec.research;
      fs.writeFileSync(file, JSON.stringify(rec, null, 2));
    }
  const tree = Tree.open(w.cwd, w.env);
  const d = await at(24, 18, 0, async () => diary(tree, [localDay(Date.now())], "cs"));
  assert.equal(d.days[0]!.entries[0]!.line, null);
  w.cleanup();
});

test("a research of a thousand sessions over years: one day reads that day's logs and sessions alone", opts, async () => {
  const w = new World();
  await research(w, 25);
  await at(26, 10, 0, async () => {
    await w.ok(["session", "start"]);
    await w.ok(["session", "close", "--continue", "--summary", "Den práce.", "--next", "dál"]);
  });
  // a thousand older sessions, one or two a day for two years, each with its log in its day's folder
  const data = path.join(w.cwd, "data");
  const base = new Date(2024, 10, 1, 12).getTime();
  for (let i = 0; i < 1000; i++) {
    const id = `N${String(2000 + i).padStart(4, "0")}`;
    const started = new Date(base + i * 17 * 3_600_000).toISOString();
    fs.writeFileSync(path.join(data, "sessions", `${id}.json`), JSON.stringify({ id, type: "session", created: started, updated: started, started, ended: started, state: "closed", summary: "starší práce", notes: [] }));
    const dir = path.join(data, "ops", started.slice(0, 7), started.slice(8, 10));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${id}.${started.slice(11).replace(/[-:.]/g, "")}-abcdef.jsonl`), JSON.stringify({ at: started, op: "session.note", targets: [id], summary: "x", by: id, files: [], prev: "", k: "", sig: "" }) + "\n");
  }
  const tree = Tree.open(w.cwd, w.env);
  const dirs = mock.method(fs, "readdirSync");
  const reads = mock.method(fs, "readFileSync");
  try {
    const d = await at(26, 18, 0, async () => diary(tree, ["2026-11-26"], "cs"));
    assert.equal(d.days.length, 1);
    assert.equal(d.days[0]!.sessions, 1);
    const listed = dirs.mock.calls.map((c) => String(c.arguments[0]));
    assert.ok(!listed.some((p) => p.endsWith(`${path.sep}sessions`)), "the sessions are never listed");
    assert.ok(listed.length <= 4, `folders listed: ${listed.length}`);
    const sessions = reads.mock.calls.filter((c) => String(c.arguments[0]).includes(`${path.sep}sessions${path.sep}`)).length;
    assert.ok(sessions <= 2, `sessions read: ${sessions}`);
  } finally {
    dirs.mock.restore();
    reads.mock.restore();
  }
  w.cleanup();
});

test("an archive keeps no diary of research", opts, async () => {
  const w = new World();
  await research(w, 27);
  await at(28, 10, 0, () => w.ok(["mode", "archive"], { tty: true }));
  const r = (await at(28, 12, 0, () => w.ok(["diary"]))).out;
  assert.match(r, /^Lhotákovi je Archiv Stromu: data přicházejí z aplikace Strom, deník výzkumu se nevede\.\n$/);
  assert.doesNotMatch(r, /agent|AI\b/iu);
  w.cleanup();
});

test("the menu: the diary among the ways to look through the family tree, last — the numbers a person knows stay", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  try {
    await at(28, 13, 0, async () => {
      await w.withTree("Lhotákovi");
      await w.ok(["research", "new", "Předci Žofie Lhotákové", "--new-person", "Žofie /Lhotáková/", "--sex", "F", "--born", "ABT 1890"]);
    });
    await at(28, 14, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["event", "add", "P0001", "OCCU", "--value", "švadlena", "--date", "1910"]);
      await w.ok(["session", "close", "--continue", "--summary", "Povolání ze sčítání.", "--next", "křest"]);
    });
    // 5 look through · 9 the diary · Enter · 0 back · 0 quit
    const r = await at(28, 16, 0, () => w.ok([], { tty: true, answers: ["5", "9", "", "0", "0"] }));
    const items = ["Přehled výzkumu", "Co je nového", "Co agent udělá dál", "Osoba", "Vývod předků", "Soubory s výsledky", "Návrat v čase", "Otevřít výzkum v aplikaci Strom", "Deník výzkumu"];
    for (const [i, label] of items.entries()) assert.match(r.out, new RegExp(`\\[${i + 1}\\] {2}${label}`, "u"), label);
    assert.match(r.out, /\[9\] {2}Deník výzkumu {2,}na čem se pracovalo, den po dni/u);
    assert.match(r.out, /Deník výzkumu – Lhotákovi\n\n28\. 11\. – sezení: 1 /u);
    assert.match(r.out, /\n {2}Zůstává otevřené: křest\.\n/u);
    assert.match(r.out, /Na shledanou/);
  } finally {
    w.cleanup();
  }
});

function ask(url: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, headers: { Origin: "https://beta.stromapp.info", "X-Strom-App-Version": "99.0.0" } }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject);
    req.end();
  });
}

test("the bridge gives the app the same diary (GET <token>/diary, feature diary); an archive none", { skip: !hasGit || process.platform === "win32", timeout: 180_000 }, async () => {
  const w = new World();
  try {
    await research(w, 29);
    await at(30, 10, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["event", "add", "P0001", "OCCU", "--value", "švadlena", "--date", "1910"]);
      await w.ok(["session", "close", "--continue", "--summary", "Povolání ze sčítání.", "--next", "křest"]);
    });
    const cli = (await w.ok(["diary", "--day", "2026-11-30", "--json"])).json;
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = JSON.parse((await ask(`${info.url}/status`)).body) as { features: string[] };
    assert.ok(status.features.includes("diary"));
    const got = await ask(`${info.url}/diary?day=2026-11-30&lang=cs`);
    assert.equal(got.status, 200, got.body);
    assert.deepEqual(JSON.parse(got.body), cli);
    assert.equal((JSON.parse(got.body) as { days: { facts: number }[] }).days[0]!.facts, 1);
    assert.deepEqual(JSON.parse((await ask(`${info.url}/diary?day=2026-11-30&days=2&line=G0001`)).body).from, "2026-11-29");
    for (const [q, code] of [["day=30.11.2026", 400], ["day=2026-02-30", 400], ["days=0", 400], ["days=32", 400], ["line=G0099", 404]] as const) {
      assert.equal((await ask(`${info.url}/diary?${q}`)).status, code, q);
    }
    await w.ok(["mode", "archive"], { tty: true });
    await until("the archive said", async () => !(JSON.parse((await ask(`${info.url}/status`)).body) as { features: string[] }).features.includes("diary"));
    assert.deepEqual(JSON.parse((await ask(`${info.url}/diary?day=2026-11-30`)).body), { days: [], from: "2026-11-30", to: "2026-11-30" });
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
