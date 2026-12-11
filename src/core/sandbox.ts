// An agent's sandbox around strom that lets no other agent start from inside it. A reader (strom read, clips,
// transcripts, a calibration) is an agent of its own that strom starts: inside Codex's sandbox it fails at once (found
// live with codex-cli 0.155: "failed to initialize in-process app-server client: Operation not permitted" — it may write
// nothing outside the workspace, its own state included). Codex marks the commands it runs in its sandbox:
// CODEX_SANDBOX (macOS: "seatbelt"), CODEX_SANDBOX_NETWORK_DISABLED=1 when the network is off. Its sandbox elsewhere
// (Linux, Windows) may say nothing: a session strom starts knows from its agent and level, and a reader refused all
// the same is recognised by its words. strom never asks for a looser sandbox — the level is the person's decision.
// A session strom starts itself (strom run, strom chat in the terminal) has the readers all the same: started by the
// strom outside the sandbox through its relay (core/relay.ts, 1211). What refuses here is a sandbox with no such strom
// (Codex's desktop app, a codex the person started): the person is given the command whole, to run in a terminal.

import type { AgentPermissions } from "./config.ts";
import { StromError } from "./errors.ts";
import type { Env } from "./paths.ts";
import { relayAlive } from "./relay.ts";

export interface Sandbox {
  agent: string;
  /** How it is called: "Codex's sandbox". */
  name: string;
}

const CODEX: Sandbox = { agent: "codex", name: "Codex's sandbox" };

/** The sandbox strom runs in, when its agent says so (Codex's marks of the commands it runs in it). */
export function sandboxOf(env: Env): Sandbox | undefined {
  return env.CODEX_SANDBOX || env.CODEX_SANDBOX_NETWORK_DISABLED === "1" ? CODEX : undefined;
}

/** The sandbox that keeps readers from starting here: one with no relay of a strom outside it alive (core/relay.ts). */
export function readersSandbox(env: Env): Sandbox | undefined {
  return relayAlive(env) ? undefined : sandboxOf(env);
}

/**
 * The sandbox a session of strom run works in: Codex below the level full works in its sandbox (runners/codex.ts) —
 * the brief is written before the agent starts, outside it.
 */
export function sandboxOfRun(agent: string, permissions: AgentPermissions | undefined): Sandbox | undefined {
  return agent === "codex" && permissions !== "full" ? CODEX : undefined;
}

/** A reader that failed at once because the sandbox it was started in refused it (its words, any agent's). */
export function refusedBySandbox(text: string): boolean {
  return /in-process app-server client|operation not permitted|sandbox-exec/i.test(text);
}

/** What the agent does where no reader can start — the same words for the error and the brief. */
export const WITHOUT_READERS =
  "read the images yourself — strom media view B…:<n> --half both (one entry: --crop x,y,w,h) — and record it as your own " +
  "reading (a search: --by main). A blind second reading needs a reader, and strom run starts its readers outside this " +
  'sandbox: leave it as a task for it — strom task add "Blind second reading of …" --level verify …, or the task at hand ' +
  "left open with the reason in the close (--next) — and give the person the command strom refused here whole (its error " +
  "names it), should they run it now in a terminal outside this agent; until then the fact stays at most probable";

/**
 * What the agent of a conversation does where strom's readers cannot start because the agent's CLI is not here (Claude's
 * desktop app without Claude Code in the terminal: core/agentcli.ts) — the scans read by the tree's own subagent.
 */
export const WITHOUT_CLI =
  "read the scans with this tree's subagent strom-scan-reader — the Agent tool, subagent_type strom-scan-reader, no model " +
  "(strom set it): about six to ten images a call, each with the whole question (what counts as a find, which years and " +
  "names), independent batches in ONE message — and record what it read as your own reading (a search: --by main). A " +
  'blind second reading needs strom\'s readers: leave it as a task — strom task add "Blind second reading of …" --level ' +
  "verify … — for a session in which Claude Code runs in the terminal; until then the fact stays at most probable";

/** The command as it was typed (main), for a refusal that gives it to the person whole. */
let typedCall: string[] | undefined;
export function noteCall(argv: string[]): void {
  typedCall = argv.filter((a) => a !== "--json");
}

/** The full-width forms of what a Windows terminal would read as its own (as core/runsync.ts launcherArg): read the same. */
const WIDE: Readonly<Record<string, string>> = { '"': "＂", $: "＄", "`": "｀", "%": "％", "!": "！", "&": "＆", "|": "｜", "<": "＜", ">": "＞", "^": "＾" };

/**
 * An argument as a person types it in a terminal of this system (cli/format.ts shellArg: core does not reach the cli).
 * macOS, Linux: bash and zsh, in double quotes with " \ $ ` escaped. Windows: strom is strom.cmd, run through cmd.exe —
 * from PowerShell (the terminal's default) or cmd; one form both take: in double quotes, with what either reads as its
 * own ($ and ` PowerShell's in them, % and ! cmd.exe's even in them, the quote itself, a line's end) in its full-width
 * form, which a reader reads the same; a word without a space PowerShell hands on unquoted, so & | < > ^ in it too.
 */
export function personArg(a: string, platform: NodeJS.Platform = process.platform): string {
  if (platform !== "win32") return /^[\p{L}\p{M}\p{N}._\/:@+,=-]+$/u.test(a) ? a : `"${a.replace(/["\\$`]/g, "\\$&")}"`;
  if (/^[\p{L}\p{M}\p{N}._\/:=-]+$/u.test(a)) return a;
  const line = a.replace(/\r\n|\r|\n/gu, " ");
  return `"${line.replace(/\s/u.test(line) ? /["$`%!]/gu : /["$`%!&|<>^]/gu, (c) => WIDE[c]!)}"`;
}

/** The command a person runs in a terminal outside the agent for the reading refused here: the one typed, whole. */
export function readerCommandForPerson(command: string, platform: NodeJS.Platform = process.platform): string {
  const words = command.replace(/^strom /, "").split(" ");
  const typed = typedCall && words.every((w, i) => typedCall![i] === w) ? typedCall : undefined;
  return typed ? `strom ${typed.map((a) => personArg(a, platform)).join(" ")}` : command;
}

/** strom read and the other readers inside such a sandbox: said at once, with what to do instead. */
export function noReaderHere(sb: Sandbox, command: string): StromError {
  const person = readerCommandForPerson(command);
  return new StromError(`no reader can start here: ${sb.name} lets no other agent start from inside it (${command} starts one)`, {
    hint: `${WITHOUT_READERS}. For the person, to run in a terminal: ${person}`,
    code: "reader.sandboxed",
    params: { sandbox: sb.name, command, person },
  });
}
