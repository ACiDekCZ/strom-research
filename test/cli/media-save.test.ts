// One image a waiting task asks for, saved through the agent's browser at an archive only a person's browser goes to
// (no connector of it): strom media save gives the script for the agent's tab on that one page, the browser saves what
// it shows into the downloads folder (strom-<the research's mark>-T0001-0009.jpg), and strom media add --inbox --waiting moves it into the
// task's folder as image 9 and takes it — only with the person's permission "through the browser", only for an agent
// whose browser strom keeps, never where strom's list or robots.txt keeps automated tools off.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { inboxFolderFor, savedProperly } from "../../src/core/media.ts";
import type { Media } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { SETTLE_MS } from "../../src/core/inboxwait.ts";
import { waitFileBase } from "../../src/core/browser.ts";

const opts = { skip: !hasGit };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
// an archive strom's list keeps as only a person's browser's (restricted, browserOnly) whose terms let a person save
// single scans for their own research; the page of one scan in its viewer (made up)
const PAGE = "https://genbaza.pl/skan/4711?n=9";
const CLAUDE = { CLAUDECODE: "1" };

/** The name strom media save gives an image of a task of the world's research (its mark first). */
function named(w: World, task: string, n: number): string {
  return waitFileBase((JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")) as { id: string }).id, task, n);
}

/** A file the browser finished saving a while ago. */
function settled(file: string, from = "grey.jpg"): void {
  fs.copyFileSync(path.join(fixtures, from), file);
  const past = new Date(Date.now() - 2 * SETTLE_MS);
  fs.utimesSync(file, past, past);
}

/** The script run as the tab runs it: on `href`, the page showing one image of `size`, its download into the folder. */
async function tab(script: string, href: string, downloads: string, size = { w: 1600, h: 1200 }): Promise<string> {
  const blobs = new Map<string, Blob>();
  const saves: Promise<void>[] = [];
  const img = { complete: true, naturalWidth: size.w, naturalHeight: size.h, src: `${new URL(href).origin}/img/9.jpg`, currentSrc: "" };
  const document = {
    body: { appendChild: () => undefined },
    images: [img],
    createElement: (kind: string) => {
      if (kind === "canvas") return { width: 0, height: 0, getContext: () => ({ drawImage: () => undefined }), toBlob: (cb: (b: Blob) => void) => cb(new Blob([fs.readFileSync(path.join(fixtures, "grey.jpg"))], { type: "image/jpeg" })) };
      const a = {
        href: "",
        download: "",
        remove: () => undefined,
        click: () => saves.push((async () => fs.writeFileSync(path.join(downloads, a.download), Buffer.from(await blobs.get(a.href)!.arrayBuffer())))()),
      };
      return a;
    },
  };
  const URLs = { createObjectURL: (b: Blob) => (blobs.set(`blob:${blobs.size}`, b), `blob:${blobs.size - 1}`), revokeObjectURL: () => undefined };
  const u = new URL(href);
  const AsyncFunction = Object.getPrototypeOf(async () => undefined).constructor;
  const run = new AsyncFunction("location", "fetch", "document", "URL", "setTimeout", "window", "requestAnimationFrame", `return ${script}`);
  const refuse = async (x: string) => assert.fail(`the script asked ${x}`);
  const line = await run({ origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash, href }, refuse, document, URLs, (f: () => void) => f(), {}, (f: () => void) => f());
  await Promise.all(saves);
  return line;
}

test("one image through the agent's browser: the script for the one page, the download moved into the task's folder as its number and taken", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  w.asks();
  try {
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const shared = path.join(w.home, "shared");
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["task", "add", "Sňatek Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2

    // the person saves images 9–10 by hand: the agent's browser not allowed there yet — refused, the person's to allow
    await w.ok(["task", "wait", "T1", "--images", "B1:9-10", "--on", "snímky 9–10 knihy Lhota"]);
    const unasked = await w.run(["media", "save", "T1", "--image", "9", "--at", PAGE], { env: CLAUDE });
    assert.notEqual(unasked.code, 0);
    assert.match(unasked.out + unasked.err, /strom allow archive genbaza\.pl --way browser — the person's, never yours/);
    // the person allows it for an archive of strom's list with no connector: the task comes back for the agent
    const allowed = await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
    assert.match(allowed.out, /T0001/);
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "open");
    // a host strom's list does not keep as only a person's browser's, with no connector: nothing to allow
    assert.match((await w.run(["allow", "archive", "archive.example.org", "--way", "browser"], { tty: true })).err, /no connector reaches archive\.example\.org/);

    // an agent whose browser strom does not keep: never there
    const codex = await w.run(["media", "save", "T1", "--image", "9", "--at", PAGE], { env: { CODEX_SANDBOX: "seatbelt" } });
    assert.notEqual(codex.code, 0);
    assert.match(codex.out + codex.err, /strom does not keep your browser or computer use/);
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "open", "nothing written");

    // the script for the one page: only there, and it asks the archive nothing
    const r = await w.ok(["media", "save", "T1", "--image", "9", "--at", PAGE, "--json"], { env: CLAUDE });
    assert.equal(r.json.file, named(w, "T0001", 9));
    assert.match(r.json.file, /^strom-[0-9a-f]{8}-T0001-0009$/u);
    assert.equal(r.json.then, "strom media add --inbox --waiting");
    // Chrome saves one file of a page by itself: the second waits for the user's yes in Chrome — said, never the agent's
    const told = await w.ok(["media", "save", "T1", "--image", "9", "--at", PAGE], { env: CLAUDE });
    assert.match(told.out, /one more from the same page waits until the user allows genbaza\.pl to download several files .* never change Chrome's settings yourself/);
    assert.doesNotMatch(told.out + r.json.script, /strom-wait/);
    // browser.tileWait set: the script waits while the viewer's tiles come, answering strom-wait — said how to go on
    await w.ok(["config", "set", "browser.tileWait", "180"]);
    const slow = await w.ok(["media", "save", "T1", "--image", "9", "--at", PAGE, "--json"], { env: CLAUDE });
    assert.match(slow.json.script, /strom-wait/);
    assert.match((await w.ok(["media", "save", "T1", "--image", "9", "--at", PAGE], { env: CLAUDE })).out, /It answers "strom-wait …" while the viewer's tiles still come \(browser\.tileWait\)/);
    await w.ok(["config", "unset", "browser.tileWait"]);
    // the task waits for the image now (what the person reads in the research language), then for the next one too
    const waiting = (await w.ok(["task", "show", "T1", "--json"])).json.task;
    assert.equal(waiting.state, "waiting");
    assert.equal(waiting.awaits.images, "9");
    assert.equal(waiting.waitingOn, `snímky 9 knihy B0001 Lhota N 1850–1870, ukládá je prohlížeč agenta z ${PAGE}`);
    const r10 = await w.ok(["media", "save", "T1", "--image", "10", "--at", PAGE.replace("n=9", "n=10"), "--json"], { env: CLAUDE });
    assert.equal(r10.json.waits, "9–10");
    const elsewhere = await tab(r.json.script, "https://genbaza.pl/skan/4712?n=9", downloads);
    assert.match(elsewhere, /^strom: this tab is not on the page of image 9 — that page was allowed, no other/);
    // no address in the answer: a browser tool holds an answer with one back (1130)
    assert.doesNotMatch(elsewhere, /https?:|\?n=/u);
    // the viewer paged to another image of the book (its address says so): refused, nothing saved, said for the person too
    const paged = await tab(r.json.script, PAGE.replace("n=9", "n=10"), downloads);
    assert.match(paged, /^strom: this tab shows another image than 9 .*nothing saved\. Navigate to the page of image 9 once more/);
    assert.ok(paged.endsWith("karta prohlížeče ukazuje jiný snímek než 9, nic se neuložilo"), paged);
    assert.doesNotMatch(paged, /https?:|\?n=/u, "no address in the answer");
    assert.match(await tab(r.json.script, `${PAGE}#strana-10`, downloads), /another image than 9/);
    assert.match(await tab(r.json.script, `${PAGE}&n=10`, downloads), /another image than 9/);
    assert.deepEqual(fs.readdirSync(downloads), [], "nothing saved");
    const line = await tab(r.json.script, PAGE, downloads);
    assert.match(line, /^strom-result 9:200:\d+$/);
    assert.deepEqual(fs.readdirSync(downloads), [`${named(w, "T0001", 9)}.jpg`]);

    // image 10 saved twice by the browser (… (1).jpg), one still downloading, another task's, another file of the person
    settled(path.join(downloads, `${named(w, "T0001", 10)}.jpg`));
    settled(path.join(downloads, `${named(w, "T0001", 10)} (1).jpg`), "base444.jpg");
    settled(path.join(downloads, `${named(w, "T0002", 9)}.jpg`));
    settled(path.join(downloads, "Snímek obrazovky.png".normalize("NFD")), "png-bw.png");
    fs.writeFileSync(path.join(downloads, `${named(w, "T0001", 9)}.jpg.crdownload`), "…");
    // the file the script saved just now: still settling — said so when it does not settle within the wait (none
    // here), the next look takes it
    const first = await w.ok(["media", "add", "--inbox", "--waiting"], { env: { STROM_DOWNLOAD_WAIT_MS: "0" } });
    assert.match(first.out, /images 10 of B0001 registered — T0001 still waits for images 9/);
    assert.match(first.out, /^image 9 \(T0001\): its download is still being written in the downloads folder \(strom-[0-9a-f]{8}-T0001-0009\.jpg(\.crdownload)?\) — this command again in a few seconds takes it$/m);
    const dir = path.join(shared, "inbox", inboxFolderFor({ id: "B0001", title: "Lhota N 1850–1870" }));
    assert.deepEqual(fs.readdirSync(dir), [], "taken into the store");
    const past = new Date(Date.now() - 2 * SETTLE_MS);
    fs.utimesSync(path.join(downloads, `${named(w, "T0001", 9)}.jpg`), past, past);
    const taken = await w.ok(["media", "add", "--inbox", "--waiting"]);
    assert.match(taken.out, /images 9 of B0001 registered — back in the queue: T0001/);
    const media = (await w.ok(["media", "list", "--json"])).json;
    assert.deepEqual(JSON.stringify(media).match(/"image":\d+/gu)?.sort(), ['"image":10', '"image":9']);
    // each keeps the name strom gave its save as where it is from: a copy saved properly, never taken for a screenshot
    const fromOf = (n: number) => Tree.open(w.cwd, w.env).list<Media>("media").find((m) => m.image === n)?.from;
    assert.equal(fromOf(9), `${named(w, "T0001", 9)}.jpg`);
    assert.match(fromOf(10) ?? "", new RegExp(`^${named(w, "T0001", 10)}(?: \\(1\\))?\\.jpg$`, "u"));
    assert.ok(Tree.open(w.cwd, w.env).list<Media>("media").every(savedProperly));
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "open");
    // what is not the task's stays where it is
    assert.deepEqual(fs.readdirSync(downloads).map((f) => f.normalize("NFC")).sort(), ["Snímek obrazovky.png", `${named(w, "T0001", 9)}.jpg.crdownload`, `${named(w, "T0002", 9)}.jpg`]);
  } finally {
    w.cleanup();
  }
});

test("never where strom's list keeps automated tools off: an archive whose robots.txt says so stays the person's by hand", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const at = "https://images.archives.cz/mrimage/matriky/proxy/cz/archives/cza/matriky/data/1/0001.jpg";
    await w.ok(["recordset", "add", "Lhota Z 1850–1870", "--url", "https://digi.archives.cz/da/permalink?xid=x"]); // B1
    await w.ok(["task", "add", "Úmrtí Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["task", "wait", "T1", "--images", "B1:3", "--on", "snímek 3 knihy Lhota"]);
    // no permission could open it: none to give
    assert.match((await w.run(["allow", "archive", "images.archives.cz", "--way", "browser"], { tty: true })).err, /no connector reaches images\.archives\.cz/);
    const r = await w.run(["media", "save", "T1", "--image", "3", "--at", at], { env: CLAUDE });
    assert.notEqual(r.code, 0);
    assert.match(r.out + r.err, /keeps automated tools off/);
    assert.doesNotMatch(r.out, /strom-result|await \(async/);
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.awaits.images, "3", "nothing written");
  } finally {
    w.cleanup();
  }
});

test("an archive whose viewer shows its images from a server closed to every robot (ZA Opava's digi.archives.cz): no permission \"through the browser\" to give, no script — the person saves the image by hand", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const at = "https://digi.archives.cz/da/permalink?xid=x&scan=3";
    await w.ok(["recordset", "add", "Lhota Z 1850–1870", "--url", "https://digi.archives.cz/da/permalink?xid=x"]); // B1
    await w.ok(["task", "add", "Úmrtí Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    // a task not waiting yet: the person saves it by hand — what to wait for
    const first = await w.run(["media", "save", "T1", "--image", "3", "--at", at], { env: CLAUDE });
    assert.notEqual(first.code, 0);
    assert.match(first.out + first.err, /strom task wait T0001 --images B0001:/);
    await w.ok(["task", "wait", "T1", "--images", "B1:3", "--on", "snímek 3 knihy Lhota"]);
    // the person's permission could not help: not taken, not asked
    const allow = await w.run(["allow", "archive", "digi.archives.cz", "--way", "browser"], { tty: true });
    assert.notEqual(allow.code, 0, allow.out + allow.err);
    const r = await w.run(["media", "save", "T1", "--image", "3", "--at", at], { env: CLAUDE });
    assert.notEqual(r.code, 0);
    assert.match(r.out + r.err, /by hand/);
    assert.doesNotMatch(r.out + r.err, /strom-result|await \(async|--way browser/);
    // it waits for that image already: only that it waits, nothing to wait for again
    assert.match(r.out + r.err, /T0001 waits for images of B0001 saved by hand already \(3\)/);
    assert.doesNotMatch(r.out + r.err, /task wait|--check/);
    // an image it does not wait for yet: that one only, the images it waits for kept
    const more = await w.run(["media", "save", "T1", "--image", "4", "--at", at.replace("scan=3", "scan=4")], { env: CLAUDE });
    assert.notEqual(more.code, 0);
    assert.match(more.out + more.err, /waits for images of B0001 saved by hand already \(3\)\. Image 4 too, only if the task needs it: strom task wait T0001 --images B0001:3-4 /);
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.awaits.images, "3", "nothing written");
    // the agent's browser neither, at its pages
    const check = await w.run(["net", "web", "--check", at, "--browser", "--json"], { env: CLAUDE });
    assert.equal(JSON.parse(check.out).allow, false);
    assert.doesNotMatch(JSON.parse(check.out).reason, /--way browser/);
  } finally {
    w.cleanup();
  }
});

// Chrome saves one file of a site by itself and holds the next back until the person allows the site to download several
// files: the script answers saved, nothing comes. strom media add --inbox --waiting says so — to the agent (what to tell
// the user, never to change the browser's settings itself) and to the person in the task's wait — instead of nothing.
test("the second image held back by the browser: said to the agent and in the task's wait, the wait as before once saved again", opts, async () => {
  const w = new World();
  const root = await w.withTree("Lhotákovi");
  try {
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["task", "wait", "T1", "--images", "B1:9", "--on", "snímek 9 knihy Lhota"]);
    await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
    const records = path.join(root, ".strom", "browser-saves.json");
    const aged = () => {
      const all = JSON.parse(fs.readFileSync(records, "utf8")) as { at: number }[];
      fs.writeFileSync(records, JSON.stringify(all.map((r) => ({ ...r, at: r.at - 60_000 }))));
    };

    // the first image comes: taken, nothing said of it afterwards
    const r9 = await w.ok(["media", "save", "T1", "--image", "9", "--at", PAGE, "--json"], { env: CLAUDE });
    assert.match(await tab(r9.json.script, PAGE, downloads), /^strom-result 9:200:\d+$/);
    settled(path.join(downloads, `${named(w, "T0001", 9)}.jpg`));
    aged();
    const took = await w.ok(["media", "add", "--inbox", "--waiting", "--json"]);
    assert.deepEqual(took.json.held, []);
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "open");
    // nothing left to look for: its record kept only as taken (a late copy of its file is strom's own to tidy)
    assert.ok((JSON.parse(fs.readFileSync(records, "utf8")) as { taken?: number }[]).every((r) => typeof r.taken === "number"), "nothing left to look for");

    // the second: the script says saved, the browser holds the file back
    const page10 = PAGE.replace("n=9", "n=10");
    await w.ok(["media", "save", "T1", "--image", "10", "--at", page10], { env: CLAUDE });
    // looked at at once: the browser may still be saving it — nothing said yet
    const soon = await w.ok(["media", "add", "--inbox", "--waiting", "--json"]);
    assert.deepEqual(soon.json.held, []);
    aged();
    const held = await w.ok(["media", "add", "--inbox", "--waiting"]);
    assert.doesNotMatch(held.out, /no task waits for images/);
    assert.match(held.out, /⚠ image 10 of B0001 \(T0001\): nothing came into .*Stažené soubory since strom media save gave its script/);
    assert.match(held.out, /the next only once the person allows genbaza\.pl to download several files .*never change the browser's settings yourself/);
    assert.match(held.out, /Once allowed: strom media save T0001 --image 10 --at "https:\/\/genbaza\.pl\/skan\/4711\?n=10"/);
    // the person reads it in the task's wait, impersonal, in the research language
    const t = (await w.ok(["task", "show", "T1", "--json"])).json.task;
    assert.equal(t.state, "waiting");
    assert.equal(t.waitingOn, `v prohlížeči povolit stahování více souborů z webu genbaza.pl – v profilu, ve kterém agent pracuje, jednou (ikona vpravo v adresním řádku): prohlížeč zadržel snímek 10 knihy B0001 Lhota N 1850–1870, který agent ukládá z ${page10} (snímky 10)`);
    // one question for the archive (spec 205 K2.2): where to allow it, or by hand — kept while a file is held
    const asks = () => (JSON.parse(fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "archives.json"), "utf8")) as { pending: { trouble?: { kind: string; host: string } }[] }).pending.filter((p) => p.trouble).map((p) => [p.trouble!.kind, p.trouble!.host]);
    assert.deepEqual(asks(), [["downloads", "genbaza.pl"]]);
    // said again to the agent on the next look
    const again = await w.ok(["media", "add", "--inbox", "--waiting", "--json"]);
    assert.deepEqual(again.json.held.map((h: { image: number; host: string }) => [h.image, h.host]), [[10, "genbaza.pl"]]);

    // the person allowed it: the script given again, the wait as before; the file comes and is taken
    await w.ok(["media", "save", "T1", "--image", "10", "--at", page10], { env: CLAUDE });
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.waitingOn, `snímky 10 knihy B0001 Lhota N 1850–1870, ukládá je prohlížeč agenta z ${page10}`);
    settled(path.join(downloads, `${named(w, "T0001", 10)}.jpg`), "base444.jpg");
    const last = await w.ok(["media", "add", "--inbox", "--waiting", "--json"]);
    assert.deepEqual(last.json.held, []);
    assert.equal((await w.ok(["task", "show", "T1", "--json"])).json.task.state, "open");
    assert.ok((JSON.parse(fs.readFileSync(records, "utf8")) as { taken?: number }[]).every((r) => typeof r.taken === "number"), "only as taken");
    assert.deepEqual(asks(), [], "the file came: the question is over");
  } finally {
    w.cleanup();
  }
});
