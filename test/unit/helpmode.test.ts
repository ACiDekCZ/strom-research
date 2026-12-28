// Strom's help in a conversation with the agent (spec 099, strom ask): strom refuses what writes, the agent's own
// tools that edit files are off, the guide names the code and the documentation of the person's very version.

import { test } from "node:test";
import assert from "node:assert/strict";
import "../../src/commands/index.ts";
import { commands } from "../../src/cli/registry.ts";
import { ASK_FROM, ERROR_CODE, HELP_ENV, HELP_READS, REPOS, helpCircumvents, helpGuideText, helpMayRun, inHelp, refuseInHelp } from "../../src/core/helpmode.ts";
import { HELP_DISALLOWED, HELP_MODE, conversationArgs, helpReads } from "../../src/agents/launch.ts";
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
  // a rule to read it, never one more folder to work in: Claude Code asked at every strom ask whether it is trusted
  assert.equal(claude[claude.indexOf("--allowedTools") + 1], "Read(//opt/strom/**)");
  assert.ok(!claude.includes("--add-dir"), claude.join(" "));
  assert.deepEqual(helpReads("C:\\Users\\Jiří Lhoták\\strom\\app-1.0.0"), ["--allowedTools", "Read(//c/Users/Jiří Lhoták/strom/app-1.0.0/**)"]);
  assert.deepEqual(helpReads("C:\\Program Files (x86)\\strom"), [], "a path the option would split: Claude Code asks at the read");
  const codex = conversationArgs("codex", base);
  assert.ok(codex.join(" ").includes("--sandbox read-only"), codex.join(" "));
  assert.ok(!codex.includes("--dangerously-bypass-approvals-and-sandbox"));
  assert.ok(!codex.some((a) => a.includes("network_access")));
  assert.ok(!conversationArgs("antigravity", base).includes("--dangerously-skip-permissions"));
  assert.ok(!conversationArgs("opencode", base).includes("--auto"));
  assert.ok(!conversationArgs("grok", base).includes("--always-approve"));
});

test("a help conversation's agent asks the person about what its rules do not allow: never its own review, whatever agent.permissions (1201 N1)", () => {
  const base = { kickoff: "k", settingsFile: "/t/s.json", root: "/t", help: { code: "/opt/strom" } };
  for (const level of ["ask", "auto", "full"] as const) {
    const claude = conversationArgs("claude", { ...base, level });
    const modes = claude.flatMap((a, i) => (a === "--permission-mode" ? [claude[i + 1]] : []));
    assert.deepEqual(modes, [HELP_MODE[1]], `${level}: ${claude.join(" ")}`);
    assert.ok(!claude.includes("--dangerously-skip-permissions"));
    const grok = conversationArgs("grok", { ...base, level });
    assert.ok(!grok.includes("--permission-mode") && !grok.includes("--always-approve"), `${level}: ${grok.join(" ")}`);
  }
  // outside a help conversation as before
  assert.ok(conversationArgs("claude", { kickoff: "k", settingsFile: "/t/s.json", root: "/t", level: "auto" }).join(" ").includes("--permission-mode auto"));
});

test("refused in a help conversation: the message says not allowed there (1201 N3); the agent's hooks of the tree pass", () => {
  const env = { [HELP_ENV]: "1" };
  assert.throws(
    () => refuseInHelp(env, ["person", "add"], { writes: true, dryRun: false }),
    (e: unknown) => e instanceof UsageError && /^strom person add: not allowed in a help conversation \(strom ask\) — it only reads and explains$/u.test(e.message),
  );
  refuseInHelp(env, ["agents", "shell"], { writes: false, dryRun: false, options: ["hook"], hook: true });
  assert.throws(() => refuseInHelp(env, ["agents", "shell"], { writes: false, dryRun: false }), UsageError);
});

test("a command that would take the help's mark off or run strom round its own: named; the reads of any script pass (1201 N1)", () => {
  for (const c of [
    "env -u STROM_HELP strom person add 'Karel /Lhoták/'",
    "env -i PATH=/usr/local/bin:/usr/bin strom task add 'Lhota' --level 1",
    "env -i strom person add X",
    "env PATH=/usr/bin -u STROM_HELP strom person add X",
    "env - strom person add X",
    "env --ignore-environment strom person add X",
    "STROM_HELP=0 strom person add X",
    "strom_help=1; export -n STROM_HELP; strom person add X",
    "unset STROM_HELP && strom person add X",
    "cd /t; unset X; strom person add X",
    "bash -c 'env -u STROM_HELP strom person add X'",
    ".strom/bin/strom person add X",
    "'/Users/lhotak/.local/bin/strom' person add X",
    "C:\\Users\\Lhoták\\.strom\\bin\\strom.cmd person add X",
    "node /opt/strom/dist/cli.js person add X",
    "/usr/local/bin/node \"/Users/lhoták/strom/src/cli.ts\" person add X",
    "npx strom-research person add X",
    "npx strom-research@1.39.0 person add X",
  ])
    assert.ok(helpCircumvents(c), c);
  for (const c of [
    "strom person list",
    "strom person show P0001 --json | head -40",
    "strom doc tree.changed-outside",
    "strom doc \"Lhoták rodina\"",
    "strom doc 家族",
    "strom person add 'Karel /Lhoták/' --dry-run",
    "ls -la notes",
    "grep -rn environment notes",
    "printenv PATH",
    "echo $HOME",
    "cat notes/Lhota.md",
    "git log --oneline -5",
    "node --version",
  ])
    assert.equal(helpCircumvents(c), undefined, c);
  // decomposed input reads the same (NFD: a word's edge of any script)
  assert.ok(helpCircumvents("Lhota\u0301k=1 env -u STROM_HELP strom person add X"));
  assert.equal(helpCircumvents("strom doc \"Lhota\u0301k\""), undefined);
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
