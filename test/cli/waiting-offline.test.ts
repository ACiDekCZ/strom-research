// What waits for the person off the lines (spec 050; feature waiting.offLine): in a research of several lines a task
// that waits says where it stands among them in the queue's words — offLine, helps, branch, why —, the same as once it
// is back in the queue; off the lines it comes after the rest of its place, a place with nothing else after the others
// of its section; counted apart (/status waitingCounts, the menu's "+ N off the lines"). One line: nothing of it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";

const skip = !hasGit || process.platform === "win32";
const opts = { skip, timeout: 240_000 };

/**
 * The ancestors of Jan Lhoták (G0001) and — with two lines — of Marie (G0002). Josef's sister Anna (P4), her husband
 * Karel (P6) and their daughter Žofie (P7, written decomposed): the branch B-P0004. Josef's second wife Ludmila (P9): the
 * line's work; her other husband Lhotomír (P10): the branch B-P0010.
 */
async function world(lines = 2): Promise<World> {
  const w = new World();
  await w.ready(`world ${JSON.stringify([lines])}`, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P2
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]); // P3
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F"]); // P4
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]); // P5
    await w.ok(["person", "add", "Karel /Lhotský/", "--sex", "M"]); // P6
    await w.ok(["person", "add", "Žofie /Lhotská/".normalize("NFD"), "--sex", "F"]); // P7
    await w.ok(["person", "add", "Жофия /Лгота/", "--sex", "F"]); // P8, linked to nobody
    await w.ok(["person", "add", "Ludmila /Lhotová/", "--sex", "F"]); // P9
    await w.ok(["person", "add", "Lhotomír /Lhota/", "--sex", "M"]); // P10
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3", "--child", "P1"]);
    await w.ok(["family", "add", "--partner", "P5", "--child", "P2", "--child", "P4"]);
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P6", "--child", "P7"]);
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P9"]);
    await w.ok(["family", "add", "--partner", "P9", "--partner", "P10"]);
    if (lines > 1) await w.ok(["research", "new", "Předci Marie", "--person", "P3"]);
  });
  return w;
}

const add = (w: World, what: string, about: string | undefined, priority = "3", ...more: string[]) =>
  w.ok(["task", "add", what, "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "kniha nalezena", ...(about ? ["--about", about] : []), "--priority", priority, "--anyway", ...more]);
const letter = (w: World, id: string, to: string) => w.ok(["task", "wait", id, "--kind", "letter", "--to", to, "--on", "Odpověď na žádost."]);
const web = (w: World, id: string, host: string) => w.ok(["task", "wait", id, "--kind", "web", "--url", `https://${host}/${id}`, "--on", "Katalog na webu."]);

type Item = { id: string; kind?: string; order?: number; section?: string; group?: { key: string }; phase?: string; research?: string; offLine?: string; helps?: string; branch?: string; why?: unknown };
type Status = { features: string[]; queue: Item[]; waiting: Item[]; waitingCounts?: { todo: number; offLine: number } };
const stands = ({ research, offLine, helps, branch, why }: Item) => ({ research, offLine, helps, branch, why });
const get = async <T>(url: string) => (await (await fetch(url, { headers: { Origin: "https://beta.stromapp.info" } })).json()) as T;
const waits = (w: World, more: object = {}) => waitingFor(Tree.open(w.cwd, w.env), more).map((x) => x.item as unknown as Item);

test("spec 050 K1.1–K1.3: a task that waits stands among the lines as it does in the queue — its line, how it helps, off them and when, its branch, its line paused; a branch never taken stays; nobody: nothing said", opts, async () => {
  const w = await world();
  try {
    await add(w, "Křest Josefa", "P2"); // T1: the line's
    await add(w, "Oddavky Anny", "P4"); // T2: B-P0004
    await add(w, "Původ Lhotomíra", "P10"); // T3: B-P0010
    await add(w, "Původ Ludmily", "P9"); // T4: the partner of the line's person
    await add(w, "Karel jako svědek", "P6", "3", "--helps", "svědek na oddavkách G0002"); // T5: the agent's word
    await add(w, "Soupis knih archivu", undefined); // T6: about nobody
    await w.ok(["offline", "set", "B-P0010", "--mode", "last"]);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const queued = new Map((await get<Status>(`${url}/status`)).queue.map((q) => [q.id, stands(q)]));
    assert.equal(queued.size, 6);
    for (const [i, id] of ["T1", "T2", "T3", "T4", "T5", "T6"].entries()) await web(w, id, `web${i}.example.org`);
    let s = await get<Status>(`${url}/status`);
    assert.ok(s.features.includes("waiting.offLine"));
    const item = (id: string) => s.waiting.find((x) => x.id === id)!;
    for (const [id, was] of queued) assert.deepEqual(stands(item(id)), was, id);
    // …which is:
    assert.deepEqual(item("T0001").why, { kind: "line", research: "G0001" });
    assert.deepEqual(stands(item("T0002")), { research: undefined, offLine: "occasional", helps: undefined, branch: "B-P0004", why: { kind: "off", mode: "occasional", branch: "B-P0004" } });
    assert.equal(item("T0003").offLine, "last");
    assert.deepEqual([item("T0004").helps, item("T0004").offLine], ["partner", undefined]);
    assert.deepEqual([item("T0005").helps, item("T0005").research], ["agent", "G0002"]);
    assert.deepEqual(stands(item("T0006")), stands({ id: "" }));
    assert.deepEqual(s.waitingCounts, { todo: 4, offLine: 2 });
    // the part asked for on its own carries the count too
    const part = await get<Status>(`${url}/status/waiting`);
    assert.deepEqual([part.waiting.length, part.waitingCounts], [6, { todo: 4, offLine: 2 }]);
    // K4.1: a branch not researched: its item stays, says so; the reason names no other mode
    await w.ok(["offline", "set", "B-P0004", "--mode", "never"]);
    s = await get<Status>(`${url}/status`);
    assert.deepEqual(stands(item("T0002")), { research: undefined, offLine: "never", helps: undefined, branch: "B-P0004", why: undefined });
    assert.equal((await w.ok(["task", "show", "T2", "--json"])).json.task.state, "waiting", "nothing written");
    // taken as the lines' work: said, neither counted apart nor moved back
    await w.ok(["offline", "set", "B-P0004", "--mode", "normal"]);
    s = await get<Status>(`${url}/status`);
    assert.deepEqual([item("T0002").offLine, item("T0002").why], [undefined, { kind: "off", mode: "normal", branch: "B-P0004" }]);
    assert.deepEqual(s.waitingCounts, { todo: 5, offLine: 1 });
    // its line paused
    await w.ok(["research", "pause", "G2"]);
    s = await get<Status>(`${url}/status`);
    assert.deepEqual(item("T0005").why, { kind: "paused", research: "G0002" });
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});

test("a branch whose tasks only wait is in /status offLine for an app that leads to it (3.42.0): with no task, no line proposed, the counts as they were; an app before and an unknown one get what they got", opts, async () => {
  type Off = { offLine: { tasks: number; queued: number; branches: { id: string; tasks: number; persons: number; samples: unknown[]; mode: string; own: boolean; grows?: true }[] } };
  const w = await world();
  try {
    await add(w, "Původ Lhotomíra", "P10"); // T1: B-P0010, open
    await add(w, "Oddavky Anny", "P4"); // T2: B-P0004, waits
    await letter(w, "T2", "Úřad Lhota");
    // three people are enough for a line proposed: not of a branch with nothing open
    await w.ok(["config", "set", "queue.suggestPersons", "3", "--for-tree"]);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const status = (app: string) => get<Status & Off>(`${url}/status${app && `?app=${app}`}`);
    const old = await status("3.41.0");
    assert.equal(old.waiting.find((x) => x.id === "T0002")!.branch, "B-P0004");
    assert.deepEqual(old.offLine.branches.map((b) => b.id), ["B-P0010"]);
    assert.deepEqual((await status("")).offLine, old.offLine, "an unknown version");
    const s = await status("3.42.0");
    const { branches, ...counts } = s.offLine;
    const { branches: before, ...countsBefore } = old.offLine;
    assert.deepEqual(counts, countsBefore);
    assert.deepEqual([s.waitingCounts, s.queue.map((q) => q.id), s.waiting], [old.waitingCounts, old.queue.map((q) => q.id), old.waiting]);
    assert.deepEqual(branches.filter((b) => b.id !== "B-P0004"), before);
    const anna = branches.find((b) => b.id === "B-P0004")!;
    assert.deepEqual([anna.tasks, anna.persons, anna.samples, anna.mode, anna.own, anna.grows], [0, 3, [], "occasional", false, undefined]);
    // the last open task of all waits too: the branches are there still
    await letter(w, "T1", "Úřad Lhota");
    const none = await status("3.42.0");
    assert.deepEqual([none.offLine.tasks, none.offLine.branches.map((b) => b.id).sort()], [0, ["B-P0004", "B-P0010"]]);
    assert.deepEqual((await status("3.41.0")).offLine.branches, []);
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});

test("spec 050 K2.1, K2.2: off the lines after the rest of its place, a place with nothing else after the others of its section, the sections as they were; sent the same", opts, async () => {
  const w = await world();
  await add(w, "Dopis pro Annu", "P4", "5"); // T1 off, office A
  await add(w, "Dopis pro Josefa", "P2", "2"); // T2 line, office A
  await add(w, "Dopis pro Žofii", "P7", "5"); // T3 off, office B alone
  await add(w, "Dopis pro Marii", "P3", "1"); // T4 line, office C
  await add(w, "Web pro Annu", "P4", "5"); // T5 off, a site alone
  await add(w, "Web pro Josefa", "P2", "1"); // T6 line, a site
  await add(w, "Odeslaný pro Annu", "P4"); // T7 off, sent first
  await add(w, "Odeslaný pro Josefa", "P2"); // T8 line, sent after it
  for (const [id, to] of [["T1", "Úřad Lhota"], ["T2", "Úřad Lhota"], ["T3", "Úřad Žďár"], ["T4", "Úřad Brod"], ["T7", "Archiv Lhota"], ["T8", "Archiv Brod"]] as const) await letter(w, id, to);
  await web(w, "T5", "anna.example.org");
  await web(w, "T6", "josef.example.org");
  await w.ok(["task", "sent", "T7"]);
  await w.ok(["task", "sent", "T8"]);
  const ids = waits(w).map((x) => x.id);
  assert.deepEqual(ids, ["T0006", "T0005", "T0002", "T0001", "T0004", "T0003", "T0008", "T0007"]);
  assert.deepEqual(waits(w).map((x) => x.order), [0, 1, 2, 3, 4, 5, 6, 7]);
  // the tree taking what is off the lines as the lines' work: the order by the priority alone, as before
  await w.ok(["config", "set", "queue.offLine", "normal", "--for-tree"]);
  assert.deepEqual(waits(w).map((x) => x.id), ["T0005", "T0006", "T0001", "T0002", "T0003", "T0004", "T0007", "T0008"]);
  w.cleanup();
});

test("a place whose work off the lines is alone in its section is not drawn forward by its work of the lines in another", opts, async () => {
  const w = await world();
  await w.ok(["repo", "add", "Archiv Lhota", "--url", "https://archiv.example.org/"]);
  await add(w, "Rejstřík pro Josefa", "P2"); // T1 line, the archive's site
  await add(w, "Dopis archivu pro Annu", "P4", "5"); // T2 off, a letter to the same archive
  await add(w, "Dopis pro Marii", "P3", "1"); // T3 line, an office
  await web(w, "T1", "archiv.example.org");
  await letter(w, "T2", "Archiv Lhota");
  await letter(w, "T3", "Úřad Brod");
  const items = waits(w);
  assert.equal(items.find((x) => x.id === "T0001")!.group!.key, items.find((x) => x.id === "T0002")!.group!.key, "one place");
  assert.deepEqual(items.map((x) => x.id), ["T0001", "T0003", "T0002"]);
  w.cleanup();
});

test("one line, or none: nothing said, nothing counted apart, the order as before; an older app reads the same fields", opts, async () => {
  const w = await world(1);
  try {
    await add(w, "Dopis pro Annu", "P4", "5");
    await add(w, "Dopis pro Josefa", "P2", "2");
    await letter(w, "T1", "Úřad Lhota");
    await letter(w, "T2", "Úřad Lhota");
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const s = await get<Status>(`${url}/status`);
    assert.deepEqual(s.waiting.map((x) => [x.id, x.research]), [["T0001", "G0001"], ["T0002", "G0001"]]);
    for (const x of s.waiting) for (const k of ["offLine", "helps", "branch", "why"]) assert.ok(!(k in x), `${x.id} ${k}`);
    assert.ok(!("waitingCounts" in s));
    assert.match((await w.ok(["plan"])).out, /^Čeká: 2 · v menu: Co čeká$/mu);
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});

test("the terminal: the menu and the plan say what is off the lines after the count, What waits marks it in the queue's words", opts, async () => {
  const w = await world();
  await add(w, "Oddavky Anny", "P4"); // T1
  await add(w, "Křest Josefa", "P2"); // T2
  await add(w, "Původ Lhotomíra", "P10"); // T3
  await letter(w, "T1", "Úřad Lhota");
  await letter(w, "T2", "Úřad Lhota");
  await letter(w, "T3", "Úřad Žďár");
  await w.ok(["offline", "set", "B-P0010", "--mode", "never"]);
  assert.match((await w.ok(["plan"])).out, /^Čeká: 1 \+ 2 mimo linie · v menu: Co čeká$/mu);
  const r = await w.ok([], { tty: true, answers: ["3", "1", "0", "0", "0"] });
  assert.match(r.out, /^Čeká: 1 \+ 2 mimo linie$/mu);
  assert.match(r.out, /^ {2}\[3\] {2}Co čeká +1 \+ 2$/mu);
  assert.match(r.out, /^ {2}k vyřízení 1 \+ 2 mimo linie$/mu);
  assert.match(r.out, /\[2\] {2}Úřad Žďár +1 {2}Původ Lhotomíra \(mimo linie: nezkoumá se\)$/mu);
  assert.match(r.out, /\[1\] {2}Křest Josefa · dopis · [^\n]+\n +\[2\] {2}Oddavky Anny \(mimo linie: až po práci na liniích\) · dopis/u);
  // kept beside the research with its count, said the same the next time
  assert.equal(JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "cache", "waiting.json"), "utf8")).count.off, 2);
  assert.match((await w.ok([], { tty: true, answers: ["0"] })).out, /^Čeká: 1 \+ 2 mimo linie$/mu);
  w.cleanup();
});
