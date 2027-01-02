// The agent started from a device (spec 094 K3.15), by the hidden command the gateway runs (strom link device) and in
// the terminal it opens (strom link open with STROM_DEVICE_YES): a terminal that cannot be opened is 503
// agent.noterminal, nothing started and the yes kept until it ends; a research waiting for its agent only said; the
// device's yes taken once by the terminal instead of its question — one line naming the device (NFD in, NFC out), the
// session carrying the device; a yes not valid: asked as ever. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Session } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const posix = { ...opts, skip: !hasGit || process.platform === "win32" };
const ID = "dv_abcdefghijklmnop";
const DEVICE = { STROM_FROM_DEVICE: ID, STROM_FROM_DEVICE_NAME: "Telefon Lhotáků".normalize("NFD") };
// the terminal's script written as it would be, nothing opened (an isolated strom alone)
const SCRIPT = { STROM_ISOLATED: "1", STROM_TERMINAL_TEST: "script" };

async function world() {
  const w = new World();
  const scripts = () => {
    const dir = path.join(root, ".strom", "open");
    return fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), "utf8")) : [];
  };
  const clear = () => fs.rmSync(path.join(root, ".strom", "open"), { recursive: true, force: true });
  const device = async (link: string, yes?: string, env: Record<string, string> = {}) => {
    const r = await w.run(["link", "device", `--link=${link}`, ...(yes ? [`--yes=${yes}`] : []), "--json"], { env: { ...DEVICE, ...env } });
    assert.equal(r.code, 0, r.out + r.err);
    return r.json as { status: number; answer: Record<string, any> };
  };
  const { id, root } = await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    const id = Tree.open(w.cwd, w.env).config.id;
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M", "--born", "1822"]);
    await w.ok(["task", "add", "Porovnat čtení křtu".normalize("NFD"), "--level", "verify", "--where", "matrika Lhota", "--why", "dvě čtení", "--done-when", "rozdíly rozhodnuté", "--about", "P1"]); // T1
    const root = w.cwd;
    return { id, root };
  });
  return { w, id, root, scripts, clear, device };
}

test("link device: the terminal not opened — 503 agent.noterminal, nothing started, the yes kept; a research waiting for its agent only said", posix, async () => {
  const { w, id, scripts, device } = await world();
  try {
    const link = `strom-research://chat?tree=${id}&person=P0001`;
    // a research waiting for its agent (no agent on this computer: only git and the system's own programs — strom runs
    // in this process; before any command of the person's terminal, whose PATH strom remembers), said, refused, nothing opened
    const waiting = await device(link, undefined, { ...SCRIPT, PATH: ["/usr/bin", "/bin"].join(path.delimiter) });
    assert.deepEqual([waiting.status, waiting.answer.state, waiting.answer.refused], [200, "said", "waiting"], JSON.stringify(waiting));
    assert.ok(waiting.answer.text.length > 0);
    assert.deepEqual(scripts(), []);
    const asked = await device(link);
    assert.equal(asked.status, 200);
    assert.equal(asked.answer.state, "ask", JSON.stringify(asked));
    assert.match(asked.answer.ask.what, /rozhovor s agentem \(Claude Code\) o osobě Vojtěch Lhoták/u);
    assert.equal(asked.answer.ask.tree, "Lhotákovi");
    // the yes sent, no terminal here (STROM_NO_OPEN): refused with a sentence, nothing opened — sent again, the same
    for (let i = 0; i < 2; i++) {
      const none = await device(link, asked.answer.yes);
      assert.deepEqual([none.status, none.answer.code], [503, "agent.noterminal"], JSON.stringify(none));
      assert.equal(none.answer.text, "Na počítači nejde otevřít terminál. Spustit na počítači.");
    }
    assert.deepEqual(scripts(), []);
    // run.confirm no: started at once — no terminal, 503 too
    await w.ok(["config", "set", "run.confirm", "no"], { tty: true, answers: ["a"] });
    const unasked = await device(link);
    assert.deepEqual([unasked.status, unasked.answer.code], [503, "agent.noterminal"], JSON.stringify(unasked));
    await w.ok(["config", "unset", "run.confirm"]);
  } finally {
    w.cleanup();
  }
});

test("link open with the device's yes: taken once instead of the question, one line naming the device, the session carries it; a yes not valid asks", opts, async () => {
  const { w, id, root, scripts, clear, device } = await world();
  try {
    const link = `strom-research://task?tree=${id}&task=T0001&do=chat`;
    // T1 waits for the person: its conversation is the agent's
    await w.ok(["task", "wait", "T0001", "--on", "Odpověď farního úřadu Lhota.", "--kind", "letter", "--to", "Farní úřad Lhota"]);
    const asked = await device(link, undefined, SCRIPT);
    assert.equal(asked.answer.state, "ask", JSON.stringify(asked));
    assert.match(asked.answer.ask.what.normalize("NFC"), /Porovnat čtení křtu/u);
    const yes = asked.answer.yes as string;
    const started = await device(link, yes, SCRIPT);
    assert.deepEqual(started, { status: 200, answer: { state: "started" } });
    const [script] = scripts();
    assert.ok(script, "the terminal's script");
    assert.match(script!, new RegExp(`STROM_DEVICE_YES='${yes}'`, "u"));
    assert.match(script!, new RegExp(`STROM_FROM_DEVICE='${ID}'`, "u"));
    assert.match(script!, /'link' 'open' 'strom-research:\/\/task\?/u);
    assert.doesNotMatch(script!, /STROM_FOR_APP|STROM_VIA_DEVICE/u);
    clear();

    // the terminal: the yes taken — no question, the line naming the device (its name as one line, NFC)
    const env = { ...DEVICE, STROM_DEVICE_YES: yes };
    const open = await w.run(["link", "open", link], { tty: true, answers: [], env });
    assert.match(open.out, /▶ Spuštěno ze zařízení Telefon Lhotáků \(výzkum Lhotákovi\): rozhovor s agentem \(Claude Code\)/u, open.out);
    assert.doesNotMatch(open.out, /Pokračovat\?/u);
    assert.ok(!fs.existsSync(path.join(root, ".strom", "device-yes", `${yes}.json`)), "taken");
    // the same yes again: taken already — asked as ever (Enter: no)
    const again = await w.run(["link", "open", link], { tty: true, answers: [""], env });
    assert.match(again.out, /Pokračovat\? \(a\/n, Enter = a\)|Pokračovat\? \(a\/n, Enter = n\)/u, again.out);
    assert.doesNotMatch(again.out, /Spuštěno ze zařízení/u);
    // a token of no yes: asked too
    const bad = await w.run(["link", "open", link], { tty: true, answers: [""], env: { ...DEVICE, STROM_DEVICE_YES: "AAAAAAAAAAAAAAAAAAAAAA" } });
    assert.match(bad.out, /Pokračovat\?/u);

    // the session a terminal of the device starts: who started it
    await w.ok(["task", "add", "Zápis v Lhotě", "--level", "locate", "--where", "matrika Lhota", "--why", "a", "--done-when", "b", "--about", "P1"]); // T2
    await w.ok(["session", "start", "T2"], { env: DEVICE });
    const s = Tree.open(root, w.env).list<Session>("session").find((x) => x.state === "open");
    assert.deepEqual(s?.device, { id: ID, name: "Telefon Lhotáků" });
    await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
    // …never by an id of no device
    await w.ok(["session", "start", "T2"], { env: { STROM_FROM_DEVICE: "dev-A" } });
    assert.equal(Tree.open(root, w.env).list<Session>("session").find((x) => x.state === "open")?.device, undefined);
    await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
  } finally {
    w.cleanup();
  }
});

test("link device: a house's history searched for and a conversation about a house go from a device (spec 157 K1.2, K1.3); a research of a house taken in from files stays the computer's", opts, async () => {
  const { w, id, scripts, device } = await world();
  try {
    for (const link of [`strom-research://house?tree=${id}&do=search&house=Lhota%7C12`, `strom-research://house?tree=${id}&do=chat&house=Lhota%7C12`]) {
      const r = await device(link);
      assert.equal(r.status, 200, JSON.stringify(r));
      assert.notEqual(r.answer.code, "device.computer-only", JSON.stringify(r));
    }
    const imported = await device(`strom-research://house?tree=${id}&do=import`);
    assert.deepEqual([imported.status, imported.answer.code, imported.answer.action], [403, "device.computer-only", "link.house"], JSON.stringify(imported));
    assert.deepEqual(scripts(), []);
  } finally {
    w.cleanup();
  }
});

test("link device: a new direction, a review, a session to finish and one of strom's fixes asked on the device (spec 157 U4); its yes answers that one question in the terminal, the next is asked there; every fix at once stays the computer's", opts, async () => {
  const { w, id, root, scripts, clear, device } = await world();
  try {
    await w.ok(["session", "start", "T0001"], { env: { CLAUDECODE: "1" } });
    const session = Tree.open(root, w.env).list<Session>("session")[0]!.id;
    const asks: [string, RegExp][] = [
      [`research?tree=${id}&person=P0001&direction=ancestors`, /Vojtěch Lhoták/u],
      [`review?tree=${id}&person=P0001&scope=person`, /Vojtěch Lhoták/u],
      [`finish?tree=${id}&session=${session}`, /Porovnat čtení křtu/u],
    ];
    for (const [link, what] of asks) {
      const asked = await device(`strom-research://${link}`, undefined, SCRIPT);
      assert.deepEqual([asked.status, asked.answer.state], [200, "ask"], `${link}: ${JSON.stringify(asked)}`);
      assert.match(asked.answer.ask.what, what);
    }
    assert.equal(Tree.open(root, w.env).list("research").length, 0, "asked, nothing made");
    const none = await device(`strom-research://finish?tree=${id}&session=N0099`, undefined, SCRIPT);
    assert.deepEqual([none.status, none.answer.state], [200, "said"], JSON.stringify(none));
    const all = await device(`strom-research://fixes?tree=${id}`);
    assert.deepEqual([all.status, all.answer.action], [403, "link.fixes"], JSON.stringify(all));
    assert.deepEqual(scripts(), []);

    // the yes taken by the terminal: the direction made, that question not asked again
    const link = `strom-research://research?tree=${id}&person=P0001&direction=ancestors`;
    const yes = (await device(link, undefined, SCRIPT)).answer.yes as string;
    assert.equal((await device(link, yes, SCRIPT)).answer.state, "started");
    clear();
    const open = await w.run(["link", "open", link], { tty: true, answers: ["", "", ""], env: { ...DEVICE, STROM_DEVICE_YES: yes } });
    assert.match(open.out, /▶ Spuštěno ze zařízení Telefon Lhotáků/u, open.out);
    assert.doesNotMatch(open.out, /Pokračovat\?/u, open.out);
    assert.equal(Tree.open(root, w.env).list("research").length, 1, open.out);
    const finish = `strom-research://finish?tree=${id}&session=${session}`;
    const end = (await device(finish, undefined, SCRIPT)).answer.yes as string;
    assert.equal((await device(finish, end, SCRIPT)).answer.state, "started");
    const ended = await w.run(["link", "open", finish], { tty: true, answers: [], env: { ...DEVICE, STROM_DEVICE_YES: end } });
    assert.doesNotMatch(ended.out, /Pokračovat\?/u, ended.out);
  } finally {
    w.cleanup();
  }
});
