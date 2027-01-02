// A research made on one computer and taken over on others (seal-taken-twice, seal-taken-proof). The keys are the tests'
// own, each computer a settings folder of its own; the taking over is made as strom makes it, by its functions.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, readJsonFile } from "../helpers.ts";
import { Tree, type Op } from "../../src/core/tree.ts";
import { ADOPTED_COMMIT, verifyFull } from "../../src/core/integrity.ts";
import { createKey, fingerprint } from "../../src/core/seal.ts";
import { opsLogs } from "../../src/core/opslog.ts";
import * as gitOf from "../../src/core/git.ts";

export const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=Lhoták", "-c", "user.email=l@example.org", ...args], { cwd, encoding: "utf8" });

/** Lhotákovi made on computer A; `on(pc)` is the environment of a computer, `open(pc)` the tree as it sees it. */
export async function made() {
  const w = new World();
  const on = (pc: string) => ({ STROM_CONFIG_DIR: path.join(w.dir, `settings ${pc}`) });
  const settle = async (pc: string) => {
    await w.ok(["setup", "--yes"], { env: on(pc) });
    w.historyAsked(on(pc));
  };
  await settle("A");
  await w.ok(["init", "Lhotákovi"], { env: on("A") });
  const root = (w.cwd = w.treeDir("Lhotákovi"));
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"], { env: on("A") });
  const open = (pc: string) => {
    gitOf.resetCache();
    return Tree.open(root, { ...w.env, ...on(pc) });
  };
  /** Taken over on a computer, as strom seal adopt does on the person's yes. */
  const takeOver = async (pc: string) => {
    await settle(pc);
    const tree = open(pc);
    assert.deepEqual(errors(tree), [], `before the taking over on ${pc}`);
    tree.withTreeLock(() => {
      if (!tree.key) createKey(tree.env, tree.config.id);
      tree.reloadKey();
      tree.appendOp({ op: "seal.adopt", targets: [], files: [], summary: "Tree adopted on this computer" });
      tree.commit(ADOPTED_COMMIT);
    });
  };
  const add = (pc: string, name: string) => w.ok(["person", "add", name, "--sex", "F"], { env: on(pc) });
  return { w, on, root, open, takeOver, add };
}

export const errors = (tree: Tree) => verifyFull(tree).findings.filter((f) => f.level === "error").map((f) => `${f.code} ${f.file ?? ""} ${f.message}`);
export const codes = (tree: Tree) => verifyFull(tree).findings.filter((f) => f.level === "error").map((f) => f.code);

export const readOps = (file: string) => fs.readFileSync(file, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l) as Op);
export const writeOps = (file: string, ops: Op[]) => fs.writeFileSync(file, ops.map((o) => JSON.stringify(o)).join("\n") + "\n");
/** The log whose operation is the taking over with this computer's key. */
export const adoptionLog = (tree: Tree) => opsLogs(tree.dataDir).find((f) => readOps(f).some((o) => o.op === "seal.adopt" && o.k === fingerprint(tree.key!)))!;
/** An operation as an unknown strom would sign it. */
export const madeUp = (prev: string, at: string, op = "person.edit"): Op => ({ at, by: "user", op, targets: [], files: [], summary: "x", prev, k: "ab".repeat(6), sig: "cd".repeat(16) }) as Op;
export const LATER = "2099-01-01T00:00:00.000Z";

/** The fingerprint of a computer's key of the tree. */
export function keyOf(env: Record<string, string>, root: string): string {
  const id = readJsonFile(path.join(root, "strom.json")).id as string;
  return fingerprint(Buffer.from(fs.readFileSync(path.join(env.STROM_CONFIG_DIR!, "keys", `${id}.key`), "utf8").trim(), "hex"));
}

/** A → B → C, work on each. */
export async function twice() {
  const s = await made();
  await s.takeOver("B");
  await s.add("B", "Eva /Lhotáková/");
  await s.takeOver("C");
  await s.add("C", "Anna /Lhotáková/");
  return s;
}
