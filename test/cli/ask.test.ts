// strom ask (spec 099): Strom's help in a conversation with the person's own agent — strom refuses what writes in it
// (STROM_HELP), the agent starts without its editing tools; an error with no clear way on offers it to a person (never
// to an agent, a --json reader or an archive); the Strom app's link ask (fixed values, a question shown and asked first).
// A stand-in Claude Code that notes how it was started. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { LinkError, linkText, parseLink } from "../../src/core/links.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 120_000 };

/** Jan Lhoták (P0001) in a research of the Lhotáks, cwd inside; Claude Code here notes its arguments and STROM_HELP. */
async function world(): Promise<World & { id: string }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1905"]);
  const noted = path.join(w.dir, "claude.calls");
  fs.writeFileSync(path.join(w.dir, "agents", "claude"), `#!/bin/sh\nprintf '%s\\n' "STROM_HELP=$STROM_HELP" "$@" > '${noted}'\nexit 0\n`, { mode: 0o755 });
  return Object.assign(w, { id: readJsonFile(path.join(w.cwd, "strom.json")).id as string });
}

const started = (w: World): string[] | undefined => {
  const f = path.join(w.dir, "claude.calls");
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n") : undefined;
};
const PERSON = /(?<![\p{L}\p{M}\p{N}])(vy|váš|vaše|vám|ty|tvůj)(?![\p{L}\p{M}\p{N}])/iu;

test("in a help conversation strom only reads: a write refused (nothing written), its preview and the reads go; outside it all as before", opts, async () => {
  const w = await world();
  try {
    const help = { STROM_HELP: "1", CLAUDECODE: "1" };
    const head = () => fs.readdirSync(path.join(w.cwd, "data", "persons")).length;
    const before = head();
    const refused = await w.run(["person", "add", "Karel /Lhoták/", "--json"], { env: help });
    assert.equal(refused.code, 2, refused.out + refused.err);
    assert.equal(refused.json.code, "help.read-only");
    assert.match(refused.json.hint, /--dry-run/u);
    assert.equal(head(), before, "nothing written");
    for (const args of [["repair"], ["config", "set", "lang", "de"], ["doctor", "--fix"], ["chat"], ["ask"]])
      assert.equal((await w.run([...args, "--json"], { env: help })).json?.code, "help.read-only", args.join(" "));
    assert.equal((await w.run(["person", "add", "Karel /Lhoták/", "--dry-run", "--json"], { env: help })).code, 0, "a preview reads");
    assert.equal(head(), before);
    for (const args of [["status"], ["person", "list"], ["doc", "strom"], ["guide", "ask"], ["help", "repair"], ["check"]])
      assert.equal((await w.run(args, { env: help })).code, 0, args.join(" "));
    await w.ok(["person", "add", "Karel /Lhoták/"]);
    assert.equal(head(), before + 1, "outside a help conversation: written");
  } finally {
    w.cleanup();
  }
});

test("strom ask: the agent started as Strom's help — the first message, the code's folder to read, no editing tools, no browser, STROM_HELP; nothing written", opts, async () => {
  const w = await world();
  try {
    await w.ok(["config", "set", "agent.permissions", "full"], { tty: true, answers: ["a"] });
    const r = await w.ok(["ask", "--where", "terminal", "--app", "3.34.1", "--from", "tree", "--", "Proč se nezobrazuje celý strom Lhotáků?"], { tty: true });
    const args = started(w)!;
    assert.ok(args, r.out + r.err);
    assert.equal(args[0], "STROM_HELP=1");
    const line = args.join(" ");
    assert.match(line, /--disallowedTools Edit,Write,NotebookEdit/u);
    assert.match(line, /--add-dir \//u);
    assert.doesNotMatch(line, /--chrome|--dangerously-skip-permissions|bypassPermissions/u, "no browser, never full permissions");
    assert.match(line, /strom guide ask/u);
    assert.match(line, /3\.34\.1/u);
    assert.match(line, /Proč se nezobrazuje celý strom Lhotáků\?/u);
    // a code of strom's only, a fixed place only, a version of the app only
    for (const bad of [["--error", "Rm -rf"], ["--from", "anywhere"], ["--app", "latest"]]) assert.equal((await w.run(["ask", "--print", ...bad])).code, 2, bad.join(" "));
    const printed = await w.ok(["ask", "--print", "--where", "terminal", "--error", "tree.changed-outside"]);
    assert.match(printed.out, /tree\.changed-outside/u);
  } finally {
    w.cleanup();
  }
});

test("an error with no clear way on: the person offered strom ask with its code — never an agent, a --json reader, an error with its own hint", opts, async () => {
  const w = await world();
  try {
    const file = path.join(w.cwd, "data", "persons", "P0001.json");
    const kept = fs.readFileSync(file, "utf8");
    fs.writeFileSync(file, kept.replace('"sex": "M"', '"sex": "F"'));
    const said = await w.run(["person", "add", "Karel /Lhoták/"], { tty: true });
    assert.equal(said.code, 1);
    assert.match(said.err, /Vysvětlí i agent jako nápověda ke Stromu \(jen čte, nic nemění\): strom ask --error tree\.changed-outside/u, said.err);
    assert.doesNotMatch(said.err.split("\n").filter((l) => l.includes("strom ask")).join("\n"), PERSON);
    assert.doesNotMatch((await w.run(["person", "add", "Karel /Lhoták/"], { env: { CLAUDECODE: "1" } })).err, /strom ask/u, "not to an agent");
    assert.doesNotMatch((await w.run(["person", "add", "Karel /Lhoták/", "--json"], { tty: true })).out, /strom ask/u, "not into --json");
    // the help offered opens on that very tree (found with a real agent: it refused as the write did) and writes nothing to it
    const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout;
    const asked = await w.run(["ask", "--where", "terminal", "--error", "tree.changed-outside"], { tty: true });
    assert.equal(asked.code, 0, asked.out + asked.err);
    assert.match(started(w)!.join(" "), /tree\.changed-outside/u);
    assert.equal(spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout, head, "no commit");
    assert.equal(fs.readFileSync(file, "utf8"), kept.replace('"sex": "M"', '"sex": "F"'), "the change outside left as it is");
    fs.writeFileSync(file, kept);
    // a mistake of the command line says its own way on: no offer
    const usage = await w.run(["person", "show", "P9999"], { tty: true });
    assert.doesNotMatch(usage.err, /strom ask/u, usage.err);
    // an archive says nothing of an agent
    await w.ok(["mode", "archive"], { tty: true });
    fs.writeFileSync(file, kept.replace('"sex": "M"', '"sex": "F"'));
    assert.doesNotMatch((await w.run(["person", "add", "Karel /Lhoták/"], { tty: true })).err, /strom ask/u, "not in an archive");
    fs.writeFileSync(file, kept);
  } finally {
    w.cleanup();
  }
});

test("the link ask: fixed values (from, app, error) and one line of a question; a question shown and always asked, never sent unasked", opts, async () => {
  const w = await world();
  try {
    const id = w.id;
    assert.deepEqual(parseLink(`strom-research://ask?tree=${id}`), { action: "ask", tree: id });
    const full = parseLink(`strom-research://ask?tree=${id}&from=tree&app=3.34.1&error=Tree.Changed-Outside&q=${encodeURIComponent("Proč se nezobrazuje\ncelý strom Lhotáků?")}`);
    assert.deepEqual(full, { action: "ask", tree: id, from: "tree", app: "3.34.1", error: "tree.changed-outside", q: "Proč se nezobrazuje celý strom Lhotáků?" });
    assert.deepEqual(parseLink(linkText(full as Exclude<typeof full, { action: "menu" }>)), full, "written again: the same");
    const bad = (url: string) => assert.throws(() => parseLink(url), LinkError, url);
    bad(`strom-research://ask?tree=${id}&from=anywhere`);
    bad(`strom-research://ask?tree=${id}&app=latest`);
    bad(`strom-research://ask?tree=${id}&error=rm%20-rf`);
    assert.equal((parseLink(`strom-research://ask?tree=${id}&q=${"Ž".repeat(400)}`) as { q: string }).q.length, 300);
    assert.ok((BRIDGE_FEATURES as readonly string[]).includes("ask"), "/status says the bridge takes it");

    // with a question: shown, asked (no by the person) — nothing started; even run.confirm no asks it
    await w.ok(["config", "set", "run.confirm", "no"], { tty: true, answers: ["a"] });
    const link = `strom-research://ask?tree=${id}&from=tree&app=3.34.1&q=${encodeURIComponent("Proč se nezobrazuje celý strom Lhotáků?")}`;
    const no = await w.run(["link", "open", link], { tty: true, answers: ["n"] });
    assert.match(no.out, /Otázka z aplikace Strom: Proč se nezobrazuje celý strom Lhotáků\?/u, no.out);
    assert.match(no.out, /\(a\/n/u, no.out);
    assert.doesNotMatch(no.out, PERSON);
    assert.equal(started(w), undefined, "nothing started");
    const yes = await w.run(["link", "open", link], { tty: true, answers: ["a"] });
    assert.equal(yes.code, 0, yes.out + yes.err);
    const line = started(w)!.join(" ");
    assert.match(line, /^STROM_HELP=1 /u);
    assert.match(line, /Proč se nezobrazuje celý strom Lhotáků\?/u);
    assert.match(line, /--disallowedTools/u);
  } finally {
    w.cleanup();
  }
});
