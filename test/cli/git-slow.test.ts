// K067: a git that only reads and does not end (a research in iCloud's Documents, its files evicted to the cloud: git
// status waited 15 to 47 minutes, nothing said) is stopped past its time and said — with its code, where the research
// may lie and what to do; nothing in the research changed.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { gitProgram } from "../../src/core/git.ts";
import { gitArea } from "../../src/core/report.ts";
import { hasGit, World } from "../helpers.ts";

test("git status that does not end: strom status, the orientation and doctor end within the limit, said (git.slow), nothing changed", { skip: !hasGit || process.platform === "win32" }, async (t) => {
  const w = new World();
  t.after(() => w.cleanup());
  const real = gitProgram();
  assert.ok(real);
  // a git whose status waits (for files a cloud keeps) while the file "hang" is there
  const hang = path.join(w.dir, "hang");
  const wrapper = path.join(w.dir, "git");
  fs.writeFileSync(
    wrapper,
    `#!/bin/sh\nfor a in "$@"; do case "$a" in -c|-C) ;; -*) continue;; status) [ -f ${JSON.stringify(hang)} ] && exec sleep 60;; esac; break; done\nexec ${JSON.stringify(real)} "$@"\n`,
    { mode: 0o755 },
  );
  const was = { git: process.env.STROM_GIT, ms: process.env.STROM_TEST_GIT_READ_MS };
  process.env.STROM_GIT = wrapper;
  process.env.STROM_TEST_GIT_READ_MS = "1500";
  t.after(() => {
    for (const [k, v] of [["STROM_GIT", was.git], ["STROM_TEST_GIT_READ_MS", was.ms]] as const)
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
  });
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
  const head = execFileSync(real!, ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" });
  fs.writeFileSync(hang, "");
  for (const args of [["status", "--json"], ["--json"], []]) {
    const t0 = Date.now();
    const r = await w.run(args);
    const took = Date.now() - t0;
    assert.notEqual(r.code, 0, `strom ${args.join(" ")}: ${r.out}`);
    assert.ok(took < 30_000, `strom ${args.join(" ")} took ${took} ms`);
    if (args.includes("--json")) {
      const said = JSON.parse(r.out || r.err);
      assert.equal(said.code, "git.slow", r.out + r.err);
      assert.match(said.message, /git status did not finish within 2 seconds and was stopped/u);
      assert.match(said.message, /iCloud/u);
      assert.match(said.hint, /^nothing was changed.*strom doctor/u);
    } else assert.match(r.out + r.err, /git status|iCloud/u);
  }
  // doctor ends too, the research's check said failed — never waiting for good
  const t0 = Date.now();
  await w.run(["doctor", "--json"]);
  assert.ok(Date.now() - t0 < 60_000);
  // strom error's git: how long git status took (the report's own limit too)
  assert.throws(() => gitArea(w.cwd), /git status did not finish/u);
  fs.rmSync(hang);
  const git = gitArea(w.cwd);
  assert.equal(git.clean, true);
  assert.equal(typeof git.statusMs, "number");
  // nothing changed: the history where it was, the research whole
  assert.equal(execFileSync(real!, ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }), head);
  await w.ok(["status"]);
});
