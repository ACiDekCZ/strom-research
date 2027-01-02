// A session strom started without the browser meets an archive whose way is the browser (spec 205, finding N1): the task
// is handed over to a session that has it — nothing waits for the person, no question —, once: a session without it
// again waits for the person's browser as before. An archive by hand for a reason of its own (N2): nobody is told of a
// way through the browser there. What is said of an archive's way and pace (N3).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import type { AddressInfo } from "node:net";
import { World, fakeConnector, hasGit, readJsonFile } from "../helpers.ts";
import { opts } from "./connectors.helpers.ts";
import type { RecordSet, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { agentBrowser, sessionBrowser } from "../../src/core/connector.ts";
import { browserInNext, browserNext } from "../../src/core/browsernext.ts";
import { bookBrowserArchive, treeBrowserArchives } from "../../src/core/browserhelp.ts";
import { grantWay } from "../../src/core/terms.ts";

const unix = { ...opts, skip: opts.skip || !hasGit || process.platform === "win32" };
const HOST = "127.0.0.1";
const CLAUDE = { CLAUDECODE: "1", STROM_AGENT: "claude" };
/** What strom gives an agent it starts without the browser: a run's session, a conversation. */
const blind = (session: string) => ({ env: { ...CLAUDE, STROM_SESSION: session, STROM_SESSION_BROWSER: "off" }, choice: null });
const chat = (worker: string) => ({ env: { ...CLAUDE, STROM_WORKER: worker, STROM_SESSION_BROWSER: "off" }, choice: null });
const agent = { env: CLAUDE, choice: null };
const shared = (w: World) => path.join(w.home, "shared");
const open = (w: World) => Tree.open(w.cwd, { ...w.env, ...CLAUDE });
const task = (w: World, id: string) => open(w).get<Task>(id)!;
const pending = (w: World): unknown[] => {
  const f = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
  return fs.existsSync(f) ? (readJsonFile(f).pending ?? []).filter((p: { kind: string }) => p.kind === "permission") : [];
};
const items = (w: World) => waitingFor(open(w), { shared: shared(w), stories: false, claude: () => true }).map((x) => x.item as unknown as { id: string; kind: string });

/** Claude in Chrome in the HOME's Chrome profile. */
function connectBrowser(w: World): void {
  const home = w.env.HOME ?? w.home;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(home, "AppData", "Local", "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

/** A test's own list of archives' terms. */
function list(w: World, archives: Record<string, unknown>[]): void {
  const file = path.join(w.dir, "archives-list.json");
  fs.writeFileSync(file, JSON.stringify({ archives: archives.map((a) => ({ name: String(a.host), checked: "2026-12-01", ...a })) }));
  w.env.STROM_ARCHIVES_FILE = file;
}

/** An archive whose robots.txt keeps strom off its images, a connector that goes there straight only; B1, T1 on it. */
async function world(robots = "User-agent: *\nDisallow: /img/\n", routes?: string[]): Promise<{ w: World; hits: string[]; close: () => Promise<void> }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const hits: string[] = [];
  const server = http.createServer((req, res) => {
    const p = new URL(req.url ?? "/", "http://x").pathname;
    hits.push(p);
    if (p === "/robots.txt") return void res.end(robots);
    if (p === "/book/5359") return void res.end(JSON.stringify({ id: "5359", title: "Lhota N 1784–1820", images: 9 }));
    return void res.writeHead(404).end();
  });
  await new Promise<void>((r) => server.listen(0, HOST, r));
  const base = `http://${HOST}:${(server.address() as AddressInfo).port}`;
  const dir = await fakeConnector(w, "lhota", base, { automation: "restricted", terms: `${base}/terms` });
  if (routes) {
    const f = path.join(dir, "connector.json");
    const m = readJsonFile(f);
    fs.writeFileSync(f, JSON.stringify({ ...m, can: [...m.can, "locate"], routes }));
  }
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", `${base}/book/5359`]); // B1
  await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
  connectBrowser(w);
  return { w, hits, close: async () => (w.cleanup(), void (await new Promise((r) => server.close(r)))) };
}
const fetchB1 = ["fetch", "lhota", "5359", "--images", "1-2", "--recordset", "B1"];

/** A claude on the PATH that keeps how it was started and does `script` with the session's own strom. */
function fakeClaude(w: World, script: string): () => string[] {
  const bin = path.join(w.dir, "bin");
  fs.mkdirSync(bin, { recursive: true });
  const git = spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim();
  if (git) fs.symlinkSync(git, path.join(bin, "git"));
  const calls = path.join(w.dir, "claude.calls");
  fs.writeFileSync(
    path.join(bin, "claude"),
    `#!/bin/sh
[ "$1 $2" = "auth status" ] && { echo '{"loggedIn": true}'; exit 0; }
B=none; for a in "$@"; do case "$a" in --chrome|--no-chrome) B="$a";; esac; done
echo "$B \${STROM_SESSION_BROWSER:-unset}" >> "${calls}"
case " $* " in *" -p "*) cat > /dev/null;; esac
export CLAUDECODE=1 STROM_TREE="${w.cwd}"
{
${script}
} >> "${w.dir}/said.txt" 2>&1
echo '{"type":"system","subtype":"init","model":"m","tools":["Task","Bash","Read","Edit","Write","WebFetch","WebSearch","ToolSearch","SendMessage"]}'
echo '{"type":"result","result":"done","total_cost_usd":0,"num_turns":1}'
`,
    { mode: 0o755 },
  );
  w.env.PATH = `${bin}${path.delimiter}${path.dirname(process.execPath)}${path.delimiter}/usr/bin${path.delimiter}/bin`;
  return () => (fs.existsSync(calls) ? fs.readFileSync(calls, "utf8").trim().split("\n") : []);
}
const said = (w: World) => fs.readFileSync(path.join(w.dir, "said.txt"), "utf8");
const HAND_OVER = `strom session close --continue --summary "robots" --next "through the browser"`;

test("N1 strom run: the way becomes the browser in a session without it — handed over, taken up again at once with the browser, beyond the one session asked; nothing for the person", unix, async () => {
  const { w, hits, close } = await world();
  try {
    const calls = fakeClaude(w, `strom ${fetchB1.join(" ")}\nif [ "$STROM_SESSION_BROWSER" = off ]; then ${HAND_OVER}; else strom media save T1 --image 1 --at "http://${HOST}/book/5359?image=1"; strom task park T1 --reason "x"; strom session close --summary "a" --next "b"; fi`);
    const run = await w.run(["run", "--agent", "claude", "--task", "T1"]);
    assert.deepEqual(calls(), ["--no-chrome off", "--chrome on"], run.out + run.err + said(w));
    assert.ok(!hits.some((h) => h.startsWith("/img/")), "nothing straight past its robots.txt");
    assert.match(said(w), /only through the browser, and this session was started without it — nothing for the person to do: the task's next session has the browser[^\n]*strom session close --continue/);
    assert.deepEqual(pending(w), []);
    assert.deepEqual(items(w), []);
    const settings = fs.readFileSync(path.join(w.cwd, ".claude", "settings.json"), "utf8");
    assert.match(settings, /claude-in-chrome/, "the agent's settings let the browser's tools in");
  } finally {
    await close();
  }
});

test("N1 never a round without an end: handed over once in a run; a session without the browser again waits for the person's browser", unix, async () => {
  const { w, close } = await world();
  try {
    // an agent that hands over whatever it is told
    const calls = fakeClaude(w, `strom ${fetchB1.join(" ")}\n${HAND_OVER}`);
    await w.run(["run", "--agent", "claude", "--task", "T1"]);
    assert.deepEqual(calls(), ["--no-chrome off", "--chrome on"]);
  } finally {
    await close();
  }
  const two = await world();
  try {
    const w = two.w;
    const s1 = (await w.ok(["session", "start", "T1", "--json"], agent)).json.session.id as string;
    await w.run(fetchB1, blind(s1));
    // the person's browser is not what is missing: refused, the way on said
    const none = await w.run(["task", "wait", "T1", "--browser", "none"], blind(s1));
    assert.notEqual(none.code, 0);
    assert.match(none.err, /T0001 not set waiting — [^\n]*: only through the browser[^\n]*nothing for the person to do/);
    assert.match(none.err, /strom session close --continue/);
    await w.ok(["session", "close", "--continue", "--summary", "a", "--next", "b"], blind(s1));
    assert.equal(task(w, "T0001").state, "open");
    // the next one without it too: no handing over any more
    const s2 = (await w.ok(["session", "start", "T1", "--json"], agent)).json.session.id as string;
    assert.notEqual(s2, s1);
    const again = await w.run(fetchB1, blind(s2));
    assert.match(again.out + again.err, /nor had the one before it[^\n]*[\s\S]*strom task wait T0001 --browser none/);
    assert.doesNotMatch(again.out + again.err, /session close --continue/);
    await w.ok(["task", "wait", "T1", "--browser", "none"], blind(s2));
    // put aside and tried again by itself, the person not asked (core/putaside.ts)
    assert.equal(task(w, "T0001").state, "parked");
    assert.equal(task(w, "T0001").putOff?.why, "browser");
  } finally {
    await two.close();
  }
});

test("N1 a book met on the way, outside the task's record sets: media save and a wait by hand hand the task over; its next session has the browser — while the archive's way is the browser, and until the task is done", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    list(w, [
      { host: "shut.example.org", level: "restricted", browserOnly: true, name: "Archiv Lhota" },
      { host: "open.example.org", level: "allowed", name: "Archiv Kámen" },
    ]);
    await w.ok(["recordset", "add", "Kámen N 1784–1820", "--kinds", "baptism", "--url", "https://open.example.org/book/1"]); // B1
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", "https://shut.example.org/book/1"]); // B2
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    connectBrowser(w);
    assert.equal(sessionBrowser(open(w), shared(w), task(w, "T0001")).on, false);
    const s1 = (await w.ok(["session", "start", "T1", "--json"], agent)).json.session.id as string;
    const save = ["media", "save", "T1", "--image", "1", "--recordset", "B2", "--at", "https://shut.example.org/book/1?image=1"];
    const r = await w.run(save, blind(s1));
    assert.notEqual(r.code, 0);
    assert.match(r.err, /Archiv Lhota: only through the browser, and this session was started without it/);
    const hand = await w.run(["task", "wait", "T1", "--images", "B2:1-3", "--on", "snímky knihy Lhota"], blind(s1));
    assert.notEqual(hand.code, 0);
    assert.match(hand.err, /not set waiting/);
    const next = sessionBrowser(open(w), shared(w), task(w, "T0001"));
    assert.deepEqual(next, { on: true, why: "handed over by a session without the browser (shut.example.org)" });
    // the person decides by hand: the note opens nothing
    await w.ok(["allow", "archive", "shut.example.org", "--way", "manual"], { tty: true });
    assert.equal(sessionBrowser(open(w), shared(w), task(w, "T0001")).on, false);
    assert.equal(agentBrowser(open(w), shared(w)).on, false);
    // a session with the browser, one strom did not start: as before
    assert.equal(browserInNext({ STROM_SESSION: s1, STROM_SESSION_BROWSER: "on" }, w.cwd, "x.example.org", "T0001"), undefined);
    assert.equal(browserInNext({ STROM_SESSION: s1 }, w.cwd, "x.example.org", "T0001"), undefined);
    assert.ok(browserNext(w.cwd, "T0001"));
    await w.ok(["task", "drop", "T1", "--reason", "x"], blind(s1));
    await w.ok(["session", "close", "--summary", "a", "--next", "b"], blind(s1));
    assert.equal(browserNext(w.cwd, "T0001"), undefined);
  } finally {
    w.cleanup();
  }
});

test("N1 a straight request to an archive only a browser goes to (a fetch, its books' list) knows the session's task: another task's first session hands over, a task's second one waits for the person's browser", unix, async () => {
  const { w, hits, close } = await world("");
  try {
    list(w, [{ host: HOST, level: "restricted", browserOnly: true, name: "Archiv Lhota" }]);
    await w.ok(["task", "add", "Křest Anny", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2
    const start = async (t: string) => (await w.ok(["session", "start", t, "--json"], agent)).json.session.id as string;
    const close1 = (s: string) => w.ok(["session", "close", "--continue", "--summary", "a", "--next", "b"], blind(s));
    const refused = async (s: string, args = fetchB1) => {
      const r = await w.run(args, blind(s));
      assert.notEqual(r.code, 0);
      return r.err;
    };
    const NEXT = /the task's next session has the browser[^\n]*strom session close --continue/;
    const AGAIN = /nor had the one before it/;
    // the first session of each task: handed over, whatever another task's session met before it
    for (const t of ["T1", "T2"]) {
      const s = await start(t);
      for (const args of [fetchB1, ["fetch", "lhota", "5359", "--list"]]) {
        const err = await refused(s, args);
        assert.match(err, NEXT, `${t} ${args.join(" ")}`);
        assert.doesNotMatch(err, AGAIN, `${t} ${args.join(" ")}`);
      }
      await close1(s);
    }
    // the second one of a task: no browser promised once more, the wait it is told of is taken
    const s = await start("T1");
    const err = await refused(s);
    assert.match(err, AGAIN);
    assert.match(err, /strom task wait T0001 --browser none/);
    assert.doesNotMatch(err, /next session has the browser|session close --continue/);
    await w.ok(["task", "wait", "T1", "--browser", "none"], blind(s));
    assert.equal(task(w, "T0001").putOff?.why, "browser");
    assert.equal(browserNext(w.cwd, "conversation"), undefined, "nothing noted beside the tasks");
    assert.deepEqual([hits, pending(w)], [[], []]);
  } finally {
    await close();
  }
});

test("N1 a conversation started without the browser: the user is told once, the next conversation has it", unix, async () => {
  const { w, close } = await world();
  try {
    const r = await w.run(fetchB1, chat("claude-1"));
    assert.match(r.out + r.err, /the next conversation \(strom chat\) or run has the browser[^\n]*tell the user once/);
    assert.deepEqual(pending(w), []);
    const calls = fakeClaude(w, "true");
    await w.run(["chat", "--agent", "claude"], { tty: true });
    assert.deepEqual(calls(), ["--chrome on"]);
  } finally {
    await close();
  }
});

/** What the person or an agent reads that would lead to the browser. */
const BROWSER_WAY = /--way browser|browser would|through your browser|Claude in Chrome|přes prohlížeč|rozšíření/u;

test("N2 an archive by hand for a reason of its own: no way through a browser offered nor hinted, to the person or an agent — brief, media save, net web, a wait, What waits, the bridge; the person's own command and their own by hand as before", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    connectBrowser(w);
    list(w, [
      { host: "consent.example.org", level: "restricted", browserOnly: true, name: "Archiv Lhota", byDefault: { way: "manual", why: "consent", says: "Only with the archive's consent." } },
      { host: "shut.example.org", level: "restricted", browserOnly: true, name: "Archiv Kámen" },
    ]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", "https://consent.example.org/book/1"]); // B1
    await w.ok(["recordset", "add", "Kámen N 1784–1820", "--kinds", "baptism", "--url", "https://shut.example.org/book/1"]); // B2
    for (const b of ["B1", "B2"]) await w.ok(["task", "add", `Křest ${b}`, "--level", "link", "--where", b, "--why", "a", "--done-when", "b"]);
    const archives = () => treeBrowserArchives(open(w), shared(w)).map((a) => a.host);
    assert.deepEqual(archives(), ["shut.example.org"], "what /status.browser.archives sends");
    const brief = (await w.ok(["brief", "T1"], agent)).out.split("\n").filter((l) => l.includes("consent.example.org"));
    assert.ok(brief.some((l) => /by hand/.test(l)), brief.join("\n"));
    assert.doesNotMatch(brief.join("\n"), BROWSER_WAY);
    assert.match((await w.ok(["brief", "T2"], agent)).out, /through your browser/, "the archive with a way through the browser as before");
    const refused = [
      await w.run(["media", "save", "T1", "--image", "1", "--at", "https://consent.example.org/book/1?image=1"], agent),
      await w.run(["net", "web", "--check", "https://consent.example.org/book/1"], agent),
      await w.run(["net", "web", "--check", "https://consent.example.org/book/1", "--browser"], agent),
    ];
    for (const r of refused) {
      assert.match(r.out + r.err, /by hand/);
      assert.doesNotMatch(r.out + r.err, BROWSER_WAY);
    }
    for (const t of ["T1", "T2"]) await w.ok(["task", "wait", t, "--images", `${t === "T1" ? "B1" : "B2"}:1-3`, "--on", "snímky knihy"], { tty: true });
    assert.equal(bookBrowserArchive(open(w), "https://consent.example.org/book/1", shared(w)), undefined, "no word of a browser in What waits");
    assert.ok(bookBrowserArchive(open(w), "https://shut.example.org/book/1", shared(w)));
    const menu = await w.run([], { tty: true, answers: ["3", "1", "0", "0", "0"], env: { STROM_AGENT: "claude" } });
    assert.match(menu.out, /Lhota N 1784–1820/);
    assert.doesNotMatch(menu.out, /„přes prohlížeč“ pro Archiv Lhota/u);
    // no milder way is given there any more (spec 206); one the person gave before holds, and then it is the browser's
    const shut = await w.run(["allow", "archive", "consent.example.org", "--way", "browser"], { tty: true });
    assert.equal(shut.code, 2, shut.out + shut.err);
    assert.deepEqual(archives(), ["shut.example.org"]);
    assert.ok(grantWay(w.env, ["consent.example.org"], "browser", { by: "terminal" }));
    assert.deepEqual(archives().sort(), ["consent.example.org", "shut.example.org"]);
    // by hand the person's own word, though it allows more: as before
    await w.ok(["allow", "archive", "shut.example.org", "--way", "manual"], { tty: true });
    assert.ok(archives().includes("shut.example.org"));
  } finally {
    w.cleanup();
  }
});

test("N3 the way said once where it turns to the browser; connector show says the images' own pace", opts, async () => {
  const { w, close } = await world();
  try {
    const show = await w.ok(["connector", "show", "lhota"]);
    assert.match(show.out, /pace {7}images at least 10 s apart, at most 120 an hour — a person's pace/);
    assert.match(show.out, /its catalogue at least [\d.]+ s apart/);
    assert.match(show.out, /127\.0\.0\.1 · images [^\n]*10 s/);
    const r = await w.run(fetchB1, agent);
    assert.equal((r.err.match(/Tell the user once/g) ?? []).length, 1, r.err);
    assert.match(r.err, /robots\.txt[^\n]*Tell the user once/);
    assert.doesNotMatch(r.err, /the first images of/);
    // the same fetch again: the connector goes there straight only — the images one by one, never "strom fetch" once more
    const more = await w.run(fetchB1, agent);
    assert.notEqual(more.code, 0);
    assert.match(more.err, /strom media save/);
    assert.doesNotMatch(more.err, /strom fetch lhota/);
    const save = await w.run(["media", "save", "T1", "--image", "1", "--at", open(w).get<RecordSet>("B0001")!.url!], agent);
    assert.doesNotMatch(save.err, /Tell the user once/);
  } finally {
    await close();
  }
});

test("N2 archive.way ask: an archive by hand for a reason of its own is not asked about — by strom's list, or by its robots.txt that names AI tools, a question kept before included; another is asked as before", opts, async () => {
  const listed = await world("", ["direct", "browser"]);
  try {
    const { w, hits } = listed;
    w.asks();
    const asked = await w.run(fetchB1, agent);
    assert.equal(asked.code, 4, "nothing of its own keeps it by hand: the person is asked");
    assert.equal(pending(w).length, 1);
    list(w, [{ host: HOST, level: "restricted", name: "Archiv Lhota", byDefault: { way: "manual", why: "consent", says: "Only with the archive's consent." } }]);
    assert.deepEqual(items(w), [], "the question kept before is asked no more");
    hits.length = 0;
    const r = await w.run(fetchB1, agent);
    assert.equal(r.code, 2, r.out + r.err);
    assert.match(r.err, /by hand/);
    assert.doesNotMatch(r.err, BROWSER_WAY);
    assert.deepEqual([pending(w), items(w), hits], [[], [], []]);
    assert.doesNotMatch((await w.ok(["brief", "T1"], agent)).out, /until they decide|--way browser/);
    // the person's own word from before holds
    assert.ok(grantWay(w.env, [HOST], "slow", { by: "terminal" }));
    assert.equal((await w.run(fetchB1, agent)).err.includes("by hand by default"), false);
  } finally {
    await listed.close();
  }
  const named = await world("User-agent: GPTBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n", ["direct", "browser"]);
  try {
    const { w, hits } = named;
    w.asks();
    assert.equal((await w.run(fetchB1, agent)).code, 4, "its robots.txt is not read yet");
    assert.equal(pending(w).length, 1);
    await w.run(["fetch", "lhota", "5359", "--list"], agent);
    hits.length = 0;
    const r = await w.run(fetchB1, agent);
    assert.match(r.err, /AI tools/);
    assert.doesNotMatch(r.err, BROWSER_WAY);
    assert.deepEqual([pending(w), items(w), hits], [[], [], []]);
  } finally {
    await named.close();
  }
});
