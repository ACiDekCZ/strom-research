// Who decides the results of tasks handed over (spec 201 U19), said apart for the person's own computer and for somebody
// else: the person until they chose otherwise themselves, in their terminal or in the Strom app on this computer. Never
// by an agent, a window or a device; kept on this computer only — what a research carries about it says nothing.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { app, ask, done, ORIGIN } from "./handover-app.helpers.ts";
import { parseLink, linkText } from "../../src/core/links.ts";

const opts = { skip: !hasGit };
const AGENT = { env: { AI_AGENT: "1" } };
const KEYS = ["handover.decide.own", "handover.decide.other"] as const;
const config = (w: World) => JSON.parse(fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json"), "utf8")) as Record<string, any>;
const decide = async (w: World) => Promise.all(KEYS.map(async (k) => (await w.ok(["config", "get", k])).out.trim()));

test("nobody chose: a person decides both; the agent only on the person's yes in their terminal, one kind of results apart from the other, on this computer only", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    assert.deepEqual(await decide(w), ["human", "human"]);
    const tree = fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8");

    // the person's no (Enter): nothing changed
    const no = await w.run(["config", "set", KEYS[0], "agent", "--for-tree"], { tty: true, answers: [""] });
    assert.equal(no.code, 1);
    assert.deepEqual(await decide(w), ["human", "human"]);

    const yes = await w.ok(["config", "set", KEYS[0], "agent", "--for-tree"], { tty: true, answers: ["a"] });
    assert.match(yes.out + yes.err, /strom task undo/u, "what it means is said first");
    assert.deepEqual(await decide(w), ["agent", "human"]);
    assert.equal(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8"), tree, "nothing of it in the research");
    assert.deepEqual(Object.values(config(w).handoverDecides), [{ own: "agent" }]);

    // of every research on this computer; the research's own value goes before it
    await w.ok(["config", "set", KEYS[1], "agent"], { tty: true, answers: ["a"] });
    await w.ok(["config", "set", KEYS[1], "human", "--for-tree"]);
    assert.deepEqual(await decide(w), ["agent", "human"]);
    // taking the person's value away lets the agent decide: the person's yes too
    assert.equal((await w.run(["config", "unset", KEYS[1], "--for-tree"], AGENT)).code, 4);
    assert.deepEqual(await decide(w), ["agent", "human"]);

    // back to the person: anybody, at once
    for (const k of KEYS) await w.ok(["config", "set", k, "human", "--for-tree"], AGENT);
    assert.deepEqual(await decide(w), ["human", "human"]);
    await w.ok(["config", "unset", KEYS[1]], AGENT);
    assert.equal(config(w).handoverDecide, undefined);
  } finally {
    w.cleanup();
  }
});

test("an agent never lets itself decide: refused with code 4, no window opened, the same in a look at a result; what the research carries is not read", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    const asked: unknown[] = [];
    const dialog = (t: unknown) => (asked.push(t), true);
    for (const key of KEYS)
      for (const scope of [[], ["--for-tree"]]) {
        const r = await w.run(["config", "set", key, "agent", ...scope], { ...AGENT, dialog } as never);
        assert.equal(r.code, 4, r.err);
        // a script or the app with no terminal: the same
        assert.equal((await w.run(["config", "set", key, "agent", ...scope], { dialog } as never)).code, 4);
        const judge = await w.run(["config", "set", key, "agent", ...scope], { env: { AI_AGENT: "1", STROM_JUDGE: "1" }, dialog } as never);
        assert.equal(judge.code, 4, judge.err);
      }
    assert.deepEqual(asked, [], "a window says nothing of a consent that is the terminal's");
    assert.deepEqual(await decide(w), ["human", "human"]);

    // written into the research by hand (an agent's sandbox may write there), or come with it from elsewhere: nothing
    const file = path.join(w.cwd, "strom.json");
    const tree = JSON.parse(fs.readFileSync(file, "utf8"));
    fs.writeFileSync(file, JSON.stringify({ ...tree, handover: undefined, handoverDecide: { own: "agent" }, settings: { "handover.decide.own": "agent" }, "handover.decide.own": "agent" }));
    assert.deepEqual(await decide(w), ["human", "human"]);
  } finally {
    w.cleanup();
  }
});

test("a research forgotten takes its value along, a value nobody knows is the person", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["config", "set", KEYS[0], "agent", "--for-tree"], { tty: true, answers: ["a"] });
    const file = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
    const c = config(w);
    fs.writeFileSync(file, JSON.stringify({ ...c, handoverDecides: Object.fromEntries(Object.keys(c.handoverDecides).map((k) => [k, { own: "Agent", other: true }])) }));
    assert.deepEqual(await decide(w), ["human", "human"]);
    fs.writeFileSync(file, JSON.stringify(c));
    assert.deepEqual(await decide(w), ["agent", "human"]);
  } finally {
    w.cleanup();
  }
});

test("over the bridge: /status says who decides, the person again at once, the agent only by the link to the terminal", opts, async () => {
  const a = await app();
  try {
    assert.deepEqual((await a.get("status")).json.handover.decide, { own: "human", other: "human" });
    const asked = await a.post("handover/decide", { source: "own", decide: "agent" });
    assert.equal(asked.status, 403);
    assert.equal(asked.json.code, "handover.decide-link");
    const link = parseLink(asked.json.link, asked.json.link.split(":")[0]);
    assert.deepEqual(link, { action: "handover", tree: link && "tree" in link ? link.tree : "", source: "own", decide: "agent" });
    assert.deepEqual((await a.get("status")).json.handover.decide, { own: "human", other: "human" }, "asked is not said yes to");

    // the link, in the person's terminal: their no, then their yes
    const open = (answers: string[], env = {}) => a.w.run(["link", "open", asked.json.link], { tty: true, answers, cwd: a.root, env });
    await open(["", "0"]);
    assert.equal((await a.get("status")).json.handover.decide.own, "human");
    const yes = await open(["a", "0"]);
    assert.equal(yes.code, 0, yes.err);
    assert.match(yes.out, /✓ .*rozhoduje AI/u);
    assert.deepEqual((await a.get("status")).json.handover.decide, { own: "agent", other: "human" });
    assert.match((await open(["0"])).out, /už .*rozhoduje AI/u);

    const same = await a.post("handover/decide", { source: "own", decide: "agent" });
    assert.deepEqual([same.status, same.json], [200, { decide: { own: "agent", other: "human" } }]);
    const back = await a.post("handover/decide", { source: "own", decide: "human" });
    assert.deepEqual([back.status, back.json], [200, { decide: { own: "human", other: "human" } }]);
    assert.deepEqual((await a.get("status")).json.handover.decide, { own: "human", other: "human" });

    for (const bad of [{}, { source: "own" }, { source: "all", decide: "human" }, { source: "own", decide: "person" }, { source: "own", decide: "human", more: 1 }]) assert.equal((await a.post("handover/decide", bad)).json.code, "handover.invalid");
  } finally {
    await done(a);
  }
});

/** The Strom app in a browser on this computer: a page's fetch says so. */
const BROWSER = { Origin: ORIGIN, "Sec-Fetch-Mode": "cors" };

test("confirmed in the app on this computer the agent decides, for this research here alone; unconfirmed, by a device or by no browser: the link to the terminal, nothing changed", opts, async () => {
  const a = await app();
  try {
    const send = (body: unknown, headers: Record<string, string> = BROWSER) => ask("POST", `${a.url}/handover/decide`, JSON.stringify(body), headers);
    const said = async () => (await a.get("status")).json.handover.decide;
    const tree = fs.readFileSync(path.join(a.root, "strom.json"), "utf8");
    const head = a.head();
    assert.ok((await a.get("status")).json.features.includes("decide.app"));
    const yes = { source: "other", decide: "agent", confirmed: true };
    for (const [body, headers] of [
      [{ source: "other", decide: "agent" }, BROWSER],
      [{ ...yes, confirmed: false }, BROWSER],
      [yes, { Origin: ORIGIN }],
      [yes, { ...BROWSER, "Sec-Fetch-Mode": "no-cors" }],
      [yes, { ...BROWSER, "X-Strom-Device": "dv_0123456789abcdef" }],
    ] as const) {
      const r = await send(body, headers);
      assert.deepEqual([r.status, r.json.code], [403, "handover.decide-link"], JSON.stringify([body, headers]));
      assert.match(r.json.link, /decide=agent&source=other/u);
    }
    assert.equal((await send(yes, { "Sec-Fetch-Mode": "cors" })).status, 403, "no page of the Strom app");
    for (const bad of [{ ...yes, confirmed: "true" }, { ...yes, confirmed: 1 }, { ...yes, more: 1 }]) assert.deepEqual(await send(bad).then((r) => [r.status, r.json.code]), [400, "handover.invalid"]);
    assert.deepEqual(await said(), { own: "human", other: "human" });

    const on = await send(yes);
    assert.deepEqual([on.status, on.json], [200, { decide: { own: "human", other: "agent" } }]);
    assert.deepEqual(await said(), { own: "human", other: "agent" });
    assert.deepEqual(Object.values(config(a.w).handoverDecides), [{ other: "agent" }]);
    assert.equal(config(a.w).handoverDecide, undefined, "this research alone");
    assert.equal(fs.readFileSync(path.join(a.root, "strom.json"), "utf8"), tree, "nothing of it in the research");
    assert.equal(a.head(), head);
    assert.match(fs.readFileSync(path.join(a.root, ".strom", "live.log"), "utf8"), /✓ .*rozhoduje AI/u);

    // the person again, from anywhere
    const back = await send({ source: "other", decide: "human" }, { Origin: ORIGIN });
    assert.deepEqual([back.status, back.json], [200, { decide: { own: "human", other: "human" } }]);
  } finally {
    await done(a);
  }
});

test("the app's environment lets the agent decide in one research only, never an agent's or a device's strom", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    const APP = { STROM_FOR_APP: "1", STROM_NONINTERACTIVE: "1" };
    const set = (key: string, env: Record<string, string>, scope = ["--for-tree"]) => w.run(["config", "set", key, "agent", ...scope], { env }).then((r) => r.code);
    await w.ok(["config", "set", "hypotheses.decide", "person", "--for-tree"]);
    for (const key of [...KEYS, "hypotheses.decide"]) {
      for (const [k, v] of [["AI_AGENT", "1"], ["CLAUDECODE", "1"], ["STROM_SESSION", "N000001"], ["STROM_VIA_DEVICE", "any"]] as const) assert.equal(await set(key, { ...APP, [k]: v }), 4, `${key} ${k}`);
    }
    for (const key of KEYS) assert.equal(await set(key, APP, []), 4, "every research at once: the terminal's");
    assert.deepEqual(await decide(w), ["human", "human"]);
    for (const key of [...KEYS, "hypotheses.decide"]) assert.equal(await set(key, APP), 0, key);
    assert.deepEqual(await decide(w), ["agent", "agent"]);
    assert.equal((await w.ok(["config", "get", "hypotheses.decide"])).out.trim(), "agent");
  } finally {
    w.cleanup();
  }
});

test("the link says whose results and nothing else", () => {
  const id = "0f3c1d52-7a1e-4c57-9c43-2b1f0d6a9e11";
  const base = `strom-research://handover?tree=${id}`;
  for (const source of ["own", "other"] as const) {
    const link = parseLink(`${base}&decide=agent&source=${source}`);
    assert.deepEqual(link, { action: "handover", tree: id, source, decide: "agent" });
    assert.deepEqual(parseLink(linkText(link as never)), link);
  }
  for (const bad of ["&decide=human&source=own", "&decide=agent", "&decide=agent&source=all", "&decide=&source=own"]) assert.throws(() => parseLink(base + bad));
  assert.throws(() => parseLink("strom-research://handover?decide=agent&source=own"));
  assert.deepEqual(parseLink("strom-research://handover?do=open"), { action: "handover", do: "open" });
});
