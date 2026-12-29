// What the Strom app hears of the tasks an archive's signature took from the person (spec 211 §9, src/core/live.ts):
// how many the agent takes once they are gone through, how many are the person's again when it is taken back, and at each
// that waits why a person does it — in /status, in the glance of a device, never more to a device than to look at.

import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { archivesWorld, browser, device, item, request } from "../archives-app.ts";
import { openAsk, requeuedAsk, writeSigned } from "../../src/core/archivesign.ts";
import { followSignedAll } from "../../src/core/signedwait.ts";
import { signBasis } from "../../src/core/signed.ts";
import { keptOf, knownTerms, loadArchives, updateArchives } from "../../src/core/terms.ts";
import type { Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";

const made: World[] = [];
let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());
afterEach(async () => {
  for (const w of made.splice(0)) {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

const HAND = "rucni.example";
const PAGE = `https://${HAND}/hledat?obec=Lhota`;

test("signed: how many the agent takes, said once they are gone through; taken back: how many are the person's again; what waits says why", { skip: !hasGit || process.platform === "win32", timeout: 240_000 }, async () => {
  const w = new World();
  made.push(w);
  const { url } = await archivesWorld(w, clock.env, {
    before: async () => {
      // T2 the search by hand at the archive, T3 a login only the person has
      for (const t of ["Hledat Jana", "Účet v archivu"]) await w.ok(["task", "add", t, "--level", "link", "--where", "matriky", "--why", "a", "--done-when", "b"]);
      await w.ok(["task", "wait", "T2", "--on", "prohledat web", "--kind", "web", "--url", PAGE]);
      await w.ok(["task", "wait", "T3", "--on", "přihlásit se", "--kind", "web", "--url", `https://${HAND}/ucet`, "--by-hand", "login"]);
    },
  });
  w.env.STROM_TEST_ANCESTRY = "";
  const get = async (p: string, headers: Record<string, string> = browser) => {
    for (let i = 0; ; i++) {
      const r = await request("GET", `${url}/${p}`, undefined, headers);
      if (r.status !== 503 || i > 40) return r.body;
      await new Promise((r) => setTimeout(r, 100));
    }
  };
  const until = async <T>(get: () => Promise<T>, ok: (v: T) => boolean): Promise<T> => {
    for (let i = 0; ; i++) {
      const v = await get();
      if (ok(v) || i > 80) return v;
      await new Promise((r) => setTimeout(r, 100));
    }
  };
  const whys = (list: { id: string; byHand?: unknown }[]) => Object.fromEntries(list.map((x) => [x.id, x.byHand]));
  const waits = async () => whys((await get("status")).waiting);
  const HANDS = { why: "terms", archive: HAND };
  const LOGIN = { why: "login", archive: HAND };

  const first = await waits();
  assert.deepEqual([first.T0002, first.T0003], [HANDS, LOGIN]);
  assert.deepEqual(whys((await get("glance")).waiting.items), first, "the glance says the same");
  const rev = (await get("archives")).rev;

  // the person's yes in the research's window, its tasks gone through there
  const ask = (await request("POST", `${url}/archives/sign`, { key: HAND, do: "start" })).body;
  openAsk(w.env, ask.req);
  assert.equal(writeSigned(w.env, { req: ask.req, seen: keptOf(loadArchives(w.env), [HAND]), hosts: [HAND], nets: [] }), "signed");
  const said = async () => (await get("status")).archives.sign;
  const between = await said();
  assert.deepEqual([between.state, between.opened, "requeued" in between], ["waiting", true, false]);
  const moved = followSignedAll(w.env, [w.cwd], undefined, "take");
  assert.deepEqual(moved.map((m) => m.ids), [["T0002"]], "the login stays the person's");
  requeuedAsk(w.env, ask.req, 1);
  const done = await said();
  assert.deepEqual([done.state, done.requeued], ["signed", 1]);
  const list = await get("archives");
  assert.notEqual(list.rev, rev);
  assert.deepEqual([item(list, HAND).route, item(list, HAND).signed.covers], ["signed", ["search", "pages", "images"]]);
  assert.deepEqual(await until(waits, (v) => !("T0002" in v)), { T0003: LOGIN });

  // a device looks at it, and hears nothing of a request to sign
  const phone = item(await get("archives", device), HAND);
  assert.deepEqual([phone.route, phone.signed.covers, "signable" in phone], ["signed", ["search", "pages", "images"], false]);
  assert.equal("sign" in ((await get("status", device)).archives ?? {}), false);

  // taken back: the task is the person's again under its own id
  const back = await request("POST", `${url}/archives/revoke`, { key: HAND });
  assert.deepEqual([back.status, back.body.returned, back.body.item.route, "signed" in back.body.item], [200, 1, "manual", false], back.text);
  assert.notEqual(back.body.rev, list.rev);
  assert.deepEqual(await until(waits, (v) => "T0002" in v), { T0002: HANDS, T0003: LOGIN });
  assert.equal(Tree.open(w.cwd, w.env).get<Task>("T0002")!.state, "waiting");
  const again = await request("POST", `${url}/archives/revoke`, { key: HAND });
  assert.deepEqual([again.status, again.body.returned], [200, 0]);

  // a signature of before, for the images alone: the search there is still by hand, and says why as with none
  const basis = signBasis(knownTerms(w.env), HAND, [])!;
  updateArchives(w.env, (s) => {
    for (const h of basis.hosts) s.archives[h] = { signed: { at: "2026-11-10T10:00:00.000Z", ...basis.basis, tree: "t1" } };
  });
  const images = await until(async () => item(await get("archives"), HAND), (v) => v.route === "signed");
  assert.deepEqual([images.route, images.signed?.covers], ["signed", ["images"]]);
  assert.deepEqual(await waits(), { T0002: HANDS, T0003: LOGIN });
  assert.deepEqual(whys((await get("glance")).waiting.items), { T0002: HANDS, T0003: LOGIN });
});
