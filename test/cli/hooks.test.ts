// Hooks: the user's programs told of what is saved into a research.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { hookPrint, loadHook } from "../../src/core/hooks.ts";

const opts = { skip: !hasGit };

/** A hook "zapis" that writes what it got — and what strom says of the first target — into its folder. */
async function world(events?: string[]): Promise<World & { hook: string }> {
  const w = new World();
  await w.ready(`world ${JSON.stringify([events])}`, async () => {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Novák/", "--sex", "M", "--born", "ABT 1885"]);
  });
  const hook = path.join(w.home, "shared", "plugins", "hooks", "zapis");
  fs.mkdirSync(hook, { recursive: true });
  fs.writeFileSync(path.join(hook, "hook.json"), JSON.stringify({ interface: 1, title: "Zápis", command: ["node", "hook.ts"], ...(events ? { events } : {}) }));
  fs.writeFileSync(
    path.join(hook, "hook.ts"),
    `import fs from "node:fs";
import { execFileSync } from "node:child_process";
const save = JSON.parse(fs.readFileSync(0, "utf8"));
const who = save.events[0].targets[0];
const card = who?.startsWith("P") ? execFileSync("strom", ["person", "show", who], { cwd: save.tree.root, encoding: "utf8", shell: process.platform === "win32" }) : "";
fs.appendFileSync("got.jsonl", JSON.stringify({ ...save, card, env: process.env.STROM_HOOK }) + "\\n");
console.log("told of", save.events.map((e) => e.op).join(" "));
`,
  );
  return Object.assign(w, { hook });
}

/** What the hook got so far (it runs in the background: wait for it). */
async function got(w: World & { hook: string }, n: number): Promise<Record<string, any>[]> {
  const file = path.join(w.hook, "got.jsonl");
  for (let i = 0; i < 100; i++) {
    const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").filter(Boolean) : [];
    if (lines.length >= n) return lines.map((l) => JSON.parse(l));
    await new Promise((r) => setTimeout(r, 100));
  }
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
}

/** The hook's log once it says what is looked for (or as it is after 10 s). */
async function logSoon(w: World & { hook: string }, want: RegExp): Promise<string> {
  const file = path.join(w.hook, "hook.log");
  let text = "";
  for (let i = 0; i < 100; i++) {
    text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    if (want.test(text)) return text;
    await new Promise((r) => setTimeout(r, 100));
  }
  return text;
}

test("a hook the user turned on is told of what was saved — in the background, only what it wants, and may read more through strom", opts, async () => {
  const w = await world(["person.add", "family.*"]);
  // a folder alone does nothing
  await w.ok(["person", "add", "Marie /Nováková/", "--sex", "F"]);
  await new Promise((r) => setTimeout(r, 500));
  assert.ok(!fs.existsSync(path.join(w.hook, "got.jsonl")), "not on: never started");
  const on = await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  assert.match(on.out, /zapis: on — told of what is saved \(person\.add, family\.\*\)/);
  await w.ok(["person", "add", "Anna /Nováková/", "--sex", "F", "--born", "1912"]);
  const [first] = await got(w, 1);
  assert.equal(first!.hook, "zapis");
  assert.equal(first!.tree.name, "Novákovi");
  assert.match(first!.commit, /^[0-9a-f]{7,}$/);
  assert.deepEqual(first!.events.map((e: { op: string }) => e.op), ["person.add"], "the fact of her birth is not what it wants");
  assert.equal(first!.events[0].targets[0], "P0003");
  assert.match(first!.card, /Anna/, "it read more of her through strom");
  assert.equal(first!.env, "zapis");
  // what it printed: written after got.jsonl, so waited for (failed under load in the whole suite, 2026-11-09)
  assert.match(await logSoon(w, /told of person\.add/), /told of person\.add/);
  // what it does not want starts it not
  await w.ok(["task", "add", "Křest", "--level", "locate", "--where", "Kamenice", "--why", "a", "--done-when", "b", "--about", "P1"]);
  await new Promise((r) => setTimeout(r, 700));
  assert.equal((await got(w, 1)).length, 1);
  // off: told no more
  await w.ok(["hook", "off", "zapis"], { tty: true });
  await w.ok(["person", "add", "Jan /Novák/", "--sex", "M"]);
  await new Promise((r) => setTimeout(r, 700));
  assert.equal((await got(w, 1)).length, 1);
  w.cleanup();
});

test("a strom the readers' relay started tells no hook of what it saved: a hook's code is in the shared folder an agent's sandbox writes (1212)", opts, async () => {
  const w = await world();
  await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  // relayed (STROM_RELAYED, core/relay.ts): saved, the hook never started
  await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"], { env: { STROM_RELAYED: "1" } });
  await new Promise((r) => setTimeout(r, 700));
  assert.ok(!fs.existsSync(path.join(w.hook, "got.jsonl")), "a relayed save starts no hook");
  // the same save of the person's own strom: told
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
  assert.equal((await got(w, 1)).length, 1);
  w.cleanup();
});

test("a hook is the user's: an agent neither turns it on nor off; a broken hook never breaks a save", opts, async () => {
  const w = await world();
  w.env.CLAUDECODE = "1";
  const agent = await w.run(["hook", "on", "zapis"]);
  assert.equal(agent.code, 4);
  assert.match(agent.err + agent.out, /an agent cannot answer this/);
  delete w.env.CLAUDECODE;
  await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  const list = await w.ok(["hook", "list", "--json"]);
  assert.deepEqual(list.json.on, ["zapis"]);
  // broken: its program is gone — the research goes on
  fs.rmSync(path.join(w.hook, "hook.ts"));
  await w.ok(["person", "add", "Marie /Nováková/", "--sex", "F"]);
  // gone altogether — the hook started for Marie may still run in its folder (its cwd), which Windows lets nobody remove
  // until it ends (EPERM): removed again till it did
  fs.rmSync(w.hook, { recursive: true, maxRetries: 50, retryDelay: 200 });
  await w.ok(["person", "add", "Anna /Nováková/", "--sex", "F"]);
  w.cleanup();
});

test("strom hook test: the hook run now on the last operations saved, or on one named — and what it printed", opts, async () => {
  const w = await world(["person.*"]);
  // not turned on: only the person tries it, never an agent
  w.env.CLAUDECODE = "1";
  const agent = await w.run(["hook", "test", "zapis", "--last", "3"]);
  assert.equal(agent.code, 4);
  assert.ok(!fs.existsSync(path.join(w.hook, "got.jsonl")), "nothing of it ran");
  delete w.env.CLAUDECODE;
  assert.equal((await w.run(["hook", "test", "zapis", "--last", "3"])).code, 4, "nor a command without a terminal");
  await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  const r = await w.ok(["hook", "test", "zapis", "--last", "3"]);
  assert.match(r.out, /zapis: \d operations? — ended well/);
  assert.match(r.out, /told of person\.add/);
  const one = await w.ok(["hook", "test", "zapis", "--op", "person.add", "--target", "P0001", "--json"]);
  assert.equal(one.json.status, 0);
  assert.match((await got(w, 2))[1]!.card, /Josef/);
  const none = await w.ok(["hook", "test", "zapis", "--op", "task.done"]);
  assert.match(none.out, /zapis wants none of these: task\.done/);
  w.cleanup();
});

/** A save of a person's, and whether the hook heard of it. */
async function heard(w: World & { hook: string }, name: string, env: Record<string, string> = {}): Promise<{ ran: boolean; out: string; notices: string[] }> {
  const file = path.join(w.hook, "got.jsonl");
  const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").length - 1 : 0;
  const r = await w.ok(["person", "add", name, "--sex", "F", "--json"], { env });
  const notices = (r.json.notices ?? []) as string[];
  if (notices.length) await new Promise((res) => setTimeout(res, 700));
  const lines = await got(w, notices.length ? before : before + 1);
  return { ran: lines.length > before, out: r.out, notices };
}

test("a hook whose program, settings or manifest changed since the user turned it on is not started: strom says why and how to turn it on again (N4)", opts, async () => {
  const w = await world(["person.add"]);
  const at = (f: string) => path.join(w.hook, f);
  fs.writeFileSync(at("config.json"), JSON.stringify({ kam: "Lhota" }));
  await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  // what it writes as it works is no change of it
  fs.writeFileSync(at("state.json"), "{}");
  assert.equal((await heard(w, "Marie /Lhotáková/")).ran, true);
  const program = fs.readFileSync(at("hook.ts"), "utf8");
  const manifest = fs.readFileSync(at("hook.json"), "utf8");
  const changes: [string, () => void, () => void][] = [
    ["its program", () => fs.appendFileSync(at("hook.ts"), "\n// 山\n"), () => fs.writeFileSync(at("hook.ts"), program)],
    ["its settings", () => fs.writeFileSync(at("config.json"), JSON.stringify({ kam: "Přední Lhota" })), () => fs.writeFileSync(at("config.json"), JSON.stringify({ kam: "Lhota" }))],
    ["its manifest", () => fs.writeFileSync(at("hook.json"), manifest.replace("hook.ts", "./hook.ts")), () => fs.writeFileSync(at("hook.json"), manifest)],
    ["a program beside it", () => fs.writeFileSync(at("přidaný.mjs"), ""), () => fs.rmSync(at("přidaný.mjs"))],
  ];
  for (const [what, change, back] of changes) {
    change();
    const r = await heard(w, "Anna /Lhotáková/");
    assert.equal(r.ran, false, what);
    assert.match(r.notices.join("\n"), /changed since it was turned on.*strom hook on zapis/u, what);
    back();
    // (the same as it was let run: it runs again by itself)
    assert.equal((await heard(w, "Josefa /Lhotáková/")).ran, true, what);
  }
  // an agent hears of one change once, and turns it on no more than any other hook
  fs.appendFileSync(at("hook.ts"), "\n// jinak\n");
  assert.equal((await heard(w, "Rozálie /Lhotáková/", { CLAUDECODE: "1" })).notices.length, 1);
  const second = await w.ok(["person", "add", "Barbora /Lhotáková/", "--sex", "F", "--json"], { env: { CLAUDECODE: "1" } });
  assert.deepEqual(second.json.notices ?? [], []);
  assert.equal((await w.run(["hook", "on", "zapis"], { env: { CLAUDECODE: "1" } })).code, 4);
  assert.equal((await w.run(["hook", "test", "zapis"], { env: { CLAUDECODE: "1" } })).code, 4);
  const list = await w.ok(["hook", "list", "--json"]);
  assert.equal(list.json.hooks[0].changed, true);
  assert.match((await w.ok(["hook", "list"])).out, /zapis ◀ changed/u);
  // said no: as it was; said yes: it runs as it is now
  await w.run(["hook", "on", "zapis"], { tty: true, answers: ["n"] });
  assert.equal((await w.ok(["hook", "list", "--json"])).json.hooks[0].changed, true);
  const on = await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  assert.match(on.out, /zapis: on/);
  assert.equal((await heard(w, "Dorota /Lhotáková/")).ran, true);
  w.cleanup();
});

test("a hook turned on by an older strom runs on after the update, taken as it is then; changed later it is not started (N4)", opts, async () => {
  const w = await world(["person.add"]);
  await w.ok(["hook", "on", "zapis"], { tty: true, answers: ["y"] });
  const file = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
  const config = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.ok(config.hookPins.zapis.print);
  delete config.hookPins; // as an older strom left it
  fs.writeFileSync(file, JSON.stringify(config));
  assert.equal((await heard(w, "Marie /Lhotáková/")).ran, true, "it never stops without a word");
  assert.ok(JSON.parse(fs.readFileSync(file, "utf8")).hookPins.zapis.print);
  fs.appendFileSync(path.join(w.hook, "hook.ts"), "\n// jinak\n");
  assert.equal((await heard(w, "Anna /Lhotáková/")).ran, false);
  // off: its fingerprint goes too
  await w.ok(["hook", "off", "zapis"], { tty: true });
  assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).hookPins, undefined);
  w.cleanup();
});

test("what a hook's fingerprint holds: a file its command names elsewhere in the shared folder, a link by where it leads; not what it says it writes, nor strom's own files there (N4)", async () => {
  const w = new World();
  const shared = path.join(w.dir, "shared");
  const dir = path.join(shared, "plugins", "hooks", "zapis");
  fs.mkdirSync(path.join(dir, "cache"), { recursive: true });
  fs.writeFileSync(path.join(shared, "společný.sh"), "echo 1");
  fs.writeFileSync(path.join(dir, "hook.json"), JSON.stringify({ interface: 1, command: ["sh", "../../../společný.sh"], state: ["cache", "viděno.dat"] }));
  const print = () => hookPrint(loadHook(shared, "zapis"), shared);
  const first = print();
  for (const f of ["cache/x.js", "viděno.dat", "hook.log", "zápis.jsonl"]) fs.writeFileSync(path.join(dir, f), "x");
  fs.mkdirSync(path.join(dir, ".events"));
  fs.writeFileSync(path.join(dir, ".events", "a.json"), "{}");
  assert.equal(print(), first);
  fs.writeFileSync(path.join(shared, "společný.sh"), "echo 2");
  const second = print();
  assert.notEqual(second, first);
  const win = process.platform === "win32";
  fs.mkdirSync(path.join(shared, "knihovna"));
  fs.writeFileSync(path.join(shared, "knihovna", "a.mjs"), "1");
  fs.symlinkSync(path.join(shared, "knihovna"), path.join(dir, "lib"), win ? "junction" : "dir");
  const third = print();
  assert.notEqual(third, second);
  fs.writeFileSync(path.join(shared, "knihovna", "a.mjs"), "2");
  assert.notEqual(print(), third);
  w.cleanup();
});
