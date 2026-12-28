// Find executables on PATH without running them (running an outdated,
// blocked binary can trigger OS malware warnings).

import fs from "node:fs";
import path from "node:path";
import type { Env } from "./paths.ts";
import { agentBinDirs } from "./install.ts";

export function which(cmd: string, env: Env, platform: NodeJS.Platform = process.platform): string | undefined {
  const dirs = (env.PATH ?? env.Path ?? "").split(path.delimiter).filter(Boolean);
  const exts = platform === "win32" ? (env.PATHEXT ?? ".EXE;.CMD;.BAT;.COM").split(";").map((e) => e.toLowerCase()) : [""];
  for (const dir of dirs)
    for (const ext of exts) {
      const file = path.join(dir, cmd + ext);
      try {
        const st = fs.statSync(file);
        if (st.isFile() && (platform === "win32" || (st.mode & 0o111) !== 0)) return file;
      } catch {
        // not here
      }
    }
  return undefined;
}

/** Agent CLIs strom can drive. */
export const AGENTS = [
  { id: "claude", command: "claude", name: "Claude Code" },
  { id: "codex", command: "codex", name: "OpenAI Codex CLI" },
  { id: "antigravity", command: "agy", name: "Antigravity CLI" },
  { id: "opencode", command: "opencode", name: "OpenCode" },
  { id: "grok", command: "grok", name: "Grok Build" },
] as const;

/** Which AI agent's shell tool runs strom? (they set these variables) */
export function detectAgent(env: Env): string | undefined {
  // Grok first: it passes on the environment it was started from (a Claude Code terminal's too).
  if (env.GROK_AGENT === "1") return "grok";
  if (env.CLAUDECODE) return "claude";
  // (never the person's own folder of the agent, CODEX_HOME: set in a person's shell too)
  // (the names gone through once: asked for every archive at each /status, the process's own environment is slow to list)
  let codex = false;
  for (const k of Object.keys(env)) {
    if (k.startsWith("ANTIGRAVITY_") && !k.endsWith("_HOME")) return "antigravity";
    codex ||= k.startsWith("CODEX_") && !k.endsWith("_HOME");
  }
  if (codex) return "codex";
  if (env.OPENCODE === "1" || env.OPENCODE_PID) return "opencode";
  // Cursor's agents — also xAI's Grok Bot, on Cursor's platform (found live): not one strom starts, but an agent
  if (env.CURSOR_AGENT) return "cursor";
  // the agent strom started (strom chat, strom run): its own marks first — found on Windows, Codex's sandbox ran strom
  // without any of them
  if (env.STROM_IN_AGENT) return env.STROM_IN_AGENT.toLowerCase();
  if (env.AI_AGENT) return env.AI_AGENT.toLowerCase();
  return undefined;
}

/** What says an agent runs strom (detectAgent) — not the user's own settings of an agent (…_HOME). */
export function isAgentMark(k: string): boolean {
  return ["CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "AI_AGENT", "STROM_IN_AGENT", "STROM_SESSION_BROWSER", "OPENCODE", "OPENCODE_PID", "GROK_AGENT", "GROK_SESSION_ID", "CURSOR_AGENT"].includes(k) || (/^(CODEX|ANTIGRAVITY)_/.test(k) && !/_HOME$/.test(k));
}

/**
 * The environment for an agent strom starts: without the marks of the agent strom itself was run
 * from (a terminal of Grok's passes them on), so strom in the new agent's shell knows which one it is.
 */
export function withoutAgentMarks<T extends Env>(env: T): T {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !isAgentMark(k))) as T;
}

/** Is an agent running strom — its shell tool, or an agent strom run started? */
export function isAgent(env: Env): boolean {
  return Boolean(detectAgent(env) || env.STROM_SESSION);
}

/** An agent CLI on PATH, or where its installer puts it (a PATH not updated yet in this terminal). */
export function findAgent(cmd: string, env: Env, platform: NodeJS.Platform = process.platform): string | undefined {
  return which(cmd, env, platform) ?? which(cmd, { ...env, PATH: agentBinDirs(env, platform).join(path.delimiter), Path: undefined }, platform);
}
