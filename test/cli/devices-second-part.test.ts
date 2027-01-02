// What a phone may do since spec 157's second part, through the real gateway: what the person did once is written once
// though its answer was lost (X-Strom-Ask, for a file too), a story approved by one question of the phone alone, a
// hypothesis argued and opened again, the questions of a send and the plans of work carried to the bridge, a page to
// read and a file for a task — and no consent, seal, signature, pairing or taking over with them. Made-up names only
// (Lhoták, Lhota), decomposed and non-Latin among them.

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, notBusy, until } from "../helpers.ts";
import { devicesOn, pairDevice, type PairedDevice } from "../paired-device.ts";
import { deviceAsksRoot } from "../../src/core/device-asks.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Hypothesis, Input, Person, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 300_000 };
const PERSON = { env: { STROM_FOR_APP: "1" } };
const newAsk = () => crypto.randomUUID();

interface Made {
  w: World;
  url: string;
  origin: string;
  phone: PairedDevice;
  tree: () => Tree;
  /** A write of the phone with a key (none: without one), asked again while the research is busy. */
  post: (p: string, b?: unknown, ask?: string) => Promise<{ status: number; body: any; headers: Record<string, string> }>;
}

async function made(t: TestContext, fill: (w: World) => Promise<void>, env: Record<string, string> = {}): Promise<Made> {
  const w = new World();
  Object.assign(w.env, env);
  // (the research made first, in the World's own folder: an isolated strom keeps its trees elsewhere)
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  const site = await devicesOn(w);
  t.after(async () => {
    await w.run(["phone", "off"]);
    await w.run(["live", "stop"]);
    w.cleanup();
    await site.close();
  });
  await fill(w);
  const url = (await w.ok(["live", "start", "--json"])).json.url as string;
  const phone = await pairDevice(url, site.origin);
  return { w, url, origin: site.origin, phone, tree: () => Tree.open(w.cwd, w.env), post: (p, b = {}, ask) => notBusy(() => phone.x("POST", p, b, undefined, ask ? { "X-Strom-Ask": ask } : undefined)) };
}

const instructions = (m: Made) => m.tree().list<Task>("task").filter((x) => x.what.includes("Projít")).length;

test("sent again with the same X-Strom-Ask: answered as the first time, written once — at once, together, after the gateway's end; another request under it refused; what would come twice needs it", opts, async (t) => {
  const m = await made(t, async (w) => {
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M", "--born", "1822"]);
  });
  const { phone, post } = m;
  const status = (await notBusy(() => phone.x("GET", "status"))).body.device.actions as string[];
  for (const a of ["ask", "media.task", "media.read", "story.approve", "tasks.add", "link.research"]) assert.ok(status.includes(a), a);
  const body = { instruction: "Projít zápisy ve Lhotě".normalize("NFD") };
  const none = await post("tasks", body);
  assert.deepEqual([none.status, none.body.code], [400, "ask.body"], "a second one would come of a lost answer: only with a key");
  for (const bad of ["x", "a b c d e f g h i j", "x".repeat(65)]) assert.deepEqual([(await post("tasks", body, bad)).body.code], ["ask.body"], bad);
  assert.equal(instructions(m), 0);
  const ask = newAsk();
  const first = await post("tasks", body, ask);
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.equal(first.headers["X-Strom-Repeated"], undefined);
  const again = await post("tasks", body, ask);
  assert.deepEqual([again.status, again.body, again.headers["X-Strom-Repeated"]], [200, first.body, "1"]);
  assert.equal(instructions(m), 1, "written once");
  assert.deepEqual([(await post("tasks", { instruction: "Projít jiné" }, ask)).body.code], ["ask.other"]);
  assert.deepEqual([(await post("directions", body, ask)).body.code], ["ask.other"], "another path under it too");
  // two at once (the phone's page opened again while the first is under way)
  const both = newAsk();
  const two = await Promise.all([1, 2].map(() => phone.x("POST", "tasks", { instruction: "Projít obojí" }, undefined, { "x-strom-ask": both })));
  const taken = two.find((r) => r.status === 200);
  if (taken) {
    assert.deepEqual(two.map((r) => r.status), [200, 200]);
    assert.deepEqual(two[0]!.body, two[1]!.body);
    assert.equal(instructions(m), 2);
  }
  // refused: nothing kept, judged anew
  const refused = newAsk();
  assert.equal((await post("tasks", { instruction: "" }, refused)).status, 400);
  assert.equal((await post("tasks", { instruction: "" }, refused)).body.code !== "ask.other", true);
  // …kept where no agent of the research writes, for this device alone; begun and never ended: nobody knows, nothing done
  const dir = path.join(deviceAsksRoot(m.w.env), phone.id);
  const files = fs.readdirSync(dir).map((f) => path.join(dir, f));
  assert.ok(files.length >= 1);
  for (const f of files) {
    assert.equal(fs.statSync(f).mode & 0o777, 0o600);
    const kept = JSON.parse(fs.readFileSync(f, "utf8"));
    delete kept.answer;
    fs.writeFileSync(f, JSON.stringify(kept));
  }
  const before = instructions(m);
  const lost = await post("tasks", body, ask);
  assert.deepEqual([lost.status, lost.body.code], [409, "ask.unknown"]);
  assert.equal(instructions(m), before);
  // its changes undone as a whole: a task nobody worked on has none — refused as on the computer
  const id = first.body.task.id as string;
  assert.deepEqual([(await phone.x("GET", `tasks/${id}/undo`)).status], [200]);
  const undo = await post(`tasks/${id}/undo`, { confirm: true });
  assert.deepEqual([undo.status, /^task\.undo\./u.test(undo.body.code)], [409, true], JSON.stringify(undo.body));
});

test("a story approved on the phone: the whole text and its mark first, only the text that was read approved; a couple by both partners, a new version kept or taken; never by the bridge's address", opts, async (t) => {
  const m = await made(t, async (w) => {
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M", "--born", "1822"]); // P1
    await w.ok(["person", "add", "Žofie /Лхотак/", "--sex", "F"]); // P2
    await w.ok(["person", "add", "Jakub /Lhoták/", "--sex", "M"]); // P3: no story
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]); // F1
    await w.ok(["story", "set", "P1", "--title", "Kovář z Lhoty", "--text", "Vojtěch se narodil roku 1822.", "--fact", "E1"]);
    await w.ok(["story", "set", "F1", "--text", "Žili ve Lhotě.", "--fact", "E1"]);
  });
  const { post, phone, tree } = m;
  const story = (id: string) => tree().get<Person>(id)!.story!;
  const q = await post("device/story/P0001", { do: "final" });
  assert.equal(q.status, 200, JSON.stringify(q.body));
  assert.deepEqual([q.body.ask.who, q.body.ask.kind, q.body.ask.title, q.body.ask.text], ["Vojtěch Lhoták", "draft", "Kovář z Lhoty", "Vojtěch se narodil roku 1822."]);
  assert.match(q.body.rev, /^[0-9a-f]{16}$/u);
  assert.equal(story("P0001").status, "draft", "asked, nothing written");
  // written anew after the person read it: asked again, never approved unread
  await m.w.ok(["story", "set", "P1", "--title", "Kovář z Lhoty", "--text", "Vojtěch se narodil roku 1822 ve Lhotě.", "--fact", "E1"]);
  const changed = await post("device/story/P0001", { do: "final", rev: q.body.rev });
  assert.deepEqual([changed.status, changed.body.code], [409, "story.changed"]);
  assert.match(changed.body.text, /^Vyprávění o Vojtěch Lhoták se mezitím změnilo/u);
  assert.equal(story("P0001").status, "draft");
  const stale = await m.w.run(["story", "approve", "P1", `--expect=${q.body.rev}`, "--json"], PERSON);
  assert.deepEqual([stale.code === 0, stale.json.code], [false, "story.changed"], "judged under the tree's lock too");
  const now = (await post("device/story/p1", { do: "final" })).body;
  const ask = newAsk();
  const yes = await post("device/story/P0001", { do: "final", rev: now.rev }, ask);
  assert.deepEqual([yes.status, yes.body.done, yes.body.id, yes.body.status], [200, true, "P0001", "final"], JSON.stringify(yes.body));
  assert.equal(story("P0001").status, "final");
  assert.deepEqual((await post("device/story/P0001", { do: "final", rev: now.rev }, ask)).body, yes.body, "its answer lost: said again");
  assert.deepEqual([(await post("device/story/P0001", { do: "final" })).body.code], ["story.final"]);
  assert.deepEqual([(await post("device/story/P0001", { do: "keep" })).body.code], ["story.nonew"]);
  // the operation names the phone
  const ops = fs.readdirSync(path.join(m.w.cwd, "data", "ops"), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".jsonl")).flatMap((f) => fs.readFileSync(path.join(m.w.cwd, "data", "ops", f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
  assert.equal(ops.find((o) => o.op === "story.approve")?.via?.id, phone.id);
  // a new version beside the approved one: not taken, the approved one stays; then taken
  await m.w.ok(["story", "set", "P1", "--text", "Nová verze.", "--fact", "E1"]);
  const v = (await post("device/story/P0001", { do: "keep" })).body;
  assert.deepEqual([v.ask.kind, v.ask.text], ["version", "Nová verze."]);
  assert.equal((await post("device/story/P0001", { do: "keep", rev: v.rev })).status, 200);
  assert.deepEqual([story("P0001").text, story("P0001").draft], ["Vojtěch se narodil roku 1822 ve Lhotě.", undefined]);
  // a couple: one in the path, the other beside
  const couple = (await post("device/story/P0002", { do: "final", partner: "P0001" })).body;
  assert.equal(couple.ask.who, "Vojtěch Lhoták & Žofie Лхотак");
  assert.deepEqual([(await post("device/story/P0002", { do: "final", partner: "P0001", rev: couple.rev })).body.id], ["F0001"]);
  for (const [p, b, code] of [["P0003", { do: "final" }, "story.none"], ["P0099", { do: "final" }, "story.none"], ["P0001", { do: "yes" }, "story.body"], ["P0001", {}, "story.body"], ["T0001", { do: "final" }, "story.body"], ["P0001", { do: "final", rev: "1" }, "story.body"], ["F0001", { do: "final", partner: "P0001" }, "story.body"]] as const)
    assert.equal((await post(`device/story/${p}`, b)).body.code, code, `${p} ${JSON.stringify(b)}`);
  // the bridge's address is what any program here may know: no route of it approves a story
  for (const p of ["story/P0002", "device/story/P0002", "stories/P0002"]) {
    const said = await fetch(`${m.url}/${p}`, { method: "POST", headers: { Origin: m.origin }, body: JSON.stringify({ do: "final", rev: couple.rev }) });
    assert.ok(said.status >= 400, `${p}: ${said.status}`);
    await said.text();
  }
});

test("a hypothesis on the phone: a support, an objection and a new variant once each, opened again after its decision", opts, async (t) => {
  const m = await made(t, async (w) => {
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
    await w.ok(["hypothesis", "add", "Čí syn je Jan?", "--about", "P1", "--variant", "A: syn Václava", "--variant", "B: syn Jakuba"]);
  });
  const { post, tree } = m;
  const h = () => tree().get<Hypothesis>("H0001")!;
  const at = "device/hypothesis/H0001";
  assert.deepEqual([(await post(`${at}/argue`, { variant: "A", for: "kmotr" })).body.code], ["ask.body"]);
  const ask = newAsk();
  const pro = await post(`${at}/argue`, { variant: "a", for: "--reopen kmotr je Václav".normalize("NFD") }, ask);
  assert.deepEqual([pro.status, pro.body.hypothesis, pro.body.state], [200, "H0001", "open"], JSON.stringify(pro.body));
  assert.equal((await post(`${at}/argue`, { variant: "a", for: "--reopen kmotr je Václav".normalize("NFD") }, ask)).headers["X-Strom-Repeated"], "1");
  assert.deepEqual(h().variants[0]!.support, ["--reopen kmotr je Václav"], "once, its words as they are (NFC)");
  assert.equal((await post(`${at}/argue`, { variant: "B", against: "Jakub zemřel 1880" }, newAsk())).status, 200);
  assert.deepEqual(h().variants[1]!.against, ["Jakub zemřel 1880"]);
  const more = await post(`${at}/variant`, { claim: "D: сын Лхотака" }, newAsk());
  assert.deepEqual([more.status, more.body.variant], [200, "C"], JSON.stringify(more.body));
  assert.equal(h().variants[2]!.claim, "D: сын Лхотака", "the letter is strom's to give, the words the person's");
  for (const [p, b, status, code] of [
    ["argue", { variant: "A", for: "x", against: "y" }, 400, "device.body"],
    ["argue", { variant: "A" }, 400, "device.body"],
    ["argue", { variant: "Q", for: "x" }, 404, "hypothesis.no-variant"],
    ["argue", { variant: "A", for: "a\nb" }, 400, "device.body"],
    ["variant", { claim: "x".repeat(501) }, 400, "device.body"],
    ["variant", { claim: "x", links: [] }, 400, "device.body"],
    ["reopen", {}, 409, "hypothesis.reopen.open"],
    ["merge", {}, 404, "device.unknown-action"],
  ] as const) {
    const r = await post(`${at}/${p}`, b, newAsk());
    assert.deepEqual([r.status, r.body.code], [status, code], `${p} ${JSON.stringify(b)}`);
  }
  assert.equal((await post("device/hypothesis/H0099/reopen")).status, 404);
  assert.equal((await post(at, { variant: "A", decision: "kmotr" })).status, 200);
  assert.equal(h().state, "decided");
  assert.deepEqual([(await post(`${at}/argue`, { variant: "A", for: "x" }, newAsk())).status], [409], "decided: argued no more");
  const back = await post(`${at}/reopen`, { reason: "nový zápis" });
  assert.deepEqual([back.status, back.body.state], [200, "open"], JSON.stringify(back.body));
  assert.equal(h().state, "open");
});

test("carried to the bridge: a send's question with what it would change, a new line, its preview, a branch, a history, a file set aside — no folder of the computer nor a link said; consents, the seal, a signature, pairing and a taking over refused", opts, async (t) => {
  const m = await made(t, async (w) => {
    const file = path.join(w.dir, "send.ged");
    const people = ["Žofie /Lhotská/", "Ludmila /Lhotáková/".normalize("NFD"), "Ярослав /Лхотак/", "Jan /Lhota/", "Josef /Lhoták/"];
    fs.writeFileSync(file, ["0 HEAD", "1 SOUR STROM", "2 VERS 3.31.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8", ...people.flatMap((n, i) => [`0 @I${i + 1}@ INDI`, `1 NAME ${n}`, "1 SEX M", "1 BIRT", `2 DATE ${1850 + i}`, "2 PLAC Horní Lhota"]), "0 TRLR", ""].join("\n"));
    await w.ok(["config", "set", "sync.importAsk", "5", "--for-tree"]);
    await w.ok(["sync", file, "--apply", "--force"], PERSON);
  });
  const { post, phone, tree } = m;
  const input = tree().list<Input>("input").find((i) => (i as { sync?: unknown }).sync)!.id;
  const seen = await notBusy(() => phone.x("GET", `waiting/W-S-${input}/preview`));
  assert.deepEqual([seen.status, seen.body.persons], [200, 5], JSON.stringify(seen.body));
  const ask = newAsk();
  const yes = await post(`waiting/W-S-${input}`, { do: "import" }, ask);
  assert.deepEqual([yes.status, yes.body.answer], [200, "import"], JSON.stringify(yes.body));
  assert.deepEqual((await post(`waiting/W-S-${input}`, { do: "import" }, ask)).body, yes.body, "the lost answer said again");
  assert.deepEqual([(await post(`waiting/W-S-${input}`, { do: "import" })).body.code], ["waiting.none"]);
  assert.deepEqual([(await post("waiting/W-D", { do: "undo" })).body.code], ["ask.body"]);
  assert.deepEqual([(await post("waiting/W-D", { do: "keep" })).body.code, (await phone.x("GET", "waiting/W-D/preview")).body.code], ["waiting.none", "waiting.none"]);
  assert.deepEqual([(await post("waiting/W-N-I0001", { do: "keep" })).body.code], ["waiting.none"]);
  const line = { person: "P0001", direction: "ancestors" };
  assert.deepEqual([(await post("directions/preview", line)).body.ok], [true]);
  const made1 = await post("directions", line);
  assert.deepEqual([made1.status, made1.body.direction.id], [200, "G0001"], JSON.stringify(made1.body));
  assert.deepEqual([(await post("directions", line)).body.code], ["directions.exists"]);
  assert.deepEqual([(await post("directions/suggest/S-A-P0002", { do: "close" })).body.code], ["suggest.none"]);
  assert.deepEqual([(await post("offline/B-P0099", { mode: "last" })).body.code], ["offline.none"]);
  assert.deepEqual([(await post("books/aside", { file: "x.jpg", do: "discard" })).body.code], ["aside.unknown"]);
  const history = await post("history/place", { place: "L0001" });
  assert.doesNotMatch(JSON.stringify(history.body), /strom-research:\/\//u, JSON.stringify(history.body));
  assert.notEqual(history.body.code, "device.computer-only");

  // never from a device, the head of the research as it was
  const head = tree().list("task").length;
  for (const [p, b] of [["seal", {}], ["seal/adopt", {}], ["archives/sign", { key: "rucni.example", do: "start" }], ["allow/archive", {}], ["adopt", {}], ["transfer", {}], ["phone/pair", { mode: "app" }], ["offline", { mode: "never" }], ["experiments", { places: false }], ["review/run", {}], ["houses", { on: true }], ["houses/request", { house: "A0001", scope: { kind: "all" } }], ["handover/hand", {}], ["story/P0001", { do: "final" }]] as const)
    assert.deepEqual([(await post(p, b, newAsk())).body.code], ["device.computer-only"], p);
  for (const l of ["archive?tree=ID&host=rucni.example", "archive?tree=ID&host=rucni.example&do=sign", "story?tree=ID&person=P0001&do=final", "seal?tree=ID", "fixes?tree=ID", "runs?tree=ID&max=3"]) {
    const r = await post("device/agent", { link: `strom-research://${l.replace("ID", tree().config.id)}` });
    assert.ok(r.status === 403 || r.status === 400, `${l}: ${JSON.stringify(r.body)}`);
  }
  assert.equal(tree().list("task").length, head);
});

test("files of the phone: a page to read and one for a waiting task taken, sent again with its key answered as before; no page to read without the bridge's agent", opts, async (t) => {
  const m = await made(t, async (w) => {
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M", "--born", "1822"]);
    await w.ok(["task", "add", "Křest Vojtěcha Lhotáka", "--level", "locate", "--where", "Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    await w.ok(["task", "wait", "T0001", "--on", "Odpověď farního úřadu Lhota.", "--kind", "letter", "--to", "Farní úřad Lhota"]);
  });
  const { phone, tree } = m;
  const page = Buffer.from(`%PDF-1.4\n% strana ${crypto.randomUUID()}\n%%EOF\n`);
  const read = await phone.put(page, { meta: { "X-Strom-Read": "1", "X-Strom-Name": encodeURIComponent("křest.pdf".normalize("NFD")) } });
  assert.ok(read.status === 200 || read.status === 201, read.text);
  const letter = Buffer.from(`%PDF-1.4\n% dopis ${crypto.randomUUID()}\n%%EOF\n`);
  const meta = { "X-Strom-Task": "T0001", "X-Strom-Name": "dopis.pdf", "X-Strom-Ask": newAsk() };
  const first = await phone.put(letter, { meta });
  assert.ok(first.status === 200 || first.status === 201, first.text);
  await until("the task woken", () => tree().get<Task>("T0001")!.state === "open", { ms: 20_000 });
  const inputs = tree().list("input").length;
  const again = await phone.put(letter, { meta });
  assert.deepEqual([again.status, again.body, again.headers["X-Strom-Repeated"]], [first.status, first.body, "1"]);
  assert.equal(tree().list("input").length, inputs);
  assert.deepEqual([(await phone.put(page, { meta })).body.code], ["ask.other"]);
  assert.deepEqual([(await phone.put(page, { meta: { "X-Strom-Ask": "x" } })).body.code], ["ask.body"]);
});

test("a device without the bridge's agent: no page to read, and it is not told of it", opts, async (t) => {
  const { phone } = await made(t, async (w) => void (await w.ok(["person", "add", "Jan /Lhoták/"])), { STROM_DEVICE_NO_AGENT: "1" });
  const no = await phone.put(Buffer.from("%PDF-1.4 x"), { meta: { "X-Strom-Read": "1" } });
  assert.deepEqual([no.status, no.body.code, no.body.action], [403, "device.computer-only", "media.read"]);
  assert.equal((await notBusy(() => phone.x("GET", "status"))).body.device.actions.includes("media.read"), false);
});
