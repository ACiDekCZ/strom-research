// 1211: inside Codex's sandbox (below the level full) no reader starts — a reader is an agent of its own. A session
// strom starts itself (strom run, strom chat) has its readers all the same: the strom outside the sandbox runs the
// command for its agent (core/relay.ts) — the blind second reading of a review --reread gets done under Codex too.
// Without such a strom (Codex's desktop app) the refusal gives the person the command whole, --question and all.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { RELAY_ENV, relayAlive, relayCall, relayDir, startRelay } from "../../src/core/relay.ts";
import { readerRelay } from "../../src/commands/readers.ts";
import { sandboxOfRun } from "../../src/core/sandbox.ts";

const opts = { skip: !hasGit };
const unix = { skip: !hasGit || process.platform === "win32", timeout: 180_000 };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const cli = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");

/** A reader that counts its starts in a file and transcribes the entry of each image it is given. */
function reader(w: World): { file: string; starts: string } {
  const file = path.join(w.dir, "reader.mjs");
  const starts = path.join(w.dir, "starts.txt");
  fs.writeFileSync(
    file,
    `import fs from "node:fs";\nfs.appendFileSync(${JSON.stringify(starts)}, "x");\n` +
      `const p = process.env.STROM_PROMPT ?? "";\nfor (const m of p.matchAll(/^- (M\\d{4}) · image (\\d+)/gm)) console.log("## Image " + m[2] + " · " + m[1] + "\\nresult: found\\nentries: čp. 5 Josef Lhoták, sedlák\\n");\n`,
  );
  return { file, starts };
}

async function treeWithScans(w: World): Promise<void> {
  await w.withTree();
  await w.ok(["research", "new", "Předci", "--new-person", "Josef /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota N 1880–1890", "--kinds", "baptism", "--places", "Lhota", "--years", "1880-1890"]);
  const scans = path.join(w.dir, "scans");
  fs.mkdirSync(scans);
  for (const f of ["s0001.jpg", "s0002.jpg"]) fs.copyFileSync(path.join(fixtures, f), path.join(scans, f));
  await w.ok(["media", "add", scans, "--recordset", "B1"]);
}

test("the relay: a request run outside, its output as it comes and its code; only the commands that start readers; gone when stopped", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    const dir = relayDir(w.dir, "N0001");
    // a stand-in strom: says its words and what of the environment it got, ends with 3
    const fake = path.join(w.dir, "fake-strom.mjs");
    fs.writeFileSync(fake, `process.stdout.write("argv " + JSON.stringify(process.argv.slice(2)) + "\\n");\nprocess.stderr.write("relay " + (process.env.${RELAY_ENV} ?? "none") + " relayed " + process.env.STROM_RELAYED + " ěščř 𝄞\\n");\nprocess.exit(3);\n`);
    const relay = startRelay(dir, { root: w.dir, env: { ...w.env, [RELAY_ENV]: "/elsewhere" }, allowed: (a) => a[0] === "read", launcher: { command: process.execPath, args: [fake] }, pollMs: 20 });
    const env = { ...w.env, ...relay.env };
    assert.equal(relayAlive(env), dir);
    let out = "";
    let err = "";
    const io = { stdout: (s: string) => void (out += s), stderr: (s: string) => void (err += s) };
    const code = await relayCall(env, ["read", "B1:1", "--question", "Křest „Lhoták“ $HOME `x`"], w.dir, io, { pollMs: 20 });
    assert.equal(code, 3);
    assert.equal(out, `argv ${JSON.stringify(["read", "B1:1", "--question", "Křest „Lhoták“ $HOME `x`"])}\n`, "its words whole, no shell between");
    assert.equal(err, "relay none relayed 1 ěščř 𝄞\n", "never a relay of its own; text in any script whole");
    assert.equal(relay.served(), 1);
    // anything else: refused, never run
    out = err = "";
    assert.equal(await relayCall(env, ["task", "done", "T1"], w.dir, io, { pollMs: 20 }), 2);
    assert.match(err, /runs only the commands that start readers/);
    assert.equal(out, "");
    assert.equal(relay.served(), 1);
    await relay.stop();
    assert.ok(!fs.existsSync(dir));
    assert.equal(relayAlive(env), undefined);
    assert.equal(await relayCall(env, ["read"], w.dir, io), undefined, "no relay alive: the command goes on here");
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("strom read inside Codex's sandbox with the relay of the session's strom: the blind reading done outside it, no --question needed", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await treeWithScans(w);
    const r = reader(w);
    w.env.STROM_RUNNER_SCRIPT = r.file;
    const relay = readerRelay(sandboxOfRun("codex", "auto"), w.cwd, "chat-1", { ...w.env })!;
    assert.ok(relay, "Codex below full: a relay");
    assert.equal(readerRelay(sandboxOfRun("codex", "full"), w.cwd, "chat-2", w.env), undefined, "full: no sandbox, no relay");
    try {
      const inside = { CODEX_SANDBOX: "seatbelt", CODEX_SANDBOX_NETWORK_DISABLED: "1", ...relay.env };
      const read = await w.run(["read", "B1:1", "--blind", "--agent", "script"], { env: inside });
      assert.equal(read.code, 0, read.err);
      assert.match(read.out, /read 1 image/);
      assert.match(read.out, /found on: 1/);
      assert.equal(fs.readFileSync(r.starts, "utf8"), "x", "the reader started — outside the sandbox");
      const reports = fs.readdirSync(path.join(w.cwd, "notes", "readings"));
      assert.equal(reports.length, 1);
      const report = fs.readFileSync(path.join(w.cwd, "notes", "readings", reports[0]!), "utf8");
      assert.match(report, /Question: Transcribe this entry completely, as written/);
      assert.match(report, /Blind: yes/);
      // the brief of a conversation in the sandbox with a relay alive: the readers are there
      assert.doesNotMatch((await w.ok(["brief"], { env: inside })).out, /No readers in this session/);
    } finally {
      await relay.stop();
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("strom read inside Codex's sandbox without a strom outside it: refused at once, the person given the command whole", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await treeWithScans(w);
    const r = reader(w);
    w.env.STROM_RUNNER_SCRIPT = r.file;
    // the relay's folder left behind by a strom that ended: not alive, never waited for
    const dead = relayDir(w.cwd, "gone");
    fs.mkdirSync(dead, { recursive: true });
    fs.writeFileSync(path.join(dead, "relay.json"), JSON.stringify({ pid: 1, at: Date.now() - 60_000 }));
    const said = await w.run(["read", "B1:1", "--blind", "--crop", "0.1,0.2,0.5,0.3", "--question", "Přepiš zápis „Lhoták“ celý", "--agent", "script", "--json"], { env: { CODEX_SANDBOX: "seatbelt", [RELAY_ENV]: dead } });
    assert.equal(said.code, 1);
    assert.equal(said.json.code, "reader.sandboxed");
    assert.equal(said.json.params.person, 'strom read B1:1 --blind --crop 0.1,0.2,0.5,0.3 --question "Přepiš zápis „Lhoták“ celý" --agent script');
    assert.match(said.json.hint, /strom run starts its readers outside this sandbox/);
    assert.match(said.json.hint, /For the person, to run in a terminal: strom read B1:1 --blind/);
    assert.ok(!fs.existsSync(r.starts), "no reader started");
    // the person runs it as given, in a terminal outside the agent: read
    const person = await w.run(["read", "B1:1", "--blind", "--agent", "script"]);
    assert.equal(person.code, 0, person.err);
    assert.equal(fs.readFileSync(r.starts, "utf8"), "x");
    // the brief in the sandbox without a relay: no readers, what to do instead
    const brief = (await w.ok(["brief"], { env: { CODEX_SANDBOX: "seatbelt" } })).out;
    assert.match(brief, /## No readers in this session \(Codex's sandbox/);
    assert.match(brief, /give the person the command strom refused here whole/);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

/** A stand-in Codex: as the researcher it runs the blind reading the task asks for inside its "sandbox", then finishes. */
function standInCodex(w: World, media: string, task: string): string {
  const bin = path.join(w.dir, "bin");
  fs.mkdirSync(bin, { recursive: true });
  const git = spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim();
  if (git && !fs.existsSync(path.join(bin, "git"))) fs.symlinkSync(git, path.join(bin, "git"));
  const said = path.join(w.dir, "codex-said.json");
  const script = path.join(w.dir, "codex.mjs");
  fs.writeFileSync(
    script,
    `import fs from "node:fs";
import { spawnSync } from "node:child_process";
const input = fs.readFileSync(0, "utf8");
const ev = (e) => console.log(JSON.stringify(e));
ev({ type: "thread.started", thread_id: "t" });
if (input.includes("You are the researcher in strom session")) {
  // its sandbox: the marks Codex gives the commands it runs in it, the network off
  const env = { ...process.env, CODEX_SANDBOX: "seatbelt", CODEX_SANDBOX_NETWORK_DISABLED: "1" };
  const strom = (...a) => spawnSync(process.execPath, [${JSON.stringify(cli)}, ...a], { env, encoding: "utf8" });
  const read = strom("read", ${JSON.stringify(media)}, "--blind", "--agent", "script");
  ev({ type: "item.completed", item: { type: "command_execution", command: "strom read ${media} --blind", aggregated_output: read.stdout + read.stderr, exit_code: read.status, status: read.status === 0 ? "completed" : "failed" } });
  const done = read.status === 0 ? strom("task", "done", ${JSON.stringify(task)}, "--result", "read blind: agrees with the first reading") : { status: -1, stdout: "", stderr: "" };
  const close = strom("session", "close", "--summary", "blind second reading done", "--next", "nothing");
  fs.writeFileSync(${JSON.stringify(said)}, JSON.stringify({ read, done, close, relay: process.env.${RELAY_ENV} ?? null }));
}
ev({ type: "item.completed", item: { type: "agent_message", text: "Hotovo." } });
ev({ type: "turn.completed", usage: { input_tokens: 100, cached_input_tokens: 0, output_tokens: 9 } });
`,
  );
  fs.writeFileSync(path.join(bin, "codex"), `#!/bin/sh\nexec ${JSON.stringify(process.execPath)} ${JSON.stringify(script)} "$@"\n`, { mode: 0o755 });
  w.env.PATH = `${bin}:/bin:/usr/bin`;
  return said;
}

test("strom run with Codex below full: the task of a second reading (review --reread) done — its blind reading started outside Codex's sandbox", unix, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree();
    await w.ok(["lang", "en"]);
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["recordset", "add", "Lhota 12, N 1880-1890", "--kinds", "baptism", "--places", "Lhota", "--years", "1880-1890"]); // B1
    const scans = path.join(w.dir, "scans");
    fs.mkdirSync(scans);
    for (const f of ["s0001.jpg", "s0002.jpg"]) fs.copyFileSync(path.join(fixtures, f), path.join(scans, f));
    await w.ok(["media", "add", scans, "--recordset", "B1"]); // M1, M2
    // a fact an older model read
    await w.ok(["task", "add", "Povolání Josefa", "--level", "enrich", "--where", "B1", "--why", "chybí", "--done-when", "zapsáno", "--about", "P1"]); // T1
    w.env.STROM_MODEL = "gpt-5.5";
    await w.ok(["session", "start", "T1"]);
    await w.ok(["source", "add", "Soupis domů 1912", "--kind", "census", "--recordset", "B1", "--media", "B1:2", "--information", "primary", "--transcript", "čp. 5 Josef Lhoták, sedlák"]); // S1
    await w.ok(["event", "add", "P1", "OCCU", "--value", "sedlák", "--date", "1912", "--cite", "S1", "--status", "proven"]);
    await w.ok(["task", "done", "T1", "--result", "zapsáno"]);
    await w.ok(["session", "close", "--summary", "zapsáno", "--next", "nic"]);
    delete w.env.STROM_MODEL;
    await w.ok(["config", "set", "model.vision", "gpt-6.3-astra"]);
    const review = await w.ok(["review", "P1", "--reread", "--json"]);
    const reread = review.json.created.find((t: { origin: string }) => t.origin === "review:reread");
    assert.ok(reread, JSON.stringify(review.json));

    const r = reader(w);
    w.env.STROM_RUNNER_SCRIPT = r.file;
    const said = standInCodex(w, "B1:2", reread.id);
    const run = await w.run(["run", "--agent", "codex", "--task", reread.id, "--max", "1", "--json"]);
    const codex = JSON.parse(fs.readFileSync(said, "utf8"));
    assert.ok(codex.relay, "the agent got the relay of its run");
    assert.equal(codex.read.status, 0, codex.read.stdout + codex.read.stderr);
    assert.match(codex.read.stdout, /read 1 image/);
    assert.equal(fs.readFileSync(r.starts, "utf8"), "x", "the blind reading's reader started");
    assert.equal(codex.done.status, 0, codex.done.stderr);
    assert.equal((await w.ok(["task", "show", reread.id, "--json"])).json.task.state, "done", run.out + run.err);
    // the brief said nothing of readers that cannot start; the run's log names the reading the relay ran
    const brief = fs.readFileSync(path.join(w.cwd, ".strom", "briefs", "N0002.md"), "utf8");
    assert.doesNotMatch(brief, /No readers in this session/);
    assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "runs", "N0002.log"), "utf8"), /\[strom\] readers outside Codex's sandbox: strom read B1:2 --blind --agent script/);
    // taken away with the session
    assert.ok(!fs.existsSync(codex.relay));
  } finally {
    w.cleanup();
    clock.stop();
  }
});
