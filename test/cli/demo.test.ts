// strom demo (spec 143 R1): the sample research downloaded from the web's folder, checked against its SHA-256 and put
// in place apart from the person's own trees and settings — marked demo, nothing of an agent offered in what the app
// reads; the download not as its SHA-256 says: nothing set up; --remove deletes the sample alone.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { status } from "../../src/core/live.ts";
import { demoEnv, demoNewer } from "../../src/core/demo.ts";
import { dropWidgetTrees, writeWidgetIndex } from "../../src/core/widget.ts";
import { UI } from "../../src/cli/ui.ts";
import { catalog } from "../../src/core/phrases.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const sha = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");

/** A sample made by strom pack in a world of its own, laid out as the web serves it: <base>/cs/VERSION, the package, its SHA-256. */
async function sampleWeb(dir: string, opts: { damaged?: boolean } = {}): Promise<{ base: string; id: string }> {
  const maker = new World();
  await maker.ok(["setup", "--yes"]);
  await maker.ok(["init", "Lhotákovi z Lhoty", "--lang", "cs"]);
  const root = maker.treeDir("Lhotákovi z Lhoty");
  await maker.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"], { cwd: root });
  await maker.ok(["person", "add", "Анна /Лгота/", "--sex", "F"], { cwd: root });
  // what waits for the person in the sample: a letter and a question to the family (each with a chat with the agent in a research)
  for (const [what, kind, on] of [
    ["Opis křtu Vojtěcha", "letter", "odpověď matričního úřadu Lhota"],
    ["Je Анна ženou Vojtěcha?", "family", "odpověď tety Lhotské"],
  ] as const) {
    const tid = (await maker.ok(["task", "add", what, "--level", "request", "--where", "farnost Lhota", "--why", "rodiče", "--done-when", "odpověď", "--about", "P1", "--anyway", "--json"], { cwd: root })).json.task.id as string;
    await maker.ok(["task", "wait", tid, "--kind", kind, "--on", on], { cwd: root });
  }
  const id = (JSON.parse(fs.readFileSync(path.join(root, "strom.json"), "utf8")) as { id: string }).id;
  const web = path.join(dir, "web");
  fs.mkdirSync(path.join(web, "cs"), { recursive: true });
  const name = "strom-ukazka-cs-9.9.0.strom";
  // strom pack writes a ZIP; the web serves it renamed (findPack reads the content, not the name)
  await maker.ok(["pack", "--out", path.join(web, "cs", `${name}.zip`)], { cwd: root });
  fs.renameSync(path.join(web, "cs", `${name}.zip`), path.join(web, "cs", name));
  const pkg = fs.readFileSync(path.join(web, "cs", name));
  fs.writeFileSync(path.join(web, "cs", "VERSION"), "9.9.0\n");
  fs.writeFileSync(path.join(web, "cs", `${name}.sha256`), `${opts.damaged ? sha(Buffer.from("something else")) : sha(pkg)}  ${name}\n`);
  return { base: pathToFileURL(web).href, id };
}

/**
 * A web that takes every connection and never answers. allClosed: settles once every connection it took is closed by
 * the one asking (a connection still open after a minute fails the test — what kept strom demo 61 s, 1202 N1).
 */
async function hangingWeb(): Promise<{ base: string; taken: () => number; allClosed: () => Promise<void>; end: () => Promise<void> }> {
  const open = new Set<net.Socket>();
  let taken = 0;
  let closed: (() => void) | undefined;
  const server = net.createServer((socket) => {
    taken++;
    open.add(socket);
    socket.on("error", () => undefined);
    // read (and drop) what is asked: a socket not read never sees the other end close it
    socket.resume();
    socket.on("close", () => {
      open.delete(socket);
      if (!open.size) closed?.();
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as net.AddressInfo).port;
  return {
    base: `http://127.0.0.1:${port}`,
    taken: () => taken,
    allClosed: () =>
      new Promise<void>((resolve, reject) => {
        if (!open.size) return resolve();
        const timer = setTimeout(() => reject(new Error(`${open.size} connection(s) still open`)), 60_000);
        closed = () => {
          clearTimeout(timer);
          resolve();
        };
      }),
    end: () =>
      new Promise<void>((resolve) => {
        for (const s of open) s.destroy();
        server.close(() => resolve());
      }),
  };
}

/** What of the person's own is on disk: every file of their settings and trees with its content's hash (the sample's folder left out). */
function own(w: World, trees: string): Record<string, string> {
  const out: Record<string, string> = {};
  const config = w.env.STROM_CONFIG_DIR!;
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (p === path.join(config, "demo")) continue;
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) out[p] = sha(fs.readFileSync(p));
    }
  };
  walk(config);
  walk(trees);
  return out;
}

test("strom demo: the sample apart from the person's own trees and settings, marked demo, no agent offered to the app; again it opens; --remove deletes it alone", opts, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Lhotovi", "--lang", "cs"]);
  const mine = w.treeDir("Lhotovi");
  await w.ok(["person", "add", "Božena /Lhotová/", "--sex", "F"], { cwd: mine });
  const trees = path.dirname(mine);
  const web = await sampleWeb(w.dir);
  const env = { STROM_DEMO_BASE: web.base };
  // the trees the person's strom has seen, noted before (strom trees notes them: none of the sample's doing)
  await w.ok(["trees"], { cwd: mine });
  const before = own(w, trees);


  const r = await w.ok(["demo", "cs", "--json"], { cwd: mine, env });
  const said = JSON.parse(r.out);
  const config = w.env.STROM_CONFIG_DIR!;
  const sample = said.data?.root ?? said.root;
  assert.ok(sample.startsWith(path.join(config, "demo") + path.sep), `the sample inside strom's settings, apart: ${sample}`);
  const tree = JSON.parse(fs.readFileSync(path.join(sample, "strom.json"), "utf8"));
  assert.equal(tree.demo, true);
  assert.equal(tree.id, web.id, "the package's own id");
  // nothing of the person's own changed: their settings, their trees (the sample is none of them)
  assert.deepEqual(own(w, trees), before);
  const listed = JSON.parse((await w.ok(["trees", "--json"], { cwd: mine })).out);
  assert.ok(!JSON.stringify(listed).includes("Lhotákovi z Lhoty"), "the sample is not among the person's trees");

  // what the app reads of it: a research to look through, marked demo — no agent named, nothing that starts one
  type Shown = { features: string[]; tree: { demo?: boolean; state: string }; work?: unknown; agent?: unknown; waiting: { id: string; actions: string[]; retry?: unknown }[]; accepts: { read?: unknown } };
  const shown = status(sample, demoEnv({ ...process.env, ...w.env } as Record<string, string>)) as Shown;
  assert.equal(shown.tree.demo, true);
  assert.equal(shown.tree.state, "research");
  for (const f of ["work.link", "run.tasks", "work.tasks", "run.lines", "material.sort", "house.request", "waiting.retry", "verify.bulk", "verify.tryFirst", "task.handover", "task.handover.many", "task.handover.review", "archives.app", "archives.device", "archives.sign.scope"]) assert.ok(!shown.features.includes(f), `${f} not said for the sample`);
  assert.equal(shown.work, undefined);
  assert.equal(shown.agent, undefined);
  // what waits stays to look through and answer, with no chat with the agent and no return to it (an app that knows
  // nothing of a sample offers none either); no document read at once (its readers are an agent's)
  assert.equal(shown.waiting.length, 2, JSON.stringify(shown.waiting));
  for (const item of shown.waiting) {
    assert.ok(item.actions.includes("answer"), `${item.id} answered as ever`);
    assert.ok(!item.actions.includes("chat"), `${item.id}: no chat with the agent in the sample`);
    assert.equal(item.retry, undefined);
  }
  assert.equal(shown.accepts.read, undefined);
  // the person's own research: the agent's features said as ever
  const mineShown = status(mine, { ...process.env, ...w.env } as Record<string, string>) as Shown;
  assert.ok(mineShown.features.includes("work.link"));
  assert.ok(mineShown.features.includes("verify.bulk"));
  assert.equal(mineShown.tree.demo, undefined);

  // an agent on the sample is kept from the person's own settings too (its seal keys, logins)
  const claude = fs.readFileSync(path.join(sample, ".claude", "settings.json"), "utf8");
  assert.ok(claude.includes(path.join(config, "keys")), "the person's seal keys denied to the sample's agent");

  // again: the sample here opens, nothing downloaded
  const again = JSON.parse((await w.ok(["demo", "cs", "--json"], { cwd: mine, env })).out);
  assert.equal(again.data?.downloaded ?? again.downloaded, false);
  assert.equal(again.newer, undefined, "the web's sample is the one here: nothing offered");
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(config, "demo", "versions.json"), "utf8")), { cs: "9.9.0" });
  // a newer sample on the web (1.10 after 1.9): offered, the one here opens and stays until --remove
  const versionFile = new URL("cs/VERSION", web.base + "/");
  fs.writeFileSync(versionFile, "9.10.0\n");
  const newer = JSON.parse((await w.ok(["demo", "cs", "--json"], { cwd: mine, env })).out);
  assert.equal(newer.newer, "9.10.0");
  assert.equal(newer.downloaded, false);
  assert.equal(newer.root, sample);
  assert.match((await w.ok(["demo", "cs"], { cwd: mine, env })).out, /Na webu je novější ukázka \(9\.10\.0\); tato tu zůstane do strom demo --remove, potom ji strom demo cs stáhne\./u);
  // a sample here of before versions were noted (no versions.json): the web's version said, never called newer (1202 N3)
  const versions = path.join(config, "demo", "versions.json");
  const noted = fs.readFileSync(versions);
  fs.rmSync(versions);
  const unknown = JSON.parse((await w.ok(["demo", "cs", "--json"], { cwd: mine, env })).out);
  assert.equal(unknown.newer, undefined);
  assert.equal(unknown.onWeb, "9.10.0");
  assert.equal(unknown.hint, "strom demo --remove && strom demo cs");
  const unknownText = (await w.ok(["demo", "cs"], { cwd: mine, env })).out;
  assert.match(unknownText, /Na webu je ukázka verze 9\.10\.0; tato tu zůstane do strom demo --remove, potom ji strom demo cs stáhne\./u);
  assert.doesNotMatch(unknownText, /novější/u);
  fs.writeFileSync(versions, noted);
  // the web not reached: the sample here opens, nothing said of a version
  const offline = JSON.parse((await w.ok(["demo", "cs", "--json"], { cwd: mine, env: { STROM_DEMO_BASE: pathToFileURL(path.join(w.dir, "nowhere")).href } })).out);
  assert.equal(offline.newer, undefined);
  assert.equal(offline.root, sample);
  // a web that takes the connection and never answers (a captive portal, a web overloaded): the sample here opens,
  // nothing said, and the connection is closed when the asking ends — nothing left open to hold strom a minute on (1202 N1)
  const hanging = await hangingWeb();
  try {
    const stalled = JSON.parse((await w.ok(["demo", "cs", "--json"], { cwd: mine, env: { STROM_DEMO_BASE: `${hanging.base}/demo` } })).out);
    assert.equal(stalled.newer, undefined);
    assert.equal(stalled.onWeb, undefined);
    assert.equal(stalled.root, sample);
    assert.ok(hanging.taken() > 0, "the web was asked");
    await hanging.allClosed();
  } finally {
    await hanging.end();
  }

  // the desktop's widget as the bridges wrote it (the sample's ended: running false) — the sample's taken off, the person's own kept
  const widget = path.join(w.dir, "widget-dir");
  const mineId = (JSON.parse(fs.readFileSync(path.join(mine, "strom.json"), "utf8")) as { id: string }).id;
  widgetFiles(widget, [web.id, mineId]);

  // --remove: the sample alone gone
  const removed = await w.ok(["demo", "--remove"], { cwd: mine, env: { STROM_WIDGET_DIR: widget } });
  assert.match(removed.out, /Ukázkový výzkum je z tohoto počítače smazaný/u);
  assert.match(removed.out, /Správě stromů/u);
  assert.ok(!fs.existsSync(path.join(config, "demo")));
  assert.deepEqual(own(w, trees), before);
  assert.match((await w.ok(["demo", "--remove"], { cwd: mine })).out, /Ukázkový výzkum na tomto počítači není/u);  // a widget there (macOS, Windows): the sample's tree no longer on it, the person's own as it was
  if (process.platform === "darwin") {
    assert.ok(!fs.existsSync(path.join(widget, `${web.id}.json`)), "the sample's file off the widget");
    assert.ok(fs.existsSync(path.join(widget, `${mineId}.json`)), "the person's own tree stays on the widget");
    assert.deepEqual(widgetIndex(widget), [mineId]);
  }
});

/** The widget's files of trees (as a bridge ended writes them: running false) and its index.json. */
function widgetFiles(dir: string, keys: string[]): void {
  fs.mkdirSync(dir, { recursive: true });
  const at = new Date().toISOString().replace(/\.\d+Z$/u, "Z");
  for (const key of keys) fs.writeFileSync(path.join(dir, `${key}.json`), `${JSON.stringify({ treeKey: key, treeName: "Lhotákovi", lang: "cs", running: false, lastActiveAt: at, generatedAt: at })}\n`);
  writeWidgetIndex(dir);
}
const widgetIndex = (dir: string) => (JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")) as { trees: { treeKey: string }[] }).trees.map((t) => t.treeKey);

test("a research deleted whole by strom taken off the desktop's widget wherever a bridge writes it; the others there kept, nothing on Linux", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-widget-drop-"));
  try {
    const a = path.join(dir, "a");
    const b = path.join(dir, "b");
    const gone = "0b6f1a52-6d3e-4b8a-9a43-2f0d5d1c7e11";
    const kept = "5c1e7d2a-8f4b-4e3a-9b6c-1d2e3f4a5b6c";
    widgetFiles(a, [gone, kept]);
    widgetFiles(b, [gone]);
    // on Linux no widget: nothing touched
    dropWidgetTrees([{ STROM_WIDGET_DIR: a }], [gone], "linux");
    assert.deepEqual(widgetIndex(a).sort(), [gone, kept].sort());
    // the person's settings and the sample's (each may name a widget of its own), the same one twice: once
    dropWidgetTrees([{ STROM_WIDGET_DIR: a }, { STROM_WIDGET_DIR: b }, { STROM_WIDGET_DIR: a }], [gone], "darwin");
    assert.ok(!fs.existsSync(path.join(a, `${gone}.json`)));
    assert.ok(!fs.existsSync(path.join(b, `${gone}.json`)));
    assert.deepEqual(widgetIndex(a), [kept]);
    assert.deepEqual(widgetIndex(b), []);
    // nothing of it there: no index written where there was none
    const c = path.join(dir, "c");
    dropWidgetTrees([{ STROM_WIDGET_DIR: c }], [gone], "win32");
    assert.ok(!fs.existsSync(c));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("strom demo: a download not as its SHA-256 says, or a language with no sample — nothing set up", opts, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  const web = await sampleWeb(w.dir, { damaged: true });
  const config = w.env.STROM_CONFIG_DIR!;
  const r = await w.run(["demo", "cs"], { env: { STROM_DEMO_BASE: web.base } });
  assert.notEqual(r.code, 0);
  assert.match(r.err, /stažený ukázkový výzkum je poškozený \(nesedí jeho SHA-256\) – nic se nezaložilo/u);
  assert.ok(!fs.existsSync(path.join(config, "demo")), "nothing set up");
  const json = await w.run(["demo", "cs", "--json"], { env: { STROM_DEMO_BASE: web.base } });
  assert.match(json.out + json.err, /demo\.damaged/u);
  const unknown = await w.run(["demo", "xx"], { env: { STROM_DEMO_BASE: web.base } });
  assert.equal(unknown.code, 2);
  assert.match(unknown.err, /ukázkový výzkum v jazyce „xx“ není – je jen v jazycích cs, en, de, pl/u);
  // a package of another language than the folder it came from: said in the person's language, nothing set up
  const good = await sampleWeb(path.join(w.dir, "good"));
  const src = path.join(w.dir, "good", "web", "cs");
  const de = path.join(w.dir, "good", "web", "de");
  fs.mkdirSync(de, { recursive: true });
  fs.copyFileSync(path.join(src, "VERSION"), path.join(de, "VERSION"));
  fs.copyFileSync(path.join(src, "strom-ukazka-cs-9.9.0.strom"), path.join(de, "strom-ukazka-de-9.9.0.strom"));
  fs.writeFileSync(path.join(de, "strom-ukazka-de-9.9.0.strom.sha256"), fs.readFileSync(path.join(src, "strom-ukazka-cs-9.9.0.strom.sha256"), "utf8").replace("-cs-", "-de-"));
  const other = await w.run(["demo", "de"], { env: { STROM_DEMO_BASE: good.base } });
  assert.notEqual(other.code, 0);
  assert.match(other.err, /ukázka pro „de“ obsahuje výzkum v jazyce „cs“ – nic se nezaložilo/u);
  assert.match(other.err, /strom demo znovu/u);
  assert.ok(!fs.existsSync(path.join(config, "demo")), "nothing set up");
  const gone = await w.run(["demo", "cs"], { env: { STROM_DEMO_BASE: pathToFileURL(path.join(w.dir, "nowhere")).href } });
  assert.notEqual(gone.code, 0);
  assert.match(gone.err, /ukázkový výzkum se nepodařilo stáhnout/u);
  assert.ok(!fs.existsSync(path.join(config, "demo")), "nothing set up");
});

test("strom demo: a newer sample is one of a later version — numbers part by part, any other only when written otherwise, the one here not known: offered", () => {
  assert.equal(demoNewer("9.10.0", "9.9.0"), true);
  assert.equal(demoNewer("9.9.0", "9.10.0"), false);
  assert.equal(demoNewer("9.9.0", "9.9.0"), false);
  assert.equal(demoNewer("9.9", "9.9.0"), false);
  assert.equal(demoNewer("2026-12-02", "2026-11-30"), true);
  assert.equal(demoNewer("2026-12-02", "2026-12-02"), false);
  assert.equal(demoNewer("1.0.0", undefined), true);
});

test("strom demo: the web's version asked of a web that never answers — no answer after a few seconds and the process ends then, not a minute on (1202 N1)", { skip: process.platform === "win32" }, async () => {
  const hanging = await hangingWeb();
  try {
    // a process of its own asks as strom demo does: what holds it (a connection left open) shows in when it ends
    const demo = fileURLToPath(new URL("../../src/core/demo.ts", import.meta.url));
    const script = `const { demoVersionOnWeb } = await import(${JSON.stringify(pathToFileURL(demo).href)}); const t = performance.now(); const v = await demoVersionOnWeb(${JSON.stringify(`${hanging.base}/demo`)}, "cs"); console.log(JSON.stringify({ v: v ?? null, ms: Math.round(performance.now() - t) }));`;
    const started = performance.now();
    const child = spawn(process.execPath, ["--input-type=module", "-e", script], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    const code = await new Promise<number | null>((resolve) => child.on("close", resolve));
    const lasted = performance.now() - started;
    assert.equal(code, 0, err);
    const said = JSON.parse(out.trim()) as { v: string | null; ms: number };
    assert.equal(said.v, null, "nothing said of a version");
    // the asking ends at its few seconds (a fifth of the minute a fetch is given, room for a slow computer) and the
    // process with it — no budget of milliseconds: before the fix the answer came at 5 s and the process ended at 60 s
    assert.ok(said.ms < 12_000, `the answer came after ${said.ms} ms`);
    assert.ok(lasted - said.ms < 12_000, `the process ended ${Math.round(lasted - said.ms)} ms after the answer`);
    assert.ok(hanging.taken() > 0, "the web was asked");
    await hanging.allClosed();
  } finally {
    await hanging.end();
  }
});

test("strom demo: every error code it gives has the person's text and its hint in English, Czech, German and Polish", () => {
  const codes = new Map<string, boolean>();
  for (const file of ["src/core/demo.ts", "src/commands/demo.ts"]) {
    const src = fs.readFileSync(path.join(import.meta.dirname, "..", "..", file), "utf8");
    for (const m of src.matchAll(/code: "(demo\.[\p{L}\p{N}.-]+)"([^\n]*)/gu)) codes.set(m[1]!, (codes.get(m[1]!) ?? false) || /hint: "/u.test(m[2]!));
  }
  assert.ok(codes.size >= 7, [...codes.keys()].join(", "));
  for (const [code, hinted] of codes) {
    const keys = [`ui.error.${code}`, ...(hinted && code !== "demo.lang.unknown" ? [`ui.error.${code}.hint`] : [])];
    for (const key of keys) {
      assert.ok(key in UI, `${key} in English`);
      for (const lang of ["cs", "de", "pl"]) assert.ok(catalog(lang)[key], `${lang}: ${key}`);
    }
  }
});
