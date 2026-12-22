// strom recordset pages through the book's connector (1221): a connector that can `locate` straight through strom says
// where each image of the book is — the page the archive's viewer opens it at — in one run, no browser, no agent. The
// images it fetched before were registered with the download of their file (ARON's /api/aron/referencedfiles/…, a
// download path of strom's list of archives, no page): such an address is no known page, a source whose WWW is it links
// its book, and strom fixes image-pages gives it the image's page from the list (way: list) — the person's source never,
// undo puts all back. A link of the book's viewer the list does not have (the file of the scan, the viewer shows image 1
// for it) is set right too. Refused, nothing written: a page off the book's own path. Made-up names and ids only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, fakeConnector, readJsonFile } from "../helpers.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const scans = path.join(import.meta.dirname, "..", "fixtures", "images");

const SITE = "https://aron.vychodoceskearchivy.cz";
const BOOK_ID = "0a1b2c3d-1111-4222-8333-444455556666";
const BOOK = `${SITE}/apu/${BOOK_ID}`;
const DAO = "0a1b2c3d-dddd-4ddd-8ddd-000000000001";
const id = (kind: string, n: number) => `0a1b2c3d-${kind}-4000-8000-${String(n).padStart(12, "0")}`;
const tile = (n: number) => `${BOOK}/dao/${DAO}/file/${id("eeee", n)}`;
const download = (n: number) => `${SITE}/api/aron/referencedfiles/${id("ffff", n)}`;
const IMAGES = 6;

/** A connector of ARON's shape: its fetch gives the download of each image's file (as before), its locate the viewer's page. */
async function aronLike(w: World, name: string, pageOf: string): Promise<void> {
  const dir = await fakeConnector(w, name);
  const manifest = readJsonFile(path.join(dir, "connector.json"));
  fs.writeFileSync(path.join(dir, "connector.json"), JSON.stringify({ ...manifest, hosts: [new URL(SITE).hostname], can: ["find", "list", "fetch", "locate"] }, null, 2));
  for (const n of [1, 2, 3]) fs.copyFileSync(path.join(scans, `s000${n}.jpg`), path.join(dir, `scan${n}.jpg`));
  fs.writeFileSync(
    path.join(dir, "connector.ts"),
    `import fs from "node:fs";
import path from "node:path";
import { book, done, image, located, request } from "./sdk.ts";
const SITE = ${JSON.stringify(SITE)};
const id = (kind, n) => "0a1b2c3d-" + kind + "-4000-8000-" + String(n).padStart(12, "0");
const req = await request();
if (req.cmd === "list") book({ id: req.book, title: "Lhota N 1800-1830", images: ${IMAGES}, url: SITE + "/apu/" + req.book });
else if (req.cmd === "fetch") {
  for (const n of req.images) {
    const file = "s" + n + ".jpg";
    fs.copyFileSync(path.join(import.meta.dirname, "scan" + n + ".jpg"), path.join(process.env.STROM_CONNECTOR_WORKDIR, file));
    image(n, file, SITE + "/api/aron/referencedfiles/" + id("ffff", n));
  }
} else if (req.cmd === "locate") {
  for (const n of req.images) located(n, SITE + "/api/aron/referencedfiles/" + id("ffff", n), ${pageOf});
}
done();
`,
  );
}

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

async function research(w: World, connector: string) {
  await w.ok(["recordset", "add", "Lhota N 1800–1830", "--kinds", "birth", "--access", "online-free", "--url", BOOK]); // B0001
  await w.ok(["fetch", connector, BOOK_ID, "--images", "1-3", "--recordset", "B0001"], AGENT);
  const add = (title: string, ...rest: string[]) => w.ok(["source", "add", title, "--kind", "birth", "--recordset", "B1", ...rest], AGENT);
  await add("Narození Jiřího Lhotáka 1812", "--image", "2"); // S0001: no address of its own, its image's the download
  await add("Narození Anny Lhotákové 1815", "--image", "3", "--url", download(3)); // S0002: the download as its own
  await add("Narození Marie Lhotákové 1818", "--image", "5", "--url", `${BOOK}/dao/${DAO}/file/${id("ffff", 5)}`); // S0003: the scan's file in the viewer: image 1 shown
  await add("Narození Václava Lhotáka 1820", "--image", "6", "--url", BOOK); // S0004: the book's address
  await w.ok(["source", "add", "Narození Zdislavy Lhotákové 1814", "--kind", "birth", "--recordset", "B1", "--image", "4", "--url", BOOK]); // S0005: the person's
}

test("strom recordset pages through the connector: the list of the viewer's pages in one run, the sources' pages from it, the person's kept, undo", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await aronLike(w, "aron-lhota", `SITE + "/apu/" + req.book + "/dao/${DAO}/file/" + id("eeee", n)`);
    await research(w, "aron-lhota");
    assert.equal((await w.ok(["media", "show", "M2", "--json"])).json.media.url, download(2), "the fetch registered the download of the file");
    assert.deepEqual((await w.ok(["fixes", "show", "image-pages", "--json"])).json.items, [], "the download is no page: nothing certain yet");

    const wanted = await w.ok(["recordset", "pages", "--json"]);
    assert.deepEqual(
      wanted.json.connector.map((b: { id: string; sources: string[] }) => [b.id, b.sources]),
      [["B0001", ["S0001", "S0002", "S0004"]]],
      "a link of the book's viewer is the book's only once its list says it is no image's page",
    );
    assert.deepEqual(wanted.json.books, [], "no agent needed for it");
    assert.match((await w.ok(["recordset", "pages", "--lang", "cs"])).out, /strom recordset pages --connector/u);
    const tasks = await w.ok(["recordset", "pages", "--tasks", "--json"]);
    assert.deepEqual(tasks.json.made, [], "no instruction for the agent of a book its connector lists");

    const dry = await w.ok(["--dry-run", "recordset", "pages", "B1", "--json"]);
    assert.equal(dry.json.dryRun, true);
    assert.equal((await w.ok(["recordset", "show", "B1", "--json"])).json.recordset.imagePages, undefined);

    const all = await w.ok(["recordset", "pages", "--connector", "--json"], AGENT);
    assert.deepEqual(all.json.done.map((d: { recordset: string; written: boolean; fixable: number }) => [d.recordset, d.written, d.fixable]), [["B0001", true, 4]]);
    assert.match(all.err, /^B0001 1\/1 · 6 images$/mu, "a line after each book, on stderr: a run over many says where it is");
    assert.doesNotMatch(all.out, /1\/1/u, "the result as it was");
    const book = (await w.ok(["recordset", "show", "B1", "--json"])).json.recordset;
    assert.equal(book.images, IMAGES, "the count from the connector's list of the book");
    assert.equal(book.imagePages.connector, "aron-lhota");
    assert.equal(book.imagePages.images, IMAGES);
    assert.equal(book.imagePages.page, BOOK);
    assert.deepEqual(book.imagePages.runs, [{ from: 1, to: IMAGES, at: `${BOOK}/dao/${DAO}/file/0a1b2c3d-eeee-4000-8000-{n:12}` }], "pages that differ in the image's number: one run");
    // the same again: nothing waits; one book: noted already
    assert.match((await w.ok(["recordset", "pages", "--connector"], AGENT)).out, /No book waits/u);
    assert.match((await w.ok(["recordset", "pages", "B1"], AGENT)).out, /noted already/u);

    // the file for the Strom app links each image's page already, before the fix
    const www = await wwwOf(w);
    assert.equal(www.get("S0001"), tile(2));
    assert.equal(www.get("S0002"), tile(3));
    assert.equal(www.get("S0005"), tile(4), "the person's source too: an address said, nothing written");

    const fixes = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(
      fixes.json.items.map((i: { source: string; to: string; way: string }) => [i.source, i.to, i.way]),
      [
        ["S0001", tile(2), "list"],
        ["S0002", tile(3), "list"],
        ["S0003", tile(5), "list"],
        ["S0004", tile(6), "list"],
      ],
    );
    assert.match((await w.ok(["fixes", "run", "image-pages", "--lang", "en"], { tty: true, answers: ["1"] })).out, /Set right: 4 sources in 4 records\./u);
    assert.equal((await w.ok(["source", "show", "S1", "--json"])).json.source.url, tile(2));
    assert.equal((await w.ok(["source", "show", "S3", "--json"])).json.source.url, tile(5));
    assert.equal((await w.ok(["source", "show", "S5", "--json"])).json.source.url, BOOK, "the person's source as it was");
    await w.ok(["fixes", "undo", "image-pages", "--lang", "en"], { tty: true });
    assert.equal((await w.ok(["source", "show", "S1", "--json"])).json.source.url, undefined);
    assert.equal((await w.ok(["source", "show", "S2", "--json"])).json.source.url, download(3));
    assert.equal((await w.ok(["source", "show", "S3", "--json"])).json.source.url, `${BOOK}/dao/${DAO}/file/${id("ffff", 5)}`);
    assert.equal((await w.ok(["source", "show", "S4", "--json"])).json.source.url, BOOK);
  } finally {
    w.cleanup();
  }
});

test("strom recordset pages through the connector: a page off the book's path — nothing written", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await aronLike(w, "aron-lhota", `n === 4 ? SITE + "/apu/0a1b2c3d-9999-4999-8999-999999999999/dao/x/file/y" : SITE + "/apu/" + req.book + "/dao/${DAO}/file/" + id("eeee", n)`);
    await research(w, "aron-lhota");
    const r = await w.run(["recordset", "pages", "B1"], AGENT);
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out + r.err, /no page of each image on the book's own path/u);
    assert.equal((await w.run(["recordset", "pages", "B1", "--json"], AGENT)).json.why, "list");
    assert.equal((await w.ok(["recordset", "show", "B1", "--json"])).json.recordset.imagePages, undefined);
    // the bulk run says it and goes on (no other book here): no list
    const all = await w.run(["recordset", "pages", "--connector", "--json"], AGENT);
    assert.equal(all.code, 1);
    assert.deepEqual(all.json.failed, [{ recordset: "B0001", why: "list" }]);
  } finally {
    w.cleanup();
  }
});
