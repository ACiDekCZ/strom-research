// A child moved after a person's decision of a hypothesis (spec 194 K5.1–K5.3): the decided variant names the child in a
// family while it has birth parents in another — the decision says so with the command, What waits offers it, the
// person moves it (strom hypothesis move, or the Strom app's POST device/hypothesis/<H…>/move) or leaves it (--keep).
// One change kept with the decision: opened again or decided otherwise, the child is back where it was. An agent the
// person lets decide moves it itself with its decision; What waits says it with Undo (spec 194 K5.1, 2026-12-18). A decision resting on a baptism no birth or baptism of the child cites: a task for the agent to record it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { update } from "../../src/core/records.ts";
import type { Family, Hypothesis, Task } from "../../src/core/model.ts";
import { Settings } from "../../src/core/config.ts";
import { HYPOTHESIS_BAPTISM_ORIGIN } from "../../src/core/hypolinks.ts";
import { moveWaiting, waitingFor } from "../../src/core/waiting.ts";
import { decidedAnswer } from "../../src/core/decide.ts";
import { APP_SHOWS_MOVE, APP_SHOWS_MOVE_BETA, appShowsMove } from "../../src/core/stromapp.ts";
import { deviceKey, fromB64url, openPair, openResponse, pairProof, responseBody, sealRequest, type DeviceRequest } from "../../src/core/devices.ts";

const opts = { skip: !hasGit };

/**
 * Tomáš Lhoták (P1, given in NFD) a birth child of Jakub Lhoták + Rozálie Lhotová (P4, P5, F2); Václav Lhoták + Marie
 * Lhotová (P2, P3, F1). S1 a baptism. H1: whose son Tomáš is — A of F1 (S1 for it), B of F2 (as the tree has it).
 */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Tomáše", "--new-person", "Tomáš /Lhoták/".normalize("NFD"), "--sex", "M"]); // P1
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]); // P2
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]); // P3
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3"]); // F1
    await w.ok(["person", "add", "Jakub /Lhoták/", "--sex", "M"]); // P4
    await w.ok(["person", "add", "Rozálie /Lhotová/", "--sex", "F"]); // P5
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P5"]); // F2
    await w.ok(["family", "child", "F2", "P1"]);
    await w.ok(["source", "add", "Křest Tomáše 1852 v Lhotě", "--kind", "baptism"]); // S1
    await w.ok(["hypothesis", "add", "Čí syn je Tomáš?", "--about", "P1", "--variant", "A: syn Václava a Marie", "--variant", "B: syn Jakuba a Rozálie"]); // H1
    await w.ok(["hypothesis", "link", "H1", "A", "--child", "P1", "--of", "F1"]);
    await w.ok(["hypothesis", "argue", "H1", "A", "--for", "křest S0001 jmenuje Václava a Marii"]);
  });
  return w;
}

const tree = (w: World) => Tree.open(w.cwd, w.env);
const children = (w: World, f: string) => tree(w).get<Family>(f)!.children.map((c) => c.person);
const baptismTasks = (w: World) => tree(w).list<Task>("task").filter((t) => t.origin === HYPOTHESIS_BAPTISM_ORIGIN);
const OFFER = { from: "F0002", to: "F0001", fromParents: ["P0004", "P0005"], toParents: ["P0002", "P0003"] };
const COMMAND = "strom hypothesis move H0001 --person P0001 --to F0001 --from F0002";

test("decided: the child with birth parents elsewhere offered to move (the command said, in the research's language; notWritten.move; What waits), a task to record the baptism once", opts, async () => {
  const w = await world();
  try {
    await w.ok(["lang", "cs"]);
    const d = await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"]);
    assert.ok(d.out.includes(`Tomáš Lhoták (P0001) lze přesunout z rodiny Jakub Lhoták + Rozálie Lhotová (F0002) do rodiny Václav Lhoták + Marie Lhotová (F0001): ${COMMAND}`), d.out);
    assert.ok(d.out.normalize("NFC") === d.out, "said in NFC");
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]], "nothing moved by the decision itself");
    // the app's answer: the link not written with its move
    const h = tree(w).get<Hypothesis>("H0001")!;
    const said = decidedAnswer(tree(w), { kind: "H", id: "H0001" }, { hypothesis: h, notWritten: [{ link: h.variants[0]!.links![0]! }] } as never);
    assert.deepEqual(said.notWritten, [{ kind: "child", person: "P0001", family: "F0002", code: "parents", move: OFFER }], JSON.stringify(said));
    // K5.3: the baptism the decision rests on, for the agent to record (level link, about the child and H1)
    const tasks = baptismTasks(w);
    assert.equal(tasks.length, 1);
    assert.deepEqual([tasks[0]!.level, tasks[0]!.subject, tasks[0]!.where, tasks[0]!.state], ["link", ["P0001", "H0001"], ["S0001"], "open"]);
    assert.equal(tasks[0]!.what, "Zapsat křest z S0001 k P0001");
    // What waits: the move, the person's (kind move for an app that shows it, "other" with the command for an older one)
    const moves = waitingFor(tree(w), { moves: "move" }).filter((x) => x.item.id.startsWith("W-M-"));
    assert.deepEqual(moves.map((x) => x.item), [
      {
        id: "W-M-H0001-P0001",
        what: "Přesunout Tomáš Lhoták (P0001) do rodiny Václav Lhoták + Marie Lhotová (F0001) (H0001, varianta A)",
        on: "",
        at: h.decidedAt,
        kind: "move",
        section: "decide",
        group: moves[0]!.item.group,
        phase: "todo",
        actions: [],
        hypothesis: "H0001",
        variant: "A",
        person: "P0001",
        ...OFFER,
        order: 0,
      },
    ]);
    assert.equal(moves[0]!.item.group.key, "hypotheses");
    const old = waitingFor(tree(w), { moves: "other" }).filter((x) => x.item.id.startsWith("W-M-"));
    assert.deepEqual([old[0]!.item.kind, old[0]!.item.section], ["other", "other"]);
    assert.ok(old[0]!.item.what.endsWith(`: ${COMMAND}`), old[0]!.item.what);
    assert.deepEqual(waitingFor(tree(w), {}).filter((x) => x.item.id.startsWith("W-M-")), [], "none asked for: none");
    // decided again: no second task while one is open
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001 znovu"]);
    assert.equal(baptismTasks(w).length, 1);
  } finally {
    w.cleanup();
  }
});

test("decided by an agent (the person lets it decide): the child with birth parents elsewhere moved by the decision itself (spec 194 K5.1, changed 2026-12-18) — said in What waits with Undo (W-MV, kind moved; an older app: other with the command); undone: back where it was, the decision stays; left so: the item goes; opened again: back", opts, async () => {
  const w = await world();
  try {
    const AGENT = { env: { CLAUDECODE: "1" } };
    const d = await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001 jmenuje Václava a Marii", "--json"], AGENT);
    const data = d.json as Record<string, any>;
    assert.deepEqual(data.moved, [{ person: "P0001", from: "F0002", to: "F0001" }]);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [["P0001"], []], "moved by the decision");
    const h = tree(w).get<Hypothesis>("H0001")!;
    assert.equal(h.wrote?.length, 1);
    assert.deepEqual({ from: h.wrote![0]!.moved!.from, byAgent: h.wrote![0]!.moved!.byAgent }, { from: "F0002", byAgent: true });
    // the agent is told what was done, never to record the link (nor that the move is the user's to make)
    const said = (await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001 jmenuje Václava a Marii", "--reason", "znovu"], AGENT)).out;
    assert.match(said, /moved on the tree by the decision: P0001 out of F0002 into F0001 \(the user may undo it in What waits\)/u, said);
    assert.doesNotMatch(said, /record it on the tree now: .*child P0001/u, said);
    assert.doesNotMatch(said, /moving it is the user's|never record it yourself/u, said);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [["P0001"], []], "decided again by the agent: moved again, once");
    const brief = (await w.ok(["brief"])).out;
    assert.doesNotMatch(brief, /strom family child F0001 P0001/u, "never the command that records it");
    // What waits: no offer, the move said with Undo — for an older app an item other with the command
    const items = waitingFor(tree(w), { moves: "move" }).filter((x) => x.item.id.startsWith("W-M"));
    assert.deepEqual(items.map((x) => [x.item.id, x.item.kind]), [["W-MV-H0001-P0001", "moved"]]);
    assert.deepEqual(
      (({ hypothesis, variant, person, from, to, fromParents, toParents, section }) => ({ hypothesis, variant, person, from, to, fromParents, toParents, section }))(items[0]!.item as Record<string, any>),
      { hypothesis: "H0001", variant: "A", person: "P0001", from: "F0002", to: "F0001", fromParents: ["P0004", "P0005"], toParents: ["P0002", "P0003"], section: "decide" },
    );
    const older = waitingFor(tree(w), { moves: "other" }).filter((x) => x.item.id.startsWith("W-M"));
    assert.ok(String(older[0]!.item.what).endsWith(`${COMMAND} --undo`), String(older[0]!.item.what));
    await w.ok(["lang", "cs"]);
    assert.match(String(moveWaiting(tree(w), "W-MV-H0001-P0001")!.item.what), /^Tomáš Lhoták \(P0001\) přesunuto z rodiny Jakub Lhoták \+ Rozálie Lhotová \(F0002\) do rodiny Václav Lhoták \+ Marie Lhotová \(F0001\) podle H0001 \(varianta A\)$/u);
    // undo or leave it: the person's alone
    const refused = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--undo", "--json"], AGENT);
    assert.match(refused.out + refused.err, /move\.person/u);
    // undone: back where it was, the decision stays, the item gone, no offer again
    const undone = (await w.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--from", "F2", "--undo", "--json"])).json as Record<string, any>;
    assert.deepEqual(undone.moved, { person: "P0001", from: "F0001", to: "F0002" });
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);
    assert.equal(tree(w).get<Hypothesis>("H0001")!.state, "decided");
    assert.equal(moveWaiting(tree(w), "W-MV-H0001-P0001"), undefined);
    assert.equal(moveWaiting(tree(w), "W-M-H0001-P0001"), undefined, "the person said no: not offered again");
    assert.equal((await w.ok(["check"])).code, 0);
    // the brief: the link the person put back is nothing the agent records
    const after = (await w.ok(["brief"])).out;
    assert.doesNotMatch(after, /child P0001 of F0001|strom family child F0001 P0001/u, after);
    // decided again by the agent (the person reopened it): moved again; left so by the person: the item goes, the child stays
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001", "--reason", "křest platí"], AGENT);
    assert.deepEqual(children(w, "F0001"), ["P0001"]);
    await w.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--keep"]);
    assert.deepEqual(tree(w).get<Hypothesis>("H0001")!.movedSeen, ["P0001"]);
    assert.equal(moveWaiting(tree(w), "W-MV-H0001-P0001"), undefined);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [["P0001"], []]);
    // opened again: the move goes with the decision
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);
    assert.equal(tree(w).get<Hypothesis>("H0001")!.movedSeen, undefined);
  } finally {
    w.cleanup();
  }
});

test("the gate APP_SHOWS_MOVE: the production app from 3.39.0 — an older one and an unknown version get the item other", () => {
  const prod = new Settings({ STROM_APP_URL: "https://stromapp.info/run/" }, {});
  assert.equal(APP_SHOWS_MOVE, "3.39.0");
  assert.equal(APP_SHOWS_MOVE_BETA, undefined);
  for (const v of [undefined, "3.38.9", "3.39.0-beta.9", "nonsense"]) assert.equal(appShowsMove(prod, v), false, String(v));
  for (const v of ["3.39.0", "9.0.0"]) assert.equal(appShowsMove(prod, v), true, v);
  assert.equal(appShowsMove(prod, "3.40.0", "3.40.0"), true);
  assert.equal(appShowsMove(prod, "3.39.9", "3.40.0"), false);
});

test("moved by the person: one change citing the variant's source; offered no more; opened again or decided otherwise, back where it was; --keep closes the offer; an agent never moves", opts, async () => {
  const w = await world();
  try {
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"]);
    // an agent (its shell, a session of its own): refused before anything is read, the person confirms it
    for (const env of [{ CLAUDECODE: "1" }, { STROM_SESSION: "S-1" }] as Record<string, string>[]) {
      const r = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--from", "F2", "--json"], { env });
      assert.notEqual(r.code, 0);
      assert.match(r.out + r.err, /move\.person/u, r.out + r.err);
    }
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);
    // the parents changed since the offer was seen: refused, nothing written
    const changed = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--from", "F9", "--json"]);
    assert.notEqual(changed.code, 0);
    assert.match(changed.out + changed.err, /move\.changed/u);
    // a family the variant does not name: no such offer
    const none = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F2", "--json"]);
    assert.match(none.out + none.err, /move\.none/u);

    const moved = (await w.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--from", "F2", "--json"])).json as Record<string, any>;
    assert.deepEqual(moved.moved, { person: "P0001", from: "F0002", to: "F0001" });
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [["P0001"], []]);
    assert.ok(JSON.stringify(tree(w).get<Family>("F0001")).includes("S0001"), "cited as the decision cites");
    assert.equal(moveWaiting(tree(w), "W-M-H0001-P0001"), undefined, "moved: no more offered");
    const again = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--json"]);
    assert.match(again.out + again.err, /move\.none/u);
    assert.equal((await w.ok(["check"])).code, 0);

    // opened again: the child back where it was, the offer gone with the decision
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);
    assert.equal(moveWaiting(tree(w), "W-M-H0001-P0001"), undefined);
    const open = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--json"]);
    assert.match(open.out + open.err, /hypothesis\.decided/u);

    // decided again, moved, then decided otherwise: back in F2
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"]);
    await w.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--from", "F2"]);
    assert.deepEqual(children(w, "F0001"), ["P0001"]);
    await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "jiný zápis", "--reason", "nový zápis"]);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);

    // decided for A again, left where it is: offered no more, the child stays
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001", "--reason", "křest platí"]);
    assert.ok(moveWaiting(tree(w), "W-M-H0001-P0001"));
    const kept = (await w.ok(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--keep", "--json"])).json as Record<string, any>;
    assert.deepEqual(kept.kept, { person: "P0001", to: "F0001" });
    assert.deepEqual(tree(w).get<Hypothesis>("H0001")!.moveKept, ["P0001"]);
    assert.equal(moveWaiting(tree(w), "W-M-H0001-P0001"), undefined);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);
    // opened again: the offer's closing goes with the decision
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);
    assert.equal(tree(w).get<Hypothesis>("H0001")!.moveKept, undefined);

    // a parent gone meanwhile: refused with why
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"]);
    await w.ok(["person", "retract", "P3", "--reason", "Marie byla omylem"]);
    const gone = await w.run(["hypothesis", "move", "H1", "--person", "P1", "--to", "F1", "--from", "F2", "--json"]);
    assert.match(gone.out + gone.err, /move\.refused/u);
    assert.match(gone.out + gone.err, /parents\.person-gone/u);
    assert.deepEqual(children(w, "F0002"), ["P0001"]);
  } finally {
    w.cleanup();
  }
});

type Answer = { status: number; text: string; json: Record<string, any> };

function request(method: string, url: string, body?: string, headers: Record<string, string> = {}): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, agent: false, headers: { ...(body !== undefined ? { "Content-Length": String(Buffer.byteLength(body)) } : {}), ...headers } }, (res) => {
      const parts: Buffer[] = [];
      res.on("data", (c: Buffer) => parts.push(c));
      res.on("end", () => {
        const text = Buffer.concat(parts).toString("utf8");
        let json: Record<string, any> = {};
        try {
          json = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, text, json });
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

test("the Strom app here: the move in What waits (an older app: other with the command), POST device/hypothesis/<H…>/move moves it or says why not", { ...opts, timeout: 240_000 }, async () => {
  const w = await world();
  try {
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"]);
    const codeFile = path.join(w.dir, "here-code.txt");
    const env = { STROM_ISOLATED: "1", STROM_PHONE_TEST: "loopback", STROM_HERE_TEST_CODE: codeFile };
    const url = ((await w.ok(["live", "start", "--json"], { env })).json as { url: string }).url;
    const APP = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };
    const status = (await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json;
    assert.ok((status.features as string[]).includes("hypothesis.move"));
    // an app of no version said: the gate shut, the offer an item other with the terminal's command
    const item = (status.waiting as { id: string; kind: string; what: string }[]).find((x) => x.id === "W-M-H0001-P0001");
    assert.equal(item?.kind, "other", JSON.stringify(status.waiting));
    assert.ok(item!.what.endsWith(COMMAND), item!.what);

    const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Počítač Lhotáků" }), APP);
    assert.equal(asked.status, 200, asked.text);
    const pairId = asked.json.pairId as string;
    const key = deviceKey(fromB64url(asked.json.secret, 32)!, pairId);
    const code = fs.readFileSync(codeFile, "utf8").trim();
    const paired = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), code }), APP);
    assert.equal(paired.status, 200, paired.text);
    const id = openPair(key, pairId, paired.json)!.device.id;
    const x = async (r: Omit<DeviceRequest, "tree" | "m">): Promise<{ s?: number; data?: any; text: string }> => {
      const e = sealRequest(key, id, Date.now(), { m: "POST", tree: "", ...r });
      const got = await request("POST", `${url}/device/x`, JSON.stringify(e), { "Content-Type": "application/json" });
      if (got.status !== 200) return { text: got.text };
      const inner = openResponse(key, id, e.n, got.json)!;
      const body = responseBody(inner);
      return { s: inner.s, data: body ? JSON.parse(body.toString("utf8")) : undefined, text: got.text };
    };
    const move = (b: Record<string, unknown>) => x({ p: "device/hypothesis/H1/move", b });

    const body = await move({ person: "P1", from: "F2", to: "F1", do: "jump" });
    assert.deepEqual([body.s, body.data?.code], [400, "move.body"], body.text);
    const changed = await move({ person: "P1", from: "F9", to: "F1", do: "move" });
    assert.deepEqual([changed.s, changed.data?.code], [409, "move.changed"], JSON.stringify(changed.data));
    const none = await move({ person: "P1", from: "F1", to: "F2", do: "move" });
    assert.deepEqual([none.s, none.data?.code], [404, "move.none"], JSON.stringify(none.data));
    assert.deepEqual(children(w, "F0002"), ["P0001"], "nothing written");

    const moved = await move({ person: "P1", from: "F2", to: "F1", do: "move" });
    assert.equal(moved.s, 200, JSON.stringify(moved.data));
    assert.equal(moved.data.ok, true);
    assert.match(moved.data.head, /^[0-9a-f]{40}$/u);
    assert.deepEqual(moved.data.written, [{ kind: "child", person: "P0001", family: "F0001", from: "F0002" }]);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [["P0001"], []]);
    const after = (await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json;
    assert.ok(!(after.waiting as { id: string }[]).some((x) => x.id === "W-M-H0001-P0001"), "moved: gone from What waits");

    // opened again: back, and no move of an open hypothesis
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);
    const open = await move({ person: "P1", from: "F2", to: "F1", do: "move" });
    assert.deepEqual([open.s, open.data?.code], [409, "hypothesis.decided"], JSON.stringify(open.data));

    // decided by an agent the person lets decide (spec 194 K5.1, 2026-12-18): moved by the decision, said with Undo (an
    // app of no version said: an item other with the command), undone from the app — back, the decision stays
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"], { env: { CLAUDECODE: "1" } });
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [["P0001"], []]);
    const told = ((await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json.waiting as { id: string; kind: string; what: string }[]).find((x) => x.id === "W-MV-H0001-P0001");
    assert.equal(told?.kind, "other");
    assert.ok(told!.what.endsWith(`${COMMAND} --undo`), told!.what);
    const undone = await move({ person: "P1", from: "F2", to: "F1", do: "undo" });
    assert.equal(undone.s, 200, JSON.stringify(undone.data));
    assert.deepEqual(undone.data.written, [{ kind: "child", person: "P0001", family: "F0002", from: "F0001" }]);
    assert.deepEqual([children(w, "F0001"), children(w, "F0002")], [[], ["P0001"]]);
    assert.equal(tree(w).get<Hypothesis>("H0001")!.state, "decided");
    const twice = await move({ person: "P1", from: "F2", to: "F1", do: "undo" });
    assert.deepEqual([twice.s, twice.data?.code], [404, "move.none"], JSON.stringify(twice.data));
    await w.ok(["hypothesis", "decide", "H1", "--reopen"]);

    // a circle of ancestors: Tomáš the father of Václav — moved under him, his own ancestor
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "křest S0001"]);
    await w.ok(["person", "add", "Kateřina /Lhotová/", "--sex", "F"]); // P6
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P6"]); // F3
    await w.ok(["family", "child", "F3", "P2"]);
    const circle = await move({ person: "P1", from: "F2", to: "F1", do: "move" });
    assert.deepEqual([circle.s, circle.data?.code, circle.data?.reasonCode], [422, "move.refused", "family.own-ancestor"], JSON.stringify(circle.data));
    // left where it is from the app
    const kept = await move({ person: "P1", from: "F2", to: "F1", do: "keep" });
    assert.equal(kept.s, 200, JSON.stringify(kept.data));
    assert.equal(kept.data.written, undefined);
    assert.deepEqual(tree(w).get<Hypothesis>("H0001")!.moveKept, ["P0001"]);

    await w.ok(["live", "stop"]);
    await until("the bridge stopped", async () => !(await request("GET", `${url}/status`).then(() => true, () => false)), { ms: 10_000 });
  } finally {
    await w.run(["live", "stop"]).catch(() => undefined);
    w.cleanup();
  }
});

test("a variant that names only the father is recorded by the child's family with its mother: no move into the father's family without her, by nobody; a birth child of others is still offered", opts, async () => {
  const w = await world();
  try {
    // three hypotheses that name the father alone, before he has a family without a partner (F3, with P6)
    for (const n of [2, 3, 4]) {
      await w.ok(["hypothesis", "add", `Je Tomáš syn Václava? (${n})`, "--about", "P1", "--variant", "A: syn Václava", "--variant", "B: jiný"]);
      await w.ok(["hypothesis", "link", `H${n}`, "A", "--child", "P1", "--parents", "P2"]);
      await w.ok(["hypothesis", "argue", `H${n}`, "A", "--for", "křest S0001 jmenuje Václava"]);
    }
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M"]); // P6
    await w.ok(["family", "add", "--partner", "P2"]); // F3
    await w.ok(["family", "child", "F3", "P6"]);
    const decide = (id: string, env = {}) => w.ok(["hypothesis", "decide", id, "--variant", "A", "--decision", "křest S0001", "--json"], env);
    const offers = () => waitingFor(tree(w), { moves: "move" }).filter((x) => x.item.id.startsWith("W-M-")).length;
    // its birth parents are others: the move into the father's family is offered as before
    await decide("H2");
    assert.equal(offers(), 1);
    // the child put into the family of the father and the mother meanwhile: the offer goes by itself
    const t = tree(w);
    t.withTreeLock(() => {
      update<Family>(t, "F0002", "family", (f) => ({ ...f, children: [] }), { op: "family.edit", summary: "F0002 child P0001 taken out" });
      t.commit("family.edit");
    });
    await w.ok(["family", "child", "F1", "P1"]);
    assert.equal(offers(), 0, "the offer that stood is gone");
    const has = await decide("H3");
    assert.equal(offers(), 0);
    assert.equal((has.json as { notWritten?: unknown }).notWritten, undefined, has.out);
    const no = await w.run(["hypothesis", "move", "H3", "--person", "P1", "--to", "F3", "--from", "F1", "--yes", "--json"]);
    assert.ok((no.out + no.err).includes("move.none"), no.out + no.err);
    // an agent the person lets decide moves nothing either
    const agent = await decide("H4", { env: { CLAUDECODE: "1" } });
    assert.equal((agent.json as { moved?: unknown }).moved, undefined);
    assert.deepEqual([children(w, "F0001"), children(w, "F0003")], [["P0001"], ["P0006"]], "the child keeps its mother");
  } finally {
    w.cleanup();
  }
});
