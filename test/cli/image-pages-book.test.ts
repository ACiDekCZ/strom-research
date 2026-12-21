// A source of no address of its own whose book is at an archive (1221): the Strom app got the book's address (its
// image registered with the book's address, or none) and opened the book's first image. strom fixes image-pages gives
// it its image's page (the book's list of images, the archive's address of an image), the image's number also from
// its locator ("sn. 250 vlevo"; "s. 128" is a page, no image); the person's own left, undone exactly (the address
// taken off again); strom source add|edit with the book and its image and no --url write the image's page; the file
// for the Strom app links the image's page where strom knows it, even before the fix. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const scans = path.join(import.meta.dirname, "..", "fixtures", "images");

// a made-up MZA book (file names the image × 10) and a made-up book of SOA Praha (the image's page from the book's address)
const BOOK = "https://www.mza.cz/actapublica/matrika/detail/4711";
const FILE = (n: number) => `216000010-000247-003389-000000-017254-000000-VR-B04711-${String(n * 10).padStart(5, "0")}.jp2`;
const page = (n: number) => `${BOOK}?image=${FILE(n)}`;
const SOA = "https://ebadatelna.soapraha.cz/d/4711/1";
const soa = (n: number) => `https://ebadatelna.soapraha.cz/d/4711/${n}`;

/** The WWW of each source in the file for the Strom app. */
async function wwwOf(w: World): Promise<Map<string, string>> {
  const out = path.join(w.dir, "app.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out]);
  const map = new Map<string, string>();
  let at: string | undefined;
  for (const line of fs.readFileSync(out, "utf8").split(/\r?\n/u)) {
    const head = /^0 @(S\d+)@ SOUR/u.exec(line);
    if (head) at = head[1];
    else if (line.startsWith("0 ")) at = undefined;
    else if (at && line.startsWith("1 WWW ")) map.set(at, line.slice(6));
  }
  return map;
}

/**
 * Two books whose image's pages strom does not know yet (MZA: no list; SOA Praha: no address), their sources written
 * then with no address: on an image registered with the book's address, by the image's number, by the locator alone.
 */
async function research(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["recordset", "add", "Lhota N+O+Z 1732–1784", "--kinds", "birth,burial", "--access", "online-free", "--url", BOOK, "--images", "312"]); // B0001
  await w.ok(["recordset", "add", "Lhota N 1800–1830", "--kinds", "birth", "--access", "online-free"]); // B0002: its address later
  await w.ok(["media", "add", path.join(scans, "base420.jpg"), "--recordset", "B1", "--image", "250", "--url", BOOK]); // M0001: the book's address
  const add = (title: string, ...rest: string[]) => w.ok(["source", "add", title, "--kind", "burial", "--recordset", ...rest], AGENT);
  await add("Úmrtí Veroniky Lhotákové 1773", "B1", "--media", "M1", "--locator", "sn. 250 vlevo, poslední zápis"); // S0001: its image at the book's address
  await add("Úmrtí Jiřího Lhotáka 1770", "B1", "--locator", "sn. 140 vpravo, třetí zápis"); // S0002
  await add("Úmrtí Anny Lhotákové 1771", "B1", "--locator", "s. 18, pátý zápis, sn. 86"); // S0003
  await add("Úmrtí Josefa Lhotáka 1772", "B1", "--locator", "s. 37 č. 10, sn. 19 vpravo"); // S0004
  await add("Úmrtí Marie Lhotákové 1774", "B1", "--locator", "sn. s0173 L"); // S0005
  await add("Úmrtí Václava Lhotáka 1775", "B1", "--locator", "s. 128"); // S0006: a page, no image
  await w.ok(["source", "add", "Úmrtí Zdislavy Lhotákové 1776", "--kind", "burial", "--recordset", "B1", "--locator", "sn. 90 vlevo"]); // S0007: the person's
  await w.ok(["source", "add", "Narození Petra Lhotáka 1801", "--kind", "birth", "--recordset", "B2", "--image", "83"], AGENT); // S0008
  await w.ok(["source", "add", "Narození Jana Lhotáka 1802", "--kind", "birth", "--recordset", "B2", "--image", "84", "--url", soa(84)], AGENT); // S0009: its image's page
}

/** The list of the book's images as the agent notes it from the book's page (strom recordset pages). */
const LIST = ["recordset", "pages", "B1", "--names", `1-312 ${FILE(1).replace("-00010.jp2", "-{n*10:5}.jp2")}`];

test("sources of no address of their own: their image's page from the book's list and the archive's address, the locator's image; the person's left; undone exactly", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const none = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(none.json.items, [], "no page of an image known yet");
    assert.deepEqual(
      none.json.left.map((l: { source: string; image?: number; why: string }) => [l.source, l.image ?? null, l.why]),
      [
        ["S0001", 250, "pages"],
        ["S0002", 140, "pages"],
        ["S0003", 86, "pages"],
        ["S0004", 19, "pages"],
        ["S0005", 173, "pages"],
        ["S0006", null, "number"],
        ["S0007", 90, "user"],
      ],
      "S0008: its book has no address; S0009 links its image",
    );
    assert.deepEqual((await w.ok(["recordset", "pages", "--json"])).json.books.map((b: { id: string; sources: string[] }) => [b.id, b.sources]), [["B0001", ["S0001", "S0002", "S0003", "S0004", "S0005"]]]);

    await w.ok(LIST, AGENT);
    await w.ok(["recordset", "edit", "B2", "--url", SOA]);
    const j = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(
      j.json.items.map((i: { source: string; image: number; from?: string; to: string; way: string }) => [i.source, i.image, i.from ?? null, i.to, i.way]),
      [
        ["S0001", 250, null, page(250), "list"],
        ["S0002", 140, null, page(140), "list"],
        ["S0003", 86, null, page(86), "list"],
        ["S0004", 19, null, page(19), "list"],
        ["S0005", 173, null, page(173), "list"],
        ["S0008", 83, null, soa(83), "address"],
      ],
    );
    assert.deepEqual(
      j.json.left.map((l: { source: string; why: string }) => [l.source, l.why]),
      [
        ["S0006", "number"],
        ["S0007", "user"],
      ],
    );
    const check = (await w.run(["check", "--json"])).json.findings as { code: string; level: string; count?: number }[];
    assert.deepEqual(check.filter((f) => f.code === "image-pages").map((f) => [f.level, f.count]), [["warn", 6]]);

    const r = await w.ok(["fixes", "run", "image-pages", "--lang", "en"], { tty: true, answers: ["1"] });
    assert.match(r.out, /Set right: 6 sources in 6 records\./u);
    const show = async (id: string) => (await w.ok(["source", "show", id, "--json"])).json.source as { url?: string };
    assert.equal((await show("S1")).url, page(250));
    assert.equal((await show("S5")).url, page(173));
    assert.equal((await show("S8")).url, soa(83));
    assert.equal((await show("S6")).url, undefined, "a page is no image");
    assert.equal((await show("S7")).url, undefined, "the person's own source untouched");
    assert.equal((await w.run(["verify", "--json"])).code, 0, "sealed");
    assert.deepEqual((await w.ok(["fixes", "show", "image-pages", "--json"])).json.items, [], "idempotent");

    // undone: the address taken off again, to the letter; one changed since left
    await w.ok(["source", "edit", "S2", "--url", page(141), "--reason", "the image's page as the viewer shows it"], AGENT);
    const u = await w.ok(["fixes", "undo", "image-pages", "--lang", "en"], { tty: true });
    assert.match(u.out, /5 sources · 1 changed since, left as it is/u);
    assert.equal((await show("S1")).url, undefined);
    assert.equal((await show("S8")).url, undefined);
    assert.equal((await show("S2")).url, page(141));
    assert.ok(!("url" in (await show("S3"))), "no address of its own again, not an empty one");
  } finally {
    w.cleanup();
  }
});

test("the file for the Strom app links the image's page strom knows, never the book's before the source's own; strom source add|edit write it", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const before = await wwwOf(w);
    assert.equal(before.get("S0001"), BOOK, "nothing known: the book's address as before");
    assert.equal(before.get("S0002"), undefined);

    await w.ok(LIST, AGENT);
    await w.ok(["recordset", "edit", "B2", "--url", SOA]);
    const now = await wwwOf(w);
    assert.equal(now.get("S0001"), page(250), "its image at the book's address: the image's page, before the fix");
    assert.equal(now.get("S0002"), page(140), "no image: the image its locator names");
    assert.equal(now.get("S0008"), soa(83));
    assert.equal(now.get("S0009"), soa(84));
    assert.equal(now.get("S0006"), undefined, "a page is no image");

    // written now with its book and image, no --url: the image's page is its address
    const a = await w.ok(["source", "add", "Úmrtí Kateřiny Lhotákové 1777", "--kind", "burial", "--recordset", "B1", "--locator", "sn. 251 vpravo", "--json"], AGENT);
    assert.equal(a.json.source.url, page(251));
    const at = await w.ok(["source", "add", "Narození Kateřiny Lhotákové 1803", "--kind", "birth", "--recordset", "B2", "--image", "90"], AGENT);
    assert.match(at.out, /S0011 url: the page of image 90 in the archive's viewer \(its book's address alone opens the book's first image\): https:\/\/ebadatelna\.soapraha\.cz\/d\/4711\/90/u);
    // an address given is written as given; an edit giving the image fills an empty one, never one given
    assert.equal((await w.ok(["source", "add", "Narození Josefa Lhotáka 1804", "--kind", "birth", "--recordset", "B2", "--image", "91", "--url", soa(92), "--json"], AGENT)).json.source.url, soa(92));
    const e = await w.ok(["source", "edit", "S6", "--image", "64", "--json"], AGENT);
    assert.equal(e.json.source.url, page(64));
    assert.equal((await w.ok(["source", "edit", "S9", "--image", "85", "--reason", "the next image", "--json"], AGENT)).json.source.url, soa(84));
    assert.equal((await w.run(["verify", "--json"])).code, 0);
  } finally {
    w.cleanup();
  }
});
