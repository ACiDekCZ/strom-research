// Platform-aware default locations. Nothing here writes (but a moment's file of reg export, once a process, on
// Windows): it reads existence, the desktop's user dirs and Windows' known Downloads folder; resolution order lives in
// config.ts.

import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { spawnSync } from "node:child_process";

export type Env = Record<string, string | undefined>;

/**
 * An isolated installation (STROM_ISOLATED=1, its installer keeps it in install.json): a second strom beside the
 * person's own, for trying a version — nothing outside its folders: no PATH, no strom-research:// links, nothing
 * taught to the agents.
 */
export function isolated(env: Env): boolean {
  return env.STROM_ISOLATED === "1";
}

/**
 * The tar that unpacks strom's downloads (.tar.gz, and .zip on Windows): on Windows the system's own bsdtar
 * (%SystemRoot%\System32\tar.exe, Windows 10 and later) — with Git's usr\bin first on PATH (strom started from Git
 * Bash, as agents often are) "tar" is GNU tar, which reads C:\… as a remote host and fails (found on Windows); PATH's
 * only where the system has none.
 */
export function tarProgram(env: Env, platform: NodeJS.Platform = process.platform, exists: (file: string) => boolean = fs.existsSync): string {
  if (platform !== "win32") return "tar";
  const own = path.win32.join(env.SystemRoot ?? env.SYSTEMROOT ?? env.windir ?? "C:\\Windows", "System32", "tar.exe");
  return exists(own) ? own : "tar";
}

/** The name of a second installation's own command: strom-<letters and digits>, never strom itself. */
export const COMMAND_NAME = /^strom-[a-z0-9]{1,20}$/;

/**
 * A second strom's own command (STROM_COMMAND, the installer keeps it in install.json: strom-beta): only an isolated
 * installation has one. It has its own links (strom-research-<suffix>://) and its own folder of researches.
 */
export function ownCommand(env: Env): string | undefined {
  const c = env.STROM_COMMAND;
  return isolated(env) && c && COMMAND_NAME.test(c) ? c : undefined;
}

/** What tells a second installation with a command of its own apart: "beta" of strom-beta. */
export function ownSuffix(env: Env): string | undefined {
  return ownCommand(env)?.slice("strom-".length);
}

/** An isolated installation without a command of its own: no links at all (they stay the person's own strom's). */
export function noLinks(env: Env): boolean {
  return isolated(env) && !ownCommand(env);
}

export function userHome(env: Env): string {
  return env.HOME || env.USERPROFILE || os.homedir();
}

/**
 * Directory holding the small user config (the pointer to the Strom home) and the seal keys. On Windows outside AppData
 * (%USERPROFILE%\.config\strom, as ~/.config/strom elsewhere): an app packaged as MSIX (Claude's desktop app) gets
 * every new file of AppData as a private copy of its own, which no strom of a terminal sees — a research had two seal
 * keys, each side's writes "outside strom" to the other (found 2026-10-30). The folder before: core/oldsettings.ts.
 */
export function configDir(env: Env, platform: NodeJS.Platform = process.platform): string {
  if (env.STROM_CONFIG_DIR) return path.resolve(env.STROM_CONFIG_DIR);
  // the profile's own folder (HOME is Git Bash's, which may name another)
  if (platform === "win32") return path.join(env.USERPROFILE || userHome(env), ".config", "strom");
  const xdg = env.XDG_CONFIG_HOME || path.join(userHome(env), ".config");
  return path.join(xdg, "strom");
}

/**
 * A test's own settings folder: an isolated strom (STROM_ISOLATED=1) whose STROM_CONFIG_DIR names a folder that is not
 * the person's own — neither the default of this environment (HOME, XDG_CONFIG_HOME) nor the default of the system's
 * account (its home as the system keeps it: HOME is anything a process sets), nor a link leading to either. A test's
 * stand-ins that let a program past a window of the person (a code written to a file, an answer of a test) hold only
 * here: STROM_ISOLATED alone changes no folder of settings (found by a check of spec 174: a program with the bridge's
 * token started a bridge of its own over the person's settings and paired itself).
 */
export function testSettings(env: Env, platform: NodeJS.Platform = process.platform): boolean {
  if (!isolated(env) || !env.STROM_CONFIG_DIR) return false;
  const same = (p: string): string => {
    let real = path.resolve(p);
    try {
      real = fs.realpathSync.native(real);
    } catch {
      // not there (yet): the path as it is said, its existing parent's real path
      try {
        real = path.join(fs.realpathSync.native(path.dirname(real)), path.basename(real));
      } catch {
        // nothing of it there
      }
    }
    return platform === "darwin" || platform === "win32" ? real.toLowerCase() : real;
  };
  let account: string | undefined;
  try {
    account = os.userInfo().homedir || undefined;
  } catch {
    // an account the system names no home of
  }
  const { STROM_CONFIG_DIR: _own, ...rest } = env;
  const persons = [configDir(rest, platform), ...(account ? [configDir({ HOME: account, USERPROFILE: account }, platform)] : [])].map(same);
  return !persons.includes(same(env.STROM_CONFIG_DIR));
}

/** A folder of the XDG user dirs on Linux (XDG_DOCUMENTS_DIR, XDG_DESKTOP_DIR), if it is set. */
function xdgUserDir(env: Env, key: string): string | undefined {
  const home = userHome(env);
  const fromEnv = env[key];
  if (fromEnv) return fromEnv.replace(/^\$HOME/, home);
  const userDirs = path.join(env.XDG_CONFIG_HOME || path.join(home, ".config"), "user-dirs.dirs");
  try {
    const m = new RegExp(`^${key}="(.+)"$`, "m").exec(fs.readFileSync(userDirs, "utf8"));
    if (m?.[1]) return m[1].replace(/^\$HOME/, home);
  } catch {
    // no user-dirs file
  }
  return undefined;
}

/** The user's documents folder (localized names are resolved by the OS). */
export function documentsDir(env: Env, platform: NodeJS.Platform = process.platform): string {
  if (env.STROM_DOCUMENTS) return path.resolve(expandHome(env.STROM_DOCUMENTS, env));
  const home = userHome(env);
  if (platform === "linux") return (isolated(env) ? undefined : xdgUserDir(env, "XDG_DOCUMENTS_DIR")) ?? path.join(home, "Documents");
  // OneDrive keeps the documents on Windows when it backs them up, as it does the desktop.
  if (platform === "win32") {
    // (an isolated installation: its own HOME only)
    const oneDrive = env.OneDrive && !isolated(env) ? path.join(env.OneDrive, "Documents") : undefined;
    if (oneDrive && fs.existsSync(oneDrive)) return oneDrive;
  }
  return path.join(home, "Documents");
}

/**
 * The folders of the home iCloud keeps on a Mac ("Desktop & Documents Folders" in iCloud Drive): ~/Documents and
 * ~/Desktop, each when it is the very folder iCloud Drive names (~/Library/Mobile Documents/com~apple~CloudDocs/Documents
 * — a link to it or the folder itself, the same folder: the same device and inode), or when it leads into iCloud Drive.
 * A folder of that name in iCloud Drive that is another one (left there when the option was turned off and macOS made
 * new local Documents, or made by hand) is not: nothing of it is the home's. Found on a Mac (K067): a research in
 * ~/Documents kept by iCloud, its files and .git evicted to the cloud ("Optimize Mac Storage") — each git status
 * waited for them, minutes long, nothing said; by its path ~/Documents names no cloud. Only looked at: nothing
 * opened, nothing downloaded.
 */
export function icloudKept(env: Env, platform: NodeJS.Platform = process.platform): string[] {
  if (platform !== "darwin") return [];
  const home = userHome(env);
  const drive = path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs");
  let driveReal: string | undefined;
  try {
    driveReal = fs.realpathSync(drive);
  } catch {
    return []; // no iCloud Drive: nothing it keeps
  }
  return ["Documents", "Desktop"].map((name) => path.join(home, name)).filter((own) => {
    try {
      const real = fs.realpathSync(own);
      if (real === driveReal || real.startsWith(driveReal + path.sep)) return true; // leads into iCloud Drive
      const a = fs.statSync(own, { bigint: true });
      const b = fs.statSync(path.join(drive, path.basename(own)), { bigint: true }); // a link followed
      return a.dev === b.dev && a.ino === b.ino;
    } catch {
      return false;
    }
  });
}

/** A folder inside one iCloud keeps on a Mac (icloudKept): by its path, and by where its links lead. */
export function inIcloudKept(dir: string, env: Env, platform: NodeJS.Platform = process.platform): boolean {
  const kept = icloudKept(env, platform);
  if (!kept.length) return false;
  const real = (p: string) => {
    // the nearest folder that is there, with the rest after it (a research not made yet)
    let at = path.resolve(p);
    const rest: string[] = [];
    for (;;) {
      try {
        return path.join(fs.realpathSync(at), ...rest);
      } catch {
        const up = path.dirname(at);
        if (up === at) return path.resolve(p);
        rest.unshift(path.basename(at));
        at = up;
      }
    }
  };
  const inside = (p: string, root: string) => p === root || p.startsWith(root + path.sep);
  const target = path.resolve(dir);
  const targetReal = real(dir);
  return kept.some((k) => inside(target, k) || inside(targetReal, real(k)));
}

/** The desktop folder (OneDrive keeps it on Windows when it backs the desktop up). */
export function desktopDir(env: Env, platform: NodeJS.Platform = process.platform): string {
  const home = userHome(env);
  if (platform === "linux") return (isolated(env) ? undefined : xdgUserDir(env, "XDG_DESKTOP_DIR")) ?? path.join(home, "Desktop");
  if (platform === "win32") {
    // (an isolated installation: its own HOME only)
    const oneDrive = env.OneDrive && !isolated(env) ? path.join(env.OneDrive, "Desktop") : undefined;
    if (oneDrive && fs.existsSync(oneDrive)) return oneDrive;
  }
  return path.join(home, "Desktop");
}

/** Where the browser saves downloads, and who said so: the person (browser.downloads), the system, else the profile's Downloads. */
export type DownloadsFrom = "setting" | "env" | "system" | "default";

/**
 * The folder a browser saves downloads into by default, and who said so: on Windows the Downloads folder of its known
 * folders (one the person moved — another drive, Properties → Location, a policy — the browser saves there; found on
 * Windows, win139 N1) while it is there, on Linux the desktop's XDG_DOWNLOAD_DIR, else the profile's Downloads (on
 * Windows USERPROFILE's; a browser makes it). An isolated installation: its own HOME only.
 */
export function downloadsFolder(
  env: Env,
  platform: NodeJS.Platform = process.platform,
  known: (env: Env) => string | undefined = windowsDownloads,
  exists: (dir: string) => boolean = isDir,
): { dir: string; from: Exclude<DownloadsFrom, "setting" | "env"> } {
  const home = userHome(env);
  if (platform === "linux" && !isolated(env)) {
    const xdg = xdgUserDir(env, "XDG_DOWNLOAD_DIR");
    if (xdg) return { dir: xdg, from: "system" };
  }
  if (platform === "win32") {
    const moved = isolated(env) ? undefined : known(env);
    if (moved && exists(moved)) return { dir: moved, from: "system" };
    return { dir: path.join(env.USERPROFILE || home, "Downloads"), from: "default" };
  }
  return { dir: path.join(home, "Downloads"), from: "default" };
}

/**
 * The downloads folder, when there is one (strom error leaves its report there): the one a browser saves into
 * (downloadsFolder: on Windows its known folder, else USERPROFILE\Downloads; on Linux XDG_DOWNLOAD_DIR), else on
 * Windows OneDrive's when only that one exists (never asked of PowerShell), else ~/Downloads. None that exists:
 * undefined (the caller takes the current folder).
 */
export function downloadsDir(
  env: Env,
  platform: NodeJS.Platform = process.platform,
  exists: (dir: string) => boolean = isDir,
  known: (env: Env) => string | undefined = windowsDownloads,
): string | undefined {
  const tried = [downloadsFolder(env, platform, known, exists).dir];
  if (platform === "win32" && env.OneDrive && !isolated(env)) tried.push(path.join(env.OneDrive, "Downloads"));
  tried.push(path.join(userHome(env), "Downloads"));
  return tried.find((d) => exists(d));
}

/** Windows' known folder Downloads (FOLDERID_Downloads): its value's name in User Shell Folders. */
export const DOWNLOADS_FOLDER_ID = "{374DE290-123F-4565-9164-39C4925E467B}";
const SHELL_FOLDERS_KEY = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders";

/**
 * A value of a key as `reg export` writes it (Windows Registry Editor 5.00, its text): a string ("…", its \\ and \"
 * unescaped) or an expandable string (hex(2): its bytes UTF-16LE; a line continued with \ at its end). Its name compared
 * without case, as Windows does. Any other kind, or none: undefined.
 */
export function regExportValue(text: string, name: string): string | undefined {
  const joined = text.replace(/^\uFEFF/u, "").replace(/\\\r?\n[ \t]*/gu, "");
  const head = `"${name.replace(/[\\"]/gu, (c) => `\\${c}`)}"=`.toLowerCase();
  for (const line of joined.split(/\r?\n/u)) {
    if (!line.toLowerCase().startsWith(head)) continue;
    const data = line.slice(head.length).trim();
    const sz = /^"((?:[^"\\]|\\.)*)"$/u.exec(data);
    if (sz) return sz[1]!.replace(/\\(.)/gu, "$1");
    const hex = /^hex\(2\):((?:[0-9a-f]{2},?)*)$/iu.exec(data);
    if (!hex) return undefined;
    const bytes = Buffer.from(hex[1]!.split(",").filter(Boolean).map((b) => parseInt(b, 16)));
    return bytes.toString("utf16le").replace(/\0+$/u, "");
  }
  return undefined;
}

/**
 * A REG_EXPAND_SZ's %NAME% from the environment (its names without case, as Windows has them). A name the environment
 * has not: undefined — never a folder guessed.
 */
export function expandWindowsVars(value: string, env: Env): string | undefined {
  const byName = new Map<string, string>();
  for (const [k, v] of Object.entries(env)) if (v !== undefined) byName.set(k.toUpperCase(), v);
  let unknown = false;
  const out = value.replace(/%([^%]+)%/gu, (all, name: string) => {
    const v = byName.get(name.toUpperCase());
    if (v === undefined) unknown = true;
    return v ?? all;
  });
  return unknown ? undefined : out;
}

/**
 * The Downloads folder of Windows' known folders, as a `reg export` of User Shell Folders says it: expanded, with its
 * drive (or a network share) — else undefined (strom goes on with USERPROFILE\Downloads).
 */
export function knownDownloadsOf(regExport: string, env: Env): string | undefined {
  const raw = regExportValue(regExport, DOWNLOADS_FOLDER_ID)?.trim();
  const dir = raw ? expandWindowsVars(raw, env) : undefined;
  return dir && /^(?:[\p{L}]:[\\/]|\\\\[^\\/])/u.test(dir) ? path.win32.normalize(dir) : undefined;
}

/** User Shell Folders as reg export wrote it, read once a process (null: it could not be read). */
let shellFolders: string | null | undefined;

/**
 * The Downloads folder Windows names (knownDownloadsOf), of the registry read once a process with `reg export` — its
 * file is UTF-16; `reg query` prints in the console's code page, which loses the letters of a folder named in another
 * script. Only for the profile strom runs as: a test's or a guard's own USERPROFILE never takes the person's folder.
 * Anything failing: undefined, nothing said.
 */
export function windowsDownloads(env: Env, read: () => string | undefined = readShellFolders): string | undefined {
  if (!ownProfile(env)) return undefined;
  if (shellFolders === undefined) shellFolders = read() ?? null;
  return shellFolders === null ? undefined : knownDownloadsOf(shellFolders, env);
}

/** Is USERPROFILE (when set) the profile of the user strom runs as? */
function ownProfile(env: Env): boolean {
  try {
    const own = os.userInfo().homedir;
    return !env.USERPROFILE || path.win32.resolve(env.USERPROFILE).toLowerCase() === path.win32.resolve(own).toLowerCase();
  } catch {
    return false;
  }
}

/** User Shell Folders of the registry, as reg export writes it (into a folder of its own a moment, then removed). */
function readShellFolders(): string | undefined {
  if (process.platform !== "win32") return undefined;
  let dir: string | undefined;
  try {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-reg-"));
    const file = path.join(dir, "folders.reg");
    const reg = path.win32.join(process.env.SystemRoot ?? process.env.windir ?? "C:\\Windows", "System32", "reg.exe");
    const r = spawnSync(reg, ["export", SHELL_FOLDERS_KEY, file, "/y"], { stdio: "ignore", windowsHide: true, timeout: 10_000 });
    if (r.status !== 0) return undefined;
    return fs.readFileSync(file).toString("utf16le");
  } catch {
    return undefined;
  } finally {
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
}

function isDir(dir: string): boolean {
  try {
    return fs.statSync(dir).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Suggested Strom home: <Documents>/Strom. A second installation never the person's own: with a command of its own
 * <Documents>/Strom <suffix> ("Strom beta"), else a folder inside its own settings folder (STROM_CONFIG_DIR) —
 * never inside the program's folder, which strom uninstall takes away (found 2026-10-07: the research and its
 * backups went with it); the settings folder stays, and so does the research in it. Named "Strom research".
 * (Isolated installations set up before keep the home their settings name: nothing is moved.)
 */
export function defaultHome(env: Env, platform: NodeJS.Platform = process.platform): string {
  if (!isolated(env)) return path.join(homeParent(env, platform), "Strom");
  const suffix = ownSuffix(env);
  if (suffix) return path.join(homeParent(env, platform), `Strom ${suffix}`);
  return path.join(configDir(env, platform), ISOLATED_HOME);
}

/**
 * Where the suggested research folder goes: the documents — on a Mac whose documents iCloud keeps, the home folder
 * instead (~/Strom: iCloud evicts files to the cloud and strom waits for each, K067). Documents named
 * (STROM_DOCUMENTS) are taken as they are.
 */
function homeParent(env: Env, platform: NodeJS.Platform): string {
  return !env.STROM_DOCUMENTS && documentsInIcloud(env, platform) ? userHome(env) : documentsDir(env, platform);
}

/** On a Mac: the documents folder is one iCloud keeps (Desktop & Documents Folders). */
export function documentsInIcloud(env: Env, platform: NodeJS.Platform = process.platform): boolean {
  return platform === "darwin" && inIcloudKept(documentsDir(env, platform), env, platform);
}

/** The research folder of an isolated installation without a command of its own, inside its settings folder. */
export const ISOLATED_HOME = "Strom research";

/** Expand a leading "~" so users and agents can pass "~/Documents/Strom". */
export function expandHome(p: string, env: Env): string {
  if (p === "~") return userHome(env);
  if (p.startsWith("~/") || p.startsWith("~\\")) return path.join(userHome(env), p.slice(2));
  return p;
}

/** Show paths inside the user's home as "~/..." to keep output short. */
export function displayPath(p: string, env: Env): string {
  const home = userHome(env);
  if (p === home) return "~";
  if (p.startsWith(home + path.sep)) return "~" + path.sep + p.slice(home.length + 1);
  return p;
}

/**
 * Whether a research's id may name its seal key's file (<config>/keys/<id>.key): strom gives a UUID, a strom.json made
 * elsewhere may hold anything — a path in it would lead strom to another file of this computer.
 */
export function treeIdOk(id: unknown): id is string {
  return typeof id === "string" && id !== "" && id !== "." && id !== ".." && id.length <= 200 && !/[\\/:\p{Cc}]/u.test(id);
}
