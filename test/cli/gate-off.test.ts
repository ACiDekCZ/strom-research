// The condition of working alone switched off (strom config set run.gate off, B088) and more runs at once raised from
// the Strom app through the terminal (the link runs, B087): both the person's alone, in their own terminal — never an
// agent's, the Strom app's, a script's nor a device's. Off: no gate asked, one line at the run's start says nothing
// watches the use, a loop waits out the plan's limit all the same, the app's links work start at once, a loop too.
// A scripted agent and a fake terminal only. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readJsonFile, type World } from "../helpers.ts";
import { opts, world } from "./gates.helpers.ts";
import { LinkError, linkText, parseLink } from "../../src/core/links.ts";
import { BRIDGE_FEATURES, status, workOf } from "../../src/core/live.ts";
import { Settings } from "../../src/core/config.ts";
import { Tree } from "../../src/core/tree.ts";

const OFF = ["config", "set", "run.gate", "off"];
const config = (w: World) => readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json"));
const treeId = (w: World) => readJsonFile(path.join(w.cwd, "strom.json")).id as string;
const sessions = (w: World) => {
  const dir = path.join(w.cwd, "data", "sessions");
  return fs.existsSync(dir) ? fs.readdirSync(dir).length : 0;
};
const work = (w: World) => workOf(Tree.open(w.cwd, w.env), new Settings(w.env, {}), w.env);

test("run.gate off: the person's yes in their terminal alone — an agent, the Strom app and a script refused with the command, no window opened; kept apart from a gate's name", opts, async () => {
  const w = await world([]);
  try {
    // Enter says no: nothing changed
    await w.run(OFF, { tty: true, answers: [""] });
    assert.equal(config(w).runGateOff, undefined);
    // an agent, the app and a script: no window is asked — one would say yes here
    for (const env of [{ CLAUDECODE: "1" }, { STROM_FOR_APP: "1" }, {}]) {
      const r = await w.run([...OFF, "--json"], { env: env as Record<string, string>, dialog: true });
      assert.equal(r.code, 4, r.out + r.err);
      assert.match(r.out + r.err, /strom config set run\.gate off/u);
    }
    const inTerminal = await w.run(OFF, { env: { CLAUDECODE: "1" }, tty: true, answers: ["a"], dialog: true });
    assert.equal(inTerminal.code, 4);
    assert.equal(config(w).runGateOff, undefined);
    assert.equal(work(w).gateOff, undefined);

    // from a gate set: the person's yes, with what it means
    await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["a"] });
    const yes = await w.ok(OFF, { tty: true, answers: ["a"] });
    assert.match(yes.out, /Spotřebu předplatného nebo kreditu pak nic nehlídá/u);
    assert.equal(config(w).runGateOff, true);
    assert.equal(config(w).runGate, undefined, "an older strom reads none set, never a gate named off");
    assert.equal((await w.ok(["config", "get", "run.gate"])).out.trim(), "off");
    assert.deepEqual([work(w).gate, work(w).gateOff], [null, true]);
    const list = await w.ok(["gate", "list", "--json"]);
    assert.deepEqual([list.json.gate, list.json.off], [null, true]);

    // a gate set by an older strom beside it: the gate holds
    fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json"), JSON.stringify({ ...config(w), runGate: "zkouska" }));
    assert.equal(new Settings(w.env, {}).runGateOff(), false);
    assert.equal(work(w).gateOff, undefined);
    fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json"), JSON.stringify({ ...config(w), runGate: undefined }));

    // back: anyone (an agent too), the question and the gates as before
    await w.ok(["config", "unset", "run.gate"], { env: { CLAUDECODE: "1" } });
    assert.equal(config(w).runGateOff, undefined);
    assert.equal(work(w).gateOff, undefined);
    // a gate set takes it back too
    await w.ok(OFF, { tty: true, answers: ["a"] });
    await w.ok(["config", "set", "run.gate", "zkouska"], { tty: true, answers: ["a"] });
    assert.deepEqual([config(w).runGateOff, config(w).runGate], [undefined, "zkouska"]);
  } finally {
    w.cleanup();
  }
});

test("run.gate off: strom run says once that nothing watches the use, asks no gate, and a loop waits out the plan's limit; none set stays as it was", opts, async () => {
  const w = await world([]);
  try {
    const quiet = await w.ok(["run", "--agent", "script", "--json"]);
    assert.doesNotMatch(quiet.err, /nic nehlídá/u);
    await w.ok(OFF, { tty: true, answers: ["a"] });
    Object.assign(w.env, { AGENT_MODE: "limit-once", AGENT_LIMIT_IN: "3000", STROM_TEST_LIMIT_RESERVE_MS: "0" });
    const r = await w.ok(["run", "--agent", "script", "--loop", "--max", "2", "--json"]);
    assert.equal(r.err.match(/spotřebu nic nehlídá \(zpět: strom config unset run\.gate\)/gu)?.length, 1, r.err);
    assert.deepEqual(r.json.sessions.map((s: { outcome: string }) => s.outcome), ["limit", "ok"], r.err);
    assert.match(r.err, /čekání do jeho obnovy \(.+\), pak práce pokračuje \(Ctrl-C běh ukončí\)/u);
    assert.ok(!fs.existsSync(path.join(w.gate, "asked.txt")), "no gate asked");
  } finally {
    w.cleanup();
  }
});

test("the app's link work with run.gate off: a loop, n tasks and the tasks named start at once with one line; an agent's own command starts nothing; back: asked again", opts, async () => {
  const w = await world([]);
  try {
    Object.assign(w.env, { STROM_AGENT: "script" });
    const link = (rest: string) => `strom-research://work?tree=${treeId(w)}&${rest}`;
    await w.ok(OFF, { tty: true, answers: ["a"] });
    // an agent that runs the link itself: never started for it
    await w.run(["link", "open", link("do=tasks&n=1")], { env: { CLAUDECODE: "1", STROM_NO_OPEN: "1" } });
    assert.equal(sessions(w), 0);
    const picked = await w.run(["link", "open", link("do=tasks&task=T0002")], { tty: true, answers: [] });
    assert.match(picked.out, /▶ Spouští se bez potvrzení \(výzkum .+\): .+ Podmínka samostatné práce je vypnutá \(run\.gate off\)\./u, picked.out + picked.err);
    assert.equal(sessions(w), 1);
    await w.run(["link", "open", link("do=tasks&n=1")], { tty: true, answers: [] });
    const after = sessions(w);
    assert.ok(after > 1);
    const loop = await w.run(["link", "open", link("do=loop")], { tty: true, answers: [] });
    assert.doesNotMatch(loop.out, /Automatická práce běží jen pod podmínkou/u, loop.out);
    assert.ok(sessions(w) > after, loop.out + loop.err);
    // back: none set — the loop is offered a number of tasks or a gate instead
    await w.ok(["config", "unset", "run.gate"]);
    await w.ok(["task", "add", "Zápis v Lhotě", "--level", "locate", "--where", "Lhota", "--why", "a", "--done-when", "b", "--about", "P1"]);
    const before = sessions(w);
    const back = await w.run(["link", "open", link("do=loop")], { tty: true, answers: [""] });
    assert.match(back.out, /Automatická práce běží jen pod podmínkou/u, back.out);
    assert.equal(sessions(w), before);
  } finally {
    w.cleanup();
  }
});

test("the bridge says work.gateOff and run.limitLink where an agent works, never in an archive; its /status says the condition is off", opts, async () => {
  const w = await world([]);
  const said = () => {
    const s = status(w.cwd, w.env) as { features: string[]; work?: { gate: string | null; gateOff?: true } };
    return { features: ["work.gateOff", "run.limitLink"].map((f) => s.features.includes(f)), work: s.work };
  };
  try {
    assert.deepEqual(said().features, [true, true]);
    assert.equal(said().work?.gateOff, undefined);
    await w.ok(OFF, { tty: true, answers: ["a"] });
    assert.deepEqual([said().work?.gate, said().work?.gateOff], [null, true]);
    await w.ok(["mode", "archive"], { tty: true });
    assert.deepEqual(said().features, [false, false]);
  } finally {
    w.cleanup();
  }
});

test("the link runs: the new limit alone, a whole number 1–10", () => {
  const id = "0b3f7c2e-5a41-4c8e-9d21-7e6f5a4b3c2d";
  const link = parseLink(`strom-research://runs?tree=${id}&max=03`);
  assert.deepEqual(link, { action: "runs", tree: id, max: "3" });
  assert.equal(linkText(link as Exclude<typeof link, { action: "menu" }>), `strom-research://runs?tree=${id}&max=3`);
  for (const bad of ["", "&max=", "&max=0", "&max=11", "&max=100", "&max=-2", "&max=2.0", "&max=x", "&max=%202", "&max=３"]) assert.throws(() => parseLink(`strom-research://runs?tree=${id}${bad}`), LinkError, bad);
  assert.throws(() => parseLink("strom-research://runs?max=3"), LinkError);
  for (const f of ["run.limitLink", "work.gateOff"]) assert.ok((BRIDGE_FEATURES as readonly string[]).includes(f), f);
});

test("the link runs: today's limit and the new one shown, raised only on the person's yes — asked with run.confirm no and run.gate off too; never by an agent nor from a device", opts, async () => {
  const w = await world([]);
  try {
    const link = (n: number) => `strom-research://runs?tree=${treeId(w)}&max=${n}`;
    await w.ok(["config", "set", "run.confirm", "no"], { tty: true, answers: ["a"] });
    await w.ok(OFF, { tty: true, answers: ["a"] });
    const now = Number((await w.ok(["config", "get", "run.parallel"])).out.trim());
    const no = await w.run(["link", "open", link(now + 2)], { tty: true, answers: [""] });
    assert.match(no.out, new RegExp(`nyní ${now}, nově ${now + 2}\\. Každý běh čerpá předplatné`, "u"), no.out);
    assert.equal(config(w).runParallel, undefined);
    const agent = await w.run(["link", "open", link(now + 2)], { env: { CLAUDECODE: "1" }, tty: true, answers: ["a"] });
    assert.equal(config(w).runParallel, undefined, agent.out + agent.err);
    const device = await w.run(["link", "device", `--link=${link(now + 2)}`, "--json"], { env: { STROM_FROM_DEVICE: "dv_abcdefghijklmnop", STROM_FROM_DEVICE_NAME: "Telefon" } });
    assert.deepEqual([device.json.status, device.json.answer.code], [403, "device.computer-only"], device.out);
    const yes = await w.run(["link", "open", link(now + 2)], { tty: true, answers: ["a"] });
    assert.match(yes.out, new RegExp(`Nyní smí běžet až ${now + 2} běh`, "u"), yes.out + yes.err);
    assert.equal(config(w).runParallel, now + 2);
    assert.equal(sessions(w), 0, "no agent started");
    // no more than today: only said, never lowered
    const same = await w.run(["link", "open", link(now)], { tty: true, answers: [] });
    assert.match(same.out, new RegExp(`Už teď smí běžet až ${now + 2} běh`, "u"), same.out);
    assert.equal(config(w).runParallel, now + 2);
  } finally {
    w.cleanup();
  }
});

test("the menu: working on while there is work offered with the condition switched off; the settings say and set it", opts, async () => {
  const w = await world([]);
  try {
    Object.assign(w.env, { STROM_AGENT: "script" });
    await w.ok(OFF, { tty: true, answers: ["a"] });
    const r = await w.ok([], { tty: true, answers: ["2", "0", "0"] });
    assert.match(r.out, /\[3\] {2}Nechat ho pracovat, dokud je co dělat \(podmínka je vypnutá: spotřebu nic nehlídá\)/u);
  } finally {
    w.cleanup();
  }
});
