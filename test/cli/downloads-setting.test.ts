// The browser's downloads folder is the person's setting, as its pace (found on Windows, win139 P1): an agent never
// changes the folder strom takes the images from; strom doctor says where strom takes them from and who said so (N1).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1" };
const config = (w: World) => (fs.existsSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json")) ? readJsonFile(path.join(w.env.STROM_CONFIG_DIR!, "config.json")) : {}) as Record<string, unknown>;

type Check = { name: string; status: string; detail: string; fix?: string };
async function downloadsCheck(w: World, lang = "en"): Promise<Check> {
  const checks = (await w.run(["doctor", "--json"], { env: { STROM_LANG: lang } })).json.checks as Check[];
  const c = checks.find((x) => x.name === "downloads");
  assert.ok(c, JSON.stringify(checks.map((x) => x.name)));
  return c;
}

test("browser.downloads is the person's: an agent neither sets nor unsets it (needs-consent, exit 4); in the person's terminal it is set, and doctor says where strom takes the images from", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    // nobody set it: the system's or the default folder
    const before = await downloadsCheck(w);
    assert.equal(before.status, "ok");
    assert.match(before.detail, /Downloads \((default|the downloads folder the system names)\)$/u);
    const folder = path.join(w.dir, "Stažené Лхотак");
    fs.mkdirSync(folder);
    const agent = await w.run(["config", "set", "browser.downloads", folder], { env: AGENT });
    assert.equal(agent.code, 4, agent.out + agent.err);
    assert.match(agent.err + agent.out, /an agent cannot answer this/);
    assert.equal(config(w).browserDownloads, undefined, "nothing written");
    // the person, in their terminal
    await w.ok(["config", "set", "browser.downloads", folder], { tty: true });
    assert.equal(config(w).browserDownloads, folder);
    const set = await downloadsCheck(w);
    assert.equal(set.status, "ok");
    assert.ok(set.detail.endsWith("(set: browser.downloads)") && set.detail.includes("Stažené Лхотак"), set.detail);
    assert.match((await downloadsCheck(w, "cs")).detail, /Stažené Лхотак \(nastaveno: browser\.downloads\)$/u);
    // taken back: the person's alone too
    assert.equal((await w.run(["config", "unset", "browser.downloads"], { env: AGENT })).code, 4);
    assert.equal(config(w).browserDownloads, folder);
    // a folder set that is gone: said, with the way back
    fs.rmSync(folder, { recursive: true });
    const gone = await downloadsCheck(w);
    assert.equal(gone.status, "warn");
    assert.match(gone.detail, /the folder is not there/);
    assert.equal(gone.fix, "strom config unset browser.downloads");
    await w.ok(["config", "unset", "browser.downloads"], { tty: true });
    assert.equal(config(w).browserDownloads, undefined);
  } finally {
    w.cleanup();
  }
});
