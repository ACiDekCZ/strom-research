// The diary's data for the Strom app's merged Diary (spec 142 stories 5 and 6, Q1–Q4, D1–D4): where a fact was found,
// what a task waits for, the facts of a merged person on the one it lives on in, a family's partners, the sources and
// stories a session added, a period of days and a brief one, the search in the whole research, and /log of a period.
// On fixed clocks away from midnight (ZAKLAD §10), with made-up data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { DIARY_RANGE_MAX, diaryAsked } from "../../src/core/diary.ts";
import { DIARY_SEARCH_MAX, diarySearch, diarySearchAsked } from "../../src/core/diarysearch.ts";
import { HistoryCache, logPeriodAsked } from "../../src/core/live.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };

/** Runs strom at a local moment of November 2026; each test keeps to days of its own, later than the one before. */
async function at<T>(day: number, hour: number, minute: number, fn: () => Promise<T>): Promise<T> {
  const c = fixedClock(new Date(2026, 10, day, hour, minute, 0).getTime());
  try {
    return await fn();
  } finally {
    c.stop();
  }
}

/** A research of the Lhoták family: its line, an archive and a book, a person and a task about her. */
async function research(w: World, day: number): Promise<void> {
  await at(day, 9, 0, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Žofie Lhotákové", "--new-person", "Žofie /Lhotáková/", "--sex", "F", "--born", "ABT 1890"]);
    await w.ok(["repo", "add", "Archiv ze Lhoty"]);
    await w.ok(["recordset", "add", "Lhota 4, N 1880–1900", "--repo", "R0001", "--kinds", "baptism", "--places", "Lhota", "--years", "1880-1900", "--access", "online-free"]);
    await w.ok(["task", "add", "Křest P0001", "--level", "link", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis", "--about", "P0001"]);
  });
}

test("a session's data: where each fact was found, a merged person's facts on the one they live on in, a family's partners, the sources and stories added, what the task waits for", opts, async () => {
  const w = new World();
  try {
    await research(w, 2);
    await at(3, 10, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["source", "add", "Křest Žofie Lhotákové 1890", "--kind", "baptism", "--recordset", "B0001", "--folio", "fol. 12v", "--image", "34", "--information", "primary"]);
      await w.ok(["event", "add", "P0001", "CHR", "--date", "3 MAR 1890", "--place", "Lhota", "--cite", "S0001"]);
      // a father in another script, typed decomposed; then he is found twice more and merged: P0002 → P0003 → P0001's father P0004
      await w.ok(["person", "add", "Иван /Лхотак/".normalize("NFD"), "--sex", "M", "--born", "1861"]);
      await w.ok(["person", "add", "Ivan /Lhoták/", "--sex", "M"]);
      await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1860"]);
      await w.ok(["person", "merge", "P0003", "P0002", "--reason", "týž muž"]);
      await w.ok(["person", "merge", "P0004", "P0003", "--reason", "týž muž"]);
      await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
      await w.ok(["family", "add", "--partner", "P0004", "--partner", "P0005", "--child", "P0001", "--married", "1885"]);
      await w.ok(["story", "set", "P0001", "--text", "Žofie se narodila ve Lhotě.", "--title", "Švadlena ze Lhoty", "--fact", "E0002"]);
      await w.ok(["task", "wait", "T0001", "--images", "B0001:40-45", "--on", "snímky 40–45 knihy Lhota 4"]);
      await w.ok(["session", "close", "--summary", "Křest nalezen, otec Иван.", "--next", "snímky 40–45"]);
    });
    const json = (await at(3, 18, 0, () => w.ok(["diary", "--day", "2026-11-03", "--json"]))).json;
    const d = json.days[0];
    const e = d.entries[0];
    // Q1: the record, its book and archive, folio and image
    const chr = e.facts.find((f: { fact: { kind: string } }) => f.fact.kind === "CHR");
    assert.deepEqual(chr.where, { source: "S0001", book: "Lhota 4, N 1880–1900", bookId: "B0001", archive: "Archiv ze Lhoty", archiveId: "R0001", folio: "fol. 12v", image: "34" });
    assert.equal(chr.fact.source, "Křest Žofie Lhotákové 1890", "fact.source as before");
    // Q3: the facts of P0002 and P0003 (merged, transitively) are P0004's now; no merged one among the new people
    const births = e.facts.filter((f: { fact: { kind: string } }) => f.fact.kind === "BIRT").map((f: { owner: string; fact: { date: string } }) => [f.owner, f.fact.date]);
    assert.deepEqual(births.sort(), [["P0004", "1860"], ["P0004", "1861"]]);
    assert.deepEqual(e.persons.map((p: { id: string }) => p.id), ["P0004", "P0005"]);
    assert.ok(!e.facts.some((f: { owner: string }) => f.owner === "P0002" || f.owner === "P0003"));
    assert.equal(d.facts, e.facts.length, "the day's count agrees with its facts");
    // Q4: a family's fact names its partners
    const marr = e.facts.find((f: { fact: { kind: string } }) => f.fact.kind === "MARR");
    assert.equal(marr.owner, "F0001");
    assert.deepEqual(marr.partners.map((p: { id: string }) => p.id), ["P0004", "P0005"]);
    // D2: the sources added, the stories written; their counts in the day
    assert.deepEqual(e.sources, [{ id: "S0001", title: "Křest Žofie Lhotákové 1890" }]);
    assert.deepEqual(e.stories.map((x: { id: string; title: string; status: string; about: { id: string; name: string }[] }) => [x.id, x.title, x.status, x.about.map((p) => [p.id, p.name])]), [["P0001", "Švadlena ze Lhoty", "draft", [["P0001", "Žofie Lhotáková"]]]]);
    assert.deepEqual([d.sources, d.stories], [1, 1]);
    // Q2: what the task waits for — the images of the book
    assert.equal(e.task.outcome, "waiting");
    assert.deepEqual(e.task.awaits, { kind: "images", book: "Lhota 4, N 1880–1900", bookId: "B0001", pages: "40–45" });
    assert.equal(e.result, "found");
    // everything as text: NFC, a name in another script
    assert.ok(JSON.stringify(json).includes("otec Иван".normalize("NFC")));
    assert.ok(!JSON.stringify(json).includes("Иван Лхотак"), "the merged person is the one they live on in");
    assert.equal(JSON.stringify(json), JSON.stringify(json).normalize("NFC"));
  } finally {
    w.cleanup();
  }
});

test("a period of days (D1): ?from=&to= at most 92 days, 400 diary.range past it; brief leaves out the sentences, summaries, next steps and findings", opts, async () => {
  const w = new World();
  try {
    await research(w, 5);
    await at(6, 10, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["search", "add", "Křty Lhoták 1888–1892", "--recordset", "B0001", "--pages", "12-30", "--method", "page-by-page", "--result", "negative"]);
      await w.ok(["session", "close", "--continue", "--summary", "Nic.", "--next", "dál"]);
    });
    const tree = Tree.open(w.cwd, w.env);
    const now = new Date(2026, 10, 7, 12).getTime();
    const ask = (q: string) => diaryAsked(tree, new URLSearchParams(q), false, now);
    const full = ask("from=2026-08-08&to=2026-11-07");
    assert.equal(full.code, 200, JSON.stringify(full.body));
    const body = full.body as { days: { day: string; summary: string[]; entries: { summary?: string; next?: string }[] }[]; from: string; to: string; brief?: true };
    assert.deepEqual([body.from, body.to], ["2026-08-08", "2026-11-07"]);
    assert.equal(body.days.length, 1);
    assert.ok(body.days[0]!.summary.length > 0);
    assert.equal(body.brief, undefined);
    // ?to= left out: ?day=, else today
    assert.deepEqual(((b) => [b.from, b.to])(ask("from=2026-11-01").body as { from: string; to: string }), ["2026-11-01", "2026-11-07"]);
    assert.deepEqual(((b) => [b.from, b.to])(ask("from=2026-11-01&day=2026-11-06").body as { from: string; to: string }), ["2026-11-01", "2026-11-06"]);
    for (const q of ["from=2026-08-07&to=2026-11-07", "from=2026-11-08&to=2026-11-07", "from=2026-11-01&days=3", "from=1.11.2026", "from=2026-11-01&to=2026-02-30", "from=2026-11-01&to=2026-11-05&day=2026-11-06"]) {
      const r = ask(q);
      assert.equal(r.code, 400, q);
      assert.equal((r.body as { code: string }).code, "diary.range", q);
    }
    assert.equal(DIARY_RANGE_MAX, 92);
    const brief = ask("from=2026-11-01&to=2026-11-07&brief=1").body as typeof body & { days: { entries: { searches: { findings: string[]; result: string }[] }[] }[] };
    assert.equal(brief.brief, true);
    assert.deepEqual(brief.days[0]!.summary, []);
    assert.equal(brief.days[0]!.entries[0]!.summary, undefined);
    assert.equal(brief.days[0]!.entries[0]!.next, undefined);
    assert.equal(brief.days[0]!.entries[0]!.searches[0]!.result, "negative", "the vain search stays");
    // the CLI gives the same
    const cli = (await at(7, 12, 0, () => w.ok(["diary", "--from", "2026-11-01", "--day", "2026-11-07", "--brief", "--json"]))).json;
    assert.deepEqual(cli, JSON.parse(JSON.stringify(brief)));
    const both = await at(7, 12, 0, () => w.run(["diary", "--from", "2026-11-01", "--days", "3"]));
    assert.notEqual(both.code, 0);
    // an archive: none of the days, the period as asked
    assert.deepEqual(diaryAsked(tree, new URLSearchParams("from=2026-11-01&to=2026-11-07"), true, now).body, { days: [], from: "2026-11-01", to: "2026-11-07" });
  } finally {
    w.cleanup();
  }
});

/** A made-up person added by a session, with its log (as the thousand-session test of the diary writes them). */
function plantPerson(data: string, n: number, session: string, at: string, given: string, surname: string): void {
  const id = `P${String(n).padStart(4, "0")}`;
  const e = `E${String(n).padStart(4, "0")}`;
  const person = { id, type: "person", created: at, updated: at, names: [{ given, surname }], sex: "M", events: [{ id: e, kind: "BIRT", date: String(1800 + (n % 90)), status: "lead", citations: [] }], notes: [] };
  fs.writeFileSync(path.join(data, "persons", `${id}.json`), JSON.stringify(person));
  const dir = path.join(data, "ops", at.slice(0, 7), at.slice(8, 10));
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${session}.${at.slice(11).replace(/[-:.]/g, "")}-abcdef.jsonl`), JSON.stringify({ at, op: "person.add", targets: [id], summary: `+${id} ${given} /${surname}/ · ${e} BIRT`, by: session, files: [], prev: "", k: "", sig: "" }) + "\n");
}

test("the search in the whole research (D3): names, places, books and archives, a fact's and a task's words — the newest 50, the day and session of each, any script and accent", opts, async () => {
  const w = new World();
  try {
    await research(w, 8);
    await at(9, 10, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["source", "add", "Křest Žofie Lhotákové 1890", "--kind", "baptism", "--recordset", "B0001", "--folio", "fol. 12v"]);
      await w.ok(["event", "add", "P0001", "OCCU", "--value", "švadlena", "--date", "1910", "--cite", "S0001"]);
      await w.ok(["person", "add", "Иван /Лхотак/", "--sex", "M", "--born", "1861"]);
      await w.ok(["search", "add", "Křty 1888–1892", "--recordset", "B0001", "--pages", "12-30", "--method", "page-by-page", "--result", "negative"]);
      await w.ok(["session", "close", "--continue", "--summary", "Povolání.", "--next", "křest"]);
    });
    const tree = () => Tree.open(w.cwd, w.env);
    const kinds = (q: string, lang = "cs") => diarySearch(tree(), q, lang).matches.map((m) => [m.kind, m.id]);
    // a fact's words, any accent; the book's and the archive's names find the search and the fact cited from it
    assert.deepEqual(kinds("SVADLENA"), [["fact", "E0002"]]);
    assert.deepEqual(kinds("archiv ze lhoty").map((k) => k[0]).sort(), ["fact", "search", "task"]);
    // a name in another script, decomposed or not
    assert.deepEqual(kinds("лхотак".normalize("NFD")), [["person", "P0002"]]);
    // a task, by the name of whom it is about (its words as a person reads them, no ID)
    const m = diarySearch(tree(), "Žofie křest", "cs").matches.find((x) => x.kind === "task")!;
    assert.equal(m.id, "T0001");
    assert.doesNotMatch(m.text, /[PT]\d{4}/u);
    // the day and the session to open: the day's diary holds that entry
    const fact = diarySearch(tree(), "švadlena", "cs").matches[0]!;
    assert.deepEqual([fact.day, fact.entry, fact.who?.id], ["2026-11-09", "N0001", "P0001"]);
    // the text in the language asked
    assert.match(fact.text, /povolání/u);
    assert.match(diarySearch(tree(), "švadlena", "en").matches[0]!.text, /occupation/iu);
    assert.match(diarySearch(tree(), "švadlena", "de").matches[0]!.text, /Beruf/u);
    // the person added outside a session (the research's first person): no day of the diary holds her
    assert.ok(!kinds("Lhotáková").some(([k, id]) => k === "person" && id === "P0001"));
    // 400 diary.q; an archive none
    assert.equal(diarySearchAsked(tree(), new URLSearchParams("q=%20-"), false).code, 400);
    assert.equal((diarySearchAsked(tree(), new URLSearchParams(`q=${"x".repeat(201)}`), false).body as { code: string }).code, "diary.q");
    assert.deepEqual(diarySearchAsked(tree(), new URLSearchParams("q=Lhota"), true).body, { q: "Lhota", matches: [] });
    // sixty more of one name, a session of an older day: the newest 50, more said
    const data = path.join(w.cwd, "data");
    const s = { id: "N0100", type: "session", created: "2026-10-01T08:00:00.000Z", updated: "2026-10-01T09:00:00.000Z", started: "2026-10-01T08:00:00.000Z", ended: "2026-10-01T09:00:00.000Z", state: "closed", summary: "starší práce", notes: [] };
    fs.writeFileSync(path.join(data, "sessions", "N0100.json"), JSON.stringify(s));
    for (let i = 0; i < 60; i++) plantPerson(data, 200 + i, "N0100", new Date(Date.parse(s.started) + i * 1000).toISOString(), "Kryštof", "Lhoták");
    const many = diarySearch(tree(), "Kryštof", "cs");
    assert.equal(many.matches.length, DIARY_SEARCH_MAX);
    assert.equal(many.more, true);
    assert.equal(many.matches[0]!.id, "P0259", "the newest first");
    assert.ok(many.matches.every((x) => x.day === "2026-10-01" && x.entry === "N0100"));
    // the CLI gives the same (its index read anew: the same answer)
    const cli = (await at(9, 18, 0, () => w.ok(["diary", "--search", "Kryštof", "--json"]))).json;
    assert.deepEqual(cli, JSON.parse(JSON.stringify(many)));
    const text = (await at(9, 18, 0, () => w.ok(["diary", "--search", "švadlena"]))).out;
    assert.match(text, /^Deník výzkumu – Lhotákovi · hledání: švadlena\n\n9\. 11\. · údaj: Žofie Lhotáková – povolání švadlena 1910/u);
    assert.notEqual((await w.run(["diary", "--search", " "])).code, 0);
    // a log changed since: read again; one gone: forgotten
    plantPerson(data, 300, "N0100", "2026-10-01T08:30:00.000Z", "Kryštof", "Lhoták");
    assert.equal(diarySearch(tree(), "Kryštof", "cs").matches[0]!.id, "P0300");
  } finally {
    w.cleanup();
  }
});

test("the search finds a fact by its kind as its text reads it (D3, 1130 N1): in the language asked and the research's, with whose it is; a name alone finds the person", opts, async () => {
  const w = new World();
  try {
    await research(w, 12);
    await at(13, 10, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1860"]);
      await w.ok(["person", "add", "Marie /Dubová/", "--sex", "F"]);
      await w.ok(["event", "add", "P0001", "CHR", "--date", "3 MAR 1890"]);
      await w.ok(["family", "add", "--partner", "P0002", "--partner", "P0003"]);
      await w.ok(["event", "add", "F0001", "MARR", "--date", "1885"]);
      await w.ok(["session", "close", "--continue", "--summary", "Rodiče.", "--next", "křest"]);
    });
    const tree = () => Tree.open(w.cwd, w.env);
    const found = (q: string, lang = "cs") => diarySearch(tree(), q, lang).matches.filter((m) => m.kind === "fact").map((m) => m.text);
    // the kind in the language asked, any accent, decomposed or not; whose it is with a word of the fact itself
    assert.deepEqual(found("narození Lhoták"), ["Jan Lhoták – narození 1860"]);
    assert.deepEqual(found("NAROZENI"), ["Jan Lhoták – narození 1860"]);
    assert.deepEqual(found("Narození Jan".normalize("NFD")), ["Jan Lhoták – narození 1860"]);
    assert.deepEqual(found("Taufe", "de"), ["Žofie Lhotáková – Taufe 3.3.1890"]);
    assert.deepEqual(found("baptism", "en").length, 1);
    assert.match(found("baptism", "en")[0]!, /^Žofie Lhotáková – baptism /u);
    assert.deepEqual(found("sňatek 1885"), [found("sňatek")[0]!]);
    assert.match(found("sňatek 1885")[0]!, /Jan Lhoták & Marie Dubová – sňatek 1885/u);
    // the research's language too, when another is asked; a kind of another language neither
    assert.equal(found("křest", "de").length, 1);
    assert.deepEqual(found("Taufe"), []);
    // every word on the one match: a word the fact's text lacks finds none
    assert.deepEqual(found("narození Dubová"), []);
    assert.deepEqual(found("narození 1885"), []);
    // a name alone: the person, never each of her facts
    assert.deepEqual(found("Lhoták"), []);
    assert.ok(diarySearch(tree(), "Lhoták", "cs").matches.some((m) => m.kind === "person" && m.id === "P0002"));
  } finally {
    w.cleanup();
  }
});

test("/log of a period (D4): ?since=&until= as ISO times, 400 log.since; at most 500, cut when the period holds more", opts, async () => {
  assert.deepEqual(logPeriodAsked(new URLSearchParams("")), {});
  assert.deepEqual(logPeriodAsked(new URLSearchParams("since=2026-11-23T10:00:00+01:00")), { period: { since: "2026-11-23T09:00:00Z" } });
  assert.deepEqual(logPeriodAsked(new URLSearchParams("until=2026-11-23T10:00:00.250Z")), { period: { until: "2026-11-23T10:00:00Z" } });
  for (const q of ["since=2026-11-23", "since=yesterday", "since=2026-11-23T10:00:00Z&until=2026-11-22T10:00:00Z", "until=2026-13-01T00:00:00Z"]) {
    assert.equal((logPeriodAsked(new URLSearchParams(q)) as { code?: string }).code, "log.since", q);
  }
  // a history of 520 commits, one a minute (made by git fast-import at once)
  const w = new World();
  try {
    await research(w, 10);
    const base = Date.UTC(2026, 10, 10, 12, 0, 0) / 1000;
    const parent = spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout.trim();
    let stream = "";
    for (let i = 0; i < 520; i++) {
      const when = `${base + i * 60} +0000`;
      stream += `commit refs/heads/period\ncommitter T <t@example.org> ${when}\ndata 7\nstep ${String(i % 10)}\n${i === 0 ? `from ${parent}\n` : ""}\n`;
    }
    const fi = spawnSync("git", ["fast-import", "--quiet"], { cwd: w.cwd, input: stream, encoding: "utf8" });
    assert.equal(fi.status, 0, fi.stderr);
    const head = spawnSync("git", ["rev-parse", "refs/heads/period"], { cwd: w.cwd, encoding: "utf8" }).stdout.trim();
    const tree = Tree.open(w.cwd, w.env);
    const h = new HistoryCache(w.cwd);
    const iso = (i: number) => new Date((base + i * 60) * 1000).toISOString().replace(/\.000Z$/u, "Z");
    const all = h.period(tree, head, { since: iso(0) });
    assert.equal(all.entries.length, 500);
    assert.equal(all.cut, true);
    assert.equal(all.entries[0]!.at.slice(0, 16), iso(519).slice(0, 16));
    // the next page: ?until= the oldest's at (that commit again, at its edge)
    const next = h.period(tree, head, { since: iso(0), until: iso(20) });
    assert.equal(next.entries.length, 21);
    assert.equal(next.cut, undefined);
    const hour = h.period(tree, head, { since: iso(460), until: iso(519) });
    assert.deepEqual([hour.entries.length, hour.cut, hour.since, hour.until], [60, undefined, iso(460), iso(519)]);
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

test("the bridge: GET diary/search, a period of the diary and of /log, the features", { skip: !hasGit || process.platform === "win32", timeout: 180_000 }, async () => {
  const w = new World();
  try {
    await research(w, 11);
    await at(12, 10, 0, async () => {
      await w.ok(["session", "start"]);
      await w.ok(["event", "add", "P0001", "OCCU", "--value", "švadlena", "--date", "1910"]);
      await w.ok(["session", "close", "--continue", "--summary", "Povolání ze sčítání.", "--next", "křest"]);
    });
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = JSON.parse((await ask(`${info.url}/status`)).body) as { features: string[] };
    for (const f of ["diary", "diary.range", "diary.search", "log.since"]) assert.ok(status.features.includes(f), f);
    const cli = (await w.ok(["diary", "--search", "švadlena", "--json"])).json;
    const got = await ask(`${info.url}/diary/search?q=${encodeURIComponent("svadlena")}&lang=cs`);
    assert.equal(got.status, 200, got.body);
    assert.deepEqual(JSON.parse(got.body).matches, cli.matches);
    assert.equal((await ask(`${info.url}/diary/search?q=`)).status, 400);
    const range = await ask(`${info.url}/diary?from=2026-11-01&to=2026-11-12&brief=1`);
    assert.equal(range.status, 200, range.body);
    assert.equal(JSON.parse(range.body).brief, true);
    assert.equal((await ask(`${info.url}/diary?from=2026-01-01&to=2026-11-12`)).status, 400);
    const log = JSON.parse((await ask(`${info.url}/log?since=2026-11-01T00:00:00Z`)).body) as { entries: unknown[]; since: string; cut?: true };
    assert.ok(log.entries.length > 0);
    assert.equal(log.since, "2026-11-01T00:00:00Z");
    assert.equal(log.cut, undefined);
    assert.equal(JSON.parse((await ask(`${info.url}/log?since=2099-01-01T00:00:00Z`)).body).entries.length, 0);
    assert.equal((await ask(`${info.url}/log?since=yesterday`)).status, 400);
    // /log as before: {entries}
    assert.deepEqual(Object.keys(JSON.parse((await ask(`${info.url}/log`)).body)), ["entries"]);
    await w.ok(["mode", "archive"], { tty: true });
    assert.deepEqual(JSON.parse((await ask(`${info.url}/diary/search?q=Lhota`)).body), { q: "Lhota", matches: [] });
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
