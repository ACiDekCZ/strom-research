// The two readings of an entry held against each other (core/readcompare.ts, spec 193 K1.5): strom read of the second
// reader says at the end whether it read the same at what the facts stand on, or otherwise with both readings and what to
// do; GET /readers says it of each image (agrees, differs with its conflicts, clear, skipped) with the marks of the
// excerpts that are of it; an archive nothing of it. The first reading is one a reader really wrote
// (test/fixtures/readings, of a made-up book); the readers here are stand-ins.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { readersWorld } from "../reader-stand-ins.ts";
import { parseReport } from "../../src/core/reader.ts";
import { datesDiffer } from "../../src/core/readcompare.ts";
import { compareWords, wordsOf } from "../../src/core/readwords.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 180_000 };
const real = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "readings", "2026-01-15-B0001-31-60-1.md"), "utf8");
/** What a reader really wrote of one image: its first entry found. */
const FIRST = /^result: found\n(?:(?!## ).*\n)*/mu.exec(real)![0].trimEnd() + "\n";
const SAME = "result: found\nentries: vlevo, 3. zápis: 14. März 1849 · Joannes Dworzak, 59 Jahre · Wittwe Maria\ncertainty: Dworzak 90 %\n";
const OTHER = SAME.replace("14. März 1849", "14. März 1848").replace("Joannes Dworzak", "Joannes Dworzik");

const get = (url: string): Promise<any> =>
  new Promise((resolve, reject) => {
    http.get(url, { agent: false, headers: { Origin: "https://beta.stromapp.info", "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site" } }, (res) => {
      let text = "";
      res.setEncoding("utf8").on("data", (d) => (text += d)).on("end", () => resolve(JSON.parse(text)));
    }).on("error", reject);
  });

async function world(mode: string) {
  const x = await readersWorld();
  await x.w.ok(["agents", "second", mode, "--with", "codex", "--model", "gpt-lhota"], { tty: true, answers: ["a"] });
  const env = (name: string, block: string) => ({ env: { CLAUDECODE: "1", [`FAKE_${name}_BLOCK`]: block } });
  await x.w.ok(["read", "B1", "--images", "1", "--question", "Úmrtí Dvořáků"], env("CLAUDE", FIRST));
  await x.w.ok(["source", "add", "Úmrtí Jana Dvořáka", "--kind", "death", "--recordset", "B1", "--clip", "B1:1@0.1,0.4,0.5,0.1", "--transcript", "14. März 1849 Joannes Dworzak, 59 Jahre", "--information", "primary"]);
  await x.w.ok(["person", "add", "Jan /Dvořák/", "--sex", "M", "--died", "14 MAR 1849", "--cite", "S1"], { env: { CLAUDECODE: "1" } });
  const again = (block: string) => x.w.ok(["read", "M1", "--blind", "--crop", "0.1,0.4,0.5,0.1"], env("CODEX", block));
  return { ...x, again };
}

test("dates and names of two readings, on what a reader really wrote and on others of its shape", () => {
  const words = new Set(wordsOf("Jan Dvořák 14 3 1849").map((w) => w.key));
  const entries = parseReport(real).filter((b) => b.result === "found").flatMap((b) => b.entries ?? []).join("\n");
  assert.match(entries, /14\. März 1849/u);
  assert.deepEqual(datesDiffer(entries, "14. März 1849, Dworzak", words), []);
  assert.deepEqual(datesDiffer(entries, "14. März 1848, Dworzak", words), [{ first: "14. März 1849", second: "14. März 1848" }]);
  assert.deepEqual(datesDiffer(entries, "24. März 1849, Dworzak", words), [{ first: "14. März 1849", second: "24. März 1849" }]);
  assert.deepEqual(datesDiffer("14. 3. 1849", "14. 5. 1849", words), [{ first: "14. 3. 1849", second: "14. 5. 1849" }]);
  // in words and in numbers, another entry's date, none at all: no difference
  for (const t of ["14/3 1849", "14. brezna 1849", "2. května 1861", "Dworzak"]) assert.deepEqual(datesDiffer(entries, t, words), [], t);
  assert.deepEqual(compareWords(entries, "Joannes Dworzik", words).differ, [{ first: "Dworzak", second: "Dworzik" }]);
  assert.deepEqual(compareWords(entries.normalize("NFD"), "Joannes Dworzak", words).differ, []);
});

test("the same reading: said, nothing more to do; GET /readers agrees, with the marks of its excerpts", opts, async () => {
  const { w, again } = await world("always");
  try {
    const r = await again(SAME);
    assert.match(r.out, /compared with the first reading of S0001: the same \(.*Dworzak/u);
    assert.doesNotMatch(r.out, /conflict add/u);
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const image = (await get(`${url}/readers?source=S0001`)).images[0];
    assert.deepEqual(image.second, { state: "agrees" });
    assert.equal(image.clips.length, 1);
    assert.match(image.clips[0], /^c[0-9a-f]{10}$/u);
    assert.deepEqual((await get(`${url}/readers?media=M0001`)).images[0], image, "asked by the image: the same");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("another reading: both said with a conflict to add; once it is added GET /readers names it; an archive says none of it", opts, async () => {
  const { w, again } = await world("always");
  try {
    const r = await again(OTHER);
    assert.match(r.out, /S0001: .*"Dworzak" ↔ "Dworzik".*"14\. März 1849" ↔ "14\. März 1848" read otherwise/u);
    assert.match(r.out, /both reports named in a note \(\S+ and \S+\)/u);
    assert.match(r.out, /strom conflict add .*--claim "S0001: Dworzak" --claim "S0001: Dworzik"/u);
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const second = async () => (await get(`${url}/readers?source=S0001`)).images[0].second;
    assert.equal(await second(), undefined, "no conflict yet: the app would say there is one");
    await w.ok(["conflict", "add", "Rok úmrtí", "--about", "P2", "--fact", "DEAT", "--claim", "S0001: 1849", "--claim", "S0001: 1848"]);
    assert.deepEqual(await second(), { state: "differs", conflicts: ["X0001"] });
    await w.ok(["live", "stop"]);
    await w.ok(["mode", "archive"], { tty: true });
    const arch = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const image = (await get(`${arch.url}/readers?source=S0001`)).images[0];
    assert.equal(image.second, undefined);
    assert.equal(image.clips.length, 1, "which excerpt is of it: no word of an agent");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("smart: a first reading without a doubt is clear; a text of a reader's in the command is plain", opts, async () => {
  const { w, again } = await world("smart");
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    assert.deepEqual((await get(`${url}/readers?source=S0001`)).images[0].second, { state: "clear" });
    const r = await again('result: found\nentries: 14. März 1849 · Joannes Dworza$(id)"k`x`, 59 Jahre\n');
    const command = /strom conflict add.*/u.exec(r.out)?.[0] ?? "";
    assert.doesNotMatch(command, /[$`]/u);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
