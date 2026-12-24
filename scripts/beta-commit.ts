// The steps between the branches beta (the development) and main (the releases, one commit each):
//
//   node scripts/beta-commit.ts beta X.Y.Z-beta.N    on beta: the commit of a beta (its version, the changelogs' note)
//   node scripts/beta-commit.ts release X.Y.Z [base] prints the hash of the release's one commit for main (base: origin/main)
//   node scripts/beta-commit.ts back [main]          on beta: what main has more (a release, a hotfix) merged back
//
// The branch beta carries the lines of the beta channel for good, main the stable ones. They differ in OWN files only:
// - install/AGENTS.md, the text an agent reads to install strom (beta.stromapp.info/research/AGENTS.md leads to the
//   branch beta): on beta the installers from the branch beta, run with STROM_CHANNEL=beta (a redirect cannot pass it
//   on), the source's link to the branch beta. Every rewrite must find its text: a changed AGENTS.md stops the release
//   or the beta instead of quietly giving an agent the other channel.
// - the changelogs (CHANGELOG.md, .cs.md, .de.md, .pl.md — what strom --version and strom update link to): on beta the
//   section of the version being prepared says so, in its language; the release goes without the note. A version with
//   no section in each of them stops: every beta writes its changes there.
// - the version: package.json, package-lock.json and VERSION in src/core/tree.ts say X.Y.Z-beta.N on beta, so what runs
//   from its sources (a showcase, the tag's tests) names the beta, never the release before it (v1.44.0-beta.18 said 1.43.0).
//
// `release` makes its commit with a temporary index: nothing in the working tree, the index or a branch changes, and it
// refuses a branch that lacks something of main (a hotfix not merged back would be lost). Nothing here pushes or tags:
// that stays the person's steps.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { compareVersions } from "../src/core/semver.ts";
import { releaseKind } from "./npm-channel.ts";

const RAW = "https://raw.githubusercontent.com/ACiDekCZ/strom-research/";
/** The file of the agents' text in the sources. */
export const AGENTS_FILE = "install/AGENTS.md";

/** [find, replace]: plain text, every occurrence; each must be there. */
const REWRITES: [string, string][] = [
  ["# Strom Research — for AI agents\n", "# Strom Research — for AI agents (beta channel)\n"],
  [
    "Talk to the user in\ntheir language.\n",
    "Talk to the user in\ntheir language.\n\nThis is the beta channel of strom: its newest versions to try before they are\nreleased. The installers below are run with STROM_CHANNEL=beta, and\n`strom update` then stays on the beta (`strom update --channel stable` goes back).\n",
  ],
  ['`Get-Content -Raw -Encoding UTF8 "$env:TEMP\\strom-install.ps1" | iex`', '`$env:STROM_CHANNEL=\'beta\'; Get-Content -Raw -Encoding UTF8 "$env:TEMP\\strom-install.ps1" | iex`'],
  ["`sh /tmp/strom-install.sh`", "`STROM_CHANNEL=beta sh /tmp/strom-install.sh`"],
  [
    '`powershell -ExecutionPolicy Bypass -c "irm https://stromapp.info/research/install.ps1 | iex"` on Windows',
    `\`$env:STROM_CHANNEL='beta'; irm ${RAW}beta/install/install.ps1 | iex\` in PowerShell on Windows`,
  ],
  [`${RAW}main/install/install.sh | sh\``, `${RAW}beta/install/install.sh | STROM_CHANNEL=beta sh\``],
  [`${RAW}main/install/`, `${RAW}beta/install/`],
  ["strom-research/tree/main/install", "strom-research/tree/beta/install"],
];

/** The agents' text is already the branch beta's (its tree: the tag's workflow runs the tests there). */
export function isBetaAgents(text: string): boolean {
  return text.startsWith(REWRITES[0]![1]);
}

/** The agents' text of the branch main as the branch beta gives it; a line not found, or a stable one left: an error. */
export function betaAgents(text: string): string {
  let out = text;
  for (const [find, replace] of REWRITES) {
    if (!out.includes(find)) throw new Error(`${AGENTS_FILE}: not found: ${find.trim()}`);
    out = out.split(find).join(replace);
  }
  if (/stromapp\.info\/research\/install\./.test(out)) throw new Error(`${AGENTS_FILE}: a production install address is left`);
  if (/strom-research\/(?:(?:tree|blob)\/)?main\/install/.test(out)) throw new Error(`${AGENTS_FILE}: an installer from the branch main is left`);
  const stable = /(?<!STROM_CHANNEL=beta )\bsh \/tmp\/|\| sh`/.test(out) || (out.match(/`[^`]*\| iex`/g) ?? []).some((run) => !run.includes("$env:STROM_CHANNEL='beta'"));
  if (stable) throw new Error(`${AGENTS_FILE}: an installer run without STROM_CHANNEL=beta is left`);
  return out;
}

/** The way back: the branch beta's text as main gives it. Only what betaAgents makes of it exactly; else an error. */
export function stableAgents(text: string): string {
  let out = text;
  for (const [find, replace] of REWRITES) {
    if (!out.includes(replace)) throw new Error(`${AGENTS_FILE}: not found: ${replace.trim()}`);
    out = out.split(replace).join(find);
  }
  if (/beta/i.test(out)) throw new Error(`${AGENTS_FILE}: a line of the beta channel is left`);
  if (betaAgents(out) !== text) throw new Error(`${AGENTS_FILE}: a line of main is among the beta's`);
  return out;
}

/** The changelogs and the note of the version being prepared, in each one's language. */
export const CHANGELOGS: [file: string, note: (version: string) => string][] = [
  ["CHANGELOG.md", (v) => `*In preparation: the betas up to ${v}. The section is complete with the release.*`],
  ["CHANGELOG.cs.md", (v) => `*Připravuje se: bety do ${v}. Oddíl bude úplný s vydáním.*`],
  ["CHANGELOG.de.md", (v) => `*In Vorbereitung: die Betas bis ${v}. Der Abschnitt ist mit dem Release vollständig.*`],
  ["CHANGELOG.pl.md", (v) => `*W przygotowaniu: bety do ${v}. Sekcja będzie kompletna z wydaniem.*`],
];

/** A changelog without the note of the betas, in whatever section it is. */
function withoutNote(text: string, note: (version: string) => string): string {
  const [before, after] = note("\0").split("\0").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.replace(new RegExp(`\\n\\n${before}\\d+\\.\\d+\\.\\d+-beta\\.\\d+${after}(?=\\n|$)`, "g"), "");
}

/** Where the text of the version's one section begins; no section, or more of them: an error. */
function sectionAt(text: string, file: string, version: string): number {
  const base = version.split("-")[0]!;
  const heading = new RegExp(`^## ${base.replace(/\./g, "\\.")}[ \\t]*$`, "gm");
  const found = [...text.matchAll(heading)];
  if (found.length !== 1) throw new Error(`${file}: ${found.length ? "more than one section" : "no section"} "## ${base}" — each beta writes its changes there (en, cs, de, pl)`);
  return found[0]!.index! + found[0]![0].length;
}

/** A changelog as the branch beta gives it: the one note under the section of the version (X.Y.Z of X.Y.Z-beta.N). */
export function betaChangelog(text: string, file: string, note: (version: string) => string, version: string): string {
  const bare = withoutNote(text, note);
  const at = sectionAt(bare, file, version);
  return `${bare.slice(0, at)}\n\n${note(version)}${bare.slice(at)}`;
}

/** A changelog as a release gives it: the section of its version there, no note, nothing of a beta. */
export function stableChangelog(text: string, file: string, note: (version: string) => string, version: string): string {
  const out = withoutNote(text, note);
  sectionAt(out, file, version);
  const left = out.split("\n").findIndex((line) => /beta/i.test(line));
  if (left >= 0) throw new Error(`${file}:${left + 1}: a beta is mentioned — nothing of it in a release`);
  return out;
}

/** The parts of a changelog: what is before the first section (key ""), then each "## X.Y.Z" with its text. */
function parts(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const part of text.split(/^(?=## )/m)) {
    const key = /^## (.*)/.exec(part)?.[1]!.trim() ?? "";
    out.set(key, (out.get(key) ?? "") + part);
  }
  return out;
}

/**
 * A changelog of two branches merged section by section (git would mix the points of two new sections): a section only
 * main has goes before the first older one; one changed on both sides: undefined, a person decides.
 */
export function mergeChangelog(base: string, ours: string, theirs: string): string | undefined {
  const [b, o, t] = [parts(base), parts(ours), parts(theirs)];
  const out = [...o];
  for (const [key, text] of t) {
    const mine = o.get(key);
    if (mine === text || text === b.get(key)) continue;
    if (mine === undefined) {
      const older = out.findIndex(([k]) => k !== "" && compareVersions(k, key) < 0);
      out.splice(older < 0 ? out.length : older, 0, [key, text]);
    } else if (mine === b.get(key)) out[out.findIndex(([k]) => k === key)] = [key, text];
    else return undefined;
  }
  return out.map(([, text]) => text).join("");
}

/** The file and the line of the code's own version. */
export const VERSION_FILE = "src/core/tree.ts";
const VERSION_LINE = /^export const VERSION = "[^"\n]*";$/m;

/** package.json with the version given; anything else of it as it is (its formatting too). */
export function betaPackage(text: string, version: string): string {
  const parsed = JSON.parse(text) as { version?: unknown };
  if (typeof parsed.version !== "string") throw new Error("package.json: no version");
  const line = /^(  "version": )"[^"\n]*"(,?)$/m;
  if (!line.test(text)) throw new Error('package.json: no line `  "version": "…",`');
  const out = text.replace(line, (_all, head: string, comma: string) => `${head}${JSON.stringify(version)}${comma}`);
  if ((JSON.parse(out) as { version: string }).version !== version) throw new Error(`package.json: the version is not ${version}`);
  return out;
}

/** package-lock.json with the version given, in its two places; written as npm writes it. */
export function betaLock(text: string, version: string): string {
  const lock = JSON.parse(text) as { version?: string; packages?: Record<string, { version?: string }> };
  const write = () => `${JSON.stringify(lock, null, 2)}\n`;
  const own = lock.packages?.[""];
  if (!lock.version || !own?.version || write() !== text) throw new Error("package-lock.json: not as npm writes it (npm install --package-lock-only)");
  lock.version = own.version = version;
  return write();
}

/** src/core/tree.ts with VERSION the one given; one line, found once. */
export function betaVersionSource(text: string, version: string): string {
  const found = text.match(new RegExp(VERSION_LINE.source, "gm")) ?? [];
  if (found.length !== 1) throw new Error(`${VERSION_FILE}: ${found.length ? "more than one" : "no"} line \`export const VERSION = "…";\``);
  return text.replace(VERSION_LINE, `export const VERSION = ${JSON.stringify(version)};`);
}

/** The only files the branch beta and a release's commit differ in. */
export const OWN = [AGENTS_FILE, ...CHANGELOGS.map(([file]) => file), "package.json", "package-lock.json", VERSION_FILE].sort();

/** The own files, read by `read`, as the branch beta or a release (by the version's kind) has them. */
function ownFiles(read: (file: string) => string, version: string): Map<string, string> {
  const beta = releaseKind(version) === "beta";
  const agents = read(AGENTS_FILE);
  const out = new Map<string, string>();
  if (beta) out.set(AGENTS_FILE, isBetaAgents(agents) ? betaAgents(stableAgents(agents)) : betaAgents(agents));
  else out.set(AGENTS_FILE, stableAgents(isBetaAgents(agents) ? agents : betaAgents(agents)));
  for (const [file, note] of CHANGELOGS) out.set(file, (beta ? betaChangelog : stableChangelog)(read(file), file, note, version));
  out.set("package.json", betaPackage(read("package.json"), version));
  out.set("package-lock.json", betaLock(read("package-lock.json"), version));
  out.set(VERSION_FILE, betaVersionSource(read(VERSION_FILE), version));
  return out;
}

const SETTLED = "git status, then commit or put aside what is there";

function run(cwd: string, args: string[], opts: { input?: string; env?: NodeJS.ProcessEnv } = {}) {
  return spawnSync("git", args, { cwd, encoding: "utf8", input: opts.input, env: { ...process.env, ...opts.env }, maxBuffer: 1 << 28 });
}

function git(cwd: string, args: string[], opts: { input?: string; env?: NodeJS.ProcessEnv; raw?: boolean } = {}): string {
  const r = run(cwd, args, opts);
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed (${r.status ?? r.error?.message}): ${r.stderr}`);
  return opts.raw ? r.stdout : r.stdout.trim();
}

const show = (cwd: string, commit: string) => (file: string) => git(cwd, ["show", `${commit}:${file}`], { raw: true });
const commitOf = (cwd: string, ref: string) => git(cwd, ["rev-parse", "--verify", `${ref}^{commit}`]);
const contains = (cwd: string, commit: string, ancestor: string) => run(cwd, ["merge-base", "--is-ancestor", ancestor, commit]).status === 0;
const versionAt = (cwd: string, commit: string) => (JSON.parse(show(cwd, commit)("package.json")) as { version: string }).version;
const changedFiles = (cwd: string, a: string, b: string) => git(cwd, ["diff", "--name-only", "--no-renames", a, b]).split("\n").filter(Boolean).sort();

/** `commit`'s tree with the files given in place of its own, committed with a temporary index; nothing else moves. */
function commitWith(cwd: string, commit: string, files: Map<string, string>, parents: string[], message: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-beta-index-"));
  try {
    const env = { GIT_INDEX_FILE: path.join(dir, "index") };
    git(cwd, ["read-tree", commit], { env });
    for (const [file, text] of files) {
      const blob = git(cwd, ["hash-object", "-w", "--stdin"], { input: text });
      git(cwd, ["update-index", "--cacheinfo", `100644,${blob},${file}`], { env });
    }
    return git(cwd, ["commit-tree", git(cwd, ["write-tree"], { env }), ...parents.flatMap((p) => ["-p", p]), "-m", message]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function onBeta(cwd: string): void {
  const branch = git(cwd, ["branch", "--show-current"]);
  if (branch !== "beta") throw new Error(`on ${branch || "no branch"}: this step belongs to the branch beta (git switch beta)`);
  if (git(cwd, ["status", "--porcelain", "--untracked-files=no"])) throw new Error(`the working tree is not clean: ${SETTLED}`);
}

/**
 * The beta's commit on the branch beta checked out at `cwd`: the version and the changelogs' note, "Strom Research
 * <version>". The branch must hold all of origin/main and origin/beta (its push is then a fast-forward).
 */
export function betaCommit(cwd: string, version: string): string {
  if (releaseKind(version) !== "beta") throw new Error(`${version}: not a beta (X.Y.Z-beta.N)`);
  onBeta(cwd);
  if (!contains(cwd, "HEAD", "origin/main")) throw new Error("origin/main has more than beta: node scripts/beta-commit.ts back");
  if (!contains(cwd, "HEAD", "origin/beta")) throw new Error("origin/beta has more than beta: git merge origin/beta");
  const now = versionAt(cwd, "HEAD");
  if (compareVersions(version, now) <= 0) throw new Error(`${version} is not newer than ${now}, the version of beta`);
  const files = ownFiles(show(cwd, "HEAD"), version);
  for (const [file, text] of files) fs.writeFileSync(path.join(cwd, file), text);
  git(cwd, ["add", "--", ...files.keys()]);
  git(cwd, ["commit", "-q", "-m", `Strom Research ${version}`]);
  return commitOf(cwd, "HEAD");
}

/**
 * The release's one commit: HEAD's tree (the branch beta's, or a hotfix's off main) with the stable own files, its
 * parent `base`, the message "Strom Research <version>". Checked: it differs from HEAD in the own files only.
 */
export function releaseCommit(cwd: string, version: string, base = "origin/main"): string {
  if (releaseKind(version) !== "release") throw new Error(`${version}: not a release (X.Y.Z)`);
  const parent = commitOf(cwd, base);
  if (!contains(cwd, "HEAD", parent)) throw new Error(`${base} has more than HEAD, the release would lose it: node scripts/beta-commit.ts back`);
  const last = versionAt(cwd, parent);
  if (compareVersions(version, last) <= 0) throw new Error(`${version} is not newer than ${last}, the version of ${base}`);
  const commit = commitWith(cwd, "HEAD", ownFiles(show(cwd, "HEAD"), version), [parent], `Strom Research ${version}`);
  const other = changedFiles(cwd, commit, "HEAD").filter((file) => !OWN.includes(file));
  if (other.length) throw new Error(`the release's commit differs from HEAD in: ${other.join(", ")} (only ${OWN.join(", ")} may)`);
  return commit;
}

/** The commit of beta the release `commit` was made from: its tree but for the own files, which it gives exactly. */
function releasedFrom(cwd: string, commit: string): string | undefined {
  const version = versionAt(cwd, commit);
  for (const c of git(cwd, ["rev-list", "--first-parent", "HEAD", "--not", `${commit}^`]).split("\n").filter(Boolean)) {
    if (changedFiles(cwd, c, commit).some((file) => !OWN.includes(file))) continue;
    try {
      if ([...ownFiles(show(cwd, c), version)].every(([file, text]) => show(cwd, commit)(file) === text)) return c;
    } catch {
      // no section of the version there yet, or a line of the agents' text not found: not this one
    }
  }
  return undefined;
}

/** Three texts merged by git's lines; lines changed on both sides: undefined. */
function mergeLines(cwd: string, base: string, ours: string, theirs: string): string | undefined {
  const [o, b, t] = [ours, base, theirs].map((text) => git(cwd, ["hash-object", "-w", "--stdin"], { input: text }));
  const r = run(cwd, ["merge-file", "-p", "--object-id", o!, b!, t!]);
  return r.status === 0 ? r.stdout : undefined;
}

/** `commit` merged into beta: the own files by their meaning, the rest by git; what git cannot, a person finishes. */
function mergeInto(cwd: string, commit: string, message: string): void {
  const [ours, theirs, base] = ["HEAD", commit, git(cwd, ["merge-base", "HEAD", commit])].map((c) => show(cwd, c));
  const files = new Map<string, string | undefined>();
  const stable = (text: string) => (isBetaAgents(text) ? stableAgents(text) : text);
  const agents = mergeLines(cwd, stable(base!(AGENTS_FILE)), stable(ours!(AGENTS_FILE)), stable(theirs!(AGENTS_FILE)));
  files.set(AGENTS_FILE, agents === undefined ? undefined : betaAgents(agents));
  for (const [file] of CHANGELOGS) files.set(file, mergeChangelog(base!(file), ours!(file), theirs!(file)));
  // the newer version of the two; whatever else of the three files changed is merged with it in all of them
  const [mine, other] = [versionAt(cwd, "HEAD"), versionAt(cwd, commit)];
  const version = compareVersions(other, mine) > 0 ? other : mine;
  for (const [file, set] of [["package.json", betaPackage], ["package-lock.json", betaLock], [VERSION_FILE, betaVersionSource]] as const)
    files.set(file, mergeLines(cwd, set(base!(file), version), set(ours!(file), version), set(theirs!(file), version)));

  const r = run(cwd, ["merge", "--no-ff", "--no-commit", commit]);
  if (r.status !== 0 && run(cwd, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).status !== 0) throw new Error(`git merge ${commit} failed: ${r.stderr || r.stdout}`);
  const byHand = new Set<string>();
  for (const [file, text] of files) {
    if (text === undefined) {
      byHand.add(file);
      continue;
    }
    fs.writeFileSync(path.join(cwd, file), text);
    git(cwd, ["add", "--", file]);
  }
  for (const file of git(cwd, ["diff", "--name-only", "--diff-filter=U"]).split("\n").filter(Boolean)) byHand.add(file);
  if (byHand.size) throw new Error(`the merge waits for a person in: ${[...byHand].join(", ")} — put them right, git add them, git commit -m ${JSON.stringify(message)} (or git merge --abort), then this step again`);
  git(cwd, ["commit", "-q", "-m", message]);
}

/**
 * What `main` has more than the branch beta, checked out at `cwd`, merged into it, commit by commit; nothing: undefined.
 * A release goes back to the commit it was made from (their trees differ in the own files only, so nothing conflicts),
 * and what was made on beta since is merged with that; a hotfix is merged as any branch. The own files keep the beta
 * channel's lines, the newer version of the two and main's sections of the changelogs.
 */
export function backToBeta(cwd: string, main = "origin/main"): string | undefined {
  onBeta(cwd);
  const commits = git(cwd, ["rev-list", "--reverse", "--first-parent", main, "--not", "HEAD"]).split("\n").filter(Boolean);
  for (const commit of commits) {
    const version = versionAt(cwd, commit);
    const message = `Strom Research ${version} back into beta`;
    const from = releasedFrom(cwd, commit);
    if (!from) {
      mergeInto(cwd, commit, message);
      continue;
    }
    const joined = commitWith(cwd, commit, new Map([[AGENTS_FILE, betaAgents(show(cwd, commit)(AGENTS_FILE))]]), [from, commit], message);
    if (from === commitOf(cwd, "HEAD")) git(cwd, ["merge", "-q", "--ff-only", joined]);
    else mergeInto(cwd, joined, `${message}, with what was made on it since`);
  }
  return commits.length ? commitOf(cwd, "HEAD") : undefined;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [step, a, b] = process.argv.slice(2);
  try {
    if (step === "beta" && a) console.log(betaCommit(process.cwd(), a));
    else if (step === "release" && a) console.log(releaseCommit(process.cwd(), a, b));
    else if (step === "back") console.log(backToBeta(process.cwd(), a) ?? `nothing: beta has all of ${a ?? "origin/main"}`);
    else {
      console.error("usage: node scripts/beta-commit.ts beta X.Y.Z-beta.N | release X.Y.Z [base: origin/main] | back [main: origin/main]");
      process.exit(2);
    }
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
