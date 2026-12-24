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
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota 3, N 1784–1820", "--access", "online-free", "--url", "https://archiv-lhota.example/kniha/3", "--images", "20"]); // B0001
  await w.ok(["recordset", "add", "Матрика Lhotíčky O 1800–1850".normalize("NFD"), "--access", "online-login", "--url", "https://archiv-lhota.example/kniha/4"]); // B0002
  const add = async (what: string, ...where: string[]) => {
    await w.ok(["task", "add", what, "--level", "link", ...where.flatMap((b) => ["--where", b]), "--why", "rodiče Vojtěcha", "--done-when", "nalezeno", "--about", "P1", "--anyway"]);
  };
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
