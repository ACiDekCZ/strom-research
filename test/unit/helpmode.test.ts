// Strom's help in a conversation with the agent (spec 099, strom ask): strom refuses what writes, the agent's own
// tools that edit files are off, the guide names the code and the documentation of the person's very version.

import { test } from "node:test";
import assert from "node:assert/strict";
import "../../src/commands/index.ts";
import { commands } from "../../src/cli/registry.ts";
import { ASK_FROM, ERROR_CODE, HELP_ENV, HELP_READS, REPOS, helpGuideText, helpMayRun, inHelp, refuseInHelp } from "../../src/core/helpmode.ts";
import { HELP_DISALLOWED, conversationArgs } from "../../src/agents/launch.ts";
import { helpKickoff } from "../../src/commands/start.ts";
import { UsageError } from "../../src/core/errors.ts";

test("what a help conversation may run: each one a command of strom's, none writing, none the person's", () => {
  const all = new Map(commands().map((c) => [c.path.join(" "), c]));
  for (const name of HELP_READS) {
    const def = all.get(name);
    assert.ok(def, `no command "${name}"`);
    assert.notEqual(def.writes, true, `"${name}" writes`);
    assert.notEqual(def.person, true, `"${name}" is the person's`);
  }
  for (const name of ["repair", "seal accept", "seal adopt", "allow", "login", "config set", "setup", "update", "sync", "run", "chat", "ask", "intake", "session start", "task take"]) {
    if (all.has(name)) assert.equal(HELP_READS.has(name), false, `"${name}" refused`);
  }
});

test("refused in a help conversation: what writes (a preview with --dry-run reads) and what changes the computer; outside it nothing", () => {
  const env = { [HELP_ENV]: "1" };
  assert.equal(inHelp(env), true);
  assert.equal(inHelp({}), false);
  assert.equal(helpMayRun(["status"], false), true);
  assert.equal(helpMayRun(["person", "add"], true), true);
  assert.equal(helpMayRun(["person", "add"], false), false);
  const refused = (command: string[], o: { writes: boolean; dryRun: boolean; options?: string[] }) =>
    assert.throws(() => refuseInHelp(env, command, o), (e: unknown) => e instanceof UsageError && e.code === "help.read-only" && e.message.startsWith(`strom ${command.join(" ")}:`));
  refused(["person", "add"], { writes: true, dryRun: false });
  refused(["config", "set"], { writes: false, dryRun: false });
  refused(["config", "set"], { writes: false, dryRun: true });
  refuseInHelp(env, ["person", "add"], { writes: true, dryRun: true });
  refuseInHelp(env, ["doctor"], { writes: false, dryRun: false });
  refused(["doctor"], { writes: false, dryRun: false, options: ["fix"] });
  refuseInHelp({}, ["repair"], { writes: true, dryRun: false });
  // the dry run offered only where the command writes
  try {
    refuseInHelp(env, ["config", "set"], { writes: false, dryRun: false });
  } catch (e) {
    assert.doesNotMatch((e as UsageError).hint ?? "", /--dry-run/u);
  }
});

test("the guide of a help conversation: nothing changed, the code and the documentation at the person's version, never main", () => {
  const text = helpGuideText({ version: "1.40.0", code: "/opt/strom", docPin: "0123456789abcdef0123456789abcdef01234567", appVersion: "3.34.1", lang: "cs" });
  assert.match(text, /YOU CHANGE NOTHING/u);
  assert.match(text, /Never strom repair, seal accept, seal adopt, allow/u);
  assert.ok(text.includes(`${REPOS.research}/tree/v1.40.0`), "the research at its tag");
  assert.ok(text.includes(`${REPOS.app}/tree/v3.34.1`), "the app at its tag");
  assert.ok(text.includes(`${REPOS.doc}/tree/0123456789abcdef0123456789abcdef01234567`), "the documentation at the pinned commit");
  assert.match(text, /Never main/u);
  assert.match(text, /strom error --where chat/u);
  assert.doesNotMatch(text, /\/tree\/main|\/blob\/main/u);
  // the app's version unknown: asked, never guessed
  assert.match(helpGuideText({ version: "1.40.0", code: "/opt/strom" }), /ask the user/u);
});

test("a help conversation's agent: Claude Code without its editing tools and with the code's folder to read, Codex read only, no agent's full permissions", () => {
  const base = { kickoff: "k", level: "full" as const, settingsFile: "/t/s.json", root: "/t", help: { code: "/opt/strom" } };
  const claude = conversationArgs("claude", { ...base, level: "auto" });
  const at = claude.indexOf("--disallowedTools");
  assert.ok(at >= 0 && claude[at + 1] === HELP_DISALLOWED.join(","), claude.join(" "));
  assert.ok(claude.join(" ").includes("--add-dir /opt/strom"));
  const codex = conversationArgs("codex", base);
  assert.ok(codex.join(" ").includes("--sandbox read-only"), codex.join(" "));
  assert.ok(!codex.includes("--dangerously-bypass-approvals-and-sandbox"));
  assert.ok(!codex.some((a) => a.includes("network_access")));
  assert.ok(!conversationArgs("antigravity", base).includes("--dangerously-skip-permissions"));
  assert.ok(!conversationArgs("opencode", base).includes("--auto"));
  assert.ok(!conversationArgs("grok", base).includes("--always-approve"));
});

test("the first message of a help conversation: what the person brings, each part only when given; codes and places are fixed shapes", () => {
  const plain = helpKickoff("en", {});
  assert.match(plain, /strom guide ask/u);
  assert.match(plain, /Ask me what I want to know/u);
  const full = helpKickoff("cs", { from: "tree", app: "3.34.1", error: "tree.changed-outside", question: "Proč se nezobrazuje celý strom Lhotáků?" });
  assert.match(full, /3\.34\.1/u);
  assert.match(full, /tree\.changed-outside/u);
  assert.match(full, /Proč se nezobrazuje celý strom Lhotáků\?/u);
  assert.ok(ERROR_CODE.test("tree.changed-outside") && ERROR_CODE.test("seal.other-key"));
  for (const bad of ["Tree", "tree changed", "a;rm", "příliš", ""]) assert.equal(ERROR_CODE.test(bad), false, bad);
  assert.ok((ASK_FROM as readonly string[]).includes("error"));
});
