// A book of an archive whose address in the research is only a catalogue's entry on another site (B100, core/catalogs.ts):
// the question of that site is the site's own in What waits, never under the book's archive; a site that is certainly
// only a catalogue is not asked to be opened — a task for the agent to find the books' addresses at their archive is
// offered; what is not certain stays the question it was; nothing is allowed by any of it. No request leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, fakeConnector, hasGit, pluginDir, readJsonFile } from "../helpers.ts";
import { humanClock } from "../../src/cli/human.ts";
import { archiveLevel, archivesFile } from "../../src/core/terms.ts";
import { floorNotes } from "../../src/core/floor.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import type { RecordSet, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
humanClock.now = () => Date.UTC(2026, 10, 20, 10, 0);
after(() => {
  humanClock.now = undefined;
});

const SITE = "katalog.example.org";
const OWN = "https://ustredni.example/";
const JPEG = Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=", "base64");
const tree = (w: World) => Tree.open(w.cwd, w.env);
const shared = (w: World) => path.join(w.home, "shared");
const waits = (w: World) => waitingFor(tree(w), { shared: shared(w), stories: false }).map((x) => x.item).filter((x) => x.kind === "permission");
type Shown = { id: string; what: string; on: string; group: { key: string; name: string; kind: string }; floor: { catalog?: boolean; books?: string[]; unknown?: boolean } };
const item = (w: World, host = SITE) => waits(w).find((x) => x.id === `floor:${host}`) as unknown as Shown | undefined;
const level = (w: World, host = SITE) => archiveLevel(w.env, { url: `https://${host}/apu/7`, tree: tree(w), readOnly: true }).level;
const settings = (w: World) => (fs.existsSync(archivesFile(w.env)) ? JSON.stringify((readJsonFile(archivesFile(w.env)) as { archives: Record<string, { floor?: string; way?: string }> }).archives) : "{}");
const link = (w: World, answers: string[]) => w.run(["link", "open", `strom-research://archive?tree=${tree(w).config.id}&host=${SITE}`], { tty: true, answers });
/** An older strom's settings: "by hand" kept as its own level of the site. */
function keptByStrom(w: World): void {
  fs.mkdirSync(path.dirname(archivesFile(w.env)), { recursive: true });
  fs.writeFileSync(archivesFile(w.env), JSON.stringify({ archives: { [SITE]: { floor: "manual", floorBy: "strom", floorAt: "2026-11-13T10:00:00.000Z" } }, pending: [] }));
}

/** An archive by hand with a site of its own, two of its books on another site whose terms are not known, one on its own. */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("book-catalog", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["repo", "add", "Ústřední archiv Lhota", "--country", "CZ", "--url", OWN, "--automation", "manual"]); // R0001
    for (const [title, url] of [["Lhota N 1784–1820", `https://${SITE}/apu/7`], ["Lhota O 1784–1830", `https://${SITE}/apu/8`], ["Lhota Z 1784–1835", `${OWN}kniha/3`]] as const)
      await w.ok(["recordset", "add", title, "--repo", "R1", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", url]); // B1–B3
  });
  return w;
}
/** An image of a book of the research, saved by hand from this address (none: the book's own). */
async function image(w: World, book: string, n: number, url?: string): Promise<void> {
  const file = path.join(w.cwd, `snimek-${book}-${n}.jpg`);
  fs.writeFileSync(file, Buffer.concat([JPEG, Buffer.from(`${book}-${n}`)]));
  await w.ok(["media", "add", file, "--recordset", book, "--image", String(n), ...(url ? ["--url", url] : [])]);
}

test("B100: the question of a site only another archive's book holds is that site's, the archive and its book said as why; a site of the archive's own, and an archive with no site given, stay under the archive", opts, async () => {
  const w = await world();
  try {
    const it = item(w)!;
    assert.deepEqual([it.group.key, it.group.name, it.group.kind], [`host:${SITE}`, SITE, "web"]);
    assert.match(it.on, /R0001 \(Ústřední archiv Lhota\) přes jeho knihu B0001 na katalog\.example\.org/u);
    // the archive's address on the same site, or none: the archive's
    for (const url of [`https://www.${SITE}/`, undefined]) {
      const file = path.join(w.cwd, "data", "repositories", "R0001.json");
      const r = readJsonFile(file) as { url?: string };
      if (url) r.url = url;
      else delete r.url;
      fs.writeFileSync(file, JSON.stringify(r, null, 2) + "\n");
      const at = waits(w).find((x) => x.id === `floor:${SITE}`) as unknown as Shown | undefined;
      if (at) assert.equal(at.group.key, "repo:R0001", String(url));
      else assert.ok(url, "the archive's own site: its level is the archive's, nothing to ask");
    }
  } finally {
    w.cleanup();
  }
});

test("B100: not certain — the question as it was, the first two answers the same; the person may say as the last one that the site is only a catalogue: a task, nothing allowed, asked no more while it stands", opts, async () => {
  const w = await world();
  try {
    const it = item(w)!;
    assert.equal(it.what, `${SITE} (${SITE}): strom drží „snímky jen ručně“, i když podmínky archivu nejsou známé`);
    assert.equal(it.floor.catalog, undefined);
    const before = settings(w);
    const zero = (await link(w, ["0", ""])).out;
    assert.match(zero, /\[1\] {2}Ponechat „snímky jen ručně“[^\n]*\n {2}\[2\] {2}Jako každý archiv, jehož podmínky nejsou známé[^\n]*\n {2}\[3\] {2}Web je jen katalog – nechat najít adresy knih/u);
    assert.equal(tree(w).list<Task>("task").length, 0);
    const said = (await link(w, ["3", ""])).out;
    assert.match(said, /✓ Úkol T0001 je ve frontě: adresy knih\. Nic se nepovolilo\./u);
    const t = tree(w).get<Task>("T0001")!;
    assert.deepEqual([t.level, t.origin, t.where, t.subject, t.state], ["locate", "book-address:example.org", ["B0001", "B0002"], [], "open"]);
    assert.equal(settings(w), before, "no level, no permission written");
    assert.equal(level(w), "manual");
    assert.equal(item(w), undefined);
    assert.match((await w.run(["doctor"])).out, /Adresy knih v jejich archivu hledá úkol T0001/u);
  } finally {
    w.cleanup();
  }
});

for (const kept of [false, true])
  test(`B100: certainly a catalogue (${kept ? "a level an older strom kept" : "nothing kept"}) — said of the books by the agent: the task is offered first instead of the question to open the site`, opts, async () => {
    const w = await world();
    if (kept) keptByStrom(w);
    try {
      await w.ok(["recordset", "edit", "B1", "--catalog"]);
      assert.equal(item(w)!.floor.catalog, undefined, "one of the two said only: not certain of the site");
      await w.ok(["recordset", "edit", "B2", "--catalog"]);
      const it = item(w)!;
      assert.deepEqual([it.floor.catalog, it.floor.books], [true, ["B0001", "B0002"]]);
      assert.equal(it.what, `${SITE} (${SITE}): jen katalog bez snímků – doplnit adresy knih v jejich archivu (2)`);
      assert.equal(it.on, "B0001, B0002 · ve výzkumu mají jen adresu záznamu v katalogu");
      assert.equal(it.group.key, `host:${SITE}`);
      assert.match((await w.run(["doctor"])).out, /strom recordset catalog katalog\.example\.org/);
      const before = settings(w);
      const said = (await link(w, ["1", ""])).out;
      assert.match(said, /\[1\] {2}Nechat najít adresy knih[^\n]*\n {2}\[2\] {2}Ponechat[^\n]*\n {2}\[3\] {2}Web má snímky sám/u);
      assert.match(said, /✓ Úkol T0001/u);
      assert.deepEqual([settings(w), level(w), item(w)], [before, "manual", undefined]);
      // the brief says how, and what is not the agent's
      const brief = (await w.ok(["brief", "T1"])).out;
      assert.match(brief, /## How the addresses are found/);
      assert.match(brief, /B0001 [\s\S]*only a catalogue's entry, no images there/);
      assert.match(brief, /strom recordset edit/);
      assert.doesNotMatch(brief, /strom allow/);
      // the addresses found: the site holds nothing, nothing is asked — nobody allowed anything
      await w.ok(["recordset", "edit", "B1", "--url", `${OWN}kniha/1`]);
      await w.ok(["recordset", "edit", "B2", "--url", `${OWN}kniha/2`]);
      await w.ok(["task", "done", "T1", "--result", "Obě adresy nalezeny."]);
      assert.equal(item(w), undefined);
      assert.equal(settings(w), before);
    } finally {
      w.cleanup();
    }
  });

test("B100: read from the research — images of a book from its archive's site, books not online; an image, a list of images, a downloader or a sign-in of that site makes it the question it was", opts, async () => {
  const w = await world();
  try {
    // an image saved by hand with no address of its own has the book's: it says nothing
    await image(w, "B0001", 1);
    assert.equal(item(w)!.floor.catalog, undefined);
    await image(w, "B0001", 2, `${OWN}scan/2.jpg`);
    assert.equal(item(w)!.floor.catalog, true, "its images are with its archive");
    await w.ok(["recordset", "catalog", SITE, "--dry-run"]);
    assert.equal(tree(w).list<Task>("task").length, 0);
    // a downloader of the site
    await fakeConnector(w, "katalog", `https://${SITE}`, { automation: "unknown" }, { confirm: false });
    assert.equal(item(w)!.floor.catalog, undefined);
    fs.rmSync(pluginDir(w, "katalog"), { recursive: true, force: true });
    assert.equal(item(w)!.floor.catalog, true);
    // a book there open only after signing in
    await w.ok(["recordset", "edit", "B2", "--access", "online-login"]);
    assert.equal(item(w)!.floor.catalog, undefined);
    await w.ok(["recordset", "edit", "B2", "--access", "onsite"]);
    assert.equal(item(w)!.floor.catalog, true);
    // an image from the site itself
    await image(w, "B0002", 1, `https://img.${SITE}/scan/1.jpg`);
    assert.equal(item(w)!.floor.catalog, undefined);
    // asked for all the same: the task's brief says where an image of the book came from
    await w.ok(["recordset", "catalog", SITE]);
    assert.match((await w.ok(["brief", "T1"])).out, /B0001: an image of it came from https:\/\/ustredni\.example\/scan\/2\.jpg/);
  } finally {
    w.cleanup();
  }
  const off = await world();
  try {
    await off.ok(["recordset", "edit", "B1", "--access", "onsite"]);
    assert.equal(item(off)!.floor.catalog, undefined);
    await off.ok(["recordset", "edit", "B2", "--access", "request"]);
    assert.equal(item(off)!.floor.catalog, true, "none of them is online");
  } finally {
    off.cleanup();
  }
});

test("B100: --catalog is true of the address it was said of alone; a task that found nothing is not offered again, the question is the person's; a book added since is", opts, async () => {
  const w = await world();
  try {
    await w.ok(["recordset", "edit", "B1", "--catalog"]);
    await w.ok(["recordset", "edit", "B2", "--catalog"]);
    assert.equal(item(w)!.floor.catalog, true);
    await w.ok(["recordset", "edit", "B2", "--url", `https://${SITE}/apu/88`]);
    assert.equal(tree(w).get<RecordSet>("B0002")!.catalog, `https://${SITE}/apu/8`);
    assert.equal(item(w)!.floor.catalog, undefined, "another address: nothing said of it");
    await w.ok(["recordset", "edit", "B2", "--catalog"]);
    // an agent adds the task itself; one at a time
    const first = await w.ok(["recordset", "catalog", `https://${SITE}/apu/7`], { env: { CLAUDECODE: "1" } });
    assert.match(first.out, /T0001[\s\S]*nothing allowed/);
    assert.match((await w.ok(["recordset", "catalog", SITE])).out, /^T0001 already looks for/);
    await w.ok(["task", "done", "T1", "--result", "Archiv žádnou stránku knih nemá."]);
    const it = item(w)!;
    assert.equal(it.floor.catalog, undefined);
    assert.match(it.what, /strom drží „snímky jen ručně“/u);
    assert.doesNotMatch((await link(w, ["0", ""])).out, /\[3\]/, "looked for already: not offered again");
    await w.ok(["recordset", "add", "Lhota N 1821–1850", "--repo", "R1", "--url", `https://${SITE}/apu/9`, "--catalog"]);
    assert.deepEqual(floorNotes(w.env, { tree: tree(w), shared: shared(w) }).find((n) => n.host === SITE)?.books, { books: ["B0004"], catalog: true });
  } finally {
    w.cleanup();
  }
});

test("B100: a book written with an address on another site than its archive's: the agent is told to give the archive's or to say it is a catalogue's; never refused, nothing said where it is right", opts, async () => {
  const w = await world();
  try {
    const added = await w.ok(["recordset", "add", "Lhota N 1821–1850", "--repo", "R1", "--url", `https://${SITE}/apu/9`]);
    assert.match(added.out, /⚠ B0004: its address is on katalog\.example\.org, not on the site of its archive R0001[^\n]*strom recordset edit B0004 --catalog/);
    assert.doesNotMatch((await w.ok(["recordset", "add", "Lhota O 1831–1850", "--repo", "R1", "--url", `${OWN}kniha/5`])).out, /⚠/);
    assert.doesNotMatch((await w.ok(["recordset", "add", "Lhota Z 1836–1850", "--repo", "R1", "--url", `https://${SITE}/apu/10`, "--catalog"])).out, /⚠/);
    assert.match((await w.ok(["recordset", "edit", "B5", "--url", `https://${SITE}/apu/11`])).out, /⚠ B0005/);
    assert.match((await w.ok(["recordset", "show", "B6"])).out, /only a catalogue's entry/);
    const none = await w.run(["recordset", "add", "Lhota X", "--repo", "R1", "--catalog"]);
    assert.equal(none.code, 2, none.out + none.err);
    // a site with no such book: said, no task
    const other = await w.run(["recordset", "catalog", "ustredni.example"]);
    assert.notEqual(other.code, 0);
    assert.equal(tree(w).list<Task>("task").length, 0);
  } finally {
    w.cleanup();
  }
});
