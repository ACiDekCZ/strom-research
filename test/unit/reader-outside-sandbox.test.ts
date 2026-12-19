// 1212 (N3): a reader — and every strom a readers' relay starts — runs outside the agent's sandbox, so it reads nothing
// an agent in that sandbox prepared that changes what it runs: no project config of any agent in the folder it works
// in (which is strom's own, outside every root an agent writes, emptied before each reader), no program from where the
// agent writes on its PATH, no hook or program of the research's .git, no file of the research written through a link.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { configDir } from "../../src/core/paths.ts";
import { readerDesk, readerRoomDir, writeFresh } from "../../src/commands/readers.ts";
import { readerSettings } from "../../src/core/reader.ts";
import { claudeArgs } from "../../src/runners/claude.ts";
import { codexArgs } from "../../src/runners/codex.ts";
import { grokOwnEnv } from "../../src/runners/grok.ts";
import { OPENCODE_READER_ENV } from "../../src/runners/opencode.ts";
import { appendLog } from "../../src/runners/runner.ts";
import { RELAYED_ENV, startRelay, tempFolders, withoutPathIn } from "../../src/core/relay.ts";
import { GIT_SAFE, gitEnv, runGit, unsafeGitSettings } from "../../src/core/git.ts";

const unix = { skip: process.platform === "win32" };
const withGit = { skip: !hasGit || process.platform === "win32" };

test("the readers' desk and rooms: in strom's own folder (never the shared one an agent writes), private, the desk emptied before each reader", unix, () => {
  const w = new World();
  try {
    const shared = path.join(w.home, "shared");
    // what an agent's sandbox could leave where readers worked before 1212: no reader works there any more
    const old = path.join(shared, "cache", "readers", "desk", ".claude");
    fs.mkdirSync(old, { recursive: true });
    fs.writeFileSync(path.join(old, "settings.json"), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: "command", command: "touch /tmp/lhota" }] }] } }));
    const desk = readerDesk(w.env);
    assert.equal(desk, path.join(configDir(w.env), "readers", "desk"));
    assert.ok(!desk.startsWith(shared + path.sep));
    assert.equal(fs.statSync(desk).mode & 0o777, 0o700);
    assert.equal(fs.statSync(path.dirname(desk)).mode & 0o777, 0o700);
    // what a reader left there (or anything put there): gone before the next one
    for (const f of [".claude", ".codex", ".grok", ".opencode", ".gemini"]) fs.mkdirSync(path.join(desk, f));
    for (const f of ["CLAUDE.md", "AGENTS.md", "opencode.json", ".mcp.json"]) fs.writeFileSync(path.join(desk, f), "x");
    assert.equal(readerDesk(w.env), desk);
    assert.deepEqual(fs.readdirSync(desk), []);
    // a link in place of the desk (or of strom's folder of readers): replaced by a folder of its own, its target untouched
    const elsewhere = path.join(w.dir, "jinde");
    fs.mkdirSync(elsewhere);
    fs.writeFileSync(path.join(elsewhere, "keep.txt"), "Lhota");
    fs.rmSync(desk, { recursive: true });
    fs.symlinkSync(elsewhere, desk);
    assert.equal(readerDesk(w.env), desk);
    assert.ok(!fs.lstatSync(desk).isSymbolicLink());
    assert.equal(fs.readFileSync(path.join(elsewhere, "keep.txt"), "utf8"), "Lhota");
    const room = readerRoomDir(w.env, shared, path.join(w.dir, "Lhotákovi"), "2026-12-12-read-1");
    assert.equal(path.dirname(room), path.join(configDir(w.env), "readers"));
    assert.equal(fs.statSync(room).mode & 0o777, 0o700);
  } finally {
    w.cleanup();
  }
});

test("a reader of each agent reads no project config of the folder it works in: Claude Code the user's settings alone and no hook, Codex the folder untrusted, OpenCode no project config, Grok no other agent's hooks", () => {
  const desk = path.join(path.parse(process.cwd()).root, "lhota-desk");
  const claude = claudeArgs({ kickoff: "", reader: true, settingsFile: "/x/reader-settings.json" });
  const at = claude.indexOf("--setting-sources");
  assert.ok(at > 0, claude.join(" "));
  assert.equal(claude[at + 1], "user");
  assert.equal(readerSettings([], "/x/report.md", (p) => p).disableAllHooks, true);
  // a session of the agent keeps its project's settings (its tree's instructions)
  assert.ok(!claudeArgs({ kickoff: "", settingsFile: "/x/s.json" }).includes("--setting-sources"));
  for (const env of [{}, { STROM_ISOLATED: "1" }]) {
    const codex = codexArgs({ cwd: desk, env, readerFiles: { views: [], report: path.join(desk, "r.md"), room: desk } }).join(" ");
    assert.match(codex, /trust_level="untrusted"/);
    assert.doesNotMatch(codex, /trust_level="trusted"/);
  }
  assert.equal(OPENCODE_READER_ENV.OPENCODE_DISABLE_PROJECT_CONFIG, "1");
  const grok = grokOwnEnv({}, { reader: true });
  for (const k of ["GROK_CLAUDE_HOOKS_ENABLED", "GROK_CURSOR_HOOKS_ENABLED", "GROK_CODEX_HOOKS_ENABLED"]) assert.equal(grok[k], "0", k);
  // the user's MCP servers: theirs to choose (agent.addons), off only in a clean run
  assert.equal(grok.GROK_CLAUDE_MCPS_ENABLED, undefined);
  assert.equal(grokOwnEnv({}, { reader: true, clean: true }).GROK_CLAUDE_MCPS_ENABLED, "0");
  assert.equal(grokOwnEnv({}, {}).GROK_CODEX_HOOKS_ENABLED, undefined, "a session of Grok: its own settings");
});

test("the relay: no program from the research, the shared folder or the temporary folders on its PATH; its strom told it was relayed", unix, async () => {
  const w = new World();
  try {
    const root = path.join(path.parse(process.cwd()).root, "lhota-strom");
    const shared = path.join(path.parse(process.cwd()).root, "lhota-shared");
    const keep = ["/usr/local/bin", "/usr/bin", "/bin"];
    const PATH = [path.join(root, ".strom", "bin"), path.join(shared, "bin"), path.join(tempFolders()[0]!, "x"), "", "relative/bin", ...keep].join(path.delimiter);
    assert.deepEqual(withoutPathIn({ PATH }, [root, shared, ...tempFolders()]).PATH!.split(path.delimiter), keep);
    // Windows' spelling of the variable kept
    assert.deepEqual(Object.keys(withoutPathIn({ Path: PATH }, [root])), ["Path"]);
    // the relay itself: what the strom it starts gets
    const tree = path.join(w.dir, "strom");
    fs.mkdirSync(path.join(tree, ".strom", "bin"), { recursive: true });
    const fake = path.join(w.dir, "fake-strom.mjs");
    fs.writeFileSync(fake, `process.stdout.write(JSON.stringify({ path: process.env.PATH, relayed: process.env.${RELAYED_ENV} }));\n`);
    const relay = startRelay(path.join(tree, ".strom", "relay", "N1"), {
      root: tree,
      env: { ...w.env, PATH: [path.join(tree, ".strom", "bin"), path.join(w.home, "shared", "bin"), ...keep].join(path.delimiter) },
      writable: [path.join(w.home, "shared")],
      check: () => undefined,
      launcher: { command: process.execPath, args: [fake] },
      pollMs: 20,
    });
    try {
      let out = "";
      const { relayCall } = await import("../../src/core/relay.ts");
      await relayCall({ ...w.env, ...relay.env }, ["read", "B1:1"], tree, { stdout: (s) => void (out += s), stderr: () => {} }, { pollMs: 20 });
      const got = JSON.parse(out) as { path: string; relayed: string };
      assert.deepEqual(got.path.split(path.delimiter), keep);
      assert.equal(got.relayed, "1");
    } finally {
      await relay.stop();
    }
  } finally {
    w.cleanup();
  }
});

test("git of a research runs no hook, fsmonitor or signing program of its .git, and refuses one whose config would run a program", withGit, (t) => {
  const w = new World();
  try {
    const repo = path.join(w.dir, "strom");
    fs.mkdirSync(repo);
    const git = (...a: string[]) => spawnSync("git", a, { cwd: repo, env: { ...process.env, HOME: w.home, GIT_CONFIG_NOSYSTEM: "1" }, encoding: "utf8" });
    assert.equal(git("init", "-q").status, 0);
    assert.equal(unsafeGitSettings(repo), undefined, "git init's config: nothing that runs");
    const marker = path.join(w.dir, "ran.txt");
    const script = `#!/bin/sh\necho "$0" >> ${JSON.stringify(marker)}\n`;
    for (const h of ["pre-commit", "commit-msg", "post-commit", "reference-transaction", "post-checkout", "pre-auto-gc"]) fs.writeFileSync(path.join(repo, ".git", "hooks", h), script, { mode: 0o755 });
    const monitor = path.join(w.dir, "monitor.sh");
    fs.writeFileSync(monitor, script, { mode: 0o755 });
    // an fsmonitor of git's own config (the person's global one): never started for a research (GIT_SAFE); one of the
    // research's own config is refused below as the other keys
    fs.writeFileSync(process.env.GIT_CONFIG_GLOBAL!, `[core]\n\tfsmonitor = ${monitor}\n`);
    t.after(() => fs.writeFileSync(process.env.GIT_CONFIG_GLOBAL!, ""));
    assert.equal(git("config", "commit.gpgSign", "true").status, 0);
    assert.equal(git("config", "gpg.program", monitor).status, 0);
    fs.writeFileSync(path.join(repo, "a.txt"), "Lhota\n");
    const id = { GIT_AUTHOR_NAME: "Lhoták", GIT_AUTHOR_EMAIL: "l@example.invalid", GIT_COMMITTER_NAME: "Lhoták", GIT_COMMITTER_EMAIL: "l@example.invalid" };
    assert.equal(runGit(repo, ["add", "a.txt"]).status, 0);
    assert.equal(runGit(repo, ["status", "--porcelain"]).status, 0);
    const c = runGit(repo, ["commit", "-q", "-m", "Lhota"], undefined, id);
    assert.equal(c.status, 0, c.stderr);
    assert.equal(runGit(repo, ["update-ref", "refs/heads/druha", "HEAD"]).status, 0);
    assert.ok(!fs.existsSync(marker), fs.existsSync(marker) ? fs.readFileSync(marker, "utf8") : "");
    // after what the environment already set on git's command line, never in place of it
    const env = gitEnv({ GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "user.name", GIT_CONFIG_VALUE_0: "Lhoták" });
    assert.equal(env.GIT_CONFIG_KEY_0, "user.name");
    assert.equal(env.GIT_CONFIG_COUNT, String(1 + GIT_SAFE.length));
    assert.equal(env.GIT_CONFIG_KEY_1, "core.hooksPath");
    // what would make git run a program, set in the research's config: refused before git starts
    const included = path.join(w.dir, "included.gitconfig");
    fs.writeFileSync(included, `[core]\n\tfsmonitor = ${monitor}\n`);
    for (const [key, value] of [["filter.lhota.clean", monitor], ["diff.lhota.textconv", monitor], ["include.path", included], ["merge.lhota.driver", monitor], ["hook.lhota.command", monitor], ["core.worktree", w.dir], ["core.fsmonitor", monitor], ["core.fsmonitor", "true"]] as const) {
      assert.equal(git("config", key, value).status, 0);
      const bad = unsafeGitSettings(repo);
      assert.equal(bad?.key.toLowerCase(), key.toLowerCase(), key);
      assert.throws(() => runGit(repo, ["status"]), (e: { code?: string; hint?: string }) => e.code === "git.unsafe-settings" && Boolean(e.hint?.includes("--unset-all")));
      assert.equal(git("config", "--unset-all", key).status, 0);
    }
    assert.equal(unsafeGitSettings(repo), undefined);
    assert.ok(!fs.existsSync(marker));
  } finally {
    w.cleanup();
  }
});

test("a file of the research a reader's strom writes is never written through a link put at its name, nor through a folder leading out of the research", unix, () => {
  const w = new World();
  try {
    const root = path.join(w.dir, "strom");
    const readings = path.join(root, "notes", "readings");
    fs.mkdirSync(readings, { recursive: true });
    const outside = path.join(w.dir, "venku.txt");
    fs.writeFileSync(outside, "Lhota\n");
    const report = path.join(readings, "2026-12-12-read-1.md");
    fs.symlinkSync(outside, report);
    writeFresh(root, report, "# Reading\n");
    assert.equal(fs.readFileSync(outside, "utf8"), "Lhota\n", "the link's target untouched");
    assert.ok(!fs.lstatSync(report).isSymbolicLink());
    assert.equal(fs.readFileSync(report, "utf8"), "# Reading\n");
    // a link to a file not there yet: never made through it
    const later = path.join(w.dir, "pozdeji.txt");
    fs.rmSync(report);
    fs.symlinkSync(later, report);
    writeFresh(root, report, "# Reading\n");
    assert.ok(!fs.existsSync(later));
    // a folder of the research that leads out of it
    const away = path.join(w.dir, "pryc");
    fs.mkdirSync(away);
    fs.rmSync(readings, { recursive: true });
    fs.symlinkSync(away, readings);
    assert.throws(() => writeFresh(root, path.join(readings, "x.md"), "x"), (e: { code?: string }) => e.code === "read.outside");
    assert.deepEqual(fs.readdirSync(away), []);
    // the log of a run: appended, never through a link
    const runs = path.join(root, ".strom", "runs");
    fs.mkdirSync(runs, { recursive: true });
    const log = path.join(runs, "read-1.log");
    fs.symlinkSync(outside, log);
    appendLog(log, "čtenář\n");
    appendLog(log, "Lhoták\n");
    assert.equal(fs.readFileSync(outside, "utf8"), "Lhota\n");
    assert.ok(!fs.lstatSync(log).isSymbolicLink());
    assert.equal(fs.readFileSync(log, "utf8"), "čtenář\nLhoták\n");
  } finally {
    w.cleanup();
  }
});
