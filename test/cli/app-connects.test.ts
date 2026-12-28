// A browser opened is no Strom app connected (K083): strom app --live says that the app follows the research only when
// a window of it came to the bridge after the browser opened; strom live when the app was last heard from; strom error
// how often it came with an address that no longer works — and the bridge's secret is nowhere in any of it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { zipTexts } from "./error.helpers.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const APP = "https://beta.stromapp.info";
const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
const FIREFOX = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0";
const FOLLOWS = /průběžně sleduje/;
const NOT_YET = /^Prohlížeč otevřen \(Google Chrome\), aplikace Strom se s výzkumem Lhotákovi zatím nespojila\.$/m;

type Info = { pid: number; port: number; token: string; url: string; started: string };

const asks = (url: string, headers: Record<string, string> = { Origin: APP, "User-Agent": CHROME }) => fetch(url, { headers }).then(async (r) => (await r.arrayBuffer(), r.status));

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** A research with a Chrome here that, once opened, asks the bridge as the Strom app does (`ua`), or does nothing. */
async function world(env: Record<string, string> = {}) {
  const w = new World();
  await w.withTree("Lhotákovi");
  const apps = path.join(w.dir, "Applications");
  const bin = path.join(w.dir, "browser bin");
  const page = path.join(w.dir, "page.mjs");
  fs.mkdirSync(path.join(apps, "Google Chrome.app"), { recursive: true });
  fs.mkdirSync(bin);
  // macOS opens it with the system's open (first on PATH here: the test's own), Linux runs the browser itself
  const run = `#!/bin/sh\nexec '${process.execPath}' '${page}' "$@"\n`;
  for (const f of [path.join(apps, "google-chrome"), path.join(bin, "open")]) fs.writeFileSync(f, run, { mode: 0o755 });
  Object.assign(w.env, { STROM_NO_OPEN: "", STROM_APP_DIRS: apps, PATH: `${bin}${path.delimiter}${w.env.PATH ?? ""}`, DISPLAY: ":0", STROM_LIVE_POLL_MS: "100", ...env });
  const browser = (ua?: string) =>
    fs.writeFileSync(
      page,
      ua
        ? `const live = new URL(process.argv.at(-1)).searchParams.get("live");\nif (live) await fetch(live + "/status?app=3.40.0", { headers: { Origin: "${APP}", "User-Agent": ${JSON.stringify(ua)} } }).then((r) => r.arrayBuffer());\n`
        : "",
    );
  browser();
  const end = async () => {
    await w.run(["live", "stop"]);
    w.cleanup();
  };
  const note = () => fs.readFileSync(path.join(w.cwd, ".strom", "live-app.json"), "utf8");
  return { w, browser, end, note };
}

test("strom app --live with a browser that never comes to the bridge: not said to follow, but what to check (K083)", opts, async () => {
  const { w, end, note } = await world({ STROM_APP_WAIT_MS: "700" });
  try {
    const r = await w.ok(["app", "--live"]);
    assert.doesNotMatch(r.out, FOLLOWS);
    assert.match(r.out, NOT_YET);
    assert.match(r.out, /Co zkontrolovat:\n {2}– dotaz prohlížeče[^\n]+\n {2}– jiné okno nebo jiný profil[^\n]+\n {2}– ruční otevření adresy[^\n]+strom live/);
    const token = ((await w.ok(["live", "--json"])).json as Info).token;
    assert.ok(!r.out.includes(token) && !r.out.includes("127.0.0.1"), "never the address");
    assert.ok(!note().includes(token) && !note().includes("127.0.0.1"), "nor in the note");
  } finally {
    await end();
  }
});

test("strom app --live with a browser whose app comes: said to follow, as before, without waiting the time out", opts, async () => {
  const { w, browser, end } = await world();
  try {
    browser(CHROME);
    const r = await w.ok(["app", "--live"]);
    assert.match(r.out, /^Aplikace Strom průběžně sleduje výzkum Lhotákovi \(Google Chrome\): co se najde, se v ní objeví samo\.$/m);
    assert.doesNotMatch(r.out, /zkontrolovat|nespojila/);
  } finally {
    await end();
  }
});

test("a window that followed before is not taken for the one just opened: only when the app was last heard from", opts, async () => {
  const clock = fixedClock();
  const { w, browser, end } = await world({ STROM_APP_WAIT_MS: "700", ...clock.env });
  try {
    const info = (await w.ok(["live", "start", "--json"])).json as Info;
    assert.equal(await asks(`${info.url}/status`), 200);
    // the older window goes on asking what is new while the new one stays shut
    const r = await w.ok(["app", "--live"]);
    assert.doesNotMatch(r.out, FOLLOWS);
    assert.match(r.out, /^Prohlížeč otevřen \(Google Chrome\), nové spojení aplikace Strom zatím nepřišlo\. Naposledy se ozvala v 12:0\d, možná z jiného okna\.$/m);
    assert.match(r.out, /Co zkontrolovat:/);
    // one begins to follow, in another browser than the one opened
    browser(FIREFOX);
    const other = await w.ok(["app", "--live"]);
    assert.doesNotMatch(other.out, FOLLOWS);
    assert.match(other.out, /^Prohlížeč otevřen \(Google Chrome\)\. Aplikace Strom se naposledy ozvala v 12:0\d; zda z právě otevřeného okna, nelze rozlišit\.$/m);
    // the bridge started again at the address the app knows: its windows come back by themselves
    process.kill(info.pid, "SIGKILL");
    for (const until = Date.now() + 10_000; Date.now() < until && alive(info.pid); ) await new Promise((d) => setTimeout(d, 50));
    browser(CHROME);
    const back = await w.ok(["app", "--live"]);
    assert.equal(((await w.ok(["live", "--json"])).json as Info).token, info.token, "its address kept");
    assert.doesNotMatch(back.out, FOLLOWS);
    assert.match(back.out, /nelze rozlišit\.$/m);
    // …ended for good and started: a new address nobody knew before — who comes with it is the window opened
    await w.ok(["live", "stop"]);
    assert.match((await w.ok(["app", "--live"])).out, FOLLOWS);
  } finally {
    clock.stop();
    await end();
  }
});

test("nobody waits where an agent, a program or the app itself runs strom app --live", opts, async () => {
  const { w, end } = await world();
  try {
    const agent = await w.ok(["app", "--live"], { env: { CLAUDECODE: "1" } });
    assert.match(agent.out, /výzkum Lhotákovi předán aplikaci Strom \(Google Chrome\); zda se aplikace spojila: strom live\./i);
    const json = (await w.ok(["app", "--live", "--json"])).json;
    assert.deepEqual([json.opened, json.follow, json.connection], [true, true, "unasked"]);
    const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id;
    const link = await w.ok(["link", "open", `strom-research://live?tree=${id}`], { tty: true, answers: [] });
    assert.match(link.out, /předán aplikaci Strom/);
    for (const r of [agent, link]) assert.doesNotMatch(r.out, FOLLOWS);
  } finally {
    await end();
  }
});

test("strom live says when the app was last heard from, or that it was not since the bridge started — an agent too", opts, async () => {
  const clock = fixedClock();
  const { w, end } = await world(clock.env);
  try {
    const info = (await w.ok(["live", "start", "--json"])).json as Info;
    const never = /^ {2}od spuštění mostu se aplikace Strom ještě neozvala$/m;
    assert.match((await w.ok(["live"])).out, never);
    assert.match((await w.ok(["live"], { env: { CLAUDECODE: "1" } })).out, never);
    // a process of this computer is no app
    assert.equal(await asks(`${info.url}/status`, {}), 200);
    assert.deepEqual((await w.ok(["live", "--json"])).json.appSeen, { refused: 0 });
    assert.equal(await asks(`${info.url}/status?poll=1`), 200);
    const seen = await w.ok(["live"]);
    assert.match(seen.out, /^ {2}aplikace Strom se naposledy ozvala: 12:0\d$/m);
    assert.match(seen.out, /^ {2}adresa pro aplikaci Strom: http/m);
    const agent = await w.ok(["live"], { env: { CLAUDECODE: "1" } });
    assert.match(agent.out, /^ {2}aplikace Strom se naposledy ozvala: 12:0\d$/m);
    assert.ok(!agent.out.includes(info.token));
    // a bridge of an older strom keeps no note: nothing is said of the app, never "not heard from"
    fs.rmSync(path.join(w.cwd, ".strom", "live-app.json"));
    assert.doesNotMatch((await w.ok(["live"])).out, /ozvala/);
  } finally {
    clock.stop();
    await end();
  }
});

test("strom error: strom app with its research, when the app came and how often with an old address — never the address", opts, async () => {
  const { w, browser, end, note } = await world();
  try {
    browser(CHROME);
    await w.ok(["app", "--live"]);
    const old = (await w.ok(["live", "--json"])).json as Info;
    await w.ok(["live", "stop"]);
    const now = (await w.ok(["live", "start", "--json"])).json as Info;
    assert.notEqual(now.token, old.token);
    for (let i = 0; i < 3; i++) assert.equal(await asks(`${old.url}/status?poll=1`), 404);
    // the count is written at the bridge's next look
    for (const until = Date.now() + 20_000; Date.now() < until && JSON.parse(note()).refused !== 3; ) await new Promise((d) => setTimeout(d, 50));
    const texts = zipTexts((await w.ok(["error", "--yes", "--json"])).json.file as string);
    const { bridge, commands } = JSON.parse(texts["report.json"]!).areas;
    assert.equal(bridge.app.first, null, "the app did not come to this bridge");
    assert.equal(bridge.app.oldAddress, 3);
    assert.ok(bridge.app.oldAddressLast);
    assert.equal(bridge.app.before.oldAddress, 0);
    assert.ok(bridge.app.before.first && bridge.app.before.last >= bridge.app.before.first, "the bridge before heard it");
    const run = commands.commands.filter((c: { cmd: string }) => c.cmd === "app");
    assert.deepEqual(run.map((c: { args: string[]; exit: number; tree?: string }) => [c.args, c.exit, c.tree]), [[["--live"], 0, "R1"]]);
    const log = fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8");
    assert.match(log, /the Strom app connected \(3\.40\.0\)/);
    assert.equal(log.match(/came with an old address/g)?.length, 1, "said once, the others counted");
    const journal = fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "commands.jsonl"), "utf8");
    for (const [what, text] of Object.entries({ ...texts, log, journal, note: note() }))
      for (const t of [old.token, now.token, "127.0.0.1"]) assert.ok(!text.includes(t), `${t === "127.0.0.1" ? t : "the secret"} in ${what}`);
  } finally {
    await end();
  }
});
