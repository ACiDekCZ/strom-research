// The setup with no git on the computer (K060, a Mac with no Apple command line tools): git looked at before the first
// question, Apple's window waited for — never on to the agent and the tree's name to fail there; the wizard stops with
// the way on when git does not come. No real xcode-select: STROM_TEST_GIT_WAY and a stand-in on PATH.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { ui } from "../../src/cli/ui.ts";

const unix = { skip: process.platform === "win32" };

/** A computer with no git: STROM_GIT names a file that is not there (a test may put a git there later). */
function noGit(w: World, way: "window" | "download" | "command" = "window"): string {
  const git = path.join(w.dir, "apple tools", "git");
  w.env.STROM_GIT = git;
  w.env.STROM_TEST_GIT_WAY = way;
  return git;
}

const configHome = (w: World) => {
  const f = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  return fs.existsSync(f) ? readJsonFile(f).home : undefined;
};

test("no git, Apple's window refused: the setup stops before its first question with the way on — no language, no folder, nothing saved; the menu never asks the tree's name", unix, async () => {
  const w = new World();
  noGit(w);
  const r = await w.run(["setup"], { answers: ["n"] });
  assert.notEqual(r.code, 0);
  assert.ok(r.out.indexOf(ui("cs", "ui.setup.git.missing")) < r.out.indexOf(ui("cs", "ui.fix.git.window")), r.out);
  assert.doesNotMatch(r.out, /Jazyk/u, "git before the language");
  assert.match(r.out + r.err, new RegExp(ui("cs", "ui.error.setup.git")), r.out + r.err);
  assert.match(r.out + r.err, /→ strom {3}\(nastavení znovu, až bude git nainstalovaný\)/u, r.out + r.err);
  assert.equal(configHome(w), undefined);

  // strom alone (the installer starts it so): the wizard stops, the menu ends — never "Jak se bude strom jmenovat?"
  const menu = await w.run([], { answers: ["n", "Lhoták"], tty: true });
  assert.doesNotMatch(menu.out, new RegExp(ui("cs", "ui.tree.name").slice(0, 20)), menu.out);
  assert.match(menu.out + menu.err, new RegExp(ui("cs", "ui.error.setup.git")));
  assert.equal(configHome(w), undefined);
  w.cleanup();
});

test("no git, Apple's window open: Enter before the installation ended says git is not here yet and waits on; 0 ends it — the setup stops", unix, async () => {
  const w = new World();
  noGit(w);
  // the window opens (xcode-select --install ends well), the person presses Enter twice, then 0
  const r = await w.run(["setup"], { answers: ["", "", "", "0"], env: { STROM_NO_INSTALL: "ok" } });
  assert.notEqual(r.code, 0);
  assert.match(r.out, new RegExp(ui("cs", "ui.fix.git.waiting")));
  assert.equal(r.out.split(ui("cs", "ui.fix.git.notyet")).length - 1, 2, r.out);
  assert.equal(r.out.split(ui("cs", "ui.fix.git.waitprompt")).length - 1, 3, r.out);
  assert.doesNotMatch(r.out, /Jazyk/u);
  assert.match(r.out + r.err, new RegExp(ui("cs", "ui.error.setup.git")));
  // answers used up while it waits (nobody to wait on): it ends, never a loop
  const gone = await w.run(["setup"], { answers: [""], env: { STROM_NO_INSTALL: "ok" } });
  assert.notEqual(gone.code, 0);
  assert.match(gone.out + gone.err, new RegExp(ui("cs", "ui.error.setup.git")));
  assert.equal(configHome(w), undefined);
  w.cleanup();
});

test("no git, Apple's window did not open (xcode-select failed): said with the way by hand, 1 tries the window again, 0 ends", unix, async () => {
  const w = new World();
  noGit(w);
  const r = await w.run(["setup"], { answers: ["", "1", "0"], env: { STROM_NO_INSTALL: "1" } });
  assert.notEqual(r.code, 0);
  assert.equal(r.out.split(ui("cs", "ui.fix.git.nowindow")).length - 1, 2, r.out);
  assert.match(ui("cs", "ui.fix.git.nowindow"), /: xcode-select --install$/u);
  assert.doesNotMatch(r.out, new RegExp(ui("cs", "ui.fix.git.waiting")));
  assert.equal(configHome(w), undefined);
  w.cleanup();
});

test("no git, Apple's window installs it: the wizard goes on by itself once git is here (nothing pressed), then its questions", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const git = noGit(w);
  const real = spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim();
  // Apple's installer, as a stand-in: git there once it ran
  fs.writeFileSync(
    path.join(w.dir, "agents", "xcode-select"),
    `#!/bin/sh\n[ "$1" = --install ] || exit 1\nmkdir -p "$(dirname "$STROM_GIT")"\nprintf '#!/bin/sh\\nexec "%s" "$@"\\n' '${real}' > "$STROM_GIT"\nchmod +x "$STROM_GIT"\n`,
    { mode: 0o755 },
  );
  // the window (Enter = yes), then the wizard: language, folder, model, what the agent may do, no shortcut
  const r = await w.run(["setup"], { answers: ["", "cs", "", "", "", "", "", "n"], env: { STROM_NO_INSTALL: "" } });
  assert.equal(r.code, 0, r.out + r.err);
  assert.ok(fs.existsSync(git));
  assert.match(r.out, /✓ Git \(historie výzkumu\): \d/u);
  assert.doesNotMatch(r.out, new RegExp(ui("cs", "ui.fix.git.notyet")));
  assert.ok(r.out.indexOf("✓ Git") < r.out.indexOf("Jazyk"), r.out);
  assert.equal(configHome(w), w.home);
  w.cleanup();
});

test("no git on Linux: the package manager's command said, the setup stops before its questions", unix, async () => {
  const w = new World();
  noGit(w, "command");
  const r = await w.run(["setup"], { answers: ["cs"] });
  assert.notEqual(r.code, 0);
  assert.match(r.out, /sudo \S+ (install|-S) git/u);
  assert.match(r.out + r.err, new RegExp(ui("cs", "ui.error.setup.git")));
  assert.equal(configHome(w), undefined);
  w.cleanup();
});

test("the hint of a missing git in every language: the command alone at its start, what it does after it (K060: pl \"zainstaluje go strom doctor --fix\" was typed as \"go strom doctor --fix\")", () => {
  for (const lang of ["en", "cs", "de", "pl"]) {
    assert.match(ui(lang, "ui.error.git.missing.hint"), /^strom doctor --fix {3}\(\S/u, lang);
    assert.match(ui(lang, "ui.error.setup.git.hint"), /^strom {3}\(\S/u, lang);
    assert.match(ui(lang, "ui.fix.git.inwindow"), /: strom doctor$/u, lang);
  }
});
