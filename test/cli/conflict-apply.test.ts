// The value a decided conflict chose (spec 196 §G): the Strom file's 3 _STROM_VALUE under its DECI — a GEDCOM date or a
// place, by the side taken or the claim the conclusion names, never a name or a sex, never words of the person's own that
// are no date — and strom conflict apply writing it into the fact as the person's: the source of the claim cited, the old
// value in the fact's history, another record of the fact holding the value now retracted with its citations moved —
// nothing deleted. Refused with a code (no-match, open, changed, no-value), an agent never; the bridge's POST
// /conflict/apply and the link conflict&do=apply run the same command.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { create } from "../../src/core/records.ts";
import { USER_EDIT } from "../../src/core/conflicts.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { decidedOf } from "../../src/core/decide.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { applyConflictLink } from "../../src/cli/menu-links.ts";
import type { Context } from "../../src/cli/context.ts";
import type { Run } from "../../src/cli/menu-parts.ts";
import type { Conflict, Event, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const agent = { STROM_WORKER: "agent-1", CLAUDECODE: "1" };
const open = (w: World) => Tree.open(w.cwd, w.env);
const gitHead = (w: World) => execFileSync("git", ["-C", w.cwd, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const eventOf = (w: World, id: string) => open(w).get<Person>("P0001")!.events.find((e) => e.id === id)!;

type Fields = Partial<Conflict> & { fact: string; claims: Conflict["claims"] };

/** A conflict of Žofie's written as strom writes it (decided by the person when it has a resolution). */
function conflict(w: World, fields: Fields): string {
  const t = open(w);
  return t.withTreeLock(() => {
    const c = create<Conflict>(t, "conflict", { title: `${fields.fact} Žofie`, subject: ["P0001"], state: fields.resolution ? "resolved" : "open", ...(fields.resolution ? { decidedBy: "user" } : {}), notes: [], ...fields } as never, (id) => `${id} added`);
    t.commit(`${c.id} added`);
    return c.id;
  });
}

/**
 * Žofie Lhotáková (P0001): her birth 1813 at Lhota from the copy of the baptisms (S0002, E0001), a second birth of 12
 * MAR 1813 from the register (S0001 fol. 3, E0002), the Strom app's alternative record of it (E0003), another event of the
 * same day that is no birth (E0004); her death at Lhota (E0005).
 */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Matrika narozených Lhota", "--kind", "baptism"]); // S0001
    await w.ok(["source", "add", "Opis křtů Lhota", "--kind", "baptism"]); // S0002
    await w.ok(["person", "add", "Žofie /Lhotáková/", "--sex", "F"]); // P0001
    await w.ok(["event", "add", "P0001", "BIRT", "--date", "1813", "--place", "Lhota", "--cite", "S0002"]); // E0001
    await w.ok(["event", "add", "P0001", "BIRT", "--date", "12 MAR 1813", "--cite", "S0001", "--locator", "fol. 3"]); // E0002
    await w.ok(["event", "add", "P0001", "EVEN", "--label", "Narození (alternativní záznam)", "--date", "12 MAR 1813"]); // E0003
    await w.ok(["event", "add", "P0001", "EVEN", "--label", "Pouť do Lhoty", "--date", "12 MAR 1813"]); // E0004
    await w.ok(["event", "add", "P0001", "DEAT", "--date", "1870", "--place", "Lhota"]); // E0005
    assert.deepEqual(open(w).get<Person>("P0001")!.events.map((e) => [e.id, e.kind]), [["E0001", "BIRT"], ["E0002", "BIRT"], ["E0003", "EVEN"], ["E0004", "EVEN"], ["E0005", "DEAT"]]);
  });
  return w;
}

/** The lines of a conflict's block in a family tree. */
const block = (ged: string, id: string) => new RegExp(`^1 _STROM_CONFLICT ${id}\\r?\\n(?:[2-9] .*\\r?\\n)*`, "mu").exec(ged)?.[0] ?? "";
const valueOf = (ged: string, id: string) => /^3 _STROM_VALUE (.*)$/mu.exec(block(ged, id))?.[1];

test("§G.1 the Strom file says the value a decision chose: a date, a place, by the claim named or the side taken, a date of the person's own — none of a name, a sex, words that are no date, an open one; validated, read back by sync untouched", opts, async () => {
  const clock = fixedClock();
  try {
    const w = await world();
    const byClaim = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "12 MAR 1813" }, { source: "S0002", value: "1813" }], resolution: "12 MAR 1813 (S0001)" });
    const byPlace = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "Lhota" }, { source: "S0002", value: "Horní  Lhota" }], resolution: "Horní Lhota (S0002)" });
    const bySide = conflict(w, { fact: "BIRT", claims: [{ value: "1814", note: USER_EDIT }, { value: "1813", source: "S0002", note: "the research's value" }], edit: { event: "E0001", date: "1814" }, taken: "research", resolution: "1813 (S0002)" });
    const own = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "1812" }, { source: "S0002", value: "1813" }], resolution: "ABT 1812" });
    const words = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "1812" }, { source: "S0002", value: "1813" }], resolution: "spíš kolem roku 1812–1813, nejisté" });
    const name = conflict(w, { fact: "NAME", claims: [{ source: "S0001", value: "Žofie Lhotáková" }, { source: "S0002", value: "Sofie Lhotáková" }], resolution: "Žofie Lhotáková (S0001)" });
    const sex = conflict(w, { fact: "SEX", claims: [{ source: "S0001", value: "F" }, { source: "S0002", value: "M" }], resolution: "F (S0001)" });
    const mixed = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "12 MAR 1813, Lhota" }, { source: "S0002", value: "1813, Lhota" }], resolution: "12 MAR 1813, Lhota (S0001)" });
    const opened = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }] });

    const ged = exportGedcom(open(w), { for: "strom", research: true }).text;
    assert.deepEqual(
      [byClaim, byPlace, bySide, own, words, name, sex, mixed, opened].map((id) => valueOf(ged, id)),
      ["12 MAR 1813", "Horní Lhota", "1813", "ABT 1812", undefined, undefined, undefined, undefined, undefined],
    );
    assert.match(block(ged, byClaim), /^2 DECI 12 MAR 1813 \(S0001\)\r?\n3 _STROM_VALUE 12 MAR 1813$/mu, "right under its decision");
    assert.deepEqual(validateGedcom(ged).filter((i) => i.level === "error" || /_STROM_VALUE/u.test(i.message)), []);
    // the bridge's answers say it too (a decision refused as made meanwhile): the value, or none
    assert.deepEqual([byClaim, name].map((id) => decidedOf(open(w), open(w).get<Conflict>(id)!).value), ["12 MAR 1813", undefined]);

    // the file coming back from the app with the line: read without a word of it, nothing to take in
    const tree = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
    const back = path.join(w.dir, "back.ged");
    fs.writeFileSync(back, ged.replace(/^0 HEAD\r?\n/mu, (h) => `${h}1 _STROM_TREE ${tree}\n1 _STROM_HEAD ${gitHead(w)}\n`));
    const head = gitHead(w);
    const read = await w.run(["sync", back, "--json"]);
    assert.equal(read.code, 0, read.err + read.out);
    assert.doesNotMatch(read.out + read.err, /_STROM_VALUE/u);
    assert.equal(gitHead(w), head, "nothing written");
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("§G.2 strom conflict apply: the person's — the value written into the fact citing the claim's source, the old value in its history, the second birth and the app's alternative record retracted with their citations moved; each refusal; an agent never", opts, async () => {
  const clock = fixedClock();
  try {
    const w = await world();
    const x = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "12 MAR 1813" }, { source: "S0002", value: "1813" }], resolution: "12 MAR 1813 (S0001)" });
    const opened = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }] });
    const words = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }], resolution: "spíš 1870, nejisté" });
    const head = gitHead(w);

    // never an agent: refused before anything is read
    assert.equal((await w.run(["conflict", "apply", x, "--json"], { env: agent })).code, 4);
    // the codes: none such, open, no value, another value or another fact than the person saw
    for (const [argv, code] of [
      [["X0099"], "conflict.no-match"],
      [[opened], "conflict.open"],
      [[words], "conflict.no-value"],
      [[x, "--value", "1813"], "conflict.changed"],
      [[x, "--expect", "1812"], "conflict.changed"],
    ] as const) {
      const r = await w.run(["conflict", "apply", ...argv, "--json"]);
      assert.notEqual(r.code, 0, argv.join(" "));
      assert.equal(r.json?.code, code, `${argv.join(" ")}: ${r.out}${r.err}`);
    }
    assert.equal(gitHead(w), head, "nothing written by a refusal");

    const r = (await w.ok(["conflict", "apply", x, "--value", "12 MAR 1813", "--expect", "1813", "--json"])).json;
    assert.deepEqual([r.event, r.scope, r.value, r.was, r.changed, r.retracted, r.cited], ["E0001", "date", "12 MAR 1813", "1813", true, ["E0002", "E0003"], ["S0001"]]);
    const birth = eventOf(w, "E0001");
    assert.equal(birth.date, "12 MAR 1813");
    assert.equal(birth.place, "Lhota", "the place untouched");
    assert.equal(birth.origin?.by, "user", "the person's value");
    assert.deepEqual(birth.citations.map((c) => [c.source, c.locator ?? ""]), [["S0002", ""], ["S0001", "fol. 3"]], "the register's citation moved with its locator, nothing doubled");
    // the others: retracted with the reason, kept; one of the same day that is no birth stays
    for (const id of ["E0002", "E0003"]) {
      const e = eventOf(w, id) as Event;
      assert.equal(e.status, "retracted", id);
      assert.match(e.retracted?.reason ?? "", new RegExp(`E0001.*${x}`, "u"), id);
    }
    assert.equal(eventOf(w, "E0004").retracted, undefined);
    // the old value in the fact's history: the change before it held 1813, the reason names the conflict
    const before = execFileSync("git", ["-C", w.cwd, "show", "HEAD~1:data/persons/P0001.json"], { encoding: "utf8" });
    assert.equal((JSON.parse(before) as Person).events.find((e) => e.id === "E0001")!.date, "1813");
    const log = execFileSync("git", ["-C", w.cwd, "log", "-1", "--format=%B"], { encoding: "utf8" });
    assert.match(log, /E0001/u, log);
    // the operation's log (written with the change) says why, in the research's language
    const ops = execFileSync("git", ["-C", w.cwd, "show", "HEAD", "--", "data/ops"], { encoding: "utf8" });
    assert.match(ops, new RegExp(`rozporu ${x} \\(předtím: 1813\\)`, "u"), "the reason in the research's language");

    // again: the fact holds it already — nothing changed, nothing written
    const after = gitHead(w);
    const same = await w.ok(["conflict", "apply", x]);
    assert.match(same.out, /E0001 už má 12 MAR 1813: nic se nezměnilo/u);
    assert.equal(gitHead(w), after);
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("§G.2 a place chosen in the terminal: the fact's place written, its date and the other records untouched; conflict resolve says how to write it", opts, async () => {
  const clock = fixedClock();
  try {
    const w = await world();
    const x = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "Lhota" }, { source: "S0002", value: "Lhotka" }] });
    const decided = await w.ok(["conflict", "resolve", x, "--resolution", "Lhotka (S0002)", "--reasoning", "opis uvádí přesněji"]);
    assert.match(decided.out, new RegExp(`údaj E0005 má Lhota, rozhodnutí zvolilo Lhotka; zapsat do údaje: strom conflict apply ${x}`, "u"), decided.out);
    const r = (await w.ok(["conflict", "apply", x, "--json"])).json;
    assert.deepEqual([r.event, r.scope, r.was, r.value, r.retracted, r.cited], ["E0005", "place", "Lhota", "Lhotka", [], ["S0002"]]);
    assert.deepEqual([eventOf(w, "E0005").date, eventOf(w, "E0005").place], ["1870", "Lhotka"]);
    assert.deepEqual([eventOf(w, "E0001").date, eventOf(w, "E0002").retracted], ["1813", undefined], "the births untouched");
    // a decision whose value the fact holds already: no word of apply
    const y = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }] });
    assert.doesNotMatch((await w.ok(["conflict", "resolve", y, "--resolution", "1870 (S0001)", "--reasoning", "matrika"])).out, /conflict apply/u);
    w.cleanup();
  } finally {
    clock.stop();
  }
});

test("§G.3 the link conflict&do=apply: what the fact holds and what was chosen asked, then strom conflict apply --from-app; an open conflict or a fact holding it only said", opts, async () => {
  const clock = fixedClock();
  try {
    const w = await world();
    const x = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "12 MAR 1813" }, { source: "S0002", value: "1813" }], resolution: "12 MAR 1813 (S0001)" });
    const opened = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }] });
    const held = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }], resolution: "1870 (S0001)" });
    const terminal = (yes: boolean) => {
      const said: string[] = [];
      const ran: string[][] = [];
      const ctx = { env: w.env, io: { stdout: (s: string) => void said.push(s) }, confirm: async () => yes, ask: async () => "" } as unknown as Context;
      const run: Run = async (argv) => (ran.push(argv), 0);
      return { ctx, run, said, ran };
    };
    const a = terminal(true);
    assert.equal(await applyConflictLink(a.ctx, a.run, "cs", w.cwd, x), true);
    assert.match(a.said.join(""), /zapsat rozhodnutou hodnotu rozporu do údaje E0001: 1813 → 12 MAR 1813/u, a.said.join(""));
    assert.deepEqual(a.ran, [["conflict", "apply", x, "--value=12 MAR 1813", "--expect=1813", "--from-app"]]);
    const no = terminal(false);
    assert.equal(await applyConflictLink(no.ctx, no.run, "cs", w.cwd, x), false);
    assert.deepEqual(no.ran, []);
    for (const [id, said] of [[opened, /ještě není rozhodnutý/u], [held, /není co zapsat/u], ["X0099", /v tomto výzkumu není/u]] as const) {
      const t = terminal(true);
      assert.equal(await applyConflictLink(t.ctx, t.run, "cs", w.cwd, id), false, id);
      assert.match(t.said.join(""), said, id);
      assert.deepEqual(t.ran, [], id);
    }
    w.cleanup();
  } finally {
    clock.stop();
  }
});

function request(method: string, url: string, body?: Buffer, headers: Record<string, string> = {}): Promise<{ status: number; body: Buffer; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers: { ...(body ? { "Content-Length": String(body.length) } : {}), ...headers } }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (d: Buffer) => chunks.push(d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks), headers: res.headers }));
    });
    req.on("error", reject);
    req.end(body);
  });
}
const app = { Origin: "https://beta.stromapp.info" };
const json = (r: { body: Buffer }) => JSON.parse(r.body.toString("utf8"));
const post = (url: string, body: unknown, headers: Record<string, string> = app) => request("POST", url, Buffer.from(typeof body === "string" ? body : JSON.stringify(body)), { ...headers, "Content-Type": "application/json" });

test("§G.4 the bridge's POST /conflict/apply: the feature, each refusal by its code, the value written as the person's in the app", { skip: !hasGit || process.platform === "win32" }, async () => {
  assert.ok((BRIDGE_FEATURES as readonly string[]).includes("conflict.apply"));
  const clock = fixedClock();
  const w = await world();
  Object.assign(w.env, clock.env);
  const x = conflict(w, { fact: "BIRT", claims: [{ source: "S0001", value: "12 MAR 1813" }, { source: "S0002", value: "1813" }], resolution: "12 MAR 1813 (S0001)" });
  const opened = conflict(w, { fact: "DEAT", claims: [{ source: "S0001", value: "1870" }, { source: "S0002", value: "1871" }] });
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    const url = `${info.url}/conflict/apply`;
    assert.equal((await post(url, { conflict: x, value: "12 MAR 1813", expect: "1813" }, {})).status, 403, "only the app's pages");
    for (const bad of [{}, { conflict: x }, { conflict: x, value: "" , expect: "1813" }, { conflict: x, value: "12 MAR 1813", expect: 1813 }, { conflict: "H0001", value: "1", expect: "" }, { conflict: x, value: "1", expect: "", more: 1 }, "[1]"]) {
      const r = await post(url, bad);
      assert.deepEqual([r.status, json(r).code], [400, "conflict.body"], JSON.stringify(bad));
    }
    const head = gitHead(w);
    for (const [body, status, code] of [
      [{ conflict: "X0099", value: "1813", expect: "1813" }, 404, "conflict.no-match"],
      [{ conflict: opened, value: "1870", expect: "1870" }, 409, "conflict.open"],
      [{ conflict: x, value: "1813", expect: "1813" }, 409, "conflict.changed"],
      [{ conflict: x, value: "12 MAR 1813", expect: "1812" }, 409, "conflict.changed"],
    ] as const) {
      const r = await post(url, body);
      assert.deepEqual([r.status, json(r).code], [status, code], `${JSON.stringify(body)}: ${r.body.toString()}`);
    }
    assert.equal(gitHead(w), head, "nothing written by a refusal");
    // a value starting with a dash is a value, never an option
    assert.equal((await post(url, { conflict: x, value: "--json", expect: "1813" })).status, 409);

    const done = await post(url, { conflict: x, value: "12 MAR 1813", expect: "1813" });
    assert.equal(done.status, 200, done.body.toString());
    const d = json(done);
    assert.deepEqual([d.ok, d.conflict, d.event, d.changed, d.retracted], [true, x, "E0001", true, ["E0002", "E0003"]]);
    assert.equal(d.rev, gitHead(w));
    assert.equal(eventOf(w, "E0001").date, "12 MAR 1813");
    assert.equal(open(w).get<Person>("P0001")!.events.find((e) => e.id === "E0001")!.origin?.by, "user");
    // the decision itself stays the terminal's
    assert.equal((await post(`${info.url}/conflict/${x}`, { take: "research" })).status, 403);
  } finally {
    await w.ok(["live", "stop"]);
    clock.stop();
  }
  w.cleanup();
});
