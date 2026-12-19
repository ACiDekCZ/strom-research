// win143b3 (Windows): a research whose .git/config would make git run a program is refused before git starts
// (git.unsafe-settings) — said to a person only in English. Now a person reads it in the research's language (cs, de,
// pl), an agent and a program the English and the code; and core.fsmonitor naming a program (or true) is refused as the
// other keys are, while what git reads as false runs nothing and passes.

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { unsafeGitSettings } from "../../src/core/git.ts";

const withGit = { skip: !hasGit };

async function tree(t: TestContext): Promise<{ w: World; config: string; plain: string }> {
  const w = new World();
  t.after(() => w.cleanup());
  await w.withTree();
  const config = path.join(w.cwd, ".git", "config");
  return { w, config, plain: fs.readFileSync(config, "utf8") };
}

const ADD = ["person", "add", "Jan /Lhoták/", "--sex", "M"];

test("win143b3: git.unsafe-settings in the research's language for a person, English and its code for a program", withGit, async (t) => {
  const { w, config } = await tree(t);
  fs.appendFileSync(config, `[filter "lhota"]\n\tclean = lhota-filter\n`);
  const json = await w.run([...ADD, "--json"]);
  assert.notEqual(json.code, 0, json.out);
  assert.equal(json.json.code, "git.unsafe-settings", json.out);
  assert.match(String(json.json.message), /git settings/u, json.out);
  assert.equal(json.json.params?.key, "filter.lhota.clean", json.out);
  const said: Record<string, RegExp[]> = {
    cs: [/nastavení gitu výzkumu/u, /pokud tam nebylo nastavené záměrně/u],
    de: [/Git-Einstellungen der Forschung/u, /falls nicht absichtlich/u],
    pl: [/ustawienia gita badania/u, /jeśli nie ustawiono tego celowo/u],
  };
  for (const [lang, words] of Object.entries(said)) {
    const r = await w.run(ADD, { env: { STROM_LANG: lang } });
    assert.notEqual(r.code, 0, r.out);
    for (const re of words) assert.match(r.err, re, `${lang}: ${r.err}`);
    assert.ok(r.err.includes("filter.lhota.clean") && r.err.includes("--unset-all"), r.err);
    assert.doesNotMatch(r.err, /makes git run a program/u, r.err);
  }
  assert.equal(fs.existsSync(path.join(w.cwd, "data", "persons", "P0001.json")), false, "nothing written");
});

test("win143b3: core.fsmonitor naming a program, or true, in the research's config is refused as the other keys; false, no, off, 0 or nothing passes", withGit, async (t) => {
  const { w, config, plain } = await tree(t);
  for (const value of ["lhota-monitor", "true", "yes", "1"]) {
    fs.writeFileSync(config, `${plain}[core]\n\tfsmonitor = ${value}\n`);
    assert.equal(unsafeGitSettings(w.cwd)?.key, "core.fsmonitor", value);
    const r = await w.run([...ADD, "--json"]);
    assert.equal(r.json?.code, "git.unsafe-settings", `${value}: ${r.out}`);
    assert.match(String(r.json.hint), /--unset-all core\.fsmonitor/u);
  }
  // a key with no "=" git reads as true
  fs.writeFileSync(config, `${plain}[core]\n\tfsmonitor\n`);
  assert.equal(unsafeGitSettings(w.cwd)?.key, "core.fsmonitor");
  for (const value of ["false", "False", "no", "off", "0", ""]) {
    fs.writeFileSync(config, `${plain}[core]\n\tfsmonitor = ${value}\n`);
    assert.equal(unsafeGitSettings(w.cwd), undefined, JSON.stringify(value));
  }
  await w.ok(ADD);
  assert.ok(fs.existsSync(path.join(w.cwd, "data", "persons", "P0001.json")));
});
