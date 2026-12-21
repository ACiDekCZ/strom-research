// A book's list of images (strom recordset pages, 1221): strom's script folds the file names the book's page lists
// into runs with a mark where the number goes (the real MZA shape: …-B04711-00010.jp2 for image 1), the runs the agent
// gives are held (one after another from 1, a file name with one mark, any script, NFC), the page of an image comes
// from the list before any other way, and the archive's shape of an image's page comes from strom's list alone.
// Made-up books only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { bookGroups, listEstimate, listPageOf, pagesScript, parseNames } from "../../src/core/imagelist.ts";
import { pageFromList, pageOfImage } from "../../src/core/imagepages.ts";
import { imagePageOf } from "../../src/core/knownterms.ts";
import type { ImagePages } from "../../src/core/model.ts";

const BOOK = "https://www.mza.cz/actapublica/matrika/detail/4711";
const FILE = (file: number) => `216000010-000247-003389-000000-017254-000000-VR-B04711-${String(file).padStart(5, "0")}.jp2`;
const MARKED = (mark: string) => `216000010-000247-003389-000000-017254-000000-VR-B04711-${mark}.jp2`;

/** strom's script in a tab whose page's scripts these are: what it answers. */
function answer(...scripts: string[]): string {
  const g = globalThis as { document?: unknown };
  const was = g.document;
  g.document = { scripts: scripts.map((textContent) => ({ src: "", textContent })) };
  try {
    return (0, eval)(pagesScript("B0007")) as string;
  } finally {
    g.document = was;
  }
}
const viewer = (names: string[]) => `CreateSeadragon(${JSON.stringify(names.map((n) => `/iip-srv/iipsrv.fcgi/1/ab?Deepzoom=/srv/LUN1/4711/${n}.dzi`))}, ${JSON.stringify(names)}, [], 0);`;

test("the script: the viewer's file names folded into runs, the image × 10 and its width kept; odd names alone", () => {
  const names = Array.from({ length: 312 }, (_, i) => FILE((i + 1) * 10));
  assert.equal(answer('var x = ["a.png"];', viewer(names)), `strom recordset pages B0007 --names "1-312 ${MARKED("{n*10:5}")}"`);
  // a book whose first image is a cover of its own, then the pages shifted by ten
  const shifted = ["obal.jp2", ...Array.from({ length: 5 }, (_, i) => FILE((i + 2) * 10 + 10))];
  assert.equal(answer(viewer(shifted)), `strom recordset pages B0007 --names "1 obal.jp2" --names "2-6 ${MARKED("{n*10+10:5}")}"`);
  // a name inserted between: alone, and the run goes on after it
  assert.equal(
    answer(viewer(["x-0010.jp2", "x-0020.jp2", "x-0025a.jp2", "x-0030.jp2", "x-0040.jp2"])),
    'strom recordset pages B0007 --names "1-2 x-{n*10:4}.jp2" --names "3 x-0025a.jp2" --names "4-5 x-{n*10-10:4}.jp2"',
  );
  // numbers without leading zeros: no width; a non-Latin name and one decomposed (NFD) pass as they are
  assert.equal(answer(viewer(["снимок-1.jpg", "снимок-2.jpg", "снимок-3.jpg"])), 'strom recordset pages B0007 --names "1-3 снимок-{n}.jpg"');
  assert.match(answer(viewer(["Lhota\u030C-1.jpg", "Lhota\u030C-2.jpg"])), /--names "1-2 Lhota\u030C-\{n\}\.jpg"/u);
  // no list of file names (the check still open, another page): nothing to record
  assert.match(answer("altcha.solve()", 'var a = ["x.js", "y.js"];'), /^strom: no list of the book's images on this page/u);
  // names a script carries that are no file name (a path, a query) are no list
  assert.match(answer(viewer(["../a/1.jp2", "../a/2.jp2"])), /^strom: no list/u);
});

test("the runs given: one after another from 1, a file name with one mark, in NFC", () => {
  assert.deepEqual(parseNames(["1-312 a-{n*10:5}.jp2"]), [{ from: 1, to: 312, name: "a-{n*10:5}.jp2" }]);
  assert.deepEqual(parseNames(["2-5 a-{n}.jp2", "1 obal.jp2"]).map((r) => r.from), [1, 2], "in any order");
  const nfd = parseNames(["1-2 Lhota\u030C-{n}.jpg"])[0]!.name;
  assert.equal(nfd, "Lhotǎ-{n}.jpg");
  assert.equal(nfd, nfd.normalize("NFC"));
  assert.deepEqual(parseNames(["1-3 снимок-{n}.jpg"])[0]!.name, "снимок-{n}.jpg");
  for (const bad of [
    ["2-5 a-{n}.jp2"], // not from 1
    ["1-3 a-{n}.jp2", "3-5 a-{n}.jp2"], // image 3 twice
    ["1-3 a-{n}.jp2", "5-6 a-{n}.jp2"], // a gap
    ["1-3 a.jp2"], // a run with no mark
    ["1-3 a/{n}.jp2"], // a path
    ["1-3 a?b={n}"], // a query
    ["1-3 a-{n}-{n}.jp2"], // two marks
    ["1-3 a-{n-5}.jp2"], // a number below 0
    ["1-3"], // no name
    [],
  ])
    assert.throws(() => parseNames(bad), /\S/u, JSON.stringify(bad));
  assert.throws(() => parseNames(["1-20001 a-{n}.jp2"]), /at most 20000/u);
  assert.throws(() => parseNames(Array.from({ length: 501 }, (_, i) => `${i + 1} a${i}.jp2`)), /at most 500/u);
});

test("the page of an image from the list, before the shape; the archive's shape only from strom's list", () => {
  const list: ImagePages = {
    runs: [
      { from: 1, to: 1, at: `${BOOK}?image=obal.jp2` },
      { from: 2, to: 6, at: `${BOOK}?image=${MARKED("{n*10+10:5}")}` },
    ],
    images: 6,
    page: BOOK,
    at: "2026-12-21T10:00:00Z",
    by: "N0001",
  };
  assert.equal(pageFromList(list, 1), `${BOOK}?image=obal.jp2`);
  assert.equal(pageFromList(list, 3), `${BOOK}?image=${FILE(40)}`);
  assert.equal(pageFromList(list, 7), undefined);
  assert.deepEqual(pageOfImage(3, [], { imagePages: list }), { url: `${BOOK}?image=${FILE(40)}`, way: "list" });
  assert.deepEqual(pageOfImage(3, [{ n: 3, url: `${BOOK}?image=own.jp2` }], { imagePages: list }), { url: `${BOOK}?image=own.jp2`, way: "own" }, "an image's own page first");
  assert.deepEqual(pageOfImage(9, [], { imagePages: list }), { why: "pages" });

  assert.equal(imagePageOf("www.mza.cz", "/actapublica/matrika/detail/4711"), "?image={name}");
  // MZA's ARON viewer (/aron/) names its images otherwise: imagePage holds for Acta Publica only (imagePaths)
  assert.equal(imagePageOf("www.mza.cz", "/aron/apu/00000000-0000-4000-8000-000000004711"), undefined);
  assert.equal(imagePageOf("www.mza.cz"), undefined);
  assert.deepEqual(listPageOf({ url: "https://www.mza.cz/aron/apu/00000000-0000-4000-8000-000000004711" }), { why: "archive", host: "www.mza.cz" });
  assert.equal(imagePageOf("archiv.example.org"), undefined);
  assert.deepEqual(listPageOf({ url: `${BOOK}/?x=1` }), { base: BOOK, shape: "?image={name}", host: "www.mza.cz" });
  assert.deepEqual(listPageOf({ url: "https://archiv.example.org/kniha/9" }), { why: "archive", host: "archiv.example.org" });
  assert.deepEqual(listPageOf({}), { why: "address" });
  assert.deepEqual(listPageOf({ url: "http://127.0.0.1/kniha" }), { why: "address" });
});

test("instructions of ten books each; the estimate grows with the books", () => {
  assert.deepEqual(bookGroups(Array.from({ length: 23 }, (_, i) => i)).map((g) => g.length), [10, 10, 3]);
  assert.deepEqual(bookGroups([]), []);
  const one = listEstimate(1);
  const many = listEstimate(135);
  assert.equal(one.sessions, 1);
  assert.equal(many.sessions, 14);
  assert.equal(many.pages, 135);
  assert.ok(Number(many.usd) > Number(one.usd) && many.minutes > one.minutes);
});
