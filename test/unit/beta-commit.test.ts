// The branches beta (the development, the lines of the beta channel: the installers from the branch beta, run with
// STROM_CHANNEL=beta) and main (the releases, the stable lines): the texts there and back, and the whole way of the
// commits — a beta, a release for main, main back into beta, the next beta, a hotfix.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { AGENTS_FILE, backToBeta, betaAgents, betaChangelog, betaCommit, betaLock, betaPackage, betaVersionSource, CHANGELOGS, isBetaAgents, mergeChangelog, OWN, releaseCommit, stableAgents, stableChangelog, VERSION_FILE } from "../../scripts/beta-commit.ts";
import { hasGit } from "../helpers.ts";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
// the sources' own text, of the branch beta or of a release: main's text from either
const own = fs.readFileSync(path.join(ROOT, AGENTS_FILE), "utf8");
const main = isBetaAgents(own) ? stableAgents(own) : own;

test("the agents' text of the beta: every installer from the branch beta and run with STROM_CHANNEL=beta; main's stays stable", () => {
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
  // and back, to the letter; a line of the beta's text lost, or one more of the beta: the release stops
  assert.equal(stableAgents(beta), main);
  assert.throws(() => stableAgents(beta.replace("`STROM_CHANNEL=beta sh ", "`sh ")), /not found: `STROM_CHANNEL=beta sh/);
  assert.throws(() => stableAgents(`${beta}\nTry the beta.\n`), /a line of the beta channel is left/);
  assert.throws(() => stableAgents(`${beta}\nOr: \`sh /tmp/strom-install.sh\`\n`), /a line of main is among the beta's/);
});

test("the agents' text changed so that a line is not found, or a stable run is left: the beta stops", () => {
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
  // the next beta: its note in place of the last one; the release: none, and nothing else of a beta
  const beta5 = betaChangelog(log, file, note, "1.15.0-beta.5");
  assert.equal(betaChangelog(beta5, file, note, "1.15.0-beta.6"), betaChangelog(log, file, note, "1.15.0-beta.6"));
  assert.equal(stableChangelog(beta5, file, note, "1.15.0"), log);
  assert.throws(() => stableChangelog(beta5, file, note, "1.16.0"), /no section "## 1\.16\.0"/);
  assert.throws(() => stableChangelog(beta5.replace("- One.", "- One of the beta."), file, note, "1.15.0"), /CHANGELOG\.cs\.md:7: a beta is mentioned/);
  // "## 1.15.0" only: never "## 1.15.01" or "## 1x15x0"
  assert.throws(() => betaChangelog("## 1.15.01\n## 1x15x0\n", file, note, "1.15.0-beta.1"), /no section/);
});

test("two changelogs merged by sections: a new one of main before the first older one, one changed on one side as it is there, on both: a person", () => {
  const base = "# New\n\n## 1.14.0\n\n- Old.\n\n## 1.13.0\n\n- Older.\n";
  const ours = base.replace("## 1.14.0", "## 1.15.0\n\n- Ours — Привет.\n\n## 1.14.0").replace("- Older.", "- Older, put right.");
  const theirs = base.replace("## 1.14.0", "## 1.14.1\n\n- The fix.\n\n## 1.14.0").replace("- Old.", "- Old, put right.");
  assert.equal(mergeChangelog(base, ours, theirs), "# New\n\n## 1.15.0\n\n- Ours — Привет.\n\n## 1.14.1\n\n- The fix.\n\n## 1.14.0\n\n- Old, put right.\n\n## 1.13.0\n\n- Older, put right.\n");
  assert.equal(mergeChangelog(base, ours, base), ours);
  assert.equal(mergeChangelog(base, base.replace("- Old.", "- One way."), base.replace("- Old.", "- Another.")), undefined);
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
  const lock = `${JSON.stringify({ name: "x", version: "1.44.0", packages: { "": { version: "1.44.0" }, "node_modules/y": { version: "1.44.0" } } }, null, 2)}\n`;
  assert.equal(betaLock(lock, "1.45.0"), lock.replace("1.44.0", "1.45.0").replace("1.44.0", "1.45.0"));
  assert.throws(() => betaLock(lock.trim(), "1.45.0"), /not as npm writes it/);
  // the sources themselves: one line each to change, and they say the same version (test/unit/core.test.ts too)
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version as string;
  assert.ok(betaLock(fs.readFileSync(path.join(ROOT, "package-lock.json"), "utf8"), "9.9.9-beta.1").includes('"version": "9.9.9-beta.1"'));
  assert.match(betaPackage(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"), "9.9.9-beta.1"), /^  "version": "9\.9\.9-beta\.1",$/m);
  assert.match(betaVersionSource(fs.readFileSync(path.join(ROOT, VERSION_FILE), "utf8"), "9.9.9-beta.1"), /^export const VERSION = "9\.9\.9-beta\.1";$/m);
  assert.match(fs.readFileSync(path.join(ROOT, VERSION_FILE), "utf8"), new RegExp(`^export const VERSION = "${version.replace(/\./g, "\\.")}";$`, "m"));
});

test("the way of the commits: a beta, the release for main, main back into beta (work made meanwhile kept), the next beta, a hotfix with a conflict only a person settles", { skip: !hasGit }, () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "strom-beta-commit-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const read = (file: string, commit?: string) => (commit ? execFileSync("git", ["show", `${commit}:${file}`], { cwd: repo, encoding: "utf8" }) : fs.readFileSync(path.join(repo, file), "utf8"));
  const write = (files: Record<string, string>) => {
    for (const [file, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
      fs.writeFileSync(path.join(repo, file), text);
    }
  };
  const commit = (message: string, files: Record<string, string>) => {
    write(files);
    git("add", ".");
    git("commit", "-q", "-m", message);
    return git("rev-parse", "HEAD");
  };
  /** The section of a version added on top of each changelog. */
  const section = (version: string, point: string) => Object.fromEntries(CHANGELOGS.map(([f]) => [f, read(f).replace(/^## /m, `## ${version}\n\n- ${point}\n\n## `)]));
  const versions = (c: string) => [JSON.parse(read("package.json", c)).version, JSON.parse(read("package-lock.json", c)).packages[""].version, /VERSION = "(.*)"/.exec(read(VERSION_FILE, c))![1]];
  const differ = (a: string, b: string) => git("diff", "--name-only", a, b).split("\n").filter(Boolean).sort();
  const headings = (c: string) => read("CHANGELOG.cs.md", c).match(/^## .*/gm);
  /** What a push does to the remote's branch, as this clone sees it: a fast-forward only. */
  const push = (c: string, branch: string) => {
    git("merge-base", "--is-ancestor", `origin/${branch}`, c);
    git("update-ref", `refs/remotes/origin/${branch}`, c);
  };
  try {
    git("init", "-q", "-b", "main");
    git("config", "user.name", "t");
    git("config", "user.email", "t@example.org");
    const lock = `${JSON.stringify({ name: "strom-research", version: "1.14.0", packages: { "": { name: "strom-research", version: "1.14.0" } } }, null, 2)}\n`;
    const m0 = commit("Strom Research 1.14.0", {
      [AGENTS_FILE]: main,
      "README.md": "Ahoj — Grüße — Привет\n",
      "src/a.ts": "one\n",
      "package.json": '{\n  "name": "strom-research",\n  "version": "1.14.0",\n  "type": "module"\n}\n',
      "package-lock.json": lock,
      [VERSION_FILE]: 'export const VERSION = "1.14.0";\nexport const OTHER = 1;\n',
      ...Object.fromEntries(CHANGELOGS.map(([f]) => [f, `# ${f}\n\n## 1.14.0\n\n- Staré.\n`])),
    });
    git("update-ref", "refs/remotes/origin/main", m0);
    git("update-ref", "refs/remotes/origin/beta", m0);
    assert.throws(() => betaCommit(repo, "1.15.0-beta.1"), /on main: this step belongs to the branch beta/);
    git("switch", "-q", "-c", "beta");
    assert.throws(() => betaCommit(repo, "1.15.0-beta.1"), /CHANGELOG\.md: no section "## 1\.15\.0"/);
    assert.equal(git("status", "--porcelain"), "", "a beta refused leaves nothing behind");

    // the betas: commits of the branch itself
    commit("A feature", { "src/a.ts": "two — Новое\n", ...section("1.15.0", "Nové — Neu — Новое.") });
    const b1 = betaCommit(repo, "1.15.0-beta.1");
    assert.deepEqual(versions(b1), Array(3).fill("1.15.0-beta.1"));
    assert.equal(read(AGENTS_FILE, b1), betaAgents(main));
    assert.match(read("CHANGELOG.de.md", b1), /^## 1\.15\.0\n\n\*In Vorbereitung: die Betas bis 1\.15\.0-beta\.1\./m);
    push(b1, "beta");
    write({ "src/a.ts": "not committed\n" });
    assert.throws(() => betaCommit(repo, "1.15.0-beta.2"), /not clean/);
    git("checkout", "-q", "src/a.ts");
    for (const v of ["1.15.0", "1.15.0-rc.1"]) assert.throws(() => betaCommit(repo, v), /not a beta/);
    assert.throws(() => betaCommit(repo, "1.15.0-beta.1"), /not newer than 1\.15\.0-beta\.1/);
    commit("A fix", { "src/b.ts": "b\n" });
    const b2 = betaCommit(repo, "1.15.0-beta.2");
    assert.equal(git("log", "-1", "--format=%s"), "Strom Research 1.15.0-beta.2");
    assert.deepEqual(read("CHANGELOG.md", b2).match(/betas up to .*? T/g), ["betas up to 1.15.0-beta.2. T"]);
    push(b2, "beta");

    // the release: one commit on main's, the stable lines, nothing of the repository moved
    write({ "README.md": "not committed\n" });
    const r = releaseCommit(repo, "1.15.0");
    assert.equal(git("log", "-1", "--format=%P|%s", r), `${m0}|Strom Research 1.15.0`);
    assert.deepEqual(differ(r, b2), OWN);
    assert.deepEqual(versions(r), Array(3).fill("1.15.0"));
    assert.equal(read(AGENTS_FILE, r), main);
    for (const file of OWN) assert.doesNotMatch(read(file, r), /beta|Připravuje|Vorbereitung|przygotowaniu/i, file);
    assert.deepEqual([git("rev-parse", "HEAD"), git("status", "--porcelain")], [b2, "M README.md"]);
    git("checkout", "-q", "README.md");
    assert.throws(() => releaseCommit(repo, "1.15.0-beta.3"), /not a release/);
    assert.throws(() => releaseCommit(repo, "1.14.0"), /not newer than 1\.14\.0/);
    assert.throws(() => releaseCommit(repo, "1.16.0"), /no section "## 1\.16\.0"/);
    push(r, "main");
    assert.throws(() => betaCommit(repo, "1.15.0-beta.3"), /beta-commit\.ts back/);
    assert.throws(() => releaseCommit(repo, "1.16.0"), /the release would lose it/);

    // main back into beta: at once, and after more work on beta
    const back = backToBeta(repo)!;
    assert.equal(git("log", "-1", "--format=%P"), `${b2} ${r}`);
    assert.deepEqual(differ(back, r), [AGENTS_FILE]);
    assert.equal(backToBeta(repo), undefined, "nothing more to merge");
    git("reset", "-q", "--hard", b2);
    commit("Meanwhile", { "src/a.ts": "three\n", ...section("1.16.0", "Další.") });
    const later = backToBeta(repo)!;
    assert.equal(git("status", "--porcelain"), "");
    git("merge-base", "--is-ancestor", r, later);
    assert.equal(read("src/a.ts"), "three\n");
    assert.deepEqual(versions(later), Array(3).fill("1.15.0"));
    assert.deepEqual(headings(later), ["## 1.16.0", "## 1.15.0", "## 1.14.0"]);
    assert.doesNotMatch(read("CHANGELOG.cs.md"), /Připravuje/);

    // the next beta, and a hotfix off main beside it
    const b3 = betaCommit(repo, "1.16.0-beta.1");
    push(b3, "beta");
    git("switch", "-q", "-c", "hotfix/1.15.1", "origin/main");
    commit("The fix", { "src/b.ts": "b, right\n", [AGENTS_FILE]: main.replace("3. Run `strom`.", "3. Run `strom` now."), ...section("1.15.1", "Oprava.") });
    const h = releaseCommit(repo, "1.15.1");
    assert.equal(git("log", "-1", "--format=%P|%s", h), `${r}|Strom Research 1.15.1`);
    assert.deepEqual(differ(h, r), [...OWN, "src/b.ts"].sort());
    push(h, "main");
    git("switch", "-q", "beta");
    const fixed = backToBeta(repo)!;
    assert.equal(git("log", "-1", "--format=%P|%s"), `${b3} ${h}|Strom Research 1.15.1 back into beta`);
    assert.equal(read("src/b.ts"), "b, right\n");
    assert.equal(read("src/a.ts"), "three\n");
    assert.equal(read(AGENTS_FILE), betaAgents(read(AGENTS_FILE, h)));
    assert.deepEqual(versions(fixed), Array(3).fill("1.16.0-beta.1"));
    assert.deepEqual(headings(fixed), ["## 1.16.0", "## 1.15.1", "## 1.15.0", "## 1.14.0"]);
    assert.match(read("CHANGELOG.cs.md"), /^## 1\.16\.0\n\n\*Připravuje se: bety do 1\.16\.0-beta\.1\./m);
    push(betaCommit(repo, "1.16.0-beta.2"), "beta");

    // the same line changed by a hotfix and on beta: the merge waits, the own files are done already
    commit("On beta", { "src/b.ts": "b of beta\n" });
    git("switch", "-q", "-c", "hotfix/1.15.2", "origin/main");
    commit("Another fix", { "src/b.ts": "b of main\n", ...section("1.15.2", "Oprava.") });
    push(releaseCommit(repo, "1.15.2"), "main");
    git("switch", "-q", "beta");
    assert.throws(() => backToBeta(repo), /waits for a person in: src\/b\.ts — .*back into beta/);
    assert.equal(git("status", "--porcelain").split("\n").filter((l) => /^(U.|.U|AA) /.test(l)).join(), "UU src/b.ts");
    commit("Strom Research 1.15.2 back into beta", { "src/b.ts": "b of both\n" });
    assert.equal(backToBeta(repo), undefined);
    assert.deepEqual(versions("HEAD"), Array(3).fill("1.16.0-beta.2"));
    // the release of what beta holds: one commit after main's hotfixes
    const last = releaseCommit(repo, "1.16.0");
    assert.deepEqual(differ(last, "HEAD"), OWN);
    assert.deepEqual(headings(last), ["## 1.16.0", "## 1.15.2", "## 1.15.1", "## 1.15.0", "## 1.14.0"]);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});
