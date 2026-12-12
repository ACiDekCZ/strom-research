// The agent, model and effort of a run chosen (spec 181, features run.choose and settings.agent): /status.work.choices
// (every agent strom knows, the research's first, each with why it cannot run here, its models and efforts, the default
// and what the tree has of its own); POST /settings/agent (the default for every tree or this one, its model and effort
// with it; only the Strom app in a browser on this computer; a limit does not hold it back, an agent not here does);
// the link work with agent=, model=, effort= (with every kind of work, IDs and fixed words only; checked in the terminal
// against what is offered, refused in one sentence, said before it starts, never kept); strom run --effort (this run
// alone; a higher one only by the person); runs[] effort and chosen; a run the model stopped ends with why "model".
// Any script, any accent: the names of the research in Czech and Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { LinkError, linkText, parseLink } from "../../src/core/links.ts";
import { checkRunChoice, type RunChoices } from "../../src/core/runchoice.ts";
import { runEndOf } from "../../src/core/runstate.ts";

const CLI = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
const AGENT = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");
const APP = "https://beta.stromapp.info";
const skip = !hasGit || process.platform === "win32";
/** A page's fetch in a browser says so: the Strom app on this computer. */
const browser = { Origin: APP, "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site" };

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown, headers: Record<string, string> = browser): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { ...headers, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let parsed: any = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    req.end(data);
  });
}

async function until(what: () => boolean | Promise<boolean>, ms = 60_000): Promise<void> {
  const end = Date.now() + ms;
  while (!(await what())) {
    if (Date.now() > end) throw new Error("waited in vain");
    await new Promise((r) => setTimeout(r, 50));
  }
}

/**
 * A research of Lhoták's with Claude Code and Codex here and no other agent (PATH: the world's agents and git alone,
 * whatever agents the computer running the tests has), a task about him and one in Cyrillic.
 */
async function research(): Promise<World> {
  const w = new World();
  w.agentsHere("codex");
  const git = path.dirname(spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim());
  w.env.PATH = [path.join(w.dir, "agents"), git, "/bin"].join(path.delimiter);
  await w.withTree("Lhotákovi");
  w.env.STROM_LIVE_POLL_MS = "100";
  await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M", "--born", "ABT 1885", "--born-place", "Lhota"]);
  await w.ok(["task", "add", "Křest Jana", "--level", "locate", "--where", "Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P0001"]);
  await w.ok(["task", "add", "Крещение Марии", "--level", "locate", "--where", "Лхота", "--why", "родители", "--done-when", "запись"]);
  return w;
}

const treeConfig = (w: World) => JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")) as Record<string, any>;

test("checkRunChoice: each field as by default when left out, another agent with its own default; refused by field; an agent not ready refused unless the reason passes", () => {
  const choices: RunChoices = {
    agents: [
      { id: "claude", name: "Claude Code", ready: true, models: [{ id: "", name: "" }, { id: "opus", name: "Opus" }], efforts: ["low", "medium", "high", ""], default: { model: "", effort: "" } },
      { id: "codex", name: "OpenAI Codex CLI", ready: false, why: "limit", resets: "2026-12-11T15:00:00Z", models: [{ id: "gpt-6-astra", name: "GPT-6 Astra" }, { id: "", name: "" }], efforts: ["medium", "low", "high", ""], default: { model: "gpt-6-astra", effort: "medium" } },
      { id: "grok", name: "Grok Build", ready: false, why: "missing", models: [{ id: "", name: "" }], efforts: [], default: { model: "", effort: "" } },
    ] as RunChoices["agents"],
    default: { agent: "claude", model: "", effort: "" },
    own: { agent: false, model: false, effort: false },
  };
  assert.deepEqual(checkRunChoice(choices, {}), { with: { agent: "claude", model: "", effort: "" }, chosen: false });
  assert.deepEqual(checkRunChoice(choices, { effort: "high" }), { with: { agent: "claude", model: "", effort: "high" }, chosen: true });
  assert.deepEqual(checkRunChoice(choices, { model: "opus", effort: "" }), { with: { agent: "claude", model: "opus", effort: "" }, chosen: true });
  // another agent alone: its own default (never its fast one), a limit passes where the caller lets it
  assert.deepEqual(checkRunChoice(choices, { agent: "codex" }, (why) => why !== "limit"), { with: { agent: "codex", model: "gpt-6-astra", effort: "medium" }, chosen: true });
  const limited = checkRunChoice(choices, { agent: "codex" });
  assert.ok("refused" in limited);
  assert.deepEqual(limited.refused.held, { why: "limit", resets: "2026-12-11T15:00:00Z" });
  const missing = checkRunChoice(choices, { agent: "grok" }, (why) => why !== "limit");
  assert.ok("refused" in missing && missing.refused.held?.why === "missing");
  for (const [asked, field] of [
    [{ agent: "lhota" }, "agent"],
    [{ agent: "лхота" }, "agent"],
    [{ model: "gpt-6-astra" }, "model"],
    [{ agent: "codex", model: "Lhoták" }, "model"],
    [{ effort: "max" }, "effort"],
    [{ agent: "grok", effort: "high" }, "effort"],
  ] as const) {
    const r = checkRunChoice(choices, asked);
    assert.ok("refused" in r && r.refused.field === field, `${JSON.stringify(asked)}: ${JSON.stringify(r)}`);
  }
  // a run the agent's model stopped (it knows it not, or not now): the app offers the default again
  assert.equal(runEndOf("model", false), "model");
  assert.equal(runEndOf("failed", false), "error");
});

test("the link work with agent=, model=, effort=: with every kind of work and without a line; IDs and fixed words only", () => {
  const id = "0b3f7c2e-5a41-4c8e-9d21-7e6f5a4b3c2d";
  assert.deepEqual(parseLink(`strom-research://work?tree=${id}&do=loop&agent=codex`), { action: "work", tree: id, do: "loop", agent: "codex" });
  assert.deepEqual(parseLink(`strom-research://work?tree=${id}&do=tasks&n=3&agent=codex&model=gpt-6-astra&effort=high`), { action: "work", tree: id, do: "tasks", n: "3", agent: "codex", model: "gpt-6-astra", effort: "high" });
  assert.deepEqual(parseLink(`strom-research://work?tree=${id}&do=tasks&task=T0003,T0001&effort=low`), { action: "work", tree: id, do: "tasks", task: "T0003,T0001", effort: "low" });
  // "": the agent's own; a model with a provider (OpenCode) as the app's modelId takes it
  assert.deepEqual(parseLink(`strom-research://work?tree=${id}&do=loop&research=G0002&agent=opencode&model=${encodeURIComponent("openrouter/x-ai/grok-5")}&effort=`), { action: "work", tree: id, do: "loop", research: "G0002", agent: "opencode", model: "openrouter/x-ai/grok-5", effort: "" });
  assert.deepEqual(parseLink(`strom-research://work?tree=${id}&do=loop&model=`), { action: "work", tree: id, do: "loop", model: "" });
  const link = parseLink(`strom-research://work?tree=${id}&do=tasks&n=2&agent=codex&model=gpt-6-sol&effort=medium`);
  assert.deepEqual(parseLink(linkText(link as Exclude<typeof link, { action: "menu" }>)), link, "said again as a link: the same");
  for (const bad of [
    `strom-research://work?tree=${id}&do=loop&agent=`,
    `strom-research://work?tree=${id}&do=loop&agent=Codex`,
    `strom-research://work?tree=${id}&do=loop&agent=лхота`,
    `strom-research://work?tree=${id}&do=loop&model=${encodeURIComponent("Lhoták")}`,
    `strom-research://work?tree=${id}&do=loop&model=${encodeURIComponent("Lhoták")}`,
    `strom-research://work?tree=${id}&do=loop&model=${encodeURIComponent("gpt 6")}`,
    `strom-research://work?tree=${id}&do=loop&model=${encodeURIComponent("gpt;rm")}`,
    `strom-research://work?tree=${id}&do=loop&model=${"a".repeat(81)}`,
    `strom-research://work?tree=${id}&do=loop&effort=High`,
    `strom-research://work?tree=${id}&do=loop&effort=${encodeURIComponent("vysoká důkladnost")}`,
    `strom-research://work?tree=${id}&do=loop&effort=${"a".repeat(21)}`,
  ])
    assert.throws(() => parseLink(bad), LinkError, bad);
});

test("the bridge: /status work.choices (features run.choose, settings.agent); POST /settings/agent for this tree and every tree, its model and effort with it; 400, 403, 409; none in an archive", { skip, timeout: 180_000 }, async () => {
  const w = await research();
  try {
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const s = (await request(`${info.url}/status`)).body;
    assert.ok(s.features.includes("run.choose") && s.features.includes("settings.agent"));
    const c = s.work.choices;
    assert.deepEqual(c.agents.map((a: any) => a.id), ["claude", "codex", "antigravity", "opencode", "grok"]);
    assert.deepEqual(c.default, { agent: "claude", model: "", effort: "" });
    assert.deepEqual(c.own, { agent: false, model: false, effort: false });
    const of = (id: string) => c.agents.find((a: any) => a.id === id);
    assert.equal(of("claude").ready, true);
    assert.equal(of("codex").ready, true);
    assert.deepEqual([of("grok").ready, of("grok").why], [false, "missing"]);
    // another agent: its strongest model and the recommended effort, the agent's own ("") offered too
    assert.deepEqual(of("codex").default, { model: "gpt-6-astra", effort: "medium" });
    assert.ok(of("codex").models.some((m: any) => m.id === ""));
    assert.ok(of("codex").efforts.includes("high") && of("codex").efforts.includes(""));
    assert.deepEqual(of("opencode").efforts, []);

    const post = (body: unknown, headers: Record<string, string> = browser) => request(`${info.url}/settings/agent`, "POST", body, headers);
    // only the Strom app in a browser on this computer
    for (const [headers, reason] of [[{ Origin: APP }, "browser"], [{ ...browser, "X-Strom-Device": "dv_0123456789abcdef" }, "device"]] as const) {
      const r = await post({ agent: "codex", for: "all" }, headers);
      assert.deepEqual([r.status, r.body.code, r.body.reason], [403, "settings.agent.device", reason], JSON.stringify(r.body));
    }
    for (const bad of [{}, { agent: "codex" }, { agent: "codex", for: "x" }, { agent: "codex", for: "all", more: 1 }, { agent: 1, for: "all" }, { agent: "codex", model: "gpt 6", for: "all" }, { agent: "codex", effort: "High", for: "all" }]) {
      const r = await post(bad);
      assert.deepEqual([r.status, r.body.code], [400, "settings.agent.body"], JSON.stringify(bad));
    }
    for (const [bad, field] of [[{ agent: "lhota", for: "all" }, "agent"], [{ agent: "codex", model: "Lhota", for: "all" }, "model"], [{ agent: "codex", effort: "turbo", for: "all" }, "effort"]] as const) {
      const r = await post(bad);
      assert.deepEqual([r.status, r.body.code, r.body.field], [400, "settings.agent.with", field], JSON.stringify(r.body));
    }
    const grok = await post({ agent: "grok", for: "all" });
    assert.deepEqual([grok.status, grok.body.code, grok.body.why], [409, "settings.agent.ready", "missing"], JSON.stringify(grok.body));
    assert.equal(treeConfig(w).agent, undefined, "nothing written");

    // this tree: the agent, its model and a higher effort in one change of strom.json
    const tree = await post({ agent: "codex", model: "gpt-6-sol", effort: "high", for: "tree" });
    assert.equal(tree.status, 200, JSON.stringify(tree.body));
    assert.deepEqual(tree.body.work.choices.default, { agent: "codex", model: "gpt-6-sol", effort: "high" });
    assert.deepEqual(tree.body.work.choices.own, { agent: true, model: true, effort: true });
    assert.equal(tree.body.work.choices.agents[0].id, "codex", "the research's agent first");
    assert.match(tree.body.head, /^[0-9a-f]{7,40}$/u);
    assert.equal(treeConfig(w).agent, "codex");
    // every tree: this tree's own agent taken away (and its own model and effort of the agent chosen), the user's default written
    const all = await post({ agent: "claude", effort: "", for: "all" });
    assert.equal(all.status, 200, JSON.stringify(all.body));
    assert.deepEqual(all.body.work.choices.default, { agent: "claude", model: "", effort: "" });
    assert.deepEqual(all.body.work.choices.own, { agent: false, model: false, effort: false });
    const cfg = treeConfig(w);
    assert.equal(cfg.agent, undefined, JSON.stringify(cfg));
    assert.equal((await w.ok(["config", "get", "agent", "--json"])).json.value, "claude");
    const log = fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8");
    assert.match(log, /the default agent set in the Strom app/u);
    await w.ok(["live", "stop"]);

    await w.ok(["mode", "archive"], { tty: true });
    const arch = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const a = (await request(`${arch.url}/status`)).body;
    assert.equal(a.features.includes("run.choose"), false);
    assert.equal(a.features.includes("settings.agent"), false);
    assert.equal(a.work?.choices, undefined);
    const r = await request(`${arch.url}/settings/agent`, "POST", { agent: "codex", for: "all" });
    assert.deepEqual([r.status, r.body.code], [409, "settings.agent.archive"], JSON.stringify(r.body));
    await w.ok(["live", "stop"]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("strom agents use --model --effort --for-tree|--clear-tree; a higher effort an agent asks for is the person's; strom run --effort checked before anything starts", { skip, timeout: 120_000 }, async () => {
  const w = await research();
  try {
    const set = (await w.ok(["agents", "use", "codex", "--for-tree", "--model", "gpt-6-sol", "--effort", "low", "--json"])).json;
    assert.deepEqual(set, { agent: "codex", tree: true, model: "gpt-6-sol", effort: "low" });
    assert.equal(treeConfig(w).agent, "codex");
    // an agent raising it: the person's alone (no terminal: nothing written, the command to run said)
    const raised = await w.run(["agents", "use", "codex", "--for-tree", "--effort", "high"], { env: { CLAUDECODE: "1" } });
    assert.notEqual(raised.code, 0, raised.out);
    assert.equal(JSON.stringify(treeConfig(w)).includes("\"high\""), false);
    // lowered: anyone's; the agent's own ("") may be higher: the person's too
    await w.ok(["agents", "use", "codex", "--for-tree", "--effort", "minimal", "--json"], { env: { CLAUDECODE: "1" } });
    assert.notEqual((await w.run(["agents", "use", "codex", "--for-tree", "--effort", ""], { env: { CLAUDECODE: "1" } })).code, 0);
    for (const bad of [["opencode", "--effort", "high"], ["codex", "--effort", "turbo"], ["codex", "--for-tree", "--clear-tree"]]) {
      const r = await w.run(["agents", "use", ...bad]);
      assert.equal(r.code, 2, `${bad.join(" ")}: ${r.out}${r.err}`);
    }
    const cleared = (await w.ok(["agents", "use", "claude", "--clear-tree", "--json"])).json;
    assert.deepEqual(cleared, { agent: "claude", tree: false, cleared: true });
    assert.equal(treeConfig(w).agent, undefined);
    assert.equal(JSON.stringify(treeConfig(w)).includes("gpt-6-sol"), true, "another agent's own values stay, unseen");

    // strom run --effort: what the agent does not take refused before anything starts; a higher one asked by an agent too
    for (const [args, env] of [[["run", "--effort", "turbo"], {}], [["run", "--agent", "codex", "--effort", "turbo"], {}]] as const) {
      const r = await w.run([...args, "--max", "1"], { env });
      assert.equal(r.code, 2, `${args.join(" ")}: ${r.out}${r.err}`);
      assert.match(r.out + r.err, /reasoning effort/u);
    }
    const asked = await w.run(["run", "--effort", "max", "--max", "1"], { env: { CLAUDECODE: "1" } });
    assert.notEqual(asked.code, 0);
    assert.match(asked.out + asked.err, /strom run --effort max/u);
  } finally {
    w.cleanup();
  }
});

test("runs[]: a run of another agent than the research's says chosen and its effort; the link work with a choice said before it starts, refused in one sentence", { skip, timeout: 180_000 }, async () => {
  const w = await research();
  const dir = path.join(w.home, "agent");
  fs.mkdirSync(dir, { recursive: true });
  Object.assign(w.env, { STROM_RUNNER_SCRIPT: AGENT, AGENT_MODE: "wait", AGENT_DIR: dir });
  try {
    await w.ok(["lang", "cs"]);
    const id = treeConfig(w).id as string;
    // the terminal: what the link chose said before anything starts, nothing kept
    const shown = await w.run(["link", "open", `strom-research://work?tree=${id}&do=tasks&n=1&agent=codex&effort=high`], { tty: true, answers: ["n"] });
    assert.match(shown.out, /Poběží: OpenAI Codex CLI · gpt-6-astra · high \(jen tento běh\)\./u, shown.out);
    assert.equal(treeConfig(w).agent, undefined, "never kept");
    for (const [link, said] of [
      [`agent=grok`, /Grok Build teď pracovat nemůže: na tomto počítači není\. Nic se nespustilo\./u],
      [`agent=codex&model=gpt-6-lhota`, /OpenAI Codex CLI tu model gpt-6-lhota nenabízí\. Nic se nespustilo\./u],
      [`effort=turbo`, /Claude Code hloubku uvažování turbo nebere\. Nic se nespustilo\./u],
    ] as const) {
      const r = await w.run(["link", "open", `strom-research://work?tree=${id}&do=tasks&n=1&${link}`], { tty: true, answers: ["a"] });
      assert.match(r.out, said, r.out);
      assert.doesNotMatch(r.out, /\(a\/n,/u);
    }

    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const child = spawn(process.execPath, [CLI, "run", "--agent", "script", "--max", "1", "--json"], { cwd: w.cwd, env: w.env, stdio: "ignore" });
    let s: any;
    await until(async () => {
      s = (await request(`${info.url}/status`)).body;
      return s.runs?.length === 1 && s.runs[0].state === "working";
    });
    assert.equal(s.runs[0].agent, "script");
    assert.equal(s.runs[0].chosen, true, JSON.stringify(s.runs[0]));
    assert.equal(s.runs[0].effort, "");
    fs.writeFileSync(path.join(dir, "go"), "");
    await new Promise((r) => child.on("close", r));
    await until(async () => {
      s = (await request(`${info.url}/status`)).body;
      return s.runsEnded?.length === 1;
    });
    assert.equal(s.runsEnded[0].effort, "", JSON.stringify(s.runsEnded[0]));
    await w.ok(["live", "stop"]);
  } finally {
    fs.writeFileSync(path.join(dir, "go"), "");
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
