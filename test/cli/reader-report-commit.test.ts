// A report a reader's strom writes never makes a commit beside it fail (found on CI: of ten strom read started at once
// one now and then ended 1 after its reader was done). Every commit of strom takes notes/ with it: git lists the folder,
// then reads each file. A report's file aside was named .part, which no research's .gitignore leaves out — listed, then
// renamed, "fatal: unable to stat '….part'"; and a report whose new text is shorter than the one git had just looked at,
// "short read while indexing" (the last text is: the line its blocks were added at goes). One replaced by a longer text
// was staged cut off at the length git had looked at, with no word of git's.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { writeFresh } from "../../src/commands/readers.ts";
import { commitAll, runGit, stageWhole } from "../../src/core/git.ts";

const readersModule = path.join(import.meta.dirname, "..", "..", "src", "commands", "readers.ts");

test("a report being written is nothing git sees until it is in its place", { skip: !hasGit }, async () => {
  const w = new World();
  const rename = fs.renameSync;
  try {
    const root = await w.withTree();
    const readings = path.join(root, "notes", "readings");
    fs.mkdirSync(readings, { recursive: true });
    const report = path.join(readings, "2026-12-12-Žďár-1.md");
    const seen: string[] = [];
    let aside: string[] = [];
    // the moment another process's commit came at: the file aside written, not yet in its place
    fs.renameSync = ((from: string, to: string) => {
      if (to === report) {
        aside = fs.readdirSync(readings);
        seen.push(runGit(root, ["status", "--porcelain=v1", "--untracked-files=all", "--", "notes"]).stdout);
      }
      return rename(from, to);
    }) as typeof fs.renameSync;
    writeFresh(root, report, "# Reading Ткач\n");
    assert.equal(aside.length, 1, "the file aside is there");
    assert.deepEqual(seen, [""], "and git sees nothing of it");
    assert.deepEqual(fs.readdirSync(readings), [path.basename(report)]);
  } finally {
    fs.renameSync = rename;
    w.cleanup();
  }
});

test("a report replaced by a longer one while git add read it is staged whole", { skip: !hasGit }, async () => {
  const w = new World();
  try {
    const root = await w.withTree();
    const readings = path.join(root, "notes", "readings");
    fs.mkdirSync(readings, { recursive: true });
    const names = ["Žďár-1.md", "Ткач 2.md", "same.md", "gone.md"];
    for (const n of names) fs.writeFileSync(path.join(readings, n), `# Reading ${n}\nend\n`);
    runGit(root, ["add", "-A", "--", "notes"]);
    // what git add leaves then: the beginning of the new text, under the stamp of the file before it
    for (const n of names.slice(0, 2)) {
      const whole = `# Reading ${n}\n${"ž".repeat(900)}\nend\n`;
      const cut = runGit(root, ["hash-object", "-w", "--stdin"], whole.slice(0, 20)).stdout.trim();
      runGit(root, ["update-index", "--cacheinfo", `100644,${cut},notes/readings/${n}`]);
      fs.writeFileSync(path.join(readings, n), whole);
    }
    fs.rmSync(path.join(readings, "gone.md"));
    stageWhole(root, ["notes"]);
    for (const n of names.slice(0, 2)) assert.equal(runGit(root, ["show", `:notes/readings/${n}`]).stdout, fs.readFileSync(path.join(readings, n), "utf8"), n);
    assert.equal(runGit(root, ["show", ":notes/readings/same.md"]).stdout, "# Reading same.md\nend\n");
    assert.match(runGit(root, ["show", ":notes/readings/gone.md"]).stdout, /end/, "one removed meanwhile is the next commit's");
  } finally {
    w.cleanup();
  }
});

test("commits while readers beside them write their reports: none fails, and none holds a half of a report", { skip: !hasGit, timeout: 180_000 }, async () => {
  const w = new World();
  let writers: ReturnType<typeof spawn>[] = [];
  try {
    const root = await w.withTree();
    const readings = path.join(root, "notes", "readings");
    fs.mkdirSync(readings, { recursive: true });
    const script = path.join(w.dir, "writer.mjs");
    fs.writeFileSync(
      script,
      `import path from "node:path";\nimport { pathToFileURL } from "node:url";\n` +
        `const [module, root, me] = process.argv.slice(2);\nconst { writeFresh } = await import(pathToFileURL(module).href);\n` +
        `for (let i = 0; ; i++) {\n` +
        `  writeFresh(root, path.join(root, "notes", "readings", "r" + me + "-" + (i % 5) + ".md"), "# Reading Ткач\\n" + "ž".repeat((i % 7) * 900) + "\\nend\\n");\n` +
        `  await new Promise((r) => setTimeout(r, 1));\n}\n`,
    );
    writers = [1, 2, 3].map((n) => spawn(process.execPath, [script, readersModule, root, String(n)], { cwd: w.dir, env: w.env, stdio: "ignore" }));
    while (fs.readdirSync(readings).filter((f) => f.endsWith(".md")).length < 15) {
      assert.ok(writers.every((c) => c.exitCode === null), "the writers are at work");
      await new Promise((r) => setTimeout(r, 20));
    }
    let made = 0;
    for (let i = 0; i < 40; i++) if (commitAll(root, `Reading ${i}`, ["notes/readings"])) made++;
    assert.ok(writers.every((c) => c.exitCode === null), "the writers wrote all the while");
    assert.ok(made > 1, `commits made: ${made}`);
    const names = runGit(root, ["-c", "core.quotePath=false", "log", "--name-only", "--format=", "--", "notes/readings"]).stdout.split("\n").filter(Boolean);
    assert.deepEqual([...new Set(names)].filter((n) => !/^notes\/readings\/r\d-\d\.md$/.test(n)), [], "reports alone, no file aside");
    for (const n of new Set(names)) assert.match(runGit(root, ["show", `HEAD:${n}`]).stdout, /^# Reading Ткач\nž*\nend\n$/u, `${n} whole`);
  } finally {
    for (const c of writers) c.kill();
    await Promise.all(writers.map((c) => (c.exitCode === null && c.signalCode === null ? new Promise((r) => c.once("exit", r)) : undefined)));
    w.cleanup();
  }
});
