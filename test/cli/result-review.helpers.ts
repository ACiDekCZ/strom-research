// A result an agent looks at before the person decides (spec 201 U18), its agent a stand-in: it answers each item by what the
// test says of it, and keeps what it was started with. Made-up names only (Lhoták, Lhota).

import type { TestContext } from "node:test";
import fs from "node:fs";
import path from "node:path";
import type { Person } from "../../src/core/model.ts";
import { processAlive } from "../../src/core/lock.ts";
import { reviewOf, type ReviewSaid } from "../../src/core/resultreview.ts";
import { two, type Two } from "./task-two.helpers.ts";

const images = path.join(import.meta.dirname, "..", "fixtures", "images");
const tty = { tty: true };

/** Reads the items of its prompt, answers each by the first rule whose words are in it; `hangs`: writes the first and waits (`deaf`: whoever asks it to end). */
const AGENT = `import fs from "node:fs";
const name = process.argv[2], args = process.argv.slice(3);
if (args.includes("--version") || args[0] === "auth" || args[0] === "login") { console.log("9.9.9"); process.exit(0); }
fs.appendFileSync(process.env.FAKE_LOG + ".pids", process.pid + "\\n");
let stdin = "";
try { stdin = fs.readFileSync(0, "utf8"); } catch {}
const p = stdin + "\\n" + args.join("\\n");
const [, token] = /^([0-9a-f]{24}) DATA$/m.exec(p) ?? [];
const items = p.split(token + " DATA\\n")[1].split("\\n" + token + " END")[0].split("\\n").map((l) => JSON.parse(l));
const { mode = "reads", rules = [] } = JSON.parse(fs.readFileSync(process.env.FAKE_JUDGE, "utf8"));
fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ name, args, prompt: p, items, judge: process.env.STROM_JUDGE ?? "" }) + "\\n");
const block = (x) => "## " + x.item + "\\n" + (rules.find((r) => JSON.stringify(x).includes(r.has))?.says ?? { change: "choice: take", same: "choice: later", conflict: "choice: later", new: "choice: take" }[x.kind] + "\\nreason: souhlasí");
const print = (o) => console.log(JSON.stringify(o));
const report = /^YOUR REPORT: (.+)$/m.exec(p)?.[1];
if (mode === "hangs" || mode === "deaf") {
  // deaf: asked to end it does not; either ends by itself in the end, whatever became of the test
  if (mode === "deaf") process.on("SIGTERM", () => {});
  setTimeout(() => process.exit(1), 600_000);
  fs.writeFileSync(report, block(items[0]) + "\\n\\n## ");
  setInterval(() => {}, 1000);
} else {
  // slow: till the test says go
  while (mode === "slow" && !fs.existsSync(process.env.FAKE_JUDGE + ".go")) await new Promise((r) => setTimeout(r, 50));
  const text = items.map(block).join("\\n\\n") + "\\ndone: " + items.length + "\\n";
  const ok = mode === "reads" || mode === "slow";
  if (name === "codex") {
    print({ type: "thread.started", thread_id: "t" });
    if (ok) print({ type: "item.completed", item: { id: "i", type: "agent_message", text } });
    print(ok ? { type: "turn.completed", usage: { input_tokens: 10, cached_input_tokens: 0, output_tokens: 5 } } : { type: "turn.failed", error: { message: mode } });
  } else {
    print({ type: "system", subtype: "init", session_id: "s", model: "opus-lhota" });
    print({ type: "result", subtype: ok ? "success" : "error_during_execution", is_error: !ok, result: ok ? text : mode, total_cost_usd: 0.1, num_turns: 1, duration_ms: 5, session_id: "s" });
  }
  if (!ok) process.exitCode = 1;
}
`;

export interface Rule { has: string; says: string }
export interface Asked { name: string; args: string[]; prompt: string; items: { item: number; kind: string; [k: string]: unknown }[]; judge: string }
export interface Judged extends Two {
  file: string;
  /** The result made again there, over the file. */
  again(...lines: string[][]): Promise<void>;
  judge(mode?: string, rules?: Rule[]): void;
  /** The slow one may go on; the strom that has the file looked at. */
  go(): void;
  reviewPid(sha: string): number;
  started(): Asked[];
  /** The agents started here that still run, by their process. */
  running(): number[];
  review(...more: string[]): Promise<ReviewSaid & { exit: number; err: string }>;
  /** The event of a person here; its number there. */
  event(id: string, kind: string): { id: string; date?: string; value?: string };
  theirs(id: string, kind: string): Promise<string>;
}

/**
 * The result: a day of death changed; an occupation changed here and there; a new person who may be the one here; a new fact
 * with a scan, one without. `agents`: which there are on this computer; `ids`: the tasks handed over as one; `own`: to the person's own computer.
 */
export async function judged(t: TestContext, agents: string[] = ["claude"], ids?: string[], own = false): Promise<Judged> {
  // (before the folder with their list goes)
  let running = (): number[] => [];
  t.after(() => running().forEach((pid) => process.kill(pid, "SIGKILL")));
  const x = await two(t, own, undefined, ids);
  const { w, there } = x;
  const o = { cwd: x.small };
  w.env.PATH = [path.join(w.dir, "agents"), "/usr/bin", "/bin"].join(path.delimiter);
  fs.mkdirSync(path.join(w.dir, "agents"), { recursive: true });
  if (!fs.existsSync(path.join(w.dir, "agents", "node"))) fs.symlinkSync(process.execPath, path.join(w.dir, "agents", "node"));
  for (const n of ["claude", "codex"]) fs.rmSync(path.join(w.dir, "agents", n), { force: true });
  const script = path.join(w.dir, "judge.mjs");
  fs.writeFileSync(script, AGENT);
  for (const n of agents) fs.writeFileSync(path.join(w.dir, "agents", n), `#!/bin/sh\nexec "${process.execPath}" "${script}" ${n} "$@"\n`, { mode: 0o755 });
  const log = path.join(w.dir, "judged.jsonl");
  running = () => (fs.existsSync(`${log}.pids`) ? fs.readFileSync(`${log}.pids`, "utf8").trim().split("\n").map(Number).filter(processAlive) : []);
  Object.assign(w.env, { FAKE_LOG: log, FAKE_JUDGE: path.join(w.dir, "judge.json"), CODEX_HOME: path.join(w.dir, "codex home"), ...(agents[0] === "codex" ? { STROM_AGENT: "codex" } : {}) });
  const judge = (mode = "reads", rules: Rule[] = []) => fs.writeFileSync(w.env.FAKE_JUDGE!, JSON.stringify({ mode, rules }));
  judge();

  const event = (id: string, kind: string) => x.tree().get<Person>(id)!.events.find((e) => e.kind === kind)!;
  const theirs = async (id: string, kind: string): Promise<string> => {
    const j = (await there.ok(["person", "show", id, "--json"], o)).json as { events?: Person["events"]; person?: Person };
    return (j.events ?? j.person!.events).find((e) => e.kind === kind)!.id;
  };
  await w.ok(["person", "add", "Kateřina /Lhotáková/", "--sex", "F", "--born", "ABT 1852"], tty);
  await w.ok(["event", "edit", event("P0002", "OCCU").id, "--value", "podkovář", "--reason", "sčítání"], tty);
  await there.ok(["event", "edit", await theirs("P0001", "DEAT"), "--date", "1911", "--reason", "zápis úmrtí"], o);
  await there.ok(["event", "edit", await theirs("P0002", "OCCU"), "--value", "mlynář", "--reason", "křest syna"], o);
  await there.ok(["person", "add", "Kateřina /Lhotáková/", "--sex", "F", "--born", "ABT 1852", "--born-place", "Lhota"], o);
  const scan = path.join(there.dir, "s0007.jpg");
  fs.copyFileSync(path.join(images, "s0001.jpg"), scan);
  const b = (await there.ok(["recordset", "add", "Lhota Z 1900–1920", "--kinds", "burial", "--places", "Lhota", "--years", "1900-1920", "--json"], o)).json;
  const book: string = b.id ?? b.recordset.id;
  await there.ok(["media", "add", scan, "--recordset", book], o);
  const s = (await there.ok(["source", "add", "Pohřeb Vojtěcha Lhotáka", "--kind", "burial", "--recordset", book, "--media", `${book}:7`, "--information", "primary", "--transcript", "dne 12. března 1911", "--json"], o)).json;
  await there.ok(["event", "add", "P0001", "BURI", "--date", "12 MAR 1911", "--place", "Lhota", "--cite", s.id ?? s.source.id], o);
  await there.ok(["event", "add", "P0001", "OCCU", "--value", "kolář", "--status", "lead"], o);

  const file = path.join(w.dir, "výsledek.zip");
  const again = async (...lines: string[][]): Promise<void> => {
    for (const l of lines) await there.ok(l, o);
    fs.rmSync(file, { force: true });
    await there.ok(["task", "return", ...(ids ?? []), "--out", file, ...(ids ? ["--yes"] : [])], { ...tty, ...o });
  };
  await again();
  const started = (): Asked[] => {
    const all = fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as Asked) : [];
    fs.rmSync(log, { force: true });
    return all;
  };
  const review = async (...more: string[]) => {
    const r = await w.run(["task", "accept", file, ...(more.length ? more : ["--review"]), "--json"], tty);
    return { ...(r.json?.review ?? r.json), exit: r.code, err: r.err };
  };
  const go = () => fs.writeFileSync(`${w.env.FAKE_JUDGE!}.go`, "");
  const reviewPid = (sha: string) => reviewOf(x.tree(), sha)!.pid;
  return { ...x, go, reviewPid, file, again, judge, started, running, review, event, theirs };
}
