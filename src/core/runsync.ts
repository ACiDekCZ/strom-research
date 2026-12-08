// A short command of an agent's run to its end at once (`claude auth status`, a program's --version). On Windows npm's
// launcher (.cmd) is started as what it starts (node and its script) — never through cmd.exe, which expands %…% in an
// argument (W142-N2); another launcher (.cmd, .bat) goes through cmd.exe with its line said verbatim — never node's shell option with arguments,
// which warns (DEP0190) into what a reader shows — and its time limit ends the whole tree it started: spawnSync's own
// ends cmd.exe alone and leaves the agent's node running (K040, Windows). Anything else: spawnSync as it is (the program
// is the agent itself).

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { StromError } from "./errors.ts";
import type { Env } from "./paths.ts";
import { which } from "./which.ts";

/**
 * Quote one argument for cmd.exe (a .cmd/.bat launcher on Windows). Never safe alone: cmd.exe expands %…% inside
 * quotes too — %CMDCMDLINE:~-1% is a quote that ends them (W142-N2) — and a line end ends its command; launcherArg
 * makes an argument fit first.
 */
export function cmdQuote(arg: string): string {
  if (/^[\p{L}\p{N}_.\-/:=@]+$/u.test(arg)) return arg;
  return `"${arg.replace(/"/g, '""')}"`;
}

/**
 * An argument no cmd.exe line can carry as it is (W142-N2): what it says and why — to a person in the research's
 * language (ui.error.launcher.unsafe; found on Windows: English under STROM_LANG=cs).
 */
export class LauncherArgError extends StromError {
  constructor(program: string, arg: string) {
    const where = arg.slice(0, 120);
    super(`${program} is a .cmd/.bat launcher, which only cmd.exe starts, and cmd.exe would read the % or line end in this path as its own: ${where} — nothing was started`, {
      code: "launcher.unsafe",
      params: { program, where },
      hint: "install the agent so that it is a program (.exe) or npm's own launcher (which strom starts without cmd.exe), or rename the folder so that its name has no %",
    });
    this.name = "LauncherArgError";
  }
}

/**
 * One argument made fit for a cmd.exe line (W142-N2): % (cmd.exe expands it even inside quotes: %CMDCMDLINE:~-1% ends
 * them and runs the rest as a command) and ! (delayed expansion, if a launcher turns it on) become their full-width
 * forms ％ ！, a line end (which ends cmd.exe's command) a space — words (a task's title in --name, a prompt) read the
 * same. A path with any of them cannot be changed without leading elsewhere: refused (LauncherArgError).
 */
export function launcherArg(program: string, arg: string): string {
  if (!/[%!\r\n]/u.test(arg)) return arg;
  if (path.win32.isAbsolute(arg) || /^[^\s=]+=[A-Za-z]:\\/u.test(arg)) throw new LauncherArgError(program, arg);
  return arg.replace(/%/gu, "％").replace(/!/gu, "！").replace(/\r\n|\r|\n/gu, " ");
}

/**
 * What an npm launcher (the .cmd npm's cmd-shim writes for a package's command) starts, read from it: node and the
 * package's script, or the package's own program (.exe) — so it is started without cmd.exe, its arguments as they are
 * (W142-N2). None when the file is not npm's shim or what it names is not there.
 */
export function npmShimTarget(launcher: string, env: Env, platform: NodeJS.Platform = process.platform): { file: string; args: string[] } | undefined {
  let text: string;
  try {
    if (fs.statSync(launcher).size > 16_384) return undefined;
    text = fs.readFileSync(launcher, "utf8");
  } catch {
    return undefined;
  }
  const DP0 = String.raw`"%(?:~dp0|dp0%)\\?([^"%]+)"`;
  const exists = (file: string) => {
    try {
      return fs.statSync(file).isFile();
    } catch {
      return false;
    }
  };
  const resolve = (rel: string) => path.join(path.dirname(launcher), ...rel.split(/[\\/]/u).filter(Boolean));
  // node (the one beside the launcher, else on PATH — as the launcher does) and the package's script
  const script = new RegExp(String.raw`(?:"%_prog%"|"%(?:~dp0|dp0%)\\?node\.exe"|(?<![\p{L}\p{N}_."\-])node)\s+${DP0}\s+%\*\s*$`, "mu").exec(text);
  if (script && !/node\.exe$/iu.test(script[1]!)) {
    const target = resolve(script[1]!);
    if (!exists(target)) return undefined;
    const beside = resolve("node.exe");
    const node = exists(beside) ? beside : (which("node", env, platform) ?? process.execPath);
    return { file: node, args: [target] };
  }
  // the package's own program
  const program = new RegExp(String.raw`^\s*(?:@?\s*)${DP0}\s+%\*\s*$`, "mu").exec(text) ?? new RegExp(String.raw`&\s*${DP0}\s+%\*\s*$`, "mu").exec(text);
  if (program && /\.exe$/iu.test(program[1]!)) {
    const target = resolve(program[1]!);
    return exists(target) ? { file: target, args: [] } : undefined;
  }
  return undefined;
}

/** Is this program a Windows launcher that only cmd.exe starts? */
export function isLauncher(program: string, platform: NodeJS.Platform = process.platform): boolean {
  return platform === "win32" && /\.(cmd|bat)$/iu.test(program);
}

/**
 * How a program is started: npm's launcher (.cmd) as what it starts — node and the package's script, or its program —
 * never through cmd.exe (W142-N2: cmd.exe expands %…% in a task's title); any other launcher through cmd.exe, its whole
 * line one argument taken verbatim, each argument made fit (launcherArg: % and ! full-width, a line end a space; a path
 * that cannot be: LauncherArgError), delayed expansion off; else itself.
 */
export function startOf(program: string, args: string[], env: Env, platform: NodeJS.Platform = process.platform): { file: string; args: string[]; verbatim: boolean } {
  if (!isLauncher(program, platform)) return { file: program, args, verbatim: false };
  const shim = npmShimTarget(program, env, platform);
  if (shim) return { file: shim.file, args: [...shim.args, ...args], verbatim: false };
  const line = [cmdQuote(launcherArg(program, program)), ...args.map((a) => cmdQuote(launcherArg(program, a)))].join(" ");
  return { file: env.ComSpec ?? env.COMSPEC ?? "cmd.exe", args: ["/d", "/v:off", "/s", "/c", `"${line}"`], verbatim: true };
}

/**
 * What a watchdog runs (node -e, CommonJS): the command, its output passed on; at the time limit everything it started
 * ended — Windows: taskkill of the whole tree, elsewhere its own process group — and exit 124.
 */
const WATCHDOG = `
const cp = require("node:child_process");
const o = JSON.parse(process.argv[1]);
const win = process.platform === "win32";
const c = cp.spawn(o.file, o.args, { stdio: ["ignore", "pipe", "ignore"], windowsHide: true, windowsVerbatimArguments: o.verbatim, detached: !win });
c.stdout.pipe(process.stdout);
const t = setTimeout(() => {
  if (win) cp.spawnSync("taskkill", ["/pid", String(c.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  else { try { process.kill(-c.pid, "SIGKILL"); } catch { try { c.kill("SIGKILL"); } catch {} } }
  process.exit(124);
}, o.ms);
c.on("error", () => { clearTimeout(t); process.exit(127); });
c.on("close", (code) => { clearTimeout(t); process.exitCode = code === null ? 1 : code; });
`;

/** The exit of a watchdog whose command ran out of time. */
const TIMED_OUT = 124;

export interface SyncRun {
  stdout: string;
  status: number | null;
  timedOut: boolean;
}

/**
 * Run a program to its end within `timeout` ms. A Windows launcher — or anything with `wholeTree` — under a watchdog
 * that ends all it started at the limit; else spawnSync's own limit. stdin and stderr ignored. Never throws (an
 * argument no launcher can carry: status null, nothing started).
 */
export function runSync(program: string, args: string[], o: { env: Env; timeout: number; wholeTree?: boolean }): SyncRun {
  try {
    const start = startOf(program, args, o.env);
    // a launcher's node (npm's started as what it starts too) under the watchdog: the whole tree ended at the limit
    if (!isLauncher(program) && !o.wholeTree) {
      const r = spawnSync(start.file, start.args, { env: o.env as NodeJS.ProcessEnv, encoding: "utf8", timeout: o.timeout, stdio: ["ignore", "pipe", "ignore"], windowsHide: true });
      return { stdout: r.stdout ?? "", status: r.status, timedOut: (r.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT" };
    }
    const r = spawnSync(process.execPath, ["--input-type=commonjs", "-e", WATCHDOG, JSON.stringify({ ...start, ms: o.timeout })], {
      env: o.env as NodeJS.ProcessEnv,
      encoding: "utf8",
      // the watchdog's own limit: a little after the command's
      timeout: o.timeout + 5_000,
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    });
    return { stdout: r.stdout ?? "", status: r.status, timedOut: r.status === TIMED_OUT || (r.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT" };
  } catch {
    return { stdout: "", status: null, timedOut: false };
  }
}
