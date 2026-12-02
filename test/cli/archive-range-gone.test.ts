// The range of images through the agent's browser (spec 132: strom media save --images, strom allow archive --range)
// is gone — batches of spec 155 save the images. A consent to a range an older strom kept in the person's archives
// stays harmless: nothing reads it, the next write drops it, the way through the browser kept (1201).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, fakeConnector, readJsonFile } from "../helpers.ts";

const opts = { skip: !hasGit };

test("an older consent to a range in the archives: read as before, dropped at the next write, the way kept; --range and --images refused, pointing to what is", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await fakeConnector(w, "zkusebni", "", { automation: "restricted", terms: "https://archive.example.org/terms" });
    const file = path.join(w.env.STROM_CONFIG_DIR!, "archives.json");
    const old = { at: "2026-11-20T10:00:00.000Z", by: "terminal" };
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ archives: { "archive.example.org": { way: "browser", ...old, range: old } }, pending: [] }, null, 2));
    // read as before: the list of the archives, the way through the browser
    const list = await w.ok(["allow", "archive", "--json"]);
    assert.doesNotMatch(JSON.stringify(list.json), /"range"/u);
    assert.match((await w.ok(["allow", "archive"])).out, /archive\.example\.org/u);
    // the next write (stricter: anybody may) drops it, the person's way kept
    await w.ok(["allow", "archive", "zkusebni", "--level", "manual"]);
    const rec = readJsonFile(file).archives["archive.example.org"];
    assert.equal(rec.way, "browser");
    assert.equal(rec.range, undefined);
    // the consent to a range is no option any more
    const range = await w.run(["allow", "archive", "archive.example.org", "--range"]);
    assert.equal(range.code, 2, range.out + range.err);
    assert.match(range.err, /--range/u);
    // a range of images for media save: its --image named, with what it takes
    await w.ok(["task", "add", "Křest Lhotáka", "--level", "locate", "--where", "Lhota", "--why", "a", "--done-when", "b"]);
    const images = await w.run(["media", "save", "T0001", "--images", "3-5", "--at", "https://archive.example.org/book/1?image={n}"]);
    assert.equal(images.code, 2, images.out + images.err);
    assert.match(images.err, /--image <n>/u);
  } finally {
    w.cleanup();
  }
});
