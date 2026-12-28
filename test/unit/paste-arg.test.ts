// An argument of a command a person copies: the same in PowerShell and in a Unix shell (spec 201: the commands of a task
// handed over are pasted on both).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { pasteArg } from "../../src/cli/format.ts";

test("quoted so that PowerShell and a Unix shell read the same, or the placeholder", () => {
  assert.equal(pasteArg("Lhoták", "<name>"), "Lhoták");
  assert.equal(pasteArg("Karel Ukázkový", "<name>"), '"Karel Ukázkový"');
  assert.equal(pasteArg("李 小龙", "<name>"), '"李 小龙"');
  assert.equal(pasteArg("C:\\Users\\Karel\\task 1.zip", "<file.zip>"), '"C:\\Users\\Karel\\task 1.zip"');
  assert.equal(pasteArg("1,3", "<numbers>"), '"1,3"', "a list in PowerShell, two arguments");
  assert.equal(pasteArg("@home", "<name>"), '"@home"');
  assert.equal(pasteArg("$HOME `x`", "<name>"), "'$HOME `x`'");
  assert.equal(pasteArg("Karel „Lhota“", "<name>"), "'Karel „Lhota“'", "PowerShell ends a string by a typographic quote too");
  assert.equal(pasteArg("Karel's \"notebook\"", "<name>"), "<name>");
});

test("a Unix shell reads them as they were", { skip: process.platform === "win32" }, () => {
  for (const arg of ["Lhoták", "Karel Ukázkový", "C:\\Users\\Karel\\task 1.zip", "1,3", "$HOME `x`", "Karel „Lhota“", "a\\"])
    assert.equal(execFileSync("/bin/sh", ["-c", `printf %s ${pasteArg(arg, "<>")}`], { encoding: "utf8" }), arg);
});
