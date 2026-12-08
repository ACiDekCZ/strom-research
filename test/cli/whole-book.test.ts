// The whole book at once (spec 105 K6.1–K6.4): what strom's list says of it (a ZIP, after logging in), the person's
// word for an archive — not there / there again, never an agent's —, a book's way to download and get, the waiting
// tasks set right after a switch (shown, written by the person, undone), a whole book's ZIP in a folder of the inbox
// unpacked safely (a name outside the folder refuses it whole), and the bridge's /status books.archives, POST
// /books/whole and /books/fix. Synthetic data only; no request leaves this computer.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { bookRows } from "../../src/core/books.ts";
import { wholeBookFor } from "../../src/core/terms.ts";
import { saysWhole } from "../../src/core/wholebook.ts";
import { unpackZips, zipLines, zipPlan, UNPACKED_DIR } from "../../src/core/inboxzip.ts";
import { SETTLE_MS } from "../../src/core/inboxwait.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const SOA = "ebadatelna.soapraha.cz";

/** A ZIP written byte by byte — names as given (an unsafe one too), stored or deflated, a size as it claims. */
function rawZip(file: string, entries: { name: string; data: Buffer; deflate?: boolean; claims?: number }[]): void {
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, "utf8");
    const body = e.deflate ? zlib.deflateRawSync(e.data) : e.data;
    const crc = zlib.crc32(e.data);
    const size = e.claims ?? e.data.length;
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0);
    h.writeUInt16LE(20, 4);
    h.writeUInt16LE(0x0800, 6);
    h.writeUInt16LE(e.deflate ? 8 : 0, 8);
    h.writeUInt32LE(crc, 14);
    h.writeUInt32LE(body.length, 18);
    h.writeUInt32LE(size, 22);
    h.writeUInt16LE(name.length, 26);
    locals.push(h, name, body);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(20, 4);
    c.writeUInt16LE(20, 6);
    c.writeUInt16LE(0x0800, 8);
    c.writeUInt16LE(e.deflate ? 8 : 0, 10);
    c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(body.length, 20);
    c.writeUInt32LE(size, 24);
    c.writeUInt16LE(name.length, 28);
    c.writeUInt32LE(offset, 42);
    central.push(c, name);
    offset += 30 + name.length + body.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([...locals, cd, end]));
  const at = new Date(Date.now() - 4 * SETTLE_MS);
  fs.utimesSync(file, at, at);
}

const jpg = (from = "grey.jpg") => fs.readFileSync(path.join(fixtures, from));

test("a whole book's ZIP in a folder of the inbox: unpacked safely or not at all — a name outside the folder, a bomb, one name twice, a file there already refuse it whole", () => {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR ?? "/tmp"), "strom-zip-"));
  const env = { STROM_TRASH: path.join(root, "trash") } as NodeJS.ProcessEnv;
  try {
    const dir = path.join(root, "inbox", "B0001 Lhota 3");
    // a name outside the folder: refused, nothing written anywhere, the ZIP stays
    rawZip(path.join(dir, "venku.zip"), [{ name: "0001.jpg", data: jpg() }, { name: "../../venku.jpg", data: jpg() }]);
    let z = unpackZips(dir, env);
    assert.deepEqual([z.unpacked, z.refused.map((r) => r.why)], [[], ["outside"]]);
    assert.ok(!fs.existsSync(path.join(root, "venku.jpg")) && !fs.existsSync(path.join(root, "inbox", "venku.jpg")));
    assert.deepEqual(fs.readdirSync(dir), ["venku.zip"]);
    assert.match(zipLines(z)[0]!, /venku\.zip not unpacked — a name in it points outside the folder/u);
    fs.rmSync(path.join(dir, "venku.zip"));
    // a drive, an absolute path: the same
    for (const name of ["C:/Windows/0002.jpg", "/etc/0002.jpg", "a\\..\\..\\0002.jpg"]) {
      rawZip(path.join(dir, "jinam.zip"), [{ name, data: jpg() }]);
      assert.equal((zipPlan(dir, path.join(dir, "jinam.zip")) as { why: string }).why, "outside", name);
      fs.rmSync(path.join(dir, "jinam.zip"));
    }
    // a bomb: megabytes of nothing in a few bytes — refused before anything is inflated
    rawZip(path.join(dir, "bomba.zip"), [{ name: "0003.jpg", data: Buffer.alloc(8 * 1024 * 1024), deflate: true }]);
    assert.equal((zipPlan(dir, path.join(dir, "bomba.zip")) as { why: string }).why, "bomb");
    fs.rmSync(path.join(dir, "bomba.zip"));
    // a size it lies about: never inflated beyond it — damaged, nothing left in the folder
    rawZip(path.join(dir, "lze.zip"), [{ name: "0004.jpg", data: Buffer.alloc(900 * 1024, 7), deflate: true, claims: 1000 }]);
    z = unpackZips(dir, env);
    assert.deepEqual(z.refused.map((r) => r.why), ["bad"]);
    assert.deepEqual(fs.readdirSync(dir).sort(), ["lze.zip"]);
    fs.rmSync(path.join(dir, "lze.zip"));
    // the book's folders flattened: one name twice refuses it; a file of its name lying there too
    rawZip(path.join(dir, "dvakrat.zip"), [{ name: "a/0005.jpg", data: jpg() }, { name: "b/0005.JPG", data: jpg("base420.jpg") }]);
    assert.equal((zipPlan(dir, path.join(dir, "dvakrat.zip")) as { why: string }).why, "same-name");
    fs.rmSync(path.join(dir, "dvakrat.zip"));
    fs.writeFileSync(path.join(dir, "0006.jpg"), jpg());
    rawZip(path.join(dir, "uz.zip"), [{ name: "0006.jpg", data: jpg("base420.jpg") }]);
    assert.deepEqual(zipPlan(dir, path.join(dir, "uz.zip")), { zip: "uz.zip", why: "exists", name: "0006.jpg" });
    assert.deepEqual(fs.readFileSync(path.join(dir, "0006.jpg")), jpg(), "never overwritten");
    fs.rmSync(path.join(dir, "uz.zip"));
    fs.rmSync(path.join(dir, "0006.jpg"));
    // still being written: the next look
    rawZip(path.join(dir, "nova.zip"), [{ name: "0007.jpg", data: jpg() }]);
    fs.utimesSync(path.join(dir, "nova.zip"), new Date(), new Date());
    assert.deepEqual(unpackZips(dir, env).settling, 1);
    fs.rmSync(path.join(dir, "nova.zip"));
    // a whole book: its images unpacked (folders flattened, names in any script, what is no image left out), each
    // with the ZIP's time; the ZIP into the trash
    const name = "Лхота 3/snímek 0009.jpg".normalize("NFD");
    rawZip(path.join(dir, "Lhota 3.zip"), [
      { name: "Lhota 3/0008.jpg", data: jpg(), deflate: true },
      { name, data: jpg("base420.jpg") },
      { name: "Lhota 3/popis.txt", data: Buffer.from("Lhota") },
      { name: "__MACOSX/Lhota 3/._0008.jpg", data: Buffer.from("x") },
    ]);
    const at = fs.statSync(path.join(dir, "Lhota 3.zip")).mtimeMs;
    z = unpackZips(dir, env);
    assert.deepEqual(z.refused, []);
    assert.deepEqual([z.unpacked[0]!.images, z.unpacked[0]!.other, z.unpacked[0]!.to], [["0008.jpg", "snímek 0009.jpg".normalize("NFD")], 2, "trash"]);
    assert.deepEqual(fs.readdirSync(dir).map((n) => n.normalize("NFC")).sort(), ["0008.jpg", "snímek 0009.jpg"]);
    assert.deepEqual(fs.readFileSync(path.join(dir, "0008.jpg")), jpg());
    assert.equal(Math.round(fs.statSync(path.join(dir, "0008.jpg")).mtimeMs / 1000), Math.round(at / 1000));
    assert.deepEqual(fs.readdirSync(env.STROM_TRASH!), ["Lhota 3.zip"]);
    assert.match(zipLines(z)[0]!, /Lhota 3\.zip unpacked: 2 images \(2 other files left out\); the ZIP put into the trash/u);
    assert.ok(!fs.readdirSync(dir).some((n) => n.startsWith(".strom-unzip")), "nothing half-written left");
    assert.equal(UNPACKED_DIR.startsWith("."), true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("the words of a wait that say the whole book: a ZIP, the whole book in cs, en, de, pl — any accent, decomposed; the whole entry says nothing of it", () => {
  for (const yes of ["Stáhnout celou knihu jako ZIP.", "Celou matriku stáhnout", "stáhnout zip", "Download the whole book", "das ganze Buch herunterladen", "Pobrać całą księgę", "CELOU KNIHU".normalize("NFD"), "celý svazek"])
    assert.ok(saysWhole(yes), yes);
  for (const no of ["Snímky 3–4 uložit.", "celý zápis přepsat", "the whole entry", "zipper", "Lhota 3, N 1784–1820", undefined, ""]) assert.ok(!saysWhole(no), String(no));
});

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let parsed: any = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    req.end(data);
  });
}

/**
 * B1 Lhota 3 at SOA Praha (strom's list: the whole book offered as one ZIP after logging in), 20 images: T1 waits for
 * images 3–4 in words of images, T2 for image 5 in words of the whole book (a ZIP), T3 for the book's site in words of
 * the whole book, no numbers; T4 a task at work on it.
 */
async function world(): Promise<World> {
  const w = new World();
  const bin = path.join(w.dir, "bin");
  fs.mkdirSync(bin);
  const git = spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim();
  if (git) fs.symlinkSync(git, path.join(bin, "git"));
  fs.writeFileSync(path.join(bin, "claude"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  w.env.PATH = bin;
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "Předci Vojtěcha", "--new-person", "Vojtěch /Lhoták/", "--sex", "M", "--born", "1890"]);
  await w.ok(["recordset", "add", "Lhota 3, N 1784–1820", "--access", "online-login", "--url", `https://${SOA}/kniha/3`, "--images", "20"]);
  let n = 0;
  const add = async () => {
    await w.ok(["task", "add", `Zápis ${++n} Lhoták`, "--level", "link", "--where", "B1", "--why", "rodiče", "--done-when", "nalezeno", "--about", "P1", "--anyway"]);
    return `T${n}`;
  };
  await w.ok(["task", "wait", await add(), "--images", "B0001:3-4", "--on", "Snímky 3–4 uložit do schránky."]);
  await w.ok(["task", "wait", await add(), "--images", "B0001:5", "--on", "Stáhnout celou knihu jako ZIP (snímek 5)."]);
  await w.ok(["task", "wait", await add(), "--kind", "web", "--book", "B0001", "--on", "Celou matriku stáhnout v ZIP z webu archivu."]);
  await add();
  return w;
}

const task = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Task>(id)!;

test("the whole book of an archive: strom's list (ZIP, login), the person's switch (never an agent's), each book's way, its waiting tasks set right and undone", opts, async () => {
  const w = await world();
  try {
    assert.deepEqual([wholeBookFor(w.env, SOA)?.how, wholeBookFor(w.env, SOA)?.zip, wholeBookFor(w.env, SOA)?.login], ["offered", true, true]);
    const row = () => bookRows(Tree.open(w.cwd, w.env)).find((r) => r.id === "B0001")!;
    assert.deepEqual([row().download, row().get, row().whole], ["whole", "whole", { host: SOA, have: true, own: false, zip: true, login: true }]);
    const books = await w.ok(["task", "books", "--all", "--json"]);
    assert.deepEqual(books.json.books[0].whole, { host: SOA, have: true, own: false, zip: true, login: true });
    assert.match((await w.ok(["task", "books", "--all"])).out, /get: the whole book at once — one ZIP file, after logging in/u);

    // what is set, read by anyone: the tasks whose words say the other way — T1 (images by their numbers)
    let r = await w.ok(["task", "books", "whole", "B1", "--json"]);
    assert.deepEqual([r.json.archive.host, r.json.archive.have, r.json.archive.own, r.json.fix], [SOA, true, null, 1]);
    // an agent never switches it
    const agent = await w.run(["task", "books", "whole", SOA, "no", "--json"], { env: { CLAUDECODE: "1" } });
    assert.deepEqual([agent.code !== 0, agent.json?.code], [true, "books.whole.person-only"]);
    assert.equal(row().whole?.own, false, "nothing written");
    // a value strom does not know; an archive with no whole book in strom's list
    assert.equal((await w.run(["task", "books", "whole", SOA, "možná", "--json"])).json?.code, "books.whole.value");
    assert.equal((await w.run(["task", "books", "whole", "www.mza.cz", "no", "--json"])).json?.code, "books.whole.none");

    // not there for the person: the book image by image; kept in the user's settings, not in the research
    const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout;
    r = await w.ok(["task", "books", "whole", "https://ebadatelna.soapraha.cz/kniha/3", "no", "--json"]);
    assert.deepEqual([r.json.changed, r.json.archive.have, r.json.archive.own.by, r.json.fix], [true, false, "terminal", 1]);
    assert.equal(spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout, head, "no commit of the research");
    const stored = JSON.parse(fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "archives.json"), "utf8"));
    assert.equal(stored.archives[SOA].wholeBook.have, false);
    assert.deepEqual([row().download, row().get, row().whole?.have, row().whole?.own], ["range", "images", false, true]);
    assert.match((await w.ok(["task", "books", "--all"])).out, /get: image by image, the images 3–5 \(the whole book at once not there for the user: strom task books whole ebadatelna\.soapraha\.cz\)/u);
    assert.equal((await w.ok(["task", "books", "whole", SOA, "no", "--json"])).json.changed, false, "as it was");

    // the tasks set right: shown first (nothing written), then by the person alone
    let p = await w.ok(["task", "books", "fix", SOA, "--json"]);
    assert.deepEqual(p.json.changes.map((c: { task: string; to: string; images?: string }) => [c.task, c.to, c.images]), [["T0002", "images", "5"]]);
    assert.deepEqual(p.json.left, [{ task: "T0003", book: "B0001", why: "images-unknown" }]);
    const stamp = p.json.stamp as string;
    assert.equal(task(w, "T0002").waitingOn, "Stáhnout celou knihu jako ZIP (snímek 5).");
    const byAgent = await w.run(["task", "books", "fix", SOA, "--apply", "--json"], { env: { CLAUDECODE: "1" } });
    assert.equal(byAgent.json?.code, "books.fix.person-only");
    assert.equal((await w.run(["task", "books", "fix", SOA, "--apply", "--expect", "000000000000", "--json"])).json?.code, "books.fix.changed");
    const applied = await w.ok(["task", "books", "fix", SOA, "--apply", "--expect", stamp, "--json"]);
    assert.deepEqual(applied.json.done, ["T0002"]);
    const t2 = task(w, "T0002");
    assert.ok(t2.waitingOn!.endsWith("\nStáhnout celou knihu jako ZIP (snímek 5)."), t2.waitingOn);
    assert.match(t2.waitingOn!.split("\n")[0]!, /5/u);
    assert.ok(!saysWhole(t2.waitingOn!.split("\n")[0]), "strom's own words say image by image");
    assert.deepEqual([t2.wholeFix?.host, t2.wholeFix?.to, t2.wholeFix?.before, t2.awaits?.images], [SOA, "images", "Stáhnout celou knihu jako ZIP (snímek 5).", "5"]);
    assert.equal(task(w, "T0003").waitingOn, "Celou matriku stáhnout v ZIP z webu archivu.", "no numbers: left as it is");
    p = await w.ok(["task", "books", "fix", SOA, "--json"]);
    assert.deepEqual([p.json.changes, p.json.undoable], [[], ["T0002"]], "set right: nothing more");

    // there again: T2 back to its own words, T1 told the whole book — at once
    await w.ok(["task", "books", "whole", SOA, "yes"]);
    p = await w.ok(["task", "books", "fix", SOA, "--json"]);
    assert.deepEqual(p.json.changes.map((c: { task: string; to: string; by: string }) => [c.task, c.to, c.by]), [["T0001", "whole", "words"], ["T0002", "whole", "undo"]]);
    await w.ok(["task", "books", "fix", SOA, "--apply"]);
    assert.equal(task(w, "T0002").waitingOn, "Stáhnout celou knihu jako ZIP (snímek 5).");
    assert.equal(task(w, "T0002").wholeFix, undefined);
    const t1 = task(w, "T0001");
    assert.ok(saysWhole(t1.waitingOn!.split("\n")[0]), t1.waitingOn);
    assert.match(t1.waitingOn!, /ZIP/u);
    assert.deepEqual([t1.awaits?.images, t1.wholeFix?.to], ["3–4", "whole"], "it still waits for its images");
    // undone while nobody changed its words; one changed since is left and said
    const undo = await w.ok(["task", "books", "fix", SOA, "--undo", "--json"]);
    assert.deepEqual([undo.json.undone, undo.json.changed], [["T0001"], []]);
    assert.equal(task(w, "T0001").waitingOn, "Snímky 3–4 uložit do schránky.");
    assert.equal((await w.run(["task", "books", "fix", SOA, "--undo", "--json"])).json?.code, "books.fix.none");

    // default: as the terms say — the user's word gone
    await w.ok(["task", "books", "whole", SOA, "default"]);
    assert.equal(JSON.parse(fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "archives.json"), "utf8")).archives[SOA]?.wholeBook, undefined);
    assert.deepEqual([row().download, row().whole?.own], ["whole", false]);
  } finally {
    w.cleanup();
  }
});

test("a whole book's ZIP saved into a task's folder: unpacked and taken (the task back), one with a name outside the folder left and said", opts, async () => {
  const w = await world();
  try {
    const shared = path.join(w.home, "shared");
    const folder = task(w, "T0001").awaits!.folder;
    rawZip(path.join(shared, "inbox", folder, "kniha.zip"), [
      { name: "Lhota 3/0003.jpg", data: jpg() },
      { name: "Lhota 3/0004.jpg", data: jpg("base420.jpg") },
    ]);
    const bad = path.join(shared, "inbox", task(w, "T0002").awaits!.folder, "zla.zip");
    rawZip(bad, [{ name: "../../../venku.jpg", data: jpg("base444.jpg") }]);
    const took = await w.ok(["media", "add", "--inbox", "--waiting"]);
    assert.match(took.out, /kniha\.zip unpacked: 2 images; the ZIP put into the trash/u, took.out);
    assert.match(took.out, /zla\.zip not unpacked — a name in it points outside the folder/u, took.out);
    assert.equal(task(w, "T0001").state, "open", "its images came: back in the queue");
    assert.ok(fs.existsSync(bad), "left where it is");
    assert.ok(!fs.existsSync(path.join(shared, "venku.jpg")) && !fs.existsSync(path.join(w.home, "venku.jpg")));
    assert.equal(task(w, "T0002").state, "waiting");
  } finally {
    w.cleanup();
  }
});

test("bridge: /status books.archives and each book's whole and get, POST /books/whole (the person's word), POST /books/fix preview, apply, undo; 400, 404, 409; /status right after each says it (105 U7)", opts, async () => {
  const w = await world();
  // a /status asked while the research changes answered what was made before after 1 ms: a write of the whole book's
  // switch or its tasks set right is said by the very next one all the same (spec 105 U7, the app's wish 1)
  Object.assign(w.env, { STROM_LOCK_WAIT_MS: "1500", STROM_LIVE_STATUS_WAIT_MS: "1" });
  try {
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const status = async () => (await request(`${url}/status?app=3.0.0`)).body;
    let s = await status();
    for (const f of ["books.whole", "books.fix", "inbox.zip"]) assert.ok(s.features.includes(f), f);
    assert.deepEqual(s.books.archives, [{ host: SOA, name: s.books.archives[0].name, how: "offered", zip: true, login: true, have: true, own: null, fix: 1, undoable: 0 }]);
    const b1 = s.books.list.find((b: { id: string }) => b.id === "B0001");
    assert.deepEqual([b1.get, b1.whole], ["whole", { host: SOA, have: true, own: false, zip: true, login: true }]);

    for (const body of [{}, { archive: SOA }, { archive: SOA, have: "no" }, { archive: "", have: false }, { archive: SOA, have: false, more: 1 }]) {
      const r = await request(`${url}/books/whole`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "books.whole.body"], JSON.stringify(body));
    }
    assert.deepEqual((await request(`${url}/books/whole`, "POST", { archive: "B0099", have: false })).body.code, "books.whole.archive");
    const none = await request(`${url}/books/whole`, "POST", { archive: "www.mza.cz", have: false });
    assert.deepEqual([none.status, none.body.code], [409, "books.whole.none"]);
    const set = await request(`${url}/books/whole`, "POST", { archive: "B0001", have: false });
    assert.equal(set.status, 200, JSON.stringify(set.body));
    assert.deepEqual([set.body.changed, set.body.archive.have, set.body.archive.own.by, set.body.fix], [true, false, "app", 1]);
    // the archive as /status carries it, its fix and undoable in it (the app's wish 2)
    assert.deepEqual([set.body.archive.fix, set.body.archive.undoable], [1, 0]);
    s = await status();
    assert.deepEqual([s.books.archives[0].have, s.books.list.find((b: { id: string }) => b.id === "B0001").get], [false, "images"]);

    const pre = await request(`${url}/books/fix`, "POST", { archive: SOA, do: "preview" });
    assert.equal(pre.status, 200, JSON.stringify(pre.body));
    assert.deepEqual([pre.body.changes.map((c: { task: string }) => c.task), pre.body.left.map((l: { task: string }) => l.task)], [["T0002"], ["T0003"]]);
    for (const body of [{ archive: SOA }, { archive: SOA, do: "now" }, { archive: SOA, do: "preview", stamp: pre.body.stamp }, { archive: SOA, do: "apply", tasks: ["X1"] }]) {
      const r = await request(`${url}/books/fix`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "books.fix.body"], JSON.stringify(body));
    }
    const stale = await request(`${url}/books/fix`, "POST", { archive: SOA, do: "apply", stamp: "0123456789ab" });
    assert.deepEqual([stale.status, stale.body.code, stale.body.stamp], [409, "books.fix.changed", pre.body.stamp]);
    const done = await request(`${url}/books/fix`, "POST", { archive: SOA, do: "apply", stamp: pre.body.stamp });
    assert.equal(done.status, 200, JSON.stringify(done.body));
    assert.deepEqual(done.body.done, ["T0002"]);
    assert.notEqual(done.body.head, done.body.parent);
    assert.equal(task(w, "T0002").wholeFix?.givenIn, "app");
    assert.equal((await status()).books.archives[0].undoable, 1);
    const undone = await request(`${url}/books/fix`, "POST", { archive: SOA, do: "undo" });
    assert.deepEqual([undone.status, undone.body.undone], [200, ["T0002"]]);
    const again = await request(`${url}/books/fix`, "POST", { archive: SOA, do: "undo" });
    assert.deepEqual([again.status, again.body.code], [409, "books.fix.none"]);
    await w.ok(["live", "stop"]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
