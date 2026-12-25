// A wait for images registered already is a wait for a sharper copy of them (1202): strom task wait --images on images
// the research has puts them into awaits.again — counted missing until a new copy or a zoomed part comes —, never
// counted saved while nothing came. Such a copy taken from the task's folder or from the Strom app is the copy waited
// for: the sharper whole beside the old one, a part zoomed in as its part, nothing set aside to decide; the same file
// again wakes the task with that said. Synthetic scans only; no request leaves this computer.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { SETTLE_MS, awaitedMissing, inboxState } from "../../src/core/inboxwait.ts";
import { Tree } from "../../src/core/tree.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { resize } from "../../src/image/image.ts";
import { page, zoomed } from "../scanpages.ts";
import type { Media, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const PAGE = (n: number | string) => `https://genbaza.pl/skan/4711?n=${n}`;
// a page of the book as the archive has it (1200×1600) and as it was saved first (600×800)
const big = (seed: number) => page(seed, 1200, 1600);
const small = (seed: number) => encodeJpeg(resize(big(seed), 600, 800), 80);

async function world(): Promise<{ w: World; shared: string }> {
  const w = new World();
  const { shared } = await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", PAGE(1)]); // B1
    await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    const shared = path.join(w.home, "shared");
    const first = path.join(shared, "inbox", "lhota-n");
    fs.mkdirSync(first, { recursive: true });
    for (const n of [23, 24, 25]) fs.writeFileSync(path.join(first, `${n}.jpg`), small(n));
    await w.ok(["media", "add", "--inbox", "lhota-n", "--recordset", "B1"]);
    return { shared };
  });
  return { w, shared };
}

/** A file lying there written a while ago (never "still being written"). */
function lay(file: string, bytes: Uint8Array): void {
  fs.writeFileSync(file, bytes);
  const at = new Date(Date.now() - 2 * SETTLE_MS);
  fs.utimesSync(file, at, at);
}

const task = async (w: World) => (await w.ok(["task", "show", "T1", "--json"])).json.task as Task;
const media = (w: World) => Tree.open(w.cwd, w.env).list<Media>("media").filter((m) => !m.retracted && m.image === 23);

test("1202: task wait --images on images registered — waited for sharper (awaits.again), counted missing; a range partly registered counts those saved, --again asks them sharper too", opts, async () => {
  const { w, shared } = await world();
  try {
    const r = await w.ok(["task", "wait", "T1", "--images", "B1:23-24", "--on", "ostřejší snímky 23–24"]);
    assert.match(r.out, /images 23–24 of B0001 registered already: waited for as a sharper copy — counted missing until one comes/, r.out);
    let t = await task(w);
    assert.deepEqual([t.state, t.awaits?.images, t.awaits?.again], ["waiting", "23–24", "23–24"]);
    const tree = Tree.open(w.cwd, w.env);
    assert.deepEqual(awaitedMissing(tree, tree.get<Task>("T0001")!, [23, 24]), [23, 24]);
    assert.deepEqual(inboxState(tree, shared, tree.get<Task>("T0001")!)?.missing, [23, 24]);

    // a range partly registered: those there count saved, the line says how to ask them sharper
    const mixed = await w.ok(["task", "wait", "T1", "--images", "B1:25-27", "--on", "snímky 25–27"]);
    assert.match(mixed.out, /image 25 of B0001 registered already: counted saved — a sharper copy of it asked for: the same command with --again/, mixed.out);
    t = await task(w);
    assert.deepEqual([t.awaits?.images, t.awaits?.again], ["25–27", undefined]);
    await w.ok(["task", "wait", "T1", "--images", "B1:25-27", "--again", "--on", "snímky 25–27, 25 ostřejší"]);
    assert.equal((await task(w)).awaits?.again, "25");

    // --again with none registered, or without --images: refused, nothing written
    const none = await w.run(["task", "wait", "T1", "--images", "B1:30-31", "--again", "--on", "x"]);
    assert.notEqual(none.code, 0);
    assert.match(none.out + none.err, /none of images 30–31 of B0001 is registered/);
    const alone = await w.run(["task", "wait", "T1", "--again", "--on", "x"]);
    assert.notEqual(alone.code, 0);
    assert.equal((await task(w)).awaits?.again, "25");
  } finally {
    w.cleanup();
  }
});

test("1202: the sharper copy waited for, from the task's folder — the whole beside the old one (the image now), a part zoomed in as its part; nothing set aside, the task woken", opts, async () => {
  const { w, shared } = await world();
  try {
    await w.ok(["task", "wait", "T1", "--images", "B1:23-24", "--on", "ostřejší snímky 23–24"]);
    const folder = path.join(shared, "inbox", (await task(w)).awaits!.folder);
    fs.mkdirSync(folder, { recursive: true });
    // 23: the archive's own scan, sharper; 24: the entry zoomed in
    lay(path.join(folder, "23.jpg"), encodeJpeg(big(23), 85));
    lay(path.join(folder, "24.jpg"), encodeJpeg(zoomed(resize(big(24), 600, 800), { x: 0.2, y: 0.3, w: 0.4, h: 0.3 }, 2.5, false), 85));
    const r = await w.ok(["media", "add", "--inbox", "--waiting"], { env: { STROM_DOWNLOAD_WAIT_MS: "0" } });
    assert.match(r.out, /back in the queue: T0001/, r.out);
    assert.doesNotMatch(r.out, /other-than|set aside/, r.out);
    const t = await task(w);
    assert.deepEqual([t.state, t.awaits], ["open", undefined]);
    const tree = Tree.open(w.cwd, w.env);
    const of = (n: number) => tree.list<Media>("media").filter((m) => !m.retracted && m.image === n && m.recordset === "B0001");
    assert.equal(of(23).length, 2, "the sharper copy beside the first, nothing withdrawn");
    const part = of(24).find((m) => m.part);
    assert.ok(part, "the zoomed entry registered as a part of 24");
    assert.ok(Math.abs(part.part!.x - 0.2) < 0.05 && Math.abs(part.part!.w - 0.4) < 0.05, JSON.stringify(part.part));
    assert.deepEqual(fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => /other-than/u.test(f)) : [], [], "nothing set aside to decide");
  } finally {
    w.cleanup();
  }
});

test("1202: the same file again for an image waited for sharper — nothing sharper there: the task back, that said; from the Strom app a new scan of it is no clash and replaces nothing", opts, async () => {
  const { w, shared } = await world();
  try {
    await w.ok(["task", "wait", "T1", "--images", "B1:23", "--on", "ostřejší snímek 23"]);
    const folder = path.join(shared, "inbox", (await task(w)).awaits!.folder);
    fs.mkdirSync(folder, { recursive: true });
    lay(path.join(folder, "23.jpg"), small(23));
    await w.ok(["media", "add", "--inbox", "--waiting"], { env: { STROM_DOWNLOAD_WAIT_MS: "0" } });
    let t = await task(w);
    assert.equal(t.state, "open");
    assert.match(JSON.stringify(t), /came again as the same file as the one registered — nothing sharper there/);
    assert.equal(media(w).length, 1);

    // waiting again; the app sends the sharper scan of 23 (no X-Strom-Replace): taken beside, nothing withdrawn
    await w.ok(["task", "wait", "T1", "--images", "B1:23", "--on", "ostřejší snímek 23"]);
    const file = path.join(w.dir, "Snímek 23.jpg");
    fs.writeFileSync(file, encodeJpeg(big(23), 85));
    const got = await w.ok(["media", "original", file, "--task", "T1", "--image", "23", "--name", "Snímek 23.jpg", "--json"]);
    assert.deepEqual([got.json.replaced, got.json.added.length, got.json.state], [[], 1, "open"], got.out);
    assert.equal(media(w).length, 2);
    // the same file once more from the app, waiting again: the task back, said
    await w.ok(["task", "wait", "T1", "--images", "B1:23", "--on", "ostřejší snímek 23"]);
    fs.writeFileSync(file, encodeJpeg(big(23), 85));
    const same = await w.ok(["media", "original", file, "--task", "T1", "--image", "23", "--name", "Snímek 23.jpg", "--json"]);
    assert.deepEqual([same.json.same, same.json.state], [true, "open"], same.out);
    t = await task(w);
    assert.match(JSON.stringify(t), /nothing sharper there/);
  } finally {
    w.cleanup();
  }
});

test("1202: strom media save --crop — the viewer zoomed in on the entry (its region, at most a quarter of the page), the file it saves registered as that part of the image at once, the task woken; a page or an image not registered refused", opts, async () => {
  const { w } = await world();
  try {
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["allow", "archive", "genbaza.pl", "--way", "browser"], { tty: true });
    const CLAUDE = { CLAUDECODE: "1" };
    // more than a quarter of the page, an image not registered, several images: refused, nothing written
    const page = await w.run(["media", "save", "T1", "--image", "23", "--at", PAGE(23), "--crop", "0,0,0.8,0.5"], { env: CLAUDE });
    assert.notEqual(page.code, 0);
    assert.match(page.out + page.err, /more than a quarter of the page/);
    const none = await w.run(["media", "save", "T1", "--image", "30", "--recordset", "B1", "--at", PAGE(30), "--crop", "0.1,0.2,0.4,0.3"], { env: CLAUDE });
    assert.notEqual(none.code, 0);
    assert.match(none.out + none.err, /image 30 of B0001 is not registered/);
    assert.notEqual((await task(w)).state, "waiting");

    const r = await w.ok(["media", "save", "T1", "--image", "23", "--recordset", "B1", "--at", PAGE(23), "--crop", "0.2,0.3,0.4,0.3", "--full", "--json"], { env: CLAUDE });
    assert.deepEqual(r.json.part, { x: 0.2, y: 0.3, w: 0.4, h: 0.3 });
    assert.match(r.json.script, /"region":\{"x":0\.2,"y":0\.3,"w":0\.4,"h":0\.3\}/);
    assert.match(r.json.script, /capture\(v, -1, plan\.region, plan\.region \? 2400 : 2000\)/);
    let t = await task(w);
    assert.deepEqual([t.state, t.awaits?.again], ["waiting", "23"]);

    // what the browser saved: the entry, zoomed in — a part of 23 where it was asked, never guessed
    const id = (JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")) as { id: string }).id;
    lay(path.join(downloads, `${r.json.file}.jpg`), encodeJpeg(zoomed(big(23), { x: 0.2, y: 0.3, w: 0.4, h: 0.3 }, 1, false), 85));
    assert.match(r.json.file, new RegExp(`^strom-${id.slice(0, 8)}-T0001-0023$`));
    const came = await w.ok(["media", "add", "--inbox", "--waiting"], { env: { STROM_DOWNLOAD_WAIT_MS: "0" } });
    assert.match(came.out, /back in the queue: T0001/, came.out);
    t = await task(w);
    assert.deepEqual([t.state, t.awaits], ["open", undefined]);
    const part = media(w).find((m) => m.part);
    assert.deepEqual(part?.part, { x: 0.2, y: 0.3, w: 0.4, h: 0.3 });
    assert.equal(media(w).filter((m) => !m.part).length, 1, "the image itself as it was");
  } finally {
    w.cleanup();
  }
});
