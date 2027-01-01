// What an answer of the bridge says of an error (core/errorsaid.ts): a code and a sentence — never where in strom it
// happened (the stack) nor a folder of this computer; those are in the bridge's log.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { World, hasGit, bridgeLogSince, notBusy } from "../helpers.ts";
import { FREE, jpeg, lhota, url as pictured } from "../house-portraits.helpers.ts";
import { errorSaid, pathless } from "../../src/core/errorsaid.ts";
import { refusal } from "../../src/core/receive.ts";
import { UsageError } from "../../src/core/errors.ts";
import { liveStopFile } from "../../src/core/live.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };

test("a sentence without the paths of this computer: names, addresses and the rest as they were", () => {
  const home = os.homedir();
  for (const [said, want] of [
    [`no file ${path.join(home, "Lhota", "strom.ged")}, another one`, "no file …, another one"],
    [`bad '${path.join(home, "Strom research", "Лгота a b.json")}' here`, "bad '…' here"],
    ["EACCES: permission denied, open '/srv/výzkum Lhota/x.json'", "EACCES: permission denied, open '…'"],
    ['"C:\\Uživatelé\\Jan Lhoták\\strom.json" held', '"…" held'],
    ['no person "/Lhoták/" nor \'/Lhoták/ ml.\'', 'no person "/Lhoták/" nor \'/Lhoták/ ml.\''],
    [`PUT lists/l-1, https://archiv.example${home}/x`, `PUT lists/l-1, https://archiv.example${home}/x`],
    // (beside the folder known, another one of this computer)
    [`${os.tmpdir()}ová/x`, "…"],
    // out of quotes, a space in it: whole, as far as a name goes
    [`no folder ${path.join(home, "Strom research", "Rodina Lhotákova")}`, "no folder …"],
    [`no folder ${path.join(home, "Strom research", "Rodina Lhotákova")} — make one`, "no folder … — make one"],
    [`${path.join(home, "Strom research", "můj strom.ged")} is there already`, "… is there already"],
    [`${path.join(home, "Strom research", "Лгота")} is a link`, "… is a link"],
    [`no folder ${home} here, 1750/51`, "no folder … here, 1750/51"],
    ["no file /srv/Lhota/a b (2)/strom (2).json (ENOENT)", "no file … (ENOENT)"],
    ["no file /srv/Lhota, Čechy/kniha 1750/51.jpg: 1750/51", "no file …: 1750/51"],
    // beside the home: another disk, Windows, a server
    ["the disk of /Volumes/Zaloha Lhota/Strom research/Lhotákovi – uvolnit", "the disk of … – uvolnit"],
    ["/Volumes/Jan's disk/strom.json: not read", "…: not read"],
    ["open '/Volumes/Jan's disk/strom.json'", "open '…'"],
    ["copied from /Volumes/a b/c d to /srv/Lhota 2/x, twice", "copied from … to …, twice"],
    ["held: D:\\Rodina Lhotákova\\Strom research\\data.json, again", "held: …, again"],
    ["held: D:/Rodina Lhotákova/Strom", "held: …"],
    ["no \\\\nas\\rodina Lhotákova\\strom.json here", "no … here"],
    ["(file:///Volumes/Zaloha%20Lhota/x.ts:12:3)", "(…:12:3)"],
    ["where=/Volumes/Zaloha/Lhota.", "where=…."],
    ["/Volumes/Zaloha Lhota/Rodina".normalize("NFD"), "…"],
    // no path of this computer
    ["1750/51, 3/4 and a/b, km / h", "1750/51, 3/4 and a/b, km / h"],
    ["https://archiv.example/Volumes/a b/c, strom-research://run/x?a=/srv/b/c", "https://archiv.example/Volumes/a b/c, strom-research://run/x?a=/srv/b/c"],
    ["the plan of GET /history/align, PUT /media/<sha256>", "the plan of GET /history/align, PUT /media/<sha256>"],
    ["Jan /Lhoták/ 1750/51, Marie /z Lhoty/ a /Лгота/", "Jan /Lhoták/ 1750/51, Marie /z Lhoty/ a /Лгота/"],
    ["in data/persons/P0001.json", "in data/persons/P0001.json"],
  ] as const)
    assert.equal(pathless(said), want, said);
  assert.equal(refusal(`no folder ${home}`, "x").text, "no folder …");
});

test("a person's name with the strokes of its surname, which its refusal has as params.name, is no path; a path stays …, as the name too", () => {
  const long = (n: string) => `the godparent's name "${n}" holds more than a name`;
  for (const name of ["/Lhoták/Jan", "Marie /Lhotáková/Lhotská/", "Marie /Lhotáková/Lhotská/".normalize("NFD"), "/Лгота/Иван", "/Lhoták/ml. Jan (st.)", "/D’Lhota/Jan", "/李/小"]) {
    assert.equal(pathless(name, name), name);
    const said = refusal(long(name), "participant.long-name", { role: "godparent", name });
    assert.deepEqual([said.error, said.text, said.params!.name], [long(name), long(name), name]);
    assert.equal(errorSaid(new UsageError(long(name), { code: "participant.long-name", params: { name } })), long(name));
    assert.equal(pathless(`${name}: '${name}', (${name}) and ${name}.`, name), `${name}: '${name}', (${name}) and ${name}.`);
    // the paths beside it are not told, nor one it is a piece of
    for (const at of [`/Volumes/Záloha/${name.replace(/^\//, "")}/x.json`, `/srv/a b${name.startsWith("/") ? name : `/${name}`}`, `'/srv/výzkum/${name}'`]) {
      const said = pathless(`${name} — in ${at}`, name);
      assert.equal(said, `${name} — in ${pathless(at)}`, "as the path alone");
      assert.ok(!said.slice(name.length).includes(name), said);
    }
    // the name of another refusal, or of none
    assert.ok(!pathless(name, "Jan /Lhoták/").includes(name) && !pathless(name).includes(name), name);
  }
  // a path as the name: of a folder that is here, at the root of a system, a file's, with a number, another way of writing one
  const here = fs.realpathSync(os.tmpdir());
  for (const at of [here, os.homedir(), "/Volumes/Lhota", "/Users/Jan", "/home/lhotak/strom", "/srv/Lhota", "/MNT/Lhota/Jan", "/Lhota/strom.json", "/Lhota/kniha 12", "/Lhota/a/b/c", "/Lhota/../etc", "/.lhota/Jan", "/Lhota\\Jan/x", "file:///Lhota/Jan", "~/a /Volumes/x", "C:/Lhota/Jan", "Jan: /Lhota/x"]) {
    const was = pathless(`no file ${at} here`);
    assert.equal(pathless(`no file ${at} here`, at), was, at);
    assert.equal(pathless(at, at), pathless(at), at);
  }
  for (const at of ["/Volumes/Lhota", "/Users/Jan", "/srv/Lhota", "/Lhota/strom.json", "/Lhota/a/b/c"]) assert.equal(pathless(at, at), "…", at);
});

test("an error's own sentence: no stack, no path; a program not started by its code alone", async () => {
  const thrown = (fn: () => unknown): unknown => {
    try {
      fn();
    } catch (e) {
      return e;
    }
    throw new Error("nothing thrown");
  };
  assert.equal(errorSaid(thrown(() => fs.readFileSync(path.join(os.homedir(), "není", "a b.json")))), "ENOENT: no such file or directory, open '…'");
  assert.equal(errorSaid(new UsageError("no house lhota|777")), "no house lhota|777");
  const e = new Error(`Command failed: x\n    at Object.<anonymous> (${import.meta.url}:1:1)`);
  assert.equal(errorSaid(e), "Command failed: x");
  const gone = await new Promise((resolve) => spawn(path.join(os.tmpdir(), "není tu"), []).on("error", resolve));
  assert.equal(errorSaid(gone), "a program of this computer did not start (ENOENT)");
});

test("the bridge: a picture too large and a stop it cannot write answered by a code and a sentence; where it happened is in its log", opts, async (t) => {
  const w = new World();
  await w.withTree("Lhotákovi");
  await lhota(w);
  t.after(async () => {
    fs.rmSync(liveStopFile(w.cwd), { recursive: true, force: true });
    await w.run(["live", "stop"]);
    w.cleanup();
  });
  const url = (await w.ok(["live", "start", "--json"])).json.url as string;
  const post = (where: string, body: unknown): Promise<{ status: number; text: string }> =>
    new Promise((resolve, reject) => {
      const data = Buffer.from(JSON.stringify(body));
      const req = http.request(`${url}/${where}`, { agent: false, method: "POST", headers: { Origin: "https://stromapp.info", "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } }, (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (text += d));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, text }));
      });
      req.on("error", reject);
      req.end(data);
    });
  const plain = (text: string) => {
    assert.doesNotMatch(text, /\\n|\bat [\p{L}.<>]+ \(|\.ts:\d|file:\/\//u, text);
    for (const dir of [w.cwd, w.home, os.homedir(), os.tmpdir(), fs.realpathSync(os.tmpdir())]) assert.ok(!text.includes(dir), text);
  };
  const from = Date.now();
  const large = await notBusy(() => post("houses/portrait", { house: "lhota|12", portrait: pictured(jpeg(1601, 8)), source: FREE }));
  assert.deepEqual([large.status, JSON.parse(large.text).code], [413, "portrait.large"], large.text);
  plain(large.text);

  // the file it asks its own stop by cannot be written: a folder with something in it is there
  fs.mkdirSync(path.join(liveStopFile(w.cwd), "x"), { recursive: true });
  const stop = await notBusy(() => post("live", { do: "stop" }));
  assert.deepEqual([stop.status, JSON.parse(stop.text).code], [500, "live.failed"], stop.text);
  plain(stop.text);

  const log = bridgeLogSince(w.cwd, from).join("\n");
  assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "live.log"), "utf8"), /\n\s+at .*live\.ts:\d+/, "where it happened: the log");
  assert.match(log, /the picture of a house not kept/);
  assert.match(log, /the stop asked in the Strom app not written/);
});
