// The page of the image an entry is on (1221): told only when certain — the image's own page, one address between the
// book's known pages, beyond them the archive's own shape of file names (strom's list: imageFileTimes) every known page
// follows; never a book whose known pages are not one address or are shifted from that shape. Made-up books only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { filePage, imageAtPage, imageOfSource, linksBook, pageOfImage, sameAddress, type KnownPage } from "../../src/core/imagepages.ts";
import type { Source } from "../../src/core/model.ts";
import type { Tree } from "../../src/core/tree.ts";

// a portal whose file names are the image × 10 (strom's list says so of its host), a made-up book and call number
const BOOK = "https://www.mza.cz/actapublica/matrika/detail/4711";
const page = (n: number, file = n * 10) => `${BOOK}?image=216000010-000247-003389-000000-017254-000000-VR-B04711-${String(file).padStart(5, "0")}.jp2`;
const known = (...ns: number[]): KnownPage[] => ns.map((n) => ({ n, url: page(n) }));

test("the image's own page; between known pages one address; beyond them the archive's shape, within the book's count", () => {
  assert.deepEqual(pageOfImage(30, known(30, 50)), { url: page(30), way: "own" });
  assert.deepEqual(pageOfImage(40, known(30, 50)), { url: page(40), way: "between" });
  assert.deepEqual(pageOfImage(70, known(30, 50)), { url: page(70), way: "shape" });
  assert.deepEqual(pageOfImage(2, known(30)), { url: page(2), way: "shape" }, "one known page following the shape is enough");
  assert.deepEqual(pageOfImage(120, known(30, 50), { images: 100 }), { why: "outside" }, "past the book's count");
  assert.deepEqual(pageOfImage(0, known(30, 50)), { why: "outside" });
  assert.deepEqual(pageOfImage(7, []), { why: "pages" });
});

test("a book shifted from the archive's shape (image 30 on …-00310.jp2): between still, beyond never", () => {
  const shifted: KnownPage[] = [30, 50].map((n) => ({ n, url: page(n, n * 10 + 10) }));
  assert.deepEqual(pageOfImage(40, shifted), { url: page(40, 410), way: "between" });
  assert.deepEqual(pageOfImage(70, shifted), { why: "outside" });
  assert.deepEqual(pageOfImage(10, shifted), { why: "outside" });
});

test("known pages not one address: two images of one number, two numbers on one page, no mark fitting them all", () => {
  assert.deepEqual(pageOfImage(30, [{ n: 30, url: page(30) }, { n: 30, url: page(31) }]), { why: "differ" });
  assert.deepEqual(pageOfImage(40, [{ n: 30, url: page(30) }, { n: 31, url: page(30) }, { n: 50, url: page(50) }]), { why: "differ" });
  assert.deepEqual(pageOfImage(40, [{ n: 30, url: page(30) }, { n: 50, url: `${BOOK}?image=other-name-00500.jp2` }]), { why: "differ" });
});

test("a portal strom's list says nothing of: between known pages only, never beyond them", () => {
  const other = (n: number) => `https://archiv-lhota.example/kniha/12/snimek/${n}`;
  const pages: KnownPage[] = [3, 9].map((n) => ({ n, url: other(n) }));
  assert.deepEqual(pageOfImage(5, pages), { url: other(5), way: "between" });
  assert.deepEqual(pageOfImage(12, pages), { why: "outside" });
});

test("linksBook: the book's own address, or one its images' pages go on from — never an image's page; sameAddress", () => {
  assert.equal(linksBook({ url: BOOK } as never, { url: BOOK } as never, []), true);
  assert.equal(linksBook({ url: `${BOOK}/` } as never, undefined, known(30)), true, "the address the pages go on from");
  assert.equal(linksBook({ url: page(30) } as never, { url: BOOK } as never, known(30)), false, "a known image's page");
  assert.equal(linksBook({ url: "https://archiv-lhota.example/jinde" } as never, { url: BOOK } as never, known(30)), false);
  assert.equal(linksBook({} as never, { url: BOOK } as never, []), false);
  assert.ok(sameAddress(BOOK, `${BOOK}/`));
  assert.ok(!sameAddress(BOOK, `${BOOK}?image=x`));
});

// 1221 (other archives): the page of image n after the book's address alone, as strom's list gives the archive's shape
// of it (imageAt) — made-up books at hosts whose shape the list gives
const SOA = "https://ebadatelna.soapraha.cz/d/4711/1";
const DIGI = "https://digi.ceskearchivy.cz/4711";
const PDF = "https://content.landesarchiv-berlin.de/labsa/pdf/P_Rep_999_1900.pdf";

test("imageAtPage: the archive's page of image n from the book's address, with or without its image's part", () => {
  assert.equal(imageAtPage(SOA, 83), "https://ebadatelna.soapraha.cz/d/4711/83");
  assert.equal(imageAtPage("https://ebadatelna.soapraha.cz/d/4711", 83), "https://ebadatelna.soapraha.cz/d/4711/83");
  assert.equal(imageAtPage("https://ebadatelna.soapraha.cz/d/4711/12/", 3), "https://ebadatelna.soapraha.cz/d/4711/3");
  assert.equal(imageAtPage(DIGI, 254), "https://digi.ceskearchivy.cz/4711/254");
  assert.equal(imageAtPage(`${DIGI}/7`, 9), "https://digi.ceskearchivy.cz/4711/9");
  assert.equal(imageAtPage(PDF, 210), `${PDF}#page=210`);
  assert.equal(imageAtPage(`${PDF}#page=3`, 33), `${PDF}#page=33`);
  // a file name in any script, as the address carries it (percent-encoded), kept as it is
  const cyr = `https://content.landesarchiv-berlin.de/labsa/pdf/${encodeURIComponent("Лхота_Ž.pdf")}`;
  assert.equal(imageAtPage(cyr, 5), `${cyr}#page=5`);
  assert.equal(imageAtPage(`https://content.landesarchiv-berlin.de/labsa/pdf/${"Lhota\u030C"}.pdf`, 5), `https://content.landesarchiv-berlin.de/labsa/pdf/${encodeURIComponent("Lhota\u030C")}.pdf#page=5`);
  // another shape of address, another site, no number: none
  assert.equal(imageAtPage("https://ebadatelna.soapraha.cz/pages/ArchivaliePage/archivalieId/4711", 3), undefined);
  assert.equal(imageAtPage("https://ebadatelna.soapraha.cz/a/4711/2", 3), undefined);
  assert.equal(imageAtPage(`${SOA}?x=1`, 3), undefined);
  assert.equal(imageAtPage("https://digi.ceskearchivy.cz/4711/7/8", 3), undefined);
  assert.equal(imageAtPage("https://archiv-lhota.example/d/4711/1", 3), undefined, "a portal strom's list says nothing of");
  assert.equal(imageAtPage(SOA, 0), undefined);
  assert.equal(imageAtPage(undefined, 3), undefined);
});

test("pageOfImage: from the book's address (way address) after the list, within its count, every known page that address too", () => {
  assert.deepEqual(pageOfImage(83, [], { url: SOA }), { url: "https://ebadatelna.soapraha.cz/d/4711/83", way: "address" });
  assert.deepEqual(pageOfImage(83, [{ n: 80, url: "https://ebadatelna.soapraha.cz/d/4711/80" }], { url: SOA }), { url: "https://ebadatelna.soapraha.cz/d/4711/83", way: "address" });
  assert.deepEqual(pageOfImage(300, [], { url: DIGI, images: 254 }), { why: "pages" }, "past the book's count: not from its address");
  // a known page of the book another address (the viewer counts otherwise): the other ways, never the address
  const shifted = [{ n: 51, url: "https://ebadatelna.soapraha.cz/d/4711/50" }];
  assert.deepEqual(pageOfImage(60, shifted, { url: SOA }), { why: "outside" });
  assert.deepEqual(pageOfImage(51, shifted, { url: SOA }), { url: "https://ebadatelna.soapraha.cz/d/4711/50", way: "own" });
  // the book's list first
  const list = { runs: [{ from: 1, to: 9, at: "https://ebadatelna.soapraha.cz/d/4711/x{n}" }], images: 9, page: SOA, at: "2026-12-21T10:00:00.000Z", by: "agent" };
  assert.equal((pageOfImage(3, [], { url: SOA, imagePages: list }) as { way: string }).way, "list");
});

test("a Wikimedia file is no book: a source linking it links its image already (filePage)", () => {
  const file = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent("Lhota_kaple_Ž.jpg")}`;
  assert.equal(filePage(file), true);
  assert.equal(filePage("https://commons.wikimedia.org/wiki/Category:Lhota"), false);
  assert.equal(filePage(SOA), false);
  assert.equal(linksBook({ url: file } as never, { url: file } as never, []), false);
});

test("the image an entry is on from its locator alone (1221): the one image it names, never a page; any accent, decomposed, another script", () => {
  const none = { get: () => undefined } as unknown as Tree;
  const n = (locator: string, image?: string) => imageOfSource(none, { id: "S1", type: "source", locator, ...(image ? { image } : {}) } as Source)?.n;
  assert.equal(n("sn. 250 vlevo, poslední zápis"), 250);
  assert.equal(n("sn. 140 vpravo, třetí zápis"), 140);
  assert.equal(n("s. 18, pátý zápis, sn. 86"), 86);
  assert.equal(n("s. 18, pátý zápis, sn. 86".normalize("NFD")), 86);
  assert.equal(n("s. 37 č. 10, sn. 19 vpravo"), 19);
  assert.equal(n("sn. s0173 L"), 173);
  assert.equal(n("Snímek 63 vpravo"), 63);
  assert.equal(n("snímky 57–58"), undefined, "no word strom knows of several images");
  assert.equal(n("s. 128"), undefined, "a page, no image");
  assert.equal(n("pag. 128, č. 4"), undefined);
  assert.equal(n("sn. 202 P, 226 P; jiná kniha sn. 6 P"), undefined, "two images named: which one?");
  assert.equal(n("стр. 12, запись 3"), undefined, "another script, no image word");
  assert.equal(n("sn. 250 vlevo", "251"), 251, "its own --image first");
});
