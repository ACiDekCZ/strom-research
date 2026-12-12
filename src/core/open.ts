// Open a folder, a web address or an installed app the way a double-click
// would: Finder / Explorer / the file manager, the default browser.

import { spawn } from "node:child_process";
import path from "node:path";
import type { Env } from "./paths.ts";

/** What opens it: the program, its arguments and the child's environment — nothing started (tests read it as it is). */
export interface OpenCommand {
  command: string;
  args: string[];
  env: NodeJS.ProcessEnv;
  /** The arguments go to the program as written (Windows: its own quotes, no other escaping). */
  verbatim?: boolean;
  /** What opens it when this one cannot be started or ends with an error (B079: a locked-down PowerShell). */
  fallback?: OpenCommand;
  /**
   * What its output says once it had it opened (Windows' PowerShell, B079 n3): an end without it — even with 0 — is an
   * error, its script never ran to its end. Such an opener starts as strom's own child, never detached: Windows'
   * PowerShell started detached (no console of its own) ended with 0 and opened nothing, the shell never asked.
   */
  confirm?: string;
  /**
   * Its end code says nothing (explorer.exe ends with 1 though it opened it): started is opened. Only an opener that
   * could not start at all opened nothing.
   */
  started?: true;
}

/**
 * The child's variable that carries the path on Windows (B079): never in a command's text, where cmd.exe expands %…%
 * (a folder named Lho%PATH%tákovi, %CMDCMDLINE:~-1%&… ends its quotes and runs a command) and reads & ^ | < > as its own.
 */
export const OPEN_PATH_VAR = "STROM_OPEN_PATH";

/** What Windows' PowerShell says once the shell has it (OpenCommand.confirm). */
export const OPENED = "strom:shell-has-it";

// PowerShell has the shell open it (ShellExecute, as a double-click: a folder in Explorer, a file in its program); the
// path read from the child's environment as it is — .NET's Process.Start takes no wildcard ([ ] in a name) and no
// command line (, in a name, which explorer.exe splits at) — and cleared before, so nothing opened inherits it. Any
// error ends it with 3: PowerShell in ConstrainedLanguage (AppLocker, WDAC) creates no ProcessStartInfo, and then
// explorer.exe opens it instead (windowsExplorer). OPENED said only once the shell has it.
const SHELL_OPEN =
  `$ErrorActionPreference='Stop';try{$i=New-Object System.Diagnostics.ProcessStartInfo;$i.FileName=$env:${OPEN_PATH_VAR};$env:${OPEN_PATH_VAR}=$null;` +
  `$i.UseShellExecute=$true;[void][System.Diagnostics.Process]::Start($i);'${OPENED}'}catch{exit 3}`;

// A .cmd only cmd.exe runs, and the shell starts it as cmd /c "<its path>" — the path in cmd.exe's line again. So cmd.exe
// in a new console window with a fixed line, the path only through its variable: cmd.exe expands a variable once (a %
// in its value stays as it is), inside quotes (& ^ | < > , in the value are text), /v:off (! too), /d (no AutoRun). The
// script clears the variable itself (shortcut.ts). /k: the window stays open when strom ends, as it always did (start
// ran a .cmd as cmd /K). No double quote in PowerShell's text: [char]34.
const CONSOLE_OPEN =
  "$ErrorActionPreference='Stop';try{$i=New-Object System.Diagnostics.ProcessStartInfo;$i.FileName=[Environment]::SystemDirectory+'\\cmd.exe';$q=[char]34;" +
  `$i.Arguments='/d /v:off /s /k '+$q+$q+'%${OPEN_PATH_VAR}%'+$q+$q;$i.UseShellExecute=$true;[void][System.Diagnostics.Process]::Start($i);'${OPENED}'}catch{exit 3}`;

/**
 * explorer.exe with the path as its one argument, in its own quotes — no cmd.exe, no PowerShell, nothing that expands
 * % or ! or reads & as its own; a comma inside the quotes stays in the name. A folder opens in Explorer, a file in its
 * program. Undefined for what cannot be quoted so (a double quote, a control character: no Windows path has them).
 */
export function windowsExplorer(target: string, env: Env | NodeJS.ProcessEnv): OpenCommand | undefined {
  if (!target || /["\p{Cc}]/u.test(target)) return undefined;
  // no backslash before the closing quote (a reading of \" as a quote); a drive's root as C:\.
  let t = target.replace(/[\\/]+$/u, "");
  if (!t) return undefined;
  if (/^[A-Za-z]:$/u.test(t)) t += "\\.";
  const own: NodeJS.ProcessEnv = { ...(env as NodeJS.ProcessEnv) };
  delete own[OPEN_PATH_VAR];
  const root = own.SystemRoot ?? own.SYSTEMROOT ?? own.windir;
  return { command: root ? path.win32.join(root, "explorer.exe") : "explorer.exe", args: [`"${t}"`], env: own, verbatim: true, started: true };
}

/**
 * Windows, without cmd.exe parsing the path: "open" — a folder or a file as a double-click opens it; "console" — a .cmd
 * in a new console window. The path goes in the child's environment alone, never in the program's arguments.
 */
export function windowsOpen(target: string, base: Env | NodeJS.ProcessEnv, how: "open" | "console" = "open"): OpenCommand {
  // a folder or a file: explorer.exe when PowerShell fails; never the handover's .cmd, which explorer.exe would start as
  // cmd /c "<its path>" — the path in cmd.exe's line again
  const fallback = how === "open" ? windowsExplorer(target, base) : undefined;
  return {
    command: "powershell.exe",
    args: ["-NoProfile", "-NonInteractive", "-Command", how === "console" ? CONSOLE_OPEN : SHELL_OPEN],
    env: { ...(base as NodeJS.ProcessEnv), [OPEN_PATH_VAR]: target },
    confirm: OPENED,
    ...(fallback ? { fallback } : {}),
  };
}

/** How this system opens it; undefined when it cannot (Linux without a desktop). */
export function openCommand(target: string, env: Env, platform: NodeJS.Platform = process.platform): OpenCommand | undefined {
  const own = env as NodeJS.ProcessEnv;
  if (platform === "darwin") return { command: "open", args: [target], env: own };
  if (platform === "win32")
    // a link goes to the handler of its scheme directly; a folder or a file through the shell, its path never in a command line
    return /^[a-z][a-z0-9+.-]*:\/\//i.test(target) ? { command: "rundll32.exe", args: ["url.dll,FileProtocolHandler", target], env: own } : windowsOpen(target, env);
  if (!env.DISPLAY && !env.WAYLAND_DISPLAY) return undefined;
  return { command: "xdg-open", args: [target], env: own };
}

/** How long strom waits for the opener to end before it lets it go (its fallback then never runs). */
const FALLBACK_WAIT_MS = 15_000;

/**
 * Start it, its window and errors its own; false when it could not be started at all. Detached, unless its output is
 * to say it opened it (`confirm`: Windows' PowerShell, a child of strom's — what it starts through the shell is not, and
 * outlives strom). With a fallback or a confirm, strom waits for it to end (PowerShell ends as soon as the shell has it)
 * and starts the fallback when it could not start, ended with an error or ended without saying it opened it. `settled`
 * (tests): which one opened it, or undefined when none could.
 */
export function startOpen(c: OpenCommand, settled?: (used: OpenCommand | undefined) => void): boolean {
  let done = false;
  const settle = (used: OpenCommand | undefined) => {
    if (done) return;
    done = true;
    settled?.(used);
  };
  const fallBack = () => {
    if (done) return;
    if (!c.fallback) return settle(undefined);
    done = true;
    if (!startOpen(c.fallback, settled)) settled?.(undefined);
  };
  try {
    const child = spawn(c.command, c.args, {
      detached: !c.confirm,
      stdio: ["ignore", c.confirm ? "pipe" : "ignore", "ignore"],
      windowsHide: true,
      env: c.env,
      ...(c.verbatim ? { windowsVerbatimArguments: true } : {}),
    });
    child.on("error", fallBack);
    if (!c.fallback && !settled && !c.confirm) {
      child.unref();
      return true;
    }
    let said = "";
    child.stdout?.setEncoding("utf8");
    child.stdout?.on("data", (d: string) => {
      if (said.length < 4096) said += d;
    });
    const timer = setTimeout(() => {
      child.stdout?.destroy();
      child.unref();
      settle(c);
    }, FALLBACK_WAIT_MS);
    timer.unref();
    // close: after its end and its output read
    child.on("close", (code) => {
      clearTimeout(timer);
      if ((code === 0 || c.started) && (!c.confirm || said.includes(c.confirm))) settle(c);
      else fallBack();
    });
    return true;
  } catch {
    if (!c.fallback) return false;
    done = true;
    return startOpen(c.fallback, settled);
  }
}

/** Open it for the user; false when this computer cannot (no desktop) or tests ask not to. */
export function openForUser(target: string, env: Env, platform: NodeJS.Platform = process.platform): boolean {
  if (env.STROM_NO_OPEN === "1") return false;
  const c = openCommand(target, env, platform);
  return c ? startOpen(c) : false;
}
