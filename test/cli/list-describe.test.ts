// A list's description and the done tasks of a list (spec 190 W4, W5, the app's N1, N3): strom list describe — text with
// headings, bullets and pictures only of the material of the app's tree (![caption](I…), their files by SHA-256), no
// HTML, no address, no link; the agent's marked as the agent's, the person's never rewritten; an agent's file only in
// the research's folder. The task of the description (strom list task --describe, POST /lists/task {list, describe}),
// its brief; GET /tasks lists the tasks of a list with what they put on (added, review, reason); a description the app
// was never given comes back to it beside its own changes, one it took off stays off.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { appModule } from "../strom-app-src.ts";
import { APP_LISTS_FILE } from "../../src/core/apprecords.ts";
import { DESCRIPTION_MAX } from "../../src/core/applists.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridgeOpts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const PERSON = { env: { STROM_FOR_APP: "1" } };
const AGENT = { env: { CLAUDECODE: "1" } };
const APP = "https://beta.stromapp.info";
const NAME = "Vojáci z Lhoty – Лхота";
const PHOTO = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", "grey.jpg"));
const PHOTO_SHA = crypto.createHash("sha256").update(PHOTO).digest("hex");

const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.50.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
const obje = (level: number, titl: string): string[] => {
  const parts = `data:image/jpeg;base64,${PHOTO.toString("base64")}`.match(/.{1,180}/gsu)!;
  return [`${level} OBJE`, `${level + 1} FILE ${parts[0]}`, ...parts.slice(1).map((p) => `${level + 2} CONC ${p}`), `${level + 1} FORM jpg`, `${level + 1} TITL ${titl}`];
};
// Kapradin Lhoták (I1, a photo at him), Mlhoslav Lhoták (I2), Bohumil Lhoták (I3)
const people = [
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1880", "2 PLAC Dolní Lhota",
  "0 @I2@ INDI", "1 NAME Mlhoslav /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1885",
  "0 @I3@ INDI", "1 NAME Bohumil /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1890",
];
const peopleBack = people.flatMap((l) => {
  const m = /^0 @I(\d)@ INDI$/u.exec(l);
  return m ? [l, `1 REFN P000${m[1]}`, "2 TYPE strom-research"] : [l];
});
const listRec = (id: string, upd: string, data: unknown) => [`0 @L1@ _STROM_LIST`, `1 _STROM_ID ${id}`, `1 _UPD ${upd}`, `1 _DATA ${JSON.stringify(data)}`];
const read = (w: World) => JSON.parse(fs.readFileSync(path.join(w.cwd, ...APP_LISTS_FILE.split("/")), "utf8")) as { items: { id: string; upd: string; base?: string; data: Record<string, any> }[] };
const itemOf = (w: World, id: string) => read(w).items.find((x) => x.id === id)!;
const headOf = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
async function fail(w: World, args: string[], o: { env?: Record<string, string>; tty?: boolean; answers?: string[] } = {}) {
  const r = await w.run(args, o);
  assert.notEqual(r.code, 0, `strom ${args.join(" ")}: refused\n${r.out}`);
  return r;
}

/** The app's tree taken over: three people, a photo at Kapradin, a fixed list l-1 with Kapradin on it, a source. */
async function setUp(w: World): Promise<{ id: string; photo: string }> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  const file = path.join(w.dir, "Lhotákovi.ged");
  fs.writeFileSync(file, ged([...head0, "1 _STROM_LISTS Y", ...people, ...listRec("l-1", "2026-11-17T10:00:00Z", { name: NAME, dynamic: false, personIds: ["@I1@"], sort: "old" })]));
  await w.ok(["intake", file]);
  const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
  // the photo at Kapradin put in the app: its send
  const withPhoto = peopleBack.flatMap((l) => (l === "1 REFN P0001" ? [...obje(1, "Kapradin v uniformě"), l] : [l]));
  const sent = path.join(w.dir, "photo.ged");
  fs.writeFileSync(sent, ged([...head0.slice(0, 1), "1 _STROM_APP_TREE T1", ...head0.slice(1), `1 _STROM_TREE ${id}`, `1 _STROM_HEAD ${headOf(w)}`, ...withPhoto]));
  await w.ok(["sync", sent, "--apply"], PERSON);
  await w.ok(["source", "add", "Kmenový list Mlhoslava Lhotáka", "--kind", "military"]);
  const files = (await w.ok(["input", "list", "--json"])).json;
  const all = (files.inputs ?? files.items ?? files) as { id: string; sha?: string; mime?: string }[];
  const photo = all.find((i) => (i as { name?: string }).name === "Kapradin v uniformě")?.id;
  assert.ok(photo, `the photo is material: ${JSON.stringify(all).slice(0, 400)}`);
  return { id, photo };
}

test("spec 190 W4 (N3): strom list describe — headings, bullets and pictures of the tree's material; HTML, addresses, links and foreign pictures refused; the person's never rewritten by an agent", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { photo } = await setUp(w);
    const notes = path.join(w.cwd, "notes");
    fs.mkdirSync(notes, { recursive: true });
    const put = (name: string, text: string | Buffer) => {
      fs.writeFileSync(path.join(notes, name), text);
      return `notes/${name}`;
    };
    // decomposed (a Mac's copy), CRLF, a BOM, another script: kept NFC with \n
    const text = `\uFEFF## Vojáci z Lhoty\r\n\r\nNa seznamu jsou **muži z Lhoty**, kteří sloužili ve válce.\r\n\r\n- Kapradin Lhoták – *pěší pluk*\r\n- Лхотак\r\n\r\n![Kapradin v uniformě](${photo})\r\n`.normalize("NFD");
    const r = (await w.ok(["list", "describe", NAME.normalize("NFD"), "--text-file", put("popis.md", text), "--json"], AGENT)).json;
    const d = itemOf(w, "l-1").data.description;
    assert.equal(d.text, `## Vojáci z Lhoty\n\nNa seznamu jsou **muži z Lhoty**, kteří sloužili ve válce.\n\n- Kapradin Lhoták – *pěší pluk*\n- Лхотак\n\n![Kapradin v uniformě](${photo})`);
    assert.deepEqual([d.by, d.images, typeof d.at], ["agent", [{ id: photo, sha: PHOTO_SHA }], "string"]);
    assert.deepEqual(r.description.images, d.images);
    assert.match((await w.ok(["list", "show", "l-1"])).out, /description \(the agent's, [^)]+\): ## Vojáci z Lhoty/u);
    assert.equal((await w.ok(["list", "ls", "--json"])).json.lists[0].described, "agent");

    // refused, nothing written
    const before = fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8");
    for (const [bad, reason] of [
      ["<b>tučně</b>", "html"],
      ["text <img src=x onerror=alert(1)>", "html"],
      ["<!-- skryté -->", "html"],
      ["viz https://example.org/lhota", "address"],
      ["viz www.example.org", "address"],
      ["napsat mailto:lhotak@example.org", "address"],
      ["[klikni](javascript:alert(1))", "address"],
      ["[Lhota](notes/x.md)", "link"],
      [`![obrázek](https://example.org/x.jpg)`, "address"],
      [`text ![Kapradin](${photo}) uprostřed`, "picture"],
      ["![cizí](I9999)", "picture"],
      ["![cizí](../../etc/passwd)", "picture"],
      ["# Velký nadpis", "heading"],
      ["### Malý nadpis", "heading"],
    ] as const) {
      const f = await fail(w, ["list", "describe", "l-1", "--text-file", put("zly.md", bad), "--json"], AGENT);
      assert.deepEqual([f.json.code, f.json.params?.reason], ["list.description", reason], bad);
    }
    assert.equal((await fail(w, ["list", "describe", "l-1", "--text", "x".repeat(DESCRIPTION_MAX + 1), "--json"])).json.code, "list.description");
    assert.equal((await fail(w, ["list", "describe", "l-1", "--text-file", put("latin1.md", Buffer.from([0x50, 0xf8, 0xed, 0x6c]))], AGENT)).code !== 0, true);
    assert.equal((await fail(w, ["list", "describe", "l-1", "--text", "  \n ", "--json"])).json.code, "list.description");
    assert.equal((await fail(w, ["list", "describe", "l-1", "--json"])).json.code, "list.description", "one of --text-file, --text, --clear");
    // an agent's file only in the research's folder: neither elsewhere nor through a link out of it
    const outside = path.join(w.dir, "venku.md");
    fs.writeFileSync(outside, "tajné");
    assert.equal((await fail(w, ["list", "describe", "l-1", "--text-file", outside, "--json"], AGENT)).json.params?.reason, "file");
    if (process.platform !== "win32") {
      fs.symlinkSync(outside, path.join(notes, "odkaz.md"));
      assert.equal((await fail(w, ["list", "describe", "l-1", "--text-file", "notes/odkaz.md", "--json"], AGENT)).json.params?.reason, "file");
    }
    assert.equal(fs.readFileSync(path.join(w.cwd, APP_LISTS_FILE), "utf8"), before, "nothing written");
    // a "<" that starts no tag is text (a year, a comparison)
    await w.ok(["list", "describe", "l-1", "--text", "narození < 1900, ročníky 3<4"], PERSON);
    assert.equal(itemOf(w, "l-1").data.description.text, "narození < 1900, ročníky 3<4");

    // the person's own (the terminal): theirs; an agent never rewrites nor takes it off
    await w.ok(["list", "describe", "l-1", "--text-file", outside], PERSON);
    assert.deepEqual([itemOf(w, "l-1").data.description.by, itemOf(w, "l-1").data.description.text], ["person", "tajné"]);
    assert.equal((await fail(w, ["list", "describe", "l-1", "--text", "jinak", "--json"], AGENT)).json.code, "list.by-person");
    assert.equal((await fail(w, ["list", "describe", "l-1", "--clear", "--json"], AGENT)).json.code, "list.by-person");
    assert.equal((await fail(w, ["list", "task", "l-1", "--describe", "--json"], PERSON)).json.code, "list.by-person", "no task to rewrite it");
    await w.ok(["list", "describe", "l-1", "--clear"], PERSON);
    assert.equal(itemOf(w, "l-1").data.description, undefined);
    // the app's own reader keeps it as a field it does not know yet, or reads it
    const app = await appModule<{ sanitizePersonList?(raw: unknown): any }>("person-lists-data.ts");
    if (app?.sanitizePersonList) {
      await w.ok(["list", "describe", "l-1", "--text-file", "notes/popis.md"], AGENT);
      const kept = itemOf(w, "l-1").data;
      const seen = app.sanitizePersonList({ id: "l-1", ...kept });
      if (seen) assert.deepEqual(seen.description, kept.description, "kept as strom wrote it");
    }
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("spec 190 W4, W5: the description's task (strom list task --describe) first in the queue, its own brief; the done tasks of a list say what they put on; a description the app never got comes back beside its changes, one it took off stays off", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { id, photo } = await setUp(w);
    await w.ok(["list", "add", "l-1", "P0002"], PERSON);
    // 17. 12. N2: one born in 1950 with no death, one whose years the tree does not tell — both may be living
    await w.ok(["person", "add", "Bořek /Lhoták/", "--sex", "M"]); // P0004
    await w.ok(["event", "add", "P0004", "BIRT", "--date", "1950", "--place", "Dolní Lhota"]);
    await w.ok(["person", "add", "Zbyněk /Lhoták/", "--sex", "M"]); // P0005
    await w.ok(["list", "add", "l-1", "P0004"], PERSON);
    await w.ok(["list", "add", "l-1", "P0005"], PERSON);
    const r = (await w.ok(["list", "task", "l-1", "--describe", "--json"], PERSON)).json;
    assert.deepEqual([r.list, r.again, r.describe], ["l-1", false, true]);
    const t = Tree.open(w.cwd, w.env).get<Task>(r.task)!;
    assert.deepEqual([t.origin, t.listWork, t.what], ["list:l-1", "describe", `Popis seznamu: ${NAME}`]);
    assert.equal((await w.ok(["list", "task", "l-1", "--describe", "--json"], PERSON)).json.task, r.task, "asked again: the same");
    assert.equal((await fail(w, ["list", "task", "l-1", "--describe", "--request", "x", "--json"], PERSON)).json.code, "list.body");
    assert.equal((await fail(w, ["list", "task", "l-1", "--describe", "--json"], AGENT)).json.code, "list.session");

    const brief = (await w.ok(["session", "start", r.task])).out;
    assert.match(brief, /# Method: a list's description/u);
    assert.match(brief, /People of the last hundred years/u);
    assert.match(brief, /no date or year of birth, no age, no way\s+of kinship through other people/u);
    // who may be living: their name and part only, no year the description could repeat; the others with their years
    assert.match(brief, /\n- P0004 Bořek Lhoták \(may be living: only the name and the part on the list\)\n/u);
    assert.match(brief, /\n- P0005 Zbyněk Lhoták \(may be living: only the name and the part on the list\)\n/u);
    assert.doesNotMatch(brief, /1950/u);
    assert.match(brief, /\n- P0001 Kapradin Lhoták [^\n]*1880/u);
    assert.doesNotMatch(brief, /P0001 Kapradin Lhoták \(may be living/u);
    assert.match(brief, new RegExp(`- ${photo} Kapradin v uniformě — P0001 Kapradin Lhoták`, "u"));
    assert.match(brief, /strom list describe l-1 --text-file notes\/list-l-1\.md/u);
    assert.match(brief, /No web and no archive in this task/u);
    // the head says what writes in this task: the description, never `strom list add`
    assert.match(brief, /only `strom list describe` writes/u);
    assert.doesNotMatch(brief, /strom list add/u);
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "list-l-1.md"), `## Vojáci\n\nKapradin a Mlhoslav Lhotákovi.\n\n![Kapradin](${photo})\n`);
    await w.ok(["list", "describe", "l-1", "--text-file", "notes/list-l-1.md"]);
    assert.equal(itemOf(w, "l-1").data.description.task, r.task, "the session's task");
    await w.ok(["session", "close", "--done", "seznam popsán", "--next", "nic"]);

    // a filling in that put nobody on: its close is the reason
    const fill = (await w.ok(["list", "task", "l-1", "--request", "vojáci z Lhoty", "--json"], PERSON)).json.task;
    await w.ok(["session", "start", fill]);
    await w.ok(["session", "close", "--done", "strom nemá o dalších vojácích žádný pramen", "--next", "nic"]);
    const tree = Tree.open(w.cwd, w.env);
    const { listTaskPart } = await import("../../src/core/applists.ts");
    const { taskSessions } = await import("../../src/core/taskchanges.ts");
    const none = listTaskPart(tree, tree.get<Task>(fill)!, taskSessions(tree, fill));
    assert.deepEqual([none.work, none.added, none.review, none.reason], ["fill", 0, 0, "strom nemá o dalších vojácích žádný pramen"]);
    const described = listTaskPart(tree, tree.get<Task>(r.task)!, taskSessions(tree, r.task));
    assert.deepEqual([described.work, described.described], ["describe", true]);
    // one that put two on: added 2, review those still proposed
    const again = (await w.ok(["list", "task", "l-1", "--json"], PERSON)).json.task;
    await w.ok(["session", "start", again]);
    await w.ok(["list", "add", "l-1", "P0003", "--why", "dělostřelec", "--source", "S0001"]);
    await w.ok(["session", "close", "--done", "jeden voják", "--next", "nic"]);
    const t3 = Tree.open(w.cwd, w.env);
    assert.deepEqual(t3.get<Task>(again)!.listAdded, ["P0003"]);
    const part = listTaskPart(t3, t3.get<Task>(again)!, taskSessions(t3, again));
    assert.deepEqual([part.added, part.review, part.reason], [1, 1, undefined]);

    // the app given the research here (the description in it), later the agent's new one: the app's send without it
    const given = headOf(w);
    const send = (upd: string, data: unknown, head: string) => {
      const f = path.join(w.dir, `send-${upd.replace(/\W/gu, "")}.ged`);
      fs.writeFileSync(f, ged([...head0, `1 _STROM_TREE ${id}`, `1 _STROM_HEAD ${head}`, "1 _STROM_LISTS Y", ...peopleBack, ...listRec("l-1", upd, data)]));
      return f;
    };
    const later = () => new Date(Date.now() + 60_000).toISOString();
    // the person took the description off in the app (it had it): stays off
    await w.ok(["sync", send(later(), { name: "Vojáci", dynamic: false, personIds: ["@I1@", "@I2@", "@I3@"], sort: "old" }, given), "--apply"], PERSON);
    assert.equal(itemOf(w, "l-1").data.description, undefined, "taken off in the app: off");
    assert.equal(itemOf(w, "l-1").data.name, "Vojáci");
    // written after the app's head: it never had it — kept beside the person's rename
    const given2 = headOf(w);
    await w.ok(["list", "task", "l-1", "--describe"], PERSON);
    const t4 = (await w.ok(["task", "next", "--json"])).json.task.id;
    await w.ok(["session", "start", t4]);
    await w.ok(["list", "describe", "l-1", "--text", "## Nový popis\n\nLhotákovi."]);
    await w.ok(["session", "close", "--done", "popsáno", "--next", "nic"]);
    await w.ok(["sync", send(later(), { name: "Vojáci z války", dynamic: false, personIds: ["@I1@", "@I2@", "@I3@"], sort: "old" }, given2), "--apply"], PERSON);
    const it = itemOf(w, "l-1");
    assert.deepEqual([it.data.name, it.data.description?.text], ["Vojáci z války", "## Nový popis\n\nLhotákovi."]);
    // the app's own description (later) wins
    const own = { text: "Můj popis", at: later(), by: "user" };
    await w.ok(["sync", send(later(), { name: "Vojáci z války", dynamic: false, personIds: ["@I1@", "@I2@", "@I3@"], sort: "old", description: own }, headOf(w)), "--apply"], PERSON);
    assert.deepEqual(itemOf(w, "l-1").data.description, own);
    assert.equal((await fail(w, ["list", "describe", "l-1", "--text", "x", "--json"], AGENT)).json.code, "list.by-person", "the app's own is the person's");
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("spec 190 W4: a description a real agent wrote (fixture, synthetic people) is taken as it is — headings, bullets, bold, its picture with its SHA-256", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { photo } = await setUp(w);
    // the agent's picture was I0004 of its research: here the photo of this tree
    const written = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "list-description-agent.md"), "utf8");
    assert.match(written, /^!\[[^\]]+\]\(I0004\)$/mu, "the fixture shows one picture of the tree's material");
    const text = written.replace(/\(I0004\)/gu, `(${photo})`);
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "list-l-1.md"), text);
    await w.ok(["list", "describe", "l-1", "--text-file", "notes/list-l-1.md", "--json"], AGENT);
    const d = itemOf(w, "l-1").data.description;
    assert.equal(d.text, text.trim(), "nothing of it changed");
    assert.deepEqual([d.by, d.images], ["agent", [{ id: photo, sha: PHOTO_SHA }]]);
    assert.equal(d.text.split("\n").filter((l: string) => l.startsWith("## ")).length, 3);
    assert.ok(d.text.split("\n").filter((l: string) => l.startsWith("- **")).length >= 4, "the four on the list as bullets");
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("spec 190 W5 (N1): lists.estimate from the lists filled before — none measured, none", async () => {
  const { listEstimate } = await import("../../src/core/applists.ts");
  const at = (m: number) => new Date(Date.UTC(2026, 10, 18, 10, m)).toISOString();
  const person = (id: string, created: string) => ({ type: "person", id, created });
  const fake = (tasks: unknown[], sessions: unknown[], people: unknown[]) => ({ list: (t: string) => (t === "task" ? tasks : t === "session" ? sessions : t === "person" ? people : []) }) as unknown as Tree;
  const done = (id: string, extra = {}) => ({ type: "task", id, state: "done", origin: "list:l-1", ...extra });
  const s = (task: string, from: number, to: number, state = "closed") => ({ type: "session", id: `N${task}${from}`, task, started: at(from), ended: at(to), state });
  // none done, none measured, a description only, an open session: no estimate
  assert.equal(listEstimate(fake([], [], [])), undefined);
  assert.equal(listEstimate(fake([done("T1")], [], [])), undefined);
  assert.equal(listEstimate(fake([done("T1", { listWork: "describe" })], [s("T1", 0, 9)], [])), undefined);
  assert.equal(listEstimate(fake([{ ...done("T1"), state: "open" }], [s("T1", 0, 9)], [])), undefined);
  // two tasks: 6 minutes (two sessions of 3) and 15; the tree as large as then
  const ps = [person("P1", at(0)), person("P2", at(0))];
  assert.deepEqual(listEstimate(fake([done("T1"), done("T2")], [s("T1", 0, 3), s("T1", 5, 8), s("T2", 10, 25)], ps)), { min: 6, max: 15, tasks: 2 });
  // the tree twice as large since T1: its minutes doubled
  const grown = [...ps, person("P3", at(20)), person("P4", at(20))];
  assert.deepEqual(listEstimate(fake([done("T1")], [s("T1", 0, 3), s("T1", 5, 8)], grown)), { min: 12, max: 12, tasks: 1 });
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

test("bridge: POST /lists/task {list, describe} (feature lists.describe), GET /tasks with the tasks of a list (feature tasks.lists), /status lists.estimate once a list was filled", bridgeOpts, async () => {
  const w = new World();
  try {
    await setUp(w);
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = (await ask(`${info.url}/status?app=3.50.0`)).body;
    assert.ok(status.features.includes("lists.describe") && status.features.includes("tasks.lists"));
    assert.equal(status.lists, undefined, "no list filled yet: no estimate");
    const url = `${info.url}/lists/task`;
    for (const bad of [{ list: "l-1", describe: false }, { list: "l-1", describe: true, request: "x" }, { describe: true }, { list: "l-1", describe: "yes" }])
      assert.deepEqual([(await ask(url, "POST", bad)).status, (await ask(url, "POST", bad)).body.code], [400, "list.body"], JSON.stringify(bad));
    const r = await ask(url, "POST", { list: "l-1", describe: true });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.deepEqual([r.body.list, r.body.describe, r.body.again], ["l-1", true, false]);
    const tasks = (await ask(`${info.url}/tasks`)).body.tasks;
    const mine = tasks.find((x: any) => x.id === r.body.task);
    assert.deepEqual([mine.taskKind, mine.list, mine.work, mine.name, mine.state, mine.instruction], ["list", "l-1", "describe", NAME, "open", undefined]);
    const one = await ask(`${info.url}/tasks/${r.body.task}`);
    assert.deepEqual([one.status, one.body.work], [200, "describe"]);
    assert.equal((await ask(`${info.url}/tasks/${r.body.task}/changes`)).status, 404, "changes and undo stay an instruction's");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
