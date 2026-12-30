// The agent's browser at an archive only a person's browser goes to (spec 048 story 5, 4 November 2026): only Claude
// Code's Claude in Chrome goes through strom's hook, and Codex's browser once the person confirmed strom's hooks of the
// tree in Codex (spec 062) — any other agent's browser or computer use never, whatever the
// person allowed: the person saves the images by hand, and is told once that with Claude Code and the extension the
// agent would save them itself. Said by net web --check, strom fetch, task wait, the brief, strom doctor, strom's menu
// and the bridge's /status (feature browser.state). Codex's own browser and computer use (its desktop app's MCP
// servers in the person's config) are off with the person's add-ons only; nothing of the desktop apps' browser or
// computer use is switched off in a research — strom neither watches nor recommends it (5 November 2026). No request
// leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, codexChromePlugin, fakeConnector, hasGit, pluginDir, readJsonFile } from "../helpers.ts";
import { testHooks } from "../../src/core/net.ts";
import { grantWay } from "../../src/core/terms.ts";
import { browserKept, browserState, codexInChatgptApp } from "../../src/core/browserhelp.ts";
import { CODEX_HOOKS, codexBrowserSkill, codexHookHash, codexHooks } from "../../src/core/codexhook.ts";
import { CLAUDE_IN_CHROME_URL } from "../../src/core/browser.ts";
import { agentsMd } from "../../src/agents/files.ts";
import { globalText } from "../../src/agents/global.ts";
import { Tree } from "../../src/core/tree.ts";
import { BRIDGE_FEATURES, status } from "../../src/core/live.ts";
import { codexArgs, codexBrowserOff, codexResumeArgs, CODEX_CLEAN, CODEX_NO_NOTIFY } from "../../src/runners/codex.ts";

const opts = { skip: !hasGit };
let ahead = 0;
testHooks.now = () => Date.now() + ahead;
testHooks.sleep = async (ms) => {
  ahead += ms;
};
after(() => {
  testHooks.sleep = undefined;
  testHooks.now = undefined;
});

const BOOK = "https://www.mza.cz/actapublica/matrika/detail/1";
const codex = { STROM_IN_AGENT: "codex" };
const claude = { CLAUDECODE: "1" };
const grok = { STROM_IN_AGENT: "grok" };

async function mzaTree(w: World): Promise<string> {
  const tree = await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", BOOK]); // B1
  await w.ok(["task", "add", "Křest Jan", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
  return tree;
}

type Check = { allow: boolean; why?: string; route?: string; reason: string };
const check = async (w: World, url: string, env: Record<string, string>, browser = true) =>
  JSON.parse((await w.run(["net", "web", "--check", url, ...(browser ? ["--browser"] : []), "--json"], { env })).out) as Check;

test("net web --check and strom fetch: Codex's browser never at an archive only a person's browser goes to, the person's permission or not — by hand, and once the word of Claude in Chrome; Claude Code's goes with the permission", opts, async () => {
  const w = new World();
  await mzaTree(w);
  try {
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    const c = await check(w, BOOK, codex);
    assert.equal(c.allow, false);
    assert.equal(c.why, "browser");
    assert.match(c.reason, /strom does not keep your browser or computer use/);
    assert.match(c.reason, /strom task wait T… --images B0001:<numbers>/);
    // Codex: nothing of Claude Code for now (spec 156, 1 December 2026); another agent: once the word of Claude in Chrome
    assert.doesNotMatch(c.reason, /strom agents use claude|Claude in Chrome/);
    assert.match((await check(w, BOOK, grok)).reason, /strom agents use claude/);
    assert.doesNotMatch(c.reason, /--way browser/, "no permission that would not help this agent");
    // its web fetch: the same answer
    assert.match((await check(w, BOOK, codex, false)).reason, /strom does not keep your browser or computer use/);
    // Claude Code: through its browser, at a person's pace
    const k = await check(w, BOOK, { ...claude, STROM_TEST_HUMAN_PACE_MS: "1000" });
    assert.deepEqual([k.allow, k.route], [true, "browser"]);
    // a person (no agent): as before
    assert.equal((await check(w, BOOK, {})).allow, true);
    // an archive by hand only: no word of Claude in Chrome (it would not help there either)
    const e = await check(w, "https://ebadatelna.soapraha.cz/d/1234/5", codex);
    assert.equal(e.allow, false);
    assert.doesNotMatch(e.reason, /strom agents use claude/);

    // strom fetch with a downloader of the archive: refused, and the agent's browser never
    await fakeConnector(w, "mza", "", { automation: "restricted" });
    const file = path.join(pluginDir(w, "mza"), "connector.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["www.mza.cz"] }));
    const f = await w.run(["fetch", "mza", "5359", "--images", "1-2", "--recordset", "B1"], { env: codex });
    assert.notEqual(f.code, 0);
    assert.match(f.err + f.out, /strom task wait T… --images B…:1-2/);
    assert.match(f.err + f.out, /strom does not keep your browser or computer use/);
    assert.doesNotMatch(f.err + f.out, /strom agents use claude/);
    assert.match((await w.run(["fetch", "mza", "5359", "--images", "1-2", "--recordset", "B1"], { env: grok })).err, /strom agents use claude/);
    const g = await w.run(["fetch", "mza", "5359", "--images", "1-2", "--recordset", "B1"], { env: claude });
    assert.match(g.err + g.out, /through your browser \(Claude in Chrome\)|Claude in Chrome extension is in no browser here/);
  } finally {
    w.cleanup();
  }
});

test("task wait --images and the brief at such an archive: what the agent's own browser would do — said by agent", opts, async () => {
  const w = new World();
  await mzaTree(w);
  try {
    // Claude Code without the extension (none in this HOME): its address
    const b = (await w.ok(["brief", "T1"])).out;
    assert.match(b, /your browser: the Claude in Chrome extension is in no browser here/);
    assert.ok(b.includes(CLAUDE_IN_CHROME_URL));
    // no permission yet: the extension and the permission (only the extension where the permission stands)
    assert.match(b, /with the extension \([^)]*\) and the permission "through the browser" the agent would save them itself\./);
    await w.ok(["config", "set", "agent", "codex"]);
    const bc = (await w.ok(["brief", "T1"])).out;
    assert.match(bc, /your browser: strom does not keep your browser or computer use/);
    // Codex: nothing of Claude Code for now (spec 156, 1 December 2026)
    assert.doesNotMatch(bc, /strom agents use claude/);
    const t = (await w.ok(["task", "wait", "T1", "--images", "B1:1-2", "--on", "Snímky 1–2 knihy Lhota N."], { env: codex })).out;
    assert.match(t, /its archive only through a person's browser — strom does not keep your browser or computer use/);
    assert.doesNotMatch(t, /strom agents use claude/);
    // another agent strom keeps no browser of: told once what Claude Code with the extension would do
    await w.ok(["config", "set", "agent", "grok"]);
    assert.match((await w.ok(["brief", "T1"])).out, /your browser: strom does not keep[^\n]*strom agents use claude/);
  } finally {
    w.cleanup();
  }
});

test("strom doctor and the bridge's /status: the archives of the tree only a person's browser goes to, and the agent's browser here", opts, async () => {
  const w = new World();
  const tree = await mzaTree(w);
  try {
    const doc = async () => ((await w.run(["doctor", "--json"], { env: { STROM_LANG: "en" } })).json.checks as { name: string; status: string; detail: string; fix?: string }[]).filter((c) => c.name === "browser");
    let d = await doc();
    assert.ok(d.some((c) => c.status === "warn" && /only through a person's browser – with the Claude in Chrome extension/.test(c.detail) && c.fix === CLAUDE_IN_CHROME_URL), JSON.stringify(d));
    let s = status(tree, w.env) as { features: string[]; browser: { state: string; url?: string; archives: { host: string; permitted: boolean }[] } };
    assert.ok(s.features.includes("browser.state"));
    assert.ok(BRIDGE_FEATURES.includes("browser.state"));
    assert.equal(s.browser.state, "no-extension");
    assert.equal(s.browser.url, CLAUDE_IN_CHROME_URL);
    assert.deepEqual(s.browser.archives.map((a) => [a.host, a.permitted]), [["www.mza.cz", false]]);
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    s = status(tree, w.env) as typeof s;
    assert.deepEqual(s.browser.archives.map((a) => [a.host, a.permitted]), [["www.mza.cz", true]]);

    w.agentsHere("codex", "grok");
    await w.ok(["config", "set", "agent", "codex"]);
    d = await doc();
    // Codex: the images by hand as a fact — nothing of Claude Code (spec 156, 1 December 2026)
    assert.ok(d.some((c) => c.status === "ok" && /only through a person's browser – the images are saved by hand$/.test(c.detail) && !c.fix), JSON.stringify(d));
    assert.ok(!d.some((c) => /Claude Code/.test(c.detail) || c.fix === "strom agents use claude"), JSON.stringify(d));
    s = status(tree, w.env) as typeof s;
    assert.equal(s.browser.state, "agent-without-browser");
    assert.equal(s.browser.url, undefined);
    await w.ok(["config", "set", "agent", "grok"]);
    d = await doc();
    assert.ok(d.some((c) => c.status === "warn" && /with Claude Code and the Claude in Chrome extension the agent would save the images itself; with [^;]*Grok[^;]* they are saved by hand/.test(c.detail)), JSON.stringify(d));

    // in the research's language, impersonal
    const cs = ((await w.run(["doctor", "--json"], { env: { STROM_LANG: "cs" } })).json.checks as { name: string; detail: string }[]).filter((c) => c.name === "browser");
    assert.ok(cs.some((c) => /jen přes prohlížeč člověka – s Claude Code a rozšířením Claude in Chrome by snímky uložil agent sám/.test(c.detail)), JSON.stringify(cs));

    // the desktop apps' browser and computer use: what strom watches of each, never recommended, nothing said off (4 languages)
    w.agentsHere("opencode");
    for (const [lang, said] of [
      ["en", /built-in browser of the Claude app strom watches like Claude in Chrome, yet does not recommend it; computer use of the Claude app strom does not watch; Codex's browser strom watches by the addresses its code names, once strom's hooks are confirmed in Codex: in the ChatGPT \(Codex\) app when it works in the family tree's folder on this computer \(not a conversation in ChatGPT's cloud\), in the terminal when its browser plugin has its skill there; computer use strom does not watch; the OpenCode app: a browser or computer use, if it has them, strom does not watch {2}\(strom doc R12\.1, R12\.10\)/],
      ["cs", /vestavěný prohlížeč aplikace Claude strom hlídá jako Claude in Chrome, ale nedoporučuje ho; computer use aplikace Claude strom nehlídá; prohlížeč Codexu strom hlídá podle adres v jeho kódu, jakmile jsou hooky stromu v Codexu potvrzené: v aplikaci ChatGPT \(Codex\), když pracuje ve složce rodokmenu na tomto počítači \(ne konverzace v cloudu ChatGPT\), v terminálu, když tam má plugin prohlížeče svůj skill;/],
      ["de", /eingebauten Browser der App Claude überwacht strom wie Claude in Chrome, empfiehlt ihn aber nicht; Computer Use der App Claude überwacht strom nicht; den Browser von Codex überwacht strom anhand der Adressen in seinem Code/],
      ["pl", /wbudowanej przeglądarki aplikacji Claude strom pilnuje jak Claude in Chrome, ale jej nie poleca; computer use aplikacji Claude strom nie pilnuje; przeglądarki Codexa strom pilnuje według adresów w jego kodzie/],
    ] as const) {
      const all = (await w.run(["doctor", "--json"], { env: { STROM_LANG: lang } })).json.checks as { name: string; status: string; detail: string }[];
      const desk = all.filter((c) => c.name === "desktop");
      assert.ok(desk.length === 1 && desk[0]!.status === "ok" && said.test(desk[0]!.detail), `${lang}: ${JSON.stringify(desk)}`);
    }
  } finally {
    w.cleanup();
  }
});

test("Codex's browser once the person confirmed strom's hooks of the tree in Codex: kept like Claude in Chrome — net web --check, the brief, strom doctor and /status; not confirmed, as before", opts, async () => {
  const w = new World();
  const tree = await mzaTree(w);
  try {
    const home = path.join(w.dir, "codex-home");
    fs.mkdirSync(home, { recursive: true });
    w.env.CODEX_HOME = home;
    fs.mkdirSync(path.join(tree, ".codex"), { recursive: true });
    fs.writeFileSync(path.join(tree, CODEX_HOOKS), JSON.stringify(codexHooks(tree), null, 2) + "\n");
    const project = `[projects.${JSON.stringify(tree)}]\ntrust_level = "trusted"\n`;
    const key = `${path.join(tree, CODEX_HOOKS)}:pre_tool_use:0:0`;
    // Codex's Chrome plugin with its skill (1130: without one no browser)
    const chrome = codexChromePlugin(home);
    const config = (text: string) => fs.writeFileSync(path.join(home, "config.toml"), text + chrome);
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    // the folder trusted, the hooks not confirmed yet: Codex does not run them — as before
    config(project);
    assert.equal(browserKept("codex", tree, w.env), false);
    assert.match((await check(w, BOOK, codex)).reason, /strom does not keep your browser or computer use/);
    // confirmed as they are: through its browser at a person's pace
    config(`${project}\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(tree)}"\n`);
    assert.equal(browserKept("codex", tree, w.env), true);
    assert.equal(browserKept("codex", undefined, w.env), false, "no tree: never kept");
    assert.deepEqual(browserState(w.env, "codex", tree), { state: "ready" });
    assert.equal(browserState(w.env, "codex").state, "agent-without-browser");
    for (const a of ["grok", "opencode", "antigravity"]) assert.equal(browserKept(a, tree, w.env), false, a);
    const k = await check(w, BOOK, { ...codex, STROM_TEST_HUMAN_PACE_MS: "1000" });
    assert.deepEqual([k.allow, k.route], [true, "browser"]);
    // its web fetch: never at such an archive (a person's browser only)
    assert.equal((await check(w, BOOK, codex, false)).allow, false);
    w.agentsHere("codex");
    await w.ok(["config", "set", "agent", "codex"]);
    const b = (await w.ok(["brief", "T1"])).out;
    assert.match(b, /your browser: through your browser \(your `js` tool — [^;]+; its address written out in your code, tab\.goto/);
    assert.doesNotMatch(b, /Claude in Chrome|strom agents use claude/);
    // 1130 V4b: Codex in strom run kept its browser off — "Work ONLY through strom" and the ChatGPT app's browser, unwatched
    assert.match(b.replace(/\s+/gu, " "), /your `js` tool — Codex's browser in the terminal, strom's hook before each page \(the ChatGPT app's browser is another, unwatched\)/u);
    assert.match(b.replace(/\s+/gu, " "), /running it in your tab with your `js` tool is work through strom, never around it/u);
    const d = ((await w.run(["doctor", "--json"], { env: { STROM_LANG: "en" } })).json.checks as { name: string; status: string; detail: string }[]).filter((c) => c.name === "browser");
    assert.ok(d.some((c) => c.status === "ok" && /the agent saves the images itself through the browser/.test(c.detail)), JSON.stringify(d));
    assert.equal((status(tree, w.env) as { browser: { state: string } }).browser.state, "ready");
    // turned off by the person in Codex: not kept
    config(`${project}\n[hooks.state.${JSON.stringify(key)}]\nenabled = false\n`);
    assert.equal(browserKept("codex", tree, w.env), false);
    assert.equal((status(tree, w.env) as { browser: { state: string } }).browser.state, "agent-without-browser");
  } finally {
    w.cleanup();
  }
});

test("1130: Codex in the terminal, its hooks confirmed, gets its browser only with its Chrome plugin's skill — without one (or the plugin off) strom keeps no browser of it: net web --check, the brief, /status and strom doctor in four languages; strom run without add-ons said beside the browser ready", opts, async () => {
  const w = new World();
  const tree = await mzaTree(w);
  try {
    const home = path.join(w.dir, "codex-home");
    fs.mkdirSync(home, { recursive: true });
    w.env.CODEX_HOME = home;
    fs.writeFileSync(path.join(w.dir, "agents", "codex"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    fs.mkdirSync(path.join(tree, ".codex"), { recursive: true });
    fs.writeFileSync(path.join(tree, CODEX_HOOKS), JSON.stringify(codexHooks(tree), null, 2) + "\n");
    const key = `${path.join(tree, CODEX_HOOKS)}:pre_tool_use:0:0`;
    const hooks = `[projects.${JSON.stringify(tree)}]\ntrust_level = "trusted"\n\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(tree)}"\n`;
    const config = (text: string) => fs.writeFileSync(path.join(home, "config.toml"), hooks + text);
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    await w.ok(["config", "set", "agent", "codex"]);
    type Row = { name: string; status: string; detail: string; fix?: string; code?: string };
    const doctor = async (lang: string) => (await w.run(["doctor", "--json"], { env: { STROM_LANG: lang } })).json.checks as Row[];
    // the plugin on, its skills/ empty — as the ChatGPT app left it in the terminal (Codex 0.167.0, found 30 November)
    const plugin = codexChromePlugin(home, false);
    config(plugin);
    assert.equal(codexBrowserSkill(w.env), "no-skill");
    assert.equal(browserKept("codex", tree, w.env), false, "no skill: Codex has no browser there");
    // the agent hears the skill beside the hooks, as strom doctor says it (the tree's AGENTS.md, the global block) (1201)
    const skillToo = /once the person confirmed strom's hooks in Codex and its browser plugin has its skill in the terminal/u;
    assert.match(agentsMd(Tree.open(tree, w.env)).replace(/\s+/gu, " "), skillToo);
    assert.match(globalText("https://stromapp.info/").replace(/\s+/gu, " "), skillToo);
    assert.equal(browserState(w.env, "codex", tree).state, "agent-without-browser");
    assert.equal((status(tree, w.env) as { browser: { state: string } }).browser.state, "agent-without-browser");
    assert.match((await check(w, BOOK, codex)).reason, /strom does not keep your browser or computer use/);
    const b = (await w.ok(["brief", "T1"])).out;
    assert.doesNotMatch(b, /your browser: through your browser/);
    assert.doesNotMatch(b, /strom media save T1 --image/);
    for (const [lang, said] of [
      ["en", /^Codex's Chrome plugin has no skill in the terminal \(its manual for the agent: in the ChatGPT app yes, in the terminal no\) – Codex gets no browser there/],
      ["cs", /^plugin Chrome v Codexu nemá v terminálu svůj skill \(návod pro agenta: v aplikaci ChatGPT ano, v terminálu ne\) – Codex tam prohlížeč nemá/],
      ["de", /^das Chrome-Plugin von Codex hat im Terminal keinen Skill/],
      ["pl", /^wtyczka Chrome w Codexie nie ma w terminalu swojego skilla/],
    ] as const) {
      const all = await doctor(lang);
      const row = all.filter((c) => c.name === "codexbrowser");
      assert.ok(row.length === 1 && row[0]!.status === "warn" && row[0]!.code === "codex.browser.no-skill" && said.test(row[0]!.detail) && row[0]!.fix === "strom doc R12.5", `${lang}: ${JSON.stringify(row)}`);
      assert.doesNotMatch(row[0]!.detail, /(?<![\p{L}])(?:you|your|vy|váš|vaše|ty|Sie|du|wy|ty)(?![\p{L}])/iu, `${lang}: impersonal`);
      assert.ok(!all.some((c) => c.name === "browser" && c.status === "ok" && !/(?:by hand|ručně|von Hand gespeichert|ręcznie)$/u.test(c.detail)), `${lang}: never "the agent saves the images itself": ${JSON.stringify(all.filter((c) => c.name === "browser"))}`);
    }
    // the plugin turned off in Codex: no browser either, said without a warning (the person's choice)
    config('\n[plugins."chrome@openai-bundled"]\nenabled = false\n');
    codexChromePlugin(home);
    assert.equal(codexBrowserSkill(w.env), "off");
    assert.equal(browserKept("codex", tree, w.env), false);
    const off = (await doctor("en")).filter((c) => c.name === "codexbrowser");
    assert.ok(off.length === 1 && off[0]!.status === "ok" && off[0]!.code === "codex.browser.off", JSON.stringify(off));
    // a name from config.toml never leads out of the plugins' cache
    config('\n[plugins."..@openai-bundled"]\nenabled = true\n\n[plugins."chrome@../../.."]\nenabled = true\n');
    assert.equal(codexBrowserSkill(w.env), "no-skill");
    // nor Windows' separator: a skill where "..\\..\\elsewhere" leads (out of the cache on Windows, a folder of that
    // name here) is never taken for the plugin's (1201)
    const out = path.join(home, "plugins", "cache", "..\\..\\elsewhere", "chrome", "1.0", "skills", "control-chrome");
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "SKILL.md"), "---\nname: control-chrome\n---\n");
    config('\n[plugins."chrome@..\\\\..\\\\elsewhere"]\nenabled = true\n');
    assert.equal(codexBrowserSkill(w.env), "no-skill");
    // its skill there (chrome@…, or the in-app browser@…): kept as before, no such row
    config(plugin);
    assert.equal(codexBrowserSkill(w.env), "skill");
    assert.equal(browserKept("codex", tree, w.env), true);
    assert.deepEqual(browserState(w.env, "codex", tree), { state: "ready" });
    fs.rmSync(path.join(home, "plugins"), { recursive: true });
    const skills = path.join(home, "plugins", "cache", "openai-bundled", "browser", "26.1120.50957", "skills", "browser");
    fs.mkdirSync(skills, { recursive: true });
    fs.writeFileSync(path.join(skills, "SKILL.md"), "---\nname: browser\n---\n");
    config('\n[plugins."browser@openai-bundled"]\nenabled = true\n');
    assert.equal(browserKept("codex", tree, w.env), true, "browser@openai-bundled with its skill");
    // research 2 (1130-doc-codex-prohlizec): strom run without the agent's add-ons (agent.addons off, the default) starts
    // Codex without its browser — said beside the browser ready, like Claude's app; with the add-ons on, not
    for (const [lang, alone] of [["en", / · in a conversation with Codex in the terminal: yes; working alone \(strom run\) without the agent's own add-ons \(agent\.addons\): no/], ["cs", / · v rozhovoru s Codexem v terminálu ano; samostatná práce \(strom run\) bez osobních doplňků agenta \(agent\.addons\) ne/], ["de", /selbstständiges Arbeiten \(strom run\) ohne die eigenen Erweiterungen/], ["pl", /praca samodzielna \(strom run\) bez własnych dodatków agenta/]] as const) {
      const all = await doctor(lang);
      assert.ok(!all.some((c) => c.name === "codexbrowser"), lang);
      const ok = all.filter((c) => c.name === "browser" && c.status === "ok");
      assert.ok(ok.length === 1 && alone.test(ok[0]!.detail), `${lang}: ${JSON.stringify(ok)}`);
    }
    await w.ok(["config", "set", "agent.addons", "on", "--for-tree"], { tty: true });
    const on = (await doctor("en")).filter((c) => c.name === "browser" && c.status === "ok");
    assert.ok(on.length === 1 && !/agent\.addons/.test(on[0]!.detail), JSON.stringify(on));
  } finally {
    w.cleanup();
  }
});

test("the ChatGPT app chosen: its browser watched by strom's hooks in the tree's folder once confirmed (spec 213 K1.5), never a way to an archive's images; told to the agent (brief) and the person (strom doctor, setup) in four languages; Codex in the terminal and a Codex strom starts kept as before", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  const tree = await mzaTree(w);
  try {
    // Codex's CLI and the ChatGPT app here, strom's hooks of the tree confirmed in Codex
    const home = path.join(w.dir, "codex-home");
    fs.mkdirSync(home, { recursive: true });
    w.env.CODEX_HOME = home;
    fs.writeFileSync(path.join(w.dir, "agents", "codex"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    const apps = path.join(w.dir, "Applications");
    fs.mkdirSync(path.join(apps, "ChatGPT.app"), { recursive: true });
    fs.mkdirSync(path.join(tree, ".codex"), { recursive: true });
    fs.writeFileSync(path.join(tree, CODEX_HOOKS), JSON.stringify(codexHooks(tree), null, 2) + "\n");
    const key = `${path.join(tree, CODEX_HOOKS)}:pre_tool_use:0:0`;
    fs.writeFileSync(path.join(home, "config.toml"), `[projects.${JSON.stringify(tree)}]\ntrust_level = "trusted"\n\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(tree)}"\n${codexChromePlugin(home)}`);
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    await w.ok(["config", "set", "agent", "codex"]);
    // no app here: Codex in the terminal, kept
    assert.equal(codexInChatgptApp(w.env), false);
    assert.equal(browserKept("codex", tree, w.env), true);
    w.env.STROM_APP_DIRS = apps;
    await w.ok(["config", "set", "agent.where", "app"]);
    assert.equal(codexInChatgptApp(w.env), true);
    assert.equal(browserKept("codex", tree, w.env), false, "the ChatGPT app: never kept");
    assert.equal(browserState(w.env, "codex", tree).state, "agent-without-browser");
    assert.equal((status(tree, w.env) as { browser: { state: string } }).browser.state, "agent-without-browser");
    // a Codex strom started (strom chat, strom run in the terminal) is Codex's CLI: kept
    assert.equal(browserKept("codex", tree, { ...w.env, STROM_WORKER: "w1" }), true);
    assert.equal(browserKept("codex", tree, { ...w.env, STROM_SESSION: "S1" }), true);
    // the agent: its browser is not watched, archives only through the person; its fetch at such an archive refused
    assert.match((await check(w, BOOK, codex)).reason, /strom does not keep your browser or computer use/);
    const b = (await w.ok(["brief", "T1"])).out;
    assert.match(b, /your browser: strom does not keep your browser or computer use \(in the ChatGPT app strom's hook only watches the pages your code names, and no image is saved through it\) and does not recommend them: not of your own accord for /);
    assert.doesNotMatch(b, /your browser: through your browser/);
    // the person: a warning (never an error) with the advice for ChatGPT's dialog; the hooks' row is Codex in the terminal's
    for (const [lang, browser, advice, hooks] of [
      ["en", /^strom watches its browser .* family tree's folder on this computer and strom's hooks are confirmed in Codex; a conversation in ChatGPT's cloud .* not watch/, /“cloud browser” dialog for an archive with restrictions: “Deny”; allowing access to all relevant sites never \(strom doc R12\)/, "Codex's hooks (browser)"],
      ["cs", /^prohlížeč strom hlídá .* ve složce rodokmenu na tomto počítači .* v cloudu ChatGPT .* nehlídá/, /„cloudový prohlížeč“ k archivu s omezením zvolit „Zamítnout“; „Povolit přístup ke všem relevantním webům“ nevolit \(strom doc R12\)/, "hooky Codexu (prohlížeč)"],
      ["de", /^ihren Browser überwacht strom anhand/, /Zugriff auf alle relevanten Websites nie erlauben \(strom doc R12\)/, "Hooks von Codex (Browser)"],
      ["pl", /^przeglądarki strom pilnuje według/, /nigdy nie zezwalać na dostęp do wszystkich odpowiednich stron \(strom doc R12\)/, "hooki Codexa (przeglądarka)"],
    ] as const) {
      const r = await w.run(["doctor", "--json"], { env: { STROM_LANG: lang } });
      const all = r.json.checks as { name: string; label: string; status: string; detail: string; fix?: string; code?: string }[];
      const app = all.filter((c) => c.name === "chatgptapp");
      assert.ok(app.length === 1 && app[0]!.status === "warn" && app[0]!.code === "chatgpt.app.browser" && browser.test(app[0]!.detail) && advice.test(app[0]!.fix ?? ""), `${lang}: ${JSON.stringify(app)}`);
      const hk = all.filter((c) => c.name === "codexhooks");
      assert.ok(hk.length === 1 && hk[0]!.label === hooks && hk[0]!.status === "warn" && hk[0]!.code === "codex.hooks.after", `${lang}: ${JSON.stringify(hk)}`);
      assert.ok(!all.some((c) => c.name === "browser" && /the agent saves the images itself through the browser|snímky uloží agent sám/.test(c.detail)), `${lang}: the confirmed hooks not said as watching`);
      assert.ok(!all.some((c) => c.name === "chatgptapp" && c.status === "fail"));
    }
    // the hooks not confirmed (never, or changed since): both ways to confirm them, one confirmation for both (spec 213 K1.5)
    const hookState = (trusted?: string) =>
      fs.writeFileSync(path.join(home, "config.toml"), `[projects.${JSON.stringify(tree)}]\ntrust_level = "trusted"\n${trusted === undefined ? "" : `\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${trusted}"\n`}${codexChromePlugin(home)}`);
    const hookRow = async (lang: string) => ((await w.run(["doctor", "--json"], { env: { STROM_LANG: lang } })).json.checks as { name: string; label: string; status: string; fix?: string; code?: string }[]).filter((c) => c.name === "codexhooks");
    for (const [state, trusted] of [["untrusted", undefined], ["modified", "0000000000000000"]] as const) {
      hookState(trusted);
      for (const [lang, how] of [["en", /Settings › Hooks .*terminal: codex/], ["cs", /Nastavení › Hooks .*terminál: codex/], ["de", /Einstellungen › Hooks .*Terminal: codex/], ["pl", /Ustawienia › Hooks .*terminal: codex/]] as const) {
        const hk = await hookRow(lang);
        assert.ok(hk.length === 1 && hk[0]!.status === "warn" && hk[0]!.code === `codex.hooks.${state}`, `${state} ${lang}: ${JSON.stringify(hk)}`);
        assert.match(hk[0]!.fix ?? "", how, `${state} ${lang}`);
      }
    }
    // both hooks confirmed: nothing to warn of
    hookState(codexHookHash(tree));
    fs.appendFileSync(path.join(home, "config.toml"), `\n[hooks.state.${JSON.stringify(key.replace(":pre_tool_use:", ":post_tool_use:"))}]\ntrusted_hash = "${codexHookHash(tree, process.platform, "post_tool_use")}"\n`);
    const both = (await w.run(["doctor", "--json"], { env: { STROM_LANG: "en" } })).json.checks as { name: string; status: string; code?: string }[];
    assert.deepEqual(both.filter((c) => c.name === "chatgptapp" || c.name === "codexhooks").map((c) => [c.status, c.code]), [["ok", "chatgpt.app.browser"], ["ok", "codex.hooks.trusted"]]);
    hookState(codexHookHash(tree));
    // the setup's summary: with the ChatGPT app its line and the hooks' with both ways to confirm them — in four languages
    const hooksLine = /Codex: (strom's rules|pravidla stromu|die Regeln von strom|reguły stroma)/;
    for (const [lang, app] of [["en", /The ChatGPT app: strom watches its browser/], ["cs", /Aplikace ChatGPT: prohlížeč strom hlídá/], ["de", /App ChatGPT: ihren Browser überwacht strom anhand/], ["pl", /Aplikacja ChatGPT: przeglądarki strom pilnuje/]] as const) {
      const out = (await w.ok(["setup", "--yes", "--agent", "codex", "--lang", lang])).out;
      assert.match(out, app, `${lang}: ${out}`);
      assert.match(out, hooksLine, `${lang}: ${out}`);
      assert.match(out, /Settings › Hooks|Nastavení › Hooks|Einstellungen › Hooks|Ustawienia › Hooks/, `${lang}: ${out}`);
    }
    // Codex in the terminal chosen: no such line, the hooks' row as before
    await w.ok(["config", "set", "agent.where", "terminal"]);
    // …and the setup's summary: the hooks' line, of the terminal alone, and no line of the ChatGPT app
    for (const lang of ["en", "cs", "de", "pl"]) {
      const out = (await w.ok(["setup", "--yes", "--agent", "codex", "--lang", lang])).out;
      assert.match(out, hooksLine, `${lang}: ${out}`);
      assert.match(out, /Review hooks \(\/hooks\)/, `${lang}: ${out}`);
      assert.doesNotMatch(out, /ChatGPT/, `${lang}: ${out}`);
    }
    assert.equal(browserKept("codex", tree, w.env), true);
    const term = (await w.run(["doctor", "--json"], { env: { STROM_LANG: "en" } })).json.checks as { name: string; label: string }[];
    assert.ok(!term.some((c) => c.name === "chatgptapp"));
    assert.equal(term.find((c) => c.name === "codexhooks")?.label, "Codex's hooks (browser)");
    // …and with the hooks not confirmed, both ways to confirm them: the ChatGPT (Codex) app's and the terminal's
    for (const [state, trusted] of [["untrusted", undefined], ["modified", "0000000000000000"]] as const) {
      hookState(trusted);
      const hk = await hookRow("en");
      assert.ok(hk.length === 1 && hk[0]!.status === "warn" && hk[0]!.code === `codex.hooks.${state}`, `${state}: ${JSON.stringify(hk)}`);
      assert.match(hk[0]!.fix ?? "", /^the ChatGPT \(Codex\) app: Settings › Hooks .*; the terminal: codex in the family tree's folder → Review hooks \(\/hooks\)  \(strom doc R12\.5\)$/, state);
    }
  } finally {
    w.cleanup();
  }
});

test("browserState: Claude Code with the extension in a browser profile ready; without it its address; any other agent without a browser strom keeps", () => {
  const home = fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "strom-browser-"));
  try {
    const env = { HOME: home, USERPROFILE: home, LOCALAPPDATA: path.join(home, "AppData", "Local") };
    assert.deepEqual(browserState(env, "claude"), { state: "no-extension", url: CLAUDE_IN_CHROME_URL });
    for (const a of ["codex", "grok", "opencode", "antigravity", undefined]) assert.equal(browserState(env, a).state, "agent-without-browser", String(a));
    const dir =
      process.platform === "darwin"
        ? path.join(home, "Library", "Application Support", "Google", "Chrome")
        : process.platform === "win32"
          ? path.join(home, "AppData", "Local", "Google", "Chrome", "User Data")
          : path.join(home, ".config", "google-chrome");
    fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
    assert.equal(browserState(env, "claude").state, "ready");
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("Codex without the person's add-ons: its desktop app's browser and computer use off — only the servers its config names (one it does not name would stop Codex)", () => {
  const home = fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "strom-codex-"));
  try {
    const env = { CODEX_HOME: home, HOME: home };
    assert.deepEqual(codexBrowserOff(env), [], "no config");
    fs.writeFileSync(path.join(home, "config.toml"), 'model = "gpt-5"\n[mcp_servers.other]\ncommand = "x"\n');
    assert.deepEqual(codexBrowserOff(env), []);
    fs.writeFileSync(path.join(home, "config.toml"), '[mcp_servers.node_repl]\ncommand = "node"\n\n  [ mcp_servers."computer-use" ]\nenabled = false\n');
    const off = ["-c", "mcp_servers.node_repl.enabled=false", "-c", "mcp_servers.computer-use.enabled=false"];
    assert.deepEqual(codexBrowserOff(env), off);
    const args = codexArgs({ cwd: home, shared: undefined, clean: true, env });
    assert.ok(args.join(" ").includes([...off, ...CODEX_CLEAN].join(" ")), args.join(" "));
    // the person's add-ons on: theirs, untouched
    assert.ok(!codexArgs({ cwd: home, shared: undefined, clean: false, env }).includes("mcp_servers.node_repl.enabled=false"));
    assert.ok(!codexArgs({ cwd: home, shared: undefined, clean: false, env }).includes("notify=[]"), "the user's notice program stays outside a reader");
    // a reader of strom: always without the add-ons, the browser, computer use and the user's notice program —
    // with the add-ons on too; the user's config file stays as it was
    const before = fs.readFileSync(path.join(home, "config.toml"), "utf8");
    const readerFiles = { views: [path.join(home, "v.jpg")], report: path.join(home, "r.md") };
    for (const clean of [false, true]) {
      for (const a of [codexArgs({ cwd: home, shared: undefined, clean, env, readerFiles }), codexResumeArgs("t1", { cwd: home, shared: undefined, clean, env, readerFiles })]) {
        const line = a.join(" ");
        assert.ok(line.includes([...off, ...CODEX_CLEAN, ...CODEX_NO_NOTIFY].join(" ")), line);
        assert.equal(a.filter((x) => x === "notify=[]").length, 1, line);
      }
    }
    assert.deepEqual(CODEX_NO_NOTIFY, ["-c", "notify=[]"]);
    assert.equal(fs.readFileSync(path.join(home, "config.toml"), "utf8"), before);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

// What strom wrote before 1.27.0 left the desktop apps' browser and computer use on (never released): the tree's
// .codex/config.toml switching them off, and the deny rules in .claude/settings.json.
const OLD_CODEX = [
  "# strom: generated (strom agents sync) — Codex's settings for this family tree; changed by strom only",
  "# The browser and computer use of Codex's desktop app stay off in a research: strom keeps no watch before them,",
  "# so an archive's terms, robots.txt and pace could not be kept there.",
  ...["node_repl", "cua_repl", "computer-use", "computer_use"].flatMap((n) => ["", `[mcp_servers.${n}]`, ...(n === "computer-use" ? [] : ['command = "strom-off"']), "enabled = false"]),
  ...["browser", "chrome", "computer-use", "unified-computer-use"].flatMap((n) => ["", `[plugins."${n}@openai-bundled"]`, "enabled = false"]),
  "",
].join("\n");
const OLD_DENY = ["mcp__Claude_Browser", "mcp__Claude_Preview", "mcp__Claude_in_Chrome", "mcp__computer-use", "mcp__remote-devices", "enable__mcp__remote-devices__Claude_Browser", "enable__mcp__remote-devices__computer"];

test("nothing of the desktop apps' browser or computer use is switched off in a research: strom agents sync takes back what strom wrote off — the person's own lines stay", opts, async () => {
  const w = new World();
  try {
    const tree = await w.withTree("Lhotákovi");
    const conf = path.join(tree, ".codex", "config.toml");
    const settingsFile = path.join(tree, ".claude", "settings.json");
    assert.ok(!fs.existsSync(conf), "strom writes no .codex/config.toml");
    const deny = () => (readJsonFile(settingsFile) as { permissions: { deny: string[] } }).permissions.deny;
    for (const t of OLD_DENY) assert.ok(!deny().includes(t), t);
    assert.ok(deny().includes("mcp__claude-in-chrome__file_upload"), "Claude in Chrome's own rules stay");

    // a tree strom wrote before: the old file whole and the deny rules
    const old = readJsonFile(settingsFile) as { permissions: { deny: string[] } };
    old.permissions.deny.push(...OLD_DENY);
    fs.writeFileSync(settingsFile, JSON.stringify(old, null, 2) + "\n");
    fs.writeFileSync(conf, OLD_CODEX);
    await w.ok(["agents", "sync"]);
    assert.ok(!fs.existsSync(conf), "strom's old file goes whole");
    assert.ok(fs.existsSync(path.join(tree, ".codex", "rules", "strom.rules")), "Codex's rules stay");
    for (const t of OLD_DENY) assert.ok(!deny().includes(t), t);
    assert.ok(deny().includes("mcp__claude-in-chrome__file_upload") && deny().includes("mcp__claude-in-chrome__browser_batch"), "Claude in Chrome's own rules stay");

    // the person wrote in strom's old file: only strom's lines go; a section of the person's under strom's name stays
    const mine = '\n[mcp_servers.my_tool]\ncommand = "my-tool"\n\n[plugins."chrome@openai-bundled"]\nenabled = false\nnote = "mine"\n';
    fs.writeFileSync(conf, OLD_CODEX + mine);
    await w.ok(["agents", "sync"]);
    assert.equal(fs.readFileSync(conf, "utf8"), '[mcp_servers.my_tool]\ncommand = "my-tool"\n\n[plugins."chrome@openai-bundled"]\nenabled = false\nnote = "mine"\n');
    // a file of the person's own (no header of strom's): never touched, also when it switches the same off
    const own = '[mcp_servers.node_repl]\ncommand = "strom-off"\nenabled = false\n';
    fs.writeFileSync(conf, own);
    await w.ok(["agents", "sync"]);
    assert.equal(fs.readFileSync(conf, "utf8"), own);
    // decomposed and non-Latin text of the person's kept as written
    const text = '# Poznámka: Lhota — česky, Лхота\n[mcp_servers.x]\ncommand = "y"\n';
    fs.writeFileSync(conf, OLD_CODEX + text);
    await w.ok(["agents", "sync"]);
    assert.equal(fs.readFileSync(conf, "utf8"), text);
  } finally {
    w.cleanup();
  }
});

test("1130 V4b: a strom run of Codex without the person's add-ons has no browser (strom switched node_repl off) — though strom's hooks are confirmed, the brief and its strom calls say the person saves the images; with the add-ons (the person's word) through its browser", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  // as the agent's shell names the folder (its links followed: /var is /private/var on a Mac), the hook file's path with it
  const tree = fs.realpathSync.native(await mzaTree(w));
  w.cwd = tree;
  try {
    const home = path.join(w.dir, "codex-home");
    fs.mkdirSync(home, { recursive: true });
    w.env.CODEX_HOME = home;
    fs.mkdirSync(path.join(tree, ".codex"), { recursive: true });
    fs.writeFileSync(path.join(tree, CODEX_HOOKS), JSON.stringify(codexHooks(tree), null, 2) + "\n");
    const key = `${path.join(tree, CODEX_HOOKS)}:pre_tool_use:0:0`;
    fs.writeFileSync(path.join(home, "config.toml"), `[projects.${JSON.stringify(tree)}]\ntrust_level = "trusted"\n\n[hooks.state.${JSON.stringify(key)}]\ntrusted_hash = "${codexHookHash(tree)}"\n${codexChromePlugin(home)}`);
    grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" });
    // a stand-in Codex: the brief it was given and what strom's net web --check says inside its run, written down
    const seen = path.join(w.dir, "seen");
    const events = [
      { type: "thread.started", thread_id: "t" },
      { type: "item.completed", item: { type: "agent_message", text: "x" } },
      { type: "turn.completed", usage: { input_tokens: 10, cached_input_tokens: 0, output_tokens: 1 } },
    ];
    fs.writeFileSync(
      path.join(w.dir, "agents", "codex"),
      `#!/bin/sh\ncat > "${seen}.brief"\nstrom net web --check ${BOOK} --browser --json > "${seen}.check" 2>/dev/null\ncat <<'EOT'\n${events.map((e) => JSON.stringify(e)).join("\n")}\nEOT\n`,
      { mode: 0o755 },
    );
    await w.ok(["config", "set", "agent", "codex"]);
    const run = async () => {
      for (const f of [".brief", ".check"]) fs.rmSync(seen + f, { force: true });
      const r = await w.run(["run", "--agent", "codex", "--task", "T1", "--minutes", "5"]);
      assert.ok(fs.existsSync(`${seen}.brief`), r.out + r.err);
      return { brief: fs.readFileSync(`${seen}.brief`, "utf8"), check: JSON.parse(fs.readFileSync(`${seen}.check`, "utf8")) as Check };
    };
    // without the add-ons (the default): no browser — strom never tells it to save through one
    const clean = await run();
    assert.doesNotMatch(clean.brief, /your browser: through your browser/, clean.brief);
    assert.doesNotMatch(clean.brief, /strom media save T0001 --image/);
    assert.match(clean.check.reason, /strom does not keep your browser or computer use/);
    // the person turns them on for the tree: node_repl with it, its browser kept by the confirmed hooks
    await w.ok(["config", "set", "agent.addons", "on", "--for-tree"], { tty: true });
    const full = await run();
    assert.match(full.brief, /your browser: through your browser/, full.brief);
    assert.match(full.brief, /strom media save T0001 --image/);
    assert.equal(full.check.allow, true, JSON.stringify(full.check));
  } finally {
    w.cleanup();
  }
});
