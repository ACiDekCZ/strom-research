// The person's own instruction as a task (spec 173): their words and the files of the material it is about, first in the
// queue right after the task at work (a later one after an earlier one); the agent reads it as data and only adds (the
// research's records keep what they had); what its sessions changed is listed per task, and undone as a whole by the
// person alone — refused whole when anything built on it since, said what and by whom. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { rankedQueue } from "../../src/commands/tasks.ts";
import { changeLines } from "../../src/core/changelog.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import type { Family, Person, Task } from "../../src/core/model.ts";
import { MAX_IN_TREE } from "../../src/core/media.ts";
import { agentsMd, claudeSettings, grokConfig, opencodeConfig } from "../../src/agents/files.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const bridgeOpts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-pokyn" };

/** Václav Lhoták (P1, born 1890 in Lhota), a task of the research's own (T1), two files of the material (I1, I2). */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]);
    await w.ok(["task", "add", "Křest Václava Lhotáka", "--level", "locate", "--where", "matriky Lhoty", "--why", "otec", "--done-when", "zápis nalezen", "--about", "P1"]);
    const box = path.join(w.dir, "kresba z Лготы");
    fs.mkdirSync(box);
    for (const n of ["rodokmen.txt", "dopis.txt"]) fs.writeFileSync(path.join(box, n), `Kresba rodokmenu z Lhoty: ${n}\n`);
    await w.ok(["intake", path.join(box, "rodokmen.txt"), path.join(box, "dopis.txt")]);
  });
  return w;
}

const queue = (w: World) => rankedQueue(Tree.open(w.cwd, w.env)).map((r) => r.task.id);
const task = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Task>(id)!;
const person = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Person>(id)!;

test("an instruction: refused without words, over its length, with a file not of the material, with the fields of a research task; first in the queue, a later one after an earlier one", opts, async () => {
  const w = await setUp();
  try {
    assert.notEqual((await w.run(["task", "add", "   ", "--instruction"])).code, 0, "no words");
    const long = await w.run(["task", "add", "ž".repeat(2001), "--instruction", "--json"]);
    assert.notEqual(long.code, 0);
    assert.match(long.out + long.err, /2000/u);
    const bad = await w.run(["task", "add", "Zpracovat", "--material", "I0001", "--material", "I0099", "--material", "P1", "--json"]);
    assert.notEqual(bad.code, 0);
    assert.match(bad.out + bad.err, /I0099, P1/u, "every file that is none named");
    assert.match((await w.run(["task", "add", "Zpracovat", "--instruction", "--level", "link"])).err, /--level/u);

    // decomposed input stored whole (NFC); the first line is the task's what
    const words = "Zpracovat kresbu rodokmenu z Lhoty,\ndoplnit osoby do stromu.".normalize("NFD");
    const a = (await w.ok(["task", "add", words, "--material", "I0001", "--json"])).json;
    const ta = a.task as Task;
    assert.equal(ta.instruction!.text, words.normalize("NFC"));
    assert.equal(ta.what, "Zpracovat kresbu rodokmenu z Lhoty,");
    assert.deepEqual(ta.instruction!.materials, ["I0001"]);
    assert.equal(ta.instruction!.from, "cli");
    assert.equal(ta.level, "intake");
    assert.equal(a.pos, 1, "first in the queue");
    const b = (await w.ok(["task", "add", "Projít dopis z Лготы", "--instruction", "--material", "I0002", "--json"])).json.task as Task;
    const c = (await w.ok(["task", "add", "Přepsat poznámky k Lhotákům", "--instruction", "--json"])).json.task as Task;
    assert.equal(c.level, "locate", "no file: what to find");
    const q = queue(w);
    assert.deepEqual(q.slice(0, 3), [ta.id, b.id, c.id], "the instructions first, in the order given");
    assert.ok(q.indexOf("T0001") > 2, "the research's own task after them");

    // the task at work stays first: an instruction comes right after it
    await w.ok(["session", "start", "T0001"], { env: AGENT });
    assert.deepEqual(queue(w).slice(0, 2), ["T0001", ta.id]);
    // inside an agent's session the instruction is not the agent's to give
    const inside = await w.run(["task", "add", "Další pokyn", "--instruction", "--json"], { env: AGENT });
    assert.notEqual(inside.code, 0);
    assert.match(inside.out + inside.err, /the person's own/u);
    await w.ok(["session", "close", "--done", "hotovo", "--next", "nic"], { env: AGENT });
  } finally {
    w.cleanup();
  }
});

test("an instruction worked: the brief says it as data, the agent only adds, the overview lists what it changed, the person undoes it whole (twice: no), an agent never", opts, async () => {
  const w = await setUp();
  try {
    const t = (await w.ok(["task", "add", "Zpracovat kresbu rodokmenu, doplnit osoby do stromu", "--material", "I0001", "--json"])).json.task as Task;
    const born = person(w, "P0001").events.find((e) => e.kind === "BIRT")!;
    const brief = (await w.ok(["session", "start", t.id], { env: AGENT })).out;
    assert.match(brief, /## The person's instruction/u);
    assert.match(brief, /> Zpracovat kresbu rodokmenu, doplnit osoby do stromu/u);
    assert.match(brief, /I0001/u);

    // only adds: a fact of the research's person not changed, a name not taken off — refused, nothing written
    const edit = await w.run(["event", "edit", born.id, "--date", "1891", "--reason", "kresba", "--json"], { env: AGENT });
    assert.notEqual(edit.code, 0);
    assert.match(edit.out + edit.err, /only adds/u);
    assert.match(edit.out + edit.err, /which the research had before it, is not changed/u, "nobody wrote it since: of before");
    assert.equal(person(w, "P0001").events.find((e) => e.id === born.id)!.date, "1890");
    // what it adds: a name of the research's person, a new person (its own to change)
    await w.ok(["name", "add", "P0001", "Wenzel /Lhottak/"], { env: AGENT });
    const anna = (await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--born", "1918", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["person", "edit", anna, "--sex", "U", "--reason", "kresba pohlaví neukazuje"], { env: AGENT });
    await w.ok(["session", "close", "--done", "Kresba zpracována: přidána jedna osoba a jedno jméno Lhotáka", "--next", "nic"], { env: AGENT });

    const show = (await w.ok(["task", "show", t.id, "--json"])).json;
    const groups = show.changes.groups;
    assert.deepEqual(groups.persons.map((p: { id: string; added: boolean }) => [p.id, p.added]).sort(), [[anna, true], ["P0001", false]].sort());
    assert.equal(show.changes.summary, "Kresba zpracována: přidána jedna osoba a jedno jméno Lhotáka");
    assert.ok(show.changes.commits.length >= 1);
    assert.match((await w.ok(["task", "show", t.id])).out, /strom task undo/u);

    // an agent never undoes it
    assert.notEqual((await w.run(["task", "undo", t.id, "--yes"], { env: AGENT })).code, 0);
    // the preview writes nothing
    const p = (await w.ok(["task", "undo", t.id, "--json"])).json.preview;
    assert.equal(p.can, true);
    // the name of the research's person back, the file of the material as before it was worked, the person it added out
    assert.deepEqual(p.records.map((r: { id: string; how: string }) => `${r.id} ${r.how}`).sort(), ["I0001 back", `${anna} out`, "P0001 back"].sort());
    assert.deepEqual(p.counts, { back: 2, out: 1, tasks: 0 });
    assert.equal(person(w, "P0001").names.length, 2, "nothing written by a preview");

    const done = (await w.ok(["task", "undo", t.id, "--yes", "--json"])).json;
    assert.deepEqual(done.undone, { back: 2, out: 1, tasks: 0 });
    assert.match(done.backup.head, /^[0-9a-f]{40}$/u);
    assert.equal(person(w, "P0001").names.length, 1, "the name of the drawing gone back");
    assert.ok(person(w, anna).retracted, "the person it added retracted, not deleted");
    assert.equal(task(w, t.id).undone!.out, 1);
    const twice = await w.run(["task", "undo", t.id, "--yes", "--json"]);
    assert.notEqual(twice.code, 0);
    assert.match(twice.out + twice.err, /undone already/u);
    // the diary says it in the research's language
    const tree = Tree.open(w.cwd, w.env);
    const said = changeLines(tree, tree.readOps().filter((o) => o.op === "task.undo"), "", "cs").map((l) => l.text);
    assert.equal(said.length, 1);
    assert.match(said[0]!, /^Změny úkolu vráceny: /u);
  } finally {
    w.cleanup();
  }
});

test("an undo refused whole when the person built on the instruction's work since: said what, by whom; nothing undone", opts, async () => {
  const w = await setUp();
  try {
    const t = (await w.ok(["task", "add", "Doplnit osoby z kresby", "--material", "I0001", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    const anna = (await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["session", "close", "--done", "Anna přidána", "--next", "nic"], { env: AGENT });
    // the person adds a fact to her, and a family naming her
    await w.ok(["event", "add", anna, "BIRT", "--date", "1918", "--place", "Lhota"]);
    await w.ok(["family", "add", "--partner", "P1", "--child", anna]);
    const p = (await w.ok(["task", "undo", t.id, "--json"])).json.preview;
    assert.equal(p.can, false);
    assert.equal(p.reasonCode, "task.undo.blocked");
    const ids = p.blocked.map((b: { id: string }) => b.id);
    assert.ok(ids.includes(anna), JSON.stringify(p.blocked));
    assert.ok(ids.some((id: string) => /^F\d+$/u.test(id)), "the family naming her");
    assert.ok(p.blocked.every((b: { by: { user?: boolean } }) => b.by.user));
    const yes = await w.run(["task", "undo", t.id, "--yes", "--json"]);
    assert.notEqual(yes.code, 0);
    assert.match(yes.out + yes.err, /built on/u);
    assert.ok(!person(w, anna).retracted, "nothing undone");
    assert.equal(task(w, t.id).undone, undefined);
    // a task of the research is no instruction: nothing undone as a whole
    assert.notEqual((await w.run(["task", "undo", "T0001"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("only adds, the family and a merge (1206 findings 1, 2): a child's relation of before not changed, to one parent neither; an old person merged into a new one refused with the way the other way round", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M", "--born", "1915"]);
    const fam = (await w.ok(["family", "add", "--partner", "P0001", "--partner", "P0002", "--child", "P0003", "--json"])).json.family.id as string;
    const t = (await w.ok(["task", "add", "Zpracovat kresbu rodokmenu", "--material", "I0001", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    for (const args of [
      ["family", "edit", fam, "--child", "P0003", "--relation", "adopted", "--reason", "kresba"],
      ["family", "edit", fam, "--child", "P0003", "--relation", "step", "--parent", "P0001", "--reason", "kresba"],
    ]) {
      const r = await w.run([...args, "--json"], { env: AGENT });
      assert.notEqual(r.code, 0, args.join(" "));
      assert.equal(r.json.code, "task.add-only", args.join(" "));
      assert.match(r.json.hint, /strom hypothesis add/u);
    }
    const kid = () => Tree.open(w.cwd, w.env).get<Family>(fam)!.children.find((c) => c.person === "P0003")!;
    assert.deepEqual([kid().relation, kid().relations], ["birth", undefined], "nothing written");
    // a new child with its relation: added
    const anna = (await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["family", "child", fam, anna, "--relation", "adopted"], { env: AGENT });
    assert.equal(Tree.open(w.cwd, w.env).get<Family>(fam)!.children.find((c) => c.person === anna)!.relation, "adopted");
    // a child the instruction added to the family of before is its own (1206-2 finding 1): its relation changed, to one
    // parent too — a stepchild of one partner written into the family straight, never by way of unknown
    const bara = (await w.ok(["person", "add", "Bára /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["family", "child", fam, bara, "--relation", "birth", "--reason", "kresba"], { env: AGENT });
    await w.ok(["family", "edit", fam, "--child", bara, "--relation", "step", "--parent", "P0002", "--reason", "kresba: dcera jen Marie"], { env: AGENT });
    await w.ok(["family", "edit", fam, "--child", anna, "--relation", "birth", "--reason", "kresba"], { env: AGENT });
    const now = Tree.open(w.cwd, w.env).get<Family>(fam)!;
    assert.equal(now.children.find((c) => c.person === bara)!.relations?.P0002, "step");
    assert.equal(now.children.find((c) => c.person === anna)!.relation, "birth");
    // the child the family had before the instruction stays held, though the instruction wrote the family since
    const held = await w.run(["family", "edit", fam, "--child", "P0003", "--relation", "step", "--parent", "P0002", "--reason", "kresba", "--json"], { env: AGENT });
    assert.equal(held.json.code, "task.add-only");
    assert.deepEqual([kid().relation, kid().relations], ["birth", undefined], "nothing written");
    // the old Josef merged into a new one: refused as the merge, the way the other way round said
    const josef = (await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M", "--json"], { env: AGENT })).json.person.id as string;
    const merge = await w.run(["person", "merge", josef, "P0003", "--reason", "týž", "--json"], { env: AGENT });
    assert.notEqual(merge.code, 0);
    assert.match(merge.json.message, /merged away of P0003/u);
    assert.match(merge.json.hint, /merge the other way/u);
    assert.ok(!person(w, "P0003").mergedInto, "nothing merged");
    await w.ok(["person", "merge", "P0003", josef, "--reason", "týž muž z kresby"], { env: AGENT });
    await w.ok(["session", "close", "--done", "Kresba zpracována", "--next", "nic"], { env: AGENT });
  } finally {
    w.cleanup();
  }
});

test("task undo at the person's terminal (1206 finding 3): said in the research's language, the result once, refusals as sentences, times as the clock here shows them", opts, async () => {
  const clock = fixedClock();
  const w = await setUp();
  Object.assign(w.env, clock.env);
  try {
    const t = (await w.ok(["task", "add", "Doplnit osoby z kresby", "--material", "I0001", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    const anna = (await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["session", "close", "--done", "Anna přidána", "--next", "nic"], { env: AGENT });
    // the person builds on it: refused, in Czech, nothing undone
    await w.ok(["event", "add", anna, "BIRT", "--date", "1918", "--place", "Lhota"]);
    const held = await w.run(["task", "undo", t.id], { tty: true });
    assert.match(held.out, new RegExp(`^${t.id}: Nevráceno: navazují na to pozdější změny \\(1\\)`, "u"));
    assert.match(held.out, /ručně/u);
    // the time of the change built on it as the clock here shows it, as the app does — never UTC unsaid (7. 12.)
    // (strom runs in this process: its time zone set here, as Node reads TZ anew)
    const TZ = "Pacific/Kiritimati"; // UTC+14: never the same hour as UTC
    const tzWas = process.env.TZ;
    process.env.TZ = TZ;
    const far = await w.run(["task", "undo", t.id], { tty: true }).finally(() => {
      if (tzWas === undefined) delete process.env.TZ;
      else process.env.TZ = tzWas;
    });
    const at = (await w.ok(["task", "undo", t.id, "--json"])).json.preview.blocked[0].at as string;
    const local = new Date(at).toLocaleString("sv-SE", { timeZone: TZ }).slice(0, 16);
    assert.ok(far.out.includes(` ${local}`), `${local}\n${far.out}`);
    assert.ok(!far.out.includes(at.slice(0, 16).replace("T", " ")), far.out);
    const refused = await w.run(["task", "undo", t.id, "--yes"], { tty: true });
    assert.notEqual(refused.code, 0);
    assert.match(refused.err, new RegExp(`^chyba: Změny úkolu ${t.id} se nevrátily: navazují na ně pozdější změny \\(1\\)\\. Nic se nezměnilo\\.`, "u"));
    assert.match(refused.err, new RegExp(`→ které to jsou: strom task undo ${t.id}`, "u"));
    assert.doesNotMatch(refused.err, /built on|not undone/u);
    // another instruction nothing built on: undone, one line, in Czech
    const t2 = (await w.ok(["task", "add", "Projít dopis", "--material", "I0002", "--json"])).json.task as Task;
    await w.ok(["session", "start", t2.id], { env: AGENT });
    await w.ok(["person", "add", "Bára /Lhotáková/", "--sex", "F"], { env: AGENT });
    await w.ok(["session", "close", "--done", "Bára přidána", "--next", "nic"], { env: AGENT });
    const preview = (await w.ok(["task", "undo", t2.id], { tty: true })).out;
    assert.match(preview, new RegExp(`^Vrácení změn úkolu ${t2.id}: zpět, jak byly: \\d+; přidané odvolány: 1; jeho úkoly vyřazeny: 0\\. Vrátí se příkazem: strom task undo ${t2.id} --yes`, "u"));
    const done = (await w.ok(["task", "undo", t2.id, "--yes"], { tty: true })).out;
    assert.equal(done.trim().split("\n").length, 1, done);
    assert.match(done.trim(), new RegExp(`^Změny úkolu ${t2.id} vráceny: .*Cesta zpět: strom history back [0-9a-f]{8}$`, "u"));
    // undone already: a sentence, never the code
    const again = (await w.ok(["task", "undo", t2.id], { tty: true })).out;
    assert.equal(again.trim(), `${t2.id}: Změny tohoto úkolu už byly vráceny.`);
    const twice = await w.run(["task", "undo", t2.id, "--yes"], { tty: true });
    assert.match(twice.err, new RegExp(`^chyba: Změny úkolu ${t2.id} už byly vráceny\\.\\n→ co úkol změnil: strom task show ${t2.id}`, "u"));
    // a program reads the English and the code, as before
    assert.equal((await w.run(["task", "undo", t2.id, "--yes", "--json"])).json.code, "task.undo.done");
    // a task of the research is no instruction
    assert.match((await w.run(["task", "undo", "T0001"], { tty: true })).err, /^chyba: T0001 není úkol s pokynem/u);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("a refused undo says each change built on it as a line of the research's language, and where the person wrote it: the terminal, the app (1206 finding 3)", opts, async () => {
  const w = await setUp();
  try {
    const t = (await w.ok(["task", "add", "Doplnit osoby z kresby", "--material", "I0001", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    const anna = (await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    const bara = (await w.ok(["person", "add", "Bára /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    const cyril = (await w.ok(["person", "add", "Cyril /Lhoták/", "--sex", "M", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["session", "close", "--done", "tři osoby", "--next", "nic"], { env: AGENT });
    // the person at their terminal, the Strom app's bridge (its strom: STROM_FOR_APP), a script: a name each (decomposed)
    await w.ok(["name", "add", anna, "Anička /Лготакова/".normalize("NFD")], { tty: true });
    await w.ok(["name", "add", bara, "Barbora /Lhotáková/"], { env: { STROM_FOR_APP: "1", STROM_NONINTERACTIVE: "1" } });
    await w.ok(["name", "add", cyril, "Cyrillus /Lhottak/"]);
    const p = (await w.ok(["task", "undo", t.id, "--json"])).json.preview;
    const of = (id: string) => p.blocked.find((b: { id: string }) => b.id === id);
    for (const id of [anna, bara, cyril]) {
      const b = of(id);
      assert.ok(b, JSON.stringify(p.blocked));
      // a line of the research (Czech): never the operation's words, never a GEDCOM name's slashes
      assert.match(b.what, /^Zapsané jméno: /u, b.what);
      assert.doesNotMatch(b.what, /\/|^name /u, b.what);
      assert.ok(b.what.includes(`[${id}]`), b.what);
      assert.equal(b.by.user, true);
    }
    assert.ok(of(anna).what.includes("Anička Лготакова"), of(anna).what);
    assert.equal(of(anna).by.via, "terminal");
    assert.equal(of(bara).by.via, "app");
    assert.equal(of(cyril).by.via, undefined, "a script: not known, not said");
    // the person at the terminal reads each once, with where it was written
    const said = (await w.ok(["task", "undo", t.id], { tty: true })).out;
    assert.match(said, /ručně v terminálu/u);
    assert.match(said, /ručně v aplikaci Strom/u);
    assert.doesNotMatch(said, new RegExp(`${anna} Zapsané`, "u"), "the record named once");
    // an operation says it as written (the history's own field, signed with it)
    const ops = Tree.open(w.cwd, w.env).readOps().filter((o) => o.op === "person.name");
    assert.deepEqual(ops.map((o) => o.from ?? "-"), ["terminal", "app", "-"]);
    // an agent's write never says a place of the person's
    assert.ok(Tree.open(w.cwd, w.env).readOps().filter((o) => o.by !== "user").every((o) => o.from === undefined));
  } finally {
    w.cleanup();
  }
});

test("an undo after a later instruction's undo (1206-2 finding 2): what the later undo took back holds nothing; the line names the record once", opts, async () => {
  const w = await setUp();
  try {
    const fam = (await w.ok(["family", "add", "--partner", "P0001", "--json"])).json.family.id as string;
    const t2 = (await w.ok(["task", "add", "Doplnit ženu z kresby", "--material", "I0001", "--json"])).json.task as Task;
    await w.ok(["session", "start", t2.id], { env: AGENT });
    const marie = (await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["family", "edit", fam, "--partner", marie], { env: AGENT });
    await w.ok(["session", "close", "--done", "Marie přidána", "--next", "nic"], { env: AGENT });
    const t3 = (await w.ok(["task", "add", "Doplnit dítě z dopisu", "--material", "I0002", "--json"])).json.task as Task;
    await w.ok(["session", "start", t3.id], { env: AGENT });
    const kid = (await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["family", "child", fam, kid, "--reason", "dopis"], { env: AGENT });
    await w.ok(["session", "close", "--done", "Jan přidán", "--next", "nic"], { env: AGENT });

    // the later one built on it: held, the record named once in the line
    const held = (await w.ok(["task", "undo", t2.id, "--json"])).json.preview;
    assert.equal(held.can, false);
    const block = held.blocked.find((b: { id: string }) => b.id === fam);
    assert.ok(block, JSON.stringify(held.blocked));
    assert.ok(!block.what.startsWith(`${fam} `), block.what);
    assert.equal(block.by.task, t3.id);
    const line = (await w.ok(["task", "undo", t2.id], { tty: true, env: { STROM_LANG: "en" } })).out;
    assert.doesNotMatch(line, new RegExp(`${fam} ${fam}`, "u"), line);

    // the later one undone first: the earlier one undone after it
    await w.ok(["task", "undo", t3.id, "--yes"]);
    const p = (await w.ok(["task", "undo", t2.id, "--json"])).json.preview;
    assert.equal(p.can, true, JSON.stringify(p.blocked));
    await w.ok(["task", "undo", t2.id, "--yes"]);
    const f = Tree.open(w.cwd, w.env).get<Family>(fam)!;
    assert.deepEqual([f.partners, f.children], [["P0001"], []]);
    assert.ok(person(w, marie).retracted && person(w, kid).retracted);
  } finally {
    w.cleanup();
  }
});

test("only adds, what another wrote since (1206-3 finding 1): a child the person added to a family the instruction wrote, and a fact the person added to a person it wrote, stay held", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M", "--born", "1915"]);
    const fam = (await w.ok(["family", "add", "--partner", "P0001", "--partner", "P0002", "--child", "P0003", "--json"])).json.family.id as string;
    const t = (await w.ok(["task", "add", "Zpracovat kresbu rodokmenu", "--material", "I0001", "--json"])).json.task as Task;
    await w.ok(["session", "start", t.id], { env: AGENT });
    // the instruction writes the family (a child of its own) and the person (a name of its own) first
    const bara = (await w.ok(["person", "add", "Bára /Lhotáková/", "--sex", "F", "--born", "1918", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["family", "child", fam, bara, "--relation", "birth", "--reason", "kresba"], { env: AGENT });
    await w.ok(["name", "add", "P0001", "Wenzel /Lhottak/"], { env: AGENT });
    // the person, meanwhile: a child of the family with its relation, a fact of Václav
    const roza = (await w.ok(["person", "add", "Rozálie /Lhotáková/", "--sex", "F", "--born", "1916", "--json"])).json.person.id as string;
    await w.ok(["family", "child", fam, roza, "--relation", "birth", "--reason", "dcera"]);
    const buried = (await w.ok(["event", "add", "P0001", "BURI", "--date", "1960", "--place", "Lhota", "--json"])).json;
    const fact = (buried.event?.id ?? buried.id) as string;
    assert.match(fact, /^E\d+$/u, JSON.stringify(buried));

    // the fact the person wrote keeps its date and place: refused, nothing written
    for (const args of [
      ["event", "edit", fact, "--date", "1961", "--reason", "kresba"],
      ["event", "edit", fact, "--place", "Lhotka", "--reason", "kresba"],
    ]) {
      const r = await w.run([...args, "--json"], { env: AGENT });
      assert.equal(r.json.code, "task.add-only", args.join(" "));
    }
    const e = person(w, "P0001").events.find((x) => x.id === fact)!;
    assert.deepEqual([e.date, e.place, !!e.retracted], ["1960", "Lhota", false]);
    // the instruction changes the relation the person wrote: refused, nothing written
    const rel = () => Tree.open(w.cwd, w.env).get<Family>(fam)!.children.find((c) => c.person === roza)!;
    for (const args of [
      ["family", "edit", fam, "--child", roza, "--relation", "step", "--parent", "P0002", "--reason", "kresba"],
      ["family", "edit", fam, "--child", roza, "--relation", "adopted", "--reason", "kresba"],
    ]) {
      const r = await w.run([...args, "--json"], { env: AGENT });
      assert.notEqual(r.code, 0, args.join(" "));
      assert.equal(r.json.code, "task.add-only", args.join(" "));
      // the child the person wrote while the instruction was at work: never "had before it" alone (1206 note)
      assert.match(r.json.message, /which the research had before it or someone else wrote since it was given, is not changed/u, r.json.message);
    }
    assert.deepEqual([rel().relation ?? "birth", rel().relations], ["birth", undefined], "nothing written");
    // the child the family had before the instruction stays held as before
    const held = await w.run(["family", "edit", fam, "--child", "P0003", "--relation", "step", "--parent", "P0002", "--reason", "kresba", "--json"], { env: AGENT });
    assert.equal(held.json.code, "task.add-only");
    await w.ok(["session", "close", "--done", "kresba", "--next", "nic"], { env: AGENT });
  } finally {
    w.cleanup();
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
    req.end(body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body));
  });

test("bridge: POST /tasks gives the person's instruction (features task.instruction, task.undo), refusals in the research's language; the list, one, the queue and the material show it; what it changed; the undo previewed and done on the computer, a device reads only", bridgeOpts, async () => {
  const w = await setUp();
  try {
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const status = (await ask(`${info.url}/status?app=3.37.0`)).body;
    assert.ok(status.features.includes("task.instruction") && status.features.includes("task.undo"));
    const url = `${info.url}/tasks`;

    // refused, said in the research's language (cs), impersonal
    const body = await ask(url, "POST", "{}");
    assert.equal(body.status, 400);
    assert.equal(body.body.code, "task.body");
    const empty = await ask(url, "POST", { instruction: "  " });
    assert.equal(empty.status, 400);
    assert.equal(empty.body.code, "task.instruction");
    assert.equal(empty.body.text, "Pokyn potřebuje text, nejvýš 2000 znaků.");
    const none = await ask(url, "POST", { instruction: "Zpracovat", materials: ["I0099"] });
    assert.equal(none.status, 400);
    assert.equal(none.body.code, "task.material");
    assert.equal(none.body.params.ids, "I0099");
    assert.match(none.body.text, /^Není soubor materiálu \(nebo je skrytý\): I0099\.$/u);

    // given: first in the queue, from the app
    const words = "Zpracovat kresbu rodokmenu z Лготы,\nosoby doplnit do stromu";
    const r = await ask(url, "POST", { instruction: words, materials: ["I0001"] });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    const id = r.body.task.id as string;
    assert.equal(r.body.task.instruction, words);
    assert.equal(r.body.task.from, "app");
    assert.equal(r.body.task.taskKind, "instruction");
    assert.equal(r.body.pos, 1);
    assert.equal(r.body.working, false);
    assert.match(r.body.head, /^[0-9a-f]{40}$/u);
    assert.deepEqual(r.body.task.materials.map((m: { id: string }) => m.id), ["I0001"]);

    const list = (await ask(url)).body.tasks as { id: string; state: string }[];
    assert.deepEqual(list.map((t) => [t.id, t.state]), [[id, "open"]]);
    assert.equal((await ask(`${url}/${id}`)).body.instruction, words);
    const missing = await ask(`${url}/T0099`);
    assert.equal(missing.status, 404);
    assert.equal(missing.body.text, "Úkol s pokynem toho čísla neexistuje.");
    assert.equal((await ask(`${url}/T0001`)).status, 404, "a task of the research is no instruction");
    assert.equal((await ask(`${url}?days=0`)).status, 400);
    const queue = (await ask(`${info.url}/queue`)).body;
    const item = queue.items.find((x: { id: string }) => x.id === id);
    assert.deepEqual(item.instruction, { text: words, materials: ["I0001"], from: "app" });
    const files = (await ask(`${info.url}/material`)).body.files as { id: string; tasks?: { id: string; state: string }[] }[];
    assert.deepEqual(files.find((f) => f.id === "I0001")!.tasks, [{ id, state: "open" }]);
    assert.equal(files.find((f) => f.id === "I0002")!.tasks, undefined);

    // not yet worked: nothing to undo
    const early = (await ask(`${url}/${id}/undo`)).body;
    assert.equal(early.can, false);
    assert.equal(early.reasonCode, "task.undo.state");
    assert.equal(early.reason, "Úkol zatím nic nezměnil: stačí ho vyřadit.");

    // worked by an agent
    await w.ok(["session", "start", id], { env: AGENT });
    const anna = (await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--json"], { env: AGENT })).json.person.id as string;
    await w.ok(["session", "close", "--done", "Anna z kresby přidána", "--next", "nic"], { env: AGENT });
    const changes = (await ask(`${url}/${id}/changes`)).body;
    assert.deepEqual(changes.groups.persons.map((p: { id: string }) => p.id), [anna]);
    assert.equal(changes.summary, "Anna z kresby přidána");
    const preview = (await ask(`${url}/${id}/undo`)).body;
    assert.equal(preview.can, true, JSON.stringify(preview));
    assert.equal(preview.counts.out, 1);

    assert.equal((await ask(`${url}/${id}/undo`, "POST", {})).status, 400);
    const done = await ask(`${url}/${id}/undo`, "POST", { confirm: true });
    assert.equal(done.status, 200, JSON.stringify(done.body));
    assert.equal(done.body.undone.out, 1);
    assert.match(done.body.backup.head, /^[0-9a-f]{40}$/u);
    assert.equal(task(w, id).undone!.givenIn, "app");
    assert.ok(person(w, anna).retracted);
    const again = await ask(`${url}/${id}/undo`, "POST", { confirm: true });
    assert.equal(again.status, 409);
    assert.equal(again.body.code, "task.undo.done");
    assert.equal(again.body.text, "Změny tohoto úkolu už byly vráceny.");
    assert.ok((await ask(url)).body.tasks.some((t: { id: string; undone?: unknown }) => t.id === id && t.undone), "an undone one still listed");

    // a device of the home network reads the tasks; giving and undoing are the computer's
    assert.deepEqual(deviceAllows("GET", `tasks/${id}/undo`), { ok: true, path: `tasks/${id}/undo` });
    assert.deepEqual(deviceAllows("GET", "tasks"), { ok: true, path: "tasks" });
    assert.deepEqual(deviceAllows("POST", "tasks", { instruction: "x" }), { ok: false, action: "tasks" });
    assert.deepEqual(deviceAllows("POST", `tasks/${id}/undo`, { confirm: true }), { ok: false, action: "tasks.undo" });
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("the material in the shared media store (1206 finding 1): the brief and input show give its view, never the path every agent's rules or guide keep it from reading", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]);
    // bigger than a research keeps in its own folder: into the shared media store (sparse files, written in no time)
    const box = path.join(w.dir, "kresby z Лготы");
    fs.mkdirSync(box);
    const jpg = path.join(box, "rodokmen Lhoťáků.jpg".normalize("NFD"));
    fs.writeFileSync(jpg, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));
    fs.truncateSync(jpg, MAX_IN_TREE + 1);
    const pdf = path.join(box, "Kronika rodu.pdf");
    fs.writeFileSync(pdf, "%PDF-1.4\n");
    fs.truncateSync(pdf, MAX_IN_TREE + 1);
    const small = path.join(box, "poznámka.txt");
    fs.writeFileSync(small, "Kresba rodokmenu z Lhoty\n");
    await w.ok(["intake", jpg, pdf, small]);
    const shown = await Promise.all(["I0001", "I0002", "I0003"].map(async (i) => (await w.ok(["input", "show", i, "--json"])).json));
    assert.match(shown[0].input.file, /^media:/u);
    assert.match(shown[1].input.file, /^media:/u);
    assert.match(shown[2].input.file, /^inputs\//u);
    const store = path.join(w.home, "shared", "media");

    const t = (await w.ok(["task", "add", "Zpracovat kresby rodokmenu", "--material", "I0001", "--material", "I0002", "--material", "I0003", "--json"])).json.task as Task;
    const brief = (await w.ok(["session", "start", t.id], { env: AGENT })).out;
    const material = brief.slice(brief.indexOf("## The material"));
    assert.match(material, /look: strom media view I0001 --grid, then --crop/u);
    assert.match(material, /look: strom media view I0002:1 --grid/u);
    assert.ok(!brief.includes(store) && !brief.includes(`${path.sep}media${path.sep}`), "no path into the media store");
    // a file of the research's own is read as it is
    assert.ok(material.includes(`file: ${shown[2].path}`));
    await w.ok(["session", "close", "--done", "hotovo", "--next", "nic"], { env: AGENT });

    // input show, the way an agent asks again: the view for a document of the store, the path for a person still there
    const pdfShow = await w.ok(["input", "show", "I0002"]);
    assert.match(pdfShow.out, /look at it \(a file of the shared media store: seen through views only, never read as a file\): strom media view I0002:1 --grid/u);
    assert.doesNotMatch(pdfShow.out, /read the file/u);

    // every agent's rules keep the store closed alike: Claude Code, Grok Build and OpenCode deny it; Codex and
    // Antigravity have the guide, which lets them read inputs/, output/, notes/ and .strom/views/ alone
    const tree = Tree.open(w.cwd, w.env);
    const claude = claudeSettings(tree) as { permissions: { deny: string[] } };
    assert.ok(claude.permissions.deny.some((d) => d.startsWith("Read(") && d.includes("/shared/media/")));
    assert.match(grokConfig(tree), /"Read\([^"]*\/shared\/media\/\*\*\)"/u);
    const oc = JSON.stringify(opencodeConfig(tree));
    assert.match(oc, /shared\/media\/\*":"deny"/u);
    assert.match(agentsMd(tree), /You may read `inputs\/`, `output\/`, `notes\/` and `\.strom\/views\/`/u);
  } finally {
    w.cleanup();
  }
});
