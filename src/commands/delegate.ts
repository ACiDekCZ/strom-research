// strom agents delegate: the delegates strom defines for the agent (Claude Code's strom-scan-reader) and the model each
// runs on. The tree's Claude Code settings run it as a hook before each call of the subagent tool (--hook): a call
// that would run a strom delegate on another model than strom set is refused (core/delegate.ts).

import { register } from "../cli/registry.ts";
import { lines } from "../cli/format.ts";
import { answerShellEvent, BRIDGE_NOTES, SHELL_TOOLS, shellEvent, shellHookOutput } from "../core/bridgeguard.ts";
import { DESKTOP_TERMINAL_TOOLS } from "../core/desktopterminal.ts";
import { answerDelegateEvent, delegateEvent, delegateHookOutput, delegateModel, STROM_DELEGATES } from "../core/delegate.ts";
import { IMAGE_SAVER } from "../agents/imagesaver.ts";

register({
  path: ["agents", "delegate"],
  summary: "The subagents strom defines and the model each runs on (the tree's hook runs it with --hook before each subagent call)",
  group: "setup",
  description:
    "strom defines subagents of its own for Claude Code (strom-scan-reader reads scans; strom-image-saver saves images\n" +
    "through the browser). Each runs on the model strom set for it: the reader on the user's model.vision, the saver on\n" +
    "model.cheap, else inherit (your own model). Call them without `model`: which model does that work is the user's\n" +
    "choice, never the agent's. The tree's settings run strom agents delegate --hook before each\n" +
    "call of the subagent tool (Task, Agent): a call naming a strom subagent and another model is refused.",
  options: [{ name: "hook", type: "boolean", description: "read the agent's hook event (JSON) on stdin and answer it (the tree's settings run it)" }],
  examples: ["strom agents delegate"],
  run: (ctx, { opts }) => {
    if (opts.hook) {
      // never in the way by itself: whatever goes wrong, the call goes on as the agent's own rules say
      try {
        const ev = delegateEvent(ctx.io.stdinText?.() ?? "");
        if (!ev) return { text: "" };
        return { text: delegateHookOutput(answerDelegateEvent(ev, { env: ctx.env, cwd: ctx.cwd })) };
      } catch {
        return { text: "" };
      }
    }
    const tree = ctx.tree();
    const models = Object.fromEntries(STROM_DELEGATES.map((d) => [d, delegateModel(tree, d)]));
    return {
      text: lines(
        ...STROM_DELEGATES.map((d) => `${d}  model: ${models[d]}${models[d] === "inherit" ? " (yours)" : d === IMAGE_SAVER ? " (model.cheap)" : " (model.vision)"}`),
        "Call them without `model` — a call that sets another model is refused.",
      ),
      data: { delegates: models },
    };
  },
});

register({
  path: ["agents", "shell"],
  summary: "The hook before each shell command of the agent: what would reach the bridge (strom live) is refused",
  group: "setup",
  description:
    "The bridge (strom live) takes what the person writes in the Strom app — an answer to a task that waits for them, a\n" +
    "scan for it. You never read or call it: the tree's settings run strom agents shell --hook before each shell command\n" +
    "(Bash, PowerShell; Grok's shell) and refuse one that reads .strom/live.json or .strom/live-last.json or names the\n" +
    "bridge's address; a web fetch of it is refused as well (strom net web --hook).\n" +
    "The terminal of Claude's desktop app (run_in_terminal) the same, and there also what the tree's rules deny to Bash\n" +
    "(git, strom login, strom seal, strom connector add|remove), the person's own commands of strom and its consents\n" +
    "(strom allow …): there strom cannot tell you from the person. Run strom commands through Bash, never the app's\n" +
    "terminal. In Strom's help (strom ask) also a command that takes the help's mark off (STROM_HELP, env -i, env -u,\n" +
    "unset) or runs strom by a path or its code with node: strom is run by its name there. Without --hook: what it would refuse.",
  options: [{ name: "hook", type: "boolean", description: "read the agent's hook event (JSON) on stdin and answer it (the tree's settings run it)" }],
  examples: ["strom agents shell"],
  run: (ctx, { opts }) => {
    if (opts.hook) {
      // never in the way by itself: whatever goes wrong, the command goes on as the agent's own rules say
      try {
        const ev = shellEvent(ctx.io.stdinText?.() ?? "");
        if (!ev) return { text: "" };
        return { text: shellHookOutput(answerShellEvent(ev, { cwd: ctx.cwd, env: ctx.env })) };
      } catch {
        return { text: "" };
      }
    }
    return {
      text: lines(
        `Refused before a shell command (${[...SHELL_TOOLS, ...DESKTOP_TERMINAL_TOOLS].join(", ")}) or a web fetch: reading ${BRIDGE_NOTES.map((n) => `.strom/${n}`).join(", ")}, the bridge's address.`,
        `In the desktop app's terminal (${DESKTOP_TERMINAL_TOOLS.join(", ")}) also what the tree's rules deny to Bash, the person's own commands of strom and its consents (strom allow …): run strom through Bash.`,
        "What you record goes through strom commands; a task that waits for the person is woken by the person.",
      ),
      data: { tools: [...SHELL_TOOLS, ...DESKTOP_TERMINAL_TOOLS], terminal: [...DESKTOP_TERMINAL_TOOLS], notes: BRIDGE_NOTES.map((n) => `.strom/${n}`) },
    };
  },
});
