// The picture of a house the person chose by hand, carried through the research to their other devices (spec 145 T38,
// B1–B5; core/houseportraits.ts): kept and given out byte for byte, taken off, two devices that chose differently, an
// older app that sends none, nothing of the family tree touched, and what an agent could make up in .strom. Made-up
// names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, notBusy } from "../helpers.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";
import { FREE, jpeg, lhota, MAP, OWN, STREET, url, type Json } from "../house-portraits.helpers.ts";
import { PORTRAIT_EARLIER_MAX, portraitBytes, portraitList, portraitPrivate, portraitsStatus, takePortrait } from "../../src/core/houseportraits.ts";
import { houseRows } from "../../src/core/houses.ts";
import { acquireLock } from "../../src/core/lock.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AI = /agent|\bAI\b|umělá inteligence|Claude|Codex|OpenCode|Grok|Antigravity|\bmodel/i;
const H12 = "lhota|12";
const NOW = new Date("2027-01-10T12:00:00.000Z");
const day = (d: number) => `2027-01-0${d}T10:00:00.000Z`;
const A = jpeg(120, 80, 1);
const B = jpeg(120, 80, 2);
const C = jpeg(120, 80, 3);

async function village(t: TestContext): Promise<{ w: World; tree: () => Tree; give: (b: Json, now?: Date) => ReturnType<typeof takePortrait>; of: (house?: string) => Json | undefined }> {
  const w = new World();
  t.after(() => w.cleanup());
  await w.withTree("Lhotákovi");
  await lhota(w);
  const tree = () => Tree.open(w.cwd, w.env);
  return { w, tree, give: (b, now = NOW) => takePortrait(tree(), { house: H12, ...b }, now), of: (house = H12) => portraitList(tree()).portraits.find((p) => p.house === house) };
}

const code = (run: () => unknown): string => {
  try {
    run();
  } catch (e) {
    return String((e as { code?: string }).code);
  }
  return "taken";
};

const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const dirty = (w: World) => execFileSync("git", ["status", "--porcelain"], { cwd: w.cwd, encoding: "utf8" });
const imagesKept = (w: World) => fs.readdirSync(path.join(w.cwd, ".strom", "portraits", "img")).length;

test("two devices chose differently: the newer holds, the older can be put back; a time nobody knows never replaces; taken off travels too", opts, async (t) => {
  const { w, give, of, tree } = await village(t);
  assert.equal(portraitsStatus(tree(), houseRows(tree())), undefined, "none given: nothing said");

  const first = give({ portrait: url(A), source: FREE, at: day(2) });
  assert.equal(first.applied, "current");
  // another device, later: it holds; the one before is kept
  const second = give({ portrait: url(B), source: STREET, at: day(4) });
  assert.deepEqual([second.applied, of()!.earlier.map((e: Json) => e.rev)], ["current", [first.entry.rev]]);
  // a third, chosen before it and sent late (its phone was off): kept, it does not hold
  const late = give({ portrait: url(C), source: OWN, at: day(3) });
  assert.deepEqual([late.applied, (late.entry as Json).rev, of()!.earlier.length], ["earlier", second.entry.rev, 2]);
  // an app that does not know when it was chosen: never over what is there
  const unknown = give({ portrait: url(jpeg(90, 60, 9)), source: FREE });
  assert.deepEqual([unknown.applied, of()!.rev], ["earlier", second.entry.rev]);
  // the same again (an answer lost): the same one, nothing more kept
  const again = give({ portrait: url(B), source: STREET, at: day(4) });
  assert.deepEqual([again.applied, again.rev, of()!.earlier.length], ["same", unknown.rev, 3]);

  // the older put back
  const back = give({ restore: first.entry.rev });
  assert.deepEqual([back.applied, of()!.portrait.sha, of()!.source], ["current", (first.entry as Json).portrait.sha, FREE]);
  assert.ok(of()!.earlier.some((e: Json) => e.rev === second.entry.rev), "what held can be put back in its turn");
  assert.equal(code(() => give({ restore: "0123456789abcdef" })), "portrait.unknown");

  // taken off, knowing what holds: by a clock far behind too; the pictures stay to be put back
  const off = give({ remove: true, at: day(1), base: of()!.rev });
  assert.deepEqual([off.applied, of()!.removed, of()!.portrait, of()!.source], ["current", true, undefined, undefined]);
  assert.equal(portraitsStatus(tree(), houseRows(tree()))!.count, 0);
  assert.ok(of()!.earlier.some((e: Json) => e.rev === first.entry.rev));
  // a device that does not know it was taken off, nor when it chose: it stays off
  assert.deepEqual([give({ portrait: url(A), source: FREE }).applied, of()!.removed], ["earlier", true]);
  // an older removal never takes off what was chosen later
  give({ portrait: url(C), source: OWN, at: "2027-01-10T11:59:59.000Z", base: of()!.rev });
  assert.equal(give({ remove: true, at: day(5) }).applied, "earlier");
  assert.equal(of()!.removed, undefined);
  assert.equal(dirty(w), "");
});

test("a clock ahead counts as now; at most so many earlier ones, and no image nobody names is kept", opts, async (t) => {
  const { w, give, of } = await village(t);
  give({ portrait: url(A), source: FREE, at: "2031-05-05T00:00:00.000Z" });
  assert.equal(of()!.at, NOW.toISOString(), "a phone in another year does not hold for ever");
  assert.equal(give({ portrait: url(B), source: FREE, at: "2027-01-10T12:00:01.000Z" }, new Date("2027-01-10T12:00:01.000Z")).applied, "current");
  for (let i = 0; i < PORTRAIT_EARLIER_MAX + 3; i++) give({ portrait: url(jpeg(60, 40, 20 + i)), source: FREE, base: of()!.rev }, new Date(NOW.getTime() + 60_000 * (i + 1)));
  assert.equal(of()!.earlier.length, PORTRAIT_EARLIER_MAX);
  assert.equal(imagesKept(w), PORTRAIT_EARLIER_MAX + 1);
  // the same picture at two houses is kept once, and stays while one of them names it
  const shared = jpeg(70, 50, 77);
  takeAt("lhota|9", shared);
  takeAt("lhota|30", shared);
  assert.equal(imagesKept(w), PORTRAIT_EARLIER_MAX + 2);
  function takeAt(house: string, b: Buffer): void {
    assert.equal(give({ house, portrait: url(b), source: FREE, at: day(3) }).applied, "current");
  }
});

test("the folders of the pictures are the account's alone: made so, and those an older strom left open closed by the next picture and by the bridge as it starts", opts, async (t) => {
  const { w, give } = await village(t);
  t.after(() => w.run(["live", "stop"]));
  const dirs = [path.join(w.cwd, ".strom", "portraits"), path.join(w.cwd, ".strom", "portraits", "img")];
  const modes = () => dirs.map((d) => (fs.statSync(d).mode & 0o777).toString(8));
  const open = () => dirs.forEach((d) => fs.chmodSync(d, 0o755));
  give({ portrait: url(A), source: FREE });
  assert.deepEqual(modes(), ["700", "700"]);
  open();
  give({ portrait: url(B), source: FREE });
  assert.deepEqual(modes(), ["700", "700"], "the next picture");
  open();
  await w.ok(["live", "start", "--json"]);
  assert.deepEqual(modes(), ["700", "700"], "the bridge started");
});

test("what is taken: a JPEG of its size chosen by the person; anything else refused and nothing kept", opts, async (t) => {
  const { w, give } = await village(t);
  const png = url(jpeg(20, 20), "png");
  const wide = url(jpeg(1601, 8));
  const big = url(Buffer.concat([jpeg(60, 40), Buffer.alloc(1024 * 1024)]));
  const cases: [string, Json][] = [
    ["portrait.auto", { portrait: url(A), source: { ...FREE, by: "auto" } }],
    ["portrait.image", { portrait: png, source: FREE }],
    ["portrait.image", { portrait: `data:image/jpeg;base64,${Buffer.from("<svg onload=alert(1)>").toString("base64")}`, source: FREE }],
    ["portrait.image", { portrait: "https://obrazky.example/x.jpg", source: FREE }],
    ["portrait.large", { portrait: wide, source: FREE }],
    ["portrait.large", { portrait: big, source: FREE }],
    ["portrait.large", { portrait: url(A), photo: url(jpeg(2401, 8)), source: FREE }],
    ["house.body", { portrait: url(A) }],
    ["house.body", { portrait: url(A), source: { ...FREE, from: { kind: "web", url: "file:///etc/passwd" } } }],
    ["house.body", { portrait: url(A), source: { ...FREE, region: { x: 0 } } }],
    ["house.body", { portrait: url(A), source: { ...FREE, credit: "ž".repeat(9000) } }],
    ["house.body", { portrait: url(A), source: FREE, at: "včera" }],
    ["house.body", { portrait: url(A), source: FREE, remove: true }],
    ["house.body", { remove: "ano" }],
    ["house.body", { restore: "../../x" }],
    ["house.body", {}],
    ["house.unknown", { house: "lhota|777", portrait: url(A), source: FREE }],
  ];
  for (const [want, b] of cases) assert.equal(code(() => give(b)), want, `${want}: ${JSON.stringify(b).slice(0, 120)}`);
  assert.deepEqual(fs.existsSync(path.join(w.cwd, ".strom", "portraits", "img")), false);
  assert.equal(give({ portrait: url(jpeg(1600, 8)), photo: url(jpeg(2400, 8)), source: FREE }).applied, "current");
});

test("private unless it is sure it is not", () => {
  for (const s of [FREE, MAP, { ...FREE, private: false }, { ...FREE, from: { kind: "research", file: "I0001/1.jpg", sha: "a".repeat(64) } }]) assert.equal(portraitPrivate(s), false, JSON.stringify(s));
  for (const s of [STREET, OWN, { ...FREE, private: true }, { ...FREE, private: "ano" }, { ...FREE, view: "street" }, { ...FREE, view: "něco nového" }, { ...FREE, license: undefined }, { ...FREE, license: "all rights reserved" }, { ...FREE, license: "CC BY-NC 4.0" }, { ...FREE, from: { kind: "něco nového" } }, { ...FREE, from: undefined }, undefined]) assert.equal(portraitPrivate(s), true, JSON.stringify(s));
});

test("a place renamed keeps the picture of its house, two places made one hold the newer one; a house not there just now is not said, and comes back", opts, async (t) => {
  const { w, give, of } = await village(t);
  await w.ok(["place", "add", "Lhotka", "--kind", "village"]); // L0002
  const who = (await w.ok(["person", "add", "Vavřinec /Lhoták/", "--json"])).json.person.id as string;
  const fact = (await w.ok(["event", "add", who, "RESI", "--date", "1860", "--place", "Lhotka", "--house", "12", "--json"])).json.event.id as string;
  give({ portrait: url(A), source: FREE, at: day(2) });
  const newerOne = give({ house: "lhotka|12", portrait: url(B), source: OWN, at: day(4) });

  await w.ok(["event", "edit", fact, "--house", "44", "--reason", "jiné číslo"], { tty: true });
  assert.equal(of("lhotka|12"), undefined);
  assert.equal(of("lhotka|44"), undefined, "never guessed to another house");
  await w.ok(["event", "edit", fact, "--house", "12", "--reason", "zpět"], { tty: true });
  assert.equal(of("lhotka|12")!.rev, newerOne.entry.rev);

  await w.ok(["place", "merge", "L0002", "--into", "L0001", "--reason", "totéž místo"], { tty: true });
  const now = of()!;
  assert.deepEqual([now.rev, now.earlier.length, now.earlier[0]?.portrait.bytes], [newerOne.entry.rev, 1, A.length]);
  // the next choice writes them as one
  give({ portrait: url(C), source: FREE, base: now.rev });
  assert.equal(fs.readdirSync(path.join(w.cwd, ".strom", "portraits")).filter((n) => n.endsWith(".bin")).length, 1);
  assert.equal(of()!.earlier.length, 2);
});

test("made up, swapped or led out of the research: none of it is a picture, and no picture is lost by it", opts, async (t) => {
  const { w, give, of, tree } = await village(t);
  const mine = give({ portrait: url(A), source: FREE, at: day(2) });
  give({ house: "lhota|9", portrait: url(B), source: STREET, at: day(3) });
  const dir = path.join(w.cwd, ".strom", "portraits");
  const recs = fs.readdirSync(dir).filter((n) => n.endsWith(".bin"));
  const imgs = fs.readdirSync(path.join(dir, "img"));
  assert.deepEqual([recs.length, imgs.length], [2, 2]);
  const read = (f: string) => fs.readFileSync(path.join(dir, f));
  const [i0, i1] = imgs.map((n) => read(path.join("img", n))) as [Buffer, Buffer];

  // two images swapped: neither is given out
  fs.writeFileSync(path.join(dir, "img", imgs[0]!), i1);
  fs.writeFileSync(path.join(dir, "img", imgs[1]!), i0);
  for (const n of imgs) assert.equal(portraitBytes(tree(), n.replace(".bin", "")), undefined);
  fs.writeFileSync(path.join(dir, "img", imgs[0]!), i0);
  fs.writeFileSync(path.join(dir, "img", imgs[1]!), i1);
  assert.deepEqual(portraitBytes(tree(), (mine.entry as Json).portrait.sha), A);

  // records in plain words, one under another's name: as if they were not there
  const r0 = read(recs[0]!);
  const plain = JSON.stringify({ house: "lhota|30", rev: "0".repeat(16), at: day(9), source: FREE, portrait: (mine.entry as Json).portrait, earlier: [] });
  fs.writeFileSync(path.join(dir, "00000000000000aa.bin"), plain);
  fs.writeFileSync(path.join(dir, "00000000000000bb.bin"), r0);
  assert.deepEqual(portraitList(tree()).portraits.map((p) => p.house), ["lhota|12", "lhota|9"]);
  // …and while there is a record nobody can read, no image is thrown away for it
  give({ house: "lhota|30", portrait: url(C), source: FREE, at: day(4) });
  assert.equal(imagesKept(w), 3);

  // a link in the place of an image or of the folder: never followed, nothing written outside
  const outside = path.join(w.dir, "venku");
  fs.mkdirSync(path.join(outside, "img"), { recursive: true });
  fs.writeFileSync(path.join(outside, "tajne.txt"), "tajné");
  const sha = (mine.entry as Json).portrait.sha as string;
  fs.rmSync(path.join(dir, "img", `${sha}.bin`));
  fs.symlinkSync(path.join(outside, "tajne.txt"), path.join(dir, "img", `${sha}.bin`));
  assert.equal(portraitBytes(tree(), sha), undefined);
  for (const bad of ["../../strom.json", "..", sha.slice(1), `${sha}/..`]) assert.equal(portraitBytes(tree(), bad), undefined, bad);
  fs.renameSync(dir, `${dir}-away`);
  fs.symlinkSync(outside, dir);
  assert.notEqual(code(() => give({ portrait: url(C), source: FREE, at: day(5) })), "taken");
  assert.deepEqual([fs.readdirSync(outside).sort(), fs.readdirSync(path.join(outside, "img"))], [["img", "tajne.txt"], []]);
  fs.rmSync(dir);
  fs.renameSync(`${dir}-away`, dir);

  // the image given again mends what was spoiled
  fs.rmSync(path.join(dir, "img", `${sha}.bin`));
  assert.equal(give({ portrait: url(A), source: FREE, at: day(2) }).applied, "same");
  assert.deepEqual(portraitBytes(tree(), sha), A);
  assert.equal(of()!.rev, mine.entry.rev);
});

type Answer = { status: number; type: string; bytes: Buffer; body: any };
const asked = (u: string, body?: unknown): Promise<Answer> =>
  new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(typeof body === "string" ? body : JSON.stringify(body), "utf8");
    const req = http.request(u, { agent: false, method: data ? "POST" : "GET", headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      const parts: Buffer[] = [];
      res.on("data", (c: Buffer) => parts.push(c));
      res.on("end", () => {
        const bytes = Buffer.concat(parts);
        const type = res.headers["content-type"] ?? "";
        resolve({ status: res.statusCode ?? 0, type, bytes, body: type.includes("json") ? JSON.parse(bytes.toString("utf8")) : undefined });
      });
    });
    req.on("error", reject);
    req.end(data);
  });

test("the bridge: chosen on the computer, on the phone the same picture, cut, source, author and licence; taken off on the phone; nothing of the family tree changes", opts, async (t) => {
  const w = new World();
  await w.withTree("Lhotákovi");
  await lhota(w);
  const site = await devicesOn(w);
  t.after(async () => {
    await w.run(["phone", "off"]);
    await w.run(["live", "stop"]);
    w.cleanup();
    await site.close();
  });
  const at = (await w.ok(["live", "start", "--json"])).json.url as string;
  const phone = await pairDevice(at, site.origin);
  const before = { head: head(w), status: (await notBusy(() => asked(`${at}/status?app=3.60.0`))).body as Json, ged: (await notBusy(() => asked(`${at}/tree.ged`))).bytes };
  assert.ok(before.status.features.includes("house.portrait"));
  assert.equal(before.status.houses.portraits, undefined);
  assert.deepEqual((await notBusy(() => phone.x("GET", "houses/portraits"))).body.portraits, []);

  // B1, B4: the computer sends what it has, the whole photo and the view from above with it
  const big = jpeg(1200, 900, 5);
  const photo = jpeg(1000, 800, 6);
  const sent = await notBusy(() => asked(`${at}/houses/portrait`, { house: H12, portrait: url(big), photo: url(photo), top: { image: url(C), source: MAP }, source: { ...STREET, novePole: "věta" } }));
  assert.deepEqual([sent.status, sent.body.applied], [200, "current"], JSON.stringify(sent.body).slice(0, 300));
  const list = await notBusy(() => phone.x("GET", "houses/portraits"));
  const row = list.body.portraits[0] as Json;
  assert.deepEqual([list.status, list.body.portraits.length, row.house, row.source, row.private, row.top.source, row.at !== undefined], [200, 1, H12, { ...STREET, novePole: "věta" }, true, MAP, true], JSON.stringify(list.body));
  for (const [img, want] of [[row.portrait, big], [row.photo, photo], [row.top, C]] as const) {
    const got = await asked(`${at}/houses/portraits/${img.sha}`);
    assert.deepEqual([got.status, got.type, got.bytes.equals(want), img.bytes], [200, "image/jpeg", true, want.length]);
    assert.equal((await phone.x("GET", `houses/portraits/${img.sha}`)).text, want.toString("utf8"), "the same through the gateway");
  }
  assert.deepEqual([(await asked(`${at}/houses/portraits/${"0".repeat(64)}`)).body.code, (await asked(`${at}/houses/portraits/..%2F..%2Fstrom.json`)).status], ["portrait.unknown", 404]);

  // /status says when to read again; the phone takes it off (B1), the computer hears of it
  const status = async () => (await notBusy(() => asked(`${at}/status?app=3.60.0`))).body as Json;
  const one = await status();
  assert.deepEqual(one.houses.portraits, { rev: list.body.rev, count: 1 });
  const off = await notBusy(() => phone.x("POST", "houses/portrait", { house: H12, remove: true, base: row.rev }));
  assert.deepEqual([off.status, off.body.applied, off.body.entry.removed], [200, "current", true], JSON.stringify(off.body));
  const two = await status();
  assert.deepEqual([two.houses.portraits.count, two.houses.portraits.rev !== one.houses.portraits.rev], [0, true]);
  const put = await notBusy(() => phone.x("POST", "houses/portrait", { house: H12, restore: row.rev }));
  assert.deepEqual([put.body.applied, put.body.entry.portrait.sha], ["current", row.portrait.sha]);

  // refused with its code
  for (const [want, b] of [[[400, "portrait.auto"], { house: H12, portrait: url(A), source: { ...FREE, by: "auto" } }], [[404, "house.unknown"], { house: "lhota|777", portrait: url(A), source: FREE }], [[413, "portrait.large"], { house: H12, portrait: url(jpeg(1601, 8)), source: FREE }], [[400, "house.body"], "x".repeat(7 * 1024 * 1024)]] as const) {
    const r = await notBusy(() => asked(`${at}/houses/portrait`, b));
    assert.deepEqual([r.status, r.body.code], want);
  }
  // another picture being kept just now: asked again in a while, never a failure of the bridge
  const held = acquireLock(path.join(w.cwd, ".strom", "portraits", "lock"), { owner: "portrait", waitMs: 2000, staleMs: 30_000 });
  const busy = await asked(`${at}/houses/portrait`, { house: H12, portrait: url(A), source: FREE });
  held();
  assert.deepEqual([busy.status, busy.body.code], [503, "research.busy"]);

  // B5: an older app knows nothing of it: its send of the tree, without a word of pictures, takes none away
  const ged = (await notBusy(() => asked(`${at}/tree.ged`))).bytes;
  const plain = (b: Buffer) => b.toString("utf8").replace(/^\d (?:DATE|TIME|_AT|_EXPORTED|CHAN) .*$/gmu, "");
  assert.equal(plain(ged), plain(before.ged), "the family tree's file as it was");
  const zero = await notBusy(() => asked(`${at}/sync`, ged.toString("utf8")));
  assert.equal(zero.status, 200, JSON.stringify(zero.body));
  assert.equal((await notBusy(() => phone.x("GET", "houses/portraits"))).body.portraits[0].portrait.sha, row.portrait.sha);

  // nothing to send, nothing written: no commit, no file git knows, the head an app compares with
  assert.deepEqual([head(w), dirty(w), (await status()).head], [before.head, "", before.status.head]);
  const back = path.join(w.dir, "zpet.ged");
  fs.writeFileSync(back, ged);
  assert.deepEqual((await w.ok(["sync", back, "--json"])).json.changes, []);
  assert.match((await w.ok(["check"])).out, /^ok/);

  // tidying leaves them, and so does a new bridge
  await w.ok(["tidy", "--yes"], { tty: true });
  await w.ok(["live", "stop"]);
  const next = (await w.ok(["live", "start", "--json"])).json.url as string;
  assert.equal((await asked(`${next}/houses/portraits/${row.portrait.sha}`)).bytes.equals(big), true);
});

test("an archive keeps and gives them too, and says nothing of an agent", opts, async (t) => {
  const w = new World();
  await w.withTree("Lhotákovi");
  await lhota(w);
  await w.ok(["mode", "archive"], { tty: true });
  t.after(async () => {
    await w.run(["live", "stop"]);
    w.cleanup();
  });
  const at = (await w.ok(["live", "start", "--json"])).json.url as string;
  const was = head(w);
  const r = await notBusy(() => asked(`${at}/houses/portrait`, { house: H12, portrait: url(A), source: FREE, at: day(1) }));
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const status = (await notBusy(() => asked(`${at}/status?app=3.60.0`))).body as Json;
  assert.deepEqual([status.houses.portraits.count, head(w)], [1, was]);
  const said = [r.body, (await notBusy(() => asked(`${at}/houses/portraits`))).body, (await notBusy(() => asked(`${at}/houses/portrait`, { house: H12 }))).body];
  assert.doesNotMatch(JSON.stringify(said), AI);
});
