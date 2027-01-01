// A task put aside over images its agent's browser did not save, saved by hand before the next try (Milan, 1 January
// 2027): the bridge gives its item by its number alone, in the shape of one that waits for its images; what the person
// saves is taken as for a task that waits — all of it: back in the queue, a part: put aside on, its next try as it was;
// looking changes nothing and nothing is counted as waiting for the person. And a file the agent's browser saved only
// after the try was counted is taken at once, not at the next try.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { notBusy, readJsonFile, until, type World } from "../helpers.ts";
import { SETTLE_MS, inboxWaitOf } from "../../src/core/inboxwait.ts";
import { waitFileBase } from "../../src/core/browser.ts";
import { encodeImage } from "../../src/image/index.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { inboxOf, waitingFor } from "../../src/core/waiting.ts";
import type { Media, Task } from "../../src/core/model.ts";
import type { Tree } from "../../src/core/tree.ts";
import { AGENT, H, HOST, MIN, PAGE, lab, opts, runner } from "./save-postponed.helpers.ts";

/** A scan of its own for each number: no two the same, nor alike. */
const picture = (n: number, side = 96): Buffer => {
  const data = new Uint8Array(side * side * 3);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) data.fill((Math.floor(x / (n + 3)) + Math.floor(y / (2 * n + 1))) % 2 ? 230 : 20 + n * 5, (y * side + x) * 3, (y * side + x) * 3 + 3);
  return Buffer.from(encodeImage({ width: side, height: side, channels: 3, data }, "jpeg", 92));
};
const settledAt = (file: string) => {
  const past = new Date(Date.now() - 2 * SETTLE_MS);
  fs.utimesSync(file, past, past);
};
const sharedOf = async (w: World) => ((await w.ok(["config", "get", "shared", "--json"])).json as { value: string }).value;
/** A file the person saved into the task's folder. */
const byPerson = (dir: string, name: string, bytes: Buffer) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), bytes);
  settledAt(path.join(dir, name));
};
/** A file of image n the agent's browser saved for T0001. */
const byBrowser = (w: World, n: number, bytes: Buffer) => {
  const file = path.join(w.dir, "Stažené soubory", `${waitFileBase((readJsonFile(path.join(w.cwd, "strom.json")) as { id: string }).id, "T0001", n)}.jpg`);
  fs.writeFileSync(file, bytes);
  settledAt(file);
  return file;
};
const images = (t: Tree) => t.list<Media>("media").filter((m) => !m.retracted && m.recordset === "B0001");
const take = (w: World) => w.ok(["media", "add", "--inbox", "--waiting"]);

function ask(method: string, url: string, body?: Buffer, headers: Record<string, string> = {}): Promise<{ status: number; body: string; json: any }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers: { Origin: "https://beta.stromapp.info", ...(body ? { "Content-Length": String(body.length), "Content-Type": "application/octet-stream" } : {}), ...headers } }, (res) => {
      let b = "";
      res.on("data", (d) => (b += d));
      res.on("end", () => {
        let json: any;
        try {
          json = JSON.parse(b);
        } catch {
          json = undefined;
        }
        resolve({ status: res.statusCode ?? 0, body: b, json });
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}
const sha = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");

test("saved into its folder by hand: a part — put aside on, its next try and the count of tries as they were, only the rest missing; all — back in the queue, next, nothing of the put-aside left", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack, persons, queued }) => {
    await w.ok(["task", "add", "Jiný úkol", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b", "--priority", "5"]); // T2
    await tries("5-7", heldBack);
    const was = task();
    assert.equal(was.state, "parked");
    const shared = await sharedOf(w);
    const box = () => inboxOf(tree(), shared, task())!;
    assert.deepEqual([box().want, box().have, box().missing], [3, 0, [5, 6, 7]]);
    // the folder its session made gone: not made again for what nobody asked for
    fs.rmSync(box().dir, { recursive: true, force: true });
    await take(w);
    assert.equal(fs.existsSync(box().dir), false);

    byPerson(box().dir, "6.jpg", picture(6));
    await take(w);
    const t = task();
    assert.equal(t.state, "parked");
    assert.deepEqual([t.postponed, t.parkedUntil, t.parkedReason], [was.postponed, was.parkedUntil, was.parkedReason]);
    assert.deepEqual(images(tree()).map((m) => m.image), [6]);
    assert.deepEqual([box().have, box().missing], [1, [5, 7]]);
    assert.deepEqual(persons(), []);
    assert.equal(queued(), false);

    byPerson(box().dir, "5.jpg", picture(5));
    byPerson(box().dir, "7.jpg", picture(7));
    await take(w);
    const back = task();
    assert.equal(back.state, "open");
    assert.deepEqual([back.postponed, back.parkedUntil, back.parkedReason], [undefined, undefined, undefined]);
    assert.equal(back.queueAt?.do, "next");
    assert.ok(queued());
    assert.deepEqual(images(tree()).map((m) => m.image).sort(), [5, 6, 7]);
    assert.match((await w.ok(["check"])).out, /^ok/u);
  }));

test("files with no number in their names, as many as missing: onto them in order; beside a task that waits for its own images nothing of that one's changes", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await tries("5-6", heldBack);
    const shared = await sharedOf(w);
    const dir = inboxOf(tree(), shared, task())!.dir;
    await w.ok(["task", "add", "Jiný úkol", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2
    await w.ok(["task", "wait", "T2", "--images", "B1:20", "--on", "snímek 20"]);
    // one unnamed file: the waiting task's one image, as if the other were not there
    byPerson(dir, "Snímek obrazovky.jpg", picture(20));
    await take(w);
    assert.equal(tree().get<Task>("T0002")!.state, "open");
    assert.deepEqual(images(tree()).map((m) => m.image), [20]);
    assert.equal(task().state, "parked");
    byPerson(dir, "křest a.jpg", picture(5));
    byPerson(dir, "křest b.jpg", picture(6));
    await take(w);
    assert.equal(task().state, "open");
    assert.deepEqual(images(tree()).map((m) => m.image).sort((a, b) => a! - b!), [5, 6, 20]);
  }));

test("the same image saved by the person and by the agent's browser: nothing twice, nothing lost — the same file once, another scan beside it set aside, never written over", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await tries("5-6", heldBack);
    const dir = inboxOf(tree(), await sharedOf(w), task())!.dir;
    byPerson(dir, "5.jpg", picture(5));
    const same = byBrowser(w, 5, picture(5));
    await take(w);
    assert.deepEqual(images(tree()).map((m) => m.image), [5]);
    assert.equal(fs.existsSync(same), false);
    assert.equal(task().state, "parked");

    byPerson(dir, "6.jpg", picture(6));
    const other = byBrowser(w, 6, picture(30));
    await take(w);
    assert.equal(task().state, "open");
    assert.equal(fs.existsSync(other), false);
    const kept = [...images(tree()).map((m) => m.sha), ...(fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => sha(fs.readFileSync(path.join(dir, f)))) : [])];
    for (const n of [5, 6, 30]) assert.ok(kept.includes(sha(picture(n))), `the scan ${n} is kept`);
  }));

test("an image to be saved once more, its old copy registered: missing till its new one came", opts, () =>
  lab(async ({ w, tree, task, tries, later, heldBack }) => {
    const shared = await sharedOf(w);
    const old = path.join(w.dir, "5.jpg");
    fs.writeFileSync(old, picture(5, 48));
    await w.ok(["media", "add", old, "--recordset", "B1", "--image", "5"]);
    later(MIN);
    await w.ok(["session", "start", "T1"], { env: AGENT });
    for (let i = 0; i < 2; i++) {
      await w.ok(["media", "save", "T1", "--image", "5", "--at", PAGE(5), "--again"], { env: AGENT });
      heldBack();
      await w.ok(["media", "add", "--inbox", "--waiting"], { env: AGENT });
    }
    await w.ok(["session", "close", "--summary", "neuložil se", "--next", "dál"], { env: AGENT });
    if (task().state !== "parked") await tries("5", heldBack);
    assert.equal(task().state, "parked", JSON.stringify(task()));
    const box = inboxOf(tree(), shared, task())!;
    assert.deepEqual([box.want, box.missing], [1, [5]]);
    byPerson(box.dir, "5.jpg", picture(5, 192));
    await take(w);
    assert.equal(task().state, "open");
  }));

test("the bridge: GET waiting/<T…> gives its item with the page of the first image missing and its folder, changes nothing and adds it to no list; a file sent for it is taken as for a waiting task; none put aside, an archive: 404", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await w.ok(["task", "add", "Jiný úkol", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2
    await tries("5-6", heldBack);
    const was = task();
    assert.ok(BRIDGE_FEATURES.includes("waiting.later"));
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const get = (p: string) => notBusy(() => ask("GET", `${url}/${p}`));
    const send = (b: Buffer, h: Record<string, string>) => notBusy(() => ask("PUT", `${url}/media/${sha(b)}`, b, { "X-Strom-Task": "T0001", ...h }));
    try {
      const s = (await get("status")).json;
      assert.ok(s.features.includes("waiting.later"));
      const head = s.tree?.head ?? s.head;
      const r = await get("waiting/T0001");
      assert.equal(r.status, 200, r.body);
      const { item, rev } = r.json;
      if (head) assert.equal(rev, head);
      const shared = await sharedOf(w);
      const box = inboxOf(tree(), shared, was)!;
      assert.deepEqual([item.id, item.what, item.kind, item.on, item.url, item.actions, item.book], ["T0001", "Křest Jana", "images", was.parkedReason, PAGE(5), ["images", "folder"], "B0001"]);
      assert.deepEqual([item.inbox.dir, item.inbox.folder, item.inbox.recordset, item.inbox.images, item.inbox.want, item.inbox.have, item.inbox.missing], [box.dir, box.folder, "B0001", "5–6", 2, 0, [5, 6]]);
      assert.deepEqual(item.later, { at: was.postponed!.until, tries: 1, since: was.postponed!.since, recordset: "B0001", images: "5–6", says: was.parkedReason });
      assert.deepEqual(task(), was, "read, nothing changed");
      assert.deepEqual((await get("status")).json.waiting.map((x: { id: string }) => x.id), []);
      assert.deepEqual(waitingFor(tree(), { shared }).map((x) => x.item.id), []);
      for (const id of ["T0002", "T9999", "W-X-1"]) {
        const none = await get(`waiting/${id}`);
        assert.deepEqual([none.status, none.json.code], [404, "waiting.none"], id);
      }

      // a part, sent by the app: put aside on, only the rest left
      const one = await send(picture(5), { "X-Strom-Image": "5" });
      assert.equal(one.status, 200, one.body);
      assert.deepEqual([one.json.woken, one.json.state, one.json.images], [false, "parked", [5]]);
      assert.deepEqual([task().postponed, task().parkedUntil], [was.postponed, was.parkedUntil]);
      const again = await send(picture(5), { "X-Strom-Image": "5" });
      assert.deepEqual([again.status, again.json.same], [200, true], again.body);
      const clash = await send(picture(31), { "X-Strom-Image": "5" });
      assert.deepEqual([clash.status, clash.json.code], [409, "waiting.image-exists"], clash.body);
      const now = (await get("waiting/T0001")).json.item;
      assert.deepEqual([now.url, now.inbox.have, now.inbox.missing], [PAGE(6), 1, [6]], "the page of the first one missing now");
      const all = await send(picture(6), { "X-Strom-Image": "6" });
      assert.deepEqual([all.status, all.json.woken, all.json.state], [200, true, "open"], all.body);
      assert.equal(task().postponed, undefined);
      assert.equal((await get("waiting/T0001")).status, 404);
    } finally {
      await w.ok(["live", "stop"]);
    }
  }));

test("the bridge: a file the agent's browser saved only after the task was put aside is taken at once, and so is what the person saved into the folder", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await tries("5-6", heldBack);
    const was = task();
    Object.assign(w.env, { STROM_INBOX_POLL_MS: "300", STROM_INBOX_SETTLE_MS: "50" });
    await w.ok(["live", "start", "--json"]);
    try {
      const foreign = path.join(w.dir, "Stažené soubory", "dopis.jpg");
      fs.writeFileSync(foreign, picture(40));
      settledAt(foreign);
      byBrowser(w, 5, picture(5));
      await until("the late file taken", () => images(tree()).some((m) => m.image === 5), { state: () => task() });
      assert.equal(task().state, "parked");
      assert.deepEqual(task().postponed, was.postponed);
      assert.ok(fs.existsSync(foreign), "the person's own file is left alone");
      byPerson(inboxOf(tree(), await sharedOf(w), task())!.dir, "6.jpg", picture(6));
      await until("the person's file taken", () => task().state === "open", { state: () => task() });
    } finally {
      await w.ok(["live", "stop"]);
    }
  }));

test("strom run takes such a late file before its next try too: the task goes on at once", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await tries("5", heldBack);
    assert.equal(task().state, "parked");
    byBrowser(w, 5, picture(5));
    runner(w);
    const r = (await w.run(["run", "--agent", "script", "--max", "1", "--json"])).json as { sessions: { task: string }[] };
    assert.deepEqual(r.sessions.map((s) => s.task), ["T0001"]);
    assert.equal(task().postponed, undefined);
    assert.deepEqual(images(tree()).map((m) => m.image), [5]);
  }));

test("strom task show: by hand too, from the page of the first image missing into its folder; the link task&do=folder makes and opens it, nothing of the task changed", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await tries("5-7", heldBack);
    const was = task();
    const dir = inboxOf(tree(), await sharedOf(w), was)!.dir;
    byPerson(dir, "5.jpg", picture(5));
    await take(w);
    const out = (await w.ok(["task", "show", "T1"])).out;
    const line = out.split("\n").filter((l) => l.startsWith("byhand "));
    assert.equal(line.length, 1, out);
    assert.match(line[0]!, /^byhand snímky 6–7 jde mezitím uložit i ručně: stránka https:\/\/www\.archiv-lhota\.example\/kniha\/11\?snimek=6, složka .*inbox/u);
    fs.rmSync(dir, { recursive: true, force: true });
    const id = (readJsonFile(path.join(w.cwd, "strom.json")) as { id: string }).id;
    const open = async (what: string) => (await w.run(["link", "open", `strom-research://task?tree=${id}&task=T0001&do=${what}`], { tty: true, answers: [""] })).out;
    assert.match(await open("folder"), /Složka: .*inbox/u);
    assert.ok(fs.existsSync(dir));
    assert.match(await open("chat"), /už nečeká/u, "nothing else of a waiting task's");
    assert.deepEqual(task(), was);
  }));

test("a file that is no image of the book, and an archive's task: refused as for any task that does not wait", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    await tries("5", heldBack);
    const letter = path.join(w.dir, "dopis.txt");
    fs.writeFileSync(letter, "Lhoták");
    const r = await w.run(["intake", letter, "--answers", "T1"]);
    assert.notEqual(r.code, 0);
    assert.equal(task().state, "parked");
    await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const s = (await notBusy(() => ask("GET", `${url}/status`))).json;
      assert.ok(!s.features.includes("waiting.later"));
      assert.equal((await notBusy(() => ask("GET", `${url}/waiting/T0001`))).status, 404);
    } finally {
      await w.ok(["live", "stop"]);
    }
    assert.ok(tree());
  }));

for (const how of ["every try", "a session that recorded nothing after them"])
  test(`left to the person after ${how}: the link is the page of the first image still missing, not the book's beginning`, opts, () =>
    lab(async ({ w, tree, task, later, tries, heldBack }) => {
      await tries("5-7", heldBack);
      const dir = inboxOf(tree(), await sharedOf(w), task())!.dir;
      byPerson(dir, "5.jpg", picture(5));
      await take(w);
      // (an image that came begins the count anew: its three tries again)
      for (const hours of [1, 1, 6]) {
        later(hours * H + MIN);
        await tries("6-7", heldBack);
        assert.equal(task().state, "parked");
      }
      later(24 * H + MIN);
      if (how === "every try") await tries("6-7", heldBack);
      else {
        runner(w);
        for (let i = 0; i < 3 && task().state !== "waiting"; i++) await w.run(["run", "--agent", "script", "--max", "1", "--json"]);
      }
      const t = task();
      assert.equal(t.state, "waiting", JSON.stringify(t));
      assert.match(t.waitingOn!, new RegExp(`${HOST.replaceAll(".", "\\.")}/kniha/11\\?snimek=6(?!\\p{Nd})`, "u"));
      assert.doesNotMatch(t.waitingOn!, /snimek=1(?!\p{Nd})/u);
      assert.ok(!inboxWaitOf(tree(), t)!.later);
    }));
