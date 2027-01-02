// A research made on one computer and taken over on others (seal-taken-twice, seal-taken-proof). The keys are the tests'
// own, each computer a settings folder of its own; the taking over is made as strom makes it, by its functions.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, readJsonFile } from "../helpers.ts";
import { Tree, type Op } from "../../src/core/tree.ts";
import { ADOPTED_COMMIT, sealedElsewhere, takeOver as takeOverHere, verifyFull } from "../../src/core/integrity.ts";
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
  /**
   * Taken over on a computer, as strom seal adopt and strom unpack do on the person's yes: `printed` as strom does today,
   * else as one before 1.49 did (no print of what was taken).
   */
  const takeOver = async (pc: string, printed = false) => {
    await settle(pc);
    const tree = open(pc);
    assert.deepEqual(errors(tree, sealedElsewhere(tree)), [], `before the taking over on ${pc}`);
    tree.withTreeLock(() => {
      if (printed) return takeOverHere(tree, "Tree adopted on this computer");
      if (!tree.key) createKey(tree.env, tree.config.id);
      tree.reloadKey();
      tree.appendOp({ op: "seal.adopt", targets: [], files: [], summary: "Tree adopted on this computer" });
      tree.commit(ADOPTED_COMMIT);
    });
  };
  const add = (pc: string, name: string) => w.ok(["person", "add", name, "--sex", "F"], { env: on(pc) });
  return { w, on, root, open, takeOver, add };
}

export const errors = (tree: Tree, elsewhere = false) => verifyFull(tree, { elsewhere }).findings.filter((f) => f.level === "error").map((f) => `${f.code} ${f.file ?? ""} ${f.message}`);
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
export async function twice(printed = false) {
  const s = await made();
  await s.takeOver("B", printed);
  await s.add("B", "Eva /Lhotáková/");
  await s.takeOver("C", printed);
  await s.add("C", "Anna /Lhotáková/");
  return s;
}

/** The commit of the taking over on C. */
export const adoption = (root: string) => git(root, "log", "-1", "--format=%H", `--grep=${ADOPTED_COMMIT}`).trim();
export const messageOf = (root: string, commit: string) => git(root, "log", "-1", "--format=%B", commit).trim();
export const commitTree = (root: string, tree: string, message: string, parent: string) => git(root, "commit-tree", tree, "-p", parent, "-m", message).trim();

/** The tree git has of the folder as it is now, the index put back. */
export function treeNow(root: string): string {
  git(root, "add", "-A", "data");
  const tree = git(root, "write-tree").trim();
  git(root, "reset", "-q");
  return tree;
}

/** A commit of this tree and message put into the history below the taking over on C, everything above as it was. */
export function below(root: string, tree: string, message: string): void {
  const real = adoption(root);
  const above = git(root, "rev-list", "--reverse", `${real}^..HEAD`).trim().split("\n");
  let on = commitTree(root, tree, message, `${real}^`);
  for (const c of above) on = commitTree(root, `${c}^{tree}`, messageOf(root, c), on);
  git(root, "update-ref", "HEAD", on);
}
