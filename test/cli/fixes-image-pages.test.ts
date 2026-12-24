// strom fixes image-pages (1221): a source of a scan linking its book at the archive, not the image its entry is on —
// the Strom app opened the book's first image. A page told only when certain (the image's own page, between the book's
// known pages, the archive's shape beyond them); the person's own source, no image number, no page of the book known
// left and said; set right on a person's word alone (one commit), undone exactly; strom check warns of those set right,
// tells the rest as a lead only; a source written now with its book's address is said, never refused. Nothing fetched:
// the known pages are the book's images registered with their page, in the shape the portal gives. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { applyImagePages, imagePagesDone, undoImagePages } from "../../src/core/imagepagefix.ts";
import type { Source } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const scans = path.join(import.meta.dirname, "..", "fixtures", "images");

// a made-up book and call number at a portal whose file names are the image × 10 (strom's list of archives)
const BOOK = "https://www.mza.cz/actapublica/matrika/detail/4711";
const page = (n: number) => `${BOOK}?image=216000010-000247-003389-000000-017254-000000-VR-B04711-${String(n * 10).padStart(5, "0")}.jp2`;
const OTHER = "https://www.mza.cz/actapublica/matrika/detail/4712";

const commits = (w: World) => Number(execFileSync("git", ["-C", w.cwd, "rev-list", "--count", "HEAD"], { encoding: "utf8" }).trim());
const subject = (w: World) => execFileSync("git", ["-C", w.cwd, "log", "-1", "--format=%s"], { encoding: "utf8" }).trim();

/** A book with two images saved with their page (30, 50) and one with the book's address (60), another with none; sources an agent wrote, one the person did. */
async function research(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["recordset", "add", "Lhota N 1800–1830", "--kinds", "birth", "--access", "online-free", "--url", BOOK]); // B0001
  await w.ok(["recordset", "add", "Prouzalov N 1800–1830", "--kinds", "birth", "--access", "online-free", "--url", OTHER]); // B0002
  await w.ok(["media", "add", path.join(scans, "s0001.jpg"), "--recordset", "B1", "--image", "30", "--url", page(30)]);
  await w.ok(["media", "add", path.join(scans, "s0002.jpg"), "--recordset", "B1", "--image", "50", "--url", page(50)]);
  // an image registered with the book's address (where the images come from): no image's page, the book's sources still found
  await w.ok(["media", "add", path.join(scans, "s0003.jpg"), "--recordset", "B1", "--image", "60", "--url", BOOK]);
  const add = (title: string, ...rest: string[]) => w.ok(["source", "add", title, "--kind", "birth", "--recordset", ...rest], AGENT);
  await add("Narození Jiřího Lhotáka 1812", "B1", "--image", "40", "--url", BOOK); // S0001: between
  await add("Narození Anny Lhotákové 1815", "B1", "--image", "70", "--url", BOOK); // S0002: the archive's shape
  await add("Narození Josefa Lhotáka 1810", "B1", "--image", "30", "--url", `${BOOK}/`); // S0003: the image's own page
  await add("Narození Marie Lhotákové 1818", "B1", "--url", BOOK); // S0004: no image number
  await add("Narození Václava Prouzala 1820", "B2", "--image", "12", "--url", OTHER); // S0005: no page of the book known
  await w.ok(["source", "add", "Narození Zdislavy Lhotákové 1814", "--kind", "birth", "--recordset", "B1", "--image", "35", "--url", BOOK]); // S0006: the person's
  await add("Narození Jana Lhotáka 1816", "B1", "--image", "45", "--url", page(45)); // S0007: an image's page already
}

test("strom fixes image-pages: the pages told only when certain, nothing without the person, set right in one commit, undone exactly", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const j = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.equal(j.json.remedy, "rewrite");
    assert.equal(j.json.paid, false);
    assert.equal(j.json.state, "pending");
    assert.deepEqual(
      j.json.items.map((i: { source: string; image: number; to: string; way: string }) => [i.source, i.image, i.to, i.way]),
      [
        ["S0001", 40, page(40), "between"],
        ["S0002", 70, page(70), "shape"],
        ["S0003", 30, page(30), "own"],
      ],
    );
    assert.deepEqual(
      j.json.left.map((l: { source: string; why: string }) => [l.source, l.why]),
      [
        ["S0004", "number"],
        ["S0005", "pages"],
        ["S0006", "user"],
      ],
      "S0007 links its image already: not found",
    );
    const show = await w.ok(["fixes", "show", "image-pages", "--lang", "en"]);
    assert.match(show.out, /S0001 · Narození Jiřího Lhotáka 1812: image 40 → https:\/\/www\.mza\.cz\/\S+-00400\.jp2 \(between the book's known pages\)/u);
    assert.match(show.out, /S0006 · Narození Zdislavy Lhotákové 1814: image 35 — the user's own source; stays as it is/u);
    assert.match((await w.ok(["fixes", "show", "image-pages", "--lang", "cs"])).out, /S0004 · Narození Marie Lhotákové 1818: bez čísla snímku; zůstává, jak je/u);

    // strom check: those set right a warning, the rest a lead only, the person's own not at all
    const check = await w.run(["check", "--json"]);
    const findings = check.json.findings as { level: string; code: string; count?: number; hint?: string }[];
    assert.deepEqual(findings.filter((f) => f.code === "image-pages").map((f) => [f.level, f.count, f.hint]), [["warn", 3, "strom fixes show image-pages"]]);
    assert.deepEqual(findings.filter((f) => f.code === "book-address").map((f) => [f.level, f.count]), [["info", 2]]);

    // never without the person
    for (const env of [{ CLAUDECODE: "1" }, { STROM_NONINTERACTIVE: "1" }] as Record<string, string>[])
      assert.equal((await w.run(["fixes", "run", "image-pages"], { env })).code, 4, JSON.stringify(env));

    const n0 = commits(w);
    const r = await w.ok(["fixes", "run", "image-pages", "--lang", "en"], { tty: true, answers: ["1"] });
    assert.match(r.out, /Set right: 3 sources in 3 records\./u);
    assert.equal(commits(w), n0 + 1, "one commit");
    assert.equal(subject(w), "Fix image-pages: 3 sources link the page of the image their entry is on instead of the book, in 3 records");
    const url = async (id: string) => (await w.ok(["source", "show", id, "--json"])).json.source.url as string;
    assert.equal(await url("S1"), page(40));
    assert.equal(await url("S2"), page(70));
    assert.equal(await url("S3"), page(30));
    assert.equal(await url("S6"), BOOK, "the person's own source untouched");
    assert.equal(await url("S4"), BOOK);
    assert.equal((await w.run(["verify", "--json"])).code, 0, "sealed");
    const again = await w.ok(["fixes", "show", "image-pages", "--json"]);
    assert.deepEqual(again.json.items, [], "idempotent");
    assert.equal(again.json.state, "fixed");
    const after = (await w.run(["check", "--json"])).json.findings as { code: string }[];
    assert.ok(!after.some((f) => f.code === "image-pages"), "no warning left");

    // undo: the person's alone; one changed since is left
    assert.equal((await w.run(["fixes", "undo", "image-pages"], AGENT)).code, 4);
    await w.ok(["source", "edit", "S2", "--url", page(71), "--reason", "the image's page as the viewer shows it"], AGENT);
    const n1 = commits(w);
    const u = await w.ok(["fixes", "undo", "image-pages", "--lang", "en"], { tty: true });
    assert.match(u.out, /The book's address back: 2 sources · 1 changed since, left as it is/u);
    assert.equal(commits(w), n1 + 1);
    assert.equal(await url("S1"), BOOK);
    assert.equal(await url("S3"), `${BOOK}/`, "the address as it was, to the letter");
    assert.equal(await url("S2"), page(71));
    assert.match((await w.ok(["fixes", "undo", "image-pages", "--lang", "en"], { tty: true })).out, /Nothing to put back/u);
  } finally {
    w.cleanup();
  }
});

test("strom source add|edit with the book's address: said with the image's page when known, never refused; in an archive the fix is set right", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const a = await w.ok(["source", "add", "Narození Petra Lhotáka 1819", "--kind", "birth", "--recordset", "B1", "--image", "44", "--url", BOOK], AGENT);
    assert.match(a.out, new RegExp(`S0008 links the book at the archive, not the image its entry is on — the image's page: strom source edit S0008 --url "${page(44).replace(/[.?*+()[\]]/gu, "\\$&")}"`, "u"));
    const aj = await w.ok(["source", "show", "S8", "--json"]);
    assert.equal(aj.json.source.url, BOOK, "written as given");
    const e = await w.ok(["source", "edit", "S4", "--url", BOOK, "--reason", "the archive's address", "--json"], AGENT);
    assert.deepEqual(e.json.bookLink, {}, "no image number: no page to tell");
    assert.match((await w.ok(["source", "edit", "S4", "--image", "33", "--reason", "the image as the viewer shows it"], AGENT)).out, /the image's page: strom source edit S0004 --url "\S+-00330\.jp2"/u);
    const ok = await w.ok(["source", "edit", "S4", "--url", page(33), "--reason", "the image's page"], AGENT);
    assert.doesNotMatch(ok.out, /links the book/u);

    // in an archive: shown and set right, nothing of an agent
    await w.ok(["mode", "archive"], { tty: true, answers: ["y"] });
    const show = await w.ok(["fixes", "show", "image-pages", "--lang", "en"]);
    assert.doesNotMatch(show.out, /agent|\bAI\b|Claude|Codex|\bmodel/i);
    const r = await w.ok(["fixes", "run", "image-pages", "--lang", "en"], { tty: true, answers: ["1"] });
    assert.doesNotMatch(r.out, /agent|\bAI\b|Claude|Codex|\bmodel/i);
    assert.equal((await w.ok(["source", "show", "S8", "--json"])).json.source.url, page(44));
  } finally {
    w.cleanup();
  }
});

// 1222: 19 sources of a real research, set right in two rounds, came back only to the first round's page — what the fix
// kept emptied, the address they had was only in the history
test("undone after two rounds over the same source: the address before the first of them, none of its own too; one changed between them back to what the later found, one changed after left", opts, async () => {
  const w = new World();
  try {
    await research(w);
    const tree = Tree.open(w.cwd, w.env);
    const url = (id: string) => tree.get<Source>(id)!.url;
    const fix = (source: string, from: string | undefined, to: string) => ({ source, title: source, image: 1, ...(from ? { from } : {}), to, way: "shape" as const });
    const round = (...items: ReturnType<typeof fix>[]) => assert.equal(tree.withTreeLock(() => applyImagePages(tree, items, "1.45.0")).changed, items.length);
    const set = (id: string, to: string | undefined) => {
      const { url: _u, ...s } = tree.get<Source>(id)!;
      tree.withTreeLock(() => tree.putMany([{ ...s, ...(to ? { url: to } : {}) } as Source], [], { op: "source.edit", targets: [id], summary: `${id} url` }));
    };
    set("S0005", undefined);
    round(fix("S0001", BOOK, page(4)), fix("S0002", BOOK, page(7)), fix("S0003", `${BOOK}/`, page(3)), fix("S0005", undefined, page(1)));
    set("S0002", page(8)); // somebody's own address between the two
    round(fix("S0001", page(4), page(40)), fix("S0002", page(8), page(70)), fix("S0003", page(3), page(30)), fix("S0005", page(1), page(12)));
    set("S0003", page(31)); // and after them
    const u = tree.withTreeLock(() => undoImagePages(tree));
    assert.deepEqual([u.restored, u.records, u.left], [3, 3, 1]);
    assert.deepEqual([url("S0001"), url("S0002"), url("S0003"), url("S0005")], [BOOK, page(8), page(31), undefined]);
    assert.deepEqual(imagePagesDone(tree), []);
  } finally {
    w.cleanup();
  }
});
