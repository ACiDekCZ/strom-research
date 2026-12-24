// Gates: the user's condition on the agent working alone (strom run --loop).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { opts, agent, world } from "./gates.helpers.ts";

test("a gate is asked before each session: go on, then stop — the run ends and says why", opts, async () => {
  const w = await world([{ code: 0 }, { code: 0, say: { reason: "dost místa" } }, { code: 2, say: { reason: "týden je z 90 % pryč" } }]);
  await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["y"] });
  const r = await w.ok(["run", "--agent", "script", "--loop", "--json"]);
  assert.equal(r.json.sessions.length, 2);
  assert.equal(r.json.stop, "gate");
  assert.match(r.json.stopped, /podmínka „Zkouška“ řekla dost — týden je z 90 % pryč/);
  assert.deepEqual(r.json.gate.answers.map((a: { verdict: string }) => a.verdict), ["go", "go", "stop"]);
  assert.equal(r.json.gate.answers[1].reason, "dost místa");
  // how it is asked: in its first answer's line, never a line of its own, never again
  assert.match(r.err, /^· podmínka Zkouška \(ptá se před každým sezením\): pokračovat \(kód 0; \.strom\/gate\.log\)$/m);
  assert.equal(r.err.match(/ptá se před každým sezením/g)?.length, 1, r.err);
  // what strom told the gate: sessions so far, the next task, the research language, the agent
  const asked = fs.readFileSync(path.join(w.gate, "asked.txt"), "utf8").trim().split("\n");
  assert.deepEqual(asked.map((l) => l.split(" ")[0]), ["0", "1", "2"]);
  assert.match(asked[0]!, /^0 T000\d cs script$/);
  w.cleanup();
});

test("a gate that says wait past --until ends the run; one that fails stops it — never spending blind", opts, async () => {
  const w = await world([{ code: 1, say: { reason: "sezení je plné", wait: 7200 } }, { code: 7 }, { code: 0, say: "not JSON, just words" }]);
  await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["y"] });
  const soon = new Date(Date.now() + 60 * 60_000);
  const until = `${String(soon.getHours()).padStart(2, "0")}:${String(soon.getMinutes()).padStart(2, "0")}`;
  const waited = await w.ok(["run", "--agent", "script", "--loop", "--until", until, "--json"]);
  assert.equal(waited.json.sessions.length, 0);
  assert.equal(waited.json.stop, "time");
  const failed = await w.run(["run", "--agent", "script", "--loop", "--json"]);
  assert.equal(failed.code, 1);
  assert.equal(failed.json.stop, "gate.error");
  assert.match(failed.json.stopped, /neodpověděla, jak má — skončila s kódem 7/, "strom's own words in the research language");
  // words instead of JSON are the reason
  const said = await w.ok(["gate", "test", "--json"]);
  assert.deepEqual(said.json, { gate: "zkouska", verdict: "go", reason: "not JSON, just words" });
  w.cleanup();
});

test("tasks the user starts themselves: the gate is asked once, and when it would not start, the user decides", opts, async () => {
  const w = await world([{ code: 1, say: { reason: "sezení je plné", wait: 7200 } }, { code: 1, say: { reason: "sezení je plné", wait: 7200 } }, { code: 2 }]);
  await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["y"] });
  // no: nothing starts, and the run says why
  const no = await w.ok(["run", "--agent", "script", "--max", "2"], { tty: true, answers: ["n"] });
  // what the condition answered and how it is asked: one line, and the question below it asks only
  assert.equal(no.out.match(/podmínk/g)?.length, 2, "the condition's line and the closing line — no line of its own before");
  assert.match(no.out, /· podmínka Zkouška \(ruční spuštění: ptá se jednou\): počkat do [^\n]* — sezení je plné \(kód 1; \.strom\/gate\.log\)\n[^\n]*Spustit přesto\? \(a\/n,/);
  assert.equal(no.out.match(/sezení je plné/g)?.length, 2, "the condition's line and the closing line — not again in the question");
  assert.doesNotMatch(no.out, /by teď nespouštěla/);
  assert.match(no.out, /nespuštěno — podmínka „Zkouška“: sezení je plné/);
  assert.ok(!fs.existsSync(path.join(w.cwd, "data", "sessions", "N0001.json")));
  // yes: both sessions run, the gate is not asked again
  const yes = await w.ok(["run", "--agent", "script", "--max", "2"], { tty: true, answers: ["a"] });
  assert.match(yes.out, /N0002: vše nalezené je zapsané, běh ještě dokončuje[^\n]*\n(?:.*\n)*■ N0002 closed/, "what follows a session said before its end line");
  assert.match(yes.out, /■ N0002 closed/);
  assert.ok(fs.existsSync(path.join(w.cwd, "data", "sessions", "N0002.json")));
  assert.equal(fs.readFileSync(path.join(w.gate, "asked.txt"), "utf8").trim().split("\n").length, 2, "asked once per run");
  // a gate that says stop: the same question, no says no
  const stop = await w.ok(["run", "--agent", "script"], { tty: true, answers: [""] });
  assert.match(stop.out, /Spustit přesto\? \(a\/n, Enter = n\)/, "no is suggested");
  assert.match(stop.out, /nespuštěno — podmínka „Zkouška“: ne/);
  w.cleanup();
});

test("tasks started by an agent or a script: nobody to ask there — an agent needs the user's yes, a script keeps to the gate", opts, async () => {
  const w = await world([{ code: 1, say: { reason: "sezení je plné" } }, { code: 1, say: { reason: "sezení je plné" } }]);
  await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["y"] });
  const script = await w.ok(["run", "--agent", "script", "--json"]);
  assert.equal(script.json.stop, "gate.declined");
  w.env.CLAUDECODE = "1";
  const agent = await w.run(["run", "--agent", "script"]);
  assert.equal(agent.code, 4);
  assert.match(agent.err + agent.out, /an agent cannot answer this/);
  assert.ok(!fs.existsSync(path.join(w.cwd, "data", "sessions", "N0001.json")));
  w.cleanup();
});

test("strom gate test says its answer in the research's language: go on, wait until, stop with its cap, an error — no English line in a Czech tree", opts, async () => {
  const w = await world([
    { code: 0 },
    { code: 1, say: { reason: "týden je plný", wait: 7200 } },
    { code: 2, say: { reason: "strop dosažen", hard: true } },
    { code: 7 },
    { code: 2, say: { reason: "Woche voll", hard: true } },
  ]);
  const said = async (...more: string[]) => {
    const r = await w.run(["gate", "test", "zkouska", ...more]);
    return r.out;
  };
  assert.match(await said(), /^zkouska: pokračovat\n$/);
  assert.match(await said(), /^zkouska: počkat do .+ — týden je plný\n$/);
  assert.match(await said(), /^zkouska: zastavit — strop dosažen \(strop: pevné zastavení, žádné „přesto začít“\)\n$/);
  const error = await said();
  assert.match(error, /^zkouska: chyba – běh by se zastavil/);
  for (const out of [error]) assert.doesNotMatch(out, /go on|wait until|a run would stop|hard stop/);
  // the same in German
  assert.match(await said("--lang", "de"), /^zkouska: anhalten — Woche voll \(Obergrenze: ein fester Halt, kein „trotzdem starten“\)\n$/);
  w.cleanup();
});

test("run.confirm no (spec 123) leaves the gate as it is: a run the person starts still asks “start anyway?”, a loop still stops at it", opts, async () => {
  const w = await world([{ code: 1, say: { reason: "sezení je plné", wait: 7200 } }, { code: 2, say: { reason: "týden je pryč" } }]);
  await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["y"] });
  await w.ok(["config", "set", "run.confirm", "no"], { tty: true, answers: ["a"] });
  const asked = await w.ok(["run", "--agent", "script"], { tty: true, answers: ["n"] });
  assert.match(asked.out, /Spustit přesto\? \(a\/n, Enter = n\)/);
  assert.match(asked.out, /nespuštěno — podmínka „Zkouška“: sezení je plné/);
  const loop = await w.ok(["run", "--agent", "script", "--loop", "--json"]);
  assert.equal(loop.json.stop, "gate");
  assert.equal(loop.json.sessions.length, 0);
  w.cleanup();
});

test("run.gate.anyway start (18. 12.): the person's work started by hand starts past the gate's answer with one line, no question; set by the person alone; a loop and a script keep to the gate; a cap not reached said as its pace", opts, async () => {
  const watch = { kind: "seven_day", finish: 0.99 };
  const w = await world([
    { code: 1, say: { reason: "sezení je plné", wait: 7200, watch } },
    { code: 1, say: { reason: "sezení je plné", wait: 7200 } },
    { code: 1, say: { reason: "sezení je plné", wait: 7200 } },
    { code: 2, say: { reason: "týden je pryč" } },
  ]);
  await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["y"] });
  // the default: asked; the cap the condition holds is not what it says now (18. 12.: the cap said before "start anyway?")
  const asked = await w.ok(["run", "--agent", "script"], { tty: true, answers: ["n"] });
  assert.match(asked.out, /· podmínka Zkouška \(strop nedosažen: hlídá se před každým sezením a nikdy se nepřekročí; teď jde o tempo\): počkat do [^\n]* — sezení je plné/u, asked.out);
  assert.doesNotMatch(asked.out, /žádné „přesto začít“ ho nepřekročí/u);
  assert.match(asked.out, /Spustit přesto\? \(a\/n, Enter = n\)/u);
  // turned off by the person alone: an agent, or a script, cannot; Enter in the terminal keeps the question
  assert.equal((await w.run(["config", "set", "run.gate.anyway", "start"], { env: { CLAUDECODE: "1" } })).code, 4);
  assert.equal((await w.run(["config", "set", "run.gate.anyway", "start"])).code, 4);
  await w.run(["config", "set", "run.gate.anyway", "start"], { tty: true, answers: [""] });
  assert.equal((await w.ok(["config", "get", "run.gate.anyway", "--json"])).json.value, "ask");
  await w.ok(["config", "set", "run.gate.anyway", "start"], { tty: true, answers: ["a"] });
  assert.notEqual((await w.run(["config", "set", "run.gate.anyway", "yes"], { tty: true, answers: ["a"] })).code, 0);
  // a run started by hand in the terminal: no question, one line, the session runs
  const started = await w.ok(["run", "--agent", "script"], { tty: true, answers: [] });
  assert.doesNotMatch(started.out, /Spustit přesto\?/u);
  assert.match(started.out, /▶ spuštěno přesto, bez dotazu: podmínka „Zkouška“ by teď nespouštěla \(dotaz znovu: Nastavení → 2 → 2, nebo strom config unset run\.gate\.anyway\)/u);
  assert.ok(fs.existsSync(path.join(w.cwd, "data", "sessions", "N0001.json")));
  // a script of the person's keeps to the gate as before; the agent working on and on by itself too
  assert.equal((await w.ok(["run", "--agent", "script", "--json"])).json.stop, "gate.declined");
  const loop = await w.ok(["run", "--agent", "script", "--loop", "--json"]);
  assert.deepEqual([loop.json.stop, loop.json.sessions.length], ["gate", 0]);
  // asked again: anyone's
  await w.ok(["config", "unset", "run.gate.anyway"], { env: { CLAUDECODE: "1" } });
  assert.equal((await w.ok(["config", "get", "run.gate.anyway", "--json"])).json.value, "ask");
  w.cleanup();
});
