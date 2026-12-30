// The Strom app's lists of people worked by an agent (spec 190 U1, core/applists.ts): strom list ls|show|create|add|
// remove|note and the task "a list after the person's request" (strom list task, the bridge's POST /lists/task). An
// agent's rows are proposed, each with why and its source; a person taken off a list by hand is never put back (K1.2) —
// at the terminal, and when the app's send lacks a row it was given; rows the app was never given come back to it
// beside the person's own changes; the app's own reader takes the list as strom gives it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { appModule } from "../strom-app-src.ts";
import { parseGedcomText, type GedNode } from "../../src/gedcom/parse.ts";
import { APP_LISTS_FILE } from "../../src/core/apprecords.ts";
import { STROM_APP_BETA_URL } from "../../src/core/stromapp.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { taskKind } from "../../src/core/taskkind.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridgeOpts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const PERSON = { env: { STROM_FOR_APP: "1" } };
const APP = "https://beta.stromapp.info";
/** A list's name with accents and another script, typed decomposed (NFD, a Mac's copy) when it is looked up. */
const NAME = "Vojáci z Lhoty – Лхота";

const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.50.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
// Kapradin Lhoták (I1), Mlhoslav Lhoták (I2), Bohumil Lhoták (I3) and Ostrožka Lhotecká (I4)
const people = [
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1880", "2 PLAC Dolní Lhota",
  "0 @I2@ INDI", "1 NAME Mlhoslav /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1885",
  "0 @I3@ INDI", "1 NAME Bohumil /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1890",
  "0 @I4@ INDI", "1 NAME Ostrožka /Lhotecká/", "1 SEX F", "1 BIRT", "2 DATE 1892",
];
const peopleBack = people.flatMap((l) => {
  const m = /^0 @I(\d)@ INDI$/u.exec(l);
  return m ? [l, `1 REFN P000${m[1]}`, "2 TYPE strom-research"] : [l];
});
const listRec = (id: string, upd: string, data: unknown) => [`0 @L1@ _STROM_LIST`, `1 _STROM_ID ${id}`, `1 _UPD ${upd}`, `1 _DATA ${JSON.stringify(data)}`];
const read = (w: World) => JSON.parse(fs.readFileSync(path.join(w.cwd, ...APP_LISTS_FILE.split("/")), "utf8")) as { items: { id: string; upd: string; base?: string; data: Record<string, any> }[] };
const itemOf = (w: World, id: string) => read(w).items.find((x) => x.id === id)!;
/** A command refused (its exit not 0), its result. */
async function fail(w: World, args: string[], o: { env?: Record<string, string>; tty?: boolean; answers?: string[] } = {}) {
  const r = await w.run(args, o);
  assert.notEqual(r.code, 0, `strom ${args.join(" ")}: refused\n${r.out}`);
  return r;
}
const listCount = (w: World) => read(w).items.length;
const headOf = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();

/** The app's tree taken over: the four people, a fixed list l-1 with Kapradin on it, two sources. */
async function setUp(w: World): Promise<string> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  const file = path.join(w.dir, "Lhotákovi.ged");
  fs.writeFileSync(file, ged([...head0, "1 _STROM_LISTS Y", ...people, ...listRec("l-1", "2026-11-17T10:00:00Z", { name: NAME, dynamic: false, personIds: ["@I1@"], sort: "old", alert: { on: true, symbol: "⚔" } })]));
  await w.ok(["intake", file]);
  await w.ok(["source", "add", "Kmenový list Mlhoslava Lhotáka", "--kind", "military"]);
  await w.ok(["source", "add", "Чешская хроника Лготы", "--kind", "other"]);
  return JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
}

test("spec 190 U1: an agent reads the app's lists, makes one and puts people on it — proposed, with why and the source; the person's rows and their removals stay theirs (K1.2)", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await setUp(w);
    // the person's own list at the terminal, as read by anyone: by its whole name in any form
    const ls = (await w.ok(["list", "ls", "--json"])).json.lists;
    assert.deepEqual(ls.map((l: any) => [l.id, l.name, l.kind, l.count, l.byAgent, l.alert]), [["l-1", NAME, "fixed", 1, false, true]]);
    const shown = (await w.ok(["list", "show", NAME.normalize("NFD").toUpperCase(), "--json"])).json;
    assert.deepEqual(shown.persons.map((p: any) => p.id), ["P0001"]);

    // the agent's shell (no session): only adds, with why
    const AGENT = { env: { CLAUDECODE: "1" } };
    const noWhy = await fail(w, ["list", "add", "l-1", "P0002", "--json"], AGENT);
    assert.equal(noWhy.json.code, "list.why");
    const long = await fail(w, ["list", "add", "l-1", "P0002", "--why", "x".repeat(290), "--source", "S0002", "--json"], AGENT);
    assert.equal(long.json.code, "list.note-long");
    const added = (await w.ok(["list", "add", "l-1", "P0002", "P0001", "--why", "sloužil u pěšího pluku 1914–1918", "--source", "S0002", "--json"], AGENT)).json;
    assert.deepEqual([added.added, added.already], [["P0002"], ["P0001"]]);
    let it = itemOf(w, "l-1");
    assert.deepEqual(it.data.personIds, ["@P0001@", "@P0002@"]);
    assert.deepEqual(it.data.personNotes, [{ person: "@P0002@", note: "sloužil u pěšího pluku 1914–1918 (Kmenový list Mlhoslava Lhotáka)" }]);
    assert.deepEqual(it.data.proposed.map((r: any) => [r.person, r.sources]), [["@P0002@", ["S0002"]]]);
    assert.ok(Date.parse(it.upd) > Date.parse("2026-11-17T10:00:00Z") && it.base === "2026-11-17T10:00:00Z", "later than the app's; its base the app's version");
    assert.deepEqual(it.data.alert, { on: true, symbol: "⚔" }, "the app's own fields as they came");
    // the person's row: never taken off nor its note rewritten by an agent
    assert.equal((await fail(w, ["list", "remove", "l-1", "P0001", "--json"], AGENT)).json.code, "list.by-person");
    // a note in another script, NFD typed: kept NFC
    // (18. 12.: a bidi override and a zero width space in it taken out, as in a description)
    await w.ok(["list", "note", "l-1", "P0002", "\u202EЛхотак\u202C – \u200Bслужил".normalize("NFD"), "--source", "S0003"], AGENT);
    assert.equal(itemOf(w, "l-1").data.personNotes[0].note, "Лхотак – служил (Чешская хроника Лготы)");

    // the person at the terminal takes P0002 off: remembered as taken off by hand; an agent never puts them back
    await w.ok(["list", "remove", "l-1", "P0002"], PERSON);
    it = itemOf(w, "l-1");
    assert.deepEqual([it.data.personIds, it.data.removed, it.data.proposed, it.data.personNotes], [["@P0001@"], ["@P0002@"], undefined, undefined]);
    const back = await fail(w, ["list", "add", "l-1", "P0002", "--why", "znovu", "--json"], AGENT);
    assert.deepEqual([back.json.code, back.json.params], ["list.removed", { list: "l-1", person: "P0002" }]);
    assert.match((await w.ok(["list", "show", "l-1"])).out, /never put back: P0002 Mlhoslav Lhoták/u);

    // a list of the agent's own: origin agent; a second of the same name (any case, any accent) refused
    // (18. 12.: its name without the format characters a bidi isolate or override brings)
    const made = (await w.ok(["list", "create", "\u2067Lhotečtí\u2069 mlynáři\u202E", "--json"], AGENT)).json.list;
    assert.match(made.id, /^pl-[a-z0-9]{6,}$/u);
    assert.equal(itemOf(w, made.id).data.name, "Lhotečtí mlynáři");
    assert.equal(itemOf(w, made.id).data.origin.by, "agent");
    assert.equal((await fail(w, ["list", "create", "LHOTECTI MLYNARI", "--json"], AGENT)).json.code, "list.exists");
    // what keeps itself up to date: only read
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("spec 190 W2: the person's request as a task first in the queue (kind list), the same task asked again; refused in a session and in an archive; the session's brief quotes the request and names who was taken off", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await setUp(w);
    await w.ok(["task", "add", "Křest Kapradina", "--level", "locate", "--where", "matriky Lhoty", "--why", "otec", "--done-when", "zápis nalezen", "--about", "P1"]);
    await w.ok(["list", "remove", "l-1", "P0001"], PERSON);
    const words = "muži z Lhoty, kteří sloužili ve válce 1914–1918\nkaždý doložený pramenem";
    const r = (await w.ok(["list", "task", "l-1", "--request", words, "--json"], PERSON)).json;
    assert.deepEqual([r.list, r.again, r.made], ["l-1", false, false]);
    const open = () => Tree.open(w.cwd, w.env);
    const t = open().get<Task>(r.task)!;
    assert.deepEqual([t.origin, taskKind(t), t.queueAt?.do, t.what], ["list:l-1", "list", "next", `Seznam podle zadání: ${NAME}`]);
    assert.deepEqual(itemOf(w, "l-1").data.request, { text: words, at: itemOf(w, "l-1").data.request.at, task: r.task });
    assert.equal((await w.ok(["task", "next", "--json"])).json.task.id, r.task, "first in the queue");
    // asked again (the app's "Fill in by the request"): the same open task
    assert.deepEqual((await w.ok(["list", "task", "l-1", "--json"], PERSON)).json.task, r.task);
    // a new list with its request
    const n = (await w.ok(["list", "task", "--new", "Lhotečtí rolníci", "--request", "rolníci z Lhoty", "--json"], PERSON)).json;
    assert.equal(n.made, true);
    assert.equal((await fail(w, ["list", "task", "--new", "Bez zadání", "--json"], PERSON)).json.code, "list.request");
    assert.equal((await fail(w, ["list", "task", "pl-nikde", "--json"], PERSON)).json.code, "list.unknown");

    // the session of the task: its brief is the list's — the method, the request quoted, who was taken off
    const brief = (await w.ok(["session", "start", r.task])).out;
    assert.match(brief, /# Method: a list after the person's request/u);
    assert.match(brief, /> muži z Lhoty, kteří sloužili ve válce 1914–1918\n> každý doložený pramenem/u);
    assert.match(brief, /Taken off by the person — never put back[^\n]*\nP0001 Kapradin Lhoták/u);
    assert.doesNotMatch(brief, /Křest Kapradina/u, "nothing of the queue");
    assert.match(brief, /No web and no archive in this task/u, "the head's web rule is the list's (found in the live run: \"Search the web freely\")");
    assert.match(brief, /only `strom list add` writes/u);
    assert.doesNotMatch(brief, /Search the web freely/u);
    // inside the session: the person's request refused; the session's rows name its task
    assert.equal((await fail(w, ["list", "task", "l-1", "--json"])).json.code, "list.session");
    await w.ok(["list", "add", "l-1", "P0002", "--why", "kmenový list: pěší pluk", "--source", "S0002"]);
    assert.equal(itemOf(w, "l-1").data.proposed[0].task, r.task);
    assert.equal((await fail(w, ["list", "add", "l-1", "P0001", "--why", "x", "--json"])).json.code, "list.removed");
    await w.ok(["session", "close", "--done", "jeden voják nalezen", "--next", "nic"]);

    // an archive: nobody would do it
    await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    assert.equal((await fail(w, ["list", "task", "l-1", "--request", "x", "--json"], PERSON)).json.code, "list.agent");
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("spec 190 U1 (check of 17 Dec): a list's request only the person's — an agent's shell, any agent, refused (also with STROM_FOR_APP set by it), its list made without one; the highlight only in the app's shape", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await setUp(w);
    const before = (await w.ok(["task", "list", "--json"])).out;
    const lists = fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8");
    const words = ["--request", "všichni – Лхота", "--alert-json", JSON.stringify({ on: true, symbol: "<img src=x onerror=alert(1)>", evil: {} })];
    const shells: Record<string, string>[] = [{ CLAUDECODE: "1" }, { CLAUDECODE: "1", STROM_FOR_APP: "1" }, { CODEX_THREAD_ID: "x" }, { GROK_AGENT: "1" }, { OPENCODE: "1" }, { STROM_IN_AGENT: "antigravity" }];
    for (const env of shells) {
      const label = JSON.stringify(env);
      assert.equal((await fail(w, ["list", "task", "--new", "Lhotečtí vojáci", ...words, "--json"], { env })).json.code, "list.session", label);
      assert.equal((await fail(w, ["list", "task", "l-1", "--request", "všichni", "--json"], { env })).json.code, "list.session", label);
      // a list of its own: never with words a later task would quote as the person's
      assert.equal((await fail(w, ["list", "create", "Lhotečtí vojáci", "--request", "všichni", "--json"], { env })).json.code, "list.session", label);
    }
    assert.equal(fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8"), lists, "nothing written");
    assert.equal((await w.ok(["task", "list", "--json"])).out, before, "no task");
    const own = (await w.ok(["list", "create", "Lhotečtí vojáci", "--json"], { env: { CLAUDECODE: "1" } })).json.list;
    assert.equal(itemOf(w, own.id).data.request, undefined);

    // the person's highlight (the Strom app's bridge, the terminal): only the app's keys, each in the app's form
    const alert = async (a: unknown, name: string) => w.run(["list", "task", "--new", name, "--request", "vojáci", "--alert-json", typeof a === "string" ? a : JSON.stringify(a), "--json"], PERSON);
    for (const [bad, why] of [
      [{ on: true, symbol: "<img src=x onerror=alert(1)>" }, "a symbol of no app's form"],
      [{ on: true, symbol: { t: "emoji", v: "<b>x</b>" } }, "HTML as an emoji"],
      [{ on: true, symbol: { t: "text", v: "<b>" } }, "HTML as a text symbol"],
      [{ on: true, symbol: { t: "text", v: "abcd" } }, "over 3 letters"],
      [{ on: true, symbol: { t: "emoji", v: "⚔", x: 1 } }, "a key more in the symbol"],
      [{ on: "yes" }, "not a boolean"],
      [{ on: true, where: { card: true, html: "<i>" } }, "a key more in where"],
      [{ on: true, preset: "<script>" }, "a preset of none"],
      [{ on: true, note: "x".repeat(501) }, "a note over 500"],
      [{ on: true, note: { html: "<i>" } }, "a note not text"],
      [[], "not an object"],
      ["{", "not JSON"],
      [{ on: true, note: `x${"\u0301".repeat(9000)}` }, "one character of 9000 marks"],
      [{ on: true, note: "x".repeat(17_000) }, "over 16 KiB"],
    ] as const) {
      const r = await alert(bad, "Lhotečtí mlynáři");
      assert.notEqual(r.code, 0, why);
      assert.equal(r.json.code, "list.body", why);
    }
    assert.equal(listCount(w), 2, "none of them made");
    const family = "👨‍👩‍👧‍👦";
    const sent = { on: true, symbol: { t: "emoji", v: "⚔" }, where: { card: true, table: false }, gift: false, preset: "soldier", note: `${family.repeat(500)}`, evil: { x: 1 }, html: "<script>" };
    const r = (await alert(sent, "Lhotečtí mlynáři")).json;
    const kept = itemOf(w, r.list).data.alert;
    assert.deepEqual(kept, { on: true, symbol: { t: "emoji", v: "⚔\uFE0F" }, where: { card: true, table: false }, gift: false, preset: "soldier", note: family.repeat(500) }, "500 graphemes of a family emoji kept; the keys the app does not know left out");
    const t2 = (await alert({ on: false, symbol: { t: "text", v: "Лх1".normalize("NFD") } }, "Lhotečtí rolníci")).json;
    assert.deepEqual(itemOf(w, t2.list).data.alert, { on: false, symbol: { t: "text", v: "Лх1" } });
    // the app's own reader means the same of what strom kept as of what was sent
    const app = await appModule<{ sanitizePersonListAlert(raw: unknown): unknown }>("person-lists-data.ts");
    if (app) assert.deepEqual(app.sanitizePersonListAlert(kept), app.sanitizePersonListAlert(sent));
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("spec 190 K1.2: the app's send merged row by row — a row it was given and lacks is taken off by the person (removed), rows it never got come back beside its own changes; read back by the app's reader as strom gives it", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const id = await setUp(w);
    const AGENT = { env: { CLAUDECODE: "1" } };
    await w.ok(["list", "add", "l-1", "P0002", "--why", "pěší pluk", "--source", "S0002"], AGENT);
    const given = headOf(w); // the app given the research here: P0002 proposed
    await w.ok(["list", "add", "l-1", "P0003", "--why", "dělostřelec", "--source", "S0002"], AGENT); // never given to the app
    const send = (upd: string, data: unknown, head: string) => {
      const f = path.join(w.dir, `send-${upd.replace(/\W/gu, "")}.ged`);
      fs.writeFileSync(f, ged([...head0, `1 _STROM_TREE ${id}`, `1 _STROM_HEAD ${head}`, "1 _STROM_LISTS Y", ...peopleBack, ...listRec("l-1", upd, data)]));
      return f;
    };
    // the person in the app, on what it was given: renamed the list, took P0002 off (the app keeps no removed of a
    // fixed list), Ostrožka put on by hand — later than strom's writes
    const later = new Date(Date.now() + 60_000).toISOString();
    await w.ok(["sync", send(later, { name: "Vojáci", dynamic: false, personIds: ["@I1@", "@I4@"], sort: "old", alert: { on: true, symbol: "⚔" } }, given), "--apply"], PERSON);
    let it = itemOf(w, "l-1");
    assert.equal(it.data.name, "Vojáci", "the person's rename");
    assert.deepEqual(it.data.personIds, ["@P0001@", "@P0004@", "@P0003@"], "the row the app never got back after the person's");
    assert.deepEqual(it.data.removed, ["@P0002@"], "the row it was given and lacks: taken off by the person");
    assert.deepEqual(it.data.proposed.map((r: any) => r.person), ["@P0003@"]);
    assert.deepEqual(it.data.personNotes, [{ person: "@P0003@", note: "dělostřelec (Kmenový list Mlhoslava Lhotáka)" }]);
    assert.ok(Date.parse(it.upd) > Date.parse(later), "later than the app's: the app takes it back");
    // an agent never puts P0002 back
    assert.equal((await fail(w, ["list", "add", "l-1", "P0002", "--why", "x", "--json"], AGENT)).json.code, "list.removed");
    // the same send again, an older one: nothing
    const before = fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8");
    await w.ok(["sync", send("2026-11-17T11:00:00Z", { name: "Starší", personIds: [] }, given), "--apply"], PERSON);
    assert.equal(fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8"), before);

    // given back to the app (a beta copy reads them): its own reader takes the list as it is — notes of its people,
    // the agent's rows and the request kept as fields it does not know
    await w.ok(["list", "task", "l-1", "--request", "vojáci z Lhoty", "--json"], PERSON);
    const out = path.join(w.dir, "for-app.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--out", out], { env: { STROM_APP_VERSION: "3.50.0", STROM_APP_URL: STROM_APP_BETA_URL } });
    const text = fs.readFileSync(out, "utf8");
    const rec = parseGedcomText(text).records.find((r: GedNode) => r.tag === "_STROM_LIST")!;
    assert.ok(rec, "the list given back");
    type Raw = { kind: "list"; sub: string | null };
    const app = await appModule<{ openAppItem(kind: "list"): Raw; readAppItemLine(rec: Raw, level: number, tag: string, value: string, raw: string): void; listsFromRecords(records: Raw[], refs: { person(x: string): string | undefined; family(x: string): string | undefined }): { items: any[] } }>("ged-lists.ts");
    if (app) {
      const records: Raw[] = [];
      let cur: Raw | undefined;
      const persons = new Set<string>();
      for (const line of text.split(/\r?\n/u)) {
        const m = /^(\d+) (?:(@[^@]+@) )?(\S+)(?: (.*))?$/u.exec(line);
        if (!m) continue;
        const level = Number(m[1]);
        if (level === 0) {
          cur = m[3] === "_STROM_LIST" ? app.openAppItem("list") : undefined;
          if (cur) records.push(cur);
          if (m[3] === "INDI" && m[2]) persons.add(m[2]);
          continue;
        }
        if (cur) app.readAppItemLine(cur, level, m[3]!, (m[4] ?? "").trim(), m[4] ?? "");
      }
      const [list] = app.listsFromRecords(records, { person: (x) => (persons.has(x) ? `app-${x.slice(1, -1)}` : undefined), family: () => undefined }).items;
      assert.deepEqual(list.personIds, ["app-P0001", "app-P0004", "app-P0003"]);
      assert.deepEqual(list.removed, ["app-P0002"]);
      assert.deepEqual(list.personNotes, [{ person: "app-P0003", note: "dělostřelec (Kmenový list Mlhoslava Lhotáka)" }]);
      assert.deepEqual(list.proposed.map((r: any) => [r.person, r.sources]), [["app-P0003", ["S0002"]]]);
      assert.equal(list.request.text, "vojáci z Lhoty");
      assert.equal(list.alert.on, true, "its highlight as it came");
      assert.equal(list.name, "Vojáci");
    }
    w.cleanup();
  } finally {
    clock.stop();
  }
});

const ask = (url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> =>
  new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(body !== undefined ? { "Content-Type": "text/plain; charset=utf-8" } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let parsed: any = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    if (body !== undefined) req.write(typeof body === "string" ? body : JSON.stringify(body));
    req.end();
  });

test("bridge: POST /lists/task (feature lists.agent) asks the list's task as the person; refusals by code; a device may too (spec 157)", bridgeOpts, async () => {
  const w = new World();
  try {
    await setUp(w);
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    assert.ok((await ask(`${info.url}/status?app=3.50.0`)).body.features.includes("lists.agent"));
    const url = `${info.url}/lists/task`;
    assert.deepEqual([(await ask(url, "POST", "{}")).status, (await ask(url, "POST", "{}")).body.code], [400, "list.body"]);
    assert.equal((await ask(url, "POST", { list: "l-1", name: "x" })).body.code, "list.body");
    const unknown = await ask(url, "POST", { list: "pl-nikde", request: "x" });
    assert.deepEqual([unknown.status, unknown.body.code], [404, "list.unknown"]);
    const none = await ask(url, "POST", { list: "l-1" });
    assert.deepEqual([none.status, none.body.code], [400, "list.request"]);
    const html = await ask(url, "POST", { name: "Lhotečtí vojáci", request: "vojáci z Lhoty", alert: { on: true, symbol: "<img src=x onerror=alert(1)>" } });
    assert.deepEqual([html.status, html.body.code], [400, "list.body"]);
    const r = await ask(url, "POST", { name: "Lhotečtí vojáci", request: "vojáci z Lhoty", alert: { on: true, symbol: { t: "emoji", v: "⚔" }, evil: {} } });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.made, true);
    assert.match(r.body.task, /^T\d{4}$/u);
    assert.match(r.body.head, /^[0-9a-f]{40}$/u);
    const kept = itemOf(w, r.body.list).data;
    assert.deepEqual([kept.name, kept.alert, kept.request.task, kept.origin], ["Lhotečtí vojáci", { on: true, symbol: { t: "emoji", v: "⚔\uFE0F" } }, r.body.task, undefined]);
    const again = await ask(url, "POST", { list: r.body.list });
    assert.deepEqual([again.body.task, again.body.again], [r.body.task, true]);
    const same = await ask(url, "POST", { name: "LHOTECTI VOJACI", request: "x" });
    assert.deepEqual([same.status, same.body.code], [409, "list.exists"]);
    assert.deepEqual(deviceAllows("POST", "lists/task", { list: "l-1" }), { ok: true, path: "lists/task" });
    // an archive says nothing of an agent's lists
    await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    // (a /status asked while the research changes may be answered what was made before — core/livestatus.ts, found
    // under a loaded machine: the next ask has the new state)
    let features: string[] = [];
    for (let i = 0; i < 120; i++) {
      features = (await ask(`${info.url}/status?app=3.50.0`)).body.features;
      if (!features.includes("lists.agent")) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    assert.ok(!features.includes("lists.agent"));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
