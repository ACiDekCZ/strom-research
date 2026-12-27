// strom task hand (spec 201 U2b, commands/taskhand.ts): the preview writes nothing and says what goes, what stays and
// where a living person may still be named; --yes writes the file and hands the task over, both or neither; only the
// person's. And what goes along of the person's own material, of a crowd and of an archive that lets nothing be passed
// on. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit, type World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Input, Task } from "../../src/core/model.ts";
import { isHanded } from "../../src/core/handover.ts";
import { cutTask, PEOPLE_OF_RECORD_MAX } from "../../src/core/taskcut.ts";
import { TASK_PACK_LIMITS } from "../../src/core/taskpack.ts";
import { pasteArg } from "../../src/cli/format.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { AT, image, person, sha, source, task, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const AGENT = { AI_AGENT: "1", STROM_WORKER: "agent-a" };
const TO = "Žofie Lhotáková";
const tty = { tty: true };

/** Every file under the world but strom's own locks and logs of a session, with its content's hash. */
function state(dir: string): string[] {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).sort()
    .map((f) => `${path.relative(dir, f)} ${crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")}`);
}
const taskOf = (w: World, id: string): Task => Tree.open(w.cwd, w.env).get<Task>(id)!;
const readme = (file: string): string => readEntry(file, readZip(file).find((e) => e.name === "README.txt")!).toString("utf8");
const desktop = (w: World): string => {
  const d = path.join(w.env.HOME!, "Desktop");
  fs.mkdirSync(d, { recursive: true });
  return d;
};

test("the preview: what goes, what stays and why, the command that writes it; nothing is written", opts, async () => {
  const { w } = await world();
  desktop(w);
  const before = state(w.env.HOME!);
  const r = await w.ok(["task", "hand", "T1", "--to", TO], tty);
  assert.match(r.out, /^T0001 Křest Vojtěcha Lhotáka – pro jiného člověka/u);
  assert.match(r.out, /žijící bez jména a údajů 1/u);
  assert.match(r.out, /zůstávají tady: 1 .*--with M0003/u);
  assert.match(r.out, /fotky a soubory rodiny: 1 \(M0003\)/u);
  assert.match(r.out, /strom task hand T0001 --to "Žofie Lhotáková" --yes/u);
  assert.doesNotMatch(r.out, /Jitka/u);
  const j = (await w.ok(["task", "hand", "T1", "--to", TO, "--without", "m4", "--json"], tty)).json.preview;
  assert.deepEqual([j.task, j.for, j.people.living, j.missing], ["T0001", "person", ["P0010"], []]);
  assert.deepEqual(j.files.map((f: { id: string }) => f.id), ["M0001"]);
  assert.deepEqual(j.left.map((f: { id: string; why: string }) => [f.id, f.why]), [["M0003", "family"], ["M0004", "without"]]);
  assert.equal(j.command, 'strom task hand T0001 --to "Žofie Lhotáková" --without M0004 --yes');
  // every text that goes out, only when asked for
  assert.equal(j.out, undefined);
  const texts = await w.ok(["task", "hand", "T1", "--to", TO, "--texts"], tty);
  assert.match(texts.out, /^\S+ .*\n {2}\S/u);
  assert.match(texts.out, /Vyprávění|Křest Vojtěcha Lhotáka/u);
  assert.deepEqual(state(w.env.HOME!), before);
  assert.deepEqual(fs.readdirSync(path.join(w.env.HOME!, "Desktop")), []);
  assert.equal(taskOf(w, "T0001").state, "open");
  w.cleanup();
});

test("--yes: one file on the desktop named after the dead, never written over; the task is handed over and saved", opts, async () => {
  const { w } = await world();
  const desk = desktop(w);
  const r = await w.ok(["task", "hand", "T1", "--to", TO, "--yes"], tty);
  const [name, ...rest] = fs.readdirSync(desk).map((f) => f.normalize("NFC"));
  assert.deepEqual(rest, []);
  assert.match(name!, /^T0001 Vojtěch Lhoták \d{4}-\d{2}-\d{2}\.zip$/u);
  assert.match(r.out, new RegExp(`T0001 je předaný: ${TO}`, "u"));
  assert.match(r.out, /strom task hand T0001 --back/u);
  assert.doesNotMatch(r.out, /adresu/u);
  const t = taskOf(w, "T0001");
  assert.deepEqual([isHanded(t), t.state, t.handovers!.length], [true, "waiting", 1]);
  assert.deepEqual(t.handovers![0]!.hidden, ["P0010"]);
  assert.deepEqual(Tree.open(w.cwd, w.env).uncommitted(), []);
  // both languages, commands that can be pasted, the ends of lines of Windows
  const text = readme(path.join(desk, fs.readdirSync(desk)[0]!));
  assert.match(text, /Jeden úkol genealogického výzkumu[^]*One task of a genealogical research/u);
  assert.ok(text.includes(`strom unpack "${name}"`) && text.includes("strom update") && text.includes("| iex"));
  // an older strom is updated before it opens the file, in each language
  assert.match(text, /strom update[^]*strom unpack "[^]*strom update[^]*strom unpack "/u);
  assert.doesNotMatch(text.slice(text.lastIndexOf("strom unpack")), /strom update/u);
  assert.ok(!/(?<!\r)\n/u.test(text));
  // handed over already: refused; taken back it is as before, and the next file takes another name
  assert.equal((await w.run(["task", "hand", "T1", "--to", TO, "--json"], tty)).json.code, "task.handed");
  await w.ok(["task", "hand", "T1", "--back"], tty);
  await w.ok(["task", "hand", "T1", "--to", TO, "--yes"], tty);
  assert.equal(fs.readdirSync(desk).length, 2);
  assert.equal(taskOf(w, "T0001").handovers!.length, 2);
  w.cleanup();
});

test("--own: nothing protected, the pace of both computers said; --out as typed, a file there is left alone", opts, async () => {
  const { w } = await world();
  const j = (await w.ok(["task", "hand", "T1", "--own", "notebook", "--json"], tty)).json.preview;
  assert.deepEqual([j.for, j.people.living, j.left], ["own", [], []]);
  const out = path.join(w.home, "ven", "úkol.zip");
  const r = await w.ok(["task", "hand", "T1", "--own", "notebook", "--out", path.join(w.home, "ven", "úkol"), "--yes"], tty);
  assert.match(r.out, /společnou adresu/u);
  assert.ok(fs.existsSync(out));
  assert.equal(taskOf(w, "T0001").handed!.own, true);
  await w.ok(["task", "hand", "T1", "--back"], tty);
  const was = fs.readFileSync(out);
  const no = await w.run(["task", "hand", "T1", "--own", "notebook", "--out", out, "--yes", "--json"], tty);
  assert.equal(no.json.code, "task.hand-file");
  assert.deepEqual(fs.readFileSync(out), was);
  assert.equal(taskOf(w, "T0001").state, "open");
  w.cleanup();
});

test("a backslash in the file's name: a folder on Windows, a character elsewhere; the command shown is quoted", opts, async () => {
  const { w } = await world();
  desktop(w);
  const typed = `${w.home}${path.sep}ven\\úkol $1.zip`;
  const j = (await w.ok(["task", "hand", "T1", "--to", TO, "--out", typed, "--json"], tty)).json.preview;
  assert.ok(j.command.includes(`--out ${pasteArg(typed, "")}`), j.command);
  await w.ok(["task", "hand", "T1", "--to", TO, "--out", typed, "--yes"], tty);
  assert.ok(fs.existsSync(typed));
  // a name a shell would read as more than a name is not in the command of README.txt
  assert.match(readme(typed), /strom unpack "<file\.zip>"/u);
  w.cleanup();
});

test("too much for one package: the preview says so and which images to leave here, --yes writes nothing", opts, async (c) => {
  const { w } = await world();
  const desk = desktop(w);
  const limits = TASK_PACK_LIMITS as unknown as Record<string, number>;
  const was = { ...limits };
  c.after(() => void Object.assign(limits, was));
  const seen = async (): Promise<string> => (await w.ok(["task", "hand", "T1", "--to", TO], tty)).out;
  limits.images = 1;
  const images = await seen();
  assert.match(images, /příliš mnoho záznamů nebo souborů: 2, nejvýš 1\. .*\n→ nejtěžší skeny mohou zůstat tady: --without M000\d --without M000\d/u);
  assert.doesNotMatch(images, /Předat:/u);
  const no = await w.run(["task", "hand", "T1", "--to", TO, "--yes", "--json"], tty);
  assert.equal(no.json.code, "task.hand-big");
  Object.assign(limits, was, { records: 10 });
  assert.match(await seen(), /byl příliš velký: 1 MB, nejvýš 1 MB\. Nic se nezapsalo\.\n$/u);
  assert.deepEqual(fs.readdirSync(desk), []);
  assert.equal(taskOf(w, "T0001").state, "open");
  w.cleanup();
});

test("a task about somebody living goes only on the person's word, under a name that does not tell who", opts, async () => {
  const { w } = await world();
  const desk = desktop(w);
  const seen = await w.ok(["task", "hand", "T7", "--to", TO], tty);
  assert.match(seen.out, /o někom žijícím: Jitka Vymyšlená \[P0010\]/u);
  assert.match(seen.out, /--about-living --yes/u);
  const no = await w.run(["task", "hand", "T7", "--to", TO, "--yes", "--json"], tty);
  assert.equal(no.json.code, "task.hand-living");
  assert.deepEqual(fs.readdirSync(desk), []);
  await w.ok(["task", "hand", "T7", "--to", TO, "--yes", "--about-living"], tty);
  const [name] = fs.readdirSync(desk);
  assert.match(name!, /^T0007 \d{4}-\d{2}-\d{2}\.zip$/u);
  for (const e of readZip(path.join(desk, name!))) assert.ok(!/Jitk/u.test(readEntry(path.join(desk, name!), e).toString("utf8")), e.name);
  w.cleanup();
});

test("a task about somebody living: neither their name nor their year in the title that went, the file's name or the file", opts, async () => {
  const { w } = await world((r) => {
    r.T0007 = task(["P0010"], ["B0001"], { what: "Doplnit narození Jitky Vymyšlené (nar. 1990), Lhota", why: "Jitka Vymyšlená se narodila 1990" });
  });
  const desk = desktop(w);
  const seen = (await w.ok(["task", "hand", "T7", "--to", TO, "--json"], tty)).json.preview;
  assert.doesNotMatch(seen.whatOut, /Jitk|Vymyšlen|1990/u);
  await w.ok(["task", "hand", "T7", "--to", TO, "--yes", "--about-living"], tty);
  const h = taskOf(w, "T0007").handovers![0]!;
  assert.equal(h.whatOut, seen.whatOut);
  assert.doesNotMatch(h.whatOut!, /Jitk|1990/u);
  const [name] = fs.readdirSync(desk);
  assert.doesNotMatch(name!, /Jitk|1990/u);
  const file = path.join(desk, name!);
  for (const e of readZip(file).filter((x) => !x.name.startsWith("media/"))) assert.doesNotMatch(readEntry(file, e).toString("utf8"), /Jitk|1990/u, e.name);
  assert.equal(JSON.parse(readEntry(file, readZip(file).find((e) => e.name === "strom-task.json")!).toString("utf8")).title, h.whatOut);
  w.cleanup();
});

test("whom the file says it is from: the research unless another name is given, or none; kept with the hand-over", opts, async () => {
  const { w } = await world();
  const desk = desktop(w);
  const hand = async (...more: string[]) => {
    await w.ok(["task", "hand", "T1", "--to", TO, "--yes", "--out", path.join(desk, "a.zip"), ...more], tty);
    const file = path.join(desk, "a.zip");
    const from = JSON.parse(readEntry(file, readZip(file).find((e) => e.name === "strom-task.json")!).toString("utf8")).from;
    const kept = taskOf(w, "T0001").handovers!.at(-1)!.fromName;
    fs.rmSync(file);
    await w.ok(["task", "hand", "T1", "--back"], tty);
    return [from, kept];
  };
  assert.deepEqual(await hand(), ["Lhotákovi", "Lhotákovi"]);
  assert.deepEqual(await hand("--from-name", "  Bořivoj\n Lhoták "), ["Bořivoj Lhoták", "Bořivoj Lhoták"]);
  assert.deepEqual(await hand("--from-name", ""), [undefined, undefined]);
  const p = (await w.ok(["task", "hand", "T1", "--to", TO, "--from-name", "", "--json"], tty)).json.preview;
  assert.equal(p.command, 'strom task hand T0001 --to "Žofie Lhotáková" --from-name "" --yes');
  assert.match((await w.ok(["task", "hand", "T1", "--to", TO], tty)).out, /od koho je: Lhotákovi;/u);
  assert.equal((await w.run(["task", "hand", "T1", "--to", TO, "--from-name", "Ž".repeat(121), "--json"], tty)).json.code, "task.hand-from");
  w.cleanup();
});

test("whose it is: an agent is refused, the preview too; a task being worked on, no name, both kinds, no such image", opts, async () => {
  const { w } = await world();
  const desk = desktop(w);
  for (const more of [[], ["--yes"], ["--texts"]]) assert.equal((await w.run(["task", "hand", "T1", "--to", TO, ...more], { env: AGENT })).code, 4);
  const code = async (...a: string[]) => (await w.run(["task", "hand", ...a, "--json"], tty)).json.code;
  assert.equal(await code("T1"), "task.hand-whom");
  assert.equal(await code("T1", "--to", TO, "--own", "notebook"), "task.hand-whom");
  assert.equal(await code("T1", "--to", "  "), "task.hand-to");
  assert.equal(await code("T1", "--to", TO, "--with", "M99"), "task.hand-with");
  assert.equal(await code("T5", "--to", TO), "task.hand-nothing");
  assert.equal(await code("T1", "--back"), "task.not-handed");
  await w.ok(["session", "start", "T1"], { env: AGENT });
  assert.equal(await code("T1", "--to", TO), "task.held");
  assert.equal(await code("T1", "--to", TO, "--yes"), "task.held");
  assert.deepEqual(fs.readdirSync(desk), []);
  // what a person reads of a refusal is in the research's language
  const said = await w.run(["task", "hand", "T5", "--to", TO], tty);
  assert.match(said.err, /neuvádí osobu, knihu, místo ani dům/u);
  w.cleanup();
});

test("the research that cannot be saved: no file, the task as it was", opts, async () => {
  const { w } = await world();
  const desk = desktop(w);
  // a record changed past strom: the save is refused
  const at = path.join(w.cwd, "data");
  const file = fs.readdirSync(at, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && /P0002|S0002|P0020/u.test(e.name)).map((e) => path.join(e.parentPath, e.name))[0]!;
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/"created": "2026/u, '"created": "2025'));
  const r = await w.run(["task", "hand", "T1", "--to", TO, "--yes", "--json"], tty);
  assert.notEqual(r.code, 0, r.out);
  assert.deepEqual(fs.readdirSync(desk), []);
  assert.equal(taskOf(w, "T0001").state, "open");
  w.cleanup();
});

test("where a living person may still be named is shown with its place", opts, async () => {
  const { w } = await world((r) => {
    (r.P0001!.notes as Raw[]).push({ at: AT, by: "user", text: "Podle vnučky, paní Vymyšlené, tel. 601 234 567." });
  });
  const r = await w.ok(["task", "hand", "T1", "--to", TO], tty);
  assert.match(r.out, /příjmení žijících v textech:\n {2}Vymyšlená \(\d+\).*\n {4}P0001 /u);
  assert.match(r.out, /telefonní číslo \(1\):/u);
  w.cleanup();
});

test("a file of the person's own: one of somebody living goes only when added, by its number; one of another source stays till added", opts, async () => {
  const input = (name: string, more: Raw = {}): Raw => ({ name, kind: "document", state: "processed", sha: sha(name), size: Buffer.byteLength(name), mime: "text/plain", file: `inputs/${name}`, notes: [], ...more });
  const x = await world((r) => {
    r.I0001 = input("dopis Jitky.txt", { persons: ["P0010"] });
    r.I0002 = input("kronika.txt", { source: "S0001" });
    r.S0001!.input = "I0002";
    r.T0009 = task(["I0001"], ["B0001"], { what: "Přečíst přílohu" });
  });
  fs.mkdirSync(path.join(x.w.cwd, "inputs"), { recursive: true });
  for (const n of ["dopis Jitky.txt", "kronika.txt"]) fs.writeFileSync(path.join(x.w.cwd, "inputs", n), n);
  const cut = (id: string, o = {}) => cutTask(x.tree, id, { audience: "other", shared: x.shared, ...o });
  // of somebody living: only the person adds it, and then under its number, nothing said of whom it is
  assert.deepEqual(cut("T0009").left.map((l) => [l.id, l.why]), [["I0001", "living"]]);
  const own = cut("T0009", { with: ["I0001"] });
  assert.deepEqual(own.files.map((f) => f.id), ["I0001"]);
  assert.equal((own.records.find((r) => r.id === "I0001") as Input).name, "I0001.txt");
  assert.ok(!JSON.stringify(own.records).includes("Jitky"));
  assert.deepEqual(cut("T0001").left.filter((l) => l.id === "I0002").map((l) => l.why), ["family"]);
  assert.ok(cut("T0001", { with: ["I0002"] }).files.some((f) => f.id === "I0002"));
  x.w.cleanup();
});

test("a source of a crowd: no more people by name than the limit, always the same ones", opts, async () => {
  const x = await world((r) => {
    for (let n = 0; n < PEOPLE_OF_RECORD_MAX + 20; n++) r[`P${1000 + n}`] = person("Zkušmil", "Lhoták", "M", 1800, 1860, { events: [{ id: "E0001", kind: "RESI", date: "1840", status: "proven", citations: [{ source: "S0005", confidence: "high" }] }, { id: "E0002", kind: "DEAT", date: "1860", status: "possible", citations: [] }] });
    r.S0005 = source("Soupis 1840", { kind: "census", recordset: "B0001" });
    r.T0009 = task(["S0005"], ["B0001"], { what: "Přečíst soupis" });
  });
  const cut = () => cutTask(x.tree, "T0009", { audience: "other", shared: x.shared });
  const c = cut();
  assert.equal(c.named.length, PEOPLE_OF_RECORD_MAX);
  assert.deepEqual([c.named[0], c.named.at(-1)], ["P1000", `P${1000 + PEOPLE_OF_RECORD_MAX - 1}`]);
  assert.deepEqual(cut().named, c.named);
  x.w.cleanup();
});

test("an archive whose terms let nothing be passed on: its images stay unless added; for an own computer they go", opts, async () => {
  const x = await world((r) => {
    r.M0001 = image("jedna", { recordset: "B0001", image: 5, url: "https://matriky.example.org/5" });
  });
  fs.writeFileSync(path.join(x.w.env.STROM_CONFIG_DIR!, "archives.json"), JSON.stringify({ archives: { "matriky.example.org": { floor: "restricted", floorBy: "person", floorAt: AT } } }));
  const cut = (o = {}) => cutTask(x.tree, "T0001", { audience: "other", shared: x.shared, ...o });
  assert.deepEqual(cut().left.filter((l) => l.id === "M0001").map(({ why, host }) => [why, host]), [["archive", "matriky.example.org"]]);
  assert.ok(cut({ with: ["M0001"] }).files.some((f) => f.id === "M0001"));
  assert.ok(cut({ audience: "own" }).files.some((f) => f.id === "M0001"));
  const said = await x.w.ok(["task", "hand", "T1", "--to", TO], tty);
  assert.match(said.out, /podmínky matriky\.example\.org .*: 1 \(M0001\)/u);
  x.w.cleanup();
});

test("a package of the whole research and the GEDCOM with the living protected are the same whether a task was handed over or not", opts, async () => {
  const { w } = await world();
  desktop(w);
  const gedcom = async (name: string) => {
    const out = path.join(w.home, name);
    await w.ok(["export", "gedcom", "--living", "--out", out], tty);
    return fs.readFileSync(out, "utf8").replace(/^1 DATE .*\n2 TIME .*$/mu, "").replace(/^1 FILE .*$/mu, "").replaceAll(name, "");
  };
  const before = await gedcom("a.ged");
  await w.ok(["task", "hand", "T1", "--to", TO, "--yes"], tty);
  await w.ok(["task", "hand", "T1", "--back"], tty);
  const after = await gedcom("b.ged");
  assert.ok(before.includes("Lhoták"));
  assert.ok(!after.includes("Jitka"));
  assert.equal(after.replace(/^.*_STROM_HEAD.*$/gmu, ""), before.replace(/^.*_STROM_HEAD.*$/gmu, ""));
  const out = path.join(w.home, "cely.zip");
  await w.ok(["pack", "--out", out], tty);
  const names = readZip(out).map((e) => e.name);
  assert.ok(names.some((n) => n.endsWith("strom.json")));
  assert.ok(!names.some((n) => n.endsWith("strom-task.json")));
  w.cleanup();
});
