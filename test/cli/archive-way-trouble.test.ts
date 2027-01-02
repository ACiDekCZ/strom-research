// Where strom's default way to an archive does not go on (spec 205 K2): its robots.txt or its check whether a person is
// there ends the way straight there — the browser goes on by itself, said in one sentence (K2.1); no browser, a login, a
// check in it, files it holds back: one question for the archive, its tasks wait and come back (K2.2); a refusal ends it:
// nothing more asked, no other way tried, by hand or left as it is (K2.3); "slow down" asks nobody anything (K2.4).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { World, fakeConnector, readJsonFile } from "../helpers.ts";
import { netFile, opts } from "./connectors.helpers.ts";
import type { Task } from "../../src/core/model.ts";
import * as terms from "../../src/core/terms.ts";
import { askTrouble, troubleOf } from "../../src/core/archivetrouble.ts";
import { Tree } from "../../src/core/tree.ts";
import { fileRefused } from "../../src/core/taskfiles.ts";
import { waitingFor } from "../../src/core/waiting.ts";

const HOST = "127.0.0.1";
const CLAUDE = { CLAUDECODE: "1", STROM_AGENT: "claude" };
const agent = { env: CLAUDE, choice: null };
const store = (w: World) => {
  const f = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
  return fs.existsSync(f) ? readJsonFile(f) : { archives: {}, pending: [] };
};
const asked = (w: World) => store(w).pending.filter((p: { kind: string }) => p.kind === "permission");

function extensionDir(home: string): string {
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(home, "AppData", "Local", "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  return path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn");
}
/** The question is older than every look for a browser strom takes by itself (core/archivewait.ts quietUntil): the person's now. */
const looked = (w: World): void => {
  const s = store(w);
  for (const q of s.pending) q.at = new Date(Date.parse(q.at) - 32 * 3600_000).toISOString();
  fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "archives.json"), JSON.stringify(s));
};
const connectBrowser = (w: World) => fs.mkdirSync(extensionDir(w.env.HOME ?? w.home), { recursive: true });

interface Portal {
  base: string;
  hits: string[];
  robots: string;
  /** What an image's path answers from this image on. */
  from: number;
  answer: "check" | number | undefined;
}

const CHECK = `<html><head><META NAME="robots" CONTENT="noindex,nofollow"><script src="/_Incapsula_Resource?SWJIYLWA=5074a744e2e3d891"></script></head><body></body></html>`;

/** An archive that restricts automation (nobody decided for it), its book B1, a task on it: T1 and T2. */
async function world(o: { routes?: string[]; robots?: string } = {}): Promise<{ w: World; s: Portal; close: () => Promise<void> }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const s: Portal = { base: "", hits: [], robots: o.robots ?? "", from: 1, answer: undefined };
  const server = http.createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    s.hits.push(u.pathname);
    if (u.pathname === "/robots.txt") return void res.end(s.robots);
    const img = /^\/img\/5359\/(\d+)\.jpg$/.exec(u.pathname);
    if (img && s.answer !== undefined && Number(img[1]) >= s.from) {
      if (s.answer === "check") return void res.writeHead(200, { "content-type": "text/html" }).end(CHECK);
      return void res.writeHead(s.answer, s.answer === 429 ? { "retry-after": "7200" } : {}).end("no");
    }
    if (img) return void res.writeHead(200, { "content-type": "image/jpeg" }).end(fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", `s000${((Number(img[1]) - 1) % 3) + 1}.jpg`)));
    if (u.pathname === "/book/5359") return void res.end(JSON.stringify({ id: "5359", title: "Lhota N 1784–1820", images: 9 }));
    return void res.writeHead(404).end();
  });
  await new Promise<void>((r) => server.listen(0, HOST, r));
  s.base = `http://${HOST}:${(server.address() as AddressInfo).port}`;
  const dir = await fakeConnector(w, "lhota", s.base, { automation: "restricted", terms: `${s.base}/terms` });
  if (o.routes) {
    const f = path.join(dir, "connector.json");
    const m = readJsonFile(f);
    fs.writeFileSync(f, JSON.stringify({ ...m, can: [...m.can, "locate"], routes: o.routes }));
  }
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", `${s.base}/book/5359`]); // B1
  for (const what of ["Křest Jana", "Křest Anny"]) await w.ok(["task", "add", what, "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]);
  s.hits.length = 0;
  return { w, s, close: async () => (w.cleanup(), void (await new Promise((r) => server.close(r)))) };
}
const images = (s: Portal) => s.hits.filter((h) => h.startsWith("/img/"));
const fetchImages = (w: World, n: string, more: string[] = []) => w.run(["fetch", "lhota", "5359", "--images", n, "--recordset", "B1", ...more], agent);
const items = (w: World): { id: string; kind: string; what: string; on: string; choices?: string[]; tasks?: string[] }[] =>
  waitingFor(Tree.open(w.cwd, { ...w.env, ...CLAUDE }), { shared: path.join(w.home, "shared"), stories: false, claude: () => true }).map((x) => x.item as never);
const taskState = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Task>(id.replace("T", "T000"))!;

test("K2.1 the check whether a person is there ends the way straight there: the browser goes on by itself, said once; nothing more asked straight", opts, async () => {
  const { w, s, close } = await world({ routes: ["direct", "browser"] });
  try {
    connectBrowser(w);
    s.answer = "check";
    s.from = 2;
    const r = await fetchImages(w, "1-4");
    assert.deepEqual(images(s), ["/img/5359/1.jpg", "/img/5359/2.jpg"], "stopped at the check");
    assert.match(r.err, /its images go through the browser from now on, nobody was asked\. Tell the user once: "Testovací archiv: web kontroluje, zda je u počítače člověk/);
    assert.match(r.out, /strom media save/);
    const a = store(w).archives[HOST];
    assert.equal(a.shut.why, "check");
    assert.equal(a.way, undefined, "never written as the person's decision");
    assert.deepEqual(asked(w), []);
    // the next command, the page's gate, the brief: the browser, nothing straight
    s.hits.length = 0;
    const again = await fetchImages(w, "3");
    assert.deepEqual(s.hits, []);
    assert.match(again.out + again.err, /checks whether a person is there/);
    assert.doesNotMatch(again.err, /from now on/, "said once");
    const web = await w.run(["net", "web", "--check", `${s.base}/img/5359/3.jpg`, "--browser", "--json"], agent);
    assert.equal(web.json.allow ?? web.json.allowed, true, web.out);
    assert.match((await w.ok(["brief", "T1"], agent)).out, /through the browser/);
    // the person's "slowly" opens the way straight there again
    await w.ok(["allow", "archive", "lhota", "--way", "slow"], { tty: true });
    assert.equal(store(w).archives[HOST].shut, undefined);
  } finally {
    await close();
  }
});

test("K2.1 its robots.txt keeps strom off the images: the connector's browser route plans them in the same command; robots.txt that names an AI tool stays by hand", opts, async () => {
  const { w, s, close } = await world({ routes: ["direct", "browser"], robots: "User-agent: *\nDisallow: /img/\n" });
  try {
    connectBrowser(w);
    const r = await fetchImages(w, "1-2");
    assert.equal(r.code, 0, r.out + r.err);
    assert.deepEqual(images(s), []);
    assert.match(r.err, /robots\.txt nedovoluje stromu snímky stahovat přímo/);
    assert.match(r.out, /\/img\/5359\/1\.jpg|\/book\/5359\?image=1/, "planned for the browser");
    assert.equal(store(w).archives[HOST].shut.why, "robots");
    assert.deepEqual(asked(w), []);
    const web = await w.run(["net", "web", "--check", `${s.base}/img/5359/1.jpg`, "--browser", "--json"], agent);
    assert.equal(web.json.allow ?? web.json.allowed, true, web.out);
    const second = await fetchImages(w, "3");
    assert.equal(second.code, 0, second.out + second.err);
    assert.doesNotMatch(second.err, /robots\.txt nedovoluje/);
    assert.deepEqual(images(s), []);
  } finally {
    await close();
  }
  const ai = await world({ routes: ["direct", "browser"], robots: "User-agent: GPTBot\nDisallow: /\n" });
  try {
    connectBrowser(ai.w);
    const r = await fetchImages(ai.w, "1");
    assert.notEqual(r.code, 0);
    assert.deepEqual(images(ai.s), []);
    assert.equal(store(ai.w).archives[HOST]?.shut, undefined);
    assert.match((await fetchImages(ai.w, "1")).err, /keeps AI tools off by name/);
    assert.deepEqual(asked(ai.w), []);
  } finally {
    await ai.close();
  }
});

test("K2.2 no browser connected: one question for the archive with both tasks, none of its own; every reader says the same; connected — the question goes, the tasks are back", opts, async () => {
  const { w, s, close } = await world({ routes: ["direct", "browser"] });
  try {
    s.answer = "check";
    const r = await fetchImages(w, "1-3");
    assert.deepEqual(images(s), ["/img/5359/1.jpg"]);
    // mostly there in a while: nothing for the person yet, anywhere (core/putaside.ts)
    assert.match(r.out, /Testovací archiv lets its images out only through the agent's browser, and it has none now: nothing for the user yet/);
    assert.deepEqual(items(w), []);
    assert.match((await w.ok(["brief", "T1"], agent)).out, /no browser for the agent now — strom looks for it by itself/);
    assert.match((await w.ok(["task", "next"], agent)).out, /2 more wait for the next try, .* \(T0001, T0002\): no browser of the agent's is connected — looked for once then, .*; nothing for the user/);
    looked(w);
    // the brief says the same, and a run takes no task that stands on it
    const brief = (await w.ok(["brief", "T1"], agent)).out;
    assert.match(brief, /archive 127\.0\.0\.1: restricted[^\n]* · nothing of its images now · one question waits for the person since \d{4}-\d\d-\d\d: to connect a browser for the agent, or to save the images by hand/);
    assert.match(brief, /images 1–3 not fetched \(stopped: [^\n]*\) — not asked for again until the person answers the archive's question/);
    assert.doesNotMatch(brief, /strom fetch lhota|default way there|through your browser/);
    s.hits.length = 0;
    const run = await w.ok(["run", "--agent", "script", "--json"]);
    assert.deepEqual([run.json.sessions, s.hits], [[], []]);
    for (const t of ["T1", "T2"]) await w.ok(["task", "wait", t, "--images", "B1:1-3", "--on", "snímky knihy Lhota"], agent);
    assert.equal(asked(w).length, 1);
    const all = items(w);
    assert.equal(all.length, 1, JSON.stringify(all));
    assert.equal(all[0]!.kind, "permission");
    assert.deepEqual(all[0]!.choices, ["browser", "manual"]);
    assert.deepEqual(all[0]!.tasks, ["T0001", "T0002"]);
    assert.match(all[0]!.what, /Testovací archiv .*není připojený prohlížeč/);
    assert.match(all[0]!.on, /Claude in Chrome/);
    s.hits.length = 0;
    assert.notEqual((await fetchImages(w, "2")).code, 0);
    const web = await w.run(["net", "web", "--check", `${s.base}/book/5359`, "--browser"], agent);
    assert.match(web.out + web.err, /extension is in no browser here/);
    assert.deepEqual(s.hits, []);
    assert.equal(asked(w).length, 1, "asked once, however many commands met it");
    // the person says "through the browser" before it is connected: kept, the tasks wait on
    await w.ok(["allow", "archive", HOST, "--way", "browser"], { tty: true });
    assert.equal(asked(w).length, 1);
    assert.equal(taskState(w, "T1").state, "waiting");
    connectBrowser(w);
    // the next work there (a session, strom run) takes them up again
    await w.ok(["session", "start", "T1"], agent);
    assert.deepEqual(items(w), []);
    assert.deepEqual(["T1", "T2"].map((t) => taskState(w, t).state).filter((x) => x === "waiting"), []);
  } finally {
    await close();
  }
});

test("K2.2 no browser, by hand chosen: the question goes, each task waits for its images as an item of its own", opts, async () => {
  const { w, s, close } = await world();
  try {
    s.answer = "check";
    await fetchImages(w, "1");
    await w.ok(["task", "wait", "T1", "--images", "B1:1", "--on", "snímek knihy Lhota"], agent);
    assert.equal(taskState(w, "T1").state, "parked", "looked for by itself first");
    assert.deepEqual(items(w), []);
    assert.deepEqual(taskState(w, "T1").awaitsPermission?.hosts, [HOST]);
    await w.ok(["allow", "archive", HOST, "--way", "manual"], { tty: true });
    assert.equal(taskState(w, "T1").awaitsPermission, undefined, "decided: the images alone are waited for");
    assert.deepEqual([taskState(w, "T1").awaits?.images, taskState(w, "T1").waitingOn, taskState(w, "T1").putOff, taskState(w, "T1").parkedUntil], ["1", "snímek knihy Lhota", undefined, undefined]);
    assert.equal(fileRefused(taskState(w, "T1"), "T0001"), undefined, "its image saved by hand is taken");
    assert.deepEqual(asked(w), []);
    const left = items(w);
    assert.equal(left.length, 1);
    assert.notEqual(left[0]!.kind, "permission");
    assert.equal(taskState(w, "T1").state, "waiting");
    // decided: never asked again
    await fetchImages(w, "2");
    assert.deepEqual(asked(w), []);
  } finally {
    await close();
  }
});

for (const kind of ["login", "check", "downloads"] as const)
  test(`K2.2 ${kind} in the browser: one question; done by the person — its task is back, never by an agent`, opts, async () => {
    const { w, close } = await world({ routes: ["direct", "browser"] });
    try {
      connectBrowser(w);
      const env = { ...w.env, ...CLAUDE };
      const tree = Tree.open(w.cwd, env);
      const a = terms.archiveLevel(env, { url: `https://${HOST}/`, tree, readOnly: true });
      for (const task of ["T0001", "T0002", "T0001"]) assert.equal(askTrouble(env, tree, a, { kind, host: HOST }, { task }), true);
      assert.equal(troubleOf(env, HOST)?.trouble?.kind, kind);
      await w.ok(["task", "wait", "T1", "--images", "B1:1", "--on", "snímek knihy Lhota"], agent);
      const all = items(w);
      assert.equal(all.length, 1, JSON.stringify(all));
      assert.deepEqual(all[0]!.choices, ["browser", "manual"]);
      assert.match(all[0]!.on, kind === "login" ? /přihlášení/ : kind === "check" ? /agent ji nikdy nevyplňuje/ : /ikona vpravo v adresním řádku/);
      assert.equal((await w.run(["allow", "archive", HOST, "--done"], agent)).code, 4, "the person's alone");
      assert.equal(asked(w).length, 1);
      const done = await w.ok(["allow", "archive", HOST, "--done"], { tty: true });
      assert.match(done.out, /T0001/);
      assert.deepEqual(asked(w), []);
      assert.equal(taskState(w, "T1").state, "open");
      assert.deepEqual(items(w), []);
    } finally {
      await close();
    }
  });

for (const status of [401, 403])
  test(`K2.3 refused (${status}): not one request more, no other way tried, by hand or left as it is`, opts, async () => {
    const { w, s, close } = await world({ routes: ["direct", "browser"] });
    try {
      connectBrowser(w);
      s.answer = status;
      s.from = 2;
      const r = await fetchImages(w, "1-4");
      assert.deepEqual(images(s), ["/img/5359/1.jpg", "/img/5359/2.jpg"], "ended at the refusal");
      assert.equal(store(w).archives[HOST]?.shut, undefined, "never turned to the browser");
      assert.doesNotMatch(r.out + r.err, /from now on|strom media save/);
      // the listing and the connector: left alone, not strom's default way
      assert.doesNotMatch(r.err, /the first images of/);
      for (const cmd of [["allow", "archive"], ["connector", "show", "lhota"]]) {
        const said = (await w.ok(cmd)).out;
        assert.match(said, /127\.0\.0\.1: [^\n]*it refused strom — left alone/);
        assert.doesNotMatch(said, /images slowly/);
      }
      s.hits.length = 0;
      for (const n of ["3", "4"]) assert.notEqual((await fetchImages(w, n)).code, 0);
      const save = await w.run(["media", "save", "T1", "--recordset", "B1", "--image", "3", "--url", `${s.base}/book/5359`], agent);
      assert.notEqual(save.code, 0, save.out);
      assert.deepEqual(s.hits, [], "nothing asked after it");
      await w.ok(["task", "wait", "T1", "--images", "B1:2-4", "--on", "snímky knihy Lhota"], agent);
      assert.equal(asked(w).length, 1);
      const all = items(w);
      assert.equal(all.length, 1, JSON.stringify(all));
      assert.deepEqual(all[0]!.choices, ["manual"]);
      assert.match(all[0]!.what, /archiv strom odmítl/);
      assert.doesNotMatch(all[0]!.what + all[0]!.on, /prohlížeč|pomalu/u, "no other way named");
      await w.ok(["allow", "archive", HOST, "--done"], { tty: true });
      assert.deepEqual(asked(w), []);
      await fetchImages(w, "3");
      assert.deepEqual([asked(w), s.hits], [[], []], "left: not asked again, nothing sent");
    } finally {
      await close();
    }
  });

test("K2.3 the menu: a refusal offers by hand or leave it, never another way; --unblock ends the question", opts, async () => {
  const { w, s, close } = await world({ routes: ["direct", "browser"] });
  try {
    s.answer = 403;
    await fetchImages(w, "1");
    const look = await w.run([], { tty: true, answers: ["3", "1", "0", "0", "0"] });
    assert.match(look.out, /\[1\] {2}Jen ručně[^\n]*\n\s*\[2\] {2}Nechat být/u);
    assert.doesNotMatch(look.out, /\] {2}(Pomalu|Přes prohlížeč)/u);
    assert.equal(asked(w).length, 1);
    await w.ok(["allow", "host", HOST, "--unblock"], { tty: true, answers: ["y"] });
    assert.deepEqual(asked(w), []);
    assert.deepEqual(items(w), []);
  } finally {
    await close();
  }
});

test("K2.4 slow down (429): the pause as before, nobody asked, the way stays", opts, async () => {
  const { w, s, close } = await world({ routes: ["direct", "browser"] });
  try {
    connectBrowser(w);
    s.answer = 429;
    await fetchImages(w, "1");
    const a = store(w);
    assert.deepEqual([a.archives[HOST]?.shut, asked(w)], [undefined, []]);
    assert.deepEqual([readJsonFile(netFile(w)).slowdown, images(s)], [2, ["/img/5359/1.jpg"]], "slower from now on, no try more in this command");
    assert.deepEqual(items(w), []);
  } finally {
    await close();
  }
});

test("the person's word comes first: always ask asks for the way as before; every archive by hand asks nothing", opts, async () => {
  const { w, s, close } = await world({ routes: ["direct", "browser"] });
  try {
    s.answer = "check";
    await w.ok(["config", "set", "archive.way", "ask"], agent);
    assert.equal((await fetchImages(w, "1")).code, 4);
    assert.deepEqual(images(s), []);
    assert.equal(asked(w)[0].trouble, undefined);
    await w.ok(["config", "set", "archive.way", "manual"], agent);
    await fetchImages(w, "1");
    assert.deepEqual([images(s), asked(w).filter((p: { trouble?: unknown }) => p.trouble)], [[], []]);
  } finally {
    await close();
  }
});
