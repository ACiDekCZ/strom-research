// A session strom started without the browser (claude --no-chrome: nothing of its task needed it) meets an archive whose
// way is the browser — strom's own way there met its robots.txt or its check in the middle of it, or the work led to a
// book of another archive (spec 205, finding N1). The person has nothing to do about it: the task goes to the next
// session, which strom starts with the browser. So:
//
//   · strom tells the agents it starts whether they have the browser (STROM_SESSION_BROWSER, Claude Code only: strom
//     run and strom chat); not told — an agent started another way — the advice is the usual one;
//   · what the agent is told there is to hand the task over (strom session close --continue); that it was is noted
//     beside the research (.strom/browser-next/<T…>.json: the archive's host and the session that met it — never data/)
//     and the task's next session gets the browser (core/connector.ts agentBrowser, sessionBrowser), as long as the
//     archive's way is still the browser — the note alone opens no archive and no site;
//   · once only: a session that has no browser either, after one handed the task over for the same archive, waits for
//     the person's browser as before (strom task wait T… --browser none) — never a round of sessions without an end.

import fs from "node:fs";
import path from "node:path";
import type { Env } from "./paths.ts";
import { UsageError } from "./errors.ts";
import { writeInto } from "./inside.ts";

/** Set by strom for an agent it starts: "on" with the browser, "off" without it. */
export const SESSION_BROWSER_ENV = "STROM_SESSION_BROWSER";

/** Strom started this agent without the browser. */
export const sessionWithoutBrowser = (env: Env): boolean => env[SESSION_BROWSER_ENV] === "off";

/** A note older than this is none (30 days): the next session that meets the archive hands over anew. */
const NOTE_KEEP_MS = 30 * 24 * 3600_000;
/** The note of a conversation that works on no task. */
const NO_TASK = "conversation";

/** The archives' hosts a task needs the browser for, each with the session (or conversation) that met it. */
export interface BrowserNext {
  task: string;
  hosts: Record<string, { by: string; at: string }>;
}

const notesDir = (root: string): string => path.join(root, ".strom", "browser-next");
const noteFile = (root: string, task: string): string => path.join(notesDir(root), `${task}.json`);

/** Whose the note is: a run's session, else the conversation. */
const by = (env: Env): string => env.STROM_SESSION ?? env.STROM_WORKER ?? "";
const taskKey = (task: string | undefined): string => (task && /^T\d+$/.test(task) ? task : NO_TASK);

function readNote(file: string, now: number): BrowserNext | undefined {
  try {
    const j = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<BrowserNext>;
    if (typeof j.task !== "string" || !j.hosts || typeof j.hosts !== "object") return undefined;
    const hosts = Object.fromEntries(Object.entries(j.hosts).filter(([, v]) => v && typeof v.by === "string" && typeof v.at === "string" && now - Date.parse(v.at) < NOTE_KEEP_MS));
    return Object.keys(hosts).length ? { task: j.task, hosts } : undefined;
  } catch {
    return undefined;
  }
}

/** What a task's earlier sessions without the browser met: the hosts it needs the browser for. */
export function browserNext(root: string, task: string, now = Date.now()): BrowserNext | undefined {
  return readNote(noteFile(root, taskKey(task)), now);
}

/** Every host noted in a research, whatever task (a conversation's too). */
export function browserNextHosts(root: string, now = Date.now()): string[] {
  try {
    const all = fs.readdirSync(notesDir(root)).filter((f) => f.endsWith(".json"));
    return [...new Set(all.flatMap((f) => Object.keys(readNote(path.join(notesDir(root), f), now)?.hosts ?? {})))];
  } catch {
    return [];
  }
}

/** The task is done with: its note goes. */
export function clearBrowserNext(root: string, task: string): void {
  fs.rmSync(noteFile(root, taskKey(task)), { force: true });
}

/**
 * This session has no browser and an archive's way is the browser: "next" — noted, the next session has it; "again" —
 * a session before this one handed the task over for the same archive and this one has none either: the person's
 * browser is waited for. Undefined: strom did not start this session without the browser (or nothing could be noted).
 */
export function browserInNext(env: Env, root: string | undefined, host: string, task?: string): "next" | "again" | undefined {
  if (!sessionWithoutBrowser(env) || !root) return undefined;
  const me = by(env);
  if (!me) return undefined;
  const key = taskKey(task);
  const had = browserNext(root, key);
  const known = had?.hosts[host];
  if (known) return known.by === me ? "next" : "again";
  try {
    const file = noteFile(root, key);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    const note: BrowserNext = { task: key, hosts: { ...had?.hosts, [host]: { by: me, at: new Date().toISOString() } } };
    writeInto(tmp, JSON.stringify(note) + "\n");
    fs.renameSync(tmp, file);
    return "next";
  } catch {
    // not noted: the next session might have none either — the usual advice
    return undefined;
  }
}

/** What the agent does about it, in its own words (English). */
export function browserNextSaid(x: "next" | "again", name: string, env: Env, task?: string): { said: string; hint: string } {
  const run = !!env.STROM_SESSION;
  const t = task && task !== "T…" ? task : undefined;
  if (x === "again")
    return {
      said: `${name}: only through the browser, and this session has none, nor had the one before it that handed the work over`,
      hint: `strom task wait ${t ?? "T…"} --browser none — put aside and tried again by itself, at once when the agent's browser opens a page here`,
    };
  return {
    said: `${name}: only through the browser, and this session was started without it — nothing for the person to do: ${run ? "the task's next session has the browser" : "the next conversation (strom chat) or run has the browser"}`,
    hint: `do what else the task needs first, then hand it over: strom session close --continue --summary "…" --next "through the browser at ${name}: <what>"${run ? "" : " — and tell the user once that a new conversation goes on there; other work goes on here"}. No strom task wait for it, nothing by the person's hand`,
  };
}

/** The refusal of what needs the browser in a session without it (strom media save, a fetch through the browser). */
export function noBrowserHere(env: Env, root: string | undefined, host: string, name: string, task?: string): UsageError | undefined {
  const next = browserInNext(env, root, host, task);
  if (!next) return undefined;
  const x = browserNextSaid(next, name, env, task);
  return new UsageError(x.said, { hint: x.hint, code: next === "next" ? "browser.next-session" : "browser.none-again" });
}
