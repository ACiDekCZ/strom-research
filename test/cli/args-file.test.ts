// B079: strom --args-file <file|-> — the command line read from a file (or stdin), no shell in between. On Windows an
// agent's text with % ! ^ & | < > would be read by cmd.exe (strom.cmd) as its own; through a file it reaches strom as
// it is, for any command (session close, read, …: strom batch takes writing commands only). The tree's shell hook on
// Windows refuses strom through cmd.exe with such words and says this way; Git Bash's strom is left alone. The tree's
// rules on Windows allow PowerShell's strom (strom.cmd) only where Claude Code has no Git Bash.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { agentsMd, claudeSettings } from "../../src/agents/files.ts";
import { guideText } from "../../src/commands/guide.ts";
import { answerShellEvent } from "../../src/core/bridgeguard.ts";

const opts = { skip: !hasGit };
const INJ = "X%CMDCMDLINE:~-1%&type nul>INJ079&rem";
const TEXT = `${INJ} — Lhoták z Lhoty 1890–1900, „uvozovky“, 'jednoduché', Пётр, 李, !x! ^ | < >`;

async function lastNote(w: World, root: string): Promise<string> {
  const session = (await w.ok(["session", "show", "--json"], { cwd: root })).json.session;
  return session.notes.at(-1).text;
}

test("strom --args-file: a text with what cmd.exe would read reaches strom as it is — a file, UTF-16, stdin, lines (B079)", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const root = w.treeDir("Lhotákovi");
    await w.ok(["session", "start"], { cwd: root });
    const file = path.join(root, "notes", "b079.txt");
    // the word strom first (as typed) is left out; a quoted text keeps everything
    fs.writeFileSync(file, `strom session note "${TEXT.replace(/"/g, '\\"')}"\n`);
    await w.ok(["--args-file", "notes/b079.txt"], { cwd: root });
    assert.equal(await lastNote(w, root), TEXT);
    assert.equal(fs.existsSync(path.join(root, "INJ079")), false, "nothing run");
    // the same as given directly: decomposed (NFD) input stored the way a direct argument is
    const nfd = "Lhoták a Lhota — Пётр".normalize("NFD");
    fs.writeFileSync(file, `session note '${nfd}'`);
    await w.ok(["--args-file=notes/b079.txt"], { cwd: root });
    const viaFile = await lastNote(w, root);
    await w.ok(["session", "note", nfd], { cwd: root });
    assert.equal(viaFile, await lastNote(w, root));
    // PowerShell 5.1's Out-File: UTF-16 with its BOM
    fs.writeFileSync(file, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(`session note "Lhoták & 李 100%"\r\n`, "utf16le")]));
    await w.ok(["--args-file", "notes/b079.txt"], { cwd: root });
    assert.equal(await lastNote(w, root), "Lhoták & 李 100%");
    // a UTF-8 BOM, a text over lines in its quotes, options after --args-file
    fs.writeFileSync(file, `\ufeffsession note "první řádek\ndruhý & třetí"`);
    const r = await w.ok(["--args-file", "notes/b079.txt", "--json"], { cwd: root });
    assert.ok(r.json, "--json after the file read");
    assert.equal(await lastNote(w, root), "první řádek\ndruhý & třetí");
    // stdin
    await w.ok(["--args-file", "-"], { cwd: root, stdin: `session note "ze vstupu: 50% & víc"` });
    assert.equal(await lastNote(w, root), "ze vstupu: 50% & víc");
  } finally {
    w.cleanup();
  }
});

test("strom --args-file: what it cannot read is said with the way on, nothing written (B079)", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const root = w.treeDir("Lhotákovi");
    await w.ok(["session", "start"], { cwd: root });
    const file = path.join(root, "notes", "b079.txt");
    // Windows' ANSI text (Set-Content in PowerShell 5.1): never misread letters
    fs.writeFileSync(file, Buffer.from([...Buffer.from("session note 'Lhot"), 0xe1, 0x6b, 0x27]));
    let r = await w.run(["--args-file", "notes/b079.txt"], { cwd: root });
    assert.notEqual(r.code, 0);
    assert.match(r.err, /not UTF-8/u);
    r = await w.run(["--args-file", "notes/chybi.txt"], { cwd: root });
    assert.notEqual(r.code, 0);
    assert.match(r.err, /no such file/u);
    fs.writeFileSync(file, `session note "neuzavřená`);
    r = await w.run(["--args-file", "notes/b079.txt"], { cwd: root });
    assert.match(r.err, /unclosed double quote/u);
    fs.writeFileSync(file, `--args-file notes/b079.txt`);
    r = await w.run(["--args-file", "notes/b079.txt"], { cwd: root });
    assert.match(r.err, /cannot be given inside/u);
    r = await w.run(["--args-file"], { cwd: root });
    assert.match(r.err, /needs a file/u);
    const session = (await w.ok(["session", "show", "--json"], { cwd: root })).json.session;
    assert.equal(session.notes.length, 0);
    // the option is in strom's help among the global ones
    assert.match((await w.ok(["help"])).out, /--args-file <file\|->/u);
  } finally {
    w.cleanup();
  }
});

test("the tree on Windows: its hook refuses strom through cmd.exe with such words, Git Bash's strom passes; rules by Git Bash (B079)", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const root = w.treeDir("Lhotákovi");
    const ev = (tool: string, command: string) => ({ tool, command, cwd: root });
    const win = { cwd: root, env: w.env, platform: "win32" as const };
    for (const [tool, command] of [
      ["PowerShell", `strom session note "${INJ}"`],
      ["PowerShell", `& 'C:\\Program Files\\Strom\\strom.cmd' task add "a&b"`],
      ["Bash", `strom.cmd session note "${INJ}"`],
      ["Bash", `cmd /c strom session note "50%"`],
      ["run_terminal_command", `strom session note "${INJ}"`],
      ["mcp__terminal__run_in_terminal", `strom session note "${INJ}"`],
    ]) {
      const a = answerShellEvent({ ...ev(tool!, command!), ...(tool!.startsWith("mcp__") ? { terminal: true as const } : {}) }, win);
      assert.equal(a.decision, "deny", `${tool}: ${command}`);
      assert.match(a.reason!, /strom --args-file notes\/<file>\.txt/u);
    }
    for (const [tool, command] of [
      ["Bash", `strom session note "${INJ}"`],
      ["PowerShell", "strom --args-file notes/b079.txt"],
      ["PowerShell", "strom person list | Select-Object -First 5"],
      ["PowerShell", `strom session note "Lhoták 1890-1900 Пётр 李"`],
    ])
      assert.equal(answerShellEvent(ev(tool!, command!), win).decision, undefined, `${tool}: ${command}`);
    // macOS and Linux: nothing new
    for (const platform of ["darwin", "linux"] as const) assert.equal(answerShellEvent(ev("PowerShell", `strom session note "${INJ}"`), { ...win, platform }).decision, undefined);

    // the tree's rules for Claude Code: Git Bash here → strom in Bash alone; none → PowerShell's too (its only shell)
    const bash = path.join(w.dir, "Git Lhota", "bin", "bash.exe");
    fs.mkdirSync(path.dirname(bash), { recursive: true });
    fs.writeFileSync(bash, "");
    const none = { ProgramFiles: path.join(w.dir, "žádné"), "ProgramFiles(x86)": path.join(w.dir, "žádné"), PATH: "" };
    const allow = (env: Record<string, string>, platform: NodeJS.Platform) => (claudeSettings(Tree.open(root, { ...w.env, ...env }), platform) as { permissions: { allow: string[] } }).permissions.allow;
    const withBash = allow({ ...none, CLAUDE_CODE_GIT_BASH_PATH: bash }, "win32");
    assert.ok(withBash.includes("Bash(strom:*)"));
    assert.ok(!withBash.includes("PowerShell(strom:*)"), "not strom.cmd through PowerShell");
    const noBash = allow(none, "win32");
    assert.ok(noBash.includes("Bash(strom:*)") && noBash.includes("PowerShell(strom:*)"));
    assert.ok(allow({ ...none, CLAUDE_CODE_GIT_BASH_PATH: bash }, "darwin").includes("PowerShell(strom:*)"), "macOS: as before");
    // what the agent reads: AGENTS.md and the guide on Windows name Git Bash's strom and the file
    const tree = Tree.open(root, w.env);
    assert.match(agentsMd(tree, "win32"), /On Windows run strom from Bash \(Git Bash: `strom …`\)/u);
    assert.match(guideText("cs", "https://stromapp.info/", undefined, "win32"), /\n- On Windows run strom from Bash \(Git Bash: strom …\).*strom --args-file notes\/<file>\.txt/u);
    for (const other of ["darwin", "linux"] as const) {
      assert.doesNotMatch(agentsMd(tree, other), /Git Bash/u);
      assert.doesNotMatch(guideText("cs", "https://stromapp.info/", undefined, other), /Git Bash/u);
    }
    // the settings written here keep their shape
    assert.ok(Array.isArray((readJsonFile(path.join(root, ".claude", "settings.json")) as { permissions: { allow: unknown } }).permissions.allow));
  } finally {
    w.cleanup();
  }
});
