// strom task manual (balíček 1224): the waiting tasks whose result a person saves into a folder of the shared inbox —
// from what strom knows already (core/inboxwait.ts), read only. Made-up data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { Settings } from "../../src/core/config.ts";
import { inboxFolderFor } from "../../src/core/media.ts";
import { update } from "../../src/core/records.ts";
import type { RecordSet, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 120_000 };

interface Row { id: string; what: string; todo: string; url?: string; book: { id: string }; images?: string; missing?: string; registered?: string; dir: string; exists: boolean; file?: string; lying: string[]; other?: string[]; state?: string; result?: string; why?: string; notes?: string[]; where?: string[] }
interface Listed { total: number; noFolder: number; tasks: Row[] }

async function world(): Promise<{ w: World; list: (...a: string[]) => Promise<Listed>; dir: (b: string) => string }> {
  const w = new World();
  const add = async (what: string, ...where: string[]) => {
    await w.ok(["task", "add", what, "--level", "link", ...where.flatMap((b) => ["--where", b]), "--why", "rodiče Vojtěcha", "--done-when", "nalezeno", "--about", "P1", "--anyway"]);
  };
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]);
    await w.ok(["recordset", "add", "Lhota 3, N 1784–1820", "--access", "online-free", "--url", "https://archiv-lhota.example/kniha/3", "--images", "20"]); // B0001
    await w.ok(["recordset", "add", "Матрика Lhotíčky O 1800–1850".normalize("NFD"), "--access", "online-login", "--url", "https://archiv-lhota.example/kniha/4"]); // B0002
    await add("Křest Vojtěcha", "B1"); // T1: images by their numbers
    await add("Svatba ve Lhotíčce", "B2"); // T2: a site with its book
    await add("Dům na mapě", "mapa Lhoty"); // T3: a site with no book
    await add("Dopis na úřad", "B1"); // T4: a letter
    await add("Křest sestry", "B1"); // T5: not waiting
    await add("Snímek panoramatu", "B1"); // T6: only a person does it
    await w.ok(["task", "wait", "T1", "--images", "B0001:4-6,9", "--on", "Snímky 4–6 a 9 k uložení ručně."]);
    await w.ok(["task", "wait", "T2", "--kind", "web", "--url", "https://jinde-lhota.example/hledani", "--on", "Najít svatbu v knize."]);
    await w.ok(["task", "wait", "T3", "--kind", "web", "--url", "https://mapa-lhota.example/", "--on", "Podívat se na mapu."]);
    await w.ok(["task", "wait", "T4", "--kind", "letter", "--to", "úřad ve Lhotě", "--on", "Dopis na úřad."]);
    await w.ok(["task", "wait", "T6", "--kind", "web", "--url", "https://mapa-lhota.example/", "--on", "Snímek ulice."]);
  });
  const tree = Tree.open(w.cwd, w.env);
  update<Task>(tree, "T0006", "task", (t) => ({ ...t, wait: { ...t.wait, human: true as const } }), { op: "task.edit", summary: "test" });
  const shared = new Settings(w.env, {}).shared()!.value;
  return {
    w,
    list: async (...a) => JSON.parse((await w.ok(["task", "manual", ...a, "--json"])).out) as Listed,
    dir: (b) => path.join(shared, "inbox", inboxFolderFor(tree.get<RecordSet>(b)!)),
  };
}

/** Every file of the research and of the shared folder, with its content's size and time: what a reading command leaves. */
const files = (root: string) =>
  (fs.readdirSync(root, { recursive: true }) as string[]).filter((f) => !/(^|[\\/])\.(git|strom)([\\/]|$)/u.test(f)).sort().map((f) => ((s) => `${f} ${s.isDirectory() ? "dir" : `${s.size} ${s.mtimeMs}`}`)(fs.statSync(path.join(root, f))));

test("strom task manual: what waits for a file of the inbox, each with its book, images and folder; a site with no folder counted; nothing written", opts, async () => {
  const { w, list, dir } = await world();
  try {
    fs.rmSync(dir("B0001"), { recursive: true, force: true }); // (strom task wait makes it: a folder gone is not made again)
    const before = files(w.dir);
    const l = await list();
    assert.deepEqual(l.tasks.map((t) => t.id), ["T0001", "T0002"]);
    assert.deepEqual([l.total, l.noFolder], [2, 1]); // T3; the letter, the open one and a person's own are none of them
    const [a, b] = l.tasks;
    assert.deepEqual([a!.images, a!.missing, a!.registered, a!.file, a!.url, a!.exists, a!.dir], ["4-6,9", "4-6,9", "", "4.jpg", "https://archiv-lhota.example/kniha/3", false, dir("B0001")]);
    assert.equal(a!.todo, "Snímky 4–6 a 9 k uložení ručně.");
    assert.deepEqual([b!.book.id, b!.images, b!.file, b!.url, b!.dir], ["B0002", undefined, undefined, "https://jinde-lhota.example/hledani", dir("B0002")]);
    const text = (await w.ok(["task", "manual"])).out;
    for (const s of ["T0001  Křest Vojtěcha", "4–6, 9", "4.jpg", "zatím není", "chybí", "2 ruční úkoly", "Vynecháno: 1 úkol"]) assert.ok(text.includes(s), `${s}\n${text}`);
    const short = (await w.ok(["task", "manual", "--short"])).out.split("\n");
    assert.match(short[0]!, /^T0001 +archiv-lhota\.example +4–6, 9 +Křest Vojtěcha$/u);
    assert.match(short[1]!, /^T0002 +jinde-lhota\.example +– +Svatba ve Lhotíčce$/u);
    assert.deepEqual(files(w.dir), before);
    assert.equal(fs.existsSync(dir("B0001")), false);
  } finally {
    w.cleanup();
  }
});

test("strom task manual: what lies in the folder, what is missing, what the research has; a file that is no image said", opts, async () => {
  const { w, list, dir } = await world();
  try {
    fs.mkdirSync(dir("B0001"), { recursive: true });
    for (const f of ["4.jpg", "snímek 5.png", "poznámka.txt", "9.jpg.crdownload"]) fs.writeFileSync(path.join(dir("B0001"), f), "x");
    fs.mkdirSync(dir("B0002"), { recursive: true });
    fs.writeFileSync(path.join(dir("B0002"), "17.jpg"), "x");
    const [a, b] = (await list()).tasks;
    assert.deepEqual([a!.missing, a!.file, a!.exists, a!.lying, a!.other], ["6,9", "6.jpg", true, ["4.jpg", "snímek 5.png"], ["poznámka.txt"]]);
    assert.deepEqual([b!.lying, b!.other], [["17.jpg"], undefined]);
    // an image registered in the research already is not missing; one waited for as a better copy is
    const tree = Tree.open(w.cwd, w.env);
    tree.put({ id: "M0001", type: "media", recordset: "B0001", image: 9, sha: "ab".repeat(32), mime: "image/jpeg", size: 1, file: "x.jpg", notes: [], created: "2026-12-24T10:00:00.000Z", updated: "2026-12-24T10:00:00.000Z" } as never, { op: "media.add", targets: ["M0001"], summary: "test" });
    const [c] = (await list()).tasks;
    assert.deepEqual([c!.registered, c!.missing], ["9", "6"]);
    update<Task>(tree, "T0001", "task", (t) => ({ ...t, awaits: { ...t.awaits!, again: "9" } }), { op: "task.edit", summary: "test" });
    const [d] = (await list()).tasks;
    assert.deepEqual([d!.registered, d!.missing], ["", "6,9"]);
  } finally {
    w.cleanup();
  }
});

test("strom task manual T…: also why, where, the goal and the notes; a task back in the queue or done: its state and result", opts, async () => {
  const { w, list } = await world();
  try {
    await w.ok(["task", "edit", "T1", "--note", "V rejstříku strana 12."]);
    await w.ok(["task", "done", "T5", "--result", "Křest nalezen na snímku 7."]);
    const one = (await w.ok(["task", "manual", "T1"])).out;
    for (const s of ["rodiče Vojtěcha", "B0001 Lhota 3, N 1784–1820", "nalezeno", "V rejstříku strana 12.", "4–6, 9"]) assert.ok(one.includes(s), `${s}\n${one}`);
    const done = (await w.ok(["task", "manual", "t5"])).out;
    assert.ok(/hotovo/u.test(done) && done.includes("Křest nalezen na snímku 7."), done);
    const l = await list("T1", "T4", "T5");
    assert.deepEqual(l.tasks.map((t) => [t.id, t.state, !!t.dir, t.result]), [["T0001", "waiting", true, undefined], ["T0004", "waiting", false, undefined], ["T0005", "done", false, "Křest nalezen na snímku 7."]]);
    assert.ok((await w.ok(["task", "manual", "T4"])).out.includes("čeká na něco jiného"));
    assert.notEqual((await w.run(["task", "manual", "T99"])).code, 0);
  } finally {
    w.cleanup();
  }
});

interface Other { section?: string; id: string; kind: string; what: string; todo: string; url?: string; to?: string; about?: { id: string; name: string }[]; books?: { id: string }[]; known?: string[]; human?: true; humanBy?: string; send?: string; write?: string; state?: string }
interface All { total: number; sections: Record<string, number>; counted: Record<string, number>; tasks: Other[] }

/** The world with one more of each kind: the family, other, a request sent, a site to check, one whose site's terms keep tools off. */
async function wide(): Promise<Awaited<ReturnType<typeof world>> & { all: (...a: string[]) => Promise<All> }> {
  const x = await world();
  const { w } = x;
  const list = path.join(w.dir, "archives-test.json");
  fs.writeFileSync(list, JSON.stringify({ archives: [{ host: "rucne-lhota.example", level: "manual", name: "Archiv ručně" }] }));
  w.env.STROM_ARCHIVES_FILE = list;
  const add = (what: string) => w.ok(["task", "add", what, "--level", "link", "--where", "vzpomínky a fotky", "--why", "rodiče Vojtěcha", "--done-when", "nalezeno", "--about", "P1", "--anyway"]);
  for (const what of ["Vzpomínka na mlýn", "Rozhodnout o jménu", "Žádost odeslaná", "Kontrola webu", "Web jen ručně"]) await add(what); // T7–T11
  await w.ok(["task", "wait", "T7", "--kind", "family", "--on", "Co ví rodina o mlýně?"]);
  await w.ok(["task", "wait", "T8", "--kind", "other", "--on", "Které jméno psát?"]);
  await w.ok(["task", "wait", "T9", "--kind", "letter", "--to", "úřad ve Lhotě", "--on", "Odpověď úřadu."]);
  await w.ok(["task", "sent", "T9"]);
  await w.ok(["task", "wait", "T10", "--kind", "web", "--on", "Je tam kniha?"]);
  update<Task>(Tree.open(w.cwd, w.env), "T0010", "task", (t) => ({ ...t, wait: undefined, awaitsCheck: { url: "https://kontrola-lhota.example/", ask: "Je tam kniha?" } }) as never, { op: "task.edit", summary: "test" });
  await w.ok(["task", "wait", "T11", "--kind", "web", "--url", "https://rucne-lhota.example/hledani", "--on", "Najít v rejstříku."]);
  return { ...x, all: async (...a) => JSON.parse((await w.ok(["task", "manual", "--all", ...a, "--json"])).out) as All };
}

test("strom task manual --all: every waiting task listed in its section or counted by why; one only a person does marked; nothing written; without it as before", opts, async () => {
  const { w, list, all } = await wide();
  try {
    for (const text of ["První poznámka", "Druhá poznámka", "Třetí poznámka", "Mlýn stál u řeky"]) await w.ok(["task", "edit", "T7", "--note", text]);
    const before = files(w.dir);
    const a = await all();
    assert.deepEqual(a.tasks.map((t) => [t.id, t.section, t.kind]), [
      ["T0001", "folder", "images"], ["T0002", "folder", "web"],
      ["T0003", "web", "web"], ["T0006", "web", "web"], ["T0011", "web", "web"],
      ["T0004", "letter", "letter"], ["T0007", "family", "family"], ["T0008", "other", "other"],
    ]);
    assert.deepEqual([a.total, a.sections, a.counted], [8, { folder: 2, web: 3, letter: 1, family: 1, other: 1 }, { sent: 1, check: 1 }]);
    const waiting = Tree.open(w.cwd, w.env).list<Task>("task").filter((t) => t.state === "waiting").length;
    assert.equal(a.total + Object.values(a.counted).reduce((x, y) => x + y, 0), waiting, "none left out");
    assert.deepEqual(a.tasks.filter((t) => t.human).map((t) => [t.id, t.humanBy]), [["T0006", "task"], ["T0011", "terms"]]);
    const by = (id: string) => a.tasks.find((t) => t.id === id)!;
    assert.deepEqual([by("T0003").url, by("T0003").todo, by("T0003").write, by("T0003").send], ["https://mapa-lhota.example/", "Podívat se na mapu.", 'strom task wake T0003 --answer "…"', undefined]);
    assert.deepEqual([by("T0004").to, by("T0004").books!.map((b) => b.id), by("T0004").about, by("T0004").send], ["úřad ve Lhotě", ["B0001"], [{ id: "P0001", name: "Vojtěch Lhoták" }], "strom task sent T0004"]);
    assert.equal(by("T0007").known!.length, 4);
    const text = (await w.ok(["task", "manual", "--all"])).out;
    for (const s of [
      "Soubory k uložení do složky (2)", "Web bez složky (3)", "Dopis nebo e-mail (1)", "Rodina (1)", "Ostatní (1)",
      "T0006  Snímek panoramatu  [jen člověk]", "T0011  Web jen ručně  [jen člověk]", "T0003  Dům na mapě\n", "P0001 Vojtěch Lhoták", "B0001 Lhota 3, N 1784–1820",
      "Mlýn stál u řeky", "… (4): strom task manual T0007", 'strom task wake T0008 --answer "…" (odpověď dává člověk)', "8 čekajících úkolů", "Jen počtem: odeslané žádosti 1, kontroly webů 1",
    ]) assert.ok(text.includes(s), `${s}\n${text}`);
    assert.ok(!text.includes("První poznámka") && !text.includes("Vynecháno"), text);
    const short = (await w.ok(["task", "manual", "--all", "--short"])).out.split("\n");
    assert.match(short[0]!, /^T0001 +snímky +archiv-lhota\.example +4–6, 9 +Křest Vojtěcha$/u);
    assert.match(short[3]!, /^T0006 +web +mapa-lhota\.example +– +Snímek panoramatu {2}\[jen člověk\]$/u);
    assert.match(short[5]!, /^T0004 +dopis +úřad ve Lhotě +– +Dopis na úřad$/u);
    // a page of it: the sections it reaches, with their whole counts; the next said with the same switch
    const page = (await w.ok(["task", "manual", "--all", "--limit", "3", "--page", "2"])).out;
    assert.ok(page.includes("Web bez složky (3)") && page.includes("Dopis nebo e-mail (1)") && !page.includes("Soubory k uložení"), page);
    assert.match(page, /strom task manual --all --limit 3 --page 3/u);
    // without the switch: the same tasks as ever, no more fields
    const l = await list();
    assert.deepEqual([l.total, l.noFolder, l.tasks.map((t) => t.id)], [2, 2, ["T0001", "T0002"]]);
    assert.ok(!("kind" in l.tasks[0]!) && !("counted" in l));
    assert.match((await w.ok(["task", "manual"])).out, /Vynecháno: 2 úkoly s webem bez složky \(potřeba je odpověď, ne soubor\); ukáže je strom task manual --all$/mu);
    assert.deepEqual(files(w.dir), before);
  } finally {
    w.cleanup();
  }
});

test("strom task manual --all: census tasks held by the setting and a transcript to decide counted, a merged person said as the one they are now, a couple by both", opts, async () => {
  const { w, all } = await wide();
  try {
    await w.ok(["person", "add", "Žofie /Lhotská/".normalize("NFD"), "--sex", "F"]); // P2
    await w.ok(["person", "add", "Žofie /Lhotská/", "--sex", "F"]); // P3
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]);
    await w.ok(["person", "merge", "P2", "P3", "--reason", "táž osoba"]);
    const tree = Tree.open(w.cwd, w.env);
    update<Task>(tree, "T0008", "task", (t) => ({ ...t, subject: ["F0001", "P0003"] }), { op: "task.edit", summary: "test" });
    update<Task>(tree, "T0007", "task", (t) => ({ ...t, origin: "census:P0001:1910" }), { op: "task.edit", summary: "test" });
    update<Task>(tree, "T0003", "task", (t) => ({ ...t, proposal: { source: "S0001", text: "x", by: "test", at: "2026-12-24T10:00:00.000Z" } }) as never, { op: "task.edit", summary: "test" });
    const a = await all();
    assert.deepEqual(a.tasks.find((t) => t.id === "T0008")!.about, [{ id: "F0001", name: "Vojtěch Lhoták & Žofie Lhotská" }, { id: "P0002", name: "Žofie Lhotská" }]);
    assert.deepEqual([a.total, a.counted], [6, { sent: 1, check: 1, transcript: 1, held: 1 }]);
  } finally {
    w.cleanup();
  }
});

test("strom task manual T… of a task that waits for an answer: its kind, the link, whom it is about, how the answer is written; one only a person does marked", opts, async () => {
  const { w } = await wide();
  try {
    const r = JSON.parse((await w.ok(["task", "manual", "T3", "T4", "T6", "T10", "--json"])).out) as { tasks: Other[] };
    assert.deepEqual(r.tasks.map((t) => [t.id, t.kind, t.human, t.state, !!t.write]), [["T0003", "web", undefined, "waiting", true], ["T0004", "letter", undefined, "waiting", true], ["T0006", "web", true, "waiting", true], ["T0010", undefined, undefined, "waiting", false]]);
    const text = (await w.ok(["task", "manual", "T4", "T6"])).out;
    for (const s of ["T0006  Snímek panoramatu  [jen člověk]", "úřad ve Lhotě", "P0001 Vojtěch Lhoták", "strom task sent T0004", "rodiče Vojtěcha", "nalezeno"]) assert.ok(text.includes(s), `${s}\n${text}`);
  } finally {
    w.cleanup();
  }
});
