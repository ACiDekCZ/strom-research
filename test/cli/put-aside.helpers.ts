// The research of the tests of what is put aside and tried again by itself (put-aside.test.ts, put-aside-shared.test.ts):
// three tasks at an archive only a browser goes to, one at an archive strom asks itself, a clock that can be moved on.
// Synthetic, no network.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { archiveQuestions } from "../../src/core/archiveasks.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { taskQueue } from "../../src/commands/tasks.ts";
import { appendMetric } from "../../src/core/metrics.ts";
import type { Task } from "../../src/core/model.ts";

export const opts = { skip: !hasGit };
export const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-hleda" };
export const H = 3600_000;
export const SHUT = "www.archiv-lhota.example";
export const OPEN = "katalog.lhota.example";
export const ALL = ["T0001", "T0002", "T0003", "T0004"];

export interface Lab {
  w: World;
  tree: () => Tree;
  task: (id: string) => Task;
  later: (ms: number) => void;
  /** What the person is asked, anywhere: items of What waits, the archives' questions. */
  asked: () => string[];
  queue: () => string[];
}

/** T1–T3: images of an archive only a browser goes to; T4: a book elsewhere. `browser`: the extension is in a browser here. */
export async function lab(o: { browser: boolean }, f: (x: Lab) => Promise<void>): Promise<void> {
  const w = new World();
  let clock = fixedClock();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "archives-test.json");
    fs.writeFileSync(file, JSON.stringify({ archives: [{ host: SHUT, name: "Archiv Lhota", level: "restricted", browserOnly: true, checked: "2026-11-01" }, { host: OPEN, name: "Katalog Lhota", level: "open", checked: "2026-11-01" }] }));
    w.env.STROM_ARCHIVES_FILE = file;
    if (o.browser) extension(w);
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", `https://${SHUT}/kniha/11`]); // B1
    await w.ok(["recordset", "add", "Lhota O 1784–1820", "--url", `https://${SHUT}/kniha/12`]); // B2
    await w.ok(["recordset", "add", "Lhota Z 1784–1820", "--url", `https://${OPEN}/kniha/13`]); // B3
    for (const [n, b] of [[1, "B1"], [2, "B2"], [3, "B1"], [4, "B3"]] as const) await w.ok(["task", "add", `Křest Jana 180${n}`, "--level", "link", "--where", b, "--why", "a", "--done-when", "b", "--anyway"]);
    const tree = () => Tree.open(w.cwd, w.env);
    await f({
      w,
      tree,
      task: (id) => tree().get<Task>(id)!,
      later: (ms) => {
        const at = Date.now() + ms;
        clock.stop();
        clock = fixedClock(at);
        Object.assign(w.env, clock.env);
      },
      asked: () => [...waitingFor(tree()).map((x) => `${x.item.kind} ${x.item.id}`), ...archiveQuestions(tree()).map((q) => `question ${q.host}`)],
      queue: () => taskQueue(tree(), {}).map((t) => t.id).sort(),
    });
  } finally {
    clock.stop();
    w.cleanup();
  }
}

/** The Claude in Chrome extension in a profile of this computer's Chrome: the browser strom keeps. */
export function extension(w: World): void {
  const home = w.env.HOME!;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

/** The agent's browser opened a page in the research. */
export async function opens(w: World, url = "https://lhota-katalog.example.org/"): Promise<void> {
  for (const hook_event_name of ["PreToolUse", "PostToolUse"]) {
    const call = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name, tool_name: "mcp__claude-in-chrome__navigate", tool_input: { url, tabId: 7 }, tool_use_id: "n1" });
    assert.equal((await w.run(["net", "web", "--hook"], { stdin: call, env: AGENT })).code, 0);
  }
}

/** A session of the agent on a task that recorded nothing; its fetch ended so. */
export async function empty(w: World, tree: () => Tree, id: string, run?: Record<string, unknown>): Promise<void> {
  const s = (await w.ok(["session", "start", id, "--json"], { env: AGENT })).json.session.id as string;
  if (run) appendMetric(tree().root, "fetch.jsonl", { at: new Date().toISOString(), cmd: "pages", connector: "lhota", session: s, by: s, ...run });
  await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "znovu"], { env: AGENT });
}

/** A session of strom run whose fetch of the archive ended so, as strom writes it down; nothing recorded. */
export const fetched = (run: Record<string, unknown>) => `
import fs from "node:fs";
fs.mkdirSync(".strom/metrics", { recursive: true });
fs.appendFileSync(".strom/metrics/fetch.jsonl", JSON.stringify({ at: new Date().toISOString(), cmd: "pages", connector: "lhota", session: process.env.STROM_SESSION, ...${JSON.stringify(run)} }) + "\\n");`;
