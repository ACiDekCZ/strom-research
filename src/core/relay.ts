// The readers' relay (1211). Inside Codex's sandbox (below the level full) no other agent starts — and a reader is an
// agent strom starts (core/sandbox.ts). A session strom starts itself (strom run; strom chat in the terminal) has a
// strom outside that sandbox: the one that started the agent and waits for it. It opens a relay — a folder of the
// research (.strom/relay/<name>) named to the agent in STROM_READER_RELAY — and the strom the agent runs passes a
// command that starts readers (strom read, clips, transcripts, document read …) on to it: its words as written into a
// file (JSON, never through a shell), the same command run by the strom outside with the session's environment, its
// output written back as it comes and its exit code at its end. Files, never the network: Codex's sandbox may have
// the network off (CODEX_SANDBOX_NETWORK_DISABLED), the research's folder it always writes. Decided by the variable
// the outer strom gave, never by the sandbox's marks: on Linux and Windows its sandbox may mark nothing. The outer
// strom runs only the commands that start readers, over the session's research only, as any strom runs them — checked
// on the words that strom reads (never --args-file, which would read others; never --tree, --home, --trees or --shared
// leading elsewhere), its research pinned (STROM_TREE) — the agent gets nothing else outside its sandbox, and its level
// stays the person's. Its sandbox writes the relay's folder: the strom outside writes there only files it makes itself,
// never through a link put there.

import { spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { StringDecoder } from "node:string_decoder";
import { StromError } from "./errors.ts";
import { writeFileAtomic } from "./json.ts";
import type { Env } from "./paths.ts";

/** The variable that names the relay to the agent's strom. */
export const RELAY_ENV = "STROM_READER_RELAY";

/**
 * Set in the strom a relay started (outside the agent's sandbox): the user's hooks are not told of what it saved — a
 * hook's program is in the shared folder, which the agent's sandbox writes (1212).
 */
export const RELAYED_ENV = "STROM_RELAYED";

/** The system's temporary folders, as said and as resolved: Codex's sandbox writes them (its default). */
export function tempFolders(): string[] {
  const out = new Set<string>();
  for (const t of [os.tmpdir(), process.env.TMPDIR, process.env.TEMP, process.env.TMP, ...(process.platform === "win32" ? [] : ["/tmp", "/var/tmp"])]) {
    if (!t) continue;
    out.add(path.resolve(t));
    out.add(realOf(t));
  }
  return [...out];
}

/**
 * The environment with no folder on PATH inside one of `roots` (as written or resolved): a program the outer strom
 * starts by its name (an agent's CLI, git) is never one an agent put where it writes. Windows' "Path" kept by its name.
 */
export function withoutPathIn(env: Env, roots: string[]): Env {
  const key = Object.keys(env).find((k) => k.toUpperCase() === "PATH");
  if (!key || env[key] === undefined) return { ...env };
  const within = roots.flatMap((r) => [path.resolve(r), realOf(r)]);
  const inside = (dir: string): boolean => {
    if (!dir.trim()) return true; // an empty entry is the current folder
    if (!path.isAbsolute(dir)) return true; // relative: wherever a command is started
    const ways = [path.resolve(dir), realOf(dir)];
    return ways.some((w) => within.some((r) => samePath(w, r) || isUnder(w, r)));
  };
  return { ...env, [key]: env[key]!.split(path.delimiter).filter((d) => !inside(d)).join(path.delimiter) };
}

function samePath(a: string, b: string): boolean {
  return process.platform === "win32" || process.platform === "darwin" ? a.toLowerCase() === b.toLowerCase() : a === b;
}

function isUnder(p: string, root: string): boolean {
  const rel = path.relative(process.platform === "win32" || process.platform === "darwin" ? root.toLowerCase() : root, process.platform === "win32" || process.platform === "darwin" ? p.toLowerCase() : p);
  return !!rel && !rel.startsWith("..") && !path.isAbsolute(rel);
}

/** The commands that start readers: passed on through the relay (`strom <path>`), nothing else. */
export const RELAYED_COMMANDS: ReadonlySet<string> = new Set(["read", "clips", "transcripts", "media calibrate", "document read", "document again", "material sort"]);

/** How often the outer strom looks for a request and says it lives. */
export const RELAY_POLL_MS = 250;
/** How often it says it lives (relay.json). */
const BEAT_MS = 2000;
/** A relay not heard of for this long is gone (its strom ended without taking it away). */
export const RELAY_ALIVE_MS = 20_000;
/** The most of one output stream read at one look (a reading's output is a few kB; more is read in more looks). */
const OUTPUT_MAX = 8 * 1024 * 1024;

/** The relay of a session's agent: a folder of the research, one per session or conversation. */
export function relayDir(root: string, name: string): string {
  return path.join(root, ".strom", "relay", name.replace(/[^\p{L}\p{N}._-]+/gu, "-"));
}

const beatFile = (dir: string) => path.join(dir, "relay.json");

/** Is the relay named in `env` there and its strom alive? */
export function relayAlive(env: Env, now = Date.now()): string | undefined {
  const dir = env[RELAY_ENV];
  if (!dir) return undefined;
  try {
    const beat = JSON.parse(fs.readFileSync(beatFile(dir), "utf8")) as { at?: number };
    return typeof beat.at === "number" && now - beat.at < RELAY_ALIVE_MS ? dir : undefined;
  } catch {
    return undefined;
  }
}

/** Does this command go through the relay named in `env`? (Never a strom the relay started: it has no relay.) */
export function relayedCommand(env: Env, command: string): boolean {
  return Boolean(env[RELAY_ENV]) && RELAYED_COMMANDS.has(command);
}

export interface Relay {
  dir: string;
  /** What the agent's environment gets: the relay named. */
  env: Record<string, string>;
  /** The requests it ran (for tests and the run's log). */
  served: () => number;
  /** Taken away: the commands still at work stopped (as the agent's own would be with it), the folder removed. */
  stop: () => Promise<void>;
}

export interface RelayOptions {
  /** The research's folder: a request's folder must be in it. */
  root: string;
  /** The environment the commands run with: the session's, as its agent got it (without the relay). */
  env: Env;
  /**
   * The command line a request asks for, checked as the strom started for it reads it: why it is refused, or undefined
   * (a command that starts readers over this research). What is checked is what runs: the request's words as they
   * are, nothing of them changed after the check. `cwd`: the request's folder, in the research.
   */
  check: (argv: string[], cwd: string) => string | undefined;
  /**
   * The folders the agent's sandbox writes besides the research (the shared folder): no program on PATH from them, nor
   * from the research or the system's temporary folders (which Codex's sandbox writes too).
   */
  writable?: string[];
  /** How the outer strom starts itself. */
  launcher: { command: string; args: string[] };
  /** A request taken, for the run's log. */
  onRequest?: (argv: string[]) => void;
  /** (tests) */
  pollMs?: number;
}

type Request = { argv?: unknown; cwd?: unknown };

/** The folder itself, never what a link of that name leads to (its device and inode). */
function folderId(dir: string): string | undefined {
  try {
    const st = fs.lstatSync(dir);
    return st.isDirectory() && !st.isSymbolicLink() ? `${st.dev}:${st.ino}` : undefined;
  } catch {
    return undefined;
  }
}

/**
 * A file of the relay written anew: what was there of that name taken away first, then made — never opened through
 * a link the agent put there (its sandbox writes this folder; the strom outside would write where the link leads).
 */
function freshFile(file: string): number {
  fs.rmSync(file, { force: true });
  return fs.openSync(file, "wx");
}

/** Open the relay of a session (strom run, strom chat): its folder made, its strom said alive until stop(). */
export function startRelay(dir: string, opts: RelayOptions): Relay {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const root = realOf(opts.root);
  // never a relay of its own; the research of the session, whatever a request says (its --tree is checked before); no
  // program found where the agent writes (the research's .strom/bin first on its PATH: a `claude` or `git` put there
  // would run outside its sandbox); told it was relayed: the user's hooks are not started by it (their code is in the
  // shared folder, which the agent writes)
  const env: Env = { ...withoutPathIn(opts.env, [root, ...(opts.writable ?? []), ...tempFolders()]), STROM_TREE: root, [RELAYED_ENV]: "1" };
  delete env[RELAY_ENV];
  // the folder made here: a request is taken only while it is still this folder (never one a link put in its place)
  const own = folderId(dir);
  const children = new Set<ChildProcess>();
  let served = 0;
  let lastBeat = 0;
  const beat = () => {
    lastBeat = Date.now();
    try {
      writeFileAtomic(beatFile(dir), JSON.stringify({ pid: process.pid, at: lastBeat }));
    } catch {
      // the next beat
    }
  };
  const finish = (id: string, code: number) => {
    try {
      writeFileAtomic(path.join(dir, `done-${id}.json`), JSON.stringify({ code }));
    } catch {
      // the folder taken away meanwhile: nobody waits
    }
  };
  const take = (name: string) => {
    if (!own || folderId(dir) !== own) return;
    const id = name.slice("req-".length, -".json".length);
    const taken = path.join(dir, `run-${id}.json`);
    try {
      fs.renameSync(path.join(dir, name), taken);
    } catch {
      return; // taken by another, or gone
    }
    let req: Request;
    try {
      req = JSON.parse(fs.readFileSync(taken, "utf8")) as Request;
    } catch {
      req = {};
    }
    const asked = Array.isArray(req.argv) && req.argv.every((a) => typeof a === "string") ? (req.argv as string[]) : undefined;
    const cwd = typeof req.cwd === "string" && inside(root, realOf(req.cwd)) && fs.existsSync(req.cwd) ? realOf(req.cwd) : root;
    let out: number | undefined;
    let err: number;
    try {
      out = freshFile(path.join(dir, `out-${id}.log`));
      err = freshFile(path.join(dir, `err-${id}.log`));
    } catch {
      // a file of that name made again meanwhile (a link): nothing run, nothing written there
      if (out !== undefined) fs.closeSync(out);
      finish(id, 2);
      return;
    }
    // the words checked are the words run: nothing between this check and the strom started for them
    const refused = asked ? opts.check(asked, cwd) : "the request names no command line (argv: a list of words)";
    if (refused !== undefined || !asked) {
      fs.writeSync(err, `the relay of this session refused it: ${refused}\n`);
      fs.closeSync(out);
      fs.closeSync(err);
      finish(id, 2);
      return;
    }
    const argv = asked;
    served++;
    opts.onRequest?.(argv);
    let child: ChildProcess;
    try {
      child = spawn(opts.launcher.command, [...opts.launcher.args, ...argv], {
        cwd,
        env: env as NodeJS.ProcessEnv,
        stdio: ["ignore", out, err],
        windowsHide: true,
        // its own group (not on Windows): stopped with what it started (its readers)
        detached: process.platform !== "win32",
      });
    } catch (e) {
      fs.writeSync(err, `the relay could not start strom: ${(e as Error).message}\n`);
      fs.closeSync(out);
      fs.closeSync(err);
      finish(id, 1);
      return;
    }
    children.add(child);
    let ended = false;
    const end = (code: number) => {
      if (ended) return;
      ended = true;
      children.delete(child);
      for (const fd of [out, err])
        try {
          fs.closeSync(fd);
        } catch {
          // closed
        }
      finish(id, code);
    };
    child.on("error", (e) => {
      try {
        fs.writeSync(err, `the relay could not start strom: ${e.message}\n`);
      } catch {
        // closed
      }
      end(1);
    });
    child.on("exit", (code, signal) => end(code ?? (signal ? 1 : 0)));
  };
  const look = () => {
    if (Date.now() - lastBeat >= BEAT_MS) beat();
    let names: string[];
    try {
      names = fs.readdirSync(dir);
    } catch {
      return;
    }
    for (const n of names) if (n.startsWith("req-") && n.endsWith(".json")) take(n);
  };
  beat();
  const timer = setInterval(look, opts.pollMs ?? RELAY_POLL_MS);
  timer.unref();
  return {
    dir,
    env: { [RELAY_ENV]: dir },
    served: () => served,
    stop: async () => {
      clearInterval(timer);
      const left = [...children];
      await Promise.all(
        left.map(
          (c) =>
            new Promise<void>((resolve) => {
              if (c.exitCode !== null || c.signalCode !== null) return resolve();
              const t = setTimeout(resolve, 10_000);
              t.unref();
              c.once("exit", () => {
                clearTimeout(t);
                resolve();
              });
              stopChild(c);
            }),
        ),
      );
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {
        // a file still held (Windows): the next relay of this name clears it
      }
    },
  };
}

function stopChild(c: ChildProcess): void {
  if (c.pid === undefined) return;
  if (process.platform === "win32") {
    spawn("taskkill", ["/pid", String(c.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true }).on("error", () => undefined);
    return;
  }
  try {
    process.kill(-c.pid, "SIGTERM");
  } catch {
    c.kill("SIGTERM");
  }
}

/** A folder as it is on the disk (its links followed); as given when it is not there. */
function realOf(p: string): string {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

function inside(root: string, p: string): boolean {
  const rel = path.relative(path.resolve(root), path.resolve(p));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/** Bytes of `file` from `at` on, as text (a character split between two reads kept for the next). */
function readFrom(file: string, at: number, decoder: StringDecoder): { text: string; at: number } {
  let fd: number;
  try {
    fd = fs.openSync(file, "r");
  } catch {
    return { text: "", at };
  }
  try {
    const size = fs.fstatSync(fd).size;
    if (size <= at) return { text: "", at };
    const n = Math.min(size - at, OUTPUT_MAX);
    const buf = Buffer.alloc(n);
    const got = fs.readSync(fd, buf, 0, n, at);
    return { text: decoder.write(buf.subarray(0, got)), at: at + got };
  } finally {
    fs.closeSync(fd);
  }
}

export interface RelayIO {
  stdout: (s: string) => void;
  stderr: (s: string) => void;
}

/**
 * The agent's side: `argv` passed on to the relay named in `env` and waited for, its output said as it comes; its exit
 * code. undefined: no relay alive (the command goes on here, as without one).
 */
export async function relayCall(env: Env, argv: string[], cwd: string, io: RelayIO, opts: { pollMs?: number } = {}): Promise<number | undefined> {
  const dir = relayAlive(env);
  if (!dir) return undefined;
  const id = `${process.pid}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  writeFileAtomic(path.join(dir, `req-${id}.json`), JSON.stringify({ argv, cwd }));
  const files = { out: path.join(dir, `out-${id}.log`), err: path.join(dir, `err-${id}.log`), done: path.join(dir, `done-${id}.json`) };
  const decoders = { out: new StringDecoder("utf8"), err: new StringDecoder("utf8") };
  const at = { out: 0, err: 0 };
  /** What came since the last look; true when something did. */
  const pass = (): boolean => {
    let any = false;
    for (const k of ["out", "err"] as const) {
      const r = readFrom(files[k], at[k], decoders[k]);
      at[k] = r.at;
      if (r.text) (k === "out" ? io.stdout : io.stderr)(r.text);
      if (r.text) any = true;
    }
    return any;
  };
  const poll = opts.pollMs ?? RELAY_POLL_MS;
  for (;;) {
    pass();
    let done: { code?: unknown } | undefined;
    try {
      done = JSON.parse(fs.readFileSync(files.done, "utf8")) as { code?: unknown };
    } catch {
      done = undefined;
    }
    if (done) {
      while (pass()); // all of it, also more than one look takes
      for (const k of ["out", "err"] as const) {
        const rest = decoders[k].end();
        if (rest) (k === "out" ? io.stdout : io.stderr)(rest);
      }
      for (const f of [files.out, files.err, files.done, path.join(dir, `run-${id}.json`)]) fs.rmSync(f, { force: true });
      return typeof done.code === "number" ? done.code : 1;
    }
    if (!relayAlive(env)) {
      // the request nobody took (or left) taken away with what came of it
      for (const f of [files.out, files.err, files.done, path.join(dir, `req-${id}.json`), path.join(dir, `run-${id}.json`)]) fs.rmSync(f, { force: true });
      throw new StromError("the strom that started this session is gone: its readers cannot start for it", {
        hint: "what the readers wrote before it ended is kept (strom readings); in a new session the reading runs again",
        code: "reader.relay-gone",
      });
    }
    await new Promise((r) => setTimeout(r, poll));
  }
}
