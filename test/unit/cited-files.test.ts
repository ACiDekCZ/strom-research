// The paths a family tree of another program gives (spec 214, core/citedfiles.ts), read by their words alone — nothing
// of the disk is asked before the person's yes — and the room on the disk found before the first copy.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { foldersOf, FOLDERS_ASKED, pathSaid, storeFound, type Looked } from "../../src/core/citedfiles.ts";
import { encodeImage } from "../../src/image/index.ts";
import { halves } from "../image-samples.ts";

test("what a path says: where it is here, else why it is not read — never a server, a device, a hidden folder or a stream", () => {
  const said = (file: string, platform: NodeJS.Platform, folder?: string) => {
    const s = pathSaid(file, { platform, folder });
    return s.at ?? s.why;
  };
  for (const [file, mac, win] of [
    ["F:\\foto\\a.jpg", "computer", "F:\\foto\\a.jpg"],
    ["F:/foto/a.jpg", "computer", "F:\\foto\\a.jpg"],
    ["F:a.jpg", "computer", "computer"],
    ["/Users/jan/foto/a.jpg", "/Users/jan/foto/a.jpg", "computer"],
    ["file:///Users/jan/fo%20to/a.jpg", "/Users/jan/fo to/a.jpg", "computer"],
    ["file:///C:/foto/a.jpg", "computer", "C:\\foto\\a.jpg"],
    ["file://localhost/foto/a.jpg", "/foto/a.jpg", "computer"],
    ["file://server/foto/a.jpg", "network", "network"],
    ["\\\\server\\foto\\a.jpg", "network", "network"],
    ["//server/foto/a.jpg", "network", "network"],
    ["\\\\?\\C:\\foto\\a.jpg", "network", "network"],
    ["\\\\.\\PhysicalDrive0", "network", "network"],
    ["/net/server/a.jpg", "system", "computer"],
    ["/x/../dev/zero", "system", "computer"],
    ["/Users/jan/.ssh/id.jpg", "hidden", "computer"],
    ["C:\\Users\\jan\\.ssh\\id.jpg", "computer", "hidden"],
    ["C:\\foto\\a.jpg:tajne", "name", "name"],
    ["C:\\foto\\NUL.jpg", "system", "system"],
    ["/foto/\u202Egpj.a", "name", "name"],
    ["/foto/<b>a.jpg", "name", "name"],
    ["/foto/..", "name", "name"],
    ["", "name", "name"],
    [`/${"a".repeat(2000)}.jpg`, "name", "name"],
  ] as const) {
    assert.equal(said(file, "darwin"), mac, `${file} here on macOS`);
    assert.equal(said(file, "win32"), win, `${file} here on Windows`);
  }
  // a relative one: from the family tree's folder, with either slash; without the folder known it is nowhere
  assert.equal(said("foto\\Žofie.jpg", "linux", "/home/jan/rodokmen"), "/home/jan/rodokmen/foto/Žofie.jpg");
  assert.equal(said("../jine/a.jpg", "linux", "/home/jan/rodokmen"), "/home/jan/jine/a.jpg");
  assert.equal(said("foto/a.jpg", "win32", "D:\\rodokmen"), "D:\\rodokmen\\foto\\a.jpg");
  assert.equal(said("foto/a.jpg", "linux"), "computer");
});

test("the question names at most a dozen folders: those side by side as the one they are in, never the whole home; the rest waits, counted", () => {
  const at = (...p: string[]) => path.join(path.parse(process.cwd()).root, ...p);
  const many = Array.from({ length: 40 }, (_, i) => at("Users", "jan", "foto", `rok ${i}`, "a.jpg"));
  assert.deepEqual(foldersOf(many), { folders: [{ dir: at("Users", "jan", "foto"), files: 40, below: true }], left: 0 });
  assert.deepEqual(foldersOf([many[0]!, many[0]!.replace("a.jpg", "b.jpg")]), { folders: [{ dir: path.dirname(many[0]!), files: 2 }], left: 0 });
  const apart = Array.from({ length: 20 }, (_, i) => at(`disk${i}`, "a.jpg"));
  const got = foldersOf(apart);
  assert.equal(got.folders.length, FOLDERS_ASKED);
  assert.equal(got.left, 20 - FOLDERS_ASKED);
});

test("too little room on the disk is said before anything is copied; enough: copied whole", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom citedfiles "));
  try {
    const shared = path.join(dir, "shared");
    fs.mkdirSync(shared);
    const looked: Looked[] = [20, 24].map((w) => {
      const p = path.join(dir, `s${w}.jpg`);
      fs.writeFileSync(p, encodeImage(halves(w, 20), "jpeg", 90));
      return { state: "found", want: { file: p, sources: [], owners: [] }, path: p };
    });
    assert.throws(() => storeFound(shared, looked, { max: 1e9, free: 1000 }), (e: { code?: string }) => e.code === "input.files.space");
    assert.deepEqual(fs.readdirSync(shared), []);
    const { stored, refused } = storeFound(shared, looked, { max: 1e9, free: 1e12 });
    assert.deepEqual([stored.length, refused.length], [2, 0]);
    for (const f of stored) assert.deepEqual(fs.readFileSync(path.join(shared, f.rel)), fs.readFileSync(f.path));
    // already there: no room needed
    assert.equal(storeFound(shared, looked, { max: 1e9, free: 0 }).stored.length, 2);
    // over the limit of one file
    assert.deepEqual(storeFound(shared, looked, { max: 10, free: 1e12 }).refused.map((r) => r.why), ["big", "big"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
