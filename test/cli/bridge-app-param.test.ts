// The Strom app says its version with every request to the bridge (?app=): every address the bridge gives something at
// answers the same with it as without it. Found with the real app: GET /readers took exactly one parameter, so the app was
// refused each time (1224, N1) — its test asked without it. A new address with no line in ASKED fails here.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

const skip = !hasGit;
/** The version in the header as well, in both asks: what goes by the app's version is the same, only the parameter differs. */
const headers = { Origin: "https://beta.stromapp.info", "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site", "X-Strom-App-Version": "3.42.0" };

/** What to ask of each address (by its first words in the bridge's own list), with the code it answers. */
const ASKED: Record<string, [ask: string, code: number][]> = {
  status: [["status", 200], ["status?parts=1", 200], ["status/queue", 200]],
  "tree.ged": [["tree.ged", 200]],
  "images.ged": [["images.ged", 200]],
  archives: [["archives", 200]],
  handover: [["handover/preview?task=T0001&to=person", 200], ["handover/preview", 400], ["handover/texts?task=T0001&to=person", 200], ["handover/jobs/x", 404], [`handover/files/${"0".repeat(64)}`, 404]],
  "ged.state": [["ged.state", 200]],
  image: [[`image/${"0".repeat(64)}`, 404]],
  log: [["log", 200], ["log?since=2026-01-01T00:00:00Z", 200]],
  "whats-new": [["whats-new?lang=cs", 200]],
  recent: [["recent?hours=24", 200]],
  diary: [["diary?days=2", 200], ["diary/search?q=Lhota", 200]],
  finds: [["finds", 200]],
  readers: [["readers?source=S0001", 200], ["readers?media=M0001", 200], ["readers?source=S0099", 404], ["readers", 400]],
  glance: [["glance", 200]],
  people: [["people?q=Vojt", 200]],
  media: [[`media/${"0".repeat(64)}`, 404], [`media/${"0".repeat(64)}?thumb=5`, 400]],
  excerpt: [["excerpt/S0001", 200]],
  excerpts: [["excerpts?missing=1", 200]],
  material: [["material", 200], ["material?files=0", 200], ["material/I0001/uses", 404]],
  waiting: [["waiting/T0001/fix", 404], ["waiting/W-D/preview", 404], ["waiting/W-S-I0001/preview", 404]],
  group: [["group/x/note", 404]],
  device: [["device/here", 200]],
  adopt: [["adopt", 404]],
  transfer: [["transfer", 404]],
  read: [["read/D0001", 404]],
  reads: [["reads", 200]],
  history: [["history", 200], ["history/align?kinds=war", 200]],
  sources: [["sources/split", 200], ["sources/split?all=1", 200]],
  surnames: [["surnames", 200]],
  places: [["places", 200]],
  tasks: [["tasks?days=14", 200], ["tasks/T0001/answer", 404], ["tasks/T0001/undo", 404]],
  quality: [["quality", 200]],
  review: [["review", 200]],
  health: [["health", 200], ["health/builtin", 200]],
  directions: [["directions/people", 200], ["directions/suggest", 200], ["directions/suggest?closed=1", 200]],
  offline: [["offline/B-P0001", 404]],
  queue: [["queue?count=5", 200], ["queue?more=1", 400]],
  find: [["find?q=Lhota", 200]],
  houses: [["houses", 200], ["houses/x", 404]],
  fixes: [["fixes", 200]],
  phone: [["phone", 200]],
  // a stream that does not end: it reads no parameter
  events: [],
};

function get(url: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    http
      .get(url, { agent: false, headers }, (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (text += d));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body: text }));
      })
      .on("error", reject);
  });
}

/** An answer without what the clock alone changes. */
const still = (s: string) => s.replace(/\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)/gu, "<time>").replace(/^(1 TIME|2 TIME) .*$/gmu, "$1").replace(/"(ms|age|ageMs|uptime|took)":\d+/gu, '"$1":0');

test("every address the bridge gives something at answers the same with the app's version in its query", { skip, timeout: 180_000 }, async () => {
  const live = fs.readFileSync(path.join(import.meta.dirname, "..", "..", "src", "core", "live.ts"), "utf8");
  const said = new Set([...live.matchAll(/GET <token>\/([a-z][a-z.-]*)/gu)].map((m) => m[1]!));
  assert.ok(said.size > 30, [...said].join(" "));
  assert.deepEqual([...said].filter((x) => !Object.hasOwn(ASKED, x)), [], "an address with nothing asked of it here");

  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota N 1847–1868", "--kinds", "baptism", "--places", "Lhota", "--years", "1847-1868"]);
  const scans = path.join(w.dir, "scans");
  fs.mkdirSync(scans);
  fs.copyFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", "s0001.jpg"), path.join(scans, "s0001.jpg"));
  await w.ok(["media", "add", scans, "--recordset", "B1"]);
  await w.ok(["source", "add", "Křty Lhota 1850", "--recordset", "B1", "--image", "1", "--media", "M1", "--transcript", "Vojtěch Lhoták"]);
  await w.ok(["task", "add", "Křest", "--level", "locate", "--where", "B1", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    for (const [ask, code] of Object.values(ASKED).flat()) {
      const plain = await get(`${url}/${ask}`);
      assert.equal(plain.status, code, `${ask}: ${plain.body.slice(0, 300)}`);
      const withApp = await get(`${url}/${ask}${ask.includes("?") ? "&" : "?"}app=3.42.0`);
      assert.equal(withApp.status, plain.status, `${ask}: ${withApp.body.slice(0, 300)}`);
      // …what changed by itself meanwhile (a part of the status made ready) is asked once more
      if (still(withApp.body) !== still(plain.body)) assert.equal(still(withApp.body), still((await get(`${url}/${ask}`)).body), ask);
    }
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
