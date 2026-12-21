// The page of the image an entry is on (1221): told only when certain — the image's own page, one address between the
// book's known pages, beyond them the archive's own shape of file names (strom's list: imageFileTimes) every known page
// follows; never a book whose known pages are not one address or are shifted from that shape. Made-up books only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { linksBook, pageOfImage, sameAddress, type KnownPage } from "../../src/core/imagepages.ts";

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
