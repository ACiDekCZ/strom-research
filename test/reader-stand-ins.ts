// The readers of scans as stand-ins (test/cli/second-reader*.test.ts): they keep their command line and answer what the
// test says — nothing real is started, no PATH of this computer reaches strom.

import fs from "node:fs";
import path from "node:path";
import { World, readJsonFile } from "./helpers.ts";

const images = path.join(import.meta.dirname, "fixtures", "images");

/**
 * A stand-in reader: keeps its command line, then what FAKE_<NAME> says — reads (writes its report), or ends in its plan's
 * limit. FAKE_<NAME>_BLOCK: what it writes of each image (none: nothing found), FAKE_<NAME>_BLOCK_<n> of the image n
 * alone. What it was asked last: asked().
 */
const AGENT = `import fs from "node:fs";
const name = process.argv[2], args = process.argv.slice(3);
if (args.includes("--version") || args[0] === "auth" || args[0] === "login") { console.log("9.9.9"); process.exit(0); }
let stdin = "";
try { stdin = fs.readFileSync(0, "utf8"); } catch {}
fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ name, args }) + "\\n");
const said = process.env["FAKE_" + name.toUpperCase()] ?? "reads";
const block = process.env["FAKE_" + name.toUpperCase() + "_BLOCK"] ?? "result: nothing\\nentries: žádný zápis Lhoták\\n";
const print = (o) => console.log(JSON.stringify(o));
const p = stdin + "\\n" + args.join("\\n");
const blocks = [...new Set([...p.matchAll(/^- (M\\d{4}) · image (\\d+)/gm)].map((m) => "## Image " + m[2] + " · " + m[1] + "\\n" + (process.env["FAKE_" + name.toUpperCase() + "_BLOCK_" + m[2]] ?? block)))].join("\\n");
fs.writeFileSync(process.env.FAKE_LOG + ".asked", p);
if (name === "codex") {
  print({ type: "thread.started", thread_id: "t" });
  if (said !== "reads") {
    print({ type: "error", message: said });
    print({ type: "turn.failed", error: { message: said } });
    process.exit(1);
  }
  print({ type: "item.completed", item: { id: "i", type: "agent_message", text: blocks } });
  print({ type: "turn.completed", usage: { input_tokens: 10, cached_input_tokens: 0, output_tokens: 5 } });
} else {
  print({ type: "system", subtype: "init", session_id: "s", model: "opus-lhota" });
  print({ type: "result", subtype: "success", is_error: false, result: blocks, total_cost_usd: 0.1, num_turns: 1, duration_ms: 5, session_id: "s" });
}
`;

/** A research of the Lhoták family with a book of two scans, Claude Code and Codex here as stand-ins and no other agent. */
export async function readersWorld() {
  const w = new World();
  // from the first command on, no PATH of this computer (strom remembers a terminal's): a real agent on it would start
  w.env.PATH = [path.join(w.dir, "agents"), "/usr/bin", "/bin"].join(path.delimiter);
  fs.symlinkSync(process.execPath, path.join(w.dir, "agents", "node"));
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota N 1847–1868", "--kinds", "baptism", "--places", "Lhota", "--years", "1847-1868"]);
  const scans = path.join(w.dir, "scans");
  fs.mkdirSync(scans);
  for (const f of ["s0001.jpg", "s0002.jpg"]) fs.copyFileSync(path.join(images, f), path.join(scans, f));
  await w.ok(["media", "add", scans, "--recordset", "B1"]);
  const script = path.join(w.dir, "agent.mjs");
  fs.writeFileSync(script, AGENT);
  const install = (...names: string[]) => {
    for (const n of names) fs.writeFileSync(path.join(w.dir, "agents", n), `#!/bin/sh\nexec "${process.execPath}" "${script}" ${n} "$@"\n`, { mode: 0o755 });
  };
  install("claude", "codex");
  const log = path.join(w.dir, "started.jsonl");
  Object.assign(w.env, { FAKE_LOG: log, CODEX_HOME: path.join(w.dir, "codex home") });
  const started = (): { name: string; args: string[] }[] => {
    const all = fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
    fs.rmSync(log, { force: true });
    return all;
  };
  /** The instructions the last reader started got. */
  const asked = () => fs.readFileSync(`${log}.asked`, "utf8");
  const config = () => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
  const read = (...more: string[]) => w.run(["read", "B1", "--images", "1-2", "--question", "Křty Lhotáků", ...more]);
  const journal = () => fs.readFileSync(path.join(w.cwd, ".strom", "metrics", "readers.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  return { w, install, started, asked, config, read, journal };
}
