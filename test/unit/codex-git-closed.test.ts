// The research's .git closed to Codex (N7): writable to its sandbox only where strom itself has to work inside it — a
// folder whose rules (.codex/rules/strom.rules) Codex does not read. Else a process of the agent's that outlives its
// session could change .git/config under the strom outside.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { codexArgs, codexResumeArgs } from "../../src/runners/codex.ts";
import { conversationArgs } from "../../src/agents/launch.ts";
import { codexRules } from "../../src/agents/files.ts";
import { CODEX_RULES } from "../../src/core/codexhook.ts";
import type { Tree } from "../../src/core/tree.ts";
import type { Env } from "../../src/core/paths.ts";

const RULE = codexRules({ env: {} } as unknown as Tree);

function research(config: (root: string) => string, rules: string | undefined = RULE): { root: string; env: Env; clean: () => void } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-codexgit-"));
  const root = path.join(dir, "Lhotákovi Přední");
  const home = path.join(dir, "codex");
  fs.mkdirSync(path.join(root, ".codex", "rules"), { recursive: true });
  fs.mkdirSync(home);
  if (rules !== undefined) fs.writeFileSync(path.join(root, CODEX_RULES), rules);
  fs.writeFileSync(path.join(home, "config.toml"), config(root));
  return { root, env: { CODEX_HOME: home, HOME: dir }, clean: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
const project = (folder: string, level: string) => `[projects.${JSON.stringify(folder)}]\ntrust_level = "${level}"\n`;

/** The folders Codex's sandbox may write, of a run, of one resumed and of a conversation. */
function roots(root: string, env: Env | undefined): string[][] {
  const at = (args: string[]) => JSON.parse(args.find((a) => a.startsWith("sandbox_workspace_write.writable_roots="))!.split("=").slice(1).join("=")) as string[];
  const o = { cwd: root, shared: "/s", permissions: "auto" as const, ...(env ? { env } : {}) };
  return [
    at(codexArgs(o)),
    at(codexResumeArgs("abc", o)),
    ...(["ask", "auto"] as const).map((level) => at(conversationArgs("codex", { root, shared: "/s", kickoff: "k", settingsFile: "x", level, ...(env ? { env } : {}) }))),
  ];
}

test("Codex: .git of a research it trusts is never among the folders its sandbox writes", () => {
  for (const as of [(r: string) => r, (r: string) => fs.realpathSync(r)]) {
    const w = research((root) => project(as(root), "trusted"));
    for (const r of roots(w.root, w.env)) assert.deepEqual(r, ["/s"]);
    w.clean();
  }
  // an isolated installation says itself that the folder is trusted (codexTrust)
  const iso = research(() => "");
  for (const r of roots(iso.root, { ...iso.env, STROM_ISOLATED: "1" })) assert.deepEqual(r, ["/s"]);
  iso.clean();
});

test("Codex: where strom's rules are not read, strom works in the sandbox and .git stays writable — or nothing would be saved", () => {
  const open = (w: ReturnType<typeof research>, env: Env | undefined = w.env) => {
    for (const r of roots(w.root, env)) assert.deepEqual(r, [path.join(w.root, ".git"), "/s"]);
    w.clean();
  };
  open(research(() => ""));
  open(research((root) => project(root, "untrusted")));
  open(research((root) => project(path.dirname(root), "trusted")));
  // told both: not trusted wins (Codex reads the folder as the system resolves it)
  if (process.platform === "darwin") open(research((root) => project(root, "trusted") + project(fs.realpathSync(root), "untrusted")));
  // trusted, but with no rules, or with none that lets strom out
  const none = research((root) => project(root, "trusted"));
  fs.rmSync(path.join(none.root, CODEX_RULES));
  open(none);
  open(research((root) => project(root, "trusted"), RULE.replace('decision = "allow"', 'decision = "prompt"')));
  // its settings not known: as before
  const unknown = research((root) => project(root, "trusted"));
  for (const r of roots(unknown.root, undefined)) assert.deepEqual(r, [path.join(unknown.root, ".git"), "/s"]);
  unknown.clean();
});
