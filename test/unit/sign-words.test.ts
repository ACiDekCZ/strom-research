// A signature for an archive is offered nowhere (spec 206 §9.2): what strom ships — its texts in every language, the
// method, the plugins, the changelog, the README, the installers — has no word of it outside the texts of its own window
// (ui.sign.*), and only the window and the menu's row of an archive signed already use those.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { UI } from "../../src/cli/ui.ts";
import { SIGN_WORDS } from "../archives-app.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const walk = (dir: string): string[] => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const quiet = (what: string, said: string) => assert.doesNotMatch(said, SIGN_WORDS, `${what}: ${SIGN_WORDS.exec(said)?.[0]}`);

test("no text of strom's outside the window has a word of a signature for an archive, in any language", () => {
  const catalogs: [string, Record<string, unknown>][] = [["en", UI], ...fs.readdirSync(path.join(ROOT, "assets", "lang")).map((f): [string, Record<string, unknown>] => [f, JSON.parse(read(path.join("assets", "lang", f)))])];
  assert.ok(catalogs.length >= 4);
  for (const [lang, texts] of catalogs) {
    const own = Object.entries(texts).filter(([k]) => k.startsWith("ui.sign."));
    assert.ok(own.some(([, v]) => SIGN_WORDS.test(JSON.stringify(v))), `${lang}: the words are those of the window`);
    for (const [k, v] of Object.entries(texts)) if (!k.startsWith("ui.sign.")) quiet(`${lang} ${k}`, JSON.stringify(v) ?? "");
  }
});

test("nothing shipped for reading has one: the changelog, the README, the method, the plugins, the installers", () => {
  const files = [...fs.readdirSync(ROOT).filter((f) => /^(?:CHANGELOG|README).*\.md$/.test(f)), ...["method", "plugins", "phone"].flatMap((d) => walk(path.join("assets", d))), ...walk("install")];
  assert.ok(files.length > 10);
  for (const f of files) quiet(f, read(f));
});

test("the window's texts are used by the window and the menu of archives alone", () => {
  const users = walk("src").filter((f) => f.endsWith(".ts") && /["'`]ui\.sign\./.test(read(f))).map((f) => path.basename(f)).sort();
  assert.deepEqual(users, ["menu-archives.ts", "menu-sign.ts", "ui.ts"]);
});
