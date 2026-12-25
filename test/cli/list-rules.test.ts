// Lists of the Strom app that keep themselves up to date by a rule, of people, of houses and of the material (spec 202
// K1.6): the research holds the rule to the letter — with a condition it does not know, and one the app that sent it
// could not read (customUnknown) — and gives it back so; an agent reads what is on the list as of a fixed one; what the
// app works out anew comes with the list's old time (its _UPD), is taken from the app's newest send, and is never a
// change, a task or a conflict; nobody but the rule puts anything on it. The sends are the app's own exporter's
// (test/fixtures/lists/make-rules.ts).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { appModule } from "../strom-app-src.ts";
import { parseGedcomText, type GedNode } from "../../src/gedcom/parse.ts";
import { APP_LISTS_FILE, type AppItem } from "../../src/core/apprecords.ts";
import { STROM_APP_BETA_URL, STROM_APP_URL } from "../../src/core/stromapp.ts";

const hasTar = spawnSync("tar", ["--version"]).status === 0;
const opts = { skip: !hasGit || !hasTar, timeout: 240_000 };
const PERSON = { env: { STROM_FOR_APP: "1" } };
const AGENT = { env: { CLAUDECODE: "1" } };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "lists");
const FIRST = path.join(fixtures, "rules.ged");
const MOVED = path.join(fixtures, "rules-moved.ged");
const [HOUSES, PEOPLE, MEDIA, FROZEN] = ["pl-domy-sam", "pl-zili", "pl-fotky-sam", "pl-domy-pevny"];

/** The research of strom 1.46.0 the sends were made of. */
function research(env: Record<string, string>): World {
  const w = new World();
  const r = spawnSync("tar", ["-xzf", path.join(fixtures, "1.46.0.tar.gz"), "-C", w.dir]);
  assert.equal(r.status, 0, String(r.stderr));
  const home = path.join(w.dir, "home");
  Object.assign(w.env, { HOME: home, USERPROFILE: home, STROM_CONFIG_DIR: path.join(w.dir, "config") }, env);
  const file = path.join(w.dir, "config", "config.json");
  fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), home: w.home }, null, 2));
  w.cwd = w.treeDir("Lhotákovi");
  return w;
}

/** A test over that research, on a fixed clock (after the research's own writes and the lists' times). */
const on = (name: string, o: object, run: (w: World) => Promise<void>) =>
  test(name, { ...opts, ...o }, async () => {
    const clock = fixedClock(new Date(2026, 11, 26, 12, 0, 0).getTime());
    const w = research(clock.env);
    try {
      await run(w);
    } finally {
      clock.stop();
      w.cleanup();
    }
  });

type Said = { id: string; upd: string; data: any };
/** The lists a file carries, as they are written in it. */
const carried = (text: string): Said[] =>
  parseGedcomText(text).records.filter((r) => r.tag === "_STROM_LIST").map((r) => {
    const of = (tag: string): GedNode | undefined => r.children.find((c) => c.tag === tag);
    const d = of("_DATA");
    return { id: of("_STROM_ID")!.value, upd: of("_UPD")!.value, data: d ? JSON.parse(d.raw ?? d.value) : undefined };
  });
/** The same as the research keeps it: its people by their IDs (the file's @I1@ is P0001, and so on). */
const ours = (l: Said): Said => JSON.parse(JSON.stringify(l).replace(/"@I(\d)@"/gu, '"@P000$1@"'));
const listsText = (w: World) => fs.readFileSync(path.join(w.cwd, ...APP_LISTS_FILE.split("/")), "utf8");
const kept = (w: World, id: string): AppItem => (JSON.parse(listsText(w)).items as AppItem[]).find((x) => x.id === id)!;
const sentOf = (file: string, id: string): Said => ours(carried(fs.readFileSync(file, "utf8")).find((l) => l.id === id)!);
/** A send with one list of it another. */
function changed(w: World, from: string, id: string, change: (l: Said) => void): string {
  const lines = fs.readFileSync(from, "utf8").split(/\r?\n/u);
  const at = lines.indexOf(`1 _STROM_ID ${id}`);
  assert.ok(at > 0, id);
  let end = at;
  while (!lines[end]!.startsWith("0 ")) end++;
  const l = carried(lines.join("\n")).find((x) => x.id === id)!;
  change(l);
  lines.splice(at, end - at, `1 _STROM_ID ${id}`, `1 _UPD ${l.upd}`, `1 _DATA ${JSON.stringify(l.data)}`);
  const file = path.join(w.dir, `send-${fs.readdirSync(w.dir).length}.ged`);
  fs.writeFileSync(file, lines.join("\n"));
  return file;
}
/** The records of the research that a false change would add to: its tasks, conflicts and what the app sent. */
const records = (w: World) => ["tasks", "conflicts", "inputs"].map((d) => (fs.existsSync(path.join(w.cwd, "data", d)) ? fs.readdirSync(path.join(w.cwd, "data", d)).sort() : []));
async function forApp(w: World): Promise<Said[]> {
  const out = path.join(w.dir, "for-app.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--out", out], { env: { STROM_APP_VERSION: "3.42.0", STROM_APP_URL } });
  return carried(fs.readFileSync(out, "utf8"));
}

on("spec 202 K1.6: automatic lists of houses, people and the material are held and given back with their rule to the letter, a condition nobody here knows too; the same send again changes nothing", {}, async (w) => {
  await w.ok(["sync", FIRST, "--apply"], PERSON);
  const back = await forApp(w);
  for (const id of [HOUSES, PEOPLE, MEDIA, FROZEN]) {
    const sent = sentOf(FIRST, id);
    assert.deepEqual([kept(w, id).upd, kept(w, id).data], [sent.upd, sent.data], id);
    assert.deepEqual(back.find((l) => l.id === id), sent, `${id}: given back`);
  }
  assert.equal(kept(w, PEOPLE).data!.custom !== undefined && (kept(w, PEOPLE).data as any).custom.root.items[0].c, "livedInHouseList");
  assert.deepEqual((kept(w, MEDIA).data as any).customUnknown.root.items, [{ t: "cond", c: "mNewer", p: { "klíč": "@@nikdo@ é漢", person: "@P0001@", deep: [{ n: 1.5, none: null }] } }]);
  // an app older than the condition holds the rule aside (customUnknown): held and given back so as well
  const aside = changed(w, FIRST, PEOPLE, (l) => {
    const { custom, ...rest } = l.data;
    l.upd = "2026-12-25T11:00:00.000Z";
    l.data = { ...rest, customUnknown: custom, updated: l.upd };
  });
  await w.ok(["sync", aside, "--apply"], PERSON);
  assert.deepEqual((await forApp(w)).find((l) => l.id === PEOPLE), sentOf(aside, PEOPLE));
  assert.equal((await w.ok(["list", "show", PEOPLE, "--json"])).json.list.kind, "auto");
  // the same again: no change
  const before = [listsText(w), records(w)];
  assert.deepEqual((await w.ok(["sync", aside, "--json"])).json.changes, []);
  await w.ok(["sync", aside, "--apply"], PERSON);
  assert.deepEqual([listsText(w), records(w)], before);
  // the app's own reader has the rule back from what strom gives, whole
  const app = await appModule<{ sanitizePersonList(raw: unknown): any }>("person-lists-data.ts");
  if (app)
    for (const id of [PEOPLE, HOUSES]) {
      const read = app.sanitizePersonList((await forApp(w)).find((l) => l.id === id)!.data);
      assert.deepEqual([read.custom, read.customUnknown], [sentOf(FIRST, id).data.custom, undefined], id);
    }
});

on("spec 202 K1.6: what the app works out anew (the same _UPD) is what an agent reads, as of a fixed list — and only that: no change, task or conflict, the rule and the time as they were", {}, async (w) => {
  await w.ok(["sync", FIRST, "--apply"], PERSON);
  const row = async (id: string) => ((await w.ok(["list", "ls", "--json"])).json.lists as any[]).find((l) => l.id === id);
  assert.deepEqual([(await row(HOUSES)).of, (await row(HOUSES)).kind, (await row(HOUSES)).count, (await row(PEOPLE)).kind, (await row(PEOPLE)).count], ["houses", "auto", 1, "auto", 1]);
  // Bohumil given a house in the app: one change of his, the lists none
  const plan = (await w.ok(["sync", MOVED, "--json"])).json.changes as any[];
  assert.ok(plan.length > 0 && plan.every((c) => c.person === "P0003"), JSON.stringify(plan));
  await w.ok(["sync", MOVED, "--apply"], PERSON);
  for (const id of [HOUSES, PEOPLE, MEDIA, FROZEN]) assert.deepEqual([kept(w, id).upd, kept(w, id).data], [sentOf(MOVED, id).upd, sentOf(MOVED, id).data], id);
  assert.equal(kept(w, HOUSES).upd, sentOf(FIRST, HOUSES).upd);
  const houses = (await w.ok(["list", "show", HOUSES, "--json"])).json;
  assert.deepEqual(houses.houses.map((h: any) => [h.house, h.name, h.known]), [["belokamen|3", "Bělokamen čp.\u00a03", true], ["dolni lhota|16", "Dolní Lhota čp.\u00a016", true]]);
  assert.deepEqual((await w.ok(["list", "show", PEOPLE, "--json"])).json.persons.map((p: any) => p.id), ["P0001", "P0003"]);
  assert.match((await w.ok(["list", "show", PEOPLE], AGENT)).out, /automatic \(its rule chooses the people: only read\), 2 people\n(?:.*\n)*?P0003 +Bohumil Lhoták/u);

  // the content alone (the rest of the send as the research has it): nothing of the research is a change
  const had = records(w);
  const alone = changed(w, MOVED, HOUSES, (l) => l.data.houses.reverse());
  const text = listsText(w);
  assert.deepEqual((await w.ok(["sync", alone, "--json"])).json.changes, []);
  assert.equal(listsText(w), text, "looked at only: nothing written");
  await w.ok(["sync", alone, "--apply"], PERSON);
  assert.deepEqual(kept(w, HOUSES).data!.houses, sentOf(alone, HOUSES).data.houses);
  assert.deepEqual(records(w), had);
  await w.ok(["check"]);
  // the same time, but the rule or a fixed list another: as ever, the one kept stays
  const now = listsText(w);
  for (const [id, change] of [[HOUSES, (l: Said) => ((l.data.custom.root.op = "any"), (l.data.houses = []))], [FROZEN, (l: Said) => (l.data.houses = [])]] as [string, (l: Said) => void][]) {
    await w.ok(["sync", changed(w, alone, id, change), "--apply"], PERSON);
    assert.equal(listsText(w), now, id);
  }
});

on("spec 202: nobody puts anything on an automatic list nor takes it off — of people list.auto, of houses and the material list.kind, the agent and the person alike; nothing written", {}, async (w) => {
  await w.ok(["sync", FIRST, "--apply"], PERSON);
  const before = [listsText(w), records(w)];
  for (const [list, code] of [[PEOPLE, "list.auto"], [HOUSES, "list.kind"], [MEDIA, "list.kind"]] as const)
    for (const who of [AGENT, PERSON])
      for (const args of [["add", list, "P0002", "--why", "bydlel tam"], ["remove", list, "P0001"], ["note", list, "P0001", "Лхотак"], ["describe", list, "--text", "Domy Lhotáků"], ["task", list, "--request", "domy z Lhoty"]]) {
        const r = await w.run(["list", ...args, "--json"], who);
        assert.notEqual(r.code, 0, `${args.join(" ")}: ${r.out}`);
        assert.equal(r.json.code, who === AGENT && args[0] === "task" ? "list.session" : code, `${args.join(" ")}: ${r.out}`);
      }
  assert.deepEqual([listsText(w), records(w)], before);
});

on("spec 202: a list the person made automatic while an agent put people on it: the app's version as it is, no row of the agent's; its task's brief reads who is on it and has nothing put there", {}, async (w) => {
  const task = (kept(w, "pl-ukol").data!.request as { task: string }).task;
  await w.ok(["list", "add", "pl-ukol", "P0001", "--why", "šil", "--source", "S0002"], AGENT);
  assert.ok((kept(w, "pl-ukol").data!.proposed as unknown[]).length > 0);
  const upd = new Date(Date.now() + 60_000).toISOString();
  const file = changed(w, FIRST, "pl-ukol", (l) => {
    const { proposed: _p, personNotes: _n, ...rest } = l.data;
    l.upd = upd;
    l.data = { ...rest, personIds: ["@I3@"], updated: upd, custom: sentOf(FIRST, PEOPLE).data.custom };
  });
  await w.ok(["sync", file, "--apply"], PERSON);
  assert.deepEqual([kept(w, "pl-ukol").upd, kept(w, "pl-ukol").data], [upd, sentOf(file, "pl-ukol").data]);
  // worked out anew later, with the same time
  await w.ok(["sync", changed(w, file, "pl-ukol", (l) => (l.data.personIds = ["@I3@", "@I4@"])), "--apply"], PERSON);
  assert.deepEqual(kept(w, "pl-ukol").data!.personIds, ["@P0003@", "@P0004@"]);
  const brief = (await w.ok(["session", "start", task])).out;
  assert.match(brief, /The list keeps itself up to date \(its rule\): nothing to put on it/u);
  assert.match(brief, /On the list now \(2\)[^\n]*\n- P0003 Bohumil Lhoták[^\n]*\n- P0004 Ostrožka Lhotecká/u);
  assert.equal((await w.run(["list", "add", "pl-ukol", "P0001", "--why", "šil", "--json"], AGENT)).json.code, "list.auto");
});

const ask = (url: string, body: string): Promise<{ status: number; body: any }> =>
  new Promise((resolve, reject) => {
    const req = http.request(`${url}/sync?app=3.42.0`, { agent: false, method: "POST", headers: { Origin: "https://beta.stromapp.info", "Content-Type": "text/plain; charset=utf-8" } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    req.end(body);
  });

on("spec 202, the bridge: what is on an automatic list is taken from the app's newest send — not from another device that has not loaded that send, nor from a window that stands on an earlier one", { skip: opts.skip || process.platform === "win32" }, async (w) => {
  w.env.STROM_APP_URL = STROM_APP_BETA_URL;
  const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    const send = async (file: string, tree: string, more: string[] = []) => {
      const text = fs.readFileSync(file, "utf8").replace(/^(1 _STROM_HEAD .*)$/mu, [`$1`, `1 _STROM_APP_TREE ${tree}`, ...more].join("\n"));
      const r = await ask(url, text);
      assert.equal(r.status, 200, JSON.stringify(r.body));
    };
    const count = () => (kept(w, HOUSES).data!.houses as unknown[]).length;
    await send(FIRST, "tree-mac-1");
    assert.equal(count(), 1);
    await send(MOVED, "tree-mac-1");
    assert.equal(count(), 2);
    await send(FIRST, "tree-phone-2");
    assert.equal(count(), 2, "a device given the research before that send");
    await send(FIRST, "tree-mac-1", ["1 _STROM_SINCE R20261225100000000-0000", "1 _STROM_BASE unsure"]);
    assert.equal(count(), 2, "an older window");
    await send(changed(w, MOVED, HOUSES, (l) => l.data.houses.pop()), "tree-mac-1");
    assert.equal(count(), 1, "the newest send of the same tree");
  } finally {
    await w.run(["live", "stop"]);
  }
});
