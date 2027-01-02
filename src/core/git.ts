// Thin git wrapper. Git is the storage backbone but invisible to the user:
// `strom` initialises repositories, sets a local identity when none exists
// and commits on its own.

import { execFile, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { EXIT, StromError } from "./errors.ts";
import type { Env } from "./paths.ts";
import { configDir, isolated, userHome } from "./paths.ts";
import { installation } from "./self.ts";
import { which } from "./which.ts";
import { noteSpawn, timed } from "./timing.ts";
import { waitingOnGit } from "./gitwait.ts";
import { gitRefusedWhere, gitRefusedWords, gitUnwritable, refusedCode, writeRefusal } from "./writable.ts";
import { gitAtWork } from "./gitprocs.ts";
import { sleepSync } from "./lock.ts";
import { ofFolder } from "./remembered.ts";
import { appendInto } from "./inside.ts";
import { sayable } from "./nul.ts";

export interface GitResult {
  status: number;
  stdout: string;
  stderr: string;
  /** The signal that ended git (the person's Ctrl-C reaches the whole group of processes, git too). */
  signal?: NodeJS.Signals;
}

/**
 * The history is read as it was written, never as a research's .git says it is to be read instead: another object in an
 * object's place (refs/replace, git replace), other parents of a commit (info/grafts) — either would show a seal above
 * what it does not cover (found 2027-01-02: a full check content with a made-up operation).
 */
const GIT_ENV = {
  GIT_TERMINAL_PROMPT: "0",
  GIT_OPTIONAL_LOCKS: "0",
  GIT_NO_REPLACE_OBJECTS: "1",
  GIT_GRAFT_FILE: "/dev/null",
  LC_ALL: "C",
};

/**
 * What git runs of a research's own settings, never, for any strom (1212): a research's .git is written by an agent's
 * sandbox (Codex's below full: every change strom makes is a commit), while strom runs git outside it — the strom that
 * started the agent, its readers' relay, the bridge, the person's own strom later. So a hook of .git/hooks (or the
 * folder core.hooksPath names), a core.fsmonitor program, a signing program are never started: set on git's command
 * line (GIT_CONFIG_COUNT, git 2.31 or newer), which a repository's own config never overrides. strom commits with
 * git's plumbing and needs none of them. What else of a repository's config would run a program is refused before git
 * starts (unsafeGitSettings).
 */
export const GIT_SAFE: ReadonlyArray<readonly [string, string]> = [
  ["core.hooksPath", "/dev/null"],
  ["core.fsmonitor", "false"],
  ["commit.gpgSign", "false"],
  ["tag.gpgSign", "false"],
  ["log.showSignature", "false"],
  // GIT_GRAFT_FILE names a file (an empty one): git's word about grafts is not for this
  ["advice.graftFileDeprecated", "false"],
];

/** The environment strom runs git with: its own (GIT_ENV) and GIT_SAFE after whatever the environment set on git's command line. */
export function gitEnv(base: Env = process.env): Record<string, string | undefined> {
  const before = Number(base.GIT_CONFIG_COUNT);
  const n = Number.isInteger(before) && before > 0 ? before : 0;
  const out: Record<string, string | undefined> = { ...base, ...GIT_ENV };
  GIT_SAFE.forEach(([key, value], i) => {
    out[`GIT_CONFIG_KEY_${n + i}`] = key;
    out[`GIT_CONFIG_VALUE_${n + i}`] = value;
  });
  out.GIT_CONFIG_COUNT = String(n + GIT_SAFE.length);
  return out;
}

/**
 * The keys of a repository's config that make git run a program or read another file, which GIT_SAFE cannot set aside
 * (a driver is named by the research's own .gitattributes): an include, a filter, a diff or merge driver, an external
 * diff, a hook of git's config, another worktree. Names as `git config --name-only` gives them (lower case but a
 * subsection).
 */
const UNSAFE_GIT_KEYS: readonly RegExp[] = [/^include\./u, /^includeif\./u, /^filter\..+\.(?:clean|smudge|process)$/u, /^diff\..+\.(?:textconv|command)$/u, /^diff\.external$/u, /^merge\..+\.driver$/u, /^hook\./u, /^core\.worktree$/u];
/** Words one of those keys holds: a config with none of them is read no further (most are git init's few lines). */
const UNSAFE_GIT_WORDS = ["include", "filter", "diff", "merge", "hook", "worktree", "fsmonitor"];

/**
 * A key of a repository's config unsafe by its value (win143b3): core.fsmonitor names a program git starts, or (true)
 * git's own monitor — GIT_SAFE sets it aside on git's command line, and the research's config holding one is refused as
 * the other keys are. What git reads as false (false, no, off, 0, nothing) runs nothing and is no reason to refuse.
 */
function unsafeByValue(name: string, value: string | undefined): boolean {
  if (name.toLowerCase() !== "core.fsmonitor") return false;
  // a key with no "=" git reads as true
  if (value === undefined) return true;
  return !["", "false", "no", "off", "0"].includes(value.trim().toLowerCase());
}

/**
 * What unsafeGitSettings found of a config's content (never of its stamp: an agent's sandbox writes a research's .git,
 * and sets a file's times and size as it likes — N6, 1212). The content alone says what git would run of it.
 */
const settingsSeen = new Map<string, string | undefined>();
const SETTINGS_SEEN_MAX = 64;
/** A config larger than this is asked of git each time, never kept (a research's config is a few lines). */
const SETTINGS_SEEN_BYTES = 64 * 1024;

/** Whether `head` is a HEAD git takes (git's validate_headref): a link into refs/, "ref: refs/…", or a commit's hash. */
function validHead(head: string): boolean {
  try {
    const st = fs.lstatSync(head);
    if (st.isSymbolicLink()) return fs.readlinkSync(head).startsWith("refs/");
    if (!st.isFile()) return false;
    const text = fs.readFileSync(head, "latin1").slice(0, 256);
    return /^ref:\s*refs\//u.test(text) || /^[0-9a-f]{40}/u.test(text);
  } catch {
    return false;
  }
}

/** The common folder of a git folder: the one its commondir file names, else itself. */
function commonDirOf(gitDir: string): string {
  try {
    const named = fs.readFileSync(path.join(gitDir, "commondir"), "utf8").replace(/[\r\n]+$/u, "");
    return named ? path.resolve(gitDir, named) : gitDir;
  } catch {
    return gitDir;
  }
}

/** Whether git surely takes `dir` as a git folder (git's is_git_directory: a valid HEAD, objects and refs it can enter). */
function surelyGitDir(dir: string): boolean {
  if (!validHead(path.join(dir, "HEAD"))) return false;
  const common = commonDirOf(dir);
  try {
    fs.accessSync(path.join(common, "objects"), fs.constants.X_OK);
    fs.accessSync(path.join(common, "refs"), fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Every git folder git may take for the repository `cwd` is in — looked for anew each time, as git looks for it (a
 * .git folder; the folder a .git file names; the folder itself when it is one, bare), never kept: an agent's sandbox
 * may swap .git for a file naming another folder, or make .git one git refuses so that the folder above it is taken
 * (N6, 1212). More than git takes rather than fewer: the search goes up until a folder git surely takes.
 */
function gitDirsOf(cwd: string): string[] {
  const found: string[] = [];
  for (let dir = path.resolve(cwd); ; dir = path.dirname(dir)) {
    const dot = path.join(dir, ".git");
    let st: fs.Stats | undefined;
    try {
      st = fs.statSync(dot);
    } catch {
      st = undefined;
    }
    if (st?.isFile()) {
      // git's gitfile: "gitdir: <path>" from its first byte, the line ends cut; anything else git refuses (it stops there)
      let text = "";
      try {
        text = fs.readFileSync(dot, "utf8");
      } catch {
        // git refuses it
      }
      const named = text.startsWith("gitdir: ") ? text.slice(8).replace(/[\r\n]+$/u, "") : "";
      if (named) found.push(path.resolve(dir, named));
      return found;
    }
    if (st?.isDirectory()) {
      found.push(dot);
      if (surelyGitDir(dot)) return found;
    }
    // the folder itself, a bare repository
    if (fs.existsSync(path.join(dir, "HEAD"))) {
      found.push(dir);
      if (surelyGitDir(dir)) return found;
    }
    if (path.dirname(dir) === dir) return found;
  }
}

/** The config files git reads of a git folder: its own (config.worktree) and its common folder's. */
function gitConfigFiles(gitDir: string): string[] {
  const dirs = [gitDir, commonDirOf(gitDir)];
  return [...new Set(dirs.flatMap((d) => [path.join(d, "config"), path.join(d, "config.worktree")]))];
}

/** The unsafe key (UNSAFE_GIT_KEYS) of a config's content, read by git itself from a copy of exactly that content. */
function unsafeKeyOf(bytes: Buffer): string | undefined {
  const text = bytes.toString("latin1").toLowerCase();
  if (!UNSAFE_GIT_WORDS.some((w) => text.includes(w))) return undefined;
  const content = bytes.toString("latin1");
  if (settingsSeen.has(content)) return settingsSeen.get(content);
  // git's own reading (never its includes: --file reads none), never a parser of strom's own — of a private copy, so
  // what is checked is what was read, whatever is written into the research meanwhile
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-gitcfg-"));
  let key: string | undefined;
  try {
    const copy = path.join(dir, "config");
    fs.writeFileSync(copy, bytes, { mode: 0o600 });
    // each entry "name\nvalue\0" (a value may hold line ends), a key with no "=" only "name\0"
    const r = spawnSync(gitProgram() ?? "git", ["config", "--file", copy, "--null", "--list"], { encoding: "utf8", env: gitEnv(), windowsHide: true, timeout: GIT_READ_TIMEOUT_MS });
    const entries = r.status === 0 ? r.stdout.split("\0").filter(Boolean).map((e) => { const at = e.indexOf("\n"); return at < 0 ? { name: e, value: undefined } : { name: e.slice(0, at), value: e.slice(at + 1) }; }) : [];
    key = r.status === 0 ? entries.find((e) => UNSAFE_GIT_KEYS.some((re) => re.test(e.name.toLowerCase())) || unsafeByValue(e.name, e.value))?.name : "(the file git could not read)";
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (content.length > SETTINGS_SEEN_BYTES) return key;
  if (settingsSeen.size >= SETTINGS_SEEN_MAX) settingsSeen.delete(settingsSeen.keys().next().value!);
  settingsSeen.set(content, key);
  return key;
}

/**
 * A key of the repository `cwd` is in that would make git run a program (UNSAFE_GIT_KEYS), and its file — or undefined.
 * Looked at anew before every git (N6, 1212): the git folder found as git finds it, each config read whole; only what
 * git said of a content already seen is kept (by the content itself). A bridge, strom run and a chat live long and run
 * git after an agent worked: nothing they saw before it counts.
 */
export function unsafeGitSettings(cwd: string): { key: string; file: string } | undefined {
  for (const gitDir of gitDirsOf(cwd))
    for (const file of gitConfigFiles(gitDir)) {
      let bytes: Buffer;
      try {
        bytes = fs.readFileSync(file);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === "ENOENT" || (e as NodeJS.ErrnoException).code === "ENOTDIR") continue;
        return { key: "(the file git could not read)", file };
      }
      const key = unsafeKeyOf(bytes);
      if (key) return { key, file };
    }
  return undefined;
}

/** Refused before git starts in a repository whose own config would make it run a program (unsafeGitSettings). */
export function refuseUnsafeGit(cwd: string): void {
  const bad = unsafeGitSettings(cwd);
  if (!bad) return;
  throw new StromError(`the research's git settings (${bad.file}) have ${bad.key}, which makes git run a program or read another file — strom runs no git over them (a research's .git may be written by an agent's sandbox)`, {
    code: "git.unsafe-settings",
    hint: `unless it was set there on purpose, remove it: git config --file "${bad.file}" --unset-all ${bad.key}`,
    // a person reads it in the research's language (ui.error.git.unsafe-settings), an agent and a program the English
    params: { file: bad.file, key: bad.key },
    details: { file: bad.file, key: bad.key },
  });
}

const PROFILE = process.env.STROM_PROFILE === "1";

/** How long a git that reads what strom gives it (commit-tree, cat-file --batch) may take: it never holds the tree's lock for good. */
export const GIT_INPUT_TIMEOUT_MS = 5 * 60_000;

/**
 * How long a git that only reads (status, rev-parse, log…) may take: stopped then, and said (K067: a research in
 * iCloud's Documents, its files evicted to the cloud — git status waited 15 to 47 minutes for them, nothing said).
 * Nothing is lost by stopping one: it writes nothing (GIT_OPTIONAL_LOCKS=0) and holds no lock.
 */
export const GIT_READ_TIMEOUT_MS = 2 * 60_000;

/** git's commands that only read: stopped past GIT_READ_TIMEOUT_MS. (fsck reads too, a long while on a big history: never stopped.) */
const READS = new Set(["status", "rev-parse", "log", "diff", "show", "ls-tree", "ls-files", "cat-file", "rev-list", "merge-base", "count-objects", "check-ignore", "diff-tree", "for-each-ref", "show-ref", "--version", "version"]);

/** The command of git's arguments: the first that is not an option of git itself (-c x=y, -C dir, --no-optional-locks). */
function gitCommand(args: string[]): string | undefined {
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === "-c" || a === "-C") i++;
    else if (a === "--version" || !a.startsWith("-")) return a;
  }
  return undefined;
}

/** How long a git may take: one given input, one that only reads, else as long as it takes (it writes: never cut). */
function gitLimit(args: string[], input: string | undefined): { ms: number; reads: boolean } | undefined {
  if (input !== undefined) return { ms: GIT_INPUT_TIMEOUT_MS, reads: false };
  const cmd = gitCommand(args);
  if (!cmd || !READS.has(cmd)) return undefined;
  const test = Number(process.env.STROM_TEST_GIT_READ_MS);
  return { ms: Number.isFinite(test) && test > 0 ? test : GIT_READ_TIMEOUT_MS, reads: true };
}

/**
 * What git reads on its stdin, given to it as a file — never written through a pipe: on macOS a spawnSync writing its
 * input into git's stdin (a socket) now and then left git waiting for it for good, the tree's lock held (npm test hung
 * an hour in a git commit-tree; reproduced: about 1 in 800 long messages). Without input git's stdin is nothing.
 */
function withStdin<T>(input: string | undefined, run: (stdin: number | "ignore") => T): T {
  if (input === undefined) return run("ignore");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-git-"));
  try {
    const file = path.join(dir, "stdin");
    fs.writeFileSync(file, input, { mode: 0o600 });
    const fd = fs.openSync(file, "r");
    try {
      return run(fd);
    } finally {
      fs.closeSync(fd);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * How many characters the paths of one git command line may take. Windows starts a program with a command line of at
 * most 32 767 characters (spawnSync: ENAMETOOLONG — found: a family tree of 1 450 people taken in on Windows, its
 * commit's `git add` naming every file, nothing of it kept); a longer list reaches git in parts, well within that.
 * Not `--pathspec-from-file`: a git before 2.25 (older macOS command line tools, older Linux) knows none.
 */
const ARGS_ROOM = 8000;

/** The paths in parts, in their order, each part within `room` characters on a command line (a path, quotes, a space). */
export function pathParts(paths: string[], room = ARGS_ROOM): string[][] {
  const parts: string[][] = [];
  let part: string[] = [];
  let used = 0;
  for (const p of paths) {
    const size = p.length + 3;
    if (part.length && used + size > room) {
      parts.push(part);
      part = [];
      used = 0;
    }
    part.push(p);
    used += size;
  }
  if (part.length) parts.push(part);
  return parts;
}

/** A git that did not finish in time: stopped (SIGKILL by spawnSync), said. */
function gitTimedOut(args: string[], error: Error | undefined, cwd?: string, limit?: { ms: number; reads: boolean }): StromError | undefined {
  if ((error as NodeJS.ErrnoException | undefined)?.code !== "ETIMEDOUT") return undefined;
  const cmd = gitCommand(args) ?? args[0];
  if (limit?.reads && cwd) return gitSlowError(cmd ?? "", cwd, limit.ms);
  return new StromError(`git ${cmd} did not finish within ${GIT_INPUT_TIMEOUT_MS / 60_000} minutes and was stopped`, {
    hint: "run the command again; when it stops again, the user has git checked: strom doctor",
  });
}

/** How long, said: "2 minutes", "40 seconds". */
const spanOf = (ms: number) => (ms >= 60_000 && ms % 60_000 === 0 ? `${ms / 60_000} minute${ms === 60_000 ? "" : "s"}` : `${Math.max(1, Math.round(ms / 1000))} seconds`);

/**
 * A git that only reads, stopped past its time: the folder is slow to read — most likely files kept only in a cloud
 * (iCloud's Documents on a Mac, OneDrive) downloaded one by one, or a network drive (code git.slow, K067).
 */
export function gitSlowError(cmd: string, cwd: string, ms: number): StromError {
  const time = spanOf(ms);
  return new StromError(
    `git ${cmd} did not finish within ${time} and was stopped: the research's folder is slow to read — most likely it lies in iCloud (Documents on a Mac) or another cloud, its files kept only online and downloaded one by one, or on a network drive`,
    {
      hint: "nothing was changed — run the command again once the files are downloaded; for the user: the folder kept downloaded, or the research moved to a disk of this computer with strom setup (strom doctor says where it lies)",
      code: "git.slow",
      params: { command: cmd, minutes: String(Math.max(1, Math.round(ms / 60_000))) },
      details: { folder: cwd },
    },
  );
}

export function runGit(cwd: string, args: string[], input?: string, extraEnv: Record<string, string> = {}): GitResult {
  const t0 = PROFILE ? performance.now() : 0;
  noteSpawn();
  refuseUnsafeGit(cwd);
  const limit = gitLimit(args, input);
  // a step of its own while measured: what /status waited for (core/livestatus.ts)
  const r = timed(`git ${args[0] ?? ""}`, () => withStdin(input, (stdin) =>
    waitingOnGit(() =>
      spawnSync(gitProgram() ?? "git", args, {
        cwd,
        stdio: [stdin, "pipe", "pipe"],
        encoding: "utf8",
        env: { ...gitEnv(), ...extraEnv },
        maxBuffer: 256 * 1024 * 1024,
        windowsHide: true,
        ...(limit ? { timeout: limit.ms, killSignal: "SIGKILL" as const } : {}),
      }),
    ),
  ));
  if (r.error) {
    const code = (r.error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") throw gitMissingError();
    // git refused to start where writing into the research is refused (found on Windows: an agent's sandbox guarding
    // .git — "no permission to use: …\git.exe"): said as the research's .git, never as git itself
    if (refusedCode(code)) {
      const dotGit = path.join(cwd, ".git");
      const where = fs.existsSync(dotGit) ? dotGit : cwd;
      if (writeRefusal(where)) throw gitUnwritable(where, "");
      // git itself not let to start (found on Windows: an agent's sandbox, git.exe refused): the research's folder
      // kept with it — under an agent that is what its sandbox is to let strom use (cli/main.ts)
      throw Object.assign(r.error, { gitFolder: where });
    }
    throw gitTimedOut(args, r.error, cwd, limit) ?? r.error;
  }
  if (PROFILE) process.stderr.write(`[git ${(performance.now() - t0).toFixed(0)}ms] ${args.slice(0, 3).join(" ")}\n`);
  return { status: r.status ?? 1, stdout: r.stdout, stderr: r.stderr, ...(r.signal ? { signal: r.signal } : {}) };
}

/** A git the person's Ctrl-C (or a stop) ended: said as that, never as git failing (code git.interrupted). */
function gitInterrupted(args: string[], r: GitResult): StromError | undefined {
  if (r.signal !== "SIGINT" && r.signal !== "SIGTERM" && r.signal !== "SIGHUP") return undefined;
  return new StromError(`git ${args[0]} interrupted (${r.signal})`, { code: "git.interrupted", exitCode: EXIT.cancelled });
}

/**
 * runGit without waiting: for what a server works out in the background (the bridge answers meanwhile). A git that is
 * missing or fails to start: status 1, its reason as stderr.
 */
export function runGitLater(cwd: string, args: string[], timeoutMs = 60_000): Promise<GitResult> {
  return new Promise((resolve) => {
    const bad = unsafeGitSettings(cwd);
    if (bad) return resolve({ status: 1, stdout: "", stderr: `the research's git settings (${bad.file}) have ${bad.key}: strom runs no git over them` });
    execFile(
      gitProgram() ?? "git",
      args,
      { cwd, encoding: "utf8", env: gitEnv(), maxBuffer: 64 * 1024 * 1024, timeout: timeoutMs, killSignal: "SIGKILL", windowsHide: true },
      (err, stdout, stderr) => resolve({ status: err ? (typeof err.code === "number" ? err.code : 1) : 0, stdout: stdout ?? "", stderr: stderr || (err ? err.message : "") }),
    );
  });
}

/** A git that failed: interrupted, refused writing into the research (git.unwritable), or its own words. */
function gitFailed(cwd: string, args: string[], r: GitResult, what = `git ${args[0]}`, kept?: LockKept): StromError {
  const said = r.stderr.trim() || r.stdout.trim();
  return gitInterrupted(args, r) ?? (gitRefusedWords(said) ? gitUnwritable(gitRefusedWhere(cwd, said), said) : indexLocked(said) ? indexLockedError(what, said, kept) : (damageSaid(cwd, said) ?? new StromError(`${what} failed: ${said}`)));
}

/** git's words of an object of the history it cannot read (never of a commit asked for that was never there: "bad object <hash>"). */
const DAMAGE_WORDS = /corrupt loose object|\bis corrupt\b|object file \S+ is empty|bad (?:tree )?object HEAD\b|error: invalid object \d+|unable to unpack [0-9a-f]{40}|unable to read (?:tree|sha1 file|[0-9a-f]{40})/u;

/** A git that failed over its own history, said as that with the person's way; undefined: it failed of something else. */
function damageSaid(cwd: string, said: string): StromError | undefined {
  if (!DAMAGE_WORDS.test(said)) return undefined;
  const object = /\b([0-9a-f]{40}|[0-9a-f]{64})\b/u.exec(said)?.[1] ?? /objects\/([0-9a-f]{2}\/[0-9a-f]{38,62})\b/u.exec(said)?.[1]?.replace("/", "");
  if (damaged(cwd)) return damagedError(undefined, [said]);
  return object ? damagedError(object, [said]) : undefined;
}

/**
 * The research's git history cannot be read. Its last state as a whole (damaged): strom repair has nothing to put back;
 * the person, having looked the records over, accepts the research as it is (strom seal accept), in their terminal.
 * One `object` of it alone: accepting would change nothing — that one file is put back (never the whole .git from a
 * backup: what was written since would be gone from the history).
 */
export function damagedError(object?: string, details?: string[]): StromError {
  const file = object && `.git/objects/${object.slice(0, 2)}/${object.slice(2)}`;
  return new StromError("the history (git) of the research is damaged — nothing written", {
    hint: file
      ? `one file of it is missing or damaged: ${file}\nthe user puts that one file back from a backup of the computer (never the whole .git), then run the command again`
      : "strom verify   (details)\nonce the user looked the records over, the user runs in their terminal: strom seal accept   (an agent never runs it)",
    code: "tree.git-damaged",
    ...(file ? { hintCode: "tree.git-damaged.object", params: { file } } : {}),
    ...(details ? { details } : {}),
  });
}

/** git refused because its index is locked ("Unable to create '…/index.lock': File exists"). */
function indexLocked(said: string): boolean {
  return /index\.lock['"]?: File exists/u.test(said);
}

/** Said by a git that failed: its error, else its output. */
const saidBy = (r: GitResult) => r.stderr.trim() || r.stdout.trim();

/**
 * git's index locked, and the lock kept (freeLeftIndexLock): a git still at work, or a lock younger than
 * STALE_INDEX_LOCK_MS — one a git that ended mid-way left strom takes away by itself once it is that old (K072: never
 * strom repair for it, which returned the research to its sealed state as well; never "remove the file manually").
 */
function indexLockedError(what: string, said: string, kept?: LockKept): StromError {
  const working = kept === "at-work" || kept === "held";
  return new StromError(`${what} failed: git's index is locked (.git/index.lock) — another git is at work in the research, or one that ended mid-way left its lock`, {
    hint: working
      ? "run the command again once the other git has ended   (another strom, or a program working with git; a lock no git holds any more strom takes away by itself)"
      : `run the command again in a few minutes   (a lock no git holds strom takes away by itself once it is ${STALE_INDEX_LOCK_MS / 60_000} minutes old)`,
    code: "git.index-locked",
    ...(working ? { hintCode: "git.index-locked.at-work" } : {}),
    details: [said],
  });
}

/**
 * A git that writes: refused for a lock of git's index a git that ended mid-way left (freeLeftIndexLock), the lock taken
 * away and the git run once more (K072).
 */
function git(cwd: string, args: string[], input?: string): string {
  let r = runGit(cwd, args, input);
  let kept: LockKept | undefined;
  if (r.status !== 0 && !r.signal && indexLocked(saidBy(r))) {
    const left = freeLeftIndexLock(cwd);
    if (left.freed) r = runGit(cwd, args, input);
    else kept = left.kept;
  }
  if (r.status !== 0) throw gitFailed(cwd, args, r, undefined, kept);
  return r.stdout;
}

export function gitInstallHint(platform: NodeJS.Platform = process.platform): string {
  if (platform === "linux") return "git from the system's package manager, e.g. sudo apt install git  /  sudo dnf install git";
  return "strom doctor --fix   (installs git)";
}

export function gitMissingError(platform: NodeJS.Platform = process.platform): StromError {
  return new StromError("git is not installed — Strom keeps the research history in git", {
    hint: gitInstallHint(platform),
    code: platform === "linux" ? "git.missing-linux" : "git.missing",
  });
}

/** strom's own git on Windows (MinGit, installed by strom doctor --fix — for strom only, no admin, not on PATH). */
export function ownGitDir(env: Env): string {
  // an isolated installation: in its own folder (the person's strom keeps its own)
  if (isolated(env)) return path.join(installation().root ?? configDir(env), "git");
  return path.join(env.LOCALAPPDATA ?? path.join(userHome(env), "AppData", "Local"), "Programs", "Strom", "git");
}

const programs = ofFolder(new Map<string, string | undefined>());

/**
 * Where git is: STROM_GIT; strom's own (Windows); on PATH; where Git for
 * Windows installs itself (right after its installer this process's PATH does
 * not have it yet). On macOS /usr/bin/git is only a stand-in until Apple's
 * command line tools are installed — running it would open Apple's installer
 * window unasked — so it counts only with the tools there.
 */
export function gitProgram(env: Env = process.env, platform: NodeJS.Platform = process.platform): string | undefined {
  const key = [platform, env.STROM_GIT, env.PATH ?? env.Path, env.LOCALAPPDATA].join("|");
  if (programs.has(key)) return programs.get(key);
  let found: string | undefined;
  if (env.STROM_GIT) found = fs.existsSync(env.STROM_GIT) ? env.STROM_GIT : undefined;
  else {
    const own = path.join(ownGitDir(env), "cmd", "git.exe");
    if (platform === "win32" && fs.existsSync(own)) found = own;
    found ??= which("git", env, platform);
    if (!found && platform === "win32")
      found = [env.ProgramFiles, env.ProgramW6432, env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, "Programs")]
        .filter((d): d is string => Boolean(d))
        .map((d) => path.join(d, "Git", "cmd", "git.exe"))
        .find((f) => fs.existsSync(f));
    if (found === "/usr/bin/git" && platform === "darwin") found = appleGit();
  }
  programs.set(key, found);
  return found;
}

/**
 * macOS: /usr/bin/git is a stand-in that asks xcrun where the command line tools are on every run — four times
 * slower than their git itself (73 vs 18 ms; strom runs git several times a write). Without the tools: none.
 */
export function appleGit(toolsDir: () => string | undefined = xcodeSelect): string | undefined {
  const dir = toolsDir();
  if (dir === undefined) return undefined;
  const own = dir && path.join(dir, "usr", "bin", "git");
  return own && fs.existsSync(own) ? own : "/usr/bin/git";
}

/** Where Apple's developer tools are (`xcode-select -p`); undefined: none installed. */
function xcodeSelect(): string | undefined {
  const r = spawnSync("xcode-select", ["-p"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : undefined;
}

/** Git version string, or undefined when git is not available. */
export function gitVersion(env: Env = process.env): string | undefined {
  const git = gitProgram(env);
  if (!git) return undefined;
  const r = spawnSync(git, ["--version"], { encoding: "utf8", windowsHide: true });
  if (r.error || r.status !== 0) return undefined;
  return r.stdout.trim().replace(/^git version /, "");
}

export function isRepo(dir: string): boolean {
  const r = runGit(dir, ["rev-parse", "--is-inside-work-tree"]);
  return r.status === 0 && r.stdout.trim() === "true";
}

/** Whether git at work in this folder takes the folder's own history — never one of a folder above it (its .git gone for a while, or empty). */
export function hasOwnRepo(dir: string): boolean {
  if (!fs.existsSync(path.join(dir, ".git"))) return false;
  const r = runGit(dir, ["rev-parse", "--show-prefix"]);
  return r.status === 0 && r.stdout.trim() === "";
}

export function initRepo(dir: string): void {
  git(dir, ["init", "-q"]);
  // Stable behaviour on every platform and with non-ASCII file names — written at once, not a git each.
  const settings = ["[core]", "\tautocrlf = false", "\tquotepath = off", "[commit]", "\tgpgsign = false", ...identityLines(dir)];
  appendInto(path.join(dir, ".git", "config"), `${settings.join("\n")}\n`);
}

/** Non-technical users have no git identity; set a local one if needed. */
export function ensureIdentity(dir: string): void {
  const lines = identityLines(dir);
  if (lines.length) appendInto(path.join(dir, ".git", "config"), `${lines.join("\n")}\n`);
}

/** The identity git lacks here (none set globally or in the repository), as lines of its config. */
function identityLines(dir: string): string[] {
  const set = runGit(dir, ["config", "--get-regexp", "^user\\.(name|email)$"]).stdout;
  const has = (key: string) => set.split("\n").some((l) => l.toLowerCase().startsWith(`${key} `) && l.slice(key.length + 1).trim());
  const lines = [...(has("user.name") ? [] : ["\tname = Strom"]), ...(has("user.email") ? [] : ["\temail = strom@localhost"])];
  return lines.length ? ["[user]", ...lines] : [];
}

/**
 * Is the research's git history unusable as strom uses it: no last commit to read, its tree (or one inside it)
 * missing, git status failing. Cheap enough for every check (no fsck: a research's history may be long). A research
 * with no .git is "missing", not damaged.
 */
export function damaged(root: string): boolean {
  if (!fs.existsSync(path.join(root, ".git"))) return false;
  if (runGit(root, ["rev-parse", "--verify", "-q", "HEAD^{commit}"]).status !== 0) return true;
  if (runGit(root, ["ls-tree", "-r", "-z", "--name-only", "HEAD"]).status !== 0) return true;
  return runGit(root, ["status", "--porcelain", "-z", "--", "strom.json"]).status !== 0;
}

export interface HeadInfo {
  hash: string;
  tree: string;
  message: string;
}

/**
 * What git status said of a tree's paths under its lock (core/integrity.ts snapshot, as a writing command begins): the
 * index of the files' hashes (core/shaindex.ts) reads it again in the same hold instead of asking git once more — only
 * strom writes under the lock, and what this process wrote since it knows itself. Forgotten as the lock is taken
 * (resetCache) and at a commit.
 */
const statusHeld = ofFolder(new Map<string, { pathspec: string[]; items: string[] }>());

/** What git status said under the lock (porcelain v1, -z, every untracked file) of these folders, if it covered them. */
export function heldStatus(dir: string, folders: string[]): string[] | undefined {
  const h = statusHeld.get(dir);
  if (!h) return undefined;
  const under = (p: string, of: string) => p === of || p.startsWith(`${of}/`);
  if (!folders.every((f) => h.pathspec.some((s) => under(f, s)))) return undefined;
  const out: string[] = [];
  for (let i = 0; i < h.items.length; i++) {
    const item = h.items[i]!;
    const pair = item[0] === "R" || item[0] === "C" ? h.items[i + 1] : undefined;
    if (pair !== undefined) i++;
    if (folders.some((f) => under(item.slice(3), f) || (pair !== undefined && under(pair, f)))) out.push(item, ...(pair !== undefined ? [pair] : []));
  }
  return out;
}

// HEAD only changes when strom commits, so it is read once per command.
const headCache = ofFolder(new Map<string, HeadInfo | null>());

/**
 * Forget cached git state (when a tree is reopened; everything after git was installed). At the start of a command
 * (`command`) a git found stays found — looking costs processes, and only installing one changes it.
 */
export function resetCache(dir?: string, at: "command" | "all" = "all"): void {
  if (dir) {
    headCache.delete(dir);
    statusHeld.delete(dir);
  } else {
    headCache.clear();
    statusHeld.clear();
    blobsSaid = undefined;
    for (const [key, found] of programs) if (at === "all" || !found) programs.delete(key);
  }
}

/** A file a Mac keeps in iCloud alone, only its name here: reading it waits for the download — git does, within its time limit (gitLimit). */
function onlineOnly(file: string): boolean {
  if (process.platform !== "darwin") return false;
  const st = fs.statSync(file);
  return st.size > 0 && st.blocks === 0;
}

/** The largest commit object read without git (a commit's message is a few lines). */
const COMMIT_MAX = 1024 * 1024;

/**
 * A commit's object read from git's own files, no process started: its bytes whole ("commit <size>\0…"). Only where it is
 * sure to be what git itself would say: a folder of its own (no worktree), the object loose (what strom committed is,
 * until the history is packed), its bytes of the hash they are named by (an object put in its place by refs/replace is
 * no matter: GIT_ENV, git itself is asked without them). Undefined: git is asked.
 */
function looseCommit(dir: string, hash: string): Buffer | undefined {
  try {
    if (!COMMIT_HASH.test(hash)) return undefined;
    const gitDir = path.join(dir, ".git");
    if (!fs.lstatSync(gitDir).isDirectory() || fs.existsSync(path.join(gitDir, "commondir"))) return undefined;
    const file = path.join(gitDir, "objects", hash.slice(0, 2), hash.slice(2));
    if (onlineOnly(file)) return undefined;
    const raw = zlib.inflateSync(fs.readFileSync(file), { maxOutputLength: COMMIT_MAX });
    if (raw.toString("latin1", 0, 7) !== "commit ") return undefined;
    return crypto.createHash(hash.length === 40 ? "sha1" : "sha256").update(raw).digest("hex") === hash ? raw : undefined;
  } catch {
    return undefined;
  }
}

/**
 * HEAD's commit read without a process (looseCommit) — each command that writes asks for it first, and a process costs
 * more than the rest of a small command (most on Windows). Undefined: git is asked (a message in another encoding too).
 */
function headFromFiles(dir: string): HeadInfo | undefined {
  const hash = headInFiles(dir);
  const raw = hash ? looseCommit(dir, hash) : undefined;
  const start = raw ? raw.indexOf(0) + 1 : 0;
  return hash && raw && start ? commitOf(hash, raw.subarray(start)) : undefined;
}

/** A commit by its object's bytes; undefined: none strom reads (a message in another encoding). */
function commitOf(hash: string, bytes: Buffer): HeadInfo | undefined {
  const end = bytes.indexOf("\n\n");
  if (end < 0) return undefined;
  const headers = bytes.toString("latin1", 0, end);
  const tree = /^tree ([0-9a-f]+)\n/.exec(headers)?.[1];
  if (!tree || /^encoding /m.test(headers)) return undefined;
  return { hash, tree, message: bytes.toString("utf8", end + 2) };
}

/** Whether the history has this commit (a hash, whole or its beginning). */
export function hasCommit(dir: string, rev: string): boolean {
  return looseCommit(dir, rev) !== undefined || runGit(dir, ["cat-file", "-e", `${rev}^{commit}`]).status === 0;
}

/** HEAD commit, its tree hash and message (cached until the next commit). */
export function headInfo(dir: string): HeadInfo | undefined {
  const cached = headCache.get(dir);
  if (cached !== undefined) return cached ?? undefined;
  // the research's git settings refused as before any git (they are read anew each time)
  refuseUnsafeGit(dir);
  const read = headFromFiles(dir);
  if (read) {
    headCache.set(dir, read);
    return read;
  }
  const r = runGit(dir, ["log", "-1", "--format=%H%x00%T%x00%B"]);
  let info: HeadInfo | null = null;
  if (r.status === 0 && r.stdout) {
    const [hash = "", tree = "", ...rest] = r.stdout.split("\0");
    info = { hash: hash.trim(), tree: tree.trim(), message: rest.join("\0") };
  }
  headCache.set(dir, info);
  return info ?? undefined;
}

export function hasHead(dir: string): boolean {
  return headInfo(dir) !== undefined;
}

export function head(dir: string): string | undefined {
  return headInfo(dir)?.hash;
}

const COMMIT_HASH = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;

/**
 * HEAD's commit as it is now, never cached — read from git's own files where it can be (.git/HEAD, the ref it names,
 * packed-refs; a worktree's .git file and its common folder followed), else by git rev-parse (a reftable, anything
 * unusual). Undefined: no commit yet. For what checks again and again whether the history moved (core/shaindex.ts,
 * core/readtree.ts): no process each time.
 */
export function headCommit(dir: string): string | undefined {
  const read = headInFiles(dir);
  if (read) return read;
  const r = runGit(dir, ["rev-parse", "--verify", "-q", "HEAD"]);
  const v = r.stdout.trim();
  return r.status === 0 && COMMIT_HASH.test(v) ? v : undefined;
}

/** A branch's name with nothing git might read otherwise than as the path of its file. */
const PLAIN_BRANCH = /^refs\/heads\/[^\s\\:?*[~^\p{Cc}]+$/u;

/** A file of git's as it stands: its text; undefined: not there. Throws for anything but a plain file (a symlink, a folder). */
function plainFile(file: string): string | undefined {
  const st = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!st) return undefined;
  if (!st.isFile()) throw new Error("no plain file");
  return fs.readFileSync(file, "utf8");
}

/**
 * HEAD's commit as git's files name it; undefined where they do not say it surely: only the shapes git itself writes are
 * read (a hash in small letters and an end of line, a branch by its name, one line of packed-refs). Anything else — a ref
 * written by hand in capitals, one that names another, a symlink — and git is asked, never the next place looked at: an
 * older commit left in packed-refs would hide a commit strom did not make from strom verify.
 */
function headInFiles(dir: string): string | undefined {
  try {
    const dot = path.join(dir, ".git");
    let gitDir = dot;
    if (fs.statSync(dot).isFile()) {
      const m = /^gitdir: ([^\r\n]+)\n?$/.exec(fs.readFileSync(dot, "utf8"));
      if (!m) return undefined;
      gitDir = path.resolve(dir, m[1]!);
    }
    const head = plainFile(path.join(gitDir, "HEAD")) ?? "";
    // a worktree's branches are in the folder it shares with the others, never in its own
    const shared = plainFile(path.join(gitDir, "commondir"));
    const common = shared === undefined ? gitDir : path.resolve(gitDir, shared.trim());
    // a folder git would not take for its own (it looks for one above), or the branches kept in another format
    if (!fs.existsSync(path.join(common, "objects")) || !fs.existsSync(path.join(common, "refs")) || fs.existsSync(path.join(common, "reftable"))) return undefined;
    const detached = hashLine(head);
    if (detached) return detached;
    const ref = /^ref: (\S+)\n$/.exec(head)?.[1];
    if (!ref || !PLAIN_BRANCH.test(ref) || ref.includes("..") || ref.includes("//")) return undefined;
    const loose = plainFile(path.join(common, ...ref.split("/")));
    if (loose !== undefined) return hashLine(loose);
    const lines = (plainFile(path.join(common, "packed-refs")) ?? "").split("\n").filter((l) => l.includes(ref) && l.trimEnd().endsWith(` ${ref}`));
    const packed = lines.length === 1 && lines[0]!.endsWith(` ${ref}`) ? lines[0]!.slice(0, -ref.length - 1) : "";
    return COMMIT_HASH.test(packed) ? packed : undefined;
  } catch {
    return undefined; // git itself is asked
  }
}

/** The hash a file of git's holds, written as git writes it: the hash and an end of line, nothing more. */
function hashLine(text: string): string | undefined {
  return text.endsWith("\n") && COMMIT_HASH.test(text.slice(0, -1)) ? text.slice(0, -1) : undefined;
}

export function tracked(dir: string, p: string): boolean {
  return runGit(dir, ["ls-files", "--error-unmatch", "--", p]).status === 0;
}

/** Which of these paths git ignores (a path git tracks is never ignored) — one process for all of them. */
export function ignoredOf(dir: string, paths: string[]): Set<string> {
  if (!paths.length) return new Set();
  const r = runGit(dir, ["check-ignore", "-z", "--stdin"], `${paths.join("\0")}\0`);
  // 0: some ignored, 1: none; anything else (no repository): none said ignored
  return new Set(r.status === 0 ? r.stdout.split("\0").filter(Boolean) : []);
}

/**
 * Whether git's index surely holds nothing of this path (a file or a folder), read without a process: every commit names
 * the free-form folders, and a research without tools/ asked git about it each time. Sure only of a plain index (its
 * paths written whole: version 2 or 3, no shared or sparse index) and of a path in ASCII (another may be kept in another
 * Unicode form); the bytes found anywhere — anything else — and git is asked.
 */
function surelyUntracked(dir: string): (p: string) => boolean {
  let index: Buffer;
  try {
    const file = path.join(dir, ".git", "index");
    if (onlineOnly(file)) return () => false;
    index = fs.readFileSync(file);
  } catch {
    return () => false;
  }
  if (index.length < 12 || index.toString("latin1", 0, 4) !== "DIRC" || ![2, 3].includes(index.readUInt32BE(4)) || index.includes("link") || index.includes("sdir")) return () => false;
  return (p) => {
    const rel = p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "");
    return /^[\x21-\x7e]+$/.test(rel) && !/[*?[\]:]/.test(rel) && !rel.split("/").some((x) => x === "" || x === "." || x === "..") && !index.includes(rel);
  };
}

/** Which of these paths (files or folders) git knows — one process for all of them, none when its index names none. */
function trackedOf(dir: string, all: string[]): Set<string> {
  const untracked = surelyUntracked(dir);
  const paths = all.filter((p) => !untracked(p));
  if (!paths.length) return new Set();
  const files = pathParts(paths).flatMap((part) => runGit(dir, ["ls-files", "-z", "--", ...part]).stdout.split("\0").filter(Boolean));
  return new Set(paths.filter((p) => {
    const rel = p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "");
    return files.some((f) => f === rel || f.startsWith(`${rel}/`));
  }));
}

const FALLBACK_IDENTITY = {
  GIT_AUTHOR_NAME: "Strom",
  GIT_AUTHOR_EMAIL: "strom@localhost",
  GIT_COMMITTER_NAME: "Strom",
  GIT_COMMITTER_EMAIL: "strom@localhost",
};

function commitTree(dir: string, tree: string, parent: string | undefined, message: string): GitResult {
  const args = ["commit-tree", tree, ...(parent ? ["-p", parent] : []), "-F", "-"];
  const r = runGit(dir, args, message);
  if (r.status === 0 || !/identity|tell me who you are|user\.email/i.test(r.stderr)) return r;
  // No git identity at all (non-technical users): commit as "Strom".
  return runGit(dir, args, message, FALLBACK_IDENTITY);
}

/**
 * What git add says of a file another process changed between git's look at it and git's reading of it: gone (renamed,
 * removed), or shorter than it was. Nothing is staged then.
 */
const CHANGED_MEANWHILE = /short read while indexing|(?:unable to stat '.*'|open\(".*"\)|could not open '.*' for reading): No such file or directory/u;
/** How many times git add looks at the paths before a file changing under it counts (a report is written in a moment). */
const ADD_TRIES = 10;

/**
 * git add of paths other processes write in meanwhile: the tree's lock holds strom's records, not notes/ — readers
 * started beside this command write their reports there, the agent its notes. A file changed under git's hands is read
 * again as it is now, the whole add anew; any other failure, and one that stays, is said as it was.
 */
function addAll(dir: string, paths: string[]): void {
  for (let n = 1; ; n++) {
    try {
      git(dir, ["add", "-A", "--", ...paths]);
      stageWhole(dir, paths);
      return;
    } catch (e) {
      if (n >= ADD_TRIES || !(e instanceof StromError) || !CHANGED_MEANWHILE.test(e.message)) throw e;
      sleepSync(n * 5);
    }
  }
}

/**
 * The files replaced while git add read them, staged whole. git add takes as many bytes of a file as it had when git
 * looked at it: one replaced by a longer text before git opened it is staged cut off, and git says nothing. Such a file
 * is no more the one the index has the stamp of (git diff-files); git hash-object measures the file it has open, and a
 * file put in its place by a rename is whole whenever it is opened — so once is enough, however often it is written.
 */
export function stageWhole(dir: string, paths: string[]): void {
  const fields = git(dir, ["diff-files", "-z", "--raw", "--no-renames", "--", ...paths]).split("\0");
  const files: { mode: string; file: string }[] = [];
  for (let i = 0; i + 1 < fields.length; i += 2) {
    const [, mode, , , status] = fields[i]!.split(" ");
    const file = fields[i + 1]!;
    // a name git reads no list of (a line end, a quote first) stays as git add has it
    if (status === "M" && mode!.startsWith("100") && !/[\r\n]|^"/u.test(file)) files.push({ mode: mode!, file });
  }
  if (!files.length) return;
  const hashes = git(dir, ["hash-object", "-w", "--stdin-paths"], files.map((f) => `${f.file}\n`).join("")).trim().split("\n");
  git(dir, ["update-index", "-z", "--index-info"], files.map((f, i) => `${f.mode} ${hashes[i]}\t${f.file}\0`).join(""));
}

/**
 * Commit everything under the given paths. `seal` receives the git tree hash
 * of the commit-to-be and returns trailer lines (the commit seal).
 * Plumbing (write-tree, commit-tree, update-ref) instead of `git commit`:
 * fewer processes, no hooks, no editor. Returns the hash, or undefined if
 * nothing changed.
 */
export function commitAll(
  dir: string,
  message: string,
  pathspec: string[] = ["."],
  seal?: (treeHash: string) => string,
  always = false,
): string | undefined {
  // Paths that no longer exist are fine for `add -A` only if git knows them;
  // filter missing, untracked-never-seen paths out to keep `add` from failing.
  const missing = pathspec.filter((p) => p !== "." && !fs.existsSync(path.join(dir, p)));
  const known = missing.length ? trackedOf(dir, missing) : new Set<string>();
  const specs = pathspec.filter((p) => !missing.includes(p) || known.has(p));
  // in parts: a commit of a big family tree names thousands of files (pathParts)
  for (const part of pathParts(specs)) addAll(dir, part);
  const tree = git(dir, ["write-tree"]).trim();
  const parent = headInfo(dir);
  if (parent && parent.tree === tree && !always) return undefined;
  // git takes no NUL in a message: a value that holds one (a place of a file sent) is said with its picture, kept as it is in the data
  const said = sayable(message);
  const full = seal ? `${said}\n\n${seal(tree)}\n` : `${said}\n`;
  const r = commitTree(dir, tree, parent?.hash, full);
  if (r.status !== 0) throw gitFailed(dir, ["commit-tree"], r, "git commit");
  const hash = r.stdout.trim();
  git(dir, ["update-ref", "HEAD", hash, ...(parent ? [parent.hash] : [])]);
  headCache.set(dir, { hash, tree, message: full });
  statusHeld.delete(dir);
  tidy(dir);
  return hash;
}

/**
 * Pack loose objects now and then. Plumbing never runs git's own `gc --auto`,
 * so every change of every record would stay a loose file for good (a migrated
 * tree: 30 000 of them, 900 MB). Git's own estimate first — the objects in one
 * of its 256 folders (gc.auto 6700 / 256) — so a commit costs no extra process;
 * `gc --auto` then packs in the background, as `git commit` would.
 */
function tidy(dir: string): void {
  let n: number;
  try {
    n = fs.readdirSync(path.join(dir, ".git", "objects", "17")).length;
  } catch {
    return;
  }
  if (n > 27) runGit(dir, ["gc", "--auto", "--quiet"]);
}

/**
 * Read many files at one revision with a single git process.
 * Returns path -> content (undefined when the file did not exist there).
 */
export function showFiles(dir: string, rev: string, files: string[]): Map<string, string | undefined> {
  const got = catBatch(dir, files.map((f) => `${rev}:${f.replace(/\\/g, "/")}`));
  return new Map(files.map((f, i) => [f, got[i]]));
}

/** The name git gives a content (its blob's hash, in a repository of git's usual SHA-1; in another it equals none). */
export function blobName(bytes: Buffer): string {
  let name = blobNames.get(bytes);
  if (name === undefined) blobNames.set(bytes, (name = crypto.createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex")));
  return name;
}
/** The names told, as long as the very bytes are held (a file kept by core/json.ts keepReads: named once, never changed). */
const blobNames = new WeakMap<Buffer, string>();

/** The last answer of blobsAt in this command: a send of the app asks for the same commit's files several times, and a commit never changes. */
let blobsSaid: { key: string; blobs: ReadonlyMap<string, string> } | undefined;

/** Every file a commit has in these folders and its blob; undefined where it cannot be told (no such commit, an entry that is no plain file). */
export function blobsAt(dir: string, rev: string, folders: string[]): ReadonlyMap<string, string> | undefined {
  const key = COMMIT_HASH.test(rev) ? JSON.stringify([dir, rev, folders]) : undefined;
  if (key !== undefined && blobsSaid?.key === key) return blobsSaid.blobs;
  const r = runGit(dir, ["ls-tree", "-r", "-z", rev, "--", ...folders]);
  if (r.status !== 0) return undefined;
  const out = new Map<string, string>();
  for (const line of r.stdout.split("\0")) {
    if (!line) continue;
    const m = /^100\d{3} blob ([0-9a-f]+)\t(.+)$/su.exec(line);
    if (!m) return undefined;
    out.set(m[2]!, m[1]!);
  }
  if (key !== undefined) blobsSaid = { key, blobs: out };
  return out;
}

/** The first object of these files of a commit that is missing or not what its name says (its bytes are others); undefined: all as they were. */
export function alteredAt(dir: string, rev: string, files: string[]): string | undefined {
  const blobs = blobsAt(dir, rev, files);
  if (!blobs) return undefined;
  const texts = showFiles(dir, rev, [...blobs.keys()]);
  for (const [file, blob] of blobs) {
    const text = texts.get(file);
    if (blob.length === 40 && (text === undefined || blobName(Buffer.from(text, "utf8")) !== blob)) return blob;
  }
  return undefined;
}

/**
 * Every path a commit has in these folders, with its object — for what must know for sure that a file was not there:
 * undefined where git cannot say all of it (no git, another repository above, the commit or a folder's tree missing).
 */
export function listedAt(dir: string, commit: string, folders: string[]): ReadonlyMap<string, string> | undefined {
  if (!COMMIT_HASH.test(commit)) return undefined;
  const r = runGit(dir, ["ls-tree", "-r", "-z", commit, "--", ...folders]);
  if (r.status !== 0) return undefined;
  const out = new Map<string, string>();
  for (const line of r.stdout.split("\0")) {
    if (!line) continue;
    const m = /^\d{6} [a-z]+ ([0-9a-f]+)\t(.+)$/su.exec(line);
    if (!m) return undefined;
    out.set(m[2]!, m[1]!);
  }
  return out;
}

/** The name git gives a content, in a repository of SHA-1 or of SHA-256: by the length of a name of it. */
export const objectName = (bytes: Buffer, like: string): string =>
  crypto.createHash(like.length === 64 ? "sha256" : "sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");

/** The texts of these objects; none for one git did not give, or gave otherwise than its name says (missing, damaged). */
export function textsOf(dir: string, objects: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  let rest = [...new Set(objects)];
  // (git ends at a damaged one, those after it not answered: asked again without it — so many times, then they are not given)
  for (let round = 0; rest.length && round < 50; round++) {
    const got = catBatch(dir, rest);
    got.forEach((text, i) => {
      if (text !== undefined && objectName(Buffer.from(text), rest[i]!) === rest[i]) out.set(rest[i]!, text);
    });
    rest = rest.slice(Math.max(1, got.length));
  }
  return out;
}

/** One file at each of these revisions (none where it is not), in one git process. */
export function showAtRevs(dir: string, file: string, revs: string[]): (string | undefined)[] {
  return catBatch(dir, revs.map((rev) => `${rev}:${file.replace(/\\/g, "/")}`));
}

/** The objects named ("<rev>:<path>"), in their order; none where git has none. Fewer than asked for: git ended on the way (a damaged object). */
function catBatch(dir: string, specs: string[]): (string | undefined)[] {
  return catObjects(dir, specs).map((o) => o?.bytes.toString("utf8"));
}

/** catBatch with each object's type, its bytes as they are. */
function catObjects(dir: string, specs: string[]): ({ type: string; bytes: Buffer } | undefined)[] {
  const out: ({ type: string; bytes: Buffer } | undefined)[] = [];
  if (specs.length === 0) return out;
  const args = ["cat-file", "--batch"];
  refuseUnsafeGit(dir);
  const r = withStdin(specs.join("\n") + "\n", (stdin) =>
    spawnSync(gitProgram() ?? "git", args, {
      cwd: dir,
      stdio: [stdin, "pipe", "pipe"],
      env: gitEnv(),
      maxBuffer: 1024 * 1024 * 1024,
      windowsHide: true,
      timeout: GIT_INPUT_TIMEOUT_MS,
      killSignal: "SIGKILL",
    }),
  );
  if (r.error) throw gitTimedOut(args, r.error) ?? r.error;
  const buf = r.stdout as Buffer;
  let pos = 0;
  for (let i = 0; i < specs.length; i++) {
    const nl = buf.indexOf(10, pos);
    if (nl < 0) break;
    const header = buf.subarray(pos, nl).toString("utf8");
    pos = nl + 1;
    if (header.endsWith(" missing") || header.endsWith(" ambiguous")) {
      out.push(undefined);
      continue;
    }
    const [, type = "", bytes] = header.split(" ");
    const size = Number(bytes);
    out.push({ type, bytes: buf.subarray(pos, pos + size) });
    pos += size + 1; // content is followed by a newline
  }
  return out;
}

export interface Change {
  path: string;
  /** Porcelain status code, e.g. " M", "??", " D". */
  code: string;
}

/** Uncommitted changes with their status codes. */
export function changes(dir: string, pathspec: string[] = [], held = false): Change[] {
  const list: Change[] = [];
  const seen = new Set<string>();
  const parts = pathspec.length ? pathParts(pathspec) : [[]];
  for (const part of parts) {
    const items = git(dir, ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--", ...part]).split("\0").filter(Boolean);
    if (held && parts.length === 1) statusHeld.set(dir, { pathspec: part, items });
    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      const code = item.slice(0, 2);
      // a path two parts name (a folder and a file in it) once
      if (!seen.has(item.slice(3))) list.push({ path: item.slice(3), code });
      seen.add(item.slice(3));
      if (code.startsWith("R") || code.startsWith("C")) i++;
    }
  }
  return list;
}

/**
 * Take these paths out of what is staged, back to HEAD (a command taken back after its git add, its commit not made:
 * nothing it wrote stays staged, seen as changed outside strom). Each path on the command line, in parts (pathParts —
 * never --pathspec-from-file, which a git before 2.25 does not know). Never throws: git's words when it could not (its
 * index held by another program, a lock a git that ended mid-way left), else undefined — the next write, or strom
 * repair, takes the rest out (core/integrity.ts settleLeftovers).
 */
export function unstage(dir: string, paths: string[]): string | undefined {
  if (paths.length === 0 || !hasHead(dir)) return undefined;
  let said: string | undefined;
  for (const part of pathParts(paths.map((p) => p.replace(/\\/g, "/")))) {
    try {
      let r = runGit(dir, ["reset", "-q", "--", ...part]);
      // a lock a git that ended mid-way left: taken away, git reset once more (K072)
      if (r.status !== 0 && !r.signal && indexLocked(saidBy(r)) && freeLeftIndexLock(dir).freed) r = runGit(dir, ["reset", "-q", "--", ...part]);
      if (r.status !== 0) said ??= saidBy(r) || `git reset ended with ${r.status}`;
    } catch (e) {
      said ??= (e as Error).message;
    }
  }
  return said;
}

/** Whether anything is staged against the last commit. */
export function hasStaged(dir: string): boolean {
  return hasHead(dir) && runGit(dir, ["diff", "--cached", "--quiet"]).status !== 0;
}

/** The files that differ between two commits. */
export function changedBetween(dir: string, from: string, to: string, pathspec: string[]): string[] {
  const r = runGit(dir, ["diff", "--name-only", "-z", "--no-renames", from, to, "--", ...pathspec]);
  return r.status === 0 ? r.stdout.split("\0").filter(Boolean) : [];
}

/** The lock git keeps on its index while it writes it ('.git/index.lock'). */
export function indexLock(dir: string): string {
  return path.join(dir, ".git", "index.lock");
}

/** How old a lock of git's index is stale: no git holds its index for minutes (it writes it in a moment). */
export const STALE_INDEX_LOCK_MS = 10 * 60_000;

/** A lock of git's index a git that ended mid-way left (stale: STALE_INDEX_LOCK_MS old), else undefined. */
export function staleIndexLock(dir: string, now = Date.now()): string | undefined {
  const lock = indexLock(dir);
  try {
    return now - fs.statSync(lock).mtimeMs >= STALE_INDEX_LOCK_MS ? lock : undefined;
  } catch {
    return undefined;
  }
}

/** Why a lock of git's index stays: young (younger than STALE_INDEX_LOCK_MS), a git at work, or held open by a program. */
export type LockKept = "young" | "at-work" | "held";

/**
 * Take away a lock of git's index a git that ended mid-way left (K072: killed with the command that ran it — a closed
 * window, an agent's limit on a long command — every write after it refused): only the lock, never another file of
 * .git; only one STALE_INDEX_LOCK_MS old (git holds its index for a moment while it writes it); never while a git is
 * at work in the research, as far as the system says (gitAtWork; where it cannot say, the lock's age alone). On Windows
 * a lock a live git holds open is not removed either (held). Nothing of the research is lost: the lock holds no work, git's
 * index stays as it was before the git that left it. `atWork` stands in for the table of processes (tests).
 */
export function freeLeftIndexLock(dir: string, o: { now?: number; atWork?: (root: string) => boolean | undefined } = {}): { freed?: string; kept?: LockKept } {
  const lock = indexLock(dir);
  let st: fs.Stats;
  try {
    st = fs.statSync(lock);
  } catch {
    return {};
  }
  if (!st.isFile()) return { kept: "held" };
  if ((o.now ?? Date.now()) - st.mtimeMs < STALE_INDEX_LOCK_MS) return { kept: "young" };
  if ((o.atWork ?? gitAtWork)(dir) === true) return { kept: "at-work" };
  try {
    // the same lock as was looked at (never one a git made meanwhile)
    const now = fs.statSync(lock);
    if (now.mtimeMs !== st.mtimeMs || now.size !== st.size || now.ino !== st.ino) return { kept: "young" };
    fs.unlinkSync(lock);
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "ENOENT" ? { freed: lock } : { kept: "held" };
  }
  return { freed: lock };
}

/** File content at a revision, or undefined if it did not exist there. */
export function showFile(dir: string, rev: string, file: string): string | undefined {
  const r = runGit(dir, ["show", `${rev}:${file.replace(/\\/g, "/")}`]);
  return r.status === 0 ? r.stdout : undefined;
}

/** Files under a directory at a revision. */
export function listFiles(dir: string, rev: string, subdir: string): string[] {
  const r = runGit(dir, ["ls-tree", "-r", "--name-only", "-z", rev, "--", subdir]);
  if (r.status !== 0) return [];
  return r.stdout.split("\0").filter(Boolean);
}

export interface Commit {
  hash: string;
  at: string;
  subject: string;
}

/** Newest commit (within `limit`) whose tree hash and message satisfy `ok`. */
export function findCommit(dir: string, ok: (tree: string, message: string) => boolean, limit = 1000): string | undefined {
  const r = runGit(dir, ["log", `-n${limit}`, "--format=%H%x00%T%x00%B%x1e"]);
  if (r.status !== 0) return undefined;
  for (const entry of r.stdout.split("\x1e")) {
    const [hash, tree, message] = entry.replace(/^\n/, "").split("\0");
    if (hash && tree && message !== undefined && ok(tree, message)) return hash;
  }
  return undefined;
}

/** The commits of this subject, newest first, each read from its own object (provenObjects); none where git cannot go through the history. */
export function commitsNamed(dir: string, subject: string): HeadInfo[] {
  const r = runGit(dir, ["log", "--format=%H", "--fixed-strings", `--grep=${subject}`]);
  const hashes = r.status === 0 ? r.stdout.split("\n").filter(Boolean) : [];
  const read = provenObjects(dir, hashes, "commit");
  return hashes.flatMap((h) => {
    const bytes = read.get(h);
    const commit = bytes && commitOf(h, bytes);
    return commit?.message.split("\n")[0] === subject ? [commit] : [];
  });
}

/**
 * These objects, each of this type and with the very bytes its name is the hash of — what a seal over a tree's hash
 * proves reaches only so far (a file of .git/objects can be written by hand). One not so, or not there, is left out.
 */
function provenObjects(dir: string, names: string[], type: "commit" | "tree" | "blob"): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  catObjects(dir, names).forEach((o, i) => {
    const name = names[i]!;
    if (o?.type !== type) return;
    const hash = crypto.createHash(name.length === 64 ? "sha256" : "sha1").update(`${type} ${o.bytes.length}\0`).update(o.bytes).digest("hex");
    if (hash === name) out.set(name, o.bytes);
  });
  return out;
}

/** The folders and plain files of a tree's object (a link or a repository inside is neither); undefined: no tree's bytes. */
function treeEntries(bytes: Buffer, hashBytes: number): { name: string; hash: string; dir: boolean }[] | undefined {
  const out: { name: string; hash: string; dir: boolean }[] = [];
  for (let at = 0; at < bytes.length; ) {
    const space = bytes.indexOf(0x20, at);
    const nul = bytes.indexOf(0, space);
    if (space < 0 || nul < 0 || nul + 1 + hashBytes > bytes.length) return undefined;
    const mode = bytes.toString("latin1", at, space);
    at = nul + 1 + hashBytes;
    if (mode === "40000" || mode.startsWith("100")) out.push({ name: bytes.toString("utf8", space + 1, nul), hash: bytes.toString("hex", nul + 1, at), dir: mode === "40000" });
  }
  return out;
}

/**
 * The files a tree (by its hash) has under a folder, path → text, every object on the way there proven by its name
 * (provenObjects); undefined where one is missing or not what its name says.
 */
export function provenFiles(dir: string, tree: string, folder: string): Map<string, string> | undefined {
  const files = new Map<string, string>();
  const steps = folder.split("/");
  let level: { rel: string; hash: string }[] = [{ rel: "", hash: tree }];
  const blobs: { rel: string; hash: string }[] = [];
  for (let depth = 0; level.length; depth++) {
    const read = provenObjects(dir, level.map((x) => x.hash), "tree");
    const next: typeof level = [];
    for (const { rel, hash } of level) {
      const bytes = read.get(hash);
      if (!bytes) return undefined;
      // on the way to the folder only its own step is looked at (what else the tree holds is no matter here)
      const step = steps[depth];
      const entries = treeEntries(bytes, hash.length / 2);
      if (!entries) return undefined;
      for (const e of entries) {
        if (step !== undefined && e.name !== step) continue;
        if (e.dir) next.push({ rel: `${rel}${e.name}/`, hash: e.hash });
        else if (step === undefined) blobs.push({ rel: `${rel}${e.name}`, hash: e.hash });
      }
    }
    level = next;
  }
  const read = provenObjects(dir, blobs.map((b) => b.hash), "blob");
  for (const { rel, hash } of blobs) {
    const bytes = read.get(hash);
    if (!bytes) return undefined;
    files.set(rel, bytes.toString("utf8"));
  }
  return files;
}

export function log(dir: string, limit: number, pathspec: string[] = []): Commit[] {
  if (!hasHead(dir)) return [];
  const out = git(dir, ["log", `-n${limit}`, "--format=%H%x1f%aI%x1f%s", "--", ...pathspec]);
  return out
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [hash = "", at = "", subject = ""] = line.split("\x1f");
      return { hash, at, subject };
    });
}
