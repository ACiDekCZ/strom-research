// Open a folder, a web address or an installed app the way a double-click
// would: Finder / Explorer / the file manager, the default browser.

import { spawn } from "node:child_process";
import type { Env } from "./paths.ts";

/** What opens it: the program, its arguments and the child's environment — nothing started (tests read it as it is). */
export interface OpenCommand {
  command: string;
  args: string[];
  env: NodeJS.ProcessEnv;
}

/**
 * The child's variable that carries the path on Windows (B079): never in a command's text, where cmd.exe expands %…%
 * (a folder named Lho%PATH%tákovi, %CMDCMDLINE:~-1%&… ends its quotes and runs a command) and reads & ^ | < > as its own.
 */
export const OPEN_PATH_VAR = "STROM_OPEN_PATH";

// PowerShell has the shell open it (ShellExecute, as a double-click: a folder in Explorer, a file in its program); the
// path read from the child's environment as it is — .NET's Process.Start takes no wildcard ([ ] in a name) and no
// command line (, in a name, which explorer.exe splits at) — and cleared before, so nothing opened inherits it.
const SHELL_OPEN =
  `$i=New-Object System.Diagnostics.ProcessStartInfo;$i.FileName=$env:${OPEN_PATH_VAR};$env:${OPEN_PATH_VAR}=$null;` +
  "$i.UseShellExecute=$true;[void][System.Diagnostics.Process]::Start($i)";

// A .cmd only cmd.exe runs, and the shell starts it as cmd /c "<its path>" — the path in cmd.exe's line again. So cmd.exe
// in a new console window with a fixed line, the path only through its variable: cmd.exe expands a variable once (a %
// in its value stays as it is), inside quotes (& ^ | < > , in the value are text), /v:off (! too), /d (no AutoRun). The
// script clears the variable itself (shortcut.ts). No double quote in PowerShell's text: [char]34.
const CONSOLE_OPEN =
  "$i=New-Object System.Diagnostics.ProcessStartInfo;$i.FileName=[Environment]::SystemDirectory+'\\cmd.exe';$q=[char]34;" +
  `$i.Arguments='/d /v:off /s /c '+$q+$q+'%${OPEN_PATH_VAR}%'+$q+$q;$i.UseShellExecute=$true;[void][System.Diagnostics.Process]::Start($i)`;

/**
 * Windows, without cmd.exe parsing the path: "open" — a folder or a file as a double-click opens it; "console" — a .cmd
 * in a new console window. The path goes in the child's environment alone, never in the program's arguments.
 */
export function windowsOpen(target: string, base: Env | NodeJS.ProcessEnv, how: "open" | "console" = "open"): OpenCommand {
  return {
    command: "powershell.exe",
    args: ["-NoProfile", "-NonInteractive", "-Command", how === "console" ? CONSOLE_OPEN : SHELL_OPEN],
    env: { ...(base as NodeJS.ProcessEnv), [OPEN_PATH_VAR]: target },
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

/** Start it detached, its window and errors its own; false when it could not be started at all. */
export function startOpen(c: OpenCommand): boolean {
  try {
    const child = spawn(c.command, c.args, { detached: true, stdio: "ignore", windowsHide: true, env: c.env });
    child.on("error", () => undefined);
    child.unref();
    return true;
  } catch {
    return false;
  }
}

/** Open it for the user; false when this computer cannot (no desktop) or tests ask not to. */
export function openForUser(target: string, env: Env, platform: NodeJS.Platform = process.platform): boolean {
  if (env.STROM_NO_OPEN === "1") return false;
  const c = openCommand(target, env, platform);
  return c ? startOpen(c) : false;
}
