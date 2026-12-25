// strom task wait by an agent (spec 089 K1.8, 30 November 2026): images or pages of an archive its own browser may go
// to and is ready for are its own work — no wait for the person before its browser went there in this session
// (refused, nothing written, the way through its browser said). Once its browser opened a page there (and could not:
// a check of the person's, a login), the wait is written; its browser not ready, too; a letter, the family, the
// person's own command: never refused. strom's own list of archives (MZA); no request leaves this computer.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { grantWay } from "../../src/core/terms.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-ceka" };

const out: string[] = [];
const keep = { request: https.request, get: https.get, hrequest: http.request, hget: http.get, fetch: globalThis.fetch };
const refuse = (u: unknown) => {
  out.push(String(u));
  throw new Error("no network in this test");
};
before(() => {
  (https as { request: unknown }).request = refuse;
  (https as { get: unknown }).get = refuse;
  (http as { request: unknown }).request = refuse;
  (http as { get: unknown }).get = refuse;
  globalThis.fetch = (u) => Promise.reject(refuse(u));
});
after(() => {
  Object.assign(https, { request: keep.request, get: keep.get });
  Object.assign(http, { request: keep.hrequest, get: keep.hget });
  globalThis.fetch = keep.fetch;
});

const MZA = "https://www.mza.cz";
const BOOK = `${MZA}/actapublica/matrika/detail/90001`;

function extension(w: World, on = true): void {
  const home = w.env.HOME!;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  const ext = path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn");
  if (on) fs.mkdirSync(ext, { recursive: true });
  else fs.rmSync(ext, { recursive: true, force: true });
}

/** The agent's browser opened a page of the host (the tree's hook keeps each tab's last page). */
function tabOpened(w: World, url: string, at = Date.now()): void {
  const f = path.join(w.cwd, ".strom", "metrics", "chrome-tabs.json");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ "lhotak-ceka#1": { url, host: new URL(url).hostname.toLowerCase(), at } }));
}

async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    assert.ok(grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" }));
    extension(w);
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", BOOK]); // B1
    for (const what of ["Křest Jana Lhotáka", "Úmrtí Jana Lhotáka", "Pozemková kniha", "Opis zápisu", "Sňatek Jana"])
      await w.ok(["task", "add", what, "--level", "link", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis nalezen", "--anyway"]); // T1–T5
    await w.ok(["session", "start", "T1"], { env: AGENT });
  });
  return w;
}

const task = async (w: World, id: string): Promise<Task> => (await w.ok(["task", "show", id, "--json"])).json.task;
const refused = async (w: World, args: string[]) => {
  const r = await w.run([...args, "--json"], { env: AGENT });
  assert.notEqual(r.code, 0, r.out);
  return JSON.parse(r.out) as { code: string; message?: string; error?: string; hint?: string };
};

test("an agent's wait for images or pages of an archive its ready browser may go to, before its browser went there: refused with the way through it; after it went there, written; a letter, the person's own: written (K1.8)", opts, async () => {
  const w = await world();
  try {
    const web = await refused(w, ["task", "wait", "T1", "--kind", "web", "--url", BOOK, "--on", "Uložit snímky prohlížečem tohoto počítače"]);
    assert.equal(web.code, "task.wait-own-browser");
    assert.match(JSON.stringify(web), /open https:\/\/www\.mza\.cz\/actapublica\/matrika\/detail\/90001 in your own tab/u);
    const images = await refused(w, ["task", "wait", "T2", "--images", "B1:5-7", "--on", "Snímky 5–7 knihy Lhota uložit ručně"]);
    assert.equal(images.code, "task.wait-own-browser");
    assert.match(JSON.stringify(images), /strom media save T0002 --image <n>/u);
    // ARON: read from the screen
    const aron = await refused(w, ["task", "wait", "T3", "--kind", "other", "--on", `Svazek pozemkové knihy na ${MZA}/aron/apu/90003 – jen v prohlížeči`]);
    assert.equal(aron.code, "task.wait-own-browser");
    assert.match(JSON.stringify(aron), /read it from the screen/u);
    for (const id of ["T1", "T2", "T3"]) assert.notEqual((await task(w, id)).state, "waiting", `${id}: nothing written`);

    // a letter to an office, with the book's address: its own
    await w.ok(["task", "wait", "T4", "--kind", "letter", "--to", "Matriční úřad Lhota", "--url", BOOK, "--on", "Odpověď matriky na žádost o opis"], { env: AGENT });
    // the person's own command: never refused
    await w.ok(["task", "wait", "T5", "--kind", "web", "--url", BOOK, "--on", "Podívat se na knihu"]);
    // the census of the same archive: a path strom's list keeps tools off — no browser of the agent's there
    await w.ok(["task", "wait", "T5", "--kind", "web", "--url", `${MZA}/scitacioperaty/`, "--on", "Sčítání 1880 – jen prohlížení"], { env: AGENT });

    // its browser opened a page there before this session: still refused
    tabOpened(w, BOOK, Date.now() - 3 * 3600_000);
    assert.equal((await refused(w, ["task", "wait", "T1", "--kind", "web", "--url", BOOK, "--on", "Ověření „nejste robot“"])).code, "task.wait-own-browser");
    // in this session: it went there and could not — the wait written
    tabOpened(w, `${BOOK}?snimek=5`);
    await w.ok(["task", "wait", "T1", "--kind", "web", "--url", BOOK, "--on", "Ověření „nejste robot“ v prohlížeči agenta"], { env: AGENT });
    assert.equal((await task(w, "T1")).state, "waiting");

    // its browser asked for a page of the site in this session (the hook's record), its tab gone on elsewhere: written
    fs.rmSync(path.join(w.cwd, ".strom", "metrics", "chrome-tabs.json"));
    fs.appendFileSync(path.join(w.cwd, ".strom", "metrics", "fetch.jsonl"), JSON.stringify({ at: new Date().toISOString(), via: "web", host: "www.mza.cz", domain: "mza.cz", tool: "mcp__claude-in-chrome__navigate", from: "hook", decision: "allow" }) + "\n");
    await w.ok(["task", "wait", "T3", "--kind", "other", "--on", `Svazek pozemkové knihy na ${MZA}/aron/apu/90003 – přečteno jen zčásti`], { env: AGENT });
    assert.equal((await task(w, "T3")).state, "waiting");
    fs.rmSync(path.join(w.cwd, ".strom", "metrics", "fetch.jsonl"));

    // its browser not ready (the extension gone): written, with its address — What waits offers it back once ready
    extension(w, false);
    await w.ok(["task", "wait", "T2", "--images", "B1:5-7", "--on", "Snímky 5–7 knihy Lhota uložit ručně"], { env: AGENT });
    assert.equal((await task(w, "T2")).state, "waiting");
    assert.deepEqual(out, [], "nothing left this computer");
  } finally {
    w.cleanup();
  }
});

test("1202: an agent's wait for a sharper copy of an image registered, its browser ready for the archive: refused until it zoomed in on the entry itself in this session (strom media save --crop); then written", opts, async () => {
  const w = await world();
  try {
    const dir = path.join(w.home, "shared", "inbox", "lhota-n");
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", "s0001.jpg"), path.join(dir, "5.jpg"));
    await w.ok(["media", "add", "--inbox", "lhota-n", "--recordset", "B1"]);
    // its browser went to the archive in this session: the wait for the images as such would go
    tabOpened(w, `${BOOK}?snimek=5`);
    const sharper = await refused(w, ["task", "wait", "T2", "--images", "B1:5", "--on", "Snímek 5 ostřejší – zápis nečitelný"]);
    assert.equal(sharper.code, "task.wait-sharper-own", JSON.stringify(sharper));
    assert.match(JSON.stringify(sharper), /strom media save T0002 --image 5 --recordset B0001 --crop x,y,w,h/u);
    assert.notEqual((await task(w, "T2")).state, "waiting", "nothing written");

    // it zoomed in itself (its save of the part noted in this session) and that gave nothing: the wait written
    const saved = await w.run(["media", "save", "T2", "--image", "5", "--recordset", "B1", "--at", `${BOOK}?snimek=5`, "--crop", "0.1,0.2,0.4,0.3", "--json"], { env: AGENT });
    assert.equal(saved.code, 0, saved.out);
    assert.deepEqual(JSON.parse(saved.out).part, { x: 0.1, y: 0.2, w: 0.4, h: 0.3 });
    await w.ok(["task", "wait", "T2", "--images", "B1:5", "--on", "Snímek 5 ostřejší – výřez z prohlížeče se nenačetl (kontrola „nejste robot“)"], { env: AGENT });
    const t = await task(w, "T2");
    assert.deepEqual([t.state, t.awaits?.again], ["waiting", "5"]);
    assert.deepEqual(out, [], "nothing left this computer");
  } finally {
    w.cleanup();
  }
});
