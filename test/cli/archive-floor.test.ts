// A level strom keeps of an archive stricter than strom's own list of its terms (core/floor.ts): a downloader or a
// research's record of the archive read the terms so once, and strom keeps the strictest level it saw (its floor) —
// only the person makes it milder. Said by strom doctor, strom run and strom allow archive (since when, why, what the
// list says, who decides); asked once in What waits and in the Strom app where nothing else holds it, answered by the
// person alone — kept, or as the archive's terms say, never milder than them; after a milder level only the tasks it
// really opens come back. Nothing new is written: an older strom reads the settings as before. The answers of a person
// are simulated only in each test's own settings; no request leaves this computer.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, fakeConnector, hasGit, pluginDir, readJsonFile } from "../helpers.ts";
import { humanClock } from "../../src/cli/human.ts";
import { testHooks } from "../../src/core/net.ts";
import { archiveLevel, archivesFile, grantWay, setFloor, updateArchives } from "../../src/core/terms.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { floorWhat, holdText } from "../../src/core/floor.ts";

const opts = { skip: !hasGit };
let ahead = 0;
testHooks.now = () => Date.now() + ahead;
testHooks.sleep = async (ms) => {
  ahead += ms;
};
// The days said ("od 13. 11.", "ověřeno 14. 11.") on a fixed day of the same year, whatever year the test runs in.
humanClock.now = () => Date.UTC(2026, 10, 20, 10, 0);
after(() => {
  testHooks.sleep = undefined;
  testHooks.now = undefined;
  humanClock.now = undefined;
});

const BOOK = "https://www.mza.cz/actapublica/matrika/detail/1";
const AGENT = { CLAUDECODE: "1" };
type Rec = { floor?: string; floorBy?: string; floorAt?: string; floorConnector?: string; way?: string };
const store = (w: World) => readJsonFile(archivesFile(w.env)) as { archives: Record<string, Rec>; pending: unknown[] };
const rec = (w: World, host = "www.mza.cz") => store(w).archives[host] ?? {};
const shared = (w: World) => path.join(w.home, "shared");
const agentScript = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");
/** What waits in the research as the Strom app and the menu get it: the archives' items. */
const items = (w: World) => waitingFor(Tree.open(w.cwd, w.env), { shared: shared(w), stories: false }).filter((x) => x.item.kind === "permission").map((x) => ({ id: x.item.id, host: x.item.host, question: !!x.question, tasks: x.item.tasks }));
type Check = { allow: boolean; route?: string; level?: string; reason: string };
const check = async (w: World, url: string) => JSON.parse((await w.run(["net", "web", "--check", url, "--browser", "--json"], { env: { STROM_TEST_HUMAN_PACE_MS: "1000" } })).out) as Check;
/** Claude in Chrome's navigate as the hook gets it before the tool runs. */
async function navigate(w: World, url: string, use: string) {
  const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: "mcp__claude-in-chrome__navigate", tool_input: { url, tabId: 7 }, tool_use_id: use });
  const r = await w.run(["net", "web", "--hook"], { stdin, env: { ...AGENT, STROM_TEST_HUMAN_PACE_MS: "1000" } });
  assert.equal(r.code, 0, r.err);
  const out = r.out.trim();
  return out ? ((JSON.parse(out) as { hookSpecificOutput: { permissionDecision?: string } }).hookSpecificOutput.permissionDecision ?? "allow") : "allow";
}

/** The agent's browser strom keeps: the Claude in Chrome extension in a profile of this computer's Chrome. */
function extension(w: World): void {
  const home = w.env.HOME!;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

/** A floor written as an older strom wrote it (a research's record of the archive read "by hand" once). */
function floor(w: World, host: string, r: Rec): void {
  const s = fs.existsSync(archivesFile(w.env)) ? store(w) : { archives: {}, pending: [] };
  s.archives[host] = { ...(s.archives[host] ?? {}), ...r };
  fs.mkdirSync(path.dirname(archivesFile(w.env)), { recursive: true });
  fs.writeFileSync(archivesFile(w.env), JSON.stringify(s, null, 2) + "\n");
}

/**
 * The reporter's state (K045): a research with a book of the Moravian Land Archives (strom's list: restricted, only
 * through a person's browser), the person's permission "through the browser", and a floor "by hand" strom kept of
 * www.mza.cz since 13 November with no downloader named — a task waiting for two images of the book.
 */
async function reporter(): Promise<World> {
  const w = new World();
  await w.ready("reporter", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", BOOK]); // B1
    await w.ok(["task", "add", "Křest Jan", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    await w.ok(["task", "wait", "T1", "--images", "B1:1-2", "--on", "snímky 1–2 knihy narozených"]);
    assert.ok(grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" }));
    floor(w, "www.mza.cz", { floor: "manual", floorBy: "strom", floorAt: "2026-11-13T20:47:14.000Z" });
  });
  return w;
}

test("the reporter's state said: strom doctor warns, strom run says it once, strom allow archive shows since when, why, what strom's list says and who decides", opts, async () => {
  const w = await reporter();
  try {
    const doc = await w.run(["doctor"]);
    assert.match(doc.out, /! +archivy držené přísněji +Moravský zemský archiv \(Acta Publica\) \(www\.mza\.cz\): strom drží „snímky jen ručně“ od 13\. 11\. – tak to tehdy uvedl záznam archivu ve výzkumu nebo stahovač\. Podmínky archivu podle seznamu stromu \(ověřeno 14\. 11\.\): archiv pouští automatické nástroje jen přes prohlížeč člověka/);
    assert.match(doc.out, /→ Rozhoduje jen člověk: Co čeká, nebo strom allow archive www\.mza\.cz --level restricted \(podle podmínek\) · --keep/);
    const json = (await w.run(["doctor", "--json"])).json.checks.find((c: { name: string }) => c.name === "floor");
    assert.equal(json.status, "warn");
    // the agent's listing: the floor, its source, the list, the command
    const list = await w.ok(["allow", "archive"]);
    assert.match(list.out, /www\.mza\.cz +images through the browser on this computer +level ≥ manual \(strom 2026-11-13\)/);
    assert.match(list.out, /www\.mza\.cz: strom keeps manual since 2026-11-13 \(a research's record of the archive \(strom repo\) or the terms then\) — strom's list of its terms \(checked 2026-11-14\): restricted, only through a person's browser; the person decides \(What waits\): strom allow archive www\.mza\.cz --level restricted \(as its terms\) or --keep/);
    const floors = (await w.ok(["allow", "archive", "--json"])).json.floors;
    assert.deepEqual(floors.map((f: Record<string, unknown>) => [f.host, f.floor, f.by, f.list, f.browserOnly, f.ask]), [["www.mza.cz", "manual", "strom", "restricted", true, true]]);
    // strom run: one line before the agent starts, nothing changed
    await w.ok(["task", "add", "Úmrtí Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2: work for the run
    const run = await w.run(["run", "--agent", "script"], { env: { STROM_RUNNER_SCRIPT: agentScript, AGENT_MODE: "nothing" } });
    const lines = run.out.split("\n").filter((l) => l.includes("www.mza.cz") && l.includes("13. 11."));
    assert.equal(lines.length, 1, run.out + run.err);
    assert.match(lines[0]!, /^· Moravský zemský archiv \(Acta Publica\) \(www\.mza\.cz\): strom drží „snímky jen ručně“ od 13\. 11\..*Rozhoduje jen člověk/);
    assert.equal(rec(w).floor, "manual", "said only");
    assert.equal(rec(w).floorBy, "strom");
  } finally {
    w.cleanup();
  }
});

test("What waits and the Strom app ask once; an agent cannot answer (exit 4, nothing written); \"as its terms\" in the menu: restricted, the person's — strom run's level and the Chrome hook agree, nothing asked again", opts, async () => {
  const w = await reporter();
  try {
    // the item the app shows: an archive's, its host, no question kept (computed), the tasks on it
    assert.deepEqual(items(w), [{ id: "floor:www.mza.cz", host: "www.mza.cz", question: false, tasks: ["T0001"] }]);
    // 1219: the line under the item says only what its own line does not (since when, why, when checked)
    const item = waitingFor(Tree.open(w.cwd, w.env), { shared: shared(w), stories: false }).find((x) => x.item.kind === "permission")!.item;
    assert.match(String(item.what), /^Moravský zemský archiv \(Acta Publica\) \(www\.mza\.cz\): strom drží „snímky jen ručně“/);
    assert.equal(item.on, "od 13. 11. – tak to tehdy uvedl záznam archivu ve výzkumu nebo stahovač · podmínky ověřeny 14. 11.");
    const status = (await w.ok(["status", "--json"])).json.archiveQuestions;
    assert.deepEqual(status.map((q: Record<string, unknown>) => [q.kind, q.id, q.host]), [["permission", "floor:www.mza.cz", "www.mza.cz"]]);
    // before: by hand — the agent's browser kept off, as strom run keeps it
    assert.equal((await check(w, BOOK)).allow, false);
    assert.equal(await navigate(w, BOOK, "n1"), "deny");
    // an agent never answers it
    const before = fs.readFileSync(archivesFile(w.env), "utf8");
    for (const args of [["allow", "archive", "www.mza.cz", "--level", "restricted"], ["allow", "archive", "www.mza.cz", "--keep"]]) {
      const r = await w.run(args, { env: AGENT });
      assert.equal(r.code, 4, `${args.join(" ")}: ${r.out}${r.err}`);
    }
    assert.equal(fs.readFileSync(archivesFile(w.env), "utf8"), before, "nothing written");
    // the app's "Answer": its link opens the question in the person's terminal; 0 changes nothing
    const id = Tree.open(w.cwd, w.env).config.id;
    const link = await w.run(["link", "open", `strom-research://archive?tree=${id}&host=www.mza.cz`], { tty: true, answers: ["0", ""] });
    assert.match(link.out, /Moravský zemský archiv \(Acta Publica\) – co platí\?\n {2}\[1\] {2}Ponechat „snímky jen ručně“ – už se neptat\n {2}\[2\] {2}Podle podmínek archivu: archiv pouští automatické nástroje jen přes prohlížeč člověka[^\n]*\n\n {2}\[0\] {2}Zpět – nic se nemění/);
    assert.equal(fs.readFileSync(archivesFile(w.env), "utf8"), before, "0: nothing changed");
    // the person in What waits: 3 · 1 the archive (its one question) · 2 as its terms
    const menu = await w.run([], { tty: true, answers: ["3", "1", "2", "0", "0", "0", "0"] });
    assert.match(menu.out, /✓ Moravský zemský archiv \(Acta Publica\): podle podmínek archivu – archiv pouští automatické nástroje jen přes prohlížeč člověka/);
    assert.deepEqual([rec(w).floor, rec(w).floorBy, rec(w).way], ["restricted", "person", "browser"]);
    // strom run's level (no downloader) and the Chrome hook agree now: through the person's browser
    const now = await check(w, BOOK);
    assert.deepEqual([now.allow, now.route], [true, "browser"]);
    assert.equal(await navigate(w, BOOK, "n2"), "allow");
    // never milder than the terms: its census records stay by its help only
    assert.equal((await check(w, "https://www.mza.cz/scitacioperaty/digisada/detail/1")).allow, false);
    // asked no more, said no more
    assert.deepEqual(items(w), []);
    assert.doesNotMatch((await w.run(["doctor"])).out, /archivy držené přísněji/);
    assert.equal((await w.ok(["allow", "archive", "--json"])).json.floors, undefined);
  } finally {
    w.cleanup();
  }
});

test("\"keep\": the person's level then — not asked again, still by hand; said in the listing as the person's", opts, async () => {
  const w = await reporter();
  try {
    const r = await w.run(["allow", "archive", "www.mza.cz", "--keep"], { tty: true });
    assert.equal(r.code, 0, r.out + r.err);
    assert.deepEqual([rec(w).floor, rec(w).floorBy], ["manual", "person"]);
    assert.deepEqual(items(w), [], "not asked again");
    assert.doesNotMatch((await w.run(["doctor"])).out, /archivy držené přísněji/);
    assert.equal((await check(w, BOOK)).allow, false, "still by hand");
    const floors = (await w.ok(["allow", "archive", "--json"])).json.floors;
    assert.deepEqual(floors.map((f: Record<string, unknown>) => [f.host, f.by, f.ask]), [["www.mza.cz", "person", false]]);
    assert.match((await w.ok(["allow", "archive"])).out, /www\.mza\.cz: strom keeps manual since \d{4}-\d\d-\d\d \(the person\)[^\n]*milder only by the person: strom allow archive www\.mza\.cz --level restricted/);
    // the menu's answer the same way: nothing waits
    const menu = await w.run([], { tty: true, answers: ["0"] });
    assert.doesNotMatch(menu.out, /Co čeká +2/);
  } finally {
    w.cleanup();
  }
});

test("no question: a floor of the person's or an agent's (of an archive whose terms are not known too), no automated access at all, one a downloader that is no more here read, a host only a test's extra list knows", opts, async () => {
  const w = await reporter();
  try {
    const extra = path.join(w.dir, "archives-extra.json");
    fs.writeFileSync(extra, JSON.stringify({ archives: [{ host: "extra.example.org", name: "Extra", level: "restricted" }] }));
    w.env.STROM_ARCHIVES_FILE = extra;
    floor(w, "www.mza.cz", { floor: "manual", floorBy: "person" });
    floor(w, "portal.nacr.cz", { floor: "manual", floorBy: "agent", floorAt: "2026-11-01T10:00:00.000Z" });
    floor(w, "archive.example.org", { floor: "forbidden", floorBy: "strom", floorAt: "2026-11-01T10:00:00.000Z", floorConnector: "lhota" });
    floor(w, "zakaz.example.org", { floor: "forbidden", floorBy: "strom", floorAt: "2026-11-01T10:00:00.000Z" });
    floor(w, "digital.martin-opitz-bibliothek.de", { floor: "manual", floorBy: "person", floorAt: "2026-11-01T10:00:00.000Z" });
    floor(w, "extra.example.org", { floor: "manual", floorBy: "strom", floorAt: "2026-11-01T10:00:00.000Z" });
    assert.deepEqual(items(w), []);
    // (what a downloader read that is no more here: no mistake to warn of; the listing says it, with no way to lift it)
    assert.doesNotMatch((await w.run(["doctor"])).out, /archivy držené přísněji/);
    assert.match((await w.ok(["allow", "archive"])).out, /archive\.example\.org: strom keeps forbidden since 2026-11-01 \(connector lhota's reading\)[^\n]*lhota is no more here/);
    assert.match((await w.ok(["allow", "archive"])).out, /zakaz\.example\.org: strom keeps forbidden [^\n]*no automated access: it stays so$/m);
    // the listing says the person's and the agent's floors of listed archives as they are
    const floors = (await w.ok(["allow", "archive", "--json"])).json.floors as { host: string; by: string; ask: boolean }[];
    assert.deepEqual(floors.map((f) => [f.host, f.by, f.ask]), [["archive.example.org", "strom", false], ["digital.martin-opitz-bibliothek.de", "person", false], ["portal.nacr.cz", "agent", false], ["www.mza.cz", "person", false], ["zakaz.example.org", "strom", false]]);
  } finally {
    w.cleanup();
  }
});

test("an archive that moved: \"by hand\" said at its old address is forgotten with its new one's --revoke", opts, async () => {
  const w = await reporter();
  try {
    await fakeConnector(w, "portal", "", { automation: "allowed" });
    const file = path.join(pluginDir(w, "portal"), "connector.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["archiv.gov.cz"] }));
    updateArchives(w.env, (s) => void (s.archives["portal.nacr.cz"] = { way: "manual", at: "2026-11-01T10:00:00.000Z", by: "app" }));
    const permission = () => archiveLevel(w.env, { url: "https://archiv.gov.cz/", readOnly: true }).permission;
    assert.equal(permission(), "manual");
    await w.ok(["allow", "archive", "archiv.gov.cz", "--revoke"], { tty: true });
    assert.equal(permission(), undefined);
  } finally {
    w.cleanup();
  }
});

test("held by a downloader or by the research's record of the archive: no question (lowering the floor would change nothing) — said what holds it; strom allow archive --level names the real source", opts, async () => {
  const w = await reporter();
  try {
    // the research's record of the archive, written "by hand" by an agent
    await w.ok(["repo", "add", "Moravský zemský archiv", "--country", "CZ", "--url", "https://www.mza.cz/actapublica", "--automation", "manual"]); // R0001
    assert.deepEqual(items(w), []);
    const doc = (await w.run(["doctor"])).out;
    assert.match(doc, /archivy držené přísněji[^\n]*www\.mza\.cz[^\n]*→ Drží to ještě: záznam archivu ve výzkumu R0001/);
    assert.match((await w.ok(["allow", "archive"])).out, /www\.mza\.cz: strom keeps manual since 2026-11-13 [^\n]*still held by the research's archive R0001 \(Moravský zemský archiv\) \(strom repo show R0001\)/);
    // the person makes it milder: what still holds it, named — and what strom run takes
    const r = await w.run(["allow", "archive", "www.mza.cz", "--level", "restricted"], { tty: true });
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /it stays manual: [^\n]*R0001/);
    assert.doesNotMatch(r.out, /strom's known terms of the archive/);
    // a downloader on the host that reads it by hand: named by its name
    await w.ok(["repo", "edit", "R0001", "--automation", "unknown"], { tty: true });
    await fakeConnector(w, "mzaruc", "", { automation: "manual" });
    const file = path.join(pluginDir(w, "mzaruc"), "connector.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["www.mza.cz"] }));
    floor(w, "www.mza.cz", { floor: "manual", floorBy: "strom", floorAt: "2026-11-13T20:47:14.000Z", floorConnector: "mzaruc" });
    assert.deepEqual(items(w), []);
    assert.match((await w.ok(["allow", "archive"])).out, /www\.mza\.cz: strom keeps manual since 2026-11-13 \(connector mzaruc's reading\)[^\n]*still held by connector mzaruc/);
    const again = await w.run(["allow", "archive", "www.mza.cz", "--level", "restricted"], { tty: true });
    assert.match(again.out, /it stays manual: mzaruc/);
    assert.match(again.out, /strom connector show mzaruc/);
  } finally {
    w.cleanup();
  }
});

test("only what the milder level opens comes back: without the agent's browser the task stays put aside until it has one; with it the task goes back to the queue — a check of a site never", opts, async () => {
  for (const ready of [false, true]) {
    const w = await reporter();
    try {
      if (ready) extension(w);
      await w.ok(["task", "add", "Ověřit stránku", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2
      await w.ok(["search", "add", "Kniha zemřelých", "--method", "web", "--result", "inconclusive", "--task", "T2", "--note", "www.mza.cz: the page did not show the book"]);
      await w.ok(["task", "wait", "T2", "--check", "https://www.mza.cz/actapublica/matrika/detail/2", "--on", "ověřit stránku"]);
      const r = await w.run(["allow", "archive", "www.mza.cz", "--level", "restricted"], { tty: true });
      assert.equal(r.code, 0, r.out + r.err);
      const state = async (id: string) => (await w.ok(["task", "show", id, "--json"])).json.task.state as string;
      assert.equal(await state("T1"), ready ? "open" : "parked", `browser ready ${ready}: ${r.out}`);
      assert.equal(await state("T2"), "waiting", "a check waits for the person's own answer");
      if (ready) assert.match(r.out, /T0001/);
      else assert.doesNotMatch(r.out, /T0001/);
    } finally {
      w.cleanup();
    }
  }
});

test("settings of archives that cannot be read: no question, neither --level nor --keep writes a byte, and strom doctor they point to names the file", opts, async () => {
  const w = await reporter();
  try {
    const file = archivesFile(w.env);
    const broken = fs.readFileSync(file, "utf8").slice(0, -20);
    fs.writeFileSync(file, broken);
    assert.deepEqual(items(w), []);
    for (const args of [["allow", "archive", "www.mza.cz", "--level", "restricted"], ["allow", "archive", "www.mza.cz", "--keep"]]) {
      const r = await w.run(args, { tty: true });
      assert.notEqual(r.code, 0, `${args.join(" ")}: ${r.out}${r.err}`);
      assert.equal(fs.readFileSync(file, "utf8"), broken, args.join(" "));
      assert.match(r.err + r.out, /strom doctor/);
    }
    // where the refusal points: strom doctor names the file that cannot be read, and changes nothing
    const doc = await w.run(["doctor"]);
    assert.match(doc.out, /! +nastavení archivů +.*archives\.json nelze přečíst – dokud se neopraví/u, doc.out);
    const check = (await w.run(["doctor", "--json"])).json.checks.find((c: { name: string }) => c.name === "archives");
    assert.deepEqual([check.status, check.code], ["warn", "archives.unreadable"]);
    assert.ok(check.detail.includes(path.basename(file)));
    assert.equal(fs.readFileSync(file, "utf8"), broken);
  } finally {
    w.cleanup();
  }
});

test("nothing new is written: after either answer the record has only what an older strom reads (a floor of the person's), no question kept for it", opts, async () => {
  for (const args of [["--keep"], ["--level", "restricted"]]) {
    const w = await reporter();
    try {
      const before = store(w);
      await w.ok(["allow", "archive", "www.mza.cz", ...args], { tty: true });
      const after = store(w);
      assert.deepEqual(Object.keys(after).sort(), Object.keys(before).sort());
      assert.deepEqual(after.pending, before.pending, "no question kept: it is computed");
      const known = new Set(["at", "by", "prior", "way", "floor", "floorBy", "floorAt"]);
      assert.deepEqual(Object.keys(rec(w)).filter((k) => !known.has(k)), [], args.join(" "));
      assert.equal(rec(w).floorBy, "person");
    } finally {
      w.cleanup();
    }
  }
});

test("an archive of strom's list kept by hand stays so: a new downloader that says allowed gets nothing, discarded or not — the person decides", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    const fetch = async (name: string) => (await w.run(["fetch", name, "5359", "--images", "1", "--recordset", "B1"])).code;
    const onMza = async (name: string, automation: string) => {
      await fakeConnector(w, name, "", { automation }, { confirm: false });
      const file = path.join(pluginDir(w, name), "connector.json");
      fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["www.mza.cz"] }));
    };
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", BOOK]); // B1
    await w.ok(["task", "add", "Křest Jan", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]);
    await w.ok(["session", "start", "T1"]);
    await onMza("mzaruc", "manual");
    assert.notEqual(await fetch("mzaruc"), 0);
    assert.deepEqual([rec(w).floor, rec(w).floorConnector], ["manual", "mzaruc"]);
    fs.rmSync(pluginDir(w, "mzaruc"), { recursive: true, force: true });
    // the agent makes one of its own for the host: the level holds, and holds after it is discarded
    await onMza("agentb", "allowed");
    assert.notEqual(await fetch("agentb"), 0);
    assert.equal(rec(w).floor, "manual");
    await w.ok(["connector", "discard", "agentb"]);
    assert.equal(rec(w).floor, "manual", "the level strom saw before it stays");
    assert.equal((await check(w, BOOK)).allow, false, "the agent's browser kept off");
    // the floor alone holds it now: a question for the person — never the agent's
    assert.deepEqual(items(w).map((i) => i.id), ["floor:www.mza.cz"]);
    assert.equal((await w.run(["allow", "archive", "www.mza.cz", "--level", "restricted"], { env: AGENT })).code, 4);
    assert.equal(rec(w).floor, "manual");
  } finally {
    w.cleanup();
  }
});

test("prevention: a downloader or a research's record of an archive of strom's list stricter than the list is warned of — at connector new, connector test, repo add and repo edit; never for a host the list does not know", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    const made = await w.ok(["connector", "new", "mza-novy", "--url", "https://www.mza.cz/actapublica"]);
    assert.match(made.out, /strom knows the terms of Moravský zemský archiv \(Acta Publica\): restricted/);
    assert.match(made.out, /policy\.automation no stricter than that without a quote from the archive's terms/);
    assert.match(fs.readFileSync(path.join(pluginDir(w, "mza-novy"), "DISCOVERY.md"), "utf8"), /never write a level stricter\s+than the list's without a quote from the archive's terms/);
    await fakeConnector(w, "mzaruc", "", { automation: "manual" });
    const file = path.join(pluginDir(w, "mzaruc"), "connector.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["www.mza.cz"] }));
    const tested = await w.run(["connector", "test", "mzaruc", "--find", "Lhota"]);
    assert.match(tested.out + tested.err, /⚠ policy\.automation "manual" is stricter than strom's list of the archive's terms: Moravský zemský archiv \(Acta Publica\) restricted, only through a person's browser \(checked 2026-11-14/);
    assert.match(tested.out + tested.err, /by hand only: no agent's browser there[^\n]*else "automation": "restricted"/);
    const added = await w.ok(["repo", "add", "MZA", "--url", "https://www.mza.cz/actapublica", "--automation", "manual"]);
    assert.match(added.out, /⚠ automation "manual" is stricter than strom's list/);
    const edited = await w.ok(["repo", "edit", "R0001", "--automation", "forbidden"]);
    assert.match(edited.out, /⚠ automation "forbidden" is stricter than strom's list/);
    assert.doesNotMatch((await w.ok(["repo", "edit", "R0001", "--name", "Moravský zemský archiv"])).out, /stricter than strom's list/, "only where the level or the address is written");
    assert.doesNotMatch((await w.ok(["repo", "add", "Jiný", "--url", "https://archive.example.org", "--automation", "manual"])).out, /stricter than strom's list/);
  } finally {
    w.cleanup();
  }
});

test("net web --check without --browser where the person allowed it \"through the browser\" (and kept it restricted): the way through the agent's browser as it is here, never the permission that already stands; without it the permission, as before", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  w.asks();
  await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", BOOK]); // B1
  const SITE = "https://www.mza.cz/actapublica/";
  const web = async (env: Record<string, string>) => JSON.parse((await w.run(["net", "web", "--check", SITE, "--json"], { env })).out) as Check & { why?: string };
  try {
    // no permission yet: the person's permission is the way, as before
    const none = await web(AGENT);
    assert.equal(none.allow, false);
    assert.match(none.reason, /strom allow archive www\.mza\.cz --way browser — the person's, never yours/);

    // the person allowed it "through the browser" and kept it restricted (K045's floor by the person)
    assert.ok(grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" }));
    floor(w, "www.mza.cz", { floor: "restricted", floorBy: "person", floorAt: "2026-11-20T22:47:05.573Z" });
    // Claude Code without the extension here: the truth — by hand, and once the word of the extension
    const noext = await web(AGENT);
    assert.deepEqual([noext.allow, noext.why, noext.level], [false, "browser", "restricted"]);
    assert.doesNotMatch(noext.reason, /--way browser/);
    assert.match(noext.reason, /The person allowed it "through the browser", but the Claude in Chrome extension is in no browser here — the person saves the images by hand/);
    // the permission already stands: only the extension is named, never the permission again
    assert.match(noext.reason, /Tell the user once: with the extension \([^)]*\) the agent would save them itself\./);
    assert.doesNotMatch(noext.reason, /and the permission "through the browser" the agent would save them itself/);
    // with the extension: not the web fetch, its browser — at a person's pace, and the check with --browser
    extension(w);
    const ready = await web(AGENT);
    assert.equal(ready.allow, false, "the web fetch stays refused");
    assert.doesNotMatch(ready.reason, /--way browser/);
    assert.match(ready.reason, /The person allowed it "through the browser": not your web fetch, but your browser — its pages one at a time at a person's pace \(strom net web --check https:\/\/www\.mza\.cz\/actapublica\/ --browser says what opens\)/);
    assert.match(ready.reason, /its images through your browser \(Claude in Chrome\), the images the task needs — a range of them too — image after image at a person's pace strom keeps .*never the person's hand for it\): strom media save T… --image <n>/);
    // ...which says so
    assert.equal((await check(w, SITE)).allow, true);
    // the web fetch hook of Claude Code: the same way on
    const stdin = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PreToolUse", tool_name: "WebFetch", tool_input: { url: SITE, prompt: "x" }, tool_use_id: "u1" });
    const hook = await w.run(["net", "web", "--hook"], { stdin, env: AGENT });
    assert.match(hook.out, /not your web fetch, but your browser/);
    assert.doesNotMatch(hook.out, /--way browser/);
    // a person (no agent): the browser of an agent strom keeps
    assert.match((await web({})).reason, /The person allowed it "through the browser": through the browser of an agent strom keeps \(Claude Code with Claude in Chrome\)/);
    // an agent whose browser strom does not keep: the person's hand, as before
    const grok = await web({ GROK_AGENT: "1" });
    assert.match(grok.reason, /strom does not keep your browser or computer use/);
    assert.doesNotMatch(grok.reason, /--way browser/);
  } finally {
    w.cleanup();
  }
});

test("K051: a record set of the research's archive on a portal of strom's list does not hold the portal — its terms do, and a floor strom kept is the person's question; on a site the list does not know the archive holds it still, named with the book and the site", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    const PORTAL = "https://www.portafontium.eu/register/lhota-n-1";
    const OTHER = "https://matriky.portal.example.org/kniha/7";
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    // a municipal office kept "by hand" (its own site), with a book whose address an agent put on Porta fontium
    await w.ok(["repo", "add", "Úřad obce Lhota", "--country", "CZ", "--url", "https://www.obec-lhota.example/", "--automation", "manual"]); // R0001
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--repo", "R0001", "--url", PORTAL]); // B0001
    await w.ok(["recordset", "add", "Lhota O 1784–1830", "--repo", "R0001", "--url", OTHER]); // B0002
    // the portal of strom's list: its terms (restricted), the office's level not
    const portal = await check(w, PORTAL);
    assert.equal(portal.level, "restricted", JSON.stringify(portal));
    assert.doesNotMatch(portal.reason, /R0001|Lhota/u);
    // its own site and a site the list does not know: held by the office's level still
    assert.equal((await check(w, "https://www.obec-lhota.example/matrika")).level, "manual");
    const other = await check(w, OTHER);
    assert.equal(other.level, "manual", JSON.stringify(other));
    // it holds while the research has the book so, and is never kept as strom's own level of the site (B096); the
    // archive's own site is kept as before
    archiveLevel(w.env, { url: OTHER, tree: Tree.open(w.cwd, w.env) });
    archiveLevel(w.env, { url: "https://www.obec-lhota.example/matrika", tree: Tree.open(w.cwd, w.env) });
    assert.equal(rec(w, "matriky.portal.example.org").floor, undefined);
    assert.equal(rec(w, "www.obec-lhota.example").floor, "manual");
    // the person lowers the unknown site (a downloader of it here): what still holds it named — the archive, its book and the site
    await fakeConnector(w, "portalb", "", { automation: "allowed" });
    const file = path.join(pluginDir(w, "portalb"), "connector.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["matriky.portal.example.org"] }));
    const r = await w.run(["allow", "archive", "matriky.portal.example.org", "--level", "allowed"], { tty: true });
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /it stays manual: [^\n]*the tree's archive R0001 \(Úřad obce Lhota\) through its record set B0002 on matriky\.portal\.example\.org/u);
    assert.match(r.out, /strom repo show R0001 · strom recordset show B0002/);
    // a floor strom kept of the portal before (the office's level then): the floor alone holds it — the person's question
    floor(w, "www.portafontium.eu", { floor: "manual", floorBy: "strom", floorAt: "2026-11-06T10:00:00.000Z" });
    assert.deepEqual(items(w).map((i) => i.id), ["floor:www.portafontium.eu"]);
    const doc = (await w.run(["doctor"])).out;
    assert.match(doc, /Porta fontium \(www\.portafontium\.eu\): strom drží „snímky jen ručně“ od 6\. 11\.[^\n]*→ Rozhoduje jen člověk/u);
    assert.doesNotMatch(doc, /R0001/);
    assert.match((await w.ok(["allow", "archive"])).out, /www\.portafontium\.eu: strom keeps manual since 2026-11-06 [^\n]*the person decides \(What waits\)/);
  } finally {
    w.cleanup();
  }
});

test("K051 N1: the research's archive holds its own portal of strom's list under another domain through its book (the list gives the portal that archive's terms) — another archive's book on a portal of the list does not", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    const OWN = "https://ebadatelna.soapraha.cz/d/123";
    const PORTAL = "https://www.portafontium.eu/register/lhota-n-2";
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    // the archive recorded stricter than the list (its own address soapraha.gov.cz), its book on its portal ebadatelna.soapraha.cz
    await w.ok(["repo", "add", "SOA Lhota smyšlený", "--country", "CZ", "--url", "https://soapraha.gov.cz/", "--automation", "forbidden"]); // R0001
    await w.ok(["recordset", "add", "Kniha SOA", "--repo", "R0001", "--url", OWN]); // B0001
    // an office (its own site, off the list) recorded as strictly, its book on Porta fontium
    await w.ok(["repo", "add", "Úřad obce Lhota", "--country", "CZ", "--url", "https://www.obec-lhota.example/", "--automation", "forbidden"]); // R0002
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--repo", "R0002", "--url", PORTAL]); // B0002
    const own = await check(w, OWN);
    assert.equal(own.level, "forbidden", JSON.stringify(own));
    assert.equal((await check(w, "https://soapraha.gov.cz/castokladenedotazy/")).level, "forbidden");
    // K051 stays: the office's level never reaches the portal of the list
    const portal = await check(w, PORTAL);
    assert.equal(portal.level, "restricted", JSON.stringify(portal));
    assert.doesNotMatch(portal.reason, /R0002|Lhota/u);
    // what holds a floor of the portal is said with the archive, its book and the site
    floor(w, "ebadatelna.soapraha.cz", { floor: "forbidden", floorBy: "strom", floorAt: "2026-11-06T10:00:00.000Z" });
    const doc = (await w.run(["doctor"])).out;
    assert.match(doc, /ebadatelna\.soapraha\.cz[^\n]*Drží to ještě: záznam archivu ve výzkumu R0001 \(SOA Lhota smyšlený\) přes jeho knihu B0001 na ebadatelna\.soapraha\.cz \(strom recordset show B0001\)/u);
  } finally {
    w.cleanup();
  }
});

test("K051: what holds a floor through a book of the research's archive is said with the archive, the book and the site — to the person in cs/en/de/pl, to the agent in English", () => {
  const hold = { by: "tree" as const, repository: "R0009", name: "Úřad obce Lhota", recordset: "B3", site: "www.portal.example.org" };
  const n = { host: "www.portal.example.org", title: "Portal", floor: "manual" as const, by: "strom" as const, list: "restricted" as const, browserOnly: false, holds: [hold], ask: false };
  assert.equal(holdText(hold), "the research's archive R0009 (Úřad obce Lhota) through its record set B3 on www.portal.example.org (strom recordset show B3 · strom repo show R0009)");
  assert.equal(floorWhat("cs", n), "Drží to ještě: záznam archivu ve výzkumu R0009 (Úřad obce Lhota) přes jeho knihu B3 na www.portal.example.org (strom recordset show B3) – změnit nejdřív tam.");
  for (const lang of ["en", "de", "pl"]) assert.match(floorWhat(lang, n), /R0009 \(Úřad obce Lhota\).*B3.*www\.portal\.example\.org \(strom recordset show B3\)/u, lang);
  // the archive's own address: as before
  assert.equal(holdText({ by: "tree", repository: "R0001" }), "the research's archive R0001 (strom repo show R0001)");
});

test("B096: a downloader that knows no terms, a book of an archive by hand on its site: by hand while the book is under that archive, never kept; the book under its own archive, the site is as any whose terms are not known", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  try {
    const BOOK_THERE = "https://katalog.example.org/apu/7";
    await w.ok(["repo", "add", "Ústřední archiv Lhota", "--country", "CZ", "--url", "https://ustredni.example/", "--automation", "manual"]); // R0001
    await w.ok(["repo", "add", "Archiv Lhota", "--country", "CZ", "--url", "https://katalog.example.org/", "--automation", "unknown"]); // R0002
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--repo", "R0001", "--url", BOOK_THERE]); // B0001
    const c = { name: "katalog", manifest: { title: "Katalog", hosts: ["katalog.example.org"], policy: { automation: "unknown" as const } } };
    const at = () => archiveLevel(w.env, { url: BOOK_THERE, connector: c, tree: Tree.open(w.cwd, w.env) });
    assert.equal(at().level, "manual");
    assert.equal(rec(w, "katalog.example.org").floor, "restricted", "what the downloader itself reads is kept: unknown as restricted");
    await w.ok(["recordset", "edit", "B0001", "--repo", "R0002"]);
    const a = at();
    assert.deepEqual([a.level === "restricted" || a.level === "unknown", a.permission], [true, undefined], JSON.stringify(a));
  } finally {
    w.cleanup();
  }
});

test("B096: an archive whose terms are not known that an older strom kept by hand: What waits says what holds and why and asks; back in the menu it is as any such archive, no permission given with it; a level of the person's stays", opts, async () => {
  const w = await reporter();
  const HOST = "katalog.example.org";
  const URL = `https://${HOST}/apu/7`;
  try {
    await w.run(["allow", "archive", "www.mza.cz", "--keep"], { tty: true });
    floor(w, HOST, { floor: "manual", floorBy: "strom", floorAt: "2026-11-13T10:00:00.000Z" });
    floor(w, "aron.soapraha.cz", { floor: "manual", floorBy: "strom", floorAt: "2026-11-13T10:00:00.000Z" }); // on the list, its terms not known
    const at = (url: string) => {
      const connector = { name: "katalog", manifest: { title: "Katalog", hosts: [HOST, "jina.example.org"], policy: { automation: "unknown" as const } } };
      const a = archiveLevel(w.env, { url, ...(url.includes("example") ? { connector } : {}), tree: Tree.open(w.cwd, w.env), readOnly: true });
      return { level: a.level === "unknown" ? "restricted" : a.level, permission: a.permission, auto: a.auto };
    };
    const never = at("https://jina.example.org/apu/7");
    assert.equal(at(URL).level, "manual");
    assert.deepEqual(items(w).map((i) => i.id), ["floor:aron.soapraha.cz", `floor:${HOST}`]);
    const item = waitingFor(Tree.open(w.cwd, w.env), { shared: shared(w), stories: false }).find((x) => x.item.id === `floor:${HOST}`)!.item as Record<string, unknown>;
    assert.equal(item.what, `${HOST} (${HOST}): strom drží „snímky jen ručně“, i když podmínky archivu nejsou známé`);
    assert.equal(item.on, "od 13. 11. – tak to tehdy uvedl záznam archivu ve výzkumu nebo stahovač · podmínky archivu nejsou známé");
    assert.deepEqual(item.floor, { level: "manual", list: "restricted", unknown: true });
    const listing = (await w.ok(["allow", "archive"])).out;
    assert.match(listing, /katalog\.example\.org: strom keeps manual since 2026-11-13[^\n]*its terms are not known to strom[^\n]*--level restricted \(as any archive whose terms are not known\) or --keep/);
    // an agent never answers it
    const before = fs.readFileSync(archivesFile(w.env), "utf8");
    assert.equal((await w.run(["allow", "archive", HOST, "--level", "restricted"], { env: AGENT })).code, 4);
    // the app's link opens it in the person's terminal; 0 changes nothing
    const id = Tree.open(w.cwd, w.env).config.id;
    const link = (answers: string[]) => w.run(["link", "open", `strom-research://archive?tree=${id}&host=${HOST}`], { tty: true, answers });
    const zero = await link(["0", ""]);
    assert.match(zero.out, /Podmínky archivu strom nezná; u takového archivu jsou jinak snímky jen se svolením\./);
    assert.match(zero.out, /\[1\] {2}Ponechat „snímky jen ručně“[^\n]*\n {2}\[2\] {2}Jako každý archiv, jehož podmínky nejsou známé: podmínky nejsou známé – snímky jen se svolením/);
    assert.equal(fs.readFileSync(archivesFile(w.env), "utf8"), before);
    const back = await link(["2", ""]);
    assert.match(back.out, /✓ katalog\.example\.org: jako každý archiv, jehož podmínky nejsou známé/);
    assert.deepEqual([rec(w, HOST).floor, rec(w, HOST).floorBy], ["restricted", "person"]);
    assert.deepEqual(at(URL), never, "as an archive strom never kept stricter: no permission came with it");
    assert.deepEqual(items(w).map((i) => i.id), ["floor:aron.soapraha.cz"], "asked no more");
    // kept: the person's level, not asked again
    assert.equal((await w.run(["allow", "archive", "aron.soapraha.cz", "--keep"], { tty: true })).code, 0);
    assert.deepEqual([rec(w, "aron.soapraha.cz").floor, rec(w, "aron.soapraha.cz").floorBy], ["manual", "person"]);
    assert.deepEqual(items(w), []);
    assert.equal(at("https://aron.soapraha.cz/").level, "manual");
  } finally {
    w.cleanup();
  }
});

/**
 * The state of the person who found it (B096): two books of an archive by hand (its own site elsewhere) on a site whose
 * terms are not known, and a site of the same kind with no such book. `kept`: the settings as strom 1.47.0 wrote them
 * once ("by hand" kept as strom's own level); else nothing kept.
 */
const HELD = "katalog.example.org";
const CHOSEN = { floor: "restricted", floorBy: "person", floorAt: "2026-11-19T10:00:00.000Z" };
async function heldByBook(kept: boolean, automation = "manual"): Promise<World> {
  const w = new World();
  await w.ready(`held-${automation}`, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["repo", "add", "Ústřední archiv Lhota", "--country", "CZ", "--url", "https://ustredni.example/", "--automation", automation]); // R1
    for (const [title, url] of [["Lhota N 1784–1820", `https://${HELD}/apu/7`], ["Lhota O 1784–1830", `https://${HELD}/apu/8`], ["Lhota Z 1784–1835", "https://jiny.example.net/kniha/1"]] as const)
      await w.ok(["recordset", "add", title, "--repo", "R1", "--kinds", "baptism", "--places", "Lhota", "--years", "1784-1820", "--access", "online-free", "--url", url]); // B1–B3
    await w.ok(["task", "add", "Křest Jan", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
  });
  if (kept) floor(w, HELD, { floor: "manual", floorBy: "strom", floorAt: "2026-11-13T10:00:00.000Z" });
  return w;
}
const levelAt = (w: World, host: string, env = w.env) => archiveLevel(env, { url: `https://${host}/apu/7`, tree: Tree.open(w.cwd, w.env), readOnly: true }).level;
const usual = (level: string) => level === "unknown" || level === "restricted";

for (const kept of [true, false])
  test(`B096: by hand only through a book of an archive by hand, terms not known, ${kept ? "kept by strom 1.47.0 too" : "nothing kept"}: it holds until the person decides, and the way back is offered — with the book that holds it, never by moving it; an agent cannot take it`, opts, async () => {
    const w = await heldByBook(kept);
    try {
      // nobody decided: by hand, as before (K051)
      assert.equal(levelAt(w, HELD), "manual");
      assert.equal((await check(w, `https://${HELD}/apu/7`)).level, "manual");
      const image = await check(w, `https://${HELD}/scans/7.jpg`);
      assert.deepEqual([image.allow, image.level], [false, "manual"], image.reason);
      assert.equal(await navigate(w, `https://${HELD}/scans/7.jpg`, "u1"), "deny");
      // What waits, doctor, the listing, the app's link: the same question of each such site
      assert.deepEqual(items(w).map((i) => i.id), ["floor:jiny.example.net", `floor:${HELD}`]);
      const doctor = (await w.run(["doctor"])).out;
      const line = doctor.split("\n").find((l) => l.includes(HELD) && l.includes("Podmínky archivu strom nezná")) ?? "";
      assert.match(line, /záznam archivu ve výzkumu R0001 \(Ústřední archiv Lhota\) přes jeho knihu B0001 na katalog\.example\.org/u, doctor);
      assert.match(line, /Volba platí jen pro katalog\.example\.org; kniha, její archiv i jeho další weby zůstávají, jak jsou\./u);
      assert.match(line, /strom allow archive katalog\.example\.org --level restricted/);
      assert.match((await w.ok(["allow", "archive"])).out, /katalog\.example\.org: [^\n]*held by the research's archive R0001 [^\n]*the person decides \(What waits\): strom allow archive katalog\.example\.org --level restricted/);
      const id = Tree.open(w.cwd, w.env).config.id;
      const before = fs.existsSync(archivesFile(w.env)) ? fs.readFileSync(archivesFile(w.env), "utf8") : "";
      const zero = (await w.run(["link", "open", `strom-research://archive?tree=${id}&host=${HELD}`], { tty: true, answers: ["0", ""] })).out;
      assert.match(zero, /R0001 \(Ústřední archiv Lhota\) přes jeho knihu B0001/u);
      assert.match(zero, /Volba platí jen pro katalog\.example\.org/);
      assert.match(zero, /\[2\] {2}Jako každý archiv, jehož podmínky nejsou známé/);
      assert.doesNotMatch(zero + line, /přesun|převés|přeřad|recordset edit|repo edit/iu, "the book stays where it is");
      // an agent: asked of the person, nothing written
      const agent = await w.run(["allow", "archive", HELD, "--level", "restricted"], { env: AGENT });
      assert.equal(agent.code, 4, agent.out + agent.err);
      assert.equal(fs.existsSync(archivesFile(w.env)) ? fs.readFileSync(archivesFile(w.env), "utf8") : "", before);
    } finally {
      w.cleanup();
    }
  });

test("B096: the person's choice comes before the book's archive on that site alone, wherever the level is decided; it is taken back as it was given", opts, async () => {
  const w = await heldByBook(true);
  try {
    const free = "bez-knihy.example.com";
    const brief0 = (await w.ok(["brief", "T1"])).out;
    assert.doesNotMatch(brief0, /not for this book's site/);
    floor(w, HELD, CHOSEN);
    // the level, the check before a page, the hook of the agent's browser: as at any site whose terms are not known
    assert.ok(usual(levelAt(w, HELD)), levelAt(w, HELD));
    assert.notEqual((await check(w, `https://${HELD}/apu/7`)).level, "manual");
    const image = await check(w, `https://${HELD}/scans/7.jpg`);
    floor(w, free, { ...CHOSEN, floorBy: "strom" }); // an archive whose terms are not known, as strom keeps any
    const plainly = await check(w, `https://${free}/scans/7.jpg`);
    assert.deepEqual([image.allow, usual(image.level!)], [plainly.allow, usual(plainly.level!)], "as such an archive with no book of another's");
    assert.equal(await navigate(w, `https://${HELD}/scans/7.jpg`, "u1"), await navigate(w, `https://${free}/scans/7.jpg`, "u2"));
    const plain = archiveLevel(w.env, { url: `https://${HELD}/apu/7`, tree: Tree.open(w.cwd, w.env), readOnly: true });
    assert.deepEqual([plain.permission, plain.repository], [undefined, undefined], "no permission came with it, no archive of the research holds it");
    // the agent's brief goes by it: the book is not by hand for its archive's sake
    const brief = (await w.ok(["brief", "T1"])).out;
    assert.match(brief, /automated download: manual \(not for this book's site: the person took it as any archive whose terms are not known\)/);
    // that site alone: the archive's own and the other with its book hold, and the other still asks
    assert.equal(levelAt(w, "ustredni.example"), "manual");
    assert.equal(levelAt(w, "jiny.example.net"), "manual");
    assert.equal(levelAt(w, `jiny.${HELD}`), "manual", "another host of the site: not decided");
    assert.deepEqual(items(w).map((i) => i.id), ["floor:jiny.example.net"]);
    assert.doesNotMatch((await w.run(["doctor"])).out, /katalog\.example\.org/);
    // an agent's word, or strom's, is never the person's
    for (const by of ["agent", "strom"]) {
      floor(w, HELD, { ...CHOSEN, floorBy: by });
      assert.equal(levelAt(w, HELD), "manual", by);
    }
    floor(w, HELD, CHOSEN);
    assert.ok(setFloor(w.env, [HELD], "restricted", "agent"));
    assert.equal(rec(w, HELD).floorBy, "person", "an agent saying the same leaves it the person's");
    // taken back: by hand again, the person's level, nothing asked
    floor(w, HELD, { floor: "manual", floorBy: "person" });
    assert.equal(levelAt(w, HELD), "manual");
    assert.deepEqual(items(w).map((i) => i.id), ["floor:jiny.example.net"]);
    // the settings without it: as before anybody chose
    const s = store(w);
    delete s.archives[HELD];
    fs.writeFileSync(archivesFile(w.env), JSON.stringify(s));
    assert.equal(levelAt(w, HELD), "manual");
    assert.deepEqual(items(w).map((i) => i.id), ["floor:jiny.example.net", `floor:${HELD}`]);
  } finally {
    w.cleanup();
  }
});

test("B096: an archive that forbids automated access, the archive's own site, a site whose terms are known and a downloader's own reading hold against such a choice, and no way back is offered there", opts, async () => {
  const shut = await heldByBook(true, "forbidden");
  try {
    assert.deepEqual(items(shut), []);
    floor(shut, HELD, CHOSEN);
    assert.equal(levelAt(shut, HELD), "forbidden", "its archive lets no automated access in");
    assert.deepEqual(items(shut), []);
  } finally {
    shut.cleanup();
  }
  const w = await heldByBook(true);
  try {
    // the archive's own site: its level is the person's there, on the archive
    floor(w, "ustredni.example", CHOSEN);
    assert.equal(levelAt(w, "ustredni.example"), "manual");
    // two archives' books there: the one that forbids holds
    await w.ok(["repo", "add", "Úřad Lhota", "--country", "CZ", "--url", "https://urad-lhota.example/", "--automation", "forbidden"]); // R2
    await w.ok(["recordset", "add", "Lhota N 1821–1840", "--repo", "R2", "--url", `https://${HELD}/apu/9`]); // B4
    assert.deepEqual(items(w).map((i) => i.id), ["floor:jiny.example.net"], "nothing to take back while it does");
    floor(w, HELD, CHOSEN);
    assert.equal(levelAt(w, HELD), "forbidden");
    // a downloader that read "by hand" in the terms: the terms, not the book
    await fakeConnector(w, "jiny", "", { automation: "manual" });
    const file = path.join(pluginDir(w, "jiny"), "connector.json");
    fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), hosts: ["jiny.example.net"] }));
    assert.deepEqual(items(w), []);
    floor(w, "jiny.example.net", CHOSEN);
    const connector = { name: "jiny", manifest: { title: "Jiný", hosts: ["jiny.example.net"], policy: { automation: "manual" as const } } };
    assert.equal(archiveLevel(w.env, { url: "https://jiny.example.net/kniha/1", connector, tree: Tree.open(w.cwd, w.env), readOnly: true }).level, "manual");
  } finally {
    w.cleanup();
  }
});
