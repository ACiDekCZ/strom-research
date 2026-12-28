// Context.waitFor at a terminal (K060): a question that ends by itself once what it waits for is here (git after Apple's
// window), or by the person's answer, or when the input ends — never left open.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { Context } from "../../src/cli/context.ts";
import { InputEnded } from "../../src/core/errors.ts";

// a folder of its own: never the settings of the computer the tests run on
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom wait ě "));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

function terminal(stdin: PassThrough): Context {
  return new Context({ env: { HOME: dir, STROM_CONFIG_DIR: path.join(dir, "config") }, cwd: dir, io: { stdout: () => undefined, stderr: () => undefined, tty: true, stdin }, flags: {}, json: false, yes: false });
}

test("waitFor ends by itself once ready, nothing typed; the answer typed before that; the input ended: InputEnded", async () => {
  const quiet = new PassThrough();
  let looks = 0;
  assert.equal(await terminal(quiet).waitFor("?", () => ++looks >= 3, 5), undefined);
  assert.equal(looks, 3, "looked at until ready");
  // ready at once: no question at all
  assert.equal(await terminal(new PassThrough()).waitFor("?", () => true, 5), undefined);

  const typed = new PassThrough();
  const answer = terminal(typed).waitFor("?", () => false, 5);
  setTimeout(() => typed.write("1\n"), 30);
  assert.equal(await answer, "1");

  const ended = new PassThrough();
  const gone = terminal(ended).waitFor("?", () => false, 5);
  setTimeout(() => ended.end(), 30);
  await assert.rejects(gone, InputEnded);
});

test("the terminal gone while asked (Linux, its window closed: read EIO, before any signal): the input ended, never a crash", async () => {
  const stdin = new PassThrough();
  const asked = terminal(stdin).waitFor("?", () => false, 1000);
  setTimeout(() => stdin.destroy(Object.assign(new Error("read EIO"), { code: "EIO" })), 20);
  await assert.rejects(asked, InputEnded);
});
