// The research of the tests of images the agent's browser was to save and did not (save-postponed.test.ts,
// save-later-by-hand.test.ts): one book of an archive only the browser goes to, one task on it, a clock that can be
// moved on, and the agent's sessions on it. Synthetic, no network.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { SETTLE_MS } from "../../src/core/inboxwait.ts";
import { waitFileBase } from "../../src/core/browser.ts";
import { grantWay, loadArchives } from "../../src/core/terms.ts";
import { archiveQuestions } from "../../src/core/archiveasks.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { taskQueue, waitingLines } from "../../src/commands/tasks.ts";
import type { Task } from "../../src/core/model.ts";

export const opts = { skip: !hasGit };
export const H = 3600_000;
export const MIN = 60_000;
export const HOST = "www.archiv-lhota.example";
export const PAGE = (n: number | string) => `https://${HOST}/kniha/11?snimek=${n}`;
export const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-ukládá", STROM_DOWNLOAD_WAIT_MS: "0" };
/** Two scans: the same content twice is one image. */
export const scan = (n: number) => path.join(import.meta.dirname, "..", "fixtures", "images", n % 2 ? "grey.jpg" : "base420.jpg");

export type Save = { n: number; task: string; at: number; answer?: { saved: boolean; said?: string; at: number }; held?: boolean; taken?: number };

/**
 * A research with one book of an archive only the browser goes to, one task on it, on a clock that can be moved on.
 * `from`: where the clock begins — an operation's time never goes back in one process, so a test that compares one with
 * a session's own time begins after where the others got.
 */
export async function lab(f: (x: {
  w: World;
  tree: () => Tree;
  task: () => Task;
  /** The clock moved on. */
  later: (ms: number) => void;
  /** One session of the agent on T1: its images given to the browser, `between`, the session over. */
  tries: (images?: string, between?: () => void | Promise<void>) => Promise<string>;
  saves: (change: (r: Save) => Save) => void;
  /** What its scripts said: saved — and no file came. */
  heldBack: () => void;
  came: (n: number) => void;
  /** What the person is asked or told to do about T1, anywhere. */
  persons: () => string[];
  queued: () => boolean;
}) => Promise<void>, from?: number): Promise<void> {
  const w = new World();
  let clock = fixedClock(from);
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "archives-test.json");
    fs.writeFileSync(file, JSON.stringify({ archives: [{ host: HOST, name: "Archiv Lhota", level: "restricted", browserOnly: true, checked: "2026-11-01" }] }));
    w.env.STROM_ARCHIVES_FILE = file;
    assert.ok(grantWay(w.env, [HOST], "browser", { by: "terminal" }));
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", PAGE(1)]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    const records = path.join(w.cwd, ".strom", "browser-saves.json");
    const tree = () => Tree.open(w.cwd, w.env);
    const task = () => tree().get<Task>("T0001")!;
    const saves = (change: (r: Save) => Save) => fs.writeFileSync(records, JSON.stringify((readJsonFile(records) as unknown as Save[]).map(change)));
    await f({
      w,
      tree,
      task,
      later: (ms) => {
        const at = Date.now() + ms;
        clock.stop();
        clock = fixedClock(at);
        Object.assign(w.env, clock.env);
      },
      tries: async (images = "5", between) => {
        await w.ok(["session", "start", "T1"], { env: AGENT });
        await w.ok(["media", "save", "T1", "--image", images, "--at", PAGE(/^\d+$/u.test(images) ? images : "{n}")], { env: AGENT });
        await between?.();
        await w.ok(["media", "add", "--inbox", "--waiting"], { env: AGENT });
        return (await w.ok(["session", "close", "--summary", "snímky se neuložily", "--next", "uložit je"], { env: AGENT })).out;
      },
      saves,
      heldBack: () => saves((r) => (r.taken === undefined ? { ...r, answer: { saved: true, at: Date.now() - 30_000 } } : r)),
      came: (n) => {
        const to = path.join(downloads, `${waitFileBase((readJsonFile(path.join(w.cwd, "strom.json")) as { id: string }).id, "T0001", n)}.jpg`);
        fs.copyFileSync(scan(n), to);
        const past = new Date(Date.now() - 2 * SETTLE_MS);
        fs.utimesSync(to, past, past);
      },
      persons: () => {
        const t = tree();
        return [...waitingFor(t).map((x) => `item ${x.item.on ?? x.item.id}`), ...archiveQuestions(t).map((q) => `question ${JSON.stringify(q)}`), ...loadArchives(w.env).pending.map((p) => `pending ${p.host}`), ...((waitingLines(t) ?? "").includes("T0001") ? ["line"] : [])];
      },
      queued: () => taskQueue(tree(), {}).some((t) => t.id === "T0001"),
    });
  } finally {
    clock.stop();
    w.cleanup();
  }
}

/** strom run's agent: `script` is its session (`strom(...args)` runs strom in it). */
export function runner(w: World, script = ""): void {
  const agent = path.join(w.dir, "agent.mjs");
  const cli = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
  fs.writeFileSync(
    agent,
    `import { spawnSync } from "node:child_process";
const strom = (...args) => {
  const r = spawnSync(process.execPath, [${JSON.stringify(cli)}, ...args], { encoding: "utf8", env: { ...process.env, ...${JSON.stringify(AGENT)} } });
  if (r.status) { console.error(r.stdout + r.stderr); process.exit(3); }
};
${script}
console.log(JSON.stringify({ type: "result", result: "ok" }));
`,
  );
  Object.assign(w.env, { STROM_RUNNER_SCRIPT: agent });
}
