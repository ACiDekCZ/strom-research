// Test helpers: every test builds its own throw-away world (home, config,
// trees) in a temp folder whose path contains a space and diacritics.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Readable } from "node:stream";
import { main } from "../src/cli/main.ts";
import type { ChoiceText } from "../src/core/dialog.ts";
import { forgetFolder } from "../src/core/remembered.ts";
import { free, give, keep, type Kept } from "./ready.ts";
import { BRIDGE, bridgesFolder, endOurs, notedBridges, ourNoted, PHONE, within, type Ours } from "./bridges.ts";

/** The answer of a window with choices: the key chosen, none (null: later, Esc, no answer in time) — or one given by what it says. */
export type Choice = string | null | ((text: ChoiceText) => string | null);

// Isolate git from the developer's global configuration.
const gitGlobal = path.join(os.tmpdir(), `strom-test-gitconfig-${process.pid}`);
fs.writeFileSync(gitGlobal, "");
process.env.GIT_CONFIG_GLOBAL = gitGlobal;
process.env.GIT_CONFIG_NOSYSTEM = "1";
// The test process itself from the person's home and settings: anything a test starts without a world's
// environment (a process spawned with the inherited one, code reading process.env) never reaches the real
// ~/.config/strom (found 2026-10-04: a first run of a new version claimed in the developer's own config).
const isolatedHome = fs.mkdtempSync(path.join(os.tmpdir(), "strom-test-home-"));
process.env.HOME = isolatedHome;
process.env.USERPROFILE = isolatedHome;
process.env.STROM_CONFIG_DIR = path.join(isolatedHome, "config");
// Both gone when the process ends (read until then by anything a test starts) — a file held open (Windows) leaves
// them, never failing the run (found 2026-10-16: tens of thousands left in the temp folder).
process.on("exit", () => {
  for (const left of [isolatedHome, gitGlobal]) {
    try {
      fs.rmSync(left, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 });
    } catch {
      // left for the system's own cleaning of its temp folder
    }
  }
});
// A test's archive is a server on this computer: connectors of tests name 127.0.0.1 / localhost as their hosts.
process.env.STROM_TEST_HOSTS = "1";
// Where the bridges this process's worlds start note themselves (test/bridges.ts).
const bridges = bridgesFolder();
// The worlds not cleaned up yet: a test that failed before its cleanup leaves no bridge running and no folder — both
// gone when the test file ends (found 2026-11-09: tens of bridges of failed tests running on for an hour, their research
// still there, after a live start that gave up on a busy computer).
const worlds = new Set<World>();
process.on("exit", () => {
  for (const w of worlds) {
    try {
      w.cleanup();
    } catch {
      // left for the system's own cleaning of its temp folder
    }
  }
});

export const hasGit = spawnSync("git", ["--version"]).status === 0;

export interface RunResult {
  code: number;
  out: string;
  err: string;
  json: any;
}

/** What was made of a world by World.ready, in this test file: by what it is and the environment it was made in. */
const kept = new Map<string, Kept<unknown>>();
interface Made<T> {
  /** What it was made of itself (a tree of withTree): the same research too. */
  has: string[];
  env: Record<string, string>;
  cwd: string;
  value: T;
}

export class World {
  /** What World.ready gave it. */
  private readonly has = new Set<string>();
  /** Its folder: World.ready may still put the world into another, until a test was told of this one (told). */
  private folder: string;
  private told = false;
  private at: string;
  readonly env: Record<string, string>;

  constructor() {
    const dir = (this.folder = fs.mkdtempSync(path.join(os.tmpdir(), "strom test ěš ")));
    const home = path.join(dir, "user home");
    fs.mkdirSync(home, { recursive: true });
    // The research's agent here, the same on every computer: a stand-in Claude Code first on PATH (never the real one
    // of the computer the tests run on); a test of a computer with no agent sets PATH of its own.
    const agents = path.join(dir, "agents");
    fs.mkdirSync(agents);
    if (process.platform === "win32") fs.writeFileSync(path.join(agents, "claude.cmd"), "@exit /b 0\r\n");
    else fs.writeFileSync(path.join(agents, "claude"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    this.env = {
      HOME: home,
      USERPROFILE: home,
      STROM_CONFIG_DIR: path.join(dir, "config"),
      LANG: "cs_CZ.UTF-8",
      PATH: [agents, process.env.PATH ?? ""].join(path.delimiter),
      // what Node compiled stays compiled for the strom processes a test starts (test/setup.ts)
      ...(process.env.NODE_COMPILE_CACHE ? { NODE_COMPILE_CACHE: process.env.NODE_COMPILE_CACHE } : {}),
      // No windows, no browser, no installers from a test.
      STROM_NO_DIALOG: "1",
      STROM_NO_OPEN: "1",
      STROM_NO_INSTALL: "1",
      // No look for new versions over the network (a test gives a release folder of its own).
      STROM_UPDATES: "off",
      // No desktop apps of this computer: a test puts the ones it wants into a folder of its own.
      STROM_APP_DIRS: "",
      // Nothing into the computer's trash.
      STROM_TRASH: path.join(dir, "trash"),
      // A test's archive is a server on this computer (127.0.0.1, localhost): its connectors may name it.
      STROM_TEST_HOSTS: "1",
      // The phone's server of a test listens on the loopback alone, never on the computer's network.
      STROM_PHONE_TEST: "loopback",
      // No agent among strom's parent processes, whatever runs the tests (a test names the ones it wants).
      STROM_TEST_ANCESTRY: "",
      // strom's checks of the readings looked through at once, not by a strom of their own in the background
      STROM_FIXES_REFRESH: "now",
      // a bridge answers a send of the app once it is written, never "pending" because a busy computer (the whole suite
      // beside it) took longer than the 20 s an app is given (found: sync-again, the answer without `applied`); a test
      // of the pending answer sets its own
      STROM_SYNC_ANSWER_MS: "300000",
      // each bridge notes itself where the run keeps them (test/bridges.ts): ended with its world, none left after the run
      STROM_TEST_BRIDGES: bridges,
    };
    for (const [k, v] of Object.entries(this.env)) if (v.includes(dir)) this.watch(k, v);
    this.at = dir;
    worlds.add(this);
  }

  get dir(): string {
    this.told = true;
    return this.folder;
  }

  get cwd(): string {
    this.told = true;
    return this.at;
  }

  set cwd(dir: string) {
    this.at = dir;
  }

  /** A setting that names the world's folder: whoever reads it was told of the folder. */
  private watch(k: string, v: string): void {
    const plain = (value: string) => Object.defineProperty(this.env, k, { value, writable: true, enumerable: true, configurable: true });
    Object.defineProperty(this.env, k, {
      get: () => {
        this.told = true;
        plain(v);
        return v;
      },
      set: plain,
      enumerable: true,
      configurable: true,
    });
  }

  /**
   * More agents here beside the stand-in Claude Code: a stand-in CLI of each command (codex, grok, agy, opencode) in
   * the world's own folder of agents, first on PATH — the same on every computer, whatever agents the one running the
   * tests has (a CI runner has none).
   */
  agentsHere(...commands: string[]): void {
    const agents = path.join(this.dir, "agents");
    for (const c of commands) {
      if (process.platform === "win32") fs.writeFileSync(path.join(agents, `${c}.cmd`), "@exit /b 0\r\n");
      else fs.writeFileSync(path.join(agents, c), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    }
  }

  /** The world's folder, also as the system names it (its links followed: /var is /private/var on a Mac). */
  dirs(): string[] {
    try {
      return [this.dir, fs.realpathSync.native(this.dir)];
    } catch {
      return [this.dir];
    }
  }

  get home(): string {
    return path.join(this.env.HOME!, "Documents", "Strom");
  }

  treeDir(name: string): string {
    return path.join(this.home, name);
  }

  async run(args: string[], opts: { answers?: string[]; cwd?: string; tty?: boolean; stdin?: string; dialog?: boolean; choice?: Choice; env?: Record<string, string> } = {}): Promise<RunResult> {
    let out = "";
    let err = "";
    const io = {
      stdout: (s: string) => void (out += s),
      stderr: (s: string) => void (err += s),
      tty: opts.tty ?? false,
      ...(opts.answers ? { answers: [...opts.answers] } : {}),
      ...(opts.stdin !== undefined ? { stdinText: () => opts.stdin! } : {}),
      // The window of a consent, answered by the person at the screen.
      ...(opts.dialog !== undefined ? { dialog: () => opts.dialog } : {}),
      // A window with choices, answered by the person at the screen (null: none — later, Esc, no answer in time).
      ...(opts.choice !== undefined ? { choice: typeof opts.choice === "function" ? opts.choice : () => opts.choice as string | null } : {}),
    };
    // A terminal with no answers given: a question is answered by an input already ended (each question its own), never
    // by the test process's stdin — that one may stay open for ever (node --test on a CI runner: a test waited for its
    // answer until the timeout, found at "Jazyk (cs, en, de, pl, …)"); strom's input ending settles the question.
    if (opts.tty && !opts.answers) Object.defineProperty(io, "stdin", { get: () => Readable.from([]), enumerable: true });
    const code = await main(args, io,opts.env ? { ...this.env, ...opts.env } : this.env, opts.cwd ?? this.cwd);
    let json: any;
    if (args.includes("--json")) {
      try {
        json = JSON.parse(out);
      } catch {
        json = undefined;
      }
    }
    return { code, out, err, json };
  }

  /** Run and fail loudly on a non-zero exit. */
  async ok(args: string[], opts: { answers?: string[]; cwd?: string; tty?: boolean; stdin?: string; dialog?: boolean; choice?: Choice; env?: Record<string, string> } = {}): Promise<RunResult> {
    const r = await this.run(args, opts);
    if (r.code !== 0) throw new Error(`strom ${args.join(" ")} → exit ${r.code}\n${r.out}\n${r.err}`);
    return r;
  }

  /** The person set strom to ask for every archive that restricts automation (archive.way ask) — not its default way. */
  asks(): void {
    const file = path.join(this.env.STROM_CONFIG_DIR!, "config.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ ...(fs.existsSync(file) ? readJsonFile(file) : {}), archiveWay: "ask" }, null, 2) + "\n");
  }

  /** Home set up and one tree created; cwd inside the tree. (What it makes of a world as it began: ready.) */
  async withTree(name = "Novákovi"): Promise<string> {
    await this.ready(`tree ${name}`, async () => {
      await this.ok(["setup", "--yes"]);
      this.historyAsked();
      await this.ok(["init", name]);
      this.cwd = this.treeDir(name);
    });
    return this.cwd;
  }

  /**
   * What `make` makes of this world, made once in this test file and then given as a copy where the first one lay
   * (test/ready.ts) — to a world still as it began, its folder not told to anybody yet, with the same environment, by
   * the real clock, while no other world here has the same research; else made. `what` names it in the file. `make`
   * leaves nothing running and gives only what JSON holds.
   */
  async ready<T>(what: string, make: () => Promise<T>): Promise<T> {
    const real = /\[native code\]/u.test(Function.prototype.toString.call(Date));
    if (!real || this.told || this.at !== this.folder || !this.untouched()) return make();
    const key = `${what}\n${JSON.stringify(this.env).replaceAll(path.basename(this.folder), "")}`;
    const had = kept.get(key) as Kept<Made<T>> | undefined;
    if (had) {
      if (!free(had)) return make();
      const { has, env, cwd, value } = give(had);
      fs.rmSync(this.folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
      this.folder = had.at;
      // strom kept in this process what the one before had asked, read and worked out in that folder
      forgetFolder(path.basename(had.at).slice(-6));
      for (const k of Object.keys(this.env)) if (!(k in env)) delete this.env[k];
      Object.assign(this.env, env);
      this.at = cwd;
      for (const h of has) this.has.add(h);
      return value;
    }
    const value = await make();
    // (undefined in it: JSON leaves it out, and a test reads the same of both)
    if (value !== undefined) assert.deepEqual(JSON.parse(JSON.stringify(value)), value, `${what}: what it gives is not what JSON holds, a copy would lose it`);
    this.has.add(key);
    const has = [...this.has];
    kept.set(key, keep<Made<T>>(this.folder, { has, env: this.env, cwd: this.at, value }, () => [...worlds].some((w) => has.some((h) => w.has.has(h)))));
    return value;
  }

  /** Nothing in the world's folder but what it began with. */
  private untouched(): boolean {
    const names = (dir: string) => fs.readdirSync(path.join(this.folder, dir)).sort().join();
    return names("") === "agents,user home" && names("user home") === "" && ["claude", "claude.cmd"].includes(names("agents"));
  }

  /**
   * Asked about the history of the places already: the menu's one question after an update (test/cli/menu.test.ts) never
   * comes between a test's answers — a setup --yes (an agent's, a script's) never asks it.
   */
  historyAsked(env: Record<string, string> = {}): void {
    const config = path.join(env.STROM_CONFIG_DIR ?? this.env.STROM_CONFIG_DIR!, "config.json");
    fs.writeFileSync(config, JSON.stringify({ ...JSON.parse(fs.readFileSync(config, "utf8")), historyAsked: "2026-10-28T00:00:00.000Z" }, null, 2));
  }

  /**
   * The gateway of the devices of the home network off (devices.mode off, as the person stores it): the phone's page
   * alone — the tests of what holds while it is off (it is on by default, spec 094 K3.11).
   */
  devicesOff(): void {
    const config = path.join(this.env.STROM_CONFIG_DIR!, "config.json");
    const had = fs.existsSync(config) ? JSON.parse(fs.readFileSync(config, "utf8")) : {};
    fs.mkdirSync(path.dirname(config), { recursive: true });
    fs.writeFileSync(config, JSON.stringify({ ...had, devicesMode: "off" }, null, 2));
  }

  cleanup(): void {
    worlds.delete(this);
    // every bridge and phone's server of this world a test left running (one that failed before strom live stop; one that
    // came up after a live start gave up, named in no live.json) ended — and waited for — before its folder goes: those
    // that noted themselves (test/bridges.ts), any a tree's live.json names (one started with an environment of its own)
    // and the phone's server phone-run.json names — each only while it is the one started here (its command, its folder)
    const dirs = this.dirs();
    const left = new Map<number, Ours>(notedBridges(this.env.STROM_TEST_BRIDGES).filter((b) => within(b.root, dirs)).map((b) => [b.pid, ourNoted(b)]));
    const trees = path.join(this.env.HOME!, "Documents", "Strom");
    for (const t of fs.existsSync(trees) ? fs.readdirSync(trees) : []) {
      try {
        const pid = (JSON.parse(fs.readFileSync(path.join(trees, t, ".strom", "live.json"), "utf8")) as { pid: number }).pid;
        if (!left.has(pid)) left.set(pid, { pid, command: BRIDGE, dirs });
      } catch {
        // none running
      }
    }
    try {
      const pid = (JSON.parse(fs.readFileSync(path.join(this.env.STROM_CONFIG_DIR!, "phone-run.json"), "utf8")) as { pid: number }).pid;
      if (!left.has(pid)) left.set(pid, { pid, command: PHONE, dirs });
    } catch {
      // none running
    }
    if (left.size) endOurs([...left.values()]);
    // a bridge just stopped may still write its last line into the tree: tried again (ENOTEMPTY)
    fs.rmSync(this.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

/**
 * The words of a command line strom printed, as a shell splits them — with no shell (Windows has no sh): a word in
 * double quotes with its backslash escapes (shellArg), in single quotes as it is, else up to the next space.
 */
export function shellWords(line: string): string[] {
  const out: string[] = [];
  for (const m of line.matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/gu)) out.push(m[1] !== undefined ? m[1].replace(/\\(.)/gu, "$1") : (m[2] ?? m[3]!));
  return out;
}

/**
 * What a promise gives, or `late` when it has not in `ms`. The clock ends with it: one left running keeps the test's
 * process alive after its last test (a minute of nothing for each file, found 2026-12-25).
 */
export async function atMost<T, L>(promise: Promise<T>, ms: number, late: L): Promise<T | L> {
  let clock: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([promise, new Promise<L>((r) => (clock = setTimeout(() => r(late), ms)))]);
  } finally {
    clearTimeout(clock);
  }
}

/**
 * A request's body sent in two pieces, cut inside its first letter of several bytes: a bridge that reads each piece as
 * text of its own damages the letter. One without such a letter goes whole.
 */
export function endCut(req: import("node:http").ClientRequest, data?: Uint8Array): void {
  const at = data ? data.findIndex((b) => b >= 0xc2) + 1 : 0;
  if (!data || !at) return void req.end(data);
  req.setNoDelay(true);
  req.write(data.subarray(0, at));
  setTimeout(() => req.end(data.subarray(at)), 40);
}

/**
 * Wait until a condition holds, looked at every `every` ms: never a fixed time that a slow computer (process starts,
 * git, a virus scanner) outruns. The limit is generous — it only ends a test that would never pass; past it the test
 * fails with what it waited for and, given `state`, how things stood at the last look.
 */
export async function until(what: string, ok: () => boolean | Promise<boolean>, o: { ms?: number; every?: number; state?: () => unknown } = {}): Promise<void> {
  const ms = o.ms ?? 120_000;
  const by = Date.now() + ms;
  for (;;) {
    if (await ok()) return;
    if (Date.now() >= by) break;
    await new Promise((r) => setTimeout(r, o.every ?? 100));
  }
  let last = "";
  if (o.state) {
    try {
      const s = await o.state();
      last = `\nlast state: ${typeof s === "string" ? s : JSON.stringify(s)}`;
    } catch (err) {
      last = `\nlast state not read: ${(err as Error).message}`;
    }
  }
  throw new Error(`waited ${ms} ms in vain: ${what}${last}`);
}

/**
 * What the bridge answers once it is not busy, as the app asks it: 503 research.busy (the research being written — a
 * strom that said its work done lets the lock go a moment later —, /status not made in time on a loaded computer) is
 * asked again, for a minute at most; any other answer is the answer.
 */
export async function notBusy<T extends { status: number; json?: any; body?: any }>(ask: () => Promise<T>, ms = 60_000): Promise<T> {
  let r!: T;
  await until("the research free", async () => ((r = await ask()), r.status !== 503 || (r.json ?? r.body)?.code !== "research.busy"), { ms, state: () => r });
  return r;
}

/** The lines a bridge's log (.strom/live.log: "<ISO time> [pid] text") got from `since` (ms) on, their text only. */
export function bridgeLogSince(root: string, since: number): string[] {
  const file = path.join(root, ".strom", "live.log");
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const m = /^(\S+) \[\d+\] (.*)$/u.exec(line);
    // (a log's clock in whole ms: a line of the very moment counts)
    if (m && Date.parse(m[1]!) >= since - 1) out.push(m[2]!);
  }
  return out;
}

/**
 * Where a bridge started again came up: at its last port (`was`) — "kept" — or at another one only when another
 * program held that port at its start: the system refused it the port (its log says so since `since`) and not because a
 * bridge of this tree still held it. Bridges of tests running in parallel take ports the system picks, so a port a
 * stopped bridge freed may be another process's by the next start (found under the whole suite); any other move fails.
 */
export function keptPortUnlessTaken(root: string, since: number, was: number, port: number): "kept" | "taken" {
  if (port === was) return "kept";
  const said = bridgeLogSince(root, since).join("\n");
  if (!said.includes(`port ${was} is taken: another one`) || /the bridge before \(\d+\) still held port/u.test(said)) {
    throw new Error(`the bridge moved from port ${was} to ${port} with no other program holding it — its log since:\n${said}`);
  }
  return "taken";
}

export function readJsonFile(file: string): any {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * The PATH of a computer with this one's own programs and no agent on it (no folder a person's programs are installed
 * into): git among them, also on Windows, where it is in a folder of its own. `node`: Node's folder first.
 */
export function programsPath(node = true): string {
  const first = node ? [path.dirname(process.execPath)] : [];
  if (process.platform !== "win32") return [...first, "/usr/bin", "/bin"].join(path.delimiter);
  const system = path.join(process.env.SystemRoot ?? "C:\\Windows", "System32");
  const git = spawnSync(path.join(system, "where.exe"), ["git"], { encoding: "utf8", windowsHide: true }).stdout?.split(/\r?\n/)[0]?.trim();
  return [...first, ...(git ? [path.dirname(git)] : []), system].join(path.delimiter);
}

/** A stand-in agent taken off its folder: the script of a Mac and Linux and the launcher of Windows. */
export function agentGone(agents: string, name: string): void {
  for (const f of [name, `${name}.cmd`]) fs.rmSync(path.join(agents, f), { force: true });
}

/**
 * Stand-in agents in the folder `agents`, each the script given (its first argument: which agent it is), and PATH with
 * nothing else of this computer but its own programs. On Windows launchers as npm makes them (agentStandIn says how the
 * script's folder keeps its diacritics) and Node from its folder: a link to it takes a right a person there does not
 * have. What an agent of the name was there before goes.
 */
export function agentsOnly(agents: string, script: string, names: string[], gone: string[] = ["claude", "codex"]): Record<string, string> {
  const win = process.platform === "win32";
  fs.mkdirSync(agents, { recursive: true });
  for (const n of [...gone, ...names]) agentGone(agents, n);
  if (!win && !fs.existsSync(path.join(agents, "node"))) fs.symlinkSync(process.execPath, path.join(agents, "node"));
  for (const n of names)
    if (win) fs.writeFileSync(path.join(agents, `${n}.cmd`), `@"%FAKE_NODE%" "%~dp0${path.relative(agents, script)}" ${n} %*\r\n`);
    else fs.writeFileSync(path.join(agents, n), `#!/bin/sh\nexec "${process.execPath}" "${script}" ${n} "$@"\n`, { mode: 0o755 });
  return { PATH: `${agents}${path.delimiter}${programsPath(win)}`, FAKE_NODE: process.execPath };
}

/**
 * A stand-in agent named `command` on a PATH of its own: it prints the file FAKE_STREAM names and ends. Its Windows
 * launcher (`<command>.cmd`) names no folder: cmd reads a batch file's lines in the console's code page (852, …), so
 * a folder with "ě" written into it is another folder there (found on Windows: Cannot find module '…─Ť…'). The script
 * is the one beside it (%~dp0, as npm's own launchers say it) and Node comes from FAKE_NODE — cmd expands both in
 * Unicode, so the folder keeps its diacritics. `base`: the PATH after it — a world's (`w.env.PATH`) keeps that world's
 * agents here (its stand-in Claude Code); by default the test process's own.
 */
export function agentStandIn(dir: string, command: string, base: string = process.env.PATH ?? ""): Record<string, string> {
  const bin = path.join(dir, "bin");
  fs.mkdirSync(bin, { recursive: true });
  const script = path.join(bin, "agent.mjs");
  // (FAKE_STDERR: what the agent itself says on its stderr — Codex's log lines)
  fs.writeFileSync(script, 'import fs from "node:fs";\nif (process.env.FAKE_STDERR) process.stderr.write(fs.readFileSync(process.env.FAKE_STDERR, "utf8"));\nprocess.stdout.write(fs.readFileSync(process.env.FAKE_STREAM, "utf8"));\n');
  fs.writeFileSync(path.join(bin, command), `#!/bin/sh\nexec "${process.execPath}" "${script}" "$@"\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, `${command}.cmd`), `@"%FAKE_NODE%" "%~dp0agent.mjs" %*\r\n`);
  return { PATH: `${bin}${path.delimiter}${base}`, HOME: dir, USERPROFILE: dir, FAKE_NODE: process.execPath };
}

/**
 * A connector for tests, in the plugins folder (<shared>/plugins/connectors/<name>), with the real SDK.
 * With `base` it talks to a local server (/catalog, /book/<id>, /img/<book>/<n>.jpg);
 * without it, it answers from memory and never asks for a URL.
 */
export async function fakeConnector(w: World, name: string, base = "", policy: Record<string, unknown> = { automation: "allowed" }, opts: { confirm?: boolean } = {}): Promise<string> {
  const host = base ? new URL(base).hostname : "archive.example.org";
  await w.ok(["connector", "new", name, "--url", base || `https://${host}`, "--title", "Testovací archiv"]);
  const dir = pluginDir(w, name);
  const manifest = readJsonFile(path.join(dir, "connector.json"));
  fs.writeFileSync(path.join(dir, "connector.json"), JSON.stringify({ ...manifest, hosts: [host], policy }, null, 2));
  // the person confirms its reading of the archive's terms (a test's own settings only — R8): it runs as a connector
  // the person knows; a test of a connector nobody confirmed writes its own
  if (opts.confirm !== false) await w.ok(["allow", "archive", name, "--accept"], { tty: true });
  fs.writeFileSync(
    path.join(dir, "connector.ts"),
    `import { book, done, fail, get, image, located, log, request, Refused } from "./sdk.ts";
const BASE = ${JSON.stringify(base)};
const req = await request();
if (req.cmd === "find") {
  if (!BASE) book({ id: "5359", title: req.place + " N 1784-1820", years: "1784-1820", kinds: ["baptism"], places: [req.place], images: 3 });
  else for (const b of JSON.parse((await get(BASE + "/catalog?place=" + encodeURIComponent(req.place))).text!)) book(b);
} else if (req.cmd === "list") {
  if (!BASE) book({ id: req.book, title: "Kniha " + req.book, images: 3 });
  else book(JSON.parse((await get(BASE + "/book/" + req.book)).text!));
} else if (req.cmd === "locate") {
  if (BASE) await get(BASE + "/book/" + req.book); // the book's page: where its images are
  for (const n of req.images) located(n, (BASE || "https://archive.example.org") + "/img/" + req.book + "/" + n + ".jpg", (BASE || "https://archive.example.org") + "/book/" + req.book + "?image=" + n);
} else if (BASE) {
  for (const n of req.images) {
    const name = "s" + String(n).padStart(4, "0") + ".jpg";
    try {
      const got = await get(BASE + "/img/" + req.book + "/" + n + ".jpg", { save: name });
      if (got.status !== 200) fail("image " + n + ": HTTP " + got.status);
      image(n, name, got.url!);
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      log("stopped: " + e.message);
      break;
    }
  }
} else log("offline: no images");
done();
`,
  );
  return dir;
}

/** Where a connector of this name lives: the plugins folder of the shared library. */
/**
 * Codex's Chrome plugin in a stand-in CODEX_HOME, with its skill in the plugins' cache (core/codexhook.ts
 * codexBrowserSkill): returns the lines of config.toml that turn it on — appended to a test's config. skill false: the
 * plugin as the ChatGPT app left it in the terminal, an empty skills/ (1130).
 */
export function codexChromePlugin(home: string, skill = true): string {
  const skills = path.join(home, "plugins", "cache", "openai-bundled", "chrome", "26.1120.50957", "skills");
  fs.mkdirSync(skills, { recursive: true });
  if (skill) {
    fs.mkdirSync(path.join(skills, "control-chrome"), { recursive: true });
    fs.writeFileSync(path.join(skills, "control-chrome", "SKILL.md"), "---\nname: control-chrome\n---\n");
  }
  return '\n[plugins."chrome@openai-bundled"]\nenabled = true\n';
}

export function pluginDir(w: World, name: string): string {
  return path.join(w.home, "shared", "plugins", "connectors", name);
}

/**
 * The agents' own files in the person's home (relative to HOME): what strom agents install teaches a regular
 * installation, and what an agent records of a folder it works in (Claude Code's projects, Codex's and Grok's trust of
 * a folder). An isolated installation never writes any of them; a folder is a directory taken whole.
 */
export const AGENT_GLOBAL_FILES = [
  path.join(".claude", "settings.json"),
  path.join(".claude", "skills"),
  ".claude.json",
  path.join(".codex", "AGENTS.md"),
  path.join(".codex", "config.toml"),
  path.join(".gemini", "GEMINI.md"),
  path.join(".gemini", "antigravity-cli", "settings.json"),
  path.join(".grok", "config.toml"),
  path.join(".grok", "skills"),
  path.join(".grok", "trusted_folders.toml"),
  path.join(".config", "opencode"),
] as const;

/** The agents' files put in a home as a person's agents have them (their own settings, nothing of strom's). */
export function plantAgentGlobals(home: string): void {
  for (const f of AGENT_GLOBAL_FILES) {
    const file = path.join(home, f);
    const dir = !path.extname(f) || f.endsWith("skills");
    const own = dir ? path.join(file, f.endsWith("opencode") ? "opencode.json" : path.join("mine", "SKILL.md")) : file;
    fs.mkdirSync(path.dirname(own), { recursive: true });
    fs.writeFileSync(own, own.endsWith(".json") ? '{\n  "mine": true\n}\n' : own.endsWith(".toml") ? 'mine = "yes"\n' : "# mine\n");
  }
  // (a while back: a write now changes the time)
  const then = new Date(Date.now() - 3600_000);
  for (const [file] of agentGlobals(home)) fs.utimesSync(file, then, then);
}

/** Each of the agents' files in a home with its time and content (a folder's files each), to compare before and after. */
export function agentGlobals(home: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (p: string) => {
    let st: fs.Stats;
    try {
      st = fs.statSync(p);
    } catch {
      return; // not there: one made later shows
    }
    if (st.isDirectory()) for (const e of fs.readdirSync(p).sort()) walk(path.join(p, e));
    else out.set(p, `${st.mtimeMs} ${fs.readFileSync(p, "utf8")}`);
  };
  for (const f of AGENT_GLOBAL_FILES) walk(path.join(home, f));
  return out;
}
