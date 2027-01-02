// The notes and the images another program's family tree cites (spec 214, core/citedfiles.ts): the note and the
// transcript at the right fact with the import; its files read only once the person said yes to the folders shown —
// never by an agent, never through a link, from a server or from strom's own folders, whatever path the file gives.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { halves, makePdf } from "../image-samples.ts";
import { planExcerpts } from "../../src/core/excerpt.ts";
import { buildGed } from "../../src/core/liveged.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { encodeImage } from "../../src/image/index.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Input, Media, Person, Family, Source, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1" };
const posix = { skip: !hasGit || process.platform === "win32" };

const jpeg = (w: number) => Buffer.from(encodeImage(halves(w, 40), "jpeg", 90));
const open = (w: World) => Tree.open(w.treeDir("Lhotákovi"), w.env);
const live = <T extends { retracted?: unknown }>(all: T[]) => all.filter((x) => !x.retracted);
const cited = (w: World) => live(open(w).list<Source>("source")).filter((s) => s.cited);

interface Cite { note?: string; text?: string[]; files?: string[]; page?: string }
const cite = (level: number, c: Cite) => [
  `${level} SOUR @S1@`,
  ...(c.page ? [`${level + 1} PAGE ${c.page}`] : []),
  ...(c.note ? [`${level + 1} NOTE ${c.note}`] : []),
  ...(c.text ? [`${level + 1} DATA`, ...c.text.map((t, i) => (i ? `${level + 3} CONT ${t}` : `${level + 2} TEXT ${t}`))] : []),
  ...(c.files ?? []).flatMap((f) => [`${level + 1} OBJE`, `${level + 2} FORM jpg`, `${level + 2} FILE ${f}`]),
];

/** A family tree as PAF writes it: a birth, a death and a wedding cited, a portrait at the person. */
function paf(c: { portrait?: string[]; birth?: Cite; death?: Cite; wedding?: Cite; more?: string[] }): string {
  return [
    "0 HEAD", "1 SOUR PAF", "2 VERS 5.2.18.0", "1 GEDC", "2 VERS 5.5", "1 CHAR UTF-8",
    "0 @I1@ INDI", "1 NAME Matěj /Lhoták/", "1 SEX M",
    ...(c.portrait ?? []).flatMap((f) => ["1 OBJE", "2 FORM jpg", `2 FILE ${f}`, "2 TITL Portrét"]),
    "1 BIRT", "2 DATE 26 DEC 1743", "2 PLAC Horní Lhota", ...(c.birth ? cite(2, c.birth) : []),
    "1 DEAT", "2 DATE 6 FEB 1827", ...(c.death ? cite(2, c.death) : []),
    "1 FAMS @F1@",
    "0 @I2@ INDI", "1 NAME Dorota /Lhotská/", "1 SEX F", "1 FAMS @F1@",
    "0 @F1@ FAM", "1 HUSB @I1@", "1 WIFE @I2@", "1 MARR", "2 DATE 1770", ...(c.wedding ? cite(2, c.wedding) : []),
    ...(c.more ?? []),
    "0 @S1@ SOUR", "1 TITL Matrika Horní Lhota", "0 TRLR", "",
  ].join("\n");
}

/** The tree given by the person: its ged and its images in folders of their own beside the research. */
class Given {
  readonly w = new World();
  /** The world's folder (everything of the test), the family tree's in it and its images'. */
  root = "";
  dir = "";
  photos = "";
  async ready(): Promise<this> {
    await this.w.withTree("Lhotákovi");
    this.root = path.dirname(this.w.env.STROM_CONFIG_DIR!);
    this.dir = path.join(this.root, "rodokmen");
    this.photos = path.join(this.dir, "foto");
    fs.mkdirSync(this.photos, { recursive: true });
    return this;
  }
  file(name: string, bytes: Uint8Array | string, dir = this.photos): string {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), bytes);
    return path.join(dir, name);
  }
  ged(text: string, name = "lhotak.ged"): string {
    return this.file(name, text, this.dir);
  }
  /** The person's yes in the window of the system (--json asks nothing in a terminal). */
  take(id: string, more: string[] = []) {
    return this.w.run(["input", "files", id, "--take", ...more, "--json"], { dialog: true, env: { STROM_LANG: "cs" } });
  }
}

test("the made-up family tree of the spec: note and transcript at the birth, the death and the wedding without an agent and without a look at the disk; then the images with the person's yes", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const [birth, death, wedding, portrait] = [g.file("zk_n.jpg", jpeg(60)), g.file("zk_z.jpg", jpeg(64)), g.file("zk_s.jpg", jpeg(68)), g.file("portret.jpg", jpeg(72))];
    const text = paf({
      portrait: [portrait],
      birth: { note: "DA, sig. 1, sn. 052", text: ["Datum narození: 26. prosinec 1743", "Dítě: Matěj"], files: [birth] },
      death: { note: "DA, sig. 2, sn. 14", files: [death] },
      wedding: { files: [wedding] },
    });
    const r = await w.ok(["intake", g.ged(text), "--json"], { env: AGENT });
    const said = (r.json as { inputs: { id: string; citations: { sources: number; facts: number; waiting: number } }[] }).inputs[0]!;
    assert.deepEqual([said.citations.sources, said.citations.facts, said.citations.waiting], [3, 3, 4]);
    const tasks = open(w).list<Task>("task").length;
    const at = (kind: string) => {
      const tree = open(w);
      const p = tree.list<Person>("person").find((x) => x.names[0]!.given === "Matěj")!;
      const e = [...p.events, ...tree.list<Family>("family").flatMap((f) => f.events)].find((x) => x.kind === kind)!;
      const s = e.citations.map((c) => tree.get<Source>(c.source)!).filter((x) => x.cited);
      assert.equal(s.length, 1, kind);
      return s[0]!;
    };
    assert.deepEqual(at("BIRT").notes.map((n) => n.text), ["DA, sig. 1, sn. 052", "Z cizího rodokmenu, neověřeno:\nDatum narození: 26. prosinec 1743\nDítě: Matěj"]);
    assert.deepEqual(at("DEAT").notes.map((n) => n.text), ["DA, sig. 2, sn. 14"]);
    assert.deepEqual([at("BIRT").title, at("BIRT").form, at("BIRT").information, at("BIRT").callNumber], ["Matrika Horní Lhota", "authored", "unknown", undefined]);
    assert.equal(open(w).list("media").length, 0);

    // the person's yes: each image at its source, the portrait in the material at the person, no task of any
    const took = await g.take(said.id);
    assert.equal(took.code, 0, took.out + took.err);
    for (const [kind, file] of [["BIRT", birth], ["DEAT", death], ["MARR", wedding]] as const) {
      const s = at(kind);
      const m = open(w).get<Media>(s.media![0]!)!;
      assert.equal(m.sha, crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"), kind);
      assert.deepEqual(s.clips, [{ media: m.id, region: { x: 0, y: 0, w: 1, h: 1 } }]);
    }
    const person = open(w).list<Person>("person").find((x) => x.names[0]!.given === "Matěj")!;
    const kept = open(w).list<Input>("input").filter((i) => i.cited);
    assert.deepEqual(kept.map((i) => [i.name, i.title, i.persons, i.state]), [["portret.jpg", "Portrét", [person.id], "new"]]);
    assert.equal(open(w).list<Task>("task").length, tasks);

    // again: nothing doubled, by the command nor by the same file given again
    const before = [open(w).list("source").length, open(w).list("media").length, open(w).list("input").length];
    const again = await w.ok(["input", "files", said.id, "--take", "--json"], { tty: true, answers: [] });
    assert.equal((again.json as { waiting: number }).waiting, 0);
    await w.ok(["intake", path.join(g.dir, "lhotak.ged")]);
    assert.deepEqual([open(w).list("source").length, open(w).list("media").length, open(w).list("input").length], before);
    await w.ok(["check"]);
    // the images and the notes go out: to the app and to any program
    await w.ok(["clips", "--json"]);
    const out = path.join(g.root, "ven.ged");
    await w.ok(["export", "gedcom", "--out", out]);
    const exported = fs.readFileSync(out, "utf8");
    assert.match(exported, /DA, sig\. 1, sn\. 052/u);
    assert.match(exported, /Z cizího rodokmenu, neověřeno/u);
  } finally {
    w.cleanup();
  }
});

test("only a person says yes: an agent, --yes, no terminal and a no read nothing and change nothing; the folders are named in the question", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    await w.ok(["intake", g.ged(paf({ birth: { note: "DA, sig. 1", files: [g.file("a.jpg", jpeg(60))] } }))]);
    const id = open(w).list<Input>("input")[0]!.id;
    const nothing = () => {
      assert.equal(open(w).list("media").length, 0);
      assert.ok(!cited(w)[0]!.media);
    };
    for (const [args, o] of [
      [["--take"], { env: AGENT }],
      [["--take"], { env: AGENT, tty: true, answers: ["a", "a"] }],
      [["--take", "--yes"], { tty: true, answers: ["a"] }],
      [["--take", "--folder", g.photos], { env: AGENT }],
      [["--take"], {}],
    ] as const) {
      const r = await w.run(["input", "files", id, ...args], o as object);
      assert.equal(r.code, 4, r.out + r.err);
      nothing();
    }
    for (const answer of ["", "n"]) {
      const r = await w.run(["input", "files", id, "--take"], { tty: true, answers: [answer], env: { STROM_LANG: "cs" } });
      assert.equal(r.code, 0, r.err);
      assert.ok(r.out.includes(g.photos), r.out);
      assert.match(r.out, /Žádný soubor se nepřečetl/u);
      nothing();
    }
    // the person's yes in a window of the system, also where an agent ran the command
    const window = await w.run(["input", "files", id, "--take"], { env: AGENT, dialog: true });
    assert.equal(window.code, 0, window.out + window.err);
    assert.equal(open(w).list("media").length, 1);
  } finally {
    w.cleanup();
  }
});

test("a family tree nobody can trust: the settings, a key, another research, the shared store, a hidden folder, a server, a link and a text called .jpg never come in", posix, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const secret = "-----BEGIN OPENSSH PRIVATE KEY-----\nlhota\n";
    const key = g.file("id_ed25519", secret, path.join(g.root, "klice"));
    const asImage = g.file("klic.jpg", secret);
    const hidden = g.file("a.jpg", jpeg(50), path.join(g.root, ".skryte"));
    const config = w.env.STROM_CONFIG_DIR!;
    const inConfig = g.file("obraz.jpg", jpeg(51), config);
    const inResearch = g.file("obraz2.jpg", jpeg(52), path.join(w.treeDir("Lhotákovi"), "notes"));
    const inShared = g.file("obraz3.jpg", jpeg(53), path.join(w.home, "shared"));
    const elsewhere = g.file("cizi.jpg", jpeg(54), path.join(g.root, "jinde"));
    const link = path.join(g.photos, "odkaz.jpg");
    fs.symlinkSync(elsewhere, link);
    const linkDir = path.join(g.photos, "slozka");
    fs.symlinkSync(path.join(g.root, "jinde"), linkDir);
    const dots = `${g.photos}/../../${path.relative(g.root, config)}/config.json`;
    const good = g.file("dobry.jpg", jpeg(55));
    const files = [
      path.join(config, "config.json"), key, asImage, hidden, inConfig, inResearch, inShared, link, path.join(linkDir, "cizi.jpg"), dots,
      "//server/share/a.jpg", "\\\\server\\share\\a.jpg", "file://server/share/a.jpg", "/net/server/a.jpg", "/dev/zero", "/dev/fd/0", "https://example.org/a.jpg", g.photos, good,
    ];
    const r = await w.ok(["intake", g.ged(paf({ portrait: files, birth: { note: "x", files } })), "--json"]);
    const input = (r.json as { inputs: { id: string; citations: { notTaken: { urls: number } } }[] }).inputs[0]!;
    assert.equal(input.citations.notTaken.urls, 2);
    const took = await g.take(input.id);
    assert.equal(took.code, 0, took.out + took.err);
    const tree = open(w);
    const sha = crypto.createHash("sha256").update(fs.readFileSync(good)).digest("hex");
    assert.deepEqual(tree.list<Media>("media").map((m) => m.sha), [sha]);
    assert.deepEqual(tree.list<Input>("input").filter((i) => i.cited).map((i) => i.sha), [sha]);
    const why = new Map((took.json as { notRead: { file: string; why: string }[] }).notRead.map((x) => [x.file, x.why]));
    assert.deepEqual([asImage, key, link, path.join(linkDir, "cizi.jpg"), g.photos].map((f) => why.get(f)), ["type", "type", "link", "link", "not-a-file"]);
    for (const f of [inResearch, inShared]) assert.equal(why.get(f), "strom", f);
    // by name in a folder: the same rules, and the folder itself never a hidden one or on a server
    const byName = await g.take(input.id, ["--folder", g.root]);
    assert.equal(byName.code, 0, byName.err);
    const shas = new Set(open(w).list<Media>("media").map((m) => m.sha));
    for (const f of [hidden, inConfig, inResearch, inShared]) assert.ok(!shas.has(crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")), f);
    for (const f of [path.dirname(hidden), "//server/share", "/dev"]) {
      const no = await w.run(["input", "files", input.id, "--take", "--folder", f], { dialog: true });
      assert.equal(no.code, 2, `${f}: ${no.out}${no.err}`);
    }
    // nothing of the secret in the research
    const all = fs.readdirSync(path.join(w.treeDir("Lhotákovi"), "data"), { recursive: true }).map((f) => path.join(w.treeDir("Lhotákovi"), "data", String(f)));
    for (const f of all) if (fs.statSync(f).isFile()) assert.ok(!fs.readFileSync(f, "utf8").includes("PRIVATE KEY"), f);
  } finally {
    w.cleanup();
  }
});

test("paths of Windows on any computer: found by name in the folder given, in the same folders first; two that differ are listed, none guessed; a missing one comes later", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    g.file("N001.JPG", jpeg(60), path.join(g.photos, "narozeni"));
    g.file("n001.jpg", jpeg(61), path.join(g.photos, "umrti"));
    g.file("dva.jpg", jpeg(62), path.join(g.photos, "a"));
    g.file("dva.jpg", jpeg(63), path.join(g.photos, "b"));
    g.file("Žofie.jpg".normalize("NFD"), jpeg(64));
    g.file("listina.pdf", makePdf([{}]));
    const drive = process.platform === "win32" ? "Q" : "F";
    const p = (s: string) => `${drive}:\\foto\\${s}`;
    await w.ok(["intake", g.ged(paf({ birth: { files: [p("narozeni\\n001.jpg")] }, death: { files: [p("dva.jpg"), p("Žofie.jpg"), p("listina.pdf")] }, wedding: { files: [p("neni.jpg")] } }))]);
    const id = open(w).list<Input>("input")[0]!.id;
    if (process.platform !== "win32") {
      const none = await w.run(["input", "files", id, "--take"], { tty: true, answers: ["a"], env: { STROM_LANG: "cs" } });
      assert.equal(none.code, 2);
      assert.match(none.err, /--folder/u);
    }
    const r = await g.take(id, ["--folder", g.photos]);
    assert.equal(r.code, 0, r.out + r.err);
    const said = r.json as { taken: { files: number }; ambiguous: { file: string; paths: string[] }[]; missing: { file: string }[] };
    assert.equal(said.taken.files, 3);
    assert.deepEqual(said.ambiguous.map((a) => [a.file, a.paths.length]), [[p("dva.jpg"), 2]]);
    assert.deepEqual(said.missing.map((m) => m.file), [p("neni.jpg")]);
    assert.ok(open(w).list<Media>("media").some((m) => m.width === 60));
    assert.ok(!open(w).list<Media>("media").some((m) => m.width === 61));
    // the missing one found since, the doubtful one gone from one folder: only they come
    g.file("neni.jpg", jpeg(65));
    fs.rmSync(path.join(g.photos, "b"), { recursive: true });
    const later = await g.take(id, ["--folder", g.photos]);
    assert.equal((later.json as { taken: { files: number } }).taken.files, 2);
    assert.equal(open(w).list("media").length, 5);
  } finally {
    w.cleanup();
  }
});

test("one file at several facts is kept once; two different files of one name each at its own", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const one = g.file("matrika.jpg", jpeg(60));
    const copy = g.file("kopie.jpg", jpeg(60));
    const other = g.file("matrika.jpg", jpeg(61), path.join(g.dir, "jine"));
    await w.ok(["intake", g.ged(paf({ birth: { note: "a", files: [one] }, death: { note: "b", files: [copy, other] }, wedding: { note: "c", files: ["foto/matrika.jpg"] } }))]);
    const r = await g.take(open(w).list<Input>("input")[0]!.id);
    assert.equal(r.code, 0, r.err);
    assert.equal(open(w).list("media").length, 2);
    assert.deepEqual(cited(w).map((s) => s.media!.length).sort(), [1, 1, 2]);
  } finally {
    w.cleanup();
  }
});

test("a research imported by an older strom: said when its file is given again, --notes adds the citations once, a citation taken off or a source deleted stays away", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const file = g.ged(paf({ birth: { note: "DA, sig. 1", text: ["Matěj"] }, death: { note: "DA, sig. 2" } }));
    await w.ok(["intake", file]);
    // as an older strom left it: no sources of the citations
    const tree = open(w);
    tree.withTreeLock(() => {
      const gone = new Set(tree.list<Source>("source").filter((s) => s.cited).map((s) => s.id));
      const people = tree.list<Person>("person").map((p) => ({ ...p, events: p.events.map((e) => ({ ...e, citations: e.citations.filter((c) => !gone.has(c.source)) })) }));
      const sources = tree.list<Source>("source").filter((s) => gone.has(s.id)).map(({ cited: _c, ...s }) => ({ ...s, retracted: { at: s.created, by: "user", reason: "test" } }));
      tree.putMany([...people, ...sources], [], { op: "tree.settle", targets: [], summary: "as an older strom left it" });
      tree.commit("As an older strom left it");
    });
    assert.equal(cited(w).length, 0);
    const again = await w.ok(["intake", file], { env: { STROM_LANG: "cs" } });
    assert.match(again.out, /citace: 2, snímky a dokumenty: 0 → strom input files I0001/u);
    await w.ok(["input", "files", "I0001", "--notes"], { env: AGENT });
    assert.equal(cited(w).length, 2);
    await w.ok(["input", "files", "I0001", "--notes"]);
    assert.equal(cited(w).length, 2);
    await w.ok(["check"]);
    // the person's: one source deleted, one citation taken off its fact — neither comes back
    const [a, b] = cited(w).map((s) => s.id);
    await w.ok(["source", "retract", a!, "--reason", "nepatří sem"], { tty: true, answers: ["a"] });
    const uncite = open(w);
    uncite.withTreeLock(() => {
      const p = uncite.list<Person>("person").find((x) => x.events.some((e) => e.citations.some((c) => c.source === b)))!;
      uncite.putMany([{ ...p, events: p.events.map((e) => ({ ...e, citations: e.citations.filter((c) => c.source !== b) })) }], [], { op: "person.edit", targets: [p.id], summary: "a citation taken off" });
      uncite.commit("A citation taken off");
    });
    await w.ok(["input", "files", "I0001", "--notes"]);
    assert.deepEqual(cited(w).map((s) => s.id), [b]);
    assert.ok(!open(w).list<Person>("person").some((x) => x.events.some((e) => e.citations.some((c) => c.source === b))));
  } finally {
    w.cleanup();
  }
});

test("what of the citations the research does not take is said with its number", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const text = paf({ birth: { note: "a", files: ["https://example.org/a.jpg"] }, more: [] })
      .replace("1 SEX M\n", `1 SEX M\n${["1 SOUR @S1@", "2 NOTE k celé osobě", "2 QUAY 2"].join("\n")}\n`)
      .replace("2 DATE 26 DEC 1743\n", "2 DATE 26 DEC 1743\n")
      .replace("3 NOTE a\n", "3 NOTE a\n3 QUAY 3\n")
      .replace("1 TITL Matrika Horní Lhota\n", "1 TITL Matrika Horní Lhota\n1 OBJE\n2 FILE obalka.jpg\n");
    const r = await w.ok(["intake", g.ged(text)], { env: { STROM_LANG: "cs" } });
    assert.match(r.out, /Ze souboru nepřevzato: 1 citace mimo údaje, 1 soubor přímo u pramenů, 1 soubor na internetové adrese, QUAY ×1/u);
  } finally {
    w.cleanup();
  }
});

test("a pointer to a note and to media with several files; two facts of a kind told apart; a citation at a fact the research no longer has is said, not guessed", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const text = paf({
      more: [
        "0 @I3@ INDI", "1 NAME Иван /Лхотак/", "1 OCCU krejčí", "2 DATE 1801", "2 SOUR @S1@", "3 NOTE @N1@", "3 OBJE @M1@",
        "1 OCCU švec", "2 DATE 1810", "2 SOUR Paměti obce", "3 PAGE s. 12", "3 DATA", "4 DATE 3 MAR 1810", "4 TEXT Иван Лхотак, švec",
        "0 @N1@ NOTE Zapsáno podle opisu,", "1 CONT list 7 \u{1F4DC}", "0 @M1@ OBJE", "1 FILE foto/a.jpg", "1 FILE foto/b.jpg",
      ],
    });
    g.file("a.jpg", jpeg(60));
    g.file("b.jpg", jpeg(61));
    await w.ok(["intake", g.ged(text)]);
    const ivan = () => open(w).list<Person>("person").find((p) => p.names[0]!.given === "Иван")!;
    const of = (value: string) => ivan().events.find((e) => e.value === value)!.citations.map((c) => open(w).get<Source>(c.source)!).filter((s) => s.cited);
    assert.deepEqual(of("krejčí").map((s) => [s.title, s.notes[0]!.text, s.cited!.files!.map((f) => f.file)]), [["Matrika Horní Lhota", "Zapsáno podle opisu,\nlist 7 \u{1F4DC}", ["foto/a.jpg", "foto/b.jpg"]]]);
    assert.deepEqual(of("švec").map((s) => [s.title, s.locator, s.date, s.notes[0]!.text]), [["Paměti obce", "s. 12", "3 MAR 1810", "Z cizího rodokmenu, neověřeno:\nИван Лхотак, švec"]]);
    const r = await g.take("I0001");
    assert.equal((r.json as { taken: { files: number } }).taken.files, 2, r.err);
    // the facts changed since the import in an older research: nothing to go by, said
    const tree = open(w);
    tree.withTreeLock(() => {
      const p = tree.list<Person>("person").find((x) => x.names[0]!.given === "Иван")!;
      const gone = new Set(tree.list<Source>("source").filter((s) => s.cited).map((s) => s.id));
      tree.putMany(
        [{ ...p, events: p.events.map((e) => ({ ...e, value: `${e.value}?`, citations: e.citations.filter((c) => !gone.has(c.source)) })) },
          ...tree.list<Source>("source").filter((s) => gone.has(s.id)).map((s) => ({ ...s, cited: { ...s.cited!, key: `jiny-${s.id}` } }))],
        [], { op: "person.edit", targets: [p.id], summary: "changed" });
      tree.commit("Changed");
    });
    const plan = (await w.ok(["input", "files", "I0001", "--json"])).json as { notes: number; unplaced: unknown[] };
    assert.deepEqual([plan.notes, plan.unplaced], [0, [{ xref: "I3", tag: "OCCU" }, { xref: "I3", tag: "OCCU" }]]);
  } finally {
    w.cleanup();
  }
});

test("to the Strom app and back: the notes and the images of the citations give no change; the living protected keep theirs out of the file", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const long = `Opsáno z knihy. ${"Křest zapsán ve Lhotě. ".repeat(60)}konec opisu`;
    const text = paf({
      birth: { note: "DA, sig. 1, sn. 052", text: ["Datum narození: 26. prosinec 1743"], files: [g.file("a.jpg", jpeg(60))] },
      death: { note: long },
      wedding: { files: [g.file("b.jpg", jpeg(61))] },
      more: ["0 @I9@ INDI", "1 NAME Květa /Lhotáková/", "1 SEX F", "1 BIRT", "2 DATE 5 MAY 2015", ...cite(2, { note: "rodný list Květy Lhotákové", files: [g.file("list.jpg", jpeg(62))] }), "1 OBJE", `2 FILE ${g.file("kveta.jpg", jpeg(63))}`],
    });
    await w.ok(["intake", g.ged(text)]);
    assert.equal((await g.take("I0001")).code, 0);
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.treeDir("Lhotákovi"), encoding: "utf8" }).trim();
    const images = planExcerpts(open(w), path.join(w.home, "shared"), { quality: "normal", for: "all", maxBytes: 50e6 });
    const app = exportGedcom(open(w), { for: "strom", head, origins: true, excerpts: images.of }).text;
    assert.equal(images.report.excerpts, 3);
    const back = g.ged(app.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM"), "zpet.ged");
    const said = (await w.ok(["sync", back, "--json"])).json as { changes?: unknown[]; leads?: unknown[] };
    assert.deepEqual(said.changes ?? [], [], JSON.stringify(said).slice(0, 800));
    const whole = path.join(g.root, "cely.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--out", whole]);
    assert.ok(fs.readFileSync(whole, "utf8").replace(/\r?\n\d CONC /gu, "").includes("konec opisu"));
    for (const mode of ["initials", "omit"]) {
      const out = path.join(g.root, `${mode}.ged`);
      await w.ok(["export", "gedcom", "--living", mode, "--out", out]);
      const file = fs.readFileSync(out, "utf8");
      assert.ok(!/rodný list|Květ|list\.jpg|kveta\.jpg/u.test(file), `${mode}: ${/.*(?:rodný list|Květ|list\.jpg|kveta).*/u.exec(file)?.[0]}`);
      assert.ok(file.includes("DA, sig. 1, sn. 052"));
    }
  } finally {
    w.cleanup();
  }
});

test("through the Strom app itself: the notes and the images come back as they went, nothing to change", { skip: !hasGit || !appSrc() }, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const text = paf({ birth: { note: "DA, sig. 1, sn. 052", text: ["Datum narození: 26. prosinec 1743", "Dítě: Matěj"], files: [g.file("a.jpg", jpeg(60))] }, death: { note: "DA, sig. 2, sn. 14" }, wedding: { files: [g.file("b.jpg", jpeg(61))] } });
    await w.ok(["intake", g.ged(text)]);
    assert.equal((await g.take("I0001")).code, 0);
    const parser = (await appModule<any>("ged-parser.ts"))!;
    const exporter = (await appModule<any>("ged-exporter.ts"))!;
    const root = w.treeDir("Lhotákovi");
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
    const given = buildGed({ root, env: w.env, head, version: "3.43.0", links: [], budgetMs: 60_000 }).bytes.toString("utf8");
    const data = parser.convertToStrom(parser.parseGedcom(given)).data;
    const birth = (Object.values(data.sources) as { note?: string; excerpts?: unknown[] }[]).find((x) => x.note?.includes("sn. 052"))!;
    assert.match(birth.note!, /DA, sig\. 1, sn\. 052\nZ cizího rodokmenu, neověřeno:\nDatum narození: 26\. prosinec 1743\nDítě: Matěj$/u);
    assert.equal(birth.excerpts?.length, 1);
    const research = { id: /^1 _STROM_TREE (.+)$/mu.exec(given)![1]!.trim(), head, appTree: "treeA" };
    const back = async (name: string) => (await w.ok(["sync", g.ged(exporter.exportToGedcom(data, "Lhotákovi", { research, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content, name), "--json"])).json as { changes: unknown[] };
    assert.deepEqual((await back("zpet.ged")).changes, []);
  } finally {
    w.cleanup();
  }
});

test("the menu: a family tree added there offers its files; Enter at the folders reads nothing, the person's yes takes them in", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const ged = g.ged(paf({ birth: { note: "DA, sig. 1", files: [g.file("a.jpg", jpeg(60))] }, death: { files: ["Q:\\foto\\b.jpg"] } }));
    g.file("b.jpg", jpeg(61), path.join(g.dir, "moje fotky"));
    const at = { tty: true, env: { STROM_LANG: "cs" } };
    // add · material · files · the ged · not sorted by the agent · take the files · their folder · the consent · back · end
    const no = await w.ok([], { ...at, answers: ["4", "1", "1", `"${ged}"`, "n", "", path.join(g.dir, "moje fotky"), "", "0", "0"] });
    assert.match(no.out, /Žádný soubor se nepřečetl/u);
    assert.equal(open(w).list("media").length, 0);
    assert.equal(cited(w).length, 2);
    // what waits is taken in later by the command: the person's yes to both folders
    const yes = await w.ok(["input", "files", "I0001", "--take", "--folder", path.join(g.dir, "moje fotky")], { ...at, answers: ["a"] });
    assert.ok(yes.out.includes(g.photos) && yes.out.includes("moje fotky"), yes.out);
    assert.equal(open(w).list("media").length, 2);
  } finally {
    w.cleanup();
  }
});

test("thousands of images make no tasks and no work of the reader: clips and transcripts leave them", opts, async () => {
  const g = await new Given().ready();
  const { w } = g;
  try {
    const people = Array.from({ length: 300 }, (_, i) => {
      const f = g.file(`s${i}.jpg`, jpeg(8 + i));
      return [`0 @X${i}@ INDI`, `1 NAME Osoba${i} /Lhotáková/`, "1 BIRT", `2 DATE ${1600 + i}`, ...cite(2, { note: `sn. ${i}`, files: [f] }), "1 OBJE", `2 FILE ${f}`];
    }).flat();
    await w.ok(["intake", g.ged(paf({ more: people }))]);
    const before = open(w).list("task").length;
    const r = await g.take("I0001");
    assert.equal((r.json as { taken: { files: number } }).taken.files, 300, r.err);
    assert.equal(open(w).list("task").length, before);
    assert.equal(open(w).list("media").length, 300);
    for (const cmd of ["clips", "transcripts"]) {
      const said = await w.ok([cmd, "--dry-run", "--json"]);
      assert.ok(!JSON.stringify(said.json).includes("S0002"), `${cmd}: ${said.out.slice(0, 300)}`);
    }
  } finally {
    w.cleanup();
  }
});
