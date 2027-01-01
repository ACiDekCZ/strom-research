// The agent's browser at an archive only a person's browser goes to (1129, MZA): a task that needs a range of its
// images (14 here) is the agent's own — the brief never sends it to the person's hand or advises a wait for them. When
// the browser is not there: no browser connected — the task is put aside, tried again by itself (put-aside.test.ts) and
// back at once when the agent's browser opens a page in the research; several connected, none of this computer — the person is asked once which, their
// answer kept for this computer (browser.name) and every task that waited for it back. The pace of the browser is the
// person's setting alone. No request leaves this computer.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { grantWay } from "../../src/core/terms.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1" };
const BOOK = "https://www.mza.cz/actapublica/matrika/detail/99901";

/** The agent's browser strom keeps: the Claude in Chrome extension in a profile of this computer's Chrome. */
function extension(w: World): void {
  const home = w.env.HOME!;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

async function setup(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", BOOK]); // B0001
  for (const n of [1, 2, 3]) await w.ok(["task", "add", `Křest Jana Lhotáka 180${n}: snímky 40–53 (rejstřík a záznam přes strany)`, "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T<n>
}

const task = (w: World, id: string) => readJsonFile(path.join(w.cwd, "data", "tasks", `${id}.json`)) as Record<string, any>;

test("a range of 14 images of MZA through the agent's browser: the brief says it is the agent's, at strom's pace — never a wait for the person, never sparingly", opts, async () => {
  const w = new World();
  try {
    await setup(w);
    assert.ok(grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" }));
    extension(w);
    const brief = (await w.ok(["brief", "T1"], { env: AGENT })).out;
    const line = brief.split("\n").find((l) => l.trim().startsWith("archive www.mza.cz:")) ?? "";
    assert.match(line, /images through your browser: the ones the task needs, a range of them too/, brief);
    assert.match(line, /at most 20 in a row, then 180 s of pause/, line);
    assert.match(line, /at most 120 images an hour from this archive on this computer/, line);
    assert.match(line, /never strom task wait for the person/, line);
    assert.match(line, /never the whole book/, line);
    assert.doesNotMatch(brief, /images sparingly|by 1–2 images|never a batch of ten/, brief);
    assert.doesNotMatch(brief, /strom task wait T0001 --images/, "no wait for the person's hand advised");
    assert.doesNotMatch(brief, /allows? (its images )?by hand only|only by hand/i, brief);
    assert.match(brief, /strom media save T0001 --image <n>/, brief);
  } finally {
    w.cleanup();
  }
});

test("no browser connected: the task is put aside, the person not asked, and comes back by itself once the browser opens a page here", opts, async () => {
  const w = new World();
  try {
    await setup(w);
    const r = await w.ok(["task", "wait", "T1", "--browser", "none", "--json"], { env: AGENT });
    assert.equal(r.json.task.state, "parked");
    assert.equal(r.json.task.putOff.tries, 1);
    assert.equal(r.json.task.awaitsBrowser, undefined);
    // in the research language (the tree's: Czech here), impersonal
    assert.match(task(w, "T0001").parkedReason, /^odloženo do .*, zkusí se znovu – žádný prohlížeč agenta nebyl připojený/);
    assert.match((await w.ok(["task", "wait", "T2", "--browser", "none"], { env: AGENT })).out, /back at once when your browser opens a page in this research/);
    assert.match((await w.run(["task", "wait", "T3", "--browser", "Chrome"], { env: AGENT })).err, /--browser: none \(no browser connected\), or the names/);
    assert.match((await w.run(["task", "wait", "T3", "--browser", "none", "--images", "B1:40-53"], { env: AGENT })).err, /not with --images, --check or --by-hand/);

    // the browser's hook after a navigate went through: both back in the queue, as the agent's
    const post = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PostToolUse", tool_name: "mcp__claude-in-chrome__navigate", tool_input: { url: "https://lhota-katalog.example.org/", tabId: 7 }, tool_use_id: "n1" });
    const h = await w.run(["net", "web", "--hook"], { stdin: post, env: AGENT });
    assert.equal(h.code, 0, h.err);
    for (const id of ["T0001", "T0002"]) {
      assert.equal(task(w, id).state, "open", id);
      assert.equal(task(w, id).putOff, undefined, id);
      assert.equal(task(w, id).parkedReason, undefined, id);
    }
    assert.equal(task(w, "T0003").state, "open", "never waited: as it was");
  } finally {
    w.cleanup();
  }
});

test("several browsers, none of this computer: one question to the person — their answer kept for this computer, every task that waited for it back; an agent answers nothing", opts, async () => {
  const w = new World();
  try {
    await setup(w);
    const names = "Chrome (Lhoták)|Chrome (kancelář)";
    const r = await w.ok(["task", "wait", "T1", "--browser", names, "--json"], { env: AGENT });
    assert.deepEqual(r.json.task.awaitsBrowser.names, ["Chrome (Lhoták)", "Chrome (kancelář)"]);
    assert.equal(task(w, "T0001").waitingOn, "Který prohlížeč má agent používat: Chrome (Lhoták) / Chrome (kancelář)? (žádný z nich není na tomto počítači; odpověď se pro tento počítač zapamatuje)");
    await w.ok(["task", "wait", "T2", "--browser", names], { env: AGENT });
    // the person's alone: an agent's answer goes to a window, none here
    assert.equal((await w.run(["task", "wake", "T1", "--answer", "Chrome (Lhoták)"], { env: AGENT })).code, 4);
    // an answer naming none of them: nothing written
    const wrong = await w.run(["task", "wake", "T1", "--answer", "Firefox"], { tty: true });
    assert.notEqual(wrong.code, 0);
    assert.match(wrong.err, /names none of the browsers T0001 asks about \(Chrome \(Lhoták\) \/ Chrome \(kancelář\)\)/);
    assert.equal(task(w, "T0001").state, "waiting");
    // the person's answer, written as they write it (no diacritics): the name kept, both back
    const ok = await w.ok(["task", "wake", "T1", "--answer", "chrome (lhotak)"], { tty: true });
    assert.match(ok.out, /the agent's browser on this computer: Chrome \(Lhoták\) \(browser\.name\)/);
    assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).browserName, "Chrome (Lhoták)");
    assert.equal(task(w, "T0001").state, "open");
    assert.equal(task(w, "T0001").answers.at(-1).answer, "chrome (lhotak)");
    assert.equal(task(w, "T0002").state, "open", "the other that waited for the choice");
    assert.equal((await w.ok(["config", "get", "browser.name"])).out.trim().split("\n")[0], "Chrome (Lhoták)");
  } finally {
    w.cleanup();
  }
});

test("the browser's pace and its choice are the person's settings: an agent changes neither; a value strom cannot read refused", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    for (const args of [
      ["config", "set", "browser.pace", "2 500 50 10"],
      ["config", "set", "browser.name", "Chrome (Lhoták)"],
      ["allow", "host", "www.mza.cz", "--burst", "50 10"],
    ]) assert.equal((await w.run(args, { env: AGENT })).code, 4, args.join(" "));
    assert.match((await w.run(["config", "set", "browser.pace", "5 120 20"], { tty: true })).err, /invalid browser\.pace/);
    await w.ok(["config", "set", "browser.pace", "8 60 10 300"], { tty: true });
    assert.equal(readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")).browserPace, "8 60 10 300");
    assert.match((await w.run(["allow", "host", "www.mza.cz", "--burst", "ten"], { tty: true })).err, /--burst must be "<images in a row> <pause seconds>"/);
  } finally {
    w.cleanup();
  }
});

test("the session closed on a task that waits for the browser: what brings it back is the browser, not a request sent out", opts, async () => {
  const w = new World();
  try {
    await setup(w);
    await w.ok(["session", "start", "T1"], { env: AGENT });
    await w.ok(["task", "wait", "T1", "--browser", "none"], { env: AGENT });
    const none = (await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: AGENT })).out;
    assert.match(none, /T0001: odloženo do [^\n]* — put aside, tried again by itself from [^\n]*Nothing for the user to do/);
    assert.doesNotMatch(none, /request went out/);
    await w.ok(["session", "start", "T2"], { env: AGENT });
    await w.ok(["task", "wait", "T2", "--browser", "Práce|Doma"], { env: AGENT });
    const two = (await w.ok(["session", "close", "--summary", "x", "--next", "y"], { env: AGENT })).out;
    assert.match(two, /T0002 waits for the user to choose the browser \(Práce, Doma\)/);
    assert.doesNotMatch(two, /request went out/);
  } finally {
    w.cleanup();
  }
});
