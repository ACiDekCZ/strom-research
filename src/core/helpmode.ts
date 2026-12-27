// Strom's help in a conversation with the person's own agent (spec 099, `strom ask`): the agent answers questions about
// Strom — how to do something, why strom refused something, what a message means — from the documentation carried
// with strom, the help of the commands, the state of the tree and the code of the very version the person has. It
// changes nothing: strom itself refuses every command that writes or starts work in such a conversation (STROM_HELP),
// whatever the agent's own permissions; the agent only explains and gives the exact command for the person to run.
// Not only on the agent's word (1201): the mark is set by the conversation's own `strom` (core/self.ts helpShimDir) as
// well as in the agent's environment, strom's hook before each shell command (which sees the agent's environment, not
// the command's) refuses a command that would take the mark off or run strom round it (helpCircumvents), and the agent
// starts in the mode where anything its rules do not allow is the person's to approve (agents/launch.ts).

import path from "node:path";
import { fileURLToPath } from "node:url";
import { NeedsConsentError, UsageError } from "./errors.ts";
import type { Env } from "./paths.ts";

/** Set in the environment of a help conversation's agent (strom ask): strom reads, never writes. */
export const HELP_ENV = "STROM_HELP";

/** Is this strom run by the agent of a help conversation? */
export function inHelp(env: Env): boolean {
  return env[HELP_ENV] === "1";
}

/**
 * What the agent of a help conversation may run: commands that only read (the orientation, help, the documentation,
 * checks, lists and shows) and `strom error` (the diagnostic ZIP, on the person's yes). Anything else is refused —
 * also a command that does not write the tree but changes the computer (config set, setup, update, a bridge, a run).
 * A writing command with --dry-run reads (it writes nothing anywhere). test/unit/helpmode.test.ts: each one exists,
 * none writes, none is the person's.
 */
export const HELP_READS: ReadonlySet<string> = new Set([
  "",
  "help",
  "guide",
  "commands",
  "doc",
  "doctor",
  "status",
  "check",
  "verify",
  "verify status",
  "history",
  "stats",
  "pedigree",
  "person card",
  "plan",
  "recent",
  "diary",
  "edge",
  "story list",
  "story show",
  "task list",
  "task show",
  "task books",
  "task manual",
  "session list",
  "session show",
  "research list",
  "research show",
  "config where",
  "config get",
  "connector list",
  "connector show",
  "consents",
  "media list",
  "media show",
  "person list",
  "person show",
  "family show",
  "note list",
  "house list",
  "house show",
  "house sources",
  "surname list",
  "quality list",
  "health list",
  "health show",
  "audit list",
  "source list",
  "source show",
  "repo list",
  "repo show",
  "recordset list",
  "recordset show",
  "place list",
  "place show",
  "search list",
  "search show",
  "searched",
  "conflict list",
  "conflict show",
  "hypothesis list",
  "hypothesis show",
  "lesson list",
  "find",
  "gaps",
  "query",
  "grep",
  "show",
  "occupation list",
  "gate list",
  "hook list",
  "phone status",
  "phone list",
  "link status",
  "input list",
  "input show",
  "offline list",
  "offline show",
  "agents list",
  "trees",
  "fixes",
  "fixes show",
  "gedcom validate",
  "document list",
  "document show",
  "readings",
  "material show",
  "error",
]);

/**
 * The options that change something of a command that otherwise reads (strom doctor --fix puts the computer right):
 * refused in a help conversation like a command that writes.
 */
export const HELP_REFUSED_OPTIONS: Readonly<Record<string, readonly string[]>> = { doctor: ["fix"] };

/** May the agent of a help conversation run this command (its path, whether it writes with these options, --dry-run)? */
export function helpMayRun(command: readonly string[], dryRun: boolean, options: readonly string[] = []): boolean {
  const name = command.join(" ");
  if (options.some((o) => HELP_REFUSED_OPTIONS[name]?.includes(o))) return false;
  return HELP_READS.has(name) || dryRun;
}

/**
 * A command the agent of a help conversation may not run: refused before anything is read or written — the agent
 * tells the person the exact command to run in their own terminal instead.
 */
export function refuseInHelp(env: Env, command: readonly string[], o: { writes: boolean; dryRun: boolean; options?: readonly string[]; hook?: boolean }): void {
  // the agent's hooks of the tree (strom agents shell|net web|agents delegate --hook) run in its environment: they guard
  // the conversation (the bridge, the archives' pace, a strom round the help), never refused in it
  if (!inHelp(env) || o.hook || helpMayRun(command, o.writes && o.dryRun, o.options)) return;
  const name = ["strom", ...command].join(" ");
  throw new UsageError(`${name}: not allowed in a help conversation (strom ask) — it only reads and explains`, {
    code: "help.read-only",
    params: { command: name },
    hint: `tell the user the exact command and what it does; they run it themselves (in their terminal, or strom chat for the research)${o.writes ? `; what it would write can be previewed here: ${name} … --dry-run` : ""}`,
  });
}

/** The mark of an agent that looks at a result of somebody else's (commands/resultreview.ts): its report is all it writes. */
export const JUDGE_ENV = "STROM_JUDGE";

/** Such an agent has no strom: what it was given is all it needs, and no text of the result makes it do anything here. A second layer: it has no shell, or one in a sandbox. */
export function refuseInJudge(env: Env, command: readonly string[], args: readonly string[] = []): void {
  if (env[JUDGE_ENV] !== "1") return;
  // turning on that it decides itself is a consent, and said as one (exit 4)
  if (command[0] === "config" && args[0]?.startsWith("handover.decide."))
    throw new NeedsConsentError([{ key: args[0], kind: "consent", question: "Who decides the results of tasks handed over is the user's choice (an agent cannot answer this)", set: `strom config set ${args[0]} agent` }]);
  const name = ["strom", ...command].join(" ");
  throw new UsageError(`${name}: not allowed while a result is looked at — propose an answer to each item in the report, nothing else`, { code: "review.read-only", params: { command: name }, hint: "write the report; the person decides" });
}

/** Letters and digits of any script, as a word's edge (never \b: CLAUDE.md). */
const EDGE = "[^\\p{L}\\p{M}\\p{N}_]";

/** A word of a shell command, its quotes taken off. */
const unquoted = (w: string): string => w.replace(/^["'`(]+|["'`);]+$/gu, "");

/**
 * A shell command the agent of a help conversation may not run (strom's hook before each one: strom agents shell
 * --hook in the agent's environment): one that would take the conversation's mark off (names STROM_HELP; env -i, env -u,
 * env -; unset) or run strom otherwise than by its name — a path to a strom (the research's .strom/bin/strom, an
 * installation's), its entry script with node — where its own `strom` is the help's. Why, else undefined. A second
 * layer: strom refuses what writes, the agent's mode asks the person about what its rules do not allow.
 */
export function helpCircumvents(command: string): string | undefined {
  if (new RegExp(`(?:^|${EDGE})${HELP_ENV}(?:$|${EDGE})`, "u").test(command)) return `it changes ${HELP_ENV}, the mark of this help conversation`;
  if (new RegExp(`(?:^|${EDGE})env(?:\\s+[^\\s;&|]+=[^\\s;&|]*)*\\s+(?:-[\\p{L}]*[iu]|--ignore-environment|--unset|-(?=\\s))`, "u").test(command)) return "it runs a command without this help conversation's environment (env -i, env -u)";
  if (new RegExp(`(?:^|[\\s;&|(\`])unset(?:$|\\s)`, "u").test(command)) return "it takes variables off this help conversation's environment (unset)";
  const words = command.split(/[\s;&|]+/u).map(unquoted).filter(Boolean);
  if (words.some((w) => /[\\/]strom(?:\.cmd|\.ps1)?$/u.test(w))) return "it runs a strom by its path — here strom is run by its name alone";
  if (words.some((w) => /^(?:node|nodejs|tsx|bun|deno|npx)(?:\.exe)?$/iu.test(w.split(/[\\/]/u).pop() ?? "")) && words.some((w) => /(?:^|[\\/])cli\.[cm]?[jt]s$|^strom-research(?:@|$)/u.test(w)))
    return "it runs strom's code round its own command — here strom is run by its name alone";
  return undefined;
}

/** The refusal strom's hook gives a help conversation's agent for a command helpCircumvents names. */
export function helpCircumventRefusal(why: string): string {
  return `Not in a help conversation (strom ask): ${why}. It only reads and explains — run strom by its name (what writes is refused here); give the user the exact command to run in their own terminal.`;
}

/** The folder of the strom running now (its package: dist/ and assets/ installed, src/ from the sources). */
export function codeFolder(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
}

/** The public repositories, read at the tag of the version the person has (never main). */
export const REPOS = {
  research: "https://github.com/ACiDekCZ/strom-research",
  app: "https://github.com/ACiDekCZ/strom",
  doc: "https://github.com/ACiDekCZ/strom-doc",
} as const;

/**
 * Errors a person may not know what to do with (spec 099 K2.2): a write refused, data or history strom cannot vouch for,
 * the keys of two computers — explained by the agent as Strom's help (strom ask --error <code>), offered in one line;
 * strom doc <code> says each one and its rules (core/doc.ts CODE_RULES).
 */
export const UNCLEAR_ERRORS: ReadonlySet<string> = new Set(["tree.changed-outside", "tree.git-damaged", "tree.index-leftovers", "seal.other-key", "tree.history-reverted"]);

/** An error code a help conversation is asked about (strom ask --error): a code of strom's (`cite.olderApp` too), nothing else. */
export const ERROR_CODE = /^[a-z][A-Za-z0-9]*(?:[.-][A-Za-z0-9]+)*$/u;

/** Where the person came from to ask (the Strom app's link ask&from=): fixed values only, never a text. */
export const ASK_FROM = ["error", "dialog", "doc", "help", "tree", "research", "settings", "waiting", "menu"] as const;
export type AskFrom = (typeof ASK_FROM)[number];

export interface HelpGuideInput {
  /** strom's version (VERSION). */
  version: string;
  /** The folder of the strom running now (codeFolder). */
  code: string;
  /** The commit of the documentation strom carries (docPin), none when it carries none. */
  docPin?: string | undefined;
  /** The version of the Strom app, when strom knows it (a link from the app, strom.version). */
  appVersion?: string | undefined;
  /** The research language of the tree. */
  lang?: string | undefined;
}

/**
 * The guide of a help conversation (strom guide ask): for the agent, English — what it does and may not do, where the
 * documentation and the code of the person's very version are, how to say it does not know.
 */
export function helpGuideText(o: HelpGuideInput): string {
  const tag = `v${o.version}`;
  const app = o.appVersion
    ? `the Strom app ${o.appVersion}: ${REPOS.app}/tree/v${o.appVersion} (the web app's code at that tag)`
    : `the Strom app: its version is not known here — ask the user (the app's About, or its menu → Help), then ${REPOS.app}/tree/v<version>`;
  const doc = o.docPin
    ? `${REPOS.doc}/tree/${o.docPin} (the very commit strom carries: strom doc reads it offline)`
    : `${REPOS.doc} (strom carries no copy here: strom doc says so)`;
  return `STROM HELP — answer the user's questions about Strom

THIS CONVERSATION IS STROM'S HELP, NOT RESEARCH
The user asks how to do something in Strom (the research or the Strom app), why strom refused something, what a
message means. Answer that, in the user's language${o.lang ? ` (the research language: ${o.lang})` : ""}, short and concrete.
Start no session, take no task, research nothing, run no agent.

YOU CHANGE NOTHING
- strom refuses every command that writes or starts work here (help.read-only) — never work round it (another
  shell, env, a copy). Do not edit, create or delete any file; no git commands that change anything.
- Never strom repair, seal accept, seal adopt, allow, login, config set, setup, update, sync, run, chat, nor
  putting .git back. Explain what the command does, what it changes and what it keeps, and give the EXACT command
  for the user to run in their own terminal (a writing command that has --dry-run — strom help <command> — can be
  previewed here).
- A consent, a password, a decision: the user's alone — say which and where they give it.

WHERE THE ANSWERS ARE
1. strom doc <words> / strom doc <number>: "How Strom works", the rules of the research and the app — answer
   with the rule's number and its link. strom doc <code> (an error's code, tree.changed-outside): what that message
   of strom says, what to do and its rules.
2. strom help <command>, strom commands --json: what each command does; strom guide: how the research works.
3. The state of this tree: strom (orientation), strom status, strom doctor, strom check, strom verify, strom
   history, strom task list, strom session list — and the user's own words (ask what they see, where).
4. The code of the very version the user has — read it to answer why (a rule, a limit, a default), and name the
   place (file and function) you rely on:
   - this strom ${o.version}: ${o.code} (installed: dist/ and assets/; from the sources: src/), and its sources at the tag
     ${REPOS.research}/tree/${tag}
   - ${app}
   - the documentation: ${doc}
   Never main: it may describe what the user does not have yet.

WHEN YOU DO NOT KNOW
Say so plainly — no guess. A report for the author only when strom itself failed (a crash, an unexpected error, a
message that says to report it) or the user asks to send one — never for a refusal of a command or a warning of
strom doctor: strom error --where chat --note "<what failed: the command, strom's message, the user's words>" makes a
diagnostic ZIP (no data of people unless the user says yes: --with-data); tell the user the file's path and where to
send it, never send it yourself.
`;
}
