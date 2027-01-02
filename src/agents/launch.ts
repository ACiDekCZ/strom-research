// Starting an agent CLI for a conversation with the user, set up the way the
// user chose once (agent.permissions) — so a person who is not technical never
// has to know an agent's own switches. Each agent names the levels its own way:
//
//   level  Claude Code                 Codex
//   ask    its own mode (it asks)      sandbox on the folder, asks on request
//   auto   --permission-mode auto      sandbox on the folder, own review
//   full   bypassPermissions           no sandbox, no approvals
//
// Antigravity CLI (agy): ask — its own mode; auto — accept-edits; full —
// --dangerously-skip-permissions; `strom` is allowed in its settings (strom agents install).
// OpenCode: ask and auto — the tree's rules (opencode.json), anything else it
// asks (it has no review of its own); full — --auto, everything the rules do not deny.
// Grok Build: always --trust (the tree folder: else it reads neither AGENTS.md nor
// the tree's rules; an isolated installation records no trust — conversationEnv); ask — its own mode; auto — --permission-mode auto (its own
// review); full — --always-approve (only the deny rules count).
//
// Claude Code always gets the tree's allow and deny lists (--settings); Codex
// works in its sandbox on the tree folder with the shared folder writable and
// the network on (strom fetches) — and strom itself runs outside it by the tree's
// rules (.codex/rules/strom.rules) and commits there: .git is closed to the agent.
// Only where those rules are not read (a folder Codex does not trust) is .git
// writable too (runners/codex.ts codexWritable); on Windows it is closed even then.

import { claudeArgs } from "../runners/claude.ts";
import { codexTrust, codexWritable } from "../runners/codex.ts";
import { grokOwnEnv, grokTrust } from "../runners/grok.ts";
import type { Env } from "../core/paths.ts";
import { claudeEnv } from "../core/claudedir.ts";
import { effortArgs } from "./effort.ts";
import { permissionPath } from "./files.ts";
import type { AgentPermissions } from "../core/config.ts";

export interface LaunchOptions {
  /** The first message, as if the user typed it. */
  kickoff: string;
  level: AgentPermissions;
  model?: string | undefined;
  /** The reasoning effort the person chose (model.effort): the agent's own switch. */
  effort?: string | undefined;
  /** The tree's Claude Code settings (allow and deny lists). */
  settingsFile: string;
  /** The tree folder the agent works in. */
  root: string;
  /** Shared folder (inbox, plugins) the agent works in besides the tree. */
  shared?: string | undefined;
  /** Browser tools (Claude in Chrome) for connectors that fetch through the browser. */
  chrome?: boolean;
  /** The conversation's name in the agent's list of sessions (Claude Code: --name). */
  name?: string | undefined;
  /** Claude Code's Remote Control (agent.remote): a conversation only. */
  remote?: boolean;
  /** strom's environment: an isolated installation records nothing in the agents' own files (codexTrust, grokTrust). */
  env?: Env;
  /**
   * A help conversation (strom ask, core/helpmode.ts): the agent's own read-only switches where it has them — Claude
   * Code without its editing tools and with a rule to read strom's code (code), Codex in a read-only sandbox; no level that
   * accepts edits by itself (Antigravity's accept-edits, OpenCode's --auto) nor its own review (Claude Code's and Grok's
 * auto: HELP_MODE). strom refuses what writes whatever these are.
   */
  help?: { code: string };
}

/** Claude Code's tools that edit files: none in a help conversation. */
export const HELP_DISALLOWED = ["Edit", "Write", "NotebookEdit"] as const;

/**
 * Claude Code's mode in a help conversation, whatever agent.permissions says and whatever the person's own default
 * mode is: what the tree's rules do not allow (strom by its name — the help's own, which only reads), it asks the
 * person about — never its own review (auto), which could pass a command that takes the help's mark off (1201 N1).
 */
export const HELP_MODE = ["--permission-mode", "default"] as const;

/**
 * strom's code to read in a help conversation of Claude Code: a rule of this conversation to read that folder, never
 * the folder as one more to work in (--add-dir: Claude Code asked at every strom ask whether the installation's folder
 * is trusted). A path the option cannot carry whole (it splits at a parenthesis): no rule, Claude Code asks at the read.
 */
export function helpReads(code: string): string[] {
  return /[()*?[\]{},]/u.test(code) ? [] : ["--allowedTools", `Read(${permissionPath(code)}/**)`];
}

/**
 * What a conversation's agent gets in its environment besides strom's (an isolated installation: Grok's folder trust
 * off, and no skill of another installation's taken in; Claude Code its folder, agent.claudeConfigDir). A conversation
 * keeps the person's add-ons.
 */
export function conversationEnv(agent: string, env: Env): Record<string, string> {
  return agent === "grok" ? grokOwnEnv(env) : agent === "claude" ? claudeEnv(env) : {};
}

/** The command line of a conversation with this agent. */
export function conversationArgs(agent: string, o: LaunchOptions): string[] {
  const help = o.help;
  if (agent === "claude")
    return claudeArgs({ interactive: true, kickoff: o.kickoff, permissions: help ? "ask" : o.level, settingsFile: o.settingsFile, ...(o.name ? { name: o.name } : {}), ...(o.model ? { model: o.model } : {}), ...(o.effort ? { effort: o.effort } : {}), ...(o.chrome !== undefined ? { chrome: o.chrome } : {}), ...(o.remote ? { remote: true } : {}), ...(help ? { extraArgs: [...HELP_MODE, "--disallowedTools", HELP_DISALLOWED.join(","), ...helpReads(help.code)] } : {}) });
  if (agent === "codex") {
    const args = help
      ? ["--sandbox", "read-only", "--ask-for-approval", "on-request"]
      : o.level === "full"
        ? ["--dangerously-bypass-approvals-and-sandbox"]
        : [...(o.level === "auto" ? ["--approve-for-me"] : ["--sandbox", "workspace-write", "--ask-for-approval", "on-request"]), "-c", "sandbox_workspace_write.network_access=true", ...codexWritable(o.root, o.shared, o.env)];
    return [...args, ...codexTrust(o.env ?? {}, o.root), "--search", ...(o.model ? ["--model", o.model] : []), ...effortArgs("codex", o.effort), o.kickoff];
  }
  if (agent === "antigravity") {
    const mode = help ? [] : o.level === "full" ? ["--dangerously-skip-permissions"] : o.level === "auto" ? ["--mode", "accept-edits"] : [];
    return [...mode, ...(o.shared ? ["--add-dir", o.shared] : []), ...(o.model ? ["--model", o.model] : []), ...effortArgs("antigravity", o.effort), "--prompt-interactive", o.kickoff];
  }
  // (its TUI takes no --model: the model is in the tree's opencode.json)
  if (agent === "opencode") return [...(o.level === "full" && !help ? ["--auto"] : []), "--prompt", o.kickoff];
  // (a help conversation: its own mode, it asks — never its own review)
  if (agent === "grok") return [...grokTrust(o.env ?? {}).args, ...(help ? [] : o.level === "full" ? ["--always-approve"] : o.level === "auto" ? ["--permission-mode", "auto"] : []), ...(o.model ? ["--model", o.model] : []), ...effortArgs("grok", o.effort), o.kickoff];
  throw new Error(`no conversation launcher for agent "${agent}"`);
}
