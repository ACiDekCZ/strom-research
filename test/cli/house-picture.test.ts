// A picture of a house taken into the research's materials (spec 145 T14): strom house add look-picture fetches the file
// itself (one polite request: robots.txt, https or a test's loopback), only a picture of at most 25 MB, and keeps it as
// a material of the house (a photo titled in the research language) and as an image of its look (house true, taken
// true) in the place of the one of the same page; an overview is a link only; summary.picture and lookImage (a link
// alone no more); the person's strom house picture and the bridge's POST /houses/picture (a task of its look that only
// takes them in, on top of the queue; made false once alive; picture.none, picture.has, an archive), the row's
// look.picture, and the device's decision. Synthetic data only (made-up names), with diacritics, decomposed input and a
// name in Cyrillic; a local server only, no network.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { testHooks } from "../../src/core/net.ts";
import { houseWork, housesOfTask } from "../../src/core/houses.ts";
import { houseBrief } from "../../src/core/houseauto.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { HOUSE_PICTURE_MAX } from "../../src/core/housepicture.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { blank } from "../../src/image/image.ts";
import type { House, Input, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const APP = "https://beta.stromapp.info";

testHooks.sleep = async () => {};
after(() => {
  delete testHooks.sleep;
});

const JPEG = Buffer.from(encodeJpeg(blank(60, 40, 1, 120), 85));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);

/** A local web of pictures: robots.txt, a JPEG, a PNG, a page, a file too big, a large one, one kept off, one gone. */
async function web(): Promise<{ base: string; hits: Record<string, number>; close: () => void }> {
  const hits: Record<string, number> = {};
  const big = Buffer.concat([JPEG.subarray(0, 4), Buffer.alloc(HOUSE_PICTURE_MAX + 1 - 4)]);
  const large = Buffer.concat([JPEG.subarray(0, 4), Buffer.alloc(21 * 1024 * 1024)]);
  const s = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url ?? "/");
    hits[p] = (hits[p] ?? 0) + 1;
    if (p === "/robots.txt") return res.writeHead(200, { "content-type": "text/plain" }).end("User-agent: *\nDisallow: /private\n");
    if (p === "/thumb/Lhota_č9.jpg") return res.writeHead(200, { "content-type": "image/jpeg" }).end(JPEG);
    if (p === "/thumb/Лхота-9.png") return res.writeHead(200, { "content-type": "image/png" }).end(PNG);
    if (p === "/page.html") return res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end("<p>Lhota</p>");
    if (p === "/fake.jpg") return res.writeHead(200, { "content-type": "image/jpeg" }).end("<p>no picture</p>");
    if (p === "/big.jpg") return res.writeHead(200, { "content-type": "image/jpeg" }).end(big);
    if (p === "/large.jpg") return res.writeHead(200, { "content-type": "image/jpeg" }).end(large);
    if (p === "/private/9.jpg") return res.writeHead(200, { "content-type": "image/jpeg" }).end(JPEG);
    return res.writeHead(404).end();
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  s.unref();
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, hits, close: () => s.close() };
}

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
    if (data) req.write(data);
    req.end();
  });
}

const open = (w: World) => Tree.open(w.cwd, w.env);
const house = (w: World, id: string) => open(w).get<House>(id)!;
const pictureTasks = (w: World, id: string) => open(w).list<Task>("task").filter((t) => !t.retracted && t.lookDo === "picture" && houseWork(t) === "look" && housesOfTask(t).includes(id));

/** Lhota (L0001) with the Lhotáks' no. 9 (A0001) and no. 14 (A0002), made by the person; the research language Czech. */
async function village(w: World): Promise<{ h9: string; h14: string }> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  const h9 = (await w.ok(["house", "add", "L0001", "9", "--name", "U Lhotáků".normalize("NFD"), "--json"])).json.house.id as string;
  const h14 = (await w.ok(["house", "add", "L0001", "14", "--json"])).json.house.id as string;
  return { h9, h14 };
}

test("a picture of the house taken in: fetched by strom, a material of the house and its look's image, in the place of the same page's; an overview a link; type, size, robots refused", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await web();
  try {
    const { h9, h14 } = await village(w);
    const page = `${srv.base}/wiki/Soubor:Lhota_č9`;
    const file = `${srv.base}/thumb/${encodeURIComponent("Lhota_č9.jpg")}`;
    // the house's look first
    const first = await w.run(["house", "add", "look-picture", h9, "--url", page, "--file", file], AGENT);
    assert.notEqual(first.code, 0);
    assert.match(first.err, /house add look/u);
    assert.equal(srv.hits["/thumb/Lhota_č9.jpg"], undefined, "nothing fetched without a look");
    // a link of the look (its licence: a link only under a free one, as before) — no picture taken in yet
    await w.ok(["house", "add", "look", h9, "--text", "přízemní chalupa, štítem k návsi", "--certainty", "guess", "--image", page, "--license", "CC BY-SA 4.0"], AGENT);
    let row = (await w.ok(["house", "list", "--json"])).json.houses.find((h: any) => h.id === h9);
    assert.deepEqual([row.summary.lookImage, row.summary.picture], [false, undefined]);
    // either --file or --overview
    assert.notEqual((await w.run(["house", "add", "look-picture", h9, "--url", page], AGENT)).code, 0);
    assert.notEqual((await w.run(["house", "add", "look-picture", h9, "--url", page, "--file", file, "--overview"], AGENT)).code, 0);
    // taken in: the agent's word, strom fetches it (robots.txt first); its licence written as given, never deciding
    const taken = (await w.ok(["house", "add", "look-picture", h9, "--url", page, "--file", file, "--credit", "Ратибор Лхотак", "--license", "all rights reserved", "--json"], AGENT)).json;
    assert.equal(srv.hits["/thumb/Lhota_č9.jpg"], 1);
    assert.equal(srv.hits["/robots.txt"], 1);
    const tree = open(w);
    const input = tree.get<Input>(taken.input)!;
    assert.deepEqual(
      [input.kind, input.from, input.state, input.mime, input.houses, input.title, input.size],
      ["photo", "research", "processed", "image/jpeg", [h9], "Obrázek domu (127.0.0.1)", JPEG.length],
    );
    assert.match(input.file!, /^inputs\/I\d+-Lhota_č9\.jpg$/u);
    assert.equal(input.file, input.file!.normalize("NFC"));
    assert.deepEqual(fs.readFileSync(path.join(w.cwd, input.file!)), JPEG);
    const h = house(w, h9);
    assert.deepEqual(h.look!.images, [{ file: input.id, sha: input.sha, mime: "image/jpeg", house: true, url: page, credit: "Ратибор Лхотак", license: "all rights reserved", at: h.look!.images![0]!.at, taken: true }]);
    assert.equal(h.look!.images![0]!.at!.slice(0, 10), "2026-11-18");
    assert.deepEqual(validateRecord(h as never), []);
    // the list's summary and the house whole: picture {file, sha, at, kind}, lookImage (kind in the terminal always; to the
    // Strom app by its gate, spec 145 T15: test/cli/house-find.test.ts)
    row = (await w.ok(["house", "list", "--json"])).json.houses.find((x: any) => x.id === h9);
    assert.deepEqual(row.summary.picture, { file: input.id, sha: input.sha, at: h.look!.images![0]!.at, kind: "photo" });
    assert.equal(row.summary.lookImage, true);
    const view = (await w.ok(["house", "show", h9, "--json"])).json;
    assert.deepEqual(view.house?.summary?.picture ?? view.summary?.picture, row.summary.picture);
    assert.ok((view.house?.materials ?? view.materials).some((m: any) => m.id === input.id && m.file === input.file));
    // the same page again (another file of it): the same image replaced, never two; the same content: the same material
    const again = (await w.ok(["house", "add", "look-picture", h9, "--url", page, "--file", `${srv.base}/thumb/${encodeURIComponent("Лхота-9.png")}`, "--json"], AGENT)).json;
    const h2 = house(w, h9);
    assert.equal(h2.look!.images!.length, 1);
    assert.deepEqual([h2.look!.images![0]!.file, h2.look!.images![0]!.mime], [again.input, "image/png"]);
    assert.match(open(w).get<Input>(again.input)!.file!, /^inputs\/I\d+-Лхота-9\.png$/u);
    // a new text of the look keeps what was taken in
    await w.ok(["house", "add", "look", h9, "--text", "zděná chalupa", "--certainty", "medium"], AGENT);
    assert.deepEqual(house(w, h9).look!.images, h2.look!.images);
    // an overview: its link only, nothing fetched, never the house's picture
    await w.ok(["house", "add", "look-picture", h9, "--url", "https://example.org/náves", "--overview", "--credit", "Lhoták"], AGENT);
    assert.deepEqual(house(w, h9).look!.images![1], { url: "https://example.org/náves", credit: "Lhoták", house: false });
    row = (await w.ok(["house", "list", "--json"])).json.houses.find((x: any) => x.id === h9);
    assert.equal(row.summary.picture.file, again.input, "the first picture of the house itself");
    // refused: not a picture by its type or by its content, too big, kept off by robots.txt, gone, not https
    for (const [url, why] of [
      [`${srv.base}/page.html`, /not a picture/u],
      [`${srv.base}/fake.jpg`, /no picture/u],
      [`${srv.base}/big.jpg`, /larger than 25 MB/u],
      [`${srv.base}/private/9.jpg`, /robots\.txt/u],
      [`${srv.base}/gone.jpg`, /404/u],
      ["http://example.org/9.jpg", /only https/u],
      [`https://user:secret@example.org/9.jpg`, /login/u],
    ] as const) {
      const r = await w.run(["house", "add", "look-picture", h9, "--url", `${srv.base}/jina`, "--file", url, "--json"], AGENT);
      assert.notEqual(r.code, 0, url);
      assert.match(`${r.err}${r.out}`, why, url);
      assert.match(`${r.err}${r.out}`, /--overview/u, "the way left: a link, or the look's words");
    }
    assert.equal(srv.hits["/private/9.jpg"], undefined, "robots.txt kept it off: never asked");
    assert.equal(house(w, h9).look!.images!.length, 2, "nothing written of a refused one");
    // the same content for another house: the same material, the house added to it
    await w.ok(["house", "add", "look", h14, "--text", "mlýn", "--certainty", "guess"], AGENT);
    const same = (await w.ok(["house", "add", "look-picture", h14.toLowerCase(), "--url", `${srv.base}/mlyn-jpeg`, "--file", file, "--json"], AGENT)).json;
    assert.equal(same.input, taken.input);
    assert.deepEqual(open(w).get<Input>(taken.input)!.houses, [h9, h14]);
    // larger than the research's own (20 MB): in the shared store
    const large = (await w.ok(["house", "add", "look-picture", h14, "--url", `${srv.base}/mlyn`, "--file", `${srv.base}/large.jpg`, "--json"], AGENT)).json;
    assert.match(open(w).get<Input>(large.input)!.file!, /^media:media[\\/]/u);
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("the pictures asked to be taken in: the person's strom house picture and the bridge's POST /houses/picture — a task of its look that only takes them, first; made false once alive; none, has, an archive", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await web();
  try {
    const { h9, h14 } = await village(w);
    await w.ok(["house", "add", "look", h9, "--text", "chalupa", "--certainty", "guess", "--image", "https://example.org/wiki/Lhota_9.jpg", "--license", "CC0"], AGENT);
    await w.ok(["house", "add", "look", h14, "--text", "mlýn", "--certainty", "guess"], AGENT);
    await w.ok(["house", "add", "look-picture", h14, "--url", "https://example.org/náves", "--overview"], AGENT);
    // the person's: an agent is refused
    const agent = await w.run(["house", "picture", h9, "--yes"], AGENT);
    assert.notEqual(agent.code, 0);
    assert.deepEqual(pictureTasks(w, h9), []);
    // no address of a picture of the house itself (an overview is none)
    const none = await w.run(["house", "picture", h14, "--yes", "--json"]);
    assert.notEqual(none.code, 0);
    assert.match(`${none.err}${none.out}`, /house\.picture\.none/u);
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      for (const f of ["house.picture", "house.takePicture"]) assert.ok(status.features.includes(f), f);
      for (const f of ["house.picture", "house.takePicture"] as const) assert.ok((BRIDGE_FEATURES as readonly string[]).includes(f), f);
      // asked in the app: a task of its look, only the pictures, on top of the queue; the bridge starts no agent
      const asked = await request(`${url}/houses/picture`, "POST", { house: "lhota|9" });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      assert.equal(asked.body.made, true);
      assert.equal(asked.body.house.id, h9);
      assert.ok(asked.body.head && asked.body.parent && asked.body.head !== asked.body.parent);
      const [t] = pictureTasks(w, h9);
      assert.equal(t!.id, asked.body.task);
      assert.deepEqual([t!.queueAt?.do, !!t!.asked, t!.what], ["next", true, "Převzetí obrázků domu Lhota 9 (U Lhotáků)"]);
      assert.deepEqual(validateRecord(t as never), []);
      // its brief: the addresses to take in, only that
      const brief = houseBrief(open(w), t!)!;
      assert.match(brief, /pictures of it to take in \(strom house add look-picture A\d+ .*<https:\/\/example\.org\/wiki\/Lhota_9\.jpg> \[CC0\]/u);
      assert.match(brief, /only takes the pictures of the house in/u);
      // the row: look.picture while its task is alive
      const row = ((await request(`${url}/houses`)).body.houses as any[]).find((h) => h.id === h9);
      assert.deepEqual(row.look, { status: "known", task: { state: "queued" }, picture: true });
      // again: the same task given back
      const again = await request(`${url}/houses/picture`, "POST", { house: h9 });
      assert.deepEqual([again.status, again.body.task, again.body.made], [200, asked.body.task, false]);
      assert.equal(pictureTasks(w, h9).length, 1);
      const cli = (await w.ok(["house", "picture", "Lhota", "9", "--yes", "--json"])).json;
      assert.deepEqual([cli.task, cli.made], [asked.body.task, false]);
      // refused: none to take, an unknown house, a strange body
      for (const [body, code, why, reason] of [
        [{ house: "lhota|14" }, 400, "house.body", "house.picture.none"],
        [{ house: "nowhere|1" }, 404, "house.unknown", undefined],
        [{ house: h9, more: 1 }, 400, "house.body", undefined],
      ] as const) {
        const r = await request(`${url}/houses/picture`, "POST", body);
        assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [code, why, reason], JSON.stringify([body, r.body]));
      }
      // looked for at a house the research does not know: told before it is offered (GET /houses/<key>) as when it is asked,
      // and no house, place or task is made of it
      const all = () => (["house", "place", "task"] as const).map((x) => open(w).count(x));
      const before = all();
      for (const key of ["лгота|1", "lhota dolní|7a"]) {
        const told = await request(`${url}/houses/${encodeURIComponent(key)}`);
        const find = await request(`${url}/houses/picture`, "POST", { house: key, find: true });
        assert.deepEqual([told.status, told.body.code, find.status, find.body.code], [404, "house.unknown", 404, "house.unknown"], JSON.stringify([told.body, find.body]));
      }
      assert.deepEqual(all(), before);
      // its picture taken in: refused as had
      await w.ok(["house", "add", "look-picture", h9, "--url", "https://example.org/wiki/Lhota_9.jpg", "--file", `${srv.base}/thumb/${encodeURIComponent("Lhota_č9.jpg")}`], AGENT);
      const has = await request(`${url}/houses/picture`, "POST", { house: h9 });
      assert.deepEqual([has.status, has.body.code, has.body.reasonCode], [400, "house.body", "house.picture.has"]);
      const h = (await request(`${url}/houses/${h9}`)).body;
      assert.equal(h.summary.picture.file, h.look.images[0].file);
      assert.equal(h.look.images[0].taken, true);
    } finally {
      await w.run(["live", "stop"]);
    }
    // an archive: refused, nothing written
    await w.ok(["mode", "archive"], { tty: true });
    const archived = await w.run(["house", "picture", h14, "--yes"]);
    assert.notEqual(archived.code, 0);
    const live = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      const r = await request(`${live.url}/houses/picture`, "POST", { house: h9 });
      assert.deepEqual([r.status, r.body.code], [409, "house.archive"], JSON.stringify(r.body));
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("the device's decision: POST houses/picture as houses/story (the person's word, carried to the bridge)", () => {
  const story = deviceAllows("POST", "houses/story", { house: "A12" });
  assert.deepEqual(deviceAllows("POST", "houses/picture", { house: "A12" }), { ...story, path: "houses/picture" });
  assert.equal(story.ok, true);
});

// 1214 (Milan at a research): a task that only took a house's picture in left it — another task waited for the decision
// about images of the same site (a record set's book), and the agent read it as a ban. strom fetches such a picture
// itself, one polite request; the question holds the books' images only: the brief says so.
test("a task of the pictures of a house: a question about a site's images waiting for the person holds none of the house's pictures there — said in its brief", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const { h9 } = await village(w);
    w.asks();
    await w.ok(["house", "add", "look", h9, "--text", "chalupa", "--certainty", "guess", "--image", "https://commons.example.org/wiki/Lhota_9.jpg", "--license", "CC0"], AGENT);
    await w.ok(["house", "picture", h9, "--yes"]);
    const [t] = pictureTasks(w, h9);
    assert.ok(t);
    assert.doesNotMatch(houseBrief(open(w), t!)!, /a question about the images of/u, "nothing waits: nothing said");
    // a question about the images of the same site (its image server), as a fetch of a book there leaves it
    const file = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ archives: {}, pending: [{ kind: "permission", key: "permission:upload.example.org", at: "2026-11-01T10:00:00.000Z", host: "upload.example.org", title: "Lhotský archiv", level: "restricted", way: "slow", choices: ["slow", "manual"], tries: 1 }] }));
    const brief = houseBrief(open(w), t!)!;
    assert.match(brief, /a question about the images of upload\.example\.org waits for the person: it holds the record sets' images \(strom fetch\) and the tasks that wait on it — never these pictures; take them in with strom house add look-picture/u);
    // a question about another site: nothing said
    fs.writeFileSync(file, JSON.stringify({ archives: {}, pending: [{ kind: "permission", key: "permission:archiv.lhota.example.net", at: "2026-11-01T10:00:00.000Z", host: "archiv.lhota.example.net", level: "restricted", way: "slow", choices: ["slow"], tries: 1 }] }));
    assert.doesNotMatch(houseBrief(open(w), t!)!, /a question about the images of/u);
  } finally {
    w.cleanup();
    clock.stop();
  }
});
