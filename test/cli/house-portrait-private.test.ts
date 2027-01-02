// A picture of a house for private use alone — a snapshot of a street, a photo nobody can say the licence of — goes only
// to the person's own devices (spec 145 T38 B2): it is looked for, by its words, its address, its hash and its bytes, in
// everything that leaves the research or that an agent is shown. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { inflateSync } from "node:zlib";
import { hasGit } from "../helpers.ts";
import { jpeg, OWN, STREET, url, type Json } from "../house-portraits.helpers.ts";
import { APP_SHOWS_HANDOVER } from "../../src/core/stromapp.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { app, done, openedFrom, recipient, TO, type App } from "./handover-app.helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 300_000 };
const tty = { tty: true };
const AGENT = { env: { CLAUDECODE: "1" } };

const STREET_JPEG = jpeg(400, 300, 41);
const OWN_JPEG = jpeg(300, 300, 42);
const OWN_SAID = { ...OWN, credit: "Otiskla Zdenka Uličnická" };
const sha = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");
/** What would give a picture away: its words, its address, its hash, a piece of its bytes — as they are and in base64. */
const MARKS: Buffer[] = [
  ...["Uličnická", "Ulicnicka", "ulice.example", "tajne-4711", sha(STREET_JPEG), sha(OWN_JPEG)].map((x) => Buffer.from(x, "utf8")),
  ...[STREET_JPEG, OWN_JPEG].flatMap((b) => [b.subarray(900, 932), Buffer.from(b.subarray(900, 930).toString("base64"), "latin1")]),
];
const found = (b: Buffer): string[] => MARKS.flatMap((m, i) => (b.includes(m) ? [`mark ${i}`] : []));

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : e.isFile() ? [path.join(dir, e.name)] : []));
}

/** What is in a file, a ZIP's entries unpacked (one in a ZIP too) and an object of git's. */
function inside(name: string, bytes: Buffer, tmp: string): [string, Buffer][] {
  if (bytes.length > 4 && bytes.readUInt32LE(0) === 0x04034b50) {
    const f = path.join(tmp, `${crypto.randomUUID()}.zip`);
    fs.writeFileSync(f, bytes);
    return [[name, bytes], ...readZip(f).filter((e) => !e.name.endsWith("/")).flatMap((e) => inside(`${name}/${e.name}`, readEntry(f, e), tmp))];
  }
  try {
    return bytes[0] === 0x78 ? [[name, bytes], [`${name} (unpacked)`, inflateSync(bytes)]] : [[name, bytes]];
  } catch {
    return [[name, bytes]];
  }
}

async function chosen(a: App): Promise<{ house: string; rows: Json[] }> {
  // a house of the research: of what the package brought when it has one, else a fact of a person of it
  const person = (await a.w.ok(["find", "Lhot", "--json"], { cwd: a.root })).json as Json;
  const who = /"(P\d{4})"/u.exec(JSON.stringify(person))?.[1] ?? "P0001";
  await a.w.ok(["event", "add", who, "RESI", "--date", "1850", "--place", "Lhota", "--house", "71"], { cwd: a.root, ...tty });
  const list = (await a.w.ok(["house", "list", "--json"], { cwd: a.root })).json as Json;
  const house = (list.houses as Json[]).map((h) => h.key as string).find((k) => k.endsWith("|71"))!;
  assert.ok(house, JSON.stringify(list).slice(0, 400));
  // the one that holds and an earlier one: both private
  for (const [img, source] of [[OWN_JPEG, OWN_SAID], [STREET_JPEG, STREET]] as const) {
    const had = (await a.get("houses/portraits")).json.portraits[0] as Json | undefined;
    const r = await a.post("houses/portrait", { house, portrait: url(img), photo: url(img), source, ...(had ? { base: had.rev } : {}) });
    assert.deepEqual([r.status, r.json.applied, r.json.entry?.private], [200, "current", true], JSON.stringify(r.json).slice(0, 300));
  }
  const rows = (await a.get("houses/portraits")).json.portraits as Json[];
  assert.ok(found(Buffer.from(JSON.stringify(rows))).length >= 5, "the marks are those of the pictures");
  assert.equal(rows[0]!.earlier.length, 1);
  return { house, rows };
}

test("private pictures of a house are in no file that leaves the research: every family tree, a package, a task handed over and its result, the history", opts, async () => {
  const a = await app();
  let b: App | undefined;
  try {
    await chosen(a);
    await a.w.ok(["config", "set", "strom.version", APP_SHOWS_HANDOVER!]);
    const out = path.join(a.w.home, "out");
    fs.mkdirSync(out);
    const at = (n: string) => path.join(out, n);
    for (const kind of ["strom", "standard"]) {
      for (const living of ["full", "initials", "surname", "hidden", "omit"]) await a.w.ok(["export", "gedcom", "--for", kind, "--living", living, "--out", at(`${kind}-${living}.ged`)]);
      for (const more of [[], ["--extended"]]) await a.w.ok(["export", "gedcom", "--for", kind, "--person", "P0001", ...more, "--out", at(`${kind}-osoba${more.length}.ged`)]);
    }
    await a.w.ok(["export", "gedcom", "--for", "both"]);
    await a.w.ok(["pack", "--out", at("zaloha.zip")], tty);
    const hand = at("ukol.zip");
    await a.w.ok(["task", "hand", "T0001", "--to", TO, "--out", hand, "--yes"], tty);
    // whoever works on it chooses pictures of their own: no more in the result than in the task
    b = await openedFrom(await recipient(), fs.readFileSync(hand));
    await chosen(b);
    await b.w.ok(["task", "return", "--out", at("vysledek.zip")], { ...tty, cwd: b.root });

    // (the bridge ended first: it writes its own files aside and renames them)
    await a.w.ok(["live", "stop"], { cwd: a.root });
    const all = [...files(out), ...files(path.join(a.root, "output")), ...files(path.join(a.root, "data")), ...files(path.join(a.root, ".git"))];
    assert.ok(all.length > 30, String(all.length));
    const bad = all.flatMap((f) => inside(path.relative(a.w.dir, f), fs.readFileSync(f), a.w.dir).flatMap(([n, x]) => found(x).map((m) => `${n}: ${m}`)));
    assert.deepEqual(bad, []);
    const packed = readZip(at("zaloha.zip")).map((e) => e.name);
    assert.deepEqual(packed.filter((n) => n.includes("portraits")), []);
    // the whole history in words too (packed objects)
    assert.deepEqual(found(execFileSync("git", ["log", "--all", "-p", "--text"], { cwd: a.root, maxBuffer: 256 * 1024 * 1024 })), []);
  } finally {
    if (b) await done(b);
    await done(a);
  }
});

test("an agent is shown none of them: no command, no brief, no log, and .strom holds nothing it could read", opts, async () => {
  const a = await app();
  try {
    const { house } = await chosen(a);
    const said: [string, string][] = [];
    for (const args of [["brief"], ["brief", "T0001"], ["house", "show", house], ["house", "list"], ["show", "P0001"], ["person", "card", "P0001"], ["find", "Uličnická"], ["find", "ulice.example"], ["queue"], ["stats"], ["recent"], ["status"], ["check"], ["log"], ["commands"], ["help", "house"]])
      for (const json of [[], ["--json"]]) {
        const r = await a.w.run([...args, ...json], AGENT);
        said.push([[...args, ...json].join(" "), r.out + r.err]);
      }
    // (what was asked for is said back: find's own words)
    assert.deepEqual(said.filter(([c]) => !c.startsWith("find")).flatMap(([c, x]) => found(Buffer.from(x)).map((m) => `${c}: ${m}`)), []);
    for (const [c, x] of said.filter(([c]) => c.startsWith("find"))) assert.doesNotMatch(x, /tajne-4711|Zdenka/u, c);
    assert.deepEqual(said.filter(([, x]) => /houses\/portrait|strom\/portraits|house\.portrait/iu.test(x)).map(([c]) => c), [], "nor that there is such a thing");

    // what the bridge tells of houses otherwise, its log and the day's work
    for (const p of ["houses", `houses/${encodeURIComponent(house)}`, "log", "diary", "tree.ged", "queue", "media", "status"]) {
      const r = await a.get(p);
      assert.deepEqual([p, found(Buffer.from(JSON.stringify(r.json)))], [p, []]);
    }
    // every file beside the research: the pictures are there, sealed; nothing else tells of them
    await a.w.ok(["live", "stop"], { cwd: a.root }); // (it writes its own files aside and renames them)
    const beside = files(path.join(a.root, ".strom"));
    assert.equal(beside.filter((f) => f.includes(`${path.sep}portraits${path.sep}img${path.sep}`)).length, 2);
    // (their names are their hashes; what is in them is not read)
    assert.deepEqual(beside.flatMap((f) => found(fs.readFileSync(f)).map((m) => `${path.relative(a.root, f)}: ${m}`)), []);
    assert.equal(execFileSync("git", ["check-ignore", ".strom/portraits/img/x.bin"], { cwd: a.root, encoding: "utf8" }).trim(), ".strom/portraits/img/x.bin");
  } finally {
    await done(a);
  }
});
