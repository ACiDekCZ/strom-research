// Hooks: the user's programs told of what was saved into a research. After
// every commit of a research, strom starts each hook the user turned on
// (`strom hook on <name>`) in the background — never waiting for it, never
// failing because of it — with the operations that commit saved: a person
// added, a fact, a task done, a session closed… A hook filters them
// (`events` in hook.json, or itself), may read more through strom (`strom
// person card P0002`) and does with it what the user wants: a message to
// their phone, a log, a backup.
//
// A hook is a folder in the plugins folder, <shared>/plugins/hooks/<name>/,
// with hook.json ({"interface": 1, "command": [...], "events": [...]}) and its
// program (interface: assets/plugins/hooks/README.md, copied next to the
// hooks). The event comes as one JSON document on the program's stdin; what it
// prints goes to hook.log in its folder. A hook runs only when the user turned
// it on — a folder an agent put there does nothing by itself — and only as it
// was then (N4): `strom hook on` keeps the fingerprint of what runs (hookPrint)
// in strom's settings, which no agent's sandbox writes, while the hook's folder
// is one it does. Changed since: not started, said with the command that turns
// it on again.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { StromError, UsageError } from "./errors.ts";
import type { Env } from "./paths.ts";
import { Settings, type UserConfig } from "./config.ts";
import { NAME_RE, pluginsDir } from "./connector.ts";
import { readAsset } from "./assets.ts";
import { openInto, writeInto } from "./inside.ts";

export const HOOK_INTERFACE = 1;
const MANIFEST = "hook.json";
/** How long `strom hook test` waits for a hook. */
const DEFAULT_TIMEOUT_S = 60;
/** Event files older than this are cleared away (a hook reads its own at once). */
const KEEP_MS = 24 * 3600_000;
/** The hook's output, appended; cut to its last part when it grows past this. */
const LOG_MAX = 1024 * 1024;

export interface HookManifest {
  interface: number;
  /** What the user sees, e.g. "Telegram". */
  title?: string;
  /** The program and its arguments, run in the hook's folder; "node" is strom's own Node. */
  command: string[];
  /** Which operations it wants: "person.add", "person.*", "*" (default: all). */
  events?: string[];
  /** Seconds `strom hook test` waits for it (default 60). */
  timeout?: number;
  /** Files or folders of its own it writes as it works, left out of its fingerprint (besides data as state.json). */
  state?: string[];
}

export interface Hook {
  name: string;
  dir: string;
  manifest: HookManifest;
}

/** One saved operation, as a hook gets it. */
export interface HookEvent {
  /** What was done: person.add, event.add (a fact), family.child, task.done, session.close… */
  op: string;
  /** The records it concerns: P0002, E0014, T0005… */
  targets: string[];
  /** One line, as the history shows it: "+P0002 Frank /Johnson/ …". */
  summary: string;
  at: string;
  /** Who: a session (N0004) or the user. */
  by: string;
  reason?: string;
}

/** What a hook gets on stdin: one commit of one research. */
export interface HookPayload {
  interface: number;
  hook: string;
  tree: { name: string; id: string; root: string; lang: string };
  /** The commit that saved it. */
  commit: string;
  at: string;
  events: HookEvent[];
}

export function hooksDir(shared: string): string {
  return path.join(pluginsDir(shared), "hooks");
}

/** The hooks folder with its interface (refreshed). */
export function ensureHooksDir(shared: string): string {
  const dir = hooksDir(shared);
  try {
    fs.mkdirSync(dir, { recursive: true });
    const text = readAsset("plugins", "hooks", "README.md");
    const file = path.join(dir, "README.md");
    let old: string | undefined;
    try {
      old = fs.readFileSync(file, "utf8");
    } catch {
      old = undefined;
    }
    if (text !== undefined && old !== text) writeInto(file, text);
  } catch (err) {
    if (!["EACCES", "EPERM", "EROFS"].includes((err as NodeJS.ErrnoException)?.code ?? "")) throw err;
  }
  return dir;
}

export function listHooks(shared: string): Hook[] {
  let names: string[] = [];
  try {
    names = fs
      .readdirSync(hooksDir(shared), { withFileTypes: true })
      .filter((d) => d.isDirectory() && NAME_RE.test(d.name))
      .map((d) => d.name);
  } catch {
    return [];
  }
  const out: Hook[] = [];
  for (const name of names.sort()) {
    try {
      out.push(loadHook(shared, name));
    } catch {
      // not a hook (yet): `strom hook test <name>` says why
    }
  }
  return out;
}

export function loadHook(shared: string, name: string): Hook {
  if (!NAME_RE.test(name)) throw new UsageError(`invalid hook name "${name}"`, { hint: "lowercase letters, digits and dashes, e.g. telegram" });
  const dir = path.join(hooksDir(shared), name);
  const file = path.join(dir, MANIFEST);
  if (!fs.existsSync(file)) throw new StromError(`no hook "${name}" (no ${file})`, { hint: `the hooks here: strom hook list — a hook is a folder in ${hooksDir(shared)} with ${MANIFEST}` });
  let m: HookManifest;
  try {
    m = JSON.parse(fs.readFileSync(file, "utf8")) as HookManifest;
  } catch (err) {
    throw new StromError(`hook "${name}": ${MANIFEST} is not valid JSON (${(err as Error).message})`);
  }
  if (m.interface !== HOOK_INTERFACE)
    throw new StromError(`hook "${name}" is for interface ${m.interface}, this strom knows ${HOOK_INTERFACE}`, {
      hint: m.interface > HOOK_INTERFACE ? "update strom: strom update" : `see ${path.join(hooksDir(shared), "README.md")}`,
    });
  if (!Array.isArray(m.command) || !m.command.length || !m.command.every((c) => typeof c === "string" && c))
    throw new StromError(`hook "${name}": "command" must be a list of strings, e.g. ["node", "hook.ts"]`);
  if (m.events !== undefined && (!Array.isArray(m.events) || !m.events.every((e) => typeof e === "string" && e)))
    throw new StromError(`hook "${name}": "events" must be a list like ["person.add", "session.*"]`);
  if (m.state !== undefined && (!Array.isArray(m.state) || !m.state.every((f) => typeof f === "string" && f)))
    throw new StromError(`hook "${name}": "state" must be a list of files it writes, like ["seen.dat"]`);
  return { name, dir, manifest: m };
}

/** What strom itself keeps in a hook's folder, and what never runs. */
const NOT_THE_HOOK = new Set([".events", "hook.log", ".git", ".DS_Store", "Thumbs.db", "desktop.ini"]);
/** Files of data: what a hook writes as it works (state.json, a log) changes without its being another hook. */
const DATA_RE = /\.(?:json|jsonl|ndjson|log|txt|csv|tsv|md|db|sqlite3?|db-(?:wal|shm|journal)|sqlite3?-(?:wal|shm|journal)|lock|pid|tmp|bak|jpe?g|png)$/iu;
/** …but these say what runs or how, whatever their ending. */
const SETS_RE = /^(?:hook|package|package-lock|composer|deno)\.json$|^\.|config|settings|options|secret|credential/iu;

/** Is this file of a hook's folder a part of what runs: its program, its manifest, its settings? */
export function ofTheHook(name: string): boolean {
  return SETS_RE.test(name) || !DATA_RE.test(name);
}

/**
 * The fingerprint of what a hook runs: every file of its folder but the data it writes (ofTheHook; `state` in hook.json
 * names more of those), and the files its command names elsewhere in the shared folder. A link by where it leads and by
 * what is there, for as long as that is in the shared folder: anything outside is out of an agent's reach.
 */
export function hookPrint(hook: Hook, shared: string): string {
  const real = (p: string) => {
    try {
      return fs.realpathSync.native(p);
    } catch {
      return undefined;
    }
  };
  const home = real(shared) ?? path.resolve(shared);
  const within = (p: string) => {
    const rel = path.relative(home, p);
    return rel !== "" && rel.split(path.sep)[0] !== ".." && !path.isAbsolute(rel);
  };
  const own = new Set((hook.manifest.state ?? []).map((f) => path.normalize(f)));
  const sum = crypto.createHash("sha256");
  const add = (...parts: (string | Buffer)[]) => {
    for (const p of parts) sum.update(`${Buffer.byteLength(p)}:`).update(p);
  };
  const seen = new Set<string>();
  const file = (at: string, as: string) => add("file", as, fs.readFileSync(at));
  const folder = (dir: string, as: string) => {
    const here = real(dir);
    if (!here || seen.has(here)) return;
    seen.add(here);
    for (const name of fs.readdirSync(dir).sort()) {
      const rel = as ? path.join(as, name) : name;
      if (NOT_THE_HOOK.has(name) || own.has(rel)) continue;
      const at = path.join(dir, name);
      const link = fs.lstatSync(at).isSymbolicLink();
      const to = link ? real(at) : at;
      if (link) add("link", rel, fs.readlinkSync(at));
      if (!to || (link && !within(to))) continue;
      const st = fs.statSync(to);
      if (st.isDirectory()) folder(at, rel);
      else if (st.isFile() && ofTheHook(name)) file(at, rel);
    }
  };
  // (its manifest and a file its command names are what runs, whatever `state` says)
  file(path.join(hook.dir, MANIFEST), MANIFEST);
  for (const word of hook.manifest.command) {
    const at = path.resolve(hook.dir, word);
    const to = real(at);
    if (to && within(to) && fs.statSync(to).isFile()) file(to, word);
  }
  folder(hook.dir, "");
  return sum.digest("hex");
}

/** A hook as it stands: turned on and the same as then, changed since, turned on by a strom that kept no fingerprint, off. */
export type HookState = "on" | "changed" | "unpinned" | "off";

export function hookState(config: UserConfig, hook: Hook, shared: string): HookState {
  if (!config.hooks?.includes(hook.name)) return "off";
  const pin = config.hookPins?.[hook.name];
  if (!pin) return "unpinned";
  try {
    return pin.print === hookPrint(hook, shared) ? "on" : "changed";
  } catch {
    return "changed"; // a file of it that cannot be read: not what was turned on
  }
}

/** The fingerprint a hook is let run by kept in the settings (as `config` has it, the caller saves). */
export function pinHook(config: UserConfig, name: string, print: string | undefined): void {
  const pins = { ...config.hookPins };
  if (print) pins[name] = { print };
  else delete pins[name];
  config.hookPins = Object.keys(pins).length ? pins : undefined;
}

/**
 * The hooks turned on before strom kept fingerprints: taken as they are now, once — they run on as before. Settings
 * that cannot be written now (a strom in an agent's sandbox): the next time.
 */
export function takeOverHooks(env: Env, shared: string): void {
  const settings = new Settings(env, {});
  const config = settings.config;
  let any = false;
  for (const name of config.hooks ?? []) {
    if (config.hookPins?.[name]) continue;
    try {
      pinHook(config, name, hookPrint(loadHook(shared, name), shared));
      any = true;
    } catch {
      // gone or broken: nothing to run
    }
  }
  if (any) settings.save();
}

/** A changed hook said once for each change (an agent's command after command: once is enough); true: not said yet. */
export function saidChanged(env: Env, hook: Hook, shared: string): boolean {
  try {
    const settings = new Settings(env, {});
    const pin = settings.config.hookPins?.[hook.name];
    const now = hookPrint(hook, shared);
    if (!pin || pin.said === now) return false;
    settings.config.hookPins = { ...settings.config.hookPins, [hook.name]: { ...pin, said: now } };
    settings.save();
  } catch {
    // said again the next time
  }
  return true;
}

/** Does the hook want this operation? "*" all, "person.*" a kind, "person.add" one. */
export function wants(m: HookManifest, op: string): boolean {
  return (m.events ?? ["*"]).some((p) => p === "*" || p === op || (p.endsWith(".*") && op.startsWith(p.slice(0, -1))));
}

/** The operations of a commit the hook wants, or none. */
export function forHook(hook: Hook, events: HookEvent[]): HookEvent[] {
  return events.filter((e) => wants(hook.manifest, e.op));
}

function program(hook: Hook): { cmd: string; args: string[] } {
  const [cmd, ...args] = hook.manifest.command;
  return { cmd: cmd === "node" ? process.execPath : cmd!, args };
}

function hookEnv(env: Env, hook: Hook, payload: HookPayload, file: string): NodeJS.ProcessEnv {
  return {
    ...(env as NodeJS.ProcessEnv),
    STROM_HOOK: hook.name,
    STROM_TREE: payload.tree.root,
    STROM_LANG: payload.tree.lang,
    STROM_EVENT_FILE: file,
    // what it runs of strom reads the research the event came from, as the user would
    STROM_NONINTERACTIVE: "1",
    // (Python's compiled files beside the program would change what runs, by the hook's own running)
    PYTHONDONTWRITEBYTECODE: "1",
  };
}

/** A link where strom writes in a hook's folder (which an agent's sandbox writes) is taken away, never written through. */
function noLink(at: string): string {
  try {
    if (fs.lstatSync(at).isSymbolicLink()) fs.rmSync(at, { force: true });
  } catch {
    // nothing there yet
  }
  return at;
}

/** The event as a file (the hook's stdin, and STROM_EVENT_FILE); old ones are cleared away. */
function eventFile(hook: Hook, payload: HookPayload): string {
  const dir = noLink(path.join(hook.dir, ".events"));
  fs.mkdirSync(dir, { recursive: true });
  try {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      if (Date.now() - fs.statSync(p).mtimeMs > KEEP_MS) fs.rmSync(p, { force: true });
    }
  } catch {
    // another process cleared it
  }
  const file = path.join(dir, `${payload.at.replace(/[:.]/g, "-")}-${process.pid}-${Math.random().toString(36).slice(2, 8)}.json`);
  writeInto(file, JSON.stringify(payload, null, 2) + "\n");
  return file;
}

/** Its log, cut to its last part when it has grown too big. */
function logFd(hook: Hook): number {
  const file = noLink(path.join(hook.dir, "hook.log"));
  try {
    if (fs.statSync(file).size > LOG_MAX) {
      const tail = fs.readFileSync(file).subarray(-LOG_MAX / 2);
      writeInto(file, tail);
    }
  } catch {
    // no log yet
  }
  return openInto(file, "a");
}

/**
 * Tell the hooks the user turned on what a commit saved — in the background: strom neither waits for them nor
 * fails because of them. A hook's own writes (it may run strom) tell no hook again. One changed since the user turned
 * it on is not started; those that would have been are returned, for the caller to say.
 */
export function fireHooks(shared: string | undefined, config: UserConfig, env: Env, payload: Omit<HookPayload, "hook">): Hook[] {
  const names = config.hooks;
  const held: Hook[] = [];
  // (nor by a strom a readers' relay started: core/relay.ts RELAYED_ENV)
  if (!shared || !names?.length || !payload.events.length || env.STROM_HOOK || env.STROM_RELAYED) return held;
  for (const name of names) {
    try {
      const hook = loadHook(shared, name);
      const events = forHook(hook, payload.events);
      if (!events.length) continue;
      if (hookState(config, hook, shared) === "changed") {
        held.push(hook);
        continue;
      }
      const full: HookPayload = { ...payload, hook: name, events };
      const file = eventFile(hook, full);
      let input: number | undefined;
      let log: number | undefined;
      try {
        input = fs.openSync(file, "r");
        log = logFd(hook);
        const { cmd, args } = program(hook);
        const child = spawn(cmd, args, { cwd: hook.dir, env: hookEnv(env, hook, full, file), stdio: [input, log, log], detached: true, windowsHide: true });
        child.on("error", () => undefined);
        child.unref();
      } finally {
        // the child has its own copies; ours are closed whatever happened
        for (const fd of [input, log]) if (fd !== undefined) fs.closeSync(fd);
      }
    } catch {
      // a hook that is gone or broken never stops the research: strom hook test <name> says why
    }
  }
  return held;
}

/** Run a hook now and wait for it (strom hook test): what it printed and how it ended. */
export function runHookNow(hook: Hook, env: Env, payload: HookPayload): { status: number | null; output: string; error?: string } {
  const file = eventFile(hook, payload);
  const { cmd, args } = program(hook);
  const r = spawnSync(cmd, args, {
    cwd: hook.dir,
    env: hookEnv(env, hook, payload, file),
    input: fs.readFileSync(file),
    encoding: "utf8",
    timeout: (hook.manifest.timeout ?? DEFAULT_TIMEOUT_S) * 1000,
    windowsHide: true,
  });
  const output = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  if (r.error) return { status: null, output, error: (r.error as NodeJS.ErrnoException).code === "ETIMEDOUT" ? `no end within ${hook.manifest.timeout ?? DEFAULT_TIMEOUT_S} s` : r.error.message };
  return { status: r.status, output };
}
