// The bridge over a large write that ended by force and cannot be taken back (its note damaged): a send of the Strom app
// is not written beside what is left, the app gets the reason and its code; written once the write is taken back.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { ended } from "./write-ended.helpers.ts";

const APP = { Origin: "https://beta.stromapp.info", "Content-Type": "text/plain; charset=utf-8" };

test("a send over a write that cannot be taken back: nothing written, told why; sent again once it is taken back, each person once", { skip: !hasGit || process.platform === "win32" }, async () => {
  const s = await ended();
  const left = s.files();
  const note = fs.readFileSync(s.note, "utf8");
  fs.writeFileSync(s.note, "");
  const own = fs.readFileSync(path.join(s.w.dir, "own.ged"), "utf8");
  const send = own.replace(/^0 TRLR/mu, "0 @N1@ INDI\n1 NAME Žofie /Lhotová/\n1 SEX F\n0 TRLR");
  const url = (await s.w.ok(["live", "start", "--json"])).json.url as string;
  interface Sent { state: string; reason?: string; reasonCode?: string; error?: string; code?: string; intake?: string }
  const post = async () => {
    const r = await fetch(`${url}/sync`, { method: "POST", body: send, headers: APP });
    let got = (await r.json()) as Sent;
    // (answered before it was written: what became of it is in /status)
    for (let n = 0; r.status === 202 && n < 300; n++) {
      const st = await fetch(`${url}/status?poll=1`, { headers: APP });
      const mine = st.status === 200 ? ((await st.json()) as { sends?: Sent[] }).sends?.[0] : undefined;
      if (mine && mine.state !== "pending") return { status: 0, got: mine };
      await new Promise((done) => setTimeout(done, 100));
    }
    return { status: r.status, got };
  };
  try {
    const refused = await post();
    assert.equal(refused.got.reasonCode, "sync.unfinished", JSON.stringify(refused));
    assert.notEqual(refused.status, 200);
    assert.deepEqual(s.files(), left, "nothing written beside it, nobody gone");
    const log = fs.readFileSync(path.join(s.w.cwd, ".strom", "live.log"), "utf8");
    assert.equal(log.match(/cannot be taken back now \(unread\)/gu)?.length, 1, "said once");
    fs.writeFileSync(s.note, note);
    const written = await post();
    assert.ok(written.status === 200 || written.got.state === "written", JSON.stringify(written));
    assert.equal(s.count(), 31);
    await s.w.ok(["check"]);
  } finally {
    await s.w.ok(["live", "stop"]);
    s.w.cleanup();
  }
});
