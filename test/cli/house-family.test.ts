// The family of a house (spec 145 T34): those of a house's history off the tree who may be of the family of its people
// — found by strom itself by surname at the close of the house's research (its forms for a man and a woman, decomposed
// input, another script), written by the agent where a record links them (strom house family add), each a hypothesis
// only the person decides; their check a task of its own (house-family:<A…>, verify) the agent closes with what the
// records say (strom house family result); the person links a resident to a person of the tree (strom house family
// link, POST /houses/resident) and asks for checks (POST /houses/family). The agent's refusals each tested. Synthetic data
// only (made-up names).

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { houseAutoTask, houseRows, housesOfTask, houseWork } from "../../src/core/houses.ts";
import { familyOrigin, recentItem, surnameWords } from "../../src/core/housefamily.ts";
import { sameFamilyName } from "../../src/core/people.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, Hypothesis, Person, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const APP = "https://beta.stromapp.info";

function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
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
    if (data) req.write(data);
    req.end();
  });
}

const open = (w: World) => Tree.open(w.cwd, w.env);
const rowOf = (w: World, number: string) => houseRows(open(w), { on: true }).find((r) => r.place.id === "L0001" && r.house === number)!;
const liveHistory = (w: World, id: string) => open(w).list<Task>("task").find((t) => !t.retracted && houseWork(t) === "house" && housesOfTask(t).includes(id) && t.state !== "done" && t.state !== "dropped");
const familyOf = (w: World) => open(w).list<Hypothesis>("hypothesis").filter((x) => !!x.house);
const byItem = (w: World, item: string) => familyOf(w).find((x) => x.house!.item === item)!;
const said = (r: { out: string; err: string }) => `${r.out}${r.err}`;

/**
 * Lhota (L0001) no. 9 of the Lhotáks: Ozubec 1840–1900, Žofie (decomposed) 1845, their son Mlhoslav 1870, Борис Лхотак
 * 1890; no. 21 of Kvído Lhota's (1850, never researched). Its research: a holder of the tree (Ozubec, by inheritance
 * 1858), the one before him (Bodlák Lhoták, 1820–1858), residents of the family's surname (a woman's form decomposed, in
 * Cyrillic), one of the last hundred years, one with no year, one of another name.
 */
async function researched(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const ozubec = await person("Ozubec /Lhoták/");
  const mlhoslav = await person("Mlhoslav /Lhoták/");
  const zofie = await person("Žofie /Lhotáková/".normalize("NFD"));
  const kvido = await person("Kvído /Lhota/");
  const boris = await person("Борис /Лхотак/");
  await w.ok(["family", "add", "--partner", ozubec, "--partner", zofie, "--child", mlhoslav]);
  await w.ok(["config", "set", "main.person", mlhoslav, "--for-tree"]);
  const fact = async (who: string, kind: string, date: string, house: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", "Lhota", "--house", house]);
  await fact(ozubec, "BIRT", "1840", "9");
  await fact(ozubec, "DEAT", "1900", "9");
  await fact(zofie, "BIRT", "1845", "9");
  await fact(mlhoslav, "BIRT", "1870", "9");
  await fact(boris, "BIRT", "1890", "9");
  await fact(kvido, "BIRT", "1850", "21");
  await w.ok(["house", "request", rowOf(w, "9").id ?? rowOf(w, "9").key, "--yes"]);
  const h9 = rowOf(w, "9").id!;
  const t = liveHistory(w, h9)!;
  await w.ok(["session", "start", t.id], AGENT);
  for (const q of ["adresní místo", "pomístní jména", "ortofoto"]) await w.ok(["search", "add", q, "--method", "web", "--result", "negative"], AGENT);
  await w.ok(["house", "add", "passed", h9, "--checklist", "--what", "prošlo: adresní místo, pomístní jména, ortofoto"], AGENT);
  await w.ok(["house", "add", "look", h9, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
  await w.ok(["house", "add", "look-check", h9, "--next", "none", "--text", "obrázek domu nikde"], AGENT);
  const items = [
    ["holder", h9, "--name", "Ozubec Lhoták", "--person", ozubec, "--since", "1858", "--until", "1900", "--how", "inheritance"], // h1
    ["holder", h9, "--name", "Bodlák Lhoták", "--since", "1820", "--until", "1858", "--how", "purchase"], // h2
    ["resident", h9, "--name", "Lhotáková Marie".normalize("NFD"), "--role", "servant", "--since", "1862", "--until", "1868"], // r1
    ["resident", h9, "--name", "Иван Лхотак", "--role", "lodger", "--since", "1880", "--until", "1890"], // r2
    ["resident", h9, "--name", "Hostivít Lhoták", "--role", "tenant", "--since", "1927", "--until", "1929", "--died", "1929", "--url", "https://example.org/matrika"], // r3
    ["resident", h9, "--name", "Lhoták Beze Roku", "--role", "other", "--undated"], // r4
    ["resident", h9, "--name", "Vrbová Žofie", "--role", "servant", "--since", "1862", "--until", "1870"], // r5
    ["resident", h9, "--name", "Kvído Novotný", "--role", "lodger", "--since", "1870", "--until", "1880"], // r6
  ];
  for (const item of items) await w.ok(["house", "add", ...item], AGENT);
  // the agent's own: a record links someone of another surname to the family (never a new person of the tree)
  const refused = async (args: string[], code: string) => {
    const r = await w.run(["house", "family", "add", h9, ...args, "--json"], AGENT);
    assert.notEqual(r.code, 0, args.join(" "));
    assert.match(said(r), new RegExp(code.replace(/\./gu, "\\."), "u"), args.join(" "));
  };
  await refused(["--item", "r5", "--to", "P0999", "--relation", "partner", "--text", "svědkyně"], "house.person.unknown");
  await refused(["--item", "h1", "--to", mlhoslav, "--relation", "parent", "--text", "dědic"], "house.row.linked");
  await refused(["--item", "r3", "--to", mlhoslav, "--relation", "sibling", "--text", "bratr"], "house.family.recent");
  await refused(["--item", "r99", "--to", mlhoslav, "--relation", "sibling", "--text", "bratr"], "house.row.unknown");
  await refused(["--item", "r5", "--to", mlhoslav, "--relation", "cousin", "--text", "sestřenice"], "house.body");
  const marriages = (await w.ok(["source", "add", "Oddací matrika Lhota", "--kind", "marriage", "--json"])).json.source.id as string;
  const added = await w.ok(["house", "family", "add", h9, "--item", "r5", "--to", mlhoslav, "--relation", "partner", "--certainty", "medium", "--text", "oddací zápis jmenuje nevěstu z domu", "--source", marriages, "--locator", "fol. 12", "--json"], AGENT);
  assert.equal(added.json.hypothesis.house.basis, "record");
  await w.ok(["session", "close", "--done", "dům prošel", "--next", "další dům"], AGENT);
  return { h9, ozubec, mlhoslav, zofie, kvido, boris, k21: rowOf(w, "21").id ?? rowOf(w, "21").key };
}

test("the surname of someone of a house: the words of its name before what the record says of them, or between slashes, a woman's form, decomposed, another script; the living never", () => {
  assert.deepEqual(surnameWords("Lhotáková Marie"), ["Lhotáková", "Marie"]);
  assert.deepEqual(surnameWords("Jan /Lhoták/ ml."), ["Lhoták"]);
  assert.deepEqual(surnameWords("Lhoták"), []);
  assert.ok(sameFamilyName(surnameWords("Lhotáková Marie".normalize("NFD"))[0]!, "Lhoták"));
  assert.ok(sameFamilyName(surnameWords("Иван Лхотак")[1]!, "Лхотак"));
  assert.ok(!sameFamilyName("Lhota", "Lhoták"));
  // a name with what the record says of them after it (as agents write it): the words of the name, never the year, the
  // number or a word of the note at its end; another form in brackets, an abbreviation, a word in lower case left out
  assert.deepEqual(surnameWords("Hostivít Lhoták, nádeník, s manželkou Annou roz. Vrbovou z Lhoty († 28. 6. 1857)"), ["Hostivít", "Lhoták"]);
  assert.deepEqual(surnameWords("Bořivoj (Borek) Lhoták, dělník"), ["Bořivoj", "Lhoták"]);
  assert.deepEqual(surnameWords("Ozubec Lhoták st., domkář (manžel Žofie)"), ["Ozubec", "Lhoták"]);
  assert.deepEqual(surnameWords("Bodlák Lhoták Jr.; cottager in no. 12"), ["Bodlák", "Lhoták"]);
  assert.deepEqual(surnameWords("Žofie roz. Lhotáková, manželka Kvída Vrby (⚭ 24. 2. 1829)"), ["Žofie", "Lhotáková"]);
  assert.deepEqual(surnameWords("Mlhoslav Lhoták s manželkou Žofií (křest dcery 14. 7. 1741)"), ["Mlhoslav", "Lhoták", "Žofií"]);
  assert.deepEqual(surnameWords("Kvído Lh[otá?]k – snad syn Ozubce (P0001, * 1776)"), ["Kvído", "Lh"]);
  assert.deepEqual(surnameWords("Barbora, dcera Ozubce Lhotáka, 1797"), []);
  assert.deepEqual(surnameWords("Děti † Ozubce Lhotáka st.: Jan, Žofie"), ["Děti", "Ozubce", "Lhotáka"]);
  assert.deepEqual(surnameWords("mlhoslav lhoták, nádeník"), ["mlhoslav", "lhoták"]);
  assert.ok(sameFamilyName(surnameWords("Žofie roz. Lhotáková, manželka Kvída Vrby (⚭ 1829)".normalize("NFD"))[1]!, "Lhoták"));
  assert.deepEqual(surnameWords("Иван Лхотак, жилец (1880)"), ["Иван", "Лхотак"]);
  assert.deepEqual(surnameWords("李 明，农民 (1880)"), ["李", "明"]);
  assert.ok(recentItem({ from: "1927", to: "1929" }, 2026));
  assert.ok(!recentItem({ from: "1862", to: "1868" }, 2026));
  // held while the houses are off, as a house's task raised by itself — never one the person asked for
  assert.equal(houseAutoTask({ origin: familyOrigin("A0001") }), true);
  assert.equal(houseAutoTask({ origin: familyOrigin("A0001"), asked: "2026-11-18T12:00:00Z" }), false);
});

test("the family of a house: found by surname at its research's close, the agent's own by a record, one check a house, its brief; the agent never decides, links, asks or finds", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h9, ozubec, mlhoslav, boris } = await researched(w);
    const people = open(w).list<Person>("person").length;
    // strom's own finds: the holder before the family (a parent: his holding handed on by inheritance), a woman's form
    // decomposed, another script — none of the tree's holder, the last hundred years, no year, another name
    const found = Object.fromEntries(familyOf(w).map((x) => [x.house!.item, [x.house!.to, x.house!.relation, x.house!.basis, x.house!.certainty]]));
    assert.deepEqual(found, {
      h2: [ozubec, "parent", "surname", "medium"],
      r1: [mlhoslav, "relative", "surname", "guess"],
      r2: [boris, "relative", "surname", "guess"],
      r5: [mlhoslav, "partner", "record", "medium"],
    });
    for (const x of familyOf(w)) {
      assert.deepEqual(validateRecord(x), [], x.id);
      assert.deepEqual(x.subject, [x.house!.to, h9]);
      assert.deepEqual(x.variants.map((v) => v.label), ["A", "B"]);
      assert.equal(x.state, "open");
    }
    assert.match(byItem(w, "r1").question.normalize("NFC"), /Lhotáková Marie/u);
    // one check of the house: verify, origin house-family:<A…>, its hypotheses and their people, asked as its research was
    const checks = open(w).list<Task>("task").filter((t) => t.origin === familyOrigin(h9));
    assert.equal(checks.length, 1);
    const check = checks[0]!;
    assert.equal(check.level, "verify");
    for (const x of familyOf(w)) {
      assert.ok(check.subject.includes(x.id), x.id);
      assert.equal(x.house!.check?.task, check.id);
    }
    assert.ok(check.asked);
    // the house whole: each item off the tree with its family beside it, the count in its summary
    const show = (await w.ok(["house", "show", h9, "--json"])).json.house;
    assert.equal(show.summary.family, 4);
    const h2 = show.holders.find((x: any) => x.id === "h2");
    assert.deepEqual([h2.family.hypothesis, h2.family.to, h2.family.relation, h2.family.status, h2.family.check.status, h2.family.check.task], [byItem(w, "h2").id, ozubec, "parent", "open", "queued", check.id]);
    for (const id of ["r3", "r4", "r6"]) assert.equal(show.residents.find((x: any) => x.id === id).family, undefined, id);
    assert.equal(show.holders.find((x: any) => x.id === "h1").family, undefined);
    assert.equal((await w.ok(["house", "list", "--json"])).json.houses.find((x: any) => x.id === h9).summary.family, 4);
    // the texts of the family the app shows as they are: names and years, never an id of the research (P…, S…, A…, H…) —
    // the ids are fields of their own (to, hypothesis, sources); the record's support still cites its source for the agent
    const ID = /(?<![\p{L}\p{M}\p{N}])[PSAHFL]\d{3,}(?![\p{L}\p{M}\p{N}])/u;
    const texts = [...show.holders, ...show.residents].filter((x: any) => x.family).map((x: any) => [x.id, String(x.family.text).normalize("NFC")]);
    assert.equal(texts.length, 4);
    for (const [id, text] of texts) assert.doesNotMatch(text, ID, `${id}: ${text}`);
    assert.match(texts.find(([id]) => id === "h2")![1], /^Stejné příjmení jako Ozubec Lhoták \(1840–1900\), v domě v době rodiny: Bodlák Lhoták$/u);
    assert.equal(texts.find(([id]) => id === "r5")![1], "oddací zápis jmenuje nevěstu z domu");
    assert.match(byItem(w, "r5").variants[0]!.support[0]!, /^S\d+ oddací zápis/u);
    for (const x of familyOf(w)) {
      for (const text of [x.question, ...x.variants.map((v) => v.claim)]) assert.doesNotMatch(text, ID, `${x.id}: ${text}`);
    }
    assert.match(byItem(w, "r2").question.normalize("NFC"), /Иван Лхотак.*Борис Лхотак \(\*1890\)/u);

    // its brief: the method's part, the house's hypotheses with the family's time, the command closing each
    const brief = (await w.ok(["brief", check.id], AGENT)).out.normalize("NFC");
    assert.match(brief, /# Method: the family of a house/u);
    assert.match(brief, new RegExp(`## The family of the house ${h9}`, "u"));
    assert.match(brief, /the family's time here: 1840–1900/u);
    assert.match(brief, /house family result <hypothesis>/u);
    assert.doesNotMatch(brief, /house family add|# Method: the history of a house/u);

    // the agent: never decides a hypothesis of a house, even where the person lets it decide the others
    await w.ok(["config", "set", "hypotheses.decide", "agent", "--for-tree"], { tty: true });
    const decide = await w.run(["hypothesis", "decide", byItem(w, "h2").id, "--variant", "A", "--decision", "zápis o převodu", "--json"], AGENT);
    assert.notEqual(decide.code, 0);
    assert.match(said(decide), /hypothesis\.house/u);
    assert.equal(byItem(w, "h2").state, "open");
    // never links an item to a person, never asks for a check nor for the find: the person's (exit 4)
    for (const args of [["house", "family", "link", h9, "--item", "r2", "--person", boris], ["house", "family", "check", byItem(w, "r2").id, "--yes"], ["house", "family", "find", h9, "--yes"]]) {
      const r = await w.run(args, AGENT);
      assert.equal(r.code, 4, `${args.join(" ")}: ${said(r)}`);
    }
    assert.equal(open(w).get<House>(h9)!.residents.find((x) => x.id === "r2")!.person, undefined);

    // the check: not closed done without a result of each; a second hypothesis of an item refused
    await w.ok(["session", "start", check.id], AGENT);
    const again = await w.run(["house", "family", "add", h9, "--item", "r1", "--to", mlhoslav, "--relation", "sibling", "--text", "sestra", "--json"], AGENT);
    assert.match(said(again), /house\.family\.exists/u);
    const early = await w.run(["session", "close", "--done", "prošlo", "--next", "dál"], AGENT);
    assert.notEqual(early.code, 0);
    assert.match(said(early), /a hypothesis of the house has no result/u);
    const result = (item: string, outcome: string, certainty: string, text: string) => w.ok(["house", "family", "result", byItem(w, item).id, "--outcome", outcome, "--certainty", certainty, "--text", text, "--url", "https://example.org/matrika"], AGENT);
    await result("h2", "up", "high", "zápis o převodu jmenuje syna Ozubce");
    await result("r1", "refuted", "guess", "služka z jiné vsi, rodiče jinde");
    await result("r2", "down", "guess", "v matrice nic");
    await result("r5", "up", "medium", "oddací zápis");
    await w.ok(["session", "close", "--done", "prošlo", "--next", "dál"], AGENT);
    // up: for A, certainty now; refuted: still open, abandoning proposed — the person decides it
    const h2x = byItem(w, "h2");
    assert.deepEqual([h2x.state, h2x.house!.certainty, h2x.house!.check?.outcome], ["open", "high", "up"]);
    assert.ok(h2x.variants[0]!.support.some((s) => /zápis o převodu/u.test(s)));
    const r1x = byItem(w, "r1");
    assert.deepEqual([r1x.state, r1x.proposal?.abandon, r1x.proposal?.variant], ["open", true, "B"]);
    assert.deepEqual(validateRecord(r1x), []);
    // …taken as proposed: none holds (its B only speaks for it, no variant is chosen)
    await w.ok(["hypothesis", "decide", r1x.id, "--proposed"]);
    const r1y = byItem(w, "r1");
    assert.deepEqual([r1y.state, r1y.chosen, r1y.decidedBy, r1y.decision, r1y.proposal], ["abandoned", undefined, "user", "služka z jiné vsi, rodiče jinde", undefined]);
    assert.deepEqual(validateRecord(r1y), []);
    assert.match(execFileSync("git", ["log", "-1", "--format=%B"], { cwd: w.cwd, encoding: "utf8" }), /abandoned as proposed/u);
    // nothing new in the tree
    assert.equal(open(w).list<Person>("person").length, people);

    // the file for other programs: no hypothesis of a house
    await w.ok(["export", "gedcom"]);
    const ged = fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8");
    assert.doesNotMatch(ged, /_STROM_HYPO|Иван|Bodlák/u);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the family of a house found after its research where the agent wrote each one's name with what the record says of them; the agent's preview needs no consent, writes nothing", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h9, ozubec, mlhoslav, zofie } = await researched(w);
    const before = familyOf(w).length;
    // as a research writes them: the name, then the record's note — an occupation, a spouse, a date, a number of a house
    const items = [
      ["--name", "Hostivít Lhoták, nádeník, s manželkou Annou roz. Vrbovou z Lhoty († 28. 6. 1857)", "--role", "lodger", "--since", "1857", "--until", "1857"], // r7
      ["--name", "Bořivoj (Borek) Lhoták st., domkář v čp. 12 (manžel Žofie)", "--role", "tenant", "--since", "1850", "--until", "1858"], // r8
      ["--name", "Barbora, dcera Ozubce Lhotáka, 1897", "--role", "servant", "--since", "1897", "--until", "1897"], // r9: a given name alone
      ["--name", "Kvído Novotný, podruh (Lhoták?), 1866", "--role", "lodger", "--since", "1866", "--until", "1866"], // r10: of another name
      ["--name", "Zbyněk Lhotinka, chalupník (1855)", "--role", "tenant", "--since", "1855", "--until", "1855"], // r11: a form the person makes one family
    ];
    for (const item of items) await w.ok(["house", "add", "resident", h9, ...item]);
    // the agent's preview: nothing written, no consent asked (exit 0, not 4), whom it would propose counted
    const files = open(w).list<Hypothesis>("hypothesis").length;
    const seen = await w.run(["house", "family", "find", h9, "--preview", "--json"], AGENT);
    assert.equal(seen.code, 0, said(seen));
    assert.equal(seen.json.preview, true, seen.out);
    assert.equal(seen.json.hypotheses, 2);
    // the house's check made at the close of its research lives: the hypotheses join it — no new task and no minutes,
    // and the preview says why (1221: "tasks: 0, 0 min" with finds read as nothing to do)
    assert.deepEqual([seen.json.houses, seen.json.alive, seen.json.tasks, seen.json.estimate.minutes], [[], [h9], 0, 0]);
    const text = await w.run(["house", "family", "find", h9, "--preview"], AGENT);
    assert.match(text.out, new RegExp(`a check alive already \\(the hypotheses join it, no new task\\): ${h9}`, "u"));
    // without the check: the house gets its hypotheses alone, a house of its own (not alive)
    const plain = await w.run(["house", "family", "find", h9, "--preview", "--without-check", "--json"], AGENT);
    assert.deepEqual([plain.json.houses, plain.json.alive, plain.json.hypotheses, plain.json.tasks], [[h9], [], 2, 0]);
    assert.equal(open(w).list<Hypothesis>("hypothesis").length, files);
    // the find itself stays the person's
    assert.equal((await w.run(["house", "family", "find", h9, "--yes"], AGENT)).code, 4);
    // a written form the person made one family with the tree's surname counts as it
    await w.ok(["surname", "group", "Lhoták", "Lhotinka"]);
    await w.ok(["house", "family", "find", h9, "--yes"]);
    const found = Object.fromEntries(familyOf(w).slice(before).map((x) => [x.house!.item, x.house!.to]));
    assert.deepEqual(Object.keys(found).sort(), ["r11", "r7", "r8"]);
    for (const to of Object.values(found)) assert.ok([ozubec, mlhoslav, zofie].includes(to), to);
    assert.match(byItem(w, "r7").question.normalize("NFC"), /Hostivít Lhoták, nádeník/u);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the family of a house in the app: POST /houses/resident links and decides as the person's, POST /houses/family checks one or finds in several; codes, features, the device", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h9, mlhoslav, boris, k21 } = await researched(w);
    const marie = (await w.ok(["person", "add", "Marie /Lhotáková/", "--json"])).json.person.id as string;
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      for (const f of ["house.family", "house.familyFind", "house.familyCheck", "house.residentLink"]) {
        assert.ok(status.features.includes(f), f);
        assert.ok((BRIDGE_FEATURES as readonly string[]).includes(f), f);
      }
      assert.deepEqual(status.houses.estimate.perFamilyCheck, { minutes: 15, measured: false });
      const list = (await request(`${url}/houses`)).body;
      assert.equal(list.houses.find((x: any) => x.id === h9).summary.family, 4);

      // the body checked; no such item, another's already, no such person
      for (const body of [{ house: h9, row: "x1", person: marie }, { house: h9, row: "r1", person: "Marie" }, { house: h9, row: "r1", person: marie, relation: "cousin" }, { house: h9, row: "r1", person: marie, more: 1 }]) {
        const r = await request(`${url}/houses/resident`, "POST", body);
        assert.deepEqual([r.status, r.body.code], [400, "house.body"], JSON.stringify(body));
      }
      const noRow = await request(`${url}/houses/resident`, "POST", { house: h9, row: "r99", person: marie });
      assert.deepEqual([noRow.status, noRow.body.code, noRow.body.reasonCode], [400, "house.body", "house.row.unknown"]);
      const linked = await request(`${url}/houses/resident`, "POST", { house: h9, row: "h1", person: marie });
      assert.deepEqual([linked.status, linked.body.reasonCode], [400, "house.row.linked"]);
      const nobody = await request(`${url}/houses/resident`, "POST", { house: h9, row: "r1", person: "P0999" });
      assert.deepEqual([nobody.status, nobody.body.code], [404, "house.person.unknown"]);

      // the person's word: r1 is Marie of the tree, a sister — its hypothesis decided as the person's in the app
      const link = await request(`${url}/houses/resident`, "POST", { house: h9, row: "r1", person: marie, relation: "sibling" });
      assert.equal(link.status, 200, JSON.stringify(link.body));
      assert.ok(link.body.head && link.body.parent);
      const r1 = link.body.house.residents.find((x: any) => x.id === "r1");
      assert.deepEqual([r1.person, r1.family], [marie, undefined]);
      assert.equal(link.body.house.summary.family, 3);
      const decided = byItem(w, "r1");
      assert.deepEqual([decided.state, decided.chosen, decided.decidedBy, decided.decidedIn, decided.house!.relation, decided.house!.to], ["decided", "A", "user", "app", "sibling", mlhoslav]);
      assert.deepEqual(validateRecord(decided), []);
      assert.doesNotMatch(decided.decision ?? "", /(?<![\p{L}\p{M}\p{N}])P\d{3,}/u, decided.decision);
      assert.match((decided.decision ?? "").normalize("NFC"), /Marie/u);

      // one checked: a decided one refused (409), an open one asked — its check alive given back
      const done = await request(`${url}/houses/family`, "POST", { house: h9, hypothesis: decided.id, check: true });
      assert.deepEqual([done.status, done.body.code], [409, "house.family.done"]);
      for (const body of [{ house: h9, hypothesis: byItem(w, "r2").id }, { house: h9, hypothesis: "r2", check: true }, { house: h9, hypothesis: byItem(w, "r2").id, check: true, top: "yes" }]) {
        const r = await request(`${url}/houses/family`, "POST", body);
        assert.deepEqual([r.status, r.body.code], [400, "house.body"], JSON.stringify(body));
      }
      const one = await request(`${url}/houses/family`, "POST", { house: h9, hypothesis: byItem(w, "r2").id, check: true });
      assert.equal(one.status, 200, JSON.stringify(one.body));
      assert.equal(one.body.made, false);
      const r2 = one.body.house.residents.find((x: any) => x.id === "r2");
      assert.deepEqual([r2.family.to, r2.family.check.status, r2.family.check.task], [boris, "queued", one.body.task]);
      const t = open(w).get<Task>(one.body.task)!;
      assert.deepEqual([t.origin, t.queueAt?.do], [familyOrigin(h9), "next"]);
      // the check waiting for the person (a question of the agent's): waiting, not queued
      await w.ok(["session", "start", t.id], AGENT);
      await w.ok(["task", "wait", t.id, "--on", "Která Lhota?"], AGENT);
      await w.ok(["session", "close", "--summary", "čeká na upřesnění", "--next", "upřesnit obec"], AGENT);
      const waiting = (await request(`${url}/houses/${h9}`)).body;
      assert.equal(waiting.residents.find((x: any) => x.id === "r2").family.check.status, "waiting");

      // the find in several: preview writes nothing, a house not researched skipped
      const head = (await request(`${url}/status`)).body.head;
      const preview = await request(`${url}/houses/family`, "POST", { houses: [h9, k21], find: true, preview: true });
      assert.equal(preview.status, 200, JSON.stringify(preview.body));
      // the houses as lists, as the app reads every preview of several houses (houses-ui count = houses + alive): its
      // check alive, so alive — no new task, nothing more to pay
      assert.deepEqual([preview.body.preview, preview.body.houses, preview.body.alive, preview.body.hypotheses, preview.body.tasks], [true, [], [h9], 0, 0]);
      assert.deepEqual(preview.body.skipped, [{ house: k21, reasonCode: "house.family.unresearched" }]);
      assert.equal((await request(`${url}/status`)).body.head, head);
      const find = await request(`${url}/houses/family`, "POST", { house: k21, find: true });
      assert.equal(find.status, 200, JSON.stringify(find.body));
      assert.deepEqual([find.body.hypotheses, find.body.tasks, find.body.skipped], [[], [], [{ house: k21, reasonCode: "house.family.unresearched" }]]);

      // the device: as the history of a house asked for
      const asked = deviceAllows("POST", "houses/request", { house: "A12" });
      assert.deepEqual(deviceAllows("POST", "houses/family", { house: "A12", hypothesis: "H1", check: true }), { ...asked, path: "houses/family" });
      assert.deepEqual(deviceAllows("POST", "houses/resident", { house: "A12", row: "r1", person: "P1" }), { ...asked, path: "houses/resident" });
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});
