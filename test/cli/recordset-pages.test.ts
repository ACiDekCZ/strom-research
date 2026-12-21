// strom recordset pages (1221): a book's list of images noted once from its own page at the archive in the agent's
// browser — strom's script run on a page of the real MZA shape (CreateSeadragon([addresses], [file names], …)) answers
// the line to run; strom keeps the runs on the book, each image's address the book's own and the archive's shape from
// strom's list (never an address given), so strom fixes image-pages gives the sources linking the book their image's
// page (way: list). Refused, nothing written: a gap, a name that is no file name, an archive strom does not know, a
// count or a registered page that differs, another list over one noted. Without a book: the books that need it, those
// that cannot have one, the cost; --tasks the person's instructions (a book named once). Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const scans = path.join(import.meta.dirname, "..", "fixtures", "images");

// a made-up book at a portal whose file names are the image × 10, and its page as the portal gives it
const BOOK = "https://www.mza.cz/actapublica/matrika/detail/4711";
const FILE = (n: number) => `216000010-000247-003389-000000-017254-000000-VR-B04711-${String(n * 10).padStart(5, "0")}.jp2`;
const page = (n: number) => `${BOOK}?image=${FILE(n)}`;
const IMAGES = 312;
const OTHER = "https://archiv.example.org/kniha/9";

/** The scripts of the book's page as the portal writes them: its viewer set up with every image's address and file name. */
function bookPage(names: string[]): { src: string; textContent: string }[] {
  const tiles = names.map((n) => `/iip-srv/iipsrv.fcgi/1700000000/0123456789abcdef?Deepzoom=/srv/LUN1/4711/${n}.dzi`);
  return [
    { src: "/js/jquery.js", textContent: "" },
    { src: "", textContent: 'var lang = ["cs", "en"];' },
    { src: "", textContent: `$(function () {\n  CreateSeadragon(${JSON.stringify(tiles)}, ${JSON.stringify(names)}, ${JSON.stringify(names.map((_, i) => (i % 7 ? 0 : 1)))}, 0);\n});` },
  ];
}

/** strom's script run in a tab of that page: what it answers. */
function runScript(script: string, scripts: { src: string; textContent: string }[]): string {
  const g = globalThis as { document?: unknown };
  const was = g.document;
  g.document = { scripts };
  try {
    return (0, eval)(script) as string;
  } finally {
    g.document = was;
  }
}

/** The line the script answered, as the agent's shell gives it to strom. */
function argsOf(line: string): string[] {
  const m = /^strom (recordset pages B\d+)((?: --names "[^"]+")+)$/u.exec(line);
  assert.ok(m, line);
  return [...m[1]!.split(" "), ...[...m[2]!.matchAll(/--names "([^"]+)"/gu)].flatMap((n) => ["--names", n[1]!])];
}

async function research(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["recordset", "add", "Lhota N 1800–1830", "--kinds", "birth", "--access", "online-free", "--url", BOOK]); // B0001
  await w.ok(["recordset", "add", "Prouzalov N 1800–1830", "--kinds", "birth", "--access", "online-free", "--url", OTHER]); // B0002
  const add = (title: string, ...rest: string[]) => w.ok(["source", "add", title, "--kind", "birth", "--recordset", ...rest], AGENT);
  await add("Narození Jiřího Lhotáka 1812", "B1", "--image", "40", "--url", BOOK); // S0001
  await add("Narození Anny Lhotákové 1815", "B1", "--image", "312", "--url", BOOK); // S0002
  await add("Narození Marie Lhotákové 1818", "B1", "--url", BOOK); // S0003: no image number
  await add("Narození Václava Prouzala 1820", "B2", "--image", "12", "--url", OTHER); // S0004: an archive strom knows no shape of
  await w.ok(["source", "add", "Narození Zdislavy Lhotákové 1814", "--kind", "birth", "--recordset", "B1", "--image", "35", "--url", BOOK]); // S0005: the person's
}

test("strom recordset pages: the books that need a list, the script on the book's page, the list kept, the sources' pages from it", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const before = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(before.json.items, [], "no page of an image of B0001 known: nothing certain yet");

    const list = await w.ok(["recordset", "pages", "--json"]);
    assert.deepEqual(
      list.json.books.map((b: { id: string; sources: string[] }) => [b.id, b.sources]),
      [["B0001", ["S0001", "S0002"]]],
      "the person's own source and one without an image number want no list",
    );
    assert.deepEqual(list.json.cannot.map((b: { id: string; why: string; host: string }) => [b.id, b.why, b.host]), [["B0002", "archive", "archiv.example.org"]]);
    assert.deepEqual(list.json.estimate.books, 1);
    assert.deepEqual(list.json.estimate.sessions, 1);
    const cs = await w.ok(["recordset", "pages", "--lang", "cs"]);
    assert.match(cs.out, /1 kniha, jejichž seznam snímků by dal 2 pramenům stránku snímku se zápisem:/u);
    assert.match(cs.out, /B0002 · Prouzalov N 1800–1830: jak archiv\.example\.org pojmenovává stránku jednoho snímku, seznam archivů stromu neuvádí/u);
    assert.match(cs.out, /Cena: agent otevře jednu stránku každé knihy tempem člověka \(1 stránka, nic dalšího se nečte\) – 1 sezení, asi \d+ min, asi \$\d+\.\d\d \(odhad\)/u);
    assert.match(cs.out, /strom recordset pages --tasks/u);

    // the agent: the book's page, the script, the line
    const way = await w.ok(["recordset", "pages", "B1", "--json"], AGENT);
    assert.equal(way.json.page, BOOK);
    const wayText = await w.ok(["recordset", "pages", "B1"], AGENT);
    assert.match(wayText.out, /open that page in the browser/u);
    assert.match(wayText.out, /passed by the person, never by you/u);
    const names = Array.from({ length: IMAGES }, (_, i) => FILE(i + 1));
    const answer = runScript(way.json.script, bookPage(names));
    assert.equal(answer, `strom recordset pages B0001 --names "1-${IMAGES} 216000010-000247-003389-000000-017254-000000-VR-B04711-{n*10:5}.jp2"`);
    assert.match(runScript(way.json.script, [{ src: "", textContent: "altcha()" }]), /^strom: no list of the book's images on this page/u, "the check still open: nothing to record");

    // a gap, a name that is no file name, the book of an archive strom does not know: refused, nothing written
    for (const bad of [
      ["recordset", "pages", "B1", "--names", "1-10 a-{n:3}.jp2", "--names", "12-312 a-{n:3}.jp2"],
      ["recordset", "pages", "B1", "--names", "1-312 ../evil/{n}.jp2"],
      ["recordset", "pages", "B1", "--names", "1-312 x?y={n}.jp2"],
      ["recordset", "pages", "B1", "--names", "1-312 x.jp2"],
      ["recordset", "pages", "B2", "--names", "1-312 x-{n}.jp2"],
    ]) {
      const r = await w.run(bad, AGENT);
      assert.notEqual(r.code, 0, bad.join(" "));
    }
    assert.equal((await w.ok(["recordset", "show", "B1", "--json"])).json.recordset.imagePages, undefined);

    const noted = await w.ok([...argsOf(answer), "--json"], AGENT);
    assert.equal(noted.json.written, true);
    assert.equal(noted.json.fixable, 2);
    assert.equal(noted.json.noted.images, IMAGES);
    assert.equal(noted.json.noted.runs[0].at, `${BOOK}?image=216000010-000247-003389-000000-017254-000000-VR-B04711-{n*10:5}.jp2`);
    assert.equal(noted.json.noted.page, BOOK);
    // the same again: nothing written; another one: refused
    assert.equal((await w.ok([...argsOf(answer), "--json"], AGENT)).json.written, false);
    assert.notEqual((await w.run(["recordset", "pages", "B1", "--names", `1-${IMAGES} other-{n:4}.jp2`], AGENT)).code, 0);

    const fixes = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(
      fixes.json.items.map((i: { source: string; to: string; way: string }) => [i.source, i.to, i.way]),
      [
        ["S0001", page(40), "list"],
        ["S0002", page(312), "list"],
      ],
    );
    assert.match((await w.ok(["fixes", "show", "image-pages", "--lang", "cs"])).out, /S0001 · Narození Jiřího Lhotáka 1812: snímek 40 → \S+-00400\.jp2 \(ze seznamu snímků knihy\)/u);
    assert.deepEqual((await w.ok(["recordset", "pages", "--json"])).json.books, [], "the book has its list: wanted no more");
    assert.match((await w.ok(["fixes", "run", "image-pages", "--lang", "en"], { tty: true, answers: ["1"] })).out, /Set right: 2 sources in 2 records\./u);
    assert.equal((await w.ok(["source", "show", "S1", "--json"])).json.source.url, page(40));
  } finally {
    w.cleanup();
  }
});

test("strom recordset pages: a registered page that differs refuses the list, a count that differs is said; --tasks the person's instructions, a book named once", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const line = ["recordset", "pages", "B1", "--names", `1-${IMAGES} 216000010-000247-003389-000000-017254-000000-VR-B04711-{n*10:5}.jp2`];
    // an image registered with its own page that the list gives otherwise (the viewer's numbers not the images')
    await w.ok(["media", "add", path.join(scans, "s0001.jpg"), "--recordset", "B1", "--image", "30", "--url", page(31)]);
    const differ = await w.run(line, AGENT);
    assert.notEqual(differ.code, 0);
    assert.match(differ.err + differ.out, /the list gives other pages than its images registered with their page \(image 30: /u);
    assert.equal((await w.ok(["recordset", "show", "B1", "--json"])).json.recordset.imagePages, undefined, "nothing written");
    // another book whose count strom had otherwise (an agent's, from wherever): the list kept, the difference said
    await w.ok(["recordset", "add", "Lhota O 1800–1830", "--kinds", "marriage", "--access", "online-free", "--url", `${BOOK}2`, "--images", "134"]); // B0003
    const other = await w.ok(["recordset", "pages", "B3", "--names", "1-131 b-{n*10:5}.jp2"], AGENT);
    assert.match(other.out, /note: strom had 134 images for B0003, its page in the viewer lists 131 — the count left as it is/u);
    assert.equal((await w.ok(["recordset", "show", "B3", "--json"])).json.recordset.images, 134);
    assert.match((await w.ok(["recordset", "show", "B3"])).out, /image pages 131 images in 1 run, noted from its page/u);

    // the person's instructions: one for the book, not again
    const made = await w.ok(["recordset", "pages", "--tasks", "--json"]);
    assert.equal(made.json.made.length, 1);
    assert.deepEqual(made.json.books, ["B0001"]);
    const task = (await w.ok(["task", "show", made.json.made[0], "--json"])).json.task;
    assert.equal(task.origin, "instruction");
    assert.match(task.instruction.text, /\nstrom recordset pages B0001 — Lhota N 1800–1830$/u);
    const again = await w.ok(["recordset", "pages", "--tasks", "--json"]);
    assert.deepEqual(again.json.made, []);
    assert.deepEqual(again.json.tasks, made.json.made);
    const shown = await w.ok(["recordset", "pages", "--lang", "en"]);
    assert.match(shown.out, new RegExp(`B0001 · Lhota N 1800–1830: 2 sources · in the instruction ${made.json.made[0]}`, "u"));
    assert.match(shown.out, new RegExp(`Started with: strom run --task ${made.json.made[0]}`, "u"));
  } finally {
    w.cleanup();
  }
});

test("other archives (1221): a book whose image's page follows from its address needs no list (way address); MZA's /aron/ and a Wikimedia file want none", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const SOA = "https://ebadatelna.soapraha.cz/d/4711/1";
    const PDF = "https://content.landesarchiv-berlin.de/labsa/pdf/P_Rep_999_1900.pdf";
    const ARON = "https://www.mza.cz/aron/apu/00000000-0000-4000-8000-000000004711";
    const FILE = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent("Lhota_kaple_Ž.jpg")}`;
    const book = (title: string, url: string) => w.ok(["recordset", "add", title, "--kinds", "birth", "--access", "online-free", "--url", url]);
    await book("Lhota N 1800–1830", SOA); // B0001
    await book("Lhota Namensverzeichnis 1900", PDF); // B0002
    await book("Lhota N 1830–1860", ARON); // B0003: MZA's ARON viewer, another shape than Acta Publica's
    await book("Lhota, kaple", FILE); // B0004: a file of its own, no book
    const add = (title: string, ...rest: string[]) => w.ok(["source", "add", title, "--kind", "birth", "--recordset", ...rest], AGENT);
    await add("Narození Jiřího Lhotáka 1812", "B1", "--image", "83", "--url", SOA); // S0001
    await add("Narození Anny Lhotákové 1801", "B1", "--image", "1", "--url", SOA); // S0002: the book's address is its image's page
    await add("Index Lhoták 1900", "B2", "--image", "210", "--url", PDF); // S0003
    await add("Narození Václava Lhotáka 1840", "B3", "--image", "12", "--url", ARON); // S0004
    await add("Kaple v Lhotě", "B4", "--image", "1", "--url", FILE); // S0005

    const fixes = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(
      fixes.json.items.map((i: { source: string; to: string; way: string }) => [i.source, i.to, i.way]),
      [
        ["S0001", "https://ebadatelna.soapraha.cz/d/4711/83", "address"],
        ["S0003", `${PDF}#page=210`, "address"],
      ],
    );
    assert.deepEqual(fixes.json.left.map((l: { source: string; why: string }) => [l.source, l.why]), [["S0004", "pages"]], "S0002 and S0005 link their image already");
    assert.match((await w.ok(["fixes", "show", "image-pages", "--lang", "cs"])).out, /S0001 · Narození Jiřího Lhotáka 1812: snímek 83 → https:\/\/ebadatelna\.soapraha\.cz\/d\/4711\/83 \(z adresy knihy, jak archiv uvádí odkaz na snímek\)/u);

    // MZA's /aron/ is not Acta Publica: no list strom can keep, no cost counted; the Wikimedia file not at all
    const list = await w.ok(["recordset", "pages", "--json"]);
    assert.deepEqual(list.json.books, []);
    assert.deepEqual(list.json.cannot.map((b: { id: string; why: string; host: string }) => [b.id, b.why, b.host]), [["B0003", "archive", "www.mza.cz"]]);
    assert.equal(list.json.estimate.books, 0);
    const refused = await w.run(["recordset", "pages", "B3", "--names", "1-20 a-{n}.jp2"], AGENT);
    assert.notEqual(refused.code, 0);
    assert.match(refused.err + refused.out, /strom does not know how www\.mza\.cz names the page of one image/u);
    const check = (await w.run(["check", "--json"])).json.findings as { code: string; count?: number }[];
    assert.deepEqual(check.filter((f) => f.code === "book-address").map((f) => f.count), [1], "only S0004 (MZA's ARON) a lead");

    assert.match((await w.ok(["fixes", "run", "image-pages", "--lang", "en"], { tty: true, answers: ["1"] })).out, /Set right: 2 sources in 2 records\./u);
    assert.equal((await w.ok(["source", "show", "S1", "--json"])).json.source.url, "https://ebadatelna.soapraha.cz/d/4711/83");
  } finally {
    w.cleanup();
  }
});
