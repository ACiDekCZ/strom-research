// This very installation of strom: how it was installed and how to start it
// again — for the agent's `strom` on PATH, the shortcut on the desktop, a
// process strom starts itself.
//
// strom is JavaScript on Node, installed one of three ways:
//   installed  by strom's installer: a folder with the official Node from
//              nodejs.org (node/) and strom's code — each version in a folder of
//              its own (app-<version>/), app/dist/cli.js the one entry that leads
//              to the version in use (an installation before versions: app/ is
//              the code itself) —, install.json beside them naming the command(s)
//              on PATH that start it
//   npm        npm install -g strom-research, on the Node of the computer
//   source     run from the repository (node src/cli.ts)

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { anyoneAtWork } from "./workers.ts";
import { HELP_ENV } from "./helpmode.ts";

export interface Installation {
  kind: "installed" | "npm" | "source";
  /** installed: the folder holding node/ and app/. */
  root?: string;
  /** installed: the commands on PATH that start strom (strom; on Windows strom.cmd too). */
  launchers?: string[];
  /** installed: the Node version the installer put there. */
  node?: string;
  /**
   * installed: the environment it was installed with (its settings folder, its HOME, STROM_ISOLATED) — every start of
   * this installation takes it, however it starts (a link, the shortcut, a bridge revived): see `withInstallEnv`.
   */
  env?: Record<string, string>;
  /** installed: installed for the beta versions (install.json channel); none: the releases. */
  channel?: "beta";
  /** installed: a second installation's own command beside the person's strom (install.json command: strom-beta). */
  command?: string;
}

/** What install.json may carry for every start of its installation; nothing else is taken from it. */
export const INSTALL_ENV_KEYS = ["STROM_CONFIG_DIR", "HOME", "STROM_ISOLATED", "STROM_COMMAND"] as const;

/**
 * The environment with what the installation was installed with: what the process has set wins — but an isolated
 * installation's own win always (a link or the shortcut starts it with the person's HOME: isolated however it starts).
 */
export function withInstallEnv<T extends Record<string, string | undefined>>(env: T, own: Record<string, string> | undefined): T {
  const out = { ...env } as Record<string, string | undefined>;
  const isolated = own?.STROM_ISOLATED === "1";
  for (const k of INSTALL_ENV_KEYS) if ((isolated || out[k] === undefined) && typeof own?.[k] === "string" && own[k]) out[k] = own[k];
  return out as T;
}

const here = fileURLToPath(import.meta.url);

/**
 * How the strom whose core/self module is `file` was installed, read once — what it runs (its Node, its folder) stays
 * what this process started with (replacedOnDisk compares with it); only its channel follows install.json, which a
 * switch of channel rewrites while a long process runs (found: the bridge said beta after a switch to the releases,
 * until it was started again).
 */
export function installationAt(file: string): () => Installation {
  let cached: Installation | undefined;
  let stamp: string | undefined;
  const stampOf = (inst: Installation): string | undefined => {
    if (inst.kind !== "installed" || !inst.root) return undefined;
    try {
      const st = fs.statSync(path.join(inst.root, "install.json"));
      return `${st.mtimeMs}:${st.size}`;
    } catch {
      return undefined;
    }
  };
  return () => {
    if (!cached) {
      stamp = stampOf((cached = installationOf(file)));
      return cached;
    }
    const now = stampOf(cached);
    if (now === undefined || now === stamp) return cached;
    try {
      const info = JSON.parse(fs.readFileSync(path.join(cached.root!, "install.json"), "utf8")) as { channel?: unknown };
      const { channel: _was, ...rest } = cached;
      cached = { ...rest, ...(info.channel === "beta" ? { channel: "beta" as const } : {}) };
      stamp = now;
    } catch {
      // being written: the channel as it was, looked at again next time
    }
    return cached;
  };
}

/** How this strom was installed (read once; its channel as install.json says it now). */
export const installation: () => Installation = installationAt(here);

/** How the strom whose core/self module is `file` was installed (tests: a folder of their own). */
export function installationOf(file: string): Installation {
  if (file.endsWith(".ts")) return { kind: "source" };
  // …/app/dist/core/self.js, …/app-<version>/dist/core/self.js
  const app = path.resolve(path.dirname(file), "..", "..");
  const root = path.dirname(app);
  // dist/ built in a checkout of the sources is the sources too, never npm's package (found 2026-10-15: one run of it
  // took the person's links and the next link from the Strom app started it over the installed beta)
  if (fs.existsSync(path.join(app, ".git"))) return { kind: "source" };
  try {
    if (path.basename(app) === "app" || isVersionDir(path.basename(app))) {
      const info = JSON.parse(fs.readFileSync(path.join(root, "install.json"), "utf8")) as { launchers?: string[]; node?: string; env?: Record<string, string>; channel?: unknown; command?: unknown };
      const env = info.env && typeof info.env === "object" ? info.env : undefined;
      return { kind: "installed", root, launchers: info.launchers ?? [], ...(info.node ? { node: info.node } : {}), ...(env ? { env } : {}), ...(info.channel === "beta" ? { channel: "beta" as const } : {}), ...(typeof info.command === "string" ? { command: info.command } : {}) };
    }
  } catch {
    // not the installer's folder
  }
  return { kind: "npm" };
}

/**
 * The version of strom on disk now — the installer's (app/package.json) or npm's package — which a process started
 * long ago may not run (an update, the installer run again, npm install -g). Run from the sources: none (each edit of
 * them would count). STROM_LIVE_DISK_VERSION (tests): a file standing for the package on disk.
 */
export function diskVersion(env: Record<string, string | undefined>): { version: string; probe?: "fail" } | undefined {
  const inst = installation();
  const file = env.STROM_LIVE_DISK_VERSION ?? (inst.kind === "installed" && inst.root ? path.join(inst.root, "app", "package.json") : inst.kind === "npm" ? path.resolve(path.dirname(here), "..", "..", "package.json") : undefined);
  if (!file) return undefined;
  try {
    const pkg = JSON.parse(fs.readFileSync(file, "utf8")) as { version?: unknown; probe?: unknown };
    return typeof pkg.version === "string" ? { version: pkg.version, ...(pkg.probe === "fail" ? { probe: "fail" as const } : {}) } : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Another strom on disk than the one running (strom update replaced its code or its Node): this process goes on
 * with what it loaded, so a person is told to start strom again. `version`: the running one's.
 */
export function replacedOnDisk(version: string): boolean {
  const inst = installation();
  if (inst.kind !== "installed" || !inst.root) return false;
  try {
    const app = JSON.parse(fs.readFileSync(path.join(inst.root, "app", "package.json"), "utf8")) as { version?: string };
    const info = JSON.parse(fs.readFileSync(path.join(inst.root, "install.json"), "utf8")) as { node?: string };
    return app.version !== version || info.node !== inst.node;
  } catch {
    return false;
  }
}

/**
 * The program and arguments that run this very strom: this Node and its entry script (cli.ts from sources, cli.js
 * built) — of the installer's, this version's own folder (app-<version>/): what it starts goes on with this version
 * (a run's agent, a child it waits for), however strom update changes the version in use meanwhile.
 */
export function stromLauncher(): { command: string; args: string[] } {
  const cli = path.resolve(path.dirname(here), "..", here.endsWith(".ts") ? "cli.ts" : "cli.js");
  return { command: process.execPath, args: [cli] };
}

/**
 * The folder of one version of strom's code in the installer's folder: app-<version> (another try of the same version
 * beside the one in use: app-<version>_<n>). strom update puts each new version into one; app/dist/cli.js leads to the
 * one in use.
 */
export const VERSION_DIR = /^app-\d+\.\d+\.\d+[0-9A-Za-z.+_-]*$/;
export const isVersionDir = (name: string): boolean => VERSION_DIR.test(name);

/** The entry a version in its own folder is started through: app/dist/cli.js, which leads to the version in use. */
export function entryOf(root: string): string {
  return path.join(root, "app", "dist", "cli.js");
}

/**
 * The program and arguments that run the strom in use on this computer, now and after the next update: for what
 * lasts beyond this process — the research's shim an agent finds later, the shortcut, the links, a bridge started
 * again. The installer's strom in a folder of its version: through app/dist/cli.js (the version in use whenever it
 * starts); else this very strom (an installation before versions, npm's, the sources: one place for every version).
 */
export function lastingLauncher(inst: Installation = installation()): { command: string; args: string[] } {
  const own = stromLauncher();
  if (inst.kind !== "installed" || !inst.root || !isVersionDir(path.basename(path.dirname(path.dirname(own.args[0]!))))) return own;
  return { command: own.command, args: [entryOf(inst.root)] };
}

/**
 * For an agent on Windows (AGENTS.md, the guide): Windows PowerShell 5.1 decodes a native program's output kept in a
 * variable, piped into a cmdlet or redirected in the console's OEM code page — names with diacritics come out broken,
 * and an agent that parses that JSON writes them back so. Read straight, the agent's tool shows it right. `q`: the quote
 * around code (AGENTS.md's backtick, the guide's none). Empty on another system.
 */
export function powershellUtf8Rule(q: string, platform: NodeJS.Platform = process.platform): string {
  return platform === "win32"
    ? `In Windows PowerShell 5.1, set ${q}[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new()${q} before keeping strom's output in a variable, piping it or redirecting it, or names with diacritics are misread.`
    : "";
}

const nonAscii = (a: string) => /[^\x00-\x7f]/.test(a);
/** A path as a line of a batch file names it: cmd turns %% into %, a % alone would begin a variable. */
const batchLiteral = (a: string) => a.replace(/%/g, "%%");

/** The folders of the person's profile cmd expands whatever the code page (Windows keeps them in UTF-16), in this order. */
const SHIM_VARS = ["LOCALAPPDATA", "APPDATA", "USERPROFILE"] as const;

/** The line that keeps a ! of a path a !, whatever the caller's cmd does with delayed expansion (cmd /v:on). */
const NO_DELAYED = "setlocal DisableDelayedExpansion";

/**
 * The line of the tree's strom.cmd with each path outside ASCII named through a folder of the profile
 * (%LOCALAPPDATA%\Programs\Strom\…) when the rest of it is ASCII — undefined when one stays outside ASCII. The paths so
 * named, for the file to check they are there; `vars`: the folder of the profile each element is named through (none:
 * written as it is). A value with %, " or ^ (or a line break) is never used.
 */
function shimViaEnv(line: string[], env: NodeJS.ProcessEnv): { line: string[]; named: string[]; vars: (string | undefined)[] } | undefined {
  const out: string[] = [];
  const named: string[] = [];
  const vars: (string | undefined)[] = [];
  for (const a of line) {
    if (!nonAscii(a)) {
      out.push(batchLiteral(a));
      vars.push(undefined);
      continue;
    }
    const at = a.normalize("NFC");
    let found: string | undefined;
    for (const name of SHIM_VARS) {
      const value = env[name]?.normalize("NFC").replace(/[\\/]+$/, "");
      if (!value || /[%"^\r\n]/.test(value)) continue;
      const rest = at.slice(value.length);
      if (at.slice(0, value.length).toLowerCase() !== value.toLowerCase() || !/^([\\/]|$)/.test(rest) || nonAscii(rest)) continue;
      found = `%${name}%${batchLiteral(rest)}`;
      vars.push(name);
      break;
    }
    if (!found) return undefined;
    out.push(found);
    named.push(found);
  }
  return { line: out, named, vars };
}

/**
 * The name of the empty file beside strom's entry script that tells this installation from another one at the place a
 * folder of the profile names (another LOCALAPPDATA, the person's own strom there): .strom-shim-<the first 16 hex of
 * the SHA-256 of the script's path as written, Windows' way — backslashes, lower case, NFC>. Another installation's
 * path differs, so it never has this one; strom update replaces the folder, and the mark with it.
 */
export function shimMarker(cli: string): string {
  const key = cli.replace(/\//g, "\\").normalize("NFC").toLowerCase();
  return `.strom-shim-${createHash("sha256").update(key, "utf8").digest("hex").slice(0, 16)}`;
}

/**
 * The mark beside strom's entry script there, or made now (empty); false when it cannot be (no right to write there:
 * npm's folder under Program Files) — never an error. Never in a checkout of the sources (src/cli.ts, a dist/ built
 * there): the mark is made on the person's computer only, never in what is packed.
 */
export function ensureShimMarker(cli: string): boolean {
  try {
    if (fs.existsSync(path.join(path.dirname(path.dirname(cli)), ".git"))) return false;
    const file = path.join(path.dirname(cli), shimMarker(cli));
    try {
      if (fs.statSync(file).isFile()) return true;
    } catch {
      // not there yet
    }
    fs.writeFileSync(file, "", { flag: "wx" });
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EEXIST";
  }
}

/** Whether the mark beside the entry script (`cli`) is there or made now. */
export type ShimMark = (cli: string) => boolean;

/**
 * The line of the tree's strom.cmd named through one folder of the profile, with what the file checks before it runs
 * it — undefined when it may not be: the entry script (`line[1]`) must be named through it and carry this installation's
 * mark, Node too when it is named so (never a Node of another profile running this strom, nor this strom's path running
 * another strom: the person's own installation where the folder of the profile is another).
 */
function shimBranch(line: string[], env: NodeJS.ProcessEnv, mark: ShimMark): { line: string[]; checks: string[] } | undefined {
  const via = shimViaEnv(line, env);
  const cli = line[1];
  if (!via || cli === undefined) return undefined;
  const v = via.vars[1];
  if (!v || via.vars.some((x) => x !== undefined && x !== v)) return undefined;
  if (!mark(cli)) return undefined;
  const folder = via.line[1]!.replace(/[\\/][^\\/]*$/, "");
  return { line: via.line, checks: [...via.named, `${folder}\\${shimMarker(cli)}`] };
}

/**
 * The tree's strom.cmd. cmd reads each line of a batch file in the console's code page (852, 437…), so a path with
 * letters outside ASCII (C:\Users\Lukáš…) would be misread. Named through a folder of the profile it reads right in any
 * code page, with no console too — only when that folder holds this very installation (its mark beside cli.js, see
 * `shimBranch`); the literal path stays for another environment (an isolated installation's, another LOCALAPPDATA):
 * there the console is put to UTF-8 before the line that names it — every line before it ASCII — and given back after,
 * as the console is the caller's (its code page the last word of chcp's line, in any language). Delayed expansion is
 * off for the whole file (a ! of a path kept; an ASCII path only when it holds one). Every way out says strom's exit (a bare exit /b gives cmd /c and PowerShell 0). A
 * path in ASCII: the two lines alone, no chcp started at each call, no mark. A % in a path is written %% (cmd would read
 * %…% as a variable); the folders of the profile are never named through a value that holds one. `mark`: the mark
 * there or made (tests: their own).
 */
export function shimCmd(command: string, args: string[], env: NodeJS.ProcessEnv = process.env, mark: ShimMark = ensureShimMarker): string {
  const line = [command, ...args];
  const quoted = (l: string[]) => l.map((a) => `"${a}"`).join(" ");
  // (the paths as they are, every % doubled: a % in a folder's name is no variable)
  const literal = line.map(batchLiteral);
  // (a ! in a path is lost where the caller's cmd has delayed expansion on, cmd /v:on: off for this file)
  if (!line.some(nonAscii)) return `@echo off\r\n${line.some((a) => a.includes("!")) ? `${NO_DELAYED}\r\n` : ""}${quoted(literal)} %*\r\n`;
  const via = shimBranch(line, env, mark);
  return [
    "@echo off",
    NO_DELAYED,
    ...(via ? [...via.checks.map((p) => `if not exist "${p}" goto literal`), `${quoted(via.line)} %*`, "exit /b %ERRORLEVEL%", ":literal"] : []),
    // the console's code page: the last word of chcp's line, whatever its language (852, 850. — its dot taken off below)
    'for /f "delims=" %%l in (\'chcp\') do for %%w in (%%l) do set "_STROMCP=%%w"',
    "chcp 65001 >nul 2>nul",
    `${quoted(literal)} %*`,
    'set "_STROMRC=%ERRORLEVEL%"',
    "if defined _STROMCP chcp %_STROMCP:.=% >nul 2>nul",
    "exit /b %_STROMRC%",
    "",
  ].join("\r\n");
}

/**
 * Whether the tree's strom.cmd of this installation works only by the console's code page (Windows: strom doctor says
 * it): no folder of the profile names it, or the mark beside cli.js cannot be made there.
 */
export function shimNeedsCodePage(command: string, args: string[], env: NodeJS.ProcessEnv = process.env, mark: ShimMark = ensureShimMarker): boolean {
  const line = [command, ...args];
  return line.some(nonAscii) && !shimBranch(line, env, mark);
}

/** The program a shim starts: this installation's Node and entry script (tests: their own). */
export type Launcher = { command: string; args: string[] };

/**
 * A `strom` in the tree's .strom/bin for the agent — on its PATH when strom starts it, named by the tree's agent hooks —
 * pointing at this very installation (a shell script and a .cmd; strom-hook.cmd: the .cmd whose exit is always 0, for
 * a hook): the strom in use (`lastingLauncher`), or `pin`: this very version (`stromLauncher`) — a run or a conversation
 * strom starts, whose agent goes on with the version that prepared its work however strom update changes the one in
 * use meanwhile (spec 037 K1.2: never a research brought to a newer schema in the middle of a run). The strom in use is
 * never written over a version another one pinned while somebody works in the research (an agent's call that moment
 * would leave its run's version). Written only when it differs, each file whole (a temporary file renamed over it: an
 * agent running it that moment never reads half of it). The folder, and the files written now.
 */
export function putShim(root: string, env: NodeJS.ProcessEnv = process.env, launcher?: Launcher, opts: { pin?: boolean; help?: boolean } = {}): { dir: string; changed: string[] } {
  const dir = path.join(root, ".strom", opts.help ? HELP_BIN : "bin");
  if (!launcher && !opts.pin && !opts.help && pinnedNow(root)) return { dir, changed: [] };
  const { command, args } = launcher ?? (opts.pin || opts.help ? stromLauncher() : lastingLauncher());
  const run = [command, ...args].map((a) => `"${a}"`).join(" ");
  fs.mkdirSync(dir, { recursive: true });
  const changed: string[] = [];
  const put = (name: string, text: string, mode?: number) => {
    const file = path.join(dir, name);
    try {
      if (fs.readFileSync(file, "utf8") === text) return;
    } catch {
      // not there yet
    }
    const tmp = path.join(dir, `.${name}.${process.pid}.${Math.random().toString(36).slice(2, 10)}.tmp`);
    try {
      fs.writeFileSync(tmp, text, mode === undefined ? {} : { mode });
      if (mode !== undefined) fs.chmodSync(tmp, mode);
      fs.renameSync(tmp, file);
    } catch {
      // (Windows: a file another process holds open is not replaced by a rename) — written in place
      fs.rmSync(tmp, { force: true });
      fs.writeFileSync(file, text, mode === undefined ? {} : { mode });
    }
    changed.push(name);
  };
  // a help conversation's (strom ask): its mark set by the shim itself — an agent that takes it off its own environment
  // (env -u, env -i with a PATH) still runs a strom that only reads (core/helpmode.ts)
  const mark = opts.help ? `${HELP_ENV}=1\nexport ${HELP_ENV}\n` : "";
  put("strom", `#!/bin/sh\n${mark}exec ${run} "$@"\n`, 0o755);
  put("strom.cmd", opts.help ? shimCmd(command, args, env).replace(/^@echo off\r\n/u, `@echo off\r\nset "${HELP_ENV}=1"\r\n`) : shimCmd(command, args, env));
  if (opts.help) return { dir, changed };
  // for an agent's hook on Windows run by a shell that is not PowerShell (Grok's): strom's answer passed on, its
  // failure never blocking the call — an older strom that knows not the command exits 2, which would block the call
  put("strom-hook.cmd", `@echo off\r\ncall "%~dp0strom.cmd" %*\r\nexit /b 0\r\n`);
  return { dir, changed };
}

/** The folder of a help conversation's own shim (strom ask), beside the research's .strom/bin. */
export const HELP_BIN = "bin-help";

/**
 * The `strom` of a help conversation's agent (strom ask), first on its PATH: this very version, with the conversation's
 * mark (STROM_HELP) set by the shim itself — never the research's shim, which other agents at work there use.
 */
export function helpShimDir(root: string, env: NodeJS.ProcessEnv = process.env, launcher?: Launcher): string {
  return putShim(root, env, launcher, { help: true }).dir;
}

/** `putShim`'s folder. */
export function writeShim(root: string, env: NodeJS.ProcessEnv = process.env, launcher?: Launcher, opts: { pin?: boolean } = {}): string {
  return putShim(root, env, launcher, opts).dir;
}

/**
 * The research's shim names a version of strom pinned there (one of the installer's folders of a version, not the
 * entry of the one in use) that is still on disk, and somebody works in the research (a run, a conversation strom
 * started): left as it is.
 */
export function pinnedNow(root: string, inst: Installation = installation()): boolean {
  const script = shimScript(root);
  if (!script || inst.kind !== "installed" || !inst.root || !isVersionDir(path.basename(path.dirname(path.dirname(script))))) return false;
  return fs.existsSync(script) && anyoneAtWork(root);
}

/**
 * After a run or a conversation that pinned its version: the research's shim leads to the strom in use again — only when
 * it still names this very version and nobody else works there (another one's pin stays). Never an error.
 */
export function unpinShim(root: string, env: NodeJS.ProcessEnv = process.env): void {
  try {
    const own = stromLauncher().args[0];
    const lasting = lastingLauncher();
    if (lasting.args[0] === own || shimScript(root) !== own || anyoneAtWork(root)) return;
    putShim(root, env, lasting);
  } catch {
    // its next session writes it again
  }
}

/** The entry script the research's shim runs (its last word before "$@"), undefined when there is none or it is not read. */
export function shimScript(root: string): string | undefined {
  try {
    const line = /^exec (.*) "\$@"$/m.exec(fs.readFileSync(path.join(root, ".strom", "bin", "strom"), "utf8"))?.[1] ?? "";
    const words = [...line.matchAll(/"([^"]*)"/g)].map((m) => m[1]!);
    return words[words.length - 1];
  } catch {
    return undefined;
  }
}

/**
 * The shim of a research written again for this installation (the first run of another strom: an older one's shim,
 * one whose mark went with the app/ an update replaced) — only where the research has one (.strom/bin), never in an
 * archive (no agent's files there), never an error. Whether anything was written.
 */
export function refreshTreeShim(root: string, env: NodeJS.ProcessEnv = process.env, launcher?: Launcher, inst: Installation = installation()): boolean {
  try {
    if (!fs.statSync(path.join(root, ".strom", "bin")).isDirectory()) return false;
    const config = JSON.parse(fs.readFileSync(path.join(root, "strom.json"), "utf8")) as { mode?: unknown };
    if (config.mode === "archive") return false;
    // another installation's still here stays its own (its agents go on with the strom they were started with)
    if (!mayTakeOver(shimScript(root), inst)) return false;
    return putShim(root, env, launcher).changed.length > 0;
  } catch {
    return false;
  }
}

/**
 * A path as compared, both as named and as the disk has it (/tmp and /private/tmp — a folder not there yet by the
 * nearest one that is); case aside on macOS and Windows.
 */
export function pathForms(p: string, platform: NodeJS.Platform = process.platform): string[] {
  const named = path.resolve(p);
  const out = [named];
  let at = named;
  let rest = "";
  for (;;) {
    try {
      out.push(path.join(fs.realpathSync.native(at), rest));
      break;
    } catch {
      const up = path.dirname(at);
      if (up === at) break; // none of it there: as it is named
      rest = rest ? path.join(path.basename(at), rest) : path.basename(at);
      at = up;
    }
  }
  return [...new Set(platform === "win32" || platform === "darwin" ? out.map((x) => x.toLowerCase()) : out)];
}

/** `inner` is the folder `outer` or somewhere in it — as named or as the disk has it, case aside on macOS and Windows. */
export function holdsPath(outer: string, inner: string, platform: NodeJS.Platform = process.platform): boolean {
  const os = pathForms(outer, platform);
  return pathForms(inner, platform).some((i) => os.some((o) => i === o || i.startsWith(o.endsWith(path.sep) ? o : o + path.sep)));
}

/**
 * The entries of the installer's folder that strom update replaces (app, node) or removes (app.old, a version's
 * app-<version>/ once another is in use) — never a research's place.
 */
export const REPLACED_ENTRIES = ["app", "app.old", "node"] as const;

/** The first entry under the installer's folder `root` that holds `folder`, when strom update replaces or removes it (REPLACED_ENTRIES, app-<version>/, .update-*). */
function replacedEntry(root: string, folder: string, platform: NodeJS.Platform): string | undefined {
  const e = REPLACED_ENTRIES.find((e) => holdsPath(path.join(root, e), folder, platform));
  if (e) return path.join(root, e);
  if (!holdsPath(root, folder, platform)) return undefined;
  for (const r of pathForms(root, platform)) {
    for (const f of pathForms(folder, platform)) {
      const first = path.relative(r, f).split(/[\\/]/)[0] ?? "";
      if (first && !first.startsWith("..") && (isVersionDir(first) || /^\.update-/.test(first))) return path.join(root, first);
    }
  }
  return undefined;
}

/** What the installer, strom update and strom's own git put into its folder (strom uninstall takes these). */
export const PROGRAM_ENTRIES = [...REPLACED_ENTRIES, "git", "git.part"] as const;

/**
 * The folder strom's program lives in, which an update replaces and strom uninstall takes away: the installer's (node/,
 * app/, install.json), npm's package; run from the sources: none.
 */
export function programFolder(inst: Installation = installation()): string | undefined {
  if (inst.kind === "installed") return inst.root;
  if (inst.kind === "npm") return path.resolve(path.dirname(here), "..", "..");
  return undefined;
}

/** The folder this strom runs from: its program's folder (the installer's, npm's package), run from the sources the checkout. */
export function ownFolder(inst: Installation = installation()): string {
  return programFolder(inst) ?? path.resolve(path.dirname(here), "..", "..");
}

/** `script` (the entry script another strom's link or shim runs) lies in a checkout of strom's sources: src/cli.ts, a dist/ built there. */
export function inCheckout(script: string): boolean {
  return fs.existsSync(path.join(path.dirname(path.dirname(script)), ".git"));
}

/**
 * Whether what another strom set up (the links, a research's shim) running `script` may be taken over quietly by this
 * one: one of a strom no longer there, an older place of this very installation, or a run of strom's sources (never
 * the person's own strom, taken back by it) — never another installation still on this computer (found 2026-10-15: a
 * strom built in its checkout took the person's links, then the Strom app's next link started it over the beta
 * installed). No script known: a strom no longer known.
 */
export function mayTakeOver(script: string | undefined, inst: Installation = installation()): boolean {
  if (!script || !fs.existsSync(script)) return true;
  if (holdsPath(ownFolder(inst), script)) return true;
  return inst.kind !== "source" && inCheckout(script);
}

/**
 * The settings are another installation's (the user config's `lastProgram`: the installer's strom that runs here, still
 * on this computer) and this strom only a guest — npm's, a run of the sources with the person's settings: it switches
 * nothing of theirs (no backup of another channel, no last version or channel, no links, shims or bridges taken). An
 * installer's installation is the person's own: never a guest. The other installation's folder, else undefined.
 */
export function guestOf(lastProgram: string | undefined, inst: Installation = installation()): string | undefined {
  if (!lastProgram || inst.kind === "installed") return undefined;
  const own = ownFolder(inst);
  if (holdsPath(own, lastProgram) || holdsPath(lastProgram, own)) return undefined;
  return fs.existsSync(path.join(lastProgram, "install.json")) && fs.existsSync(path.join(lastProgram, "app")) ? lastProgram : undefined;
}

/**
 * Is `folder` a place no research may be put (strom setup, config set, a move): inside strom's program folder — what
 * an update replaces and uninstall takes away (found 2026-10-07: a research inside app/ went with the next update, and
 * the backup made just before it). The settings folder of an isolated installation inside it stays allowed (its
 * research, "Strom research", lies there by default; uninstall keeps it), unless it is one of the program's own
 * entries. Returns the program's folder it lies in, else undefined.
 */
export function insideProgram(folder: string, opts: { inst?: Installation; settings?: string; platform?: NodeJS.Platform } = {}): string | undefined {
  const inst = opts.inst ?? installation();
  const root = programFolder(inst);
  if (!root) return undefined;
  const platform = opts.platform ?? process.platform;
  if (!holdsPath(root, folder, platform)) return undefined;
  if (inst.kind !== "installed") return root;
  const inEntry = PROGRAM_ENTRIES.some((e) => holdsPath(path.join(root, e), folder, platform)) || !!replacedEntry(root, folder, platform);
  if (!inEntry && opts.settings && holdsPath(root, opts.settings, platform) && holdsPath(opts.settings, folder, platform)) return undefined;
  return root;
}

/**
 * What of `keep` (the research, its home, trees, shared folder, backups, the settings) lies inside the entries strom
 * update replaces or removes in the installer's folder `root` — app/, app.old/, app-<version>/, node/: an update would
 * take it away.
 */
export function replacedHolding(root: string, keep: string[], platform: NodeJS.Platform = process.platform): { folder: string; entry: string }[] {
  const out: { folder: string; entry: string }[] = [];
  for (const folder of keep) {
    const entry = replacedEntry(root, folder, platform);
    if (entry) out.push({ folder, entry });
  }
  return out;
}
