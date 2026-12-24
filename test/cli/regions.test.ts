// Frames of people and houses on photos of the material (spec 188): the agent's proposals (strom input regions
// --propose, in tiles with --within), the person's whole list (--set, POST /material/regions) against the version read,
// a person named by a frame given the photo (K1.3), a send the same as there writing nothing, a find for the agent
// (--find, POST /material/regions/find: preview, tasks of a few photos, those that need none left out), the setting
// regions.auto (the person's alone) and the brief of such a task — proposals only, a person suggested from the photo's
// context. The agent's output stored from a run on public photos (test/fixtures/regions). Synthetic data only
// (made-up names), with diacritics, decomposed input and a name in Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { regionsVersion, REGIONS_ORIGIN } from "../../src/core/regions.ts";
import { materialPersons } from "../../src/core/material.ts";
import type { Input, PhotoRegion, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const UNATTENDED = { env: { AI_AGENT: "1", STROM_NONINTERACTIVE: "1" } };
const APP = "https://beta.stromapp.info";
const images = path.join(import.meta.dirname, "..", "fixtures", "images");
const stored = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "regions", "agent-proposals.json"), "utf8")) as {
  photos: { name: string; proposals: Record<string, unknown>[] }[];
};

const real = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "regions", "agent-run.json"), "utf8")) as typeof stored;
/** Intersection over union of two frames. */
const iou = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): number => {
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return (w * h) / (a.w * a.h + b.w * b.h - w * h);
};

function request(url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(typeof body === "string" ? body : JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let parsed: any = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

const open = (w: World) => Tree.open(w.cwd, w.env);
const input = (w: World, id: string) => open(w).get<Input>(id)!;
const regions = (w: World, id: string): PhotoRegion[] => input(w, id).regions ?? [];
const head = (w: World) => execFileSync("git", ["-C", w.cwd, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const findTasks = (w: World) => open(w).list<Task>("task").filter((t) => !t.retracted && t.origin === REGIONS_ORIGIN);

/** A research of the Lhotáks: three people (one typed decomposed, one in Cyrillic), two photos, a tiny picture, a text. */
async function research(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const ozubec = await person("Ozubec /Lhoták/");
  const bodlak = await person("Bodlák /Lhoták/".normalize("NFD"));
  const boris = await person("Борис /Лхотак/");
  const box = path.join(w.dir, "krabice-fotek");
  fs.mkdirSync(box, { recursive: true });
  fs.copyFileSync(path.join(images, "s0001.jpg"), path.join(box, "svatba Lhoťáků.jpg"));
  fs.copyFileSync(path.join(images, "s0002.jpg"), path.join(box, "dvůr.jpg"));
  fs.copyFileSync(path.join(images, "png-bw.png"), path.join(box, "známka.png"));
  fs.writeFileSync(path.join(box, "dopis.txt"), "Milá Kvítko, posílám fotky ze svatby.\n");
  const got = (await w.ok(["intake", ...["svatba Lhoťáků.jpg", "dvůr.jpg", "známka.png", "dopis.txt"].map((n) => path.join(box, n)), "--person", ozubec, "--json"])).json as { inputs: { id: string }[] };
  const [wedding, yard, stamp, letter] = got.inputs.map((i) => i.id) as [string, string, string, string];
  // the intake's own task: done, so only a find's tasks are in the queue
  for (const t of open(w).list<Task>("task").filter((x) => x.level === "intake")) await w.ok(["task", "drop", t.id, "--reason", "test"]);
  return { ozubec, bodlak, boris, wedding, yard, stamp, letter };
}

test("frames on a photo: the agent proposes (tiles, duplicates, nobody named), the person sets the whole list against its version, a person named gets the photo, the same again writes nothing", opts, async () => {
  const w = new World();
  const clock = fixedClock();
  Object.assign(w.env, clock.env);
  try {
    const r = await research(w);
    // none yet
    const none = (await w.ok(["input", "regions", r.wedding, "--json"])).json;
    assert.deepEqual([none.regions, none.regionsVersion], [[], ""]);
    assert.match((await w.ok(["input", "regions", r.wedding])).out, /no frames/u);

    // the agent proposes: kind and part default to a head, confidence high; a house; a suggestion from the context
    const first = (
      await w.ok(["input", "regions", r.wedding, "--propose", "-", "--replace", "--json"], {
        ...AGENT,
        stdin: JSON.stringify([
          { x: 0.1, y: 0.1, w: 0.1, h: 0.12 },
          { x: 0.4, y: 0.1, w: 0.1, h: 0.12, confidence: "low", suggestPersonId: r.bodlak.toLowerCase() },
          { kind: "house", x: 0.6, y: 0.5, w: 0.39, h: 0.49 },
          { x: 0.101, y: 0.102, w: 0.1, h: 0.12 },
        ]),
      })
    ).json;
    assert.deepEqual([first.added, first.dropped], [3, { confirmed: 0, same: 1 }], "the same head twice: kept once");
    const list = regions(w, r.wedding);
    assert.deepEqual(
      list.map((x) => [x.kind, x.part, x.by, x.state, x.confidence, x.suggestPersonId]),
      [
        ["person", "head", "agent", "proposal", "high", undefined],
        ["person", "head", "agent", "proposal", "low", r.bodlak],
        ["house", undefined, "agent", "proposal", "high", undefined],
      ],
    );
    assert.ok(list.every((x) => /^r[0-9a-f]{10}$/u.test(x.id)));
    assert.equal(first.regionsVersion, regionsVersion(list));
    assert.deepEqual(validateRecord(input(w, r.wedding)), []);
    // nobody given the photo by a proposal
    assert.deepEqual(materialPersons(open(w), input(w, r.wedding)), [r.ozubec]);

    // a tile: its places made the photo's (the right half, the top half of it)
    const tile = (await w.ok(["input", "regions", r.wedding, "--propose", "-", "--within", "0.5,0,0.5,0.5", "--json"], { ...AGENT, stdin: JSON.stringify([{ x: 0.2, y: 0.4, w: 0.2, h: 0.2, part: "figure" }]) })).json;
    assert.equal(tile.added, 1);
    const fig = regions(w, r.wedding).find((x) => x.part === "figure")!;
    assert.deepEqual([fig.x, fig.y, fig.w, fig.h], [0.6, 0.2, 0.1, 0.1]);
    // a head inside a figure is another frame, the same figure again is not
    const again = (await w.ok(["input", "regions", r.wedding, "--propose", "-", "--json"], { ...AGENT, stdin: JSON.stringify([{ x: 0.62, y: 0.2, w: 0.04, h: 0.04 }, { x: 0.6, y: 0.2, w: 0.1, h: 0.1, part: "figure" }]) })).json;
    assert.deepEqual([again.added, again.dropped.same], [1, 1]);

    // the JSON itself as the argument (1216: an agent's shell gave it so, then wrote a file of its own into the research
    // for it): taken as stdin is, refused the same; a path that is no file says the three ways
    const inline = (await w.ok(["input", "regions", r.wedding, "--propose", ' [{"x":0.8,"y":0.8,"w":0.05,"h":0.06,"confidence":"low"}]', "--json"], AGENT)).json;
    assert.equal(inline.added, 1);
    assert.match((await w.ok(["input", "regions", r.wedding])).out, /frames \(6, version [0-9a-f]{12}: 4 heads, 1 figure, 1 house;/u);
    const badInline = await w.run(["input", "regions", r.wedding, "--propose", '[{"x":0.95,"y":0.1,"w":0.1,"h":0.1}]', "--json"], AGENT);
    assert.equal(badInline.json?.code, "material.body");
    const noFile = await w.run(["input", "regions", r.wedding, "--propose", "návrhy-Лхотак.json", "--json"], AGENT);
    assert.deepEqual([noFile.json?.code, noFile.json?.params?.path], ["fs.missing", "návrhy-Лхотак.json"]);
    assert.match(noFile.json?.hint ?? "", /- for stdin, or the JSON list itself/u);
    // a file named like JSON is read as the file
    fs.writeFileSync(path.join(w.cwd, "[tile].json"), JSON.stringify([{ x: 0.8, y: 0.8, w: 0.05, h: 0.06 }]));
    const named = (await w.ok(["input", "regions", r.wedding, "--propose", "[tile].json", "--json"], AGENT)).json;
    assert.deepEqual([named.added, named.dropped.same], [0, 1]);
    fs.rmSync(path.join(w.cwd, "[tile].json"));
    // refused, nothing written: a proposal naming anybody, a frame off the photo, a stranger suggested, no list
    const before = head(w);
    for (const [body, code] of [
      [[{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, personId: r.ozubec }], "material.body"],
      [[{ x: 0.95, y: 0.1, w: 0.1, h: 0.1 }], "material.body"],
      [[{ x: 0.1, y: 0.1, w: 0, h: 0.1 }], "material.body"],
      [[{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, suggestPersonId: "P0099" }], "material.person"],
      [[{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "dog" }], "material.body"],
      [{ x: 1 }, "material.body"],
    ] as const) {
      const got = await w.run(["input", "regions", r.wedding, "--propose", "-", "--json"], { ...AGENT, stdin: JSON.stringify(body) });
      assert.notEqual(got.code, 0, JSON.stringify(body));
      assert.equal(got.json?.code, code, JSON.stringify([body, got.json]));
    }
    // no picture: refused
    const text = await w.run(["input", "regions", r.letter, "--propose", "-", "--json"], { ...AGENT, stdin: "[]" });
    assert.equal(text.json?.code, "material.not-image");
    assert.equal(head(w), before);

    // the person's whole list: an agent never sets it
    const agentSet = await w.run(["input", "regions", r.wedding, "--set", "-", "--json"], { ...AGENT, stdin: "[]" });
    assert.equal(agentSet.json?.code, "material.agent");

    // the person confirms the low proposal as Bodlák (the agent's still), draws Борис, keeps the house's proposal and
    // drops the rest
    const now = regions(w, r.wedding);
    const low = now.find((x) => x.confidence === "low")!;
    const house = now.find((x) => x.kind === "house")!;
    const version = regionsVersion(now);
    const send = [
      { ...low, state: "confirmed", personId: r.bodlak, by: "agent" },
      { x: 0.2, y: 0.55, w: 0.08, h: 0.1, kind: "person", part: "head", personId: r.boris },
      house,
    ];
    const set = (await w.ok(["input", "regions", r.wedding, "--set", "-", "--base", version, "--json"], { stdin: JSON.stringify(send) })).json;
    assert.equal(set.changed, true);
    assert.deepEqual(set.assigned.sort(), [r.bodlak, r.boris].sort(), "both named for the first time: the photo is theirs (K1.3)");
    const kept = regions(w, r.wedding);
    assert.deepEqual(
      kept.map((x) => [x.id === low.id, x.state, x.by, x.personId, x.confidence, x.suggestPersonId]),
      [
        [true, "confirmed", "agent", r.bodlak, undefined, undefined],
        [false, "confirmed", "user", r.boris, undefined, undefined],
        [false, "proposal", "agent", undefined, "high", undefined],
      ],
    );
    assert.deepEqual(new Set(materialPersons(open(w), input(w, r.wedding))), new Set([r.ozubec, r.bodlak, r.boris]));

    // the same again: nothing written; an old version: refused with the frames as they are
    const h = head(w);
    const same = (await w.ok(["input", "regions", r.wedding, "--set", "-", "--base", "abc", "--json"], { stdin: JSON.stringify(kept) })).json;
    assert.deepEqual([same.changed, same.assigned], [false, []]);
    assert.equal(head(w), h);
    const stale = await w.run(["input", "regions", r.wedding, "--set", "-", "--base", version, "--json"], { stdin: "[]" });
    assert.deepEqual([stale.json?.code, stale.json?.params?.version], ["material.regions-changed", regionsVersion(kept)]);
    assert.equal(head(w), h);
    // a made-up proposal, a new frame claimed the agent's, a frame twice: refused
    for (const bad of [[{ ...house, id: "rmadeup" }], [{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "person", by: "agent" }], [kept[1], kept[1]], [{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "house", personId: r.boris }]]) {
      const got = await w.run(["input", "regions", r.wedding, "--set", "-", "--json"], { stdin: JSON.stringify(bad) });
      assert.equal(got.json?.code, "material.body", JSON.stringify([bad, got.json]));
    }
    // taking every frame off takes the photo off nobody
    const off = (await w.ok(["input", "regions", r.wedding, "--set", "-", "--base", regionsVersion(kept), "--json"], { stdin: "[]" })).json;
    assert.deepEqual([off.changed, off.regions], [true, []]);
    assert.equal(input(w, r.wedding).regions, undefined, "none: no field");
    assert.deepEqual(new Set(materialPersons(open(w), input(w, r.wedding))), new Set([r.ozubec, r.bodlak, r.boris]));
  } finally {
    clock.stop();
  }
});

test("the app's Undo brings the agent's proposals back as it made them: confirmed all or one discarded, and undone; never in another form, nor after the agent's new look (spec 188, the app's answer 9)", opts, async () => {
  const w = new World();
  const clock = fixedClock();
  Object.assign(w.env, clock.env);
  try {
    const r = await research(w);
    await w.ok(["input", "regions", r.wedding, "--propose", "-"], {
      ...AGENT,
      stdin: JSON.stringify([
        { x: 0.1, y: 0.1, w: 0.1, h: 0.12 },
        { x: 0.4, y: 0.1, w: 0.1, h: 0.12, confidence: "low", suggestPersonId: r.bodlak },
        { kind: "house", x: 0.6, y: 0.5, w: 0.39, h: 0.49 },
      ]),
    });
    const proposals = regions(w, r.wedding);
    const set = async (list: unknown[], base = regionsVersion(regions(w, r.wedding))) => w.run(["input", "regions", r.wedding, "--set", "-", "--base", base, "--json"], { stdin: JSON.stringify(list) });

    // Confirm all (as unidentified people and a house), then Undo: the proposals back exactly, nothing kept aside
    const all = await set(proposals.map((x) => ({ id: x.id, x: x.x, y: x.y, w: x.w, h: x.h, kind: x.kind, ...(x.part ? { part: x.part } : {}), by: "agent", state: "confirmed" })));
    assert.equal(all.code, 0, all.out);
    assert.ok(regions(w, r.wedding).every((x) => x.state === "confirmed" && !x.confidence && !x.suggestPersonId));
    assert.equal(input(w, r.wedding).regionsProposed?.length, 3, "kept as the agent made them");
    assert.deepEqual(validateRecord(input(w, r.wedding)), []);
    const undo = await set(proposals);
    assert.equal(undo.code, 0, undo.out);
    assert.deepEqual(regions(w, r.wedding), proposals);
    assert.equal(input(w, r.wedding).regionsProposed, undefined, "all back: none aside");

    // Discard proposal (the house), then Undo; the same proposal changed in any way is refused, nothing written
    const house = proposals.find((x) => x.kind === "house")!;
    const low = proposals.find((x) => x.confidence === "low")!;
    assert.equal((await set(proposals.filter((x) => x !== house))).code, 0);
    const h = head(w);
    for (const forged of [
      { ...house, x: house.x + 0.01 },
      { ...house, confidence: "low" },
      { ...house, suggestHouseId: undefined, kind: "person", part: "head" },
      { ...low, id: house.id },
    ]) {
      const got = await set([...proposals.filter((x) => x !== house), forged]);
      assert.equal(got.json?.code, "material.body", JSON.stringify([forged, got.json]));
    }
    assert.equal(head(w), h);
    // as it was: back
    const back = await set([...proposals.filter((x) => x !== house), { ...house }]);
    assert.equal(back.code, 0, back.out);
    assert.deepEqual(regions(w, r.wedding), [...proposals.filter((x) => x !== house), house]);

    // Discard proposal, then the agent's new look (--replace): the earlier proposals come back no more
    assert.equal((await set(proposals.filter((x) => x.id !== low.id))).code, 0);
    assert.equal(input(w, r.wedding).regionsProposed?.[0]?.id, low.id);
    await w.ok(["input", "regions", r.wedding, "--propose", "-", "--replace"], { ...AGENT, stdin: JSON.stringify([{ x: 0.7, y: 0.1, w: 0.1, h: 0.12 }]) });
    assert.equal(input(w, r.wedding).regionsProposed, undefined);
    const late = await set([...regions(w, r.wedding), low]);
    assert.equal(late.json?.code, "material.body");
  } finally {
    clock.stop();
  }
});

test("the agent's stored output on public photos: every frame kept on the photo, a head inside its figure, again the same nothing new, --replace replaces", opts, async () => {
  const w = new World();
  const clock = fixedClock();
  Object.assign(w.env, clock.env);
  try {
    const r = await research(w);
    for (const photo of stored.photos) {
      const out = (await w.ok(["input", "regions", r.yard, "--propose", "-", "--replace", "--json"], { ...AGENT, stdin: JSON.stringify(photo.proposals) })).json;
      assert.equal(out.added + out.dropped.same, photo.proposals.length, photo.name);
      // a head and its figure are two frames, people standing close two people: nothing of the agent's left out
      assert.deepEqual(out.dropped, { confirmed: 0, same: 0 }, photo.name);
      const list = regions(w, r.yard);
      assert.equal(list.length, out.added);
      for (const x of list) {
        assert.ok(x.x >= 0 && x.y >= 0 && x.x + x.w <= 1.0001 && x.y + x.h <= 1.0001, JSON.stringify(x));
        assert.equal(x.state, "proposal");
      }
      assert.ok(list.filter((x) => x.confidence === "low").length <= photo.proposals.filter((p) => p.confidence === "low").length);
      // again: nothing new
      const twice = (await w.ok(["input", "regions", r.yard, "--propose", "-", "--json"], { ...AGENT, stdin: JSON.stringify(photo.proposals) })).json;
      assert.equal(twice.added, 0, photo.name);
      assert.equal(regionsVersion(regions(w, r.yard)), out.regionsVersion);
    }
    // a real agent's run on 02 and 05 (1216): the people are its heads — fifteen and fourteen as the figures of the
    // look before, not the thirty frames of head and figure; each head of the run on a head of the look before,
    // proposed after it nearly all the same (a find again without --replace adds little); the listing counts people
    for (const run of real.photos) {
      const before = stored.photos.find((p) => p.name === run.name)!;
      const out = (await w.ok(["input", "regions", r.yard, "--propose", JSON.stringify(before.proposals), "--replace", "--json"], AGENT)).json;
      const counted = (await w.ok(["input", "regions", r.yard])).out;
      const figures = before.proposals.filter((p) => p.part === "figure").length;
      assert.match(counted, new RegExp(`: ${figures} heads, ${figures} figures`, "u"), run.name);
      const heads = run.proposals.filter((p) => (p.kind ?? "person") === "person" && (p.part ?? "head") === "head");
      assert.equal(heads.length, figures, `${run.name}: a head a person`);
      const theirs = out.regions.filter((x: PhotoRegion) => x.part === "head");
      for (const h of heads) assert.ok(theirs.some((x: PhotoRegion) => iou(x, h as never) >= 0.4), `${run.name}: ${JSON.stringify(h)} on a head`);
      const again = (await w.ok(["input", "regions", r.yard, "--propose", "-", "--json"], { ...AGENT, stdin: JSON.stringify(run.proposals) })).json;
      assert.ok(again.added <= 2, `${run.name}: ${again.added} new`);
      const replaced = (await w.ok(["input", "regions", r.yard, "--propose", "-", "--replace"], { ...AGENT, stdin: JSON.stringify(run.proposals) })).out;
      assert.match(replaced, new RegExp(`${run.proposals.length} frame\\(s\\) on the photo: ${figures} heads${run.name === "05" ? ", 1 house" : ""}$`, "mu"), replaced);
    }
    // the biggest (a wedding of a hundred): under the limit, the houses there
    const big = stored.photos.find((p) => p.name === "01")!;
    await w.ok(["input", "regions", r.yard, "--propose", "-", "--replace"], { ...AGENT, stdin: JSON.stringify(big.proposals) });
    assert.equal(regions(w, r.yard).filter((x) => x.kind === "house").length, 3);
    assert.ok(regions(w, r.yard).filter((x) => x.confidence === "low").length >= 40);
    // shown to a person and an agent
    const shown = (await w.ok(["material", "show", r.yard])).out;
    assert.match(shown, /frames \(\d+, version [0-9a-f]{12}/u);
    assert.match((await w.ok(["input", "show", r.yard])).out, /proposal \(low\) person\/head/u);
  } finally {
    clock.stop();
  }
});

test("a find for the agent: preview, tasks of a few photos, those that need none left out, its brief slim with whom the photo is of; regions.auto the person's alone; the bridge", opts, async () => {
  const w = new World();
  const clock = fixedClock();
  Object.assign(w.env, clock.env);
  try {
    const r = await research(w);
    await w.ok(["input", "regions", r.yard, "--propose", "-"], { ...AGENT, stdin: JSON.stringify([{ x: 0.1, y: 0.1, w: 0.1, h: 0.1 }]) });
    // preview: nothing written
    const h = head(w);
    const dry = (await w.ok(["input", "regions", "--find", "--dry-run", r.wedding, r.yard, r.stamp, r.letter, "--json"])).json;
    assert.deepEqual([dry.preview, dry.photos, dry.tasks, dry.skipped], [true, 1, 1, { has: 1, small: 1, notImage: 1 }]);
    assert.equal(dry.estimate.measured, false);
    assert.equal(head(w), h);
    assert.equal(findTasks(w).length, 0);
    // asked: one task, at the top; again: queued, none more
    const asked = (await w.ok(["input", "regions", "--find", "--top", "--replace-proposals", r.wedding, r.yard, "--json"])).json;
    assert.deepEqual([asked.photos, asked.tasks.length], [2, 1]);
    const [task] = findTasks(w);
    assert.deepEqual([task!.level, task!.where, task!.state, !!task!.queueAt], ["intake", [r.wedding, r.yard], "open", true]);
    assert.match(task!.what, /Lhoťáků/u, "named in the research language, its title");
    const twice = (await w.ok(["input", "regions", "--find", r.wedding, "--json"])).json;
    assert.deepEqual([twice.tasks, twice.skipped], [[], { queued: 1 }]);
    const shown = (await w.ok(["input", "regions", r.wedding, "--json"])).json;
    assert.deepEqual([shown.find.task, shown.find.state, shown.find.ahead], [task!.id, "queued", 0]);
    // inside an agent's session: not the agent's to ask
    // the brief: its own method, whom the photo is of, nothing of the people's research
    const brief = (await w.ok(["brief", task!.id])).out;
    assert.match(brief, /# Method: people and houses on photos/u);
    assert.match(brief, new RegExp(`whom it is of .*${r.ozubec} Ozubec Lhoták`, "u"));
    assert.match(brief, /strom input regions/u);
    assert.doesNotMatch(brief, /# Method: processing an input/u);
    // the agent works it: proposals only; the photo stays as it was sorted
    await w.ok(["session", "start", task!.id], AGENT);
    const inSession = await w.run(["input", "regions", "--find", r.wedding, "--json"], AGENT);
    assert.notEqual(inSession.code, 0);
    await w.ok(["input", "regions", r.wedding, "--propose", "-", "--replace"], { ...AGENT, stdin: JSON.stringify([{ x: 0.3, y: 0.3, w: 0.1, h: 0.1 }]) });
    await w.ok(["session", "close", "--done", "dvě fotky, tři hlavy", "--next", "nic"], AGENT);
    assert.equal(input(w, r.wedding).state, "new", "a find sorts nothing");
    assert.equal((await w.ok(["input", "regions", r.wedding, "--json"])).json.find.state, "done");

    // regions.auto: an agent never turns it on; the person does — a photo sorted gets a find
    const agentOn = await w.run(["config", "set", "regions.auto", "on", "--for-tree"], UNATTENDED);
    assert.equal(agentOn.code, 4, agentOn.out + agentOn.err);
    await w.ok(["config", "set", "regions.auto", "on", "--for-tree"], { tty: true });
    await w.ok(["input", "sort", r.wedding, r.stamp, "--as", "photo", "--person", r.ozubec], AGENT);
    assert.equal(findTasks(w).filter((t) => t.state === "open").length, 0, "the wedding has frames, the stamp is too small");
    await w.ok(["input", "regions", r.yard, "--set", "-"], { stdin: "[]" });
    await w.ok(["input", "sort", r.yard, "--as", "photo"], AGENT);
    assert.equal(findTasks(w).filter((t) => t.state === "open").length, 0, "looked at already, its frame turned down: not looked at again by itself (spec 199)");
    const box = path.join(w.dir, "další fotky");
    fs.mkdirSync(box);
    // another picture: the same one, a comment byte more
    fs.writeFileSync(path.join(box, "zahrada.jpg"), Buffer.concat([fs.readFileSync(path.join(images, "s0002.jpg")), Buffer.from([0])]));
    const garden = ((await w.ok(["intake", path.join(box, "zahrada.jpg"), "--json"])).json as { inputs: { id: string }[] }).inputs[0]!.id;
    await w.ok(["input", "sort", garden, "--as", "photo"], AGENT);
    const auto = findTasks(w).filter((t) => t.state === "open");
    assert.deepEqual(auto.map((t) => t.where), [[garden]]);
    assert.equal(auto[0]!.queueAt, undefined, "the end of the queue");

    // the bridge
    w.env.STROM_LIVE_POLL_MS = "100";
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const status = (await request(`${url}/status`)).body;
      assert.ok(Array.isArray(status.features), JSON.stringify(status).slice(0, 400));
      for (const f of ["material.regions", "material.regions.find", "regions.auto"]) assert.ok(status.features.includes(f), f);
      assert.ok((BRIDGE_FEATURES as readonly string[]).includes("material.regions"));
      assert.deepEqual(status.regions, { auto: true });
      const file = ((await request(`${url}/material`)).body.files as any[]).find((f) => f.id === r.wedding);
      assert.equal(file.regions.length, 1);
      assert.equal(file.regionsVersion, regionsVersion(file.regions));
      assert.equal(file.regionsFind.state, "done");
      // a zero send: 200, nothing written
      const before = head(w);
      const zero = await request(`${url}/material/regions`, "POST", { id: r.wedding, regions: file.regions, base: file.regionsVersion });
      assert.deepEqual([zero.status, zero.body.changed, zero.body.assigned], [200, false, []], JSON.stringify(zero.body));
      assert.equal(head(w), before);
      // another version: 409 with the frames as they are
      const old = await request(`${url}/material/regions`, "POST", { id: r.wedding, regions: [], base: "000000000000" });
      assert.deepEqual([old.status, old.body.code, old.body.regionsVersion], [409, "material.regions-changed", file.regionsVersion], JSON.stringify(old.body));
      assert.equal(old.body.regions.length, 1);
      // the person confirms it as Борис: the photo theirs
      const ok = await request(`${url}/material/regions`, "POST", { id: r.wedding, regions: [{ ...file.regions[0], state: "confirmed", personId: r.boris }], base: file.regionsVersion });
      assert.equal(ok.status, 200, JSON.stringify(ok.body));
      assert.deepEqual([ok.body.changed, ok.body.assigned, ok.body.files[0].regions[0].personId], [true, [r.boris], r.boris]);
      assert.equal(ok.body.people[r.boris], "Борис Лхотак");
      assert.notEqual(head(w), before);
      // refused: what is no picture, no such file, a person the research lacks, a bad body
      assert.deepEqual([(await request(`${url}/material/regions`, "POST", { id: r.letter, regions: [] })).body.code], ["material.not-image"]);
      assert.equal((await request(`${url}/material/regions`, "POST", { id: "I0999", regions: [] })).status, 404);
      const nobody = await request(`${url}/material/regions`, "POST", { id: r.wedding, regions: [{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "person", personId: "P0099" }] });
      assert.deepEqual([nobody.status, nobody.body.code], [404, "material.person"]);
      assert.equal((await request(`${url}/material/regions`, "POST", { id: r.wedding, regions: "x" })).body.code, "material.body");
      assert.equal((await request(`${url}/material/regions`, "POST", { id: r.wedding, regions: [], more: 1 })).body.code, "material.body");
      // a find: preview, then asked
      const preview = await request(`${url}/material/regions/find`, "POST", { ids: [r.wedding, r.letter], replaceProposals: true, preview: true });
      assert.deepEqual([preview.status, preview.body.preview, preview.body.photos, preview.body.skipped], [200, true, 1, { notImage: 1 }], JSON.stringify(preview.body));
      const find = await request(`${url}/material/regions/find`, "POST", { ids: [r.wedding], replaceProposals: true });
      assert.equal(find.status, 200, JSON.stringify(find.body));
      assert.equal(find.body.tasks.length, 1);
      assert.equal(find.body.files[0].regionsFind.state, "queued");
      assert.equal((await request(`${url}/material/regions/find`, "POST", { ids: [] })).body.code, "material.body");
      // the setting: off from the app
      const offed = await request(`${url}/settings/regions`, "POST", { auto: false });
      assert.deepEqual([offed.status, offed.body.regions], [200, { auto: false }], JSON.stringify(offed.body));
      assert.equal((await request(`${url}/settings/regions`, "POST", { auto: "on" })).body.code, "settings.body");
      assert.deepEqual((await request(`${url}/status`)).body.regions, { auto: false });
    } finally {
      await w.run(["live", "stop"]);
    }
    // an archive: frames the person's still, a find and its setting neither offered nor taken
    await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    const bare = (await w.ok(["live", "start", "--json"])).json as { url: string };
    try {
      const status = (await request(`${bare.url}/status`)).body;
      assert.deepEqual(["material.regions", "material.regions.find", "regions.auto"].map((f) => status.features.includes(f)), [true, false, false]);
      assert.equal(status.regions, undefined);
      assert.equal((await request(`${bare.url}/material/regions/find`, "POST", { ids: [r.yard] })).status, 403);
    } finally {
      await w.run(["live", "stop"]);
    }
  } finally {
    clock.stop();
  }
});
