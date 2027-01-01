// A research whose large write was ended by force on the way, put back to that very state as often as a test asks:
// what the write-ended-*.test.ts of the edge cases stand on.

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";

const CLI = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
const HEAD = ["0 HEAD", "1 SOUR TEST", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];

/** So many couples with a child each: three people and a family of every one. */
const couples = (n: number, from = 0) =>
  Array.from({ length: n }, (_, i) => from + i).flatMap((i) => [
    `0 @A${i}@ INDI`, `1 NAME Josef${i} /Lhoták/`, "1 SEX M", "1 BIRT", `2 DATE ${1700 + (i % 90)}`, `1 FAMS @F${i}@`,
    `0 @B${i}@ INDI`, `1 NAME Анна${i} /Лгота/`, "1 SEX F", `1 FAMS @F${i}@`,
    `0 @C${i}@ INDI`, `1 NAME Žofie${i} /Lhotáková/`, "1 SEX F", `1 FAMC @F${i}@`,
    `0 @F${i}@ FAM`, `1 HUSB @A${i}@`, `1 WIFE @B${i}@`, `1 CHIL @C${i}@`,
  ]);

export interface Ended {
  w: World;
  /** The file it wrote: 30 people known here (some with an occupation more) and 600 new ones. */
  file: string;
  note: string;
  /** The records and logs before the write; those now. */
  before: Map<string, string>;
  files: () => Map<string, string>;
  count: () => number;
  git: (...args: string[]) => string;
  /** The process it was. */
  pid: number;
  /** The research as the killed write left it, once more. */
  again: () => void;
}

/** Ended once new people are written and a person known before is changed too, its commit still to come. */
export async function ended(): Promise<Ended> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const first = path.join(w.dir, "first.ged");
  fs.writeFileSync(first, [...HEAD, ...couples(10), "0 TRLR", ""].join("\n"));
  await w.ok(["sync", first, "--apply", "--force"]);
  const out = path.join(w.dir, "own.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out]);
  let k = 0;
  const changed = fs.readFileSync(out, "utf8").replace(/^1 SEX M$/gmu, (m) => (k++ < 5 ? `${m}\n1 OCCU kovář` : m));
  const file = path.join(w.dir, "larger.ged");
  fs.writeFileSync(file, changed.replace(/^0 TRLR/mu, `${couples(200, 100).join("\n")}\n0 TRLR`));
  const data = path.join(w.cwd, "data");
  const note = path.join(w.cwd, ".strom", "unfinished.jsonl");
  const files = () => new Map((fs.readdirSync(data, { recursive: true }) as string[]).filter((f) => f.endsWith(".json") || f.endsWith(".jsonl")).sort().map((f) => [f, fs.readFileSync(path.join(data, f), "utf8")]));
  const count = () => fs.readdirSync(path.join(data, "persons")).filter((f) => /^P\d+\.json$/u.test(f)).length;
  const before = files();
  const child = spawn(process.execPath, [CLI, "sync", file, "--apply"], { cwd: w.cwd, env: w.env, stdio: "ignore" });
  const gone = new Promise<NodeJS.Signals | null>((resolve) => child.once("close", (_c, signal) => resolve(signal)));
  const known = [...before].filter(([f]) => /^persons.P\d+\.json$/u.test(f));
  const changedOne = () => known.some(([f, text]) => {
    try {
      return fs.readFileSync(path.join(data, f), "utf8") !== text;
    } catch {
      return false;
    }
  });
  const look = setInterval(() => {
    if (count() > 300 && changedOne()) child.kill("SIGKILL");
  }, 1);
  const signal = await gone;
  clearInterval(look);
  assert.equal(signal, "SIGKILL", "it was ended on the way");
  assert.ok(fs.existsSync(note), "before its commit");
  const kept = path.join(w.dir, "as-left");
  fs.cpSync(w.cwd, kept, { recursive: true });
  return {
    w, file, note, before, files, count, pid: child.pid!,
    git: (...args) => spawnSync("git", args, { cwd: w.cwd, encoding: "utf8" }).stdout,
    again: () => {
      // (the folder itself stays: the world works in it)
      for (const n of fs.readdirSync(w.cwd)) fs.rmSync(path.join(w.cwd, n), { recursive: true, force: true });
      fs.cpSync(kept, w.cwd, { recursive: true });
    },
  };
}
