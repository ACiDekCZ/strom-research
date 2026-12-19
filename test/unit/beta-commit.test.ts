// The beta's commit on the branch beta: the sources' tree with the agents' text of the beta channel — the installers
// from the branch beta, run with STROM_CHANNEL=beta — and nothing else changed; the branch main keeps the stable text.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { AGENTS_FILE, betaAgents, betaChangelog, betaCommit, betaPackage, betaVersionSource, CHANGELOGS, isBetaAgents, VERSION_FILE } from "../../scripts/beta-commit.ts";
import { hasGit } from "../helpers.ts";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const main = fs.readFileSync(path.join(ROOT, AGENTS_FILE), "utf8");
// the branch beta's tree (the tag's workflow tests it) has the beta's text already: main's is checked on main
const onBeta = isBetaAgents(main) && "the branch beta's tree: main's agents' text is checked on main";

test("the agents' text of the beta: every installer from the branch beta and run with STROM_CHANNEL=beta; main's stays stable", { skip: onBeta }, () => {
  const beta = betaAgents(main);
  assert.doesNotMatch(beta, /strom-research\/(?:tree\/)?main\/install|stromapp\.info\/research\/install\./);
  assert.match(beta, /raw\.githubusercontent\.com\/ACiDekCZ\/strom-research\/beta\/install\/install\.ps1 -OutFile/);
  assert.match(beta, /`\$env:STROM_CHANNEL='beta'; Get-Content -Raw -Encoding UTF8 "\$env:TEMP\\strom-install\.ps1" \| iex`/);
  assert.match(beta, /raw\.githubusercontent\.com\/ACiDekCZ\/strom-research\/beta\/install\/install\.sh -o \/tmp\/strom-install\.sh/);
  assert.match(beta, /`STROM_CHANNEL=beta sh \/tmp\/strom-install\.sh`/);
  assert.match(beta, /`\$env:STROM_CHANNEL='beta'; irm https:\/\/raw\.githubusercontent\.com\/ACiDekCZ\/strom-research\/beta\/install\/install\.ps1 \| iex`/);
  assert.match(beta, /`curl -fsSL https:\/\/raw\.githubusercontent\.com\/ACiDekCZ\/strom-research\/beta\/install\/install\.sh \| STROM_CHANNEL=beta sh`/);
  assert.match(beta, /tree\/beta\/install/);
  assert.match(beta, /^This is the beta channel of strom/m);
  // the rest of the text as it is
  assert.match(beta, /^3\. Run `strom`\./m);
  // main's own text: stable, nothing of a beta
  assert.doesNotMatch(main, /beta/i);
  assert.match(main, /strom-research\/main\/install\/install\.sh -o \/tmp\/strom-install\.sh/);
  assert.equal(isBetaAgents(main), false);
  assert.equal(isBetaAgents(beta), true);
});

test("the agents' text changed so that a line is not found, or a stable run is left: the beta stops", { skip: onBeta }, () => {
  assert.throws(() => betaAgents(main.replace("`sh /tmp/strom-install.sh`", "`bash /tmp/strom-install.sh`")), /not found: `sh \/tmp\/strom-install\.sh`/);
  assert.throws(() => betaAgents(main + "\nOr: `curl -fsSL https://stromapp.info/research/install.sh | sh`\n"), /production install address/);
  assert.throws(() => betaAgents(main + "\nOr: `irm https://example.org/install.ps1 | iex`\n"), /without STROM_CHANNEL=beta/);
});

test("the changelogs of the beta: the section of the version being prepared says so in its language; no section, or two: the beta stops", () => {
  const log = "# What's new\n\n## 1.15.0\n\n*Goes with the app.*\n\n- One.\n\n## 1.14.0\n\n- Old.\n";
  const [file, note] = CHANGELOGS.find(([f]) => f === "CHANGELOG.cs.md")!;
  assert.equal(betaChangelog(log, file, note, "1.15.0-beta.5"), "# What's new\n\n## 1.15.0\n\n*Připravuje se: bety do 1.15.0-beta.5. Oddíl bude úplný s vydáním.*\n\n*Goes with the app.*\n\n- One.\n\n## 1.14.0\n\n- Old.\n");
  assert.throws(() => betaChangelog(log, file, note, "1.16.0-beta.1"), /CHANGELOG\.cs\.md: no section "## 1\.16\.0"/);
  assert.throws(() => betaChangelog(log.replace("## 1.14.0", "## 1.15.0"), file, note, "1.15.0-beta.1"), /more than one section/);
  // "## 1.15.0" only: never "## 1.15.01" or "## 1x15x0"
  assert.throws(() => betaChangelog("## 1.15.01\n## 1x15x0\n", file, note, "1.15.0-beta.1"), /no section/);
});

test("the beta's version in its tree: package.json and VERSION say X.Y.Z-beta.N, nothing else of them changes; no line to change: the beta stops", () => {
  const pkg = '{\n  "name": "strom-research",\n  "version": "1.44.0",\n  "engines": {\n    "node": ">=24"\n  },\n  "x": { "version": "keep" }\n}\n';
  assert.equal(betaPackage(pkg, "1.45.0-beta.3"), pkg.replace('"version": "1.44.0"', '"version": "1.45.0-beta.3"'));
  assert.throws(() => betaPackage('{"name": "x"}\n', "1.45.0-beta.3"), /package\.json: no version/);
  assert.throws(() => betaPackage('{"name": "x", "version": "1.44.0"}\n', "1.45.0-beta.3"), /no line/);
  const code = '// strom — Grüße — Привет\nexport const VERSION = "1.44.0";\nconst other = "export const VERSION";\n';
  assert.equal(betaVersionSource(code, "1.45.0-beta.3"), code.replace('VERSION = "1.44.0"', 'VERSION = "1.45.0-beta.3"'));
  assert.throws(() => betaVersionSource("const x = 1;\n", "1.45.0-beta.3"), /no line/);
  assert.throws(() => betaVersionSource(code + code, "1.45.0-beta.3"), /more than one/);
  // the sources themselves: one line each to change, and they say the same version (test/unit/core.test.ts too)
  const own = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version as string;
  assert.match(betaPackage(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"), "9.9.9-beta.1"), /^  "version": "9\.9\.9-beta\.1",$/m);
  assert.match(betaVersionSource(fs.readFileSync(path.join(ROOT, VERSION_FILE), "utf8"), "9.9.9-beta.1"), /^export const VERSION = "9\.9\.9-beta\.1";$/m);
  assert.match(fs.readFileSync(path.join(ROOT, VERSION_FILE), "utf8"), new RegExp(`^export const VERSION = "${own.replace(/\./g, "\\.")}";$`, "m"));
});

test("the beta's commit: HEAD's tree with the beta's agents' text, its parent the base, nothing else changed — the working tree, index and branches untouched", { skip: !hasGit || onBeta }, () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "strom-beta-commit-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.org", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.org" } }).trim();
  try {
    git("init", "-q", "-b", "main");
    // betaCommit takes the repository's identity, as in a release; the test's HOME has no ~/.gitconfig
    git("config", "user.name", "t");
    git("config", "user.email", "t@example.org");
    fs.mkdirSync(path.join(repo, "install"));
    fs.writeFileSync(path.join(repo, AGENTS_FILE), main);
    fs.writeFileSync(path.join(repo, "README.md"), "Ahoj — Grüße — Привет\n");
    const pkg = '{\n  "name": "strom-research",\n  "version": "1.14.0",\n  "type": "module"\n}\n';
    const code = 'export const VERSION = "1.14.0";\nexport const OTHER = 1;\n';
    fs.writeFileSync(path.join(repo, "package.json"), pkg);
    fs.mkdirSync(path.join(repo, "src", "core"), { recursive: true });
    fs.writeFileSync(path.join(repo, VERSION_FILE), code);
    const logs = Object.fromEntries(CHANGELOGS.map(([file]) => [file, `# ${file}\n\n## 1.15.0\n\n- Nové — Neu — Новое.\n`]));
    for (const [file, text] of Object.entries(logs)) fs.writeFileSync(path.join(repo, file), text);
    git("add", ".");
    git("commit", "-q", "-m", "one");
    const base = git("rev-parse", "HEAD");
    fs.writeFileSync(path.join(repo, "README.md"), "two\n");
    git("commit", "-q", "-am", "two");
    fs.writeFileSync(path.join(repo, "README.md"), "not committed\n");
    const head = git("rev-parse", "HEAD");
    const c = betaCommit(repo, "1.15.0-beta.2", base);
    assert.equal(git("log", "-1", "--format=%P|%s", c), `${base}|Strom Research 1.15.0-beta.2`);
    assert.deepEqual(git("diff", "--name-only", c, "HEAD").split("\n").sort(), [AGENTS_FILE, ...CHANGELOGS.map(([file]) => file), "package.json", VERSION_FILE].sort());
    // the beta's tree names the beta (v1.44.0-beta.18 said 1.43.0): package.json and VERSION
    assert.equal(JSON.parse(git("show", `${c}:package.json`)).version, "1.15.0-beta.2");
    assert.equal(git("show", `${c}:${VERSION_FILE}`) + "\n", code.replace('"1.14.0"', '"1.15.0-beta.2"'));
    assert.equal(fs.readFileSync(path.join(repo, "package.json"), "utf8"), pkg);
    assert.equal(git("show", `${c}:${AGENTS_FILE}`) + "\n", betaAgents(main));
    for (const [file, note] of CHANGELOGS) assert.equal(git("show", `${c}:${file}`) + "\n", betaChangelog(logs[file]!, file, note, "1.15.0-beta.2"));
    assert.match(git("show", `${c}:CHANGELOG.de.md`), /^## 1\.15\.0\n\n\*In Vorbereitung: die Betas bis 1\.15\.0-beta\.2\./m);
    assert.equal(git("show", `${c}:README.md`), "two");
    // nothing of the repository moved
    assert.equal(git("rev-parse", "HEAD"), head);
    assert.equal(git("branch", "--list"), "* main");
    assert.equal(git("status", "--porcelain"), "M README.md");
    assert.equal(fs.readFileSync(path.join(repo, AGENTS_FILE), "utf8"), main);
    assert.throws(() => betaCommit(repo, "1.15.0", base), /not a beta/);
    assert.throws(() => betaCommit(repo, "1.15.0-rc.1", base), /not a beta/);
    // a beta of a version the changelogs have no section for: no commit
    assert.throws(() => betaCommit(repo, "1.16.0-beta.1", base), /CHANGELOG\.md: no section "## 1\.16\.0"/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});
