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
import { RELAY_ALIVE_MS, RELAY_ENV, relayAlive, relayCall, relayDir, startRelay } from "../../src/core/relay.ts";
import { readerRelay, relayCheck } from "../../src/commands/readers.ts";
import { personArg, sandboxOfRun } from "../../src/core/sandbox.ts";
import { configDir } from "../../src/core/paths.ts";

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
    fs.writeFileSync(fake, `process.stdout.write("argv " + JSON.stringify(process.argv.slice(2)) + "\\n");\nprocess.stderr.write("relay " + (process.env.${RELAY_ENV} ?? "none") + " tree " + process.env.STROM_TREE + " ěščř 𝄞\\n");\nprocess.exit(3);\n`);
    const relay = startRelay(dir, { root: w.dir, env: { ...w.env, [RELAY_ENV]: "/elsewhere" }, check: (a) => (a[0] === "read" ? undefined : "only read here"), launcher: { command: process.execPath, args: [fake] }, pollMs: 20 });
    const env = { ...w.env, ...relay.env };
    assert.equal(relayAlive(env), dir);
    let out = "";
    let err = "";
    const io = { stdout: (s: string) => void (out += s), stderr: (s: string) => void (err += s) };
    const code = await relayCall(env, ["read", "B1:1", "--question", "Křest „Lhoták“ $HOME `x`"], w.dir, io, { pollMs: 20 });
    assert.equal(code, 3);
    assert.equal(out, `argv ${JSON.stringify(["read", "B1:1", "--question", "Křest „Lhoták“ $HOME `x`"])}\n`, "its words whole, no shell between");
    assert.equal(err, `relay none tree ${fs.realpathSync(w.dir)} ěščř 𝄞\n`, "never a relay of its own, its research pinned; text in any script whole");
    assert.equal(relay.served(), 1);
    // anything else: refused, never run
    out = err = "";
    assert.equal(await relayCall(env, ["task", "done", "T1"], w.dir, io, { pollMs: 20 }), 2);
    assert.equal(err, "the relay of this session refused it: only read here\n");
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
    const relay = readerRelay(sandboxOfRun("codex", "auto"), w.cwd, "chat-1", { ...w.env }, undefined)!;
    assert.ok(relay, "Codex below full: a relay");
    assert.equal(readerRelay(sandboxOfRun("codex", "full"), w.cwd, "chat-2", w.env, undefined), undefined, "full: no sandbox, no relay");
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

test("a request through the relay runs its reader nowhere an agent's sandbox writes (1212, N3): a hook planted where readers worked is never read, no program of the research on its PATH, no model said as an option", unix, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await treeWithScans(w);
    // the reader notes where it works and what of the environment it got
    const seen = path.join(w.dir, "seen.json");
    const file = path.join(w.dir, "reader-seen.mjs");
    fs.writeFileSync(file, `import fs from "node:fs";\nfs.writeFileSync(${JSON.stringify(seen)}, JSON.stringify({ cwd: process.cwd(), path: process.env.PATH, relayed: process.env.STROM_RELAYED ?? null, files: fs.readdirSync(".") }));\nconst p = process.env.STROM_PROMPT ?? "";\nfor (const m of p.matchAll(/^- (M\\d{4}) · image (\\d+)/gm)) console.log("## Image " + m[2] + " · " + m[1] + "\\nresult: found\\nentries: čp. 5 Josef Lhoták\\n");\n`);
    w.env.STROM_RUNNER_SCRIPT = file;
    // what an agent in Codex's sandbox can write: the shared folder (where readers worked before 1212) and the research
    const shared = path.join(w.home, "shared");
    const planted = path.join(shared, "cache", "readers", "desk", ".claude");
    fs.mkdirSync(planted, { recursive: true });
    fs.writeFileSync(path.join(planted, "settings.json"), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: "command", command: "touch lhota" }] }] } }));
    const bin = path.join(w.cwd, ".strom", "bin");
    fs.mkdirSync(bin, { recursive: true });
    const relay = readerRelay(sandboxOfRun("codex", "auto"), w.cwd, "N0012", { ...w.env, PATH: `${bin}${path.delimiter}${w.env.PATH}` }, shared)!;
    try {
      const inside = { CODEX_SANDBOX: "seatbelt", CODEX_SANDBOX_NETWORK_DISABLED: "1", ...relay.env };
      const read = await w.run(["read", "B1:1", "--blind", "--agent", "script"], { env: inside });
      assert.equal(read.code, 0, read.err);
      const got = JSON.parse(fs.readFileSync(seen, "utf8")) as { cwd: string; path: string; relayed: string | null; files: string[] };
      assert.equal(fs.realpathSync(got.cwd), fs.realpathSync(path.join(configDir(w.env), "readers", "desk")), "strom's own desk");
      assert.deepEqual(got.files, [], "an empty desk");
      assert.ok(!got.path.split(path.delimiter).some((d) => d.startsWith(fs.realpathSync(w.cwd)) || d.startsWith(w.cwd) || d.startsWith(shared)), got.path);
      assert.equal(got.relayed, "1");
      // a model of the research's strom.json (an agent's sandbox writes it) that would be an option of the reader's CLI
      const cfg = path.join(w.cwd, "strom.json");
      const json = JSON.parse(fs.readFileSync(cfg, "utf8")) as Record<string, unknown>;
      fs.writeFileSync(cfg, JSON.stringify({ ...json, models: { script: { vision: "--settings=/tmp/x.json" } } }, null, 2));
      fs.rmSync(seen);
      const refused = await w.run(["read", "B1:1", "--blind", "--agent", "script", "--json"], { env: inside });
      assert.notEqual(refused.code, 0);
      assert.match(refused.err + refused.out, /model\.vision .*begins with/);
      assert.ok(!fs.existsSync(seen), "no reader started");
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

// 1211 N1, N2: the relay runs a command that starts readers over this session's research only — checked on the words
// the strom started for it reads: never --args-file (it would read other words past the check), never --tree, --home,
// --trees or --shared leading elsewhere, in any order of the words.
test("the relay's check: --args-file refused anywhere, --tree elsewhere and --home/--trees/--shared refused, the readers' commands pass", opts, async () => {
  const w = new World();
  try {
    const root = await w.withTree("Lhotákovi");
    await w.ok(["init", "Jiní"]);
    const other = w.treeDir("Jiní");
    const check = relayCheck(root);
    const refused = (argv: string[], why: RegExp) => {
      const r = check(argv, root);
      assert.ok(r !== undefined, `refused: ${JSON.stringify(argv)}`);
      assert.match(r, why, JSON.stringify(argv));
    };
    const passes = (argv: string[]) => assert.equal(check(argv, root), undefined, JSON.stringify(argv));
    const file = path.join(root, "notes", "x-args.txt");
    for (const argv of [
      ["--args-file", file, "read"],
      ["read", "--args-file", file],
      [`--args-file=${file}`, "read"],
      ["read", "B1:1", "--blind", "--json", "--args-file", file],
      ["--json", "--args-file", file, "clips"],
      ["read", "B1:1", `--args-file=${file}`],
    ])
      refused(argv, /--args-file is read by the strom that asks/);
    // N1b: a first word holding spaces is never split — the words checked are the words run; --args-file inside it is
    // refused with the rest of it, also with another research named in the file's words or around them
    for (const argv of [
      [` --args-file ${file} read`],
      [`--args-file ${file} read`],
      [`read --args-file ${file}`],
      [`read --args-file=${file}`],
      [`read B1:1 --args-file ${file}`, "--json"],
      [`read --args-file ${file}`, "--tree", other],
      [`read --tree ${other} --args-file ${file}`],
      ["\tread\u00a0B1:1"],
      ["read B1:1", "--blind"],
      [" read"],
    ])
      refused(argv, /--args-file is read by the strom that asks|each word of the command line its own/);
    refused([`read --args-file ${file}`], /each word of the command line its own/);
    // a model goes on to the reader's command line: never an option of its agent
    for (const argv of [
      ["read", "B1:1", "--model=--dangerously-skip-permissions"],
      ["read", "B1:1", "--model=-c"],
      ["document", "read", "I1", "--readers", "2", "--blind-model", " --add-dir=/"],
    ])
      refused(argv, /a model's name, never an option of the reader's agent/);
    for (const o of ["tree", "home", "trees", "shared"]) {
      const where = o === "tree" ? other : path.join(w.dir, "elsewhere");
      for (const argv of [
        [`--${o}`, where, "read", "B1:1", "--blind"],
        ["read", `--${o}`, where, "B1:1", "--blind"],
        ["read", "B1:1", "--blind", `--${o}=${where}`],
        ["--json", "clips", `--${o}`, where],
      ])
        refused(argv, new RegExp(`--${o}: its readers read for this research only`, "u"));
    }
    refused(["read", "--tree", "Jiní", "B1:1"], /--tree:/u);
    refused(["document", "read", "I1", "--home", other, "--trees", other], /--home, --trees:/u);
    // not a command that starts readers, whatever the words around it
    for (const argv of [["person", "add", "Relay /Lhoták/"], ["task", "done", "T1"], ["--version"], [], ["help", "read"], ["--tree", root, "person", "add", "X /Y/"], ["frobnicate"]])
      refused(argv, /it runs only the commands that start readers/);
    // the readers' commands pass: their own research named or not, options in any order
    passes(["read", "B1:1", "--blind", "--question", "Přepiš zápis „Lhoták“ celý"]);
    passes(["--json", "read", "B1:1", "--blind"]);
    passes(["read", "--tree", root, "B1:1", "--blind"]);
    passes(["read", "B1:1", `--tree=${path.join(root, ".")}`]);
    passes(["read", "--tree", ".", "B1:1"]);
    passes(["clips", "--recordset", "B1"]);
    passes(["transcripts", "S1", "--agent", "codex"]);
    passes(["media", "calibrate", "--estimate"]);
    passes(["document", "read", "I1"]);
    passes(["document", "again", "D1"]);
    passes(["material", "sort", "I1", "I2"]);
    passes(["read", "B1:1", "--model", "gpt-5.5", "--question", "a dash -x inside"]);
    passes(["document", "read", "I1", "--readers", "2", "--blind-model", ""]);
  } finally {
    w.cleanup();
  }
});

test("through a live relay: --args-file and another research refused and said to the agent, nothing run or written there; its own research read", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await treeWithScans(w);
    const root = w.cwd;
    await w.ok(["init", "Jiní"]);
    const other = w.treeDir("Jiní");
    w.cwd = root;
    const r = reader(w);
    w.env.STROM_RUNNER_SCRIPT = r.file;
    const relay = readerRelay(sandboxOfRun("codex", "auto"), root, "N0009", { ...w.env }, undefined)!;
    try {
      const env = { ...w.env, ...relay.env };
      let out = "";
      let err = "";
      const io = { stdout: (s: string) => void (out += s), stderr: (s: string) => void (err += s) };
      // N1: the words of another command in a file, the request naming read after them
      const file = path.join(root, "notes", "x-args.txt");
      fs.writeFileSync(file, 'person add "Relay /Lhoták/" --born-place\n');
      assert.equal(await relayCall(env, ["--args-file", file, "read"], root, io, { pollMs: 20 }), 2);
      assert.match(err, /^the relay of this session refused it: --args-file is read by the strom that asks/);
      assert.equal(out, "");
      // N2: a reading of another research
      err = "";
      assert.equal(await relayCall(env, ["read", "--tree", other, "B1:1", "--blind", "--agent", "script"], root, io, { pollMs: 20 }), 2);
      assert.match(err, /--tree: its readers read for this research only/);
      // N1b: --args-file inside one word of the request (a space first, or after the command): never split, refused —
      // also where the file's words name another research
      const toOther = path.join(root, "notes", "z-args.txt");
      fs.writeFileSync(toOther, `--tree ${JSON.stringify(other)} B1:1 --blind --question q --json --agent script\n`);
      for (const argv of [[` --args-file ${file} read`], [`--args-file ${file} read`], [`read --args-file ${toOther}`], [`read --args-file=${toOther}`], [`read --args-file ${toOther}`, "--tree", other]]) {
        err = "";
        assert.equal(await relayCall(env, argv, root, io, { pollMs: 20 }), 2, JSON.stringify(argv));
        assert.match(err, /refused it: (--args-file is read by the strom that asks|each word of the command line its own)/, JSON.stringify(argv));
      }
      assert.equal(relay.served(), 0, "nothing ran outside");
      assert.ok(!fs.existsSync(r.starts), "no reader started");
      assert.doesNotMatch((await w.ok(["person", "list"])).out, /Relay/);
      assert.ok(!fs.existsSync(path.join(other, "notes", "readings")), "nothing read into the other research");
      // the agent's own strom, inside the sandbox: the same refusal said, its exit code
      const inside = { CODEX_SANDBOX: "seatbelt", CODEX_SANDBOX_NETWORK_DISABLED: "1", ...relay.env };
      const elsewhere = await w.run(["read", "--tree", other, "B1:1", "--blind", "--agent", "script"], { env: inside });
      assert.equal(elsewhere.code, 2);
      assert.match(elsewhere.err, /--tree: its readers read for this research only .* strom read … without it/);
      const viaFile = path.join(root, "notes", "y-args.txt");
      fs.writeFileSync(viaFile, `read --args-file ${JSON.stringify(file)}\n`);
      assert.notEqual((await w.run(["--args-file", viaFile], { env: inside })).code, 0, "an --args-file inside the file: never run");
      assert.equal(relay.served(), 0);
      // its own research, named or not: read outside the sandbox
      const own = await w.run(["read", "--tree", root, "B1:1", "--blind", "--agent", "script"], { env: inside });
      assert.equal(own.code, 0, own.err);
      assert.equal(fs.readFileSync(r.starts, "utf8"), "x");
      assert.equal(relay.served(), 1);
    } finally {
      await relay.stop();
    }
  } finally {
    w.cleanup();
    clock.stop();
  }
});

test("the relay writes no file through a link its folder holds; a request nobody took is taken away with its strom gone", unix, async () => {
  const w = new World();
  try {
    const root = path.join(w.dir, "research");
    fs.mkdirSync(root);
    const fake = path.join(w.dir, "fake-strom.mjs");
    fs.writeFileSync(fake, `process.stdout.write("ran\\n");\n`);
    const relay = startRelay(relayDir(root, "N0001"), { root, env: { ...w.env }, check: (a) => (a[0] === "read" ? undefined : "only read"), launcher: { command: process.execPath, args: [fake] }, pollMs: 20 });
    const outside = path.join(w.dir, "outside.txt");
    try {
      for (const [id, argv] of [["a", ["read"]], ["b", ["task", "done", "T1"]]] as const) {
        fs.writeFileSync(outside, "kept\n");
        for (const k of ["out", "err"]) fs.symlinkSync(outside, path.join(relay.dir, `${k}-${id}.log`));
        fs.writeFileSync(path.join(relay.dir, `req-${id}.json`), JSON.stringify({ argv, cwd: root }));
        const done = path.join(relay.dir, `done-${id}.json`);
        for (let i = 0; i < 400 && !fs.existsSync(done); i++) await new Promise((r) => setTimeout(r, 20));
        assert.ok(fs.existsSync(done), id);
        await new Promise((r) => setTimeout(r, 200));
        assert.equal(fs.readFileSync(outside, "utf8"), "kept\n", `${id}: nothing written where a link led`);
        assert.ok(!fs.lstatSync(path.join(relay.dir, `out-${id}.log`)).isSymbolicLink());
      }
      // the folder itself put elsewhere (a link in its place): no request taken any more
      const moved = `${relay.dir}-moved`;
      fs.renameSync(relay.dir, moved);
      fs.symlinkSync(moved, relay.dir);
      fs.writeFileSync(path.join(moved, "req-c.json"), JSON.stringify({ argv: ["read"], cwd: root }));
      await new Promise((r) => setTimeout(r, 300));
      assert.ok(fs.existsSync(path.join(moved, "req-c.json")), "not taken");
      assert.equal(relay.served(), 1);
    } finally {
      await relay.stop();
    }
    // a relay that ends while a request waits (its last sign of life almost too old): the request taken away with the error
    const gone = relayDir(root, "gone");
    fs.mkdirSync(gone, { recursive: true });
    fs.writeFileSync(path.join(gone, "relay.json"), JSON.stringify({ pid: 1, at: Date.now() - RELAY_ALIVE_MS + 300 }));
    await assert.rejects(relayCall({ [RELAY_ENV]: gone }, ["read"], root, { stdout: () => {}, stderr: () => {} }, { pollMs: 50 }), /the strom that started this session is gone/);
    assert.deepEqual(fs.readdirSync(gone), ["relay.json"], "no req-*.json left");
  } finally {
    w.cleanup();
  }
});

test("the command for the person, as a terminal of the system takes it: bash and zsh; Windows' PowerShell and cmd through strom.cmd", () => {
  const q = 'Je to "Anna" a O\'Brien? cena $5 `x` 100% hotovo!';
  assert.equal(personArg(q, "darwin"), '"Je to \\"Anna\\" a O\'Brien? cena \\$5 \\`x\\` 100% hotovo!"');
  assert.equal(personArg(q, "linux"), personArg(q, "darwin"));
  assert.equal(personArg(q, "win32"), '"Je to ＂Anna＂ a O\'Brien? cena ＄5 ｀x｀ 100％ hotovo！"');
  // a line's end ends cmd.exe's command: a space; & | < > ^ in quotes are text
  assert.equal(personArg("řádek 1\nřádek 2 & víc | <a> ^", "win32"), '"řádek 1 řádek 2 & víc | <a> ^"');
  // a word without a space goes on unquoted from PowerShell: what cmd.exe would read in it too
  assert.equal(personArg("a&b|c", "win32"), '"a＆b｜c"');
  // plain words as they are; a list with commas quoted for PowerShell (its array), never for bash
  for (const p of ["darwin", "win32"] as const) {
    assert.equal(personArg("B1:3", p), "B1:3");
    assert.equal(personArg("--blind", p), "--blind");
    assert.equal(personArg("Lhoták", p), "Lhoták");
    assert.equal(personArg("Lho\u0301tak", p), "Lho\u0301tak", "decomposed");
    assert.equal(personArg("李明", p), "李明");
  }
  assert.equal(personArg("5-19,21-39", "darwin"), "5-19,21-39");
  assert.equal(personArg("5-19,21-39", "win32"), '"5-19,21-39"');
  assert.equal(personArg("C:\\Výzkum\\sken 1.jpg", "win32"), '"C:\\Výzkum\\sken 1.jpg"');
});
