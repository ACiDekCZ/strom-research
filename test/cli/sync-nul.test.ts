// A NUL (U+0000) in a place, a name, an occupation or a note of the family tree's file the app sends: written as it came
// — the message of the commit says its picture (git takes no NUL there: every such send ended 500 send.failed, nothing
// written) —, by the bridge and by strom sync --apply; and the programs strom starts with words of a research.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Person } from "../../src/core/model.ts";
import { choiceCommand, noticeByInput, noticeCommand, yesNoCommand } from "../../src/core/dialog.ts";
import { spawnAgent } from "../../src/runners/runner.ts";
import { opts, post, world } from "./sync.helpers.ts";

const APP = { Origin: "https://beta.stromapp.info" };

/** The file with a NUL in the birthplace, the occupation, the note of Anna, and in the name of a person new in the app. */
function withNul(ged: string): string {
  let t = fs.readFileSync(ged, "utf8");
  const was = t;
  t = t.replace(/(1 REFN P0002\r?\n2 TYPE strom-research\r?\n1 BIRT\r?\n2 DATE 1888\r?\n)/, "$12 PLAC Lho\0ta\n1 OCCU šva\0dlena\n1 NOTE Pekla \0 buchty.\n");
  t = t.replace(/(0 @([^@]+)@ FAM\r?\n)/, "0 @X1@ INDI\n1 NAME Mar\0ie /Lho\0ťáková/\n1 SEX F\n$1");
  assert.equal(t.split("\0").length, 6, "the file took them all");
  assert.notEqual(t, was);
  return t;
}

/** What the research holds of it, and what its history says: the values as they came, a picture in the commit. */
async function written(w: World): Promise<void> {
  const anna = Tree.open(w.cwd, w.env).get<Person>("P0002")!;
  const held = JSON.stringify(anna);
  for (const v of ["Lho\0ta", "šva\0dlena"]) assert.ok(held.includes(JSON.stringify(v).slice(1, -1)), `${JSON.stringify(v)} kept as it came: ${held}`);
  const all = Tree.open(w.cwd, w.env).list<Person>("person").map((p) => JSON.stringify(p)).join("\n");
  assert.ok(all.includes("Lho\\u0000ťáková"), all);
  const git = (...args: string[]) => execFileSync("git", ["-C", w.cwd, ...args], { encoding: "utf8" });
  assert.match(git("log", "-3", "--format=%B"), /Mar␀ie Lho␀ťáková/u);
  assert.equal(git("status", "--porcelain", "data"), "", "nothing left uncommitted");
  assert.match((await w.ok(["check"])).out, /^ok/);
}

test("a family tree with a NUL in a place, a name, an occupation and a note is written by strom sync --apply: the values as they came, its picture in the commit", opts, async () => {
  const { w, ged } = await world();
  try {
    const file = path.join(w.dir, "s-nul.ged");
    fs.writeFileSync(file, withNul(ged));
    await w.ok(["sync", file, "--apply"]);
    await written(w);
  } finally {
    w.cleanup();
  }
});

test("…and sent to the bridge: written at once, no 500 send.failed", { skip: opts.skip || process.platform === "win32" }, async () => {
  const { w, ged } = await world();
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const r = await post(`${url}/sync`, withNul(ged), APP);
    assert.equal(r.status, 200, r.body);
    await written(w);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("a window and an agent started with a text that holds a NUL: its picture in every argument, never a program that does not start", async () => {
  const text = { title: "Lho\0ta", question: "Smí\0?", yes: "An\0o", no: "N\0e" };
  const choice = { title: text.title, question: text.question, choices: [{ key: "a", label: text.yes }, { key: "b", label: text.no }], later: "Po\0zději" };
  const box = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR ?? "/tmp"), "strom-nul-"));
  try {
    for (const tool of ["zenity", "kdialog"]) {
      const bin = path.join(box, tool);
      fs.mkdirSync(bin);
      fs.writeFileSync(path.join(bin, tool), "#!/bin/sh\n", { mode: 0o755 });
      const linux = { DISPLAY: ":0", PATH: bin };
      for (const [platform, env] of [["darwin", {}], ["win32", {}], ["linux", linux]] as const)
        for (const c of [yesNoCommand(text, platform, env), choiceCommand(choice, platform, env), noticeCommand(text.title, text.question, text.yes, env, platform), noticeByInput(text.title, text.question, text.yes, env, platform)]) {
          if (!c) continue; // kdialog has no window by its input
          assert.ok(!c.args.join("").includes("\0"), `${platform} ${c.cmd}: ${JSON.stringify(c.args)}`);
        }
    }
    const child = spawnAgent(process.execPath, ["-e", "process.stdout.write(process.argv[1])", "Lho\0ta"], { env: process.env, stdio: ["ignore", "pipe", "inherit"] });
    let out = "";
    child.stdout!.setEncoding("utf8").on("data", (d: string) => (out += d));
    await new Promise((resolve, reject) => child.on("close", resolve).on("error", reject));
    assert.equal(out, "Lho␀ta");
  } finally {
    fs.rmSync(box, { recursive: true, force: true });
  }
});
