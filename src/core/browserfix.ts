// The one step that would let the agent save itself the images a person saves by hand now (spec 156 U2): worked out by
// the research, shown alike by the bridge (/status browser.fix: the Strom app's note and its card in Now), the menu's
// What waits, doctor, and told to the agent. Only when it would help (K1.1): a task waits for images of an archive only a
// person's browser goes to, where the agent's browser would help (browserhelp.ts bookBrowserArchive: never one by hand
// only, forbidden, refused or "Disallow: /"), and today's setup does not save them itself — else nothing (K1.2: the agent
// saves them, an archive by hand only, no agent chosen, an archive or a research waiting for its agent). One step for
// the agent chosen: Claude Code without Claude in Chrome — install it (install-extension); Claude Code without the
// person's permission "through the browser" — that permission (permit); any agent whose browser strom does not keep —
// Claude Code with Claude in Chrome would save them (other-agent). Codex: nothing at all for now (Milan, 1 December
// 2026: its browser in the terminal saves nothing yet — spec 156 K2.3/K2.4 put off). Never computer use nor a browser
// strom does not watch (K2.6); nothing switched off. Nothing sent anywhere: worked out from the research each time.
//
// The person may hide the app's card (K3.3): kept by the research (.strom/browser-fix.json, the step and its archives),
// so it holds on a phone too, until an archive comes that was not there or the step changes. Read only otherwise.

import fs from "node:fs";
import path from "node:path";
import type { Env } from "./paths.ts";
import type { RecordSet, Repository, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { actsAsArchive } from "./state.ts";
import { bookBrowserArchive, browserState, NO_BROWSER_ADVICE, type BrowserArchive } from "./browserhelp.ts";
import { CLAUDE_IN_CHROME_URL } from "./browser.ts";
import { webUrl, waitPhaseOf } from "./waitkind.ts";
import { parseImageList } from "./media.ts";
import { awaitedMissing } from "./inboxwait.ts";
import { readJsonIfExists, writeFileAtomic } from "./json.ts";
import { ui } from "../cli/ui.ts";
import { PROFILES } from "../agents/profiles.ts";

export type BrowserFixKind = "install-extension" | "permit" | "other-agent";

export interface BrowserFix {
  /** The step: install Claude in Chrome, the permission "through the browser", Claude Code instead of this agent. */
  kind: BrowserFixKind;
  /** install-extension: where the extension is installed from. */
  url?: string;
  /** other-agent: the agent chosen now (its id). */
  agent?: string;
  /** The archives whose images wait (permit: those without the permission). */
  archives: { host: string; title?: string }[];
  /** The images still waiting, and the tasks waiting for them. */
  images: number;
  tasks: number;
  /** What a hide is given back (POST browser/fix {key}): the step and its archives. */
  key: string;
  /** The person hid the card for this step and these archives (K3.3) — the note beside a task stays. */
  dismissed?: true;
}

/** Where the hide is kept: the research's own state, never committed (.strom/). */
export function browserFixFile(root: string): string {
  return path.join(root, ".strom", "browser-fix.json");
}

/** The key of a step and its archives: the same step for the same archives, the same key. */
export function browserFixKey(kind: BrowserFixKind, hosts: string[]): string {
  return `${kind}:${[...new Set(hosts)].sort().join(",")}`;
}

function parseKey(key: string): { kind: string; hosts: string[] } | undefined {
  const i = key.indexOf(":");
  if (i <= 0) return undefined;
  return { kind: key.slice(0, i), hosts: key.slice(i + 1).split(",").filter(Boolean) };
}

/** The hide kept: the step and the archives it was hidden for. */
function readHidden(root: string): { kind: string; hosts: string[] } | undefined {
  try {
    const f = readJsonIfExists<{ kind?: unknown; hosts?: unknown }>(browserFixFile(root));
    if (!f || typeof f.kind !== "string" || !Array.isArray(f.hosts)) return undefined;
    return { kind: f.kind, hosts: f.hosts.filter((h): h is string => typeof h === "string") };
  } catch {
    return undefined;
  }
}

/** Whether a hide covers this step: the same step, and no archive it did not know. */
function hiddenFor(root: string, kind: BrowserFixKind, hosts: string[]): boolean {
  const h = readHidden(root);
  return !!h && h.kind === kind && hosts.every((x) => h.hosts.includes(x));
}

/**
 * Hide the card of the step with this key (the bridge's POST browser/fix {key}); undefined key or "show": shown again.
 * A key that is not a step's: false, nothing written.
 */
export function hideBrowserFix(root: string, key: string | undefined): boolean {
  const file = browserFixFile(root);
  if (key === undefined) {
    fs.rmSync(file, { force: true });
    return true;
  }
  const k = parseKey(key);
  if (!k || !["install-extension", "permit", "other-agent"].includes(k.kind)) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeFileAtomic(file, `${JSON.stringify({ kind: k.kind, hosts: k.hosts, at: new Date().toISOString() }, null, 1)}\n`);
  return true;
}

/** A task waiting for images by hand of an archive where the agent's browser would help, and how many still wait. */
interface Waits {
  task: string;
  archive: BrowserArchive;
  images: number;
}

function waitsOf(tree: Tree, shared: string | undefined): Waits[] {
  const out: Waits[] = [];
  for (const t of tree.list<Task>("task")) {
    if (t.state !== "waiting" || !t.awaits || t.proposal || waitPhaseOf(t) !== "todo") continue;
    const b = tree.get<RecordSet>(t.awaits.recordset);
    const repo = b?.repository ? tree.get<Repository>(b.repository) : undefined;
    const url = webUrl(b?.url) ?? webUrl(repo?.url);
    const a = bookBrowserArchive(tree, url, shared);
    if (!a) continue;
    let images = 0;
    try {
      const asked = parseImageList(t.awaits.images) ?? [];
      images = asked.length ? awaitedMissing(tree, t, asked).length : 0;
    } catch {
      images = parseImageList(t.awaits.images)?.length ?? 0;
    }
    out.push({ task: t.id, archive: a, images });
  }
  return out;
}

/**
 * The step for the research at its root with this agent (spec 156 K1, K2), or undefined where none helps. `shared`: the
 * shared folder (strom's list of archives' terms read from it).
 */
export function browserFix(tree: Tree, env: Env, agent: string | undefined, shared: string | undefined): BrowserFix | undefined {
  if (!agent || NO_BROWSER_ADVICE.includes(agent)) return undefined;
  if (actsAsArchive(tree)) return undefined;
  const waits = waitsOf(tree, shared);
  if (!waits.length) return undefined;
  const s = browserState(env, agent, tree.root);
  let kind: BrowserFixKind;
  let these = waits;
  if (s.state === "agent-without-browser") kind = "other-agent";
  else if (s.state === "no-extension") kind = "install-extension";
  else {
    // ready: the agent saves those it was allowed; the rest wait for the permission
    these = waits.filter((w) => !w.archive.permitted);
    if (!these.length) return undefined;
    kind = "permit";
  }
  const archives = new Map<string, { host: string; title?: string }>();
  for (const w of these) if (!archives.has(w.archive.host)) archives.set(w.archive.host, { host: w.archive.host, ...(w.archive.title ? { title: w.archive.title } : {}) });
  const hosts = [...archives.keys()];
  return {
    kind,
    ...(kind === "install-extension" ? { url: s.url ?? CLAUDE_IN_CHROME_URL } : {}),
    ...(kind === "other-agent" ? { agent } : {}),
    archives: [...archives.values()],
    images: these.reduce((n, w) => n + w.images, 0),
    tasks: new Set(these.map((w) => w.task)).size,
    key: browserFixKey(kind, hosts),
    ...(hiddenFor(tree.root, kind, hosts) ? { dismissed: true as const } : {}),
  };
}

/**
 * The step in the research language, as the terminal says it (What waits, strom status, doctor) — the same as the
 * bridge's browser.fix (spec 156 K3.5): the archives, how many images and tasks wait, the step.
 */
export function browserFixWords(lang: string, fix: BrowserFix): string {
  const archives = fix.archives.map((a) => a.title ?? a.host).join(", ");
  const step =
    fix.kind === "install-extension"
      ? ui(lang, "ui.browser.fix.install", { url: fix.url ?? CLAUDE_IN_CHROME_URL })
      : fix.kind === "permit"
        ? ui(lang, "ui.browser.fix.permit", { archives })
        : ui(lang, "ui.browser.fix.other", { agent: PROFILES[fix.agent ?? ""]?.name ?? fix.agent ?? "" });
  return ui(lang, "ui.browser.fix", { archives, images: fix.images, tasks: fix.tasks, step });
}
