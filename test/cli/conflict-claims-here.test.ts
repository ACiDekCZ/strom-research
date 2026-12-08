// A conflict between sources decided in the Strom app (spec 177, the app's ZADANI_VYZKUM_rozpor-pramenu.md › Odpověď
// výzkumu): the app paired on this computer (device/x → device/conflict/<X>) picks a claim by its place among the file's
// VAL ({claim, reasoning, claims?, was?}) or writes its own conclusion ({resolution, reasoning}) — written as the
// terminal's link writes it (strom conflict resolve --resolution "<claim> (S…)" --from-app --reasoning "… (the user's
// decision)"), the fact never changed. The reason is the person's, never a default; the claims changed meanwhile: 409
// conflict.changed with the claims now; a conflict of the user's edit: by side only; several at once: one by one. The
// security regression: the bridge's token with no pairing (an agent here) decides nothing, a claim neither. The Strom
// file behind APP_DECIDES_CLAIMS: under DECI the person's words (_STROM_WHY), who (_BY, _STROM_DEVICE) and the day (_AT),
// an archive saying nothing of an agent; /status waiting: a conflict between sources where the terminal has it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { deviceKey, fromB64url, openPair, openResponse, pairProof, responseBody, sealRequest, type DeviceRequest } from "../../src/core/devices.ts";
import { Tree } from "../../src/core/tree.ts";
import { Settings } from "../../src/core/config.ts";
import { appDecidesClaims, APP_DECIDES_CLAIMS, APP_DECIDES_CLAIMS_BETA } from "../../src/core/stromapp.ts";
import { claimResolution, claimsForApp, reasonWords } from "../../src/core/conflicts.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { hasGedErrors, validateGedcom } from "../../src/gedcom/validate.ts";
import { buildGed } from "../../src/core/liveged.ts";
import { head as headOf } from "../../src/core/git.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { deviceActions } from "../../src/core/device-gateway.ts";
import { ui } from "../../src/cli/ui.ts";
import type { Conflict } from "../../src/core/model.ts";

const skip = !hasGit;
const APP = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };
const AGENT = { env: { STROM_IN_AGENT: "1" } };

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

/** The block of a conflict under its person in a Strom file. */
function conflictOf(text: string, person: string, id: string): string {
  const indi = new RegExp(`0 @${person}@ INDI\\n((?:[1-9].*\\n)*)`).exec(text)?.[1] ?? "";
  return new RegExp(`1 _STROM_CONFLICT ${id}\\n((?:[2-9].*\\n)*)`).exec(indi)?.[1] ?? "";
}

/** Jan Lhoták born 1847 by his burial, 1848 by his marriage, and a word of the family with no source (X0001); his place (X0002). */
async function lhotak(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["source", "add", "Pohřeb Jana Lhotáka 1917", "--kind", "burial"]); // S1
  await w.ok(["source", "add", "Sňatek Jana Lhotáka 1872", "--kind", "marriage"]); // S2
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]); // P1
  await w.ok(["event", "add", "P1", "BIRT", "--date", "ABT 1847", "--cite", "S1"]);
  await w.ok(["conflict", "add", "Rok narození Jana Lhotáka", "--about", "P1", "--fact", "BIRT", "--claim", "S1: 70 let při úmrtí 1917 → 1847", "--claim", "S2: 24 let při sňatku 1872 → 1848", "--claim", "podle rodiny 1846"], AGENT); // X1
  await w.ok(["conflict", "add", "Místo narození Jana Lhotáka", "--about", "P1", "--claim", "S1: Lhota", "--claim", "S2: Dolní Lhota"], AGENT); // X2
}

test("a conflict between sources: the conclusion as the terminal writes it, the Strom file's reason, who and when behind APP_DECIDES_CLAIMS, what waits where the terminal has it", { skip, timeout: 120_000 }, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await lhotak(w);
    // the gate: production from 3.37.0, a beta copy from 3.37.0-beta.8, an app of no version not
    assert.equal(APP_DECIDES_CLAIMS, "3.37.0");
    assert.equal(APP_DECIDES_CLAIMS_BETA, "3.37.0-beta.8");
    const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
    const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
    assert.deepEqual([appDecidesClaims(prod, "3.37.0"), appDecidesClaims(prod, "3.36.0"), appDecidesClaims(beta, "3.37.0"), appDecidesClaims(beta, "3.37.0-beta.7"), appDecidesClaims(beta, undefined)], [true, false, true, false, false]);
    assert.deepEqual([appDecidesClaims(prod, "3.38.0", "3.38.0"), appDecidesClaims(prod, "3.37.9", "3.38.0"), appDecidesClaims(beta, "3.38.0-beta.1", undefined, "3.38.0-beta.2")], [true, false, false]);
    // a device names what it may do
    assert.ok(deviceActions({}, { local: null }).includes("conflict.claims"));

    const tree = Tree.open(w.cwd, w.env);
    const x1 = tree.get<Conflict>("X0001")!;
    // the conclusion of a claim: its words and its source — the terminal's link and the app alike; none: the words alone
    assert.deepEqual(x1.claims.map((c) => claimResolution(tree, x1, c)), ["70 let při úmrtí 1917 → 1847 (S0001)", "24 let při sňatku 1872 → 1848 (S0002)", "podle rodiny 1846"]);
    // the person's words without what the link puts around them, in the research's language and English
    assert.equal(reasonWords("cs", ui("cs", "ui.link.conflict.by", { why: "Matrika zemřelých je přesnější" })), "Matrika zemřelých je přesnější");
    assert.equal(reasonWords("cs", ui("en", "ui.link.conflict.by", { why: "burial record" })), "burial record");
    assert.equal(reasonWords("cs", "věk při sňatku se zaokrouhloval"), "věk při sňatku se zaokrouhloval");
    // what waits: a conflict between sources only where the terminal has it (no agent works) — with an agent: none
    assert.deepEqual(waitingFor(tree, { conflictsApp: true, claimsApp: true }).filter((x) => x.item.kind === "conflict"), []);
    assert.deepEqual(claimsForApp(tree, x1), { claims: 3, fact: "BIRT", person: "P0001" });
    assert.deepEqual(claimsForApp(tree, tree.get<Conflict>("X0002")!), { claims: 2, fact: "EVEN", person: "P0001" });

    // decided: X1 by the person in the app (a claim), X2 on a device; the file says why, who and when
    const words = "Věk při úmrtí opsal farář z matriky".normalize("NFD");
    await w.ok(["conflict", "resolve", "X1", `--resolution=${x1.claims.map((c) => claimResolution(tree, x1, c))[0]}`, "--from-app", `--reasoning=${ui("cs", "ui.link.conflict.by", { why: words.normalize("NFC") })}`]);
    await w.ok(["conflict", "resolve", "X2", "--resolution=Dolní Lhota (S0002)", "--from-app", "--reasoning=sňatek uvádí rodiště"], { env: { STROM_FOR_APP: "1", STROM_VIA_DEVICE: "dv_aaaaaaaaaaaaaaaa", STROM_VIA_DEVICE_NAME: "Telefon Lhotáků" } });
    const now = Tree.open(w.cwd, w.env);
    assert.equal(now.get<Conflict>("X0001")!.state, "resolved");
    const opts = { for: "strom" as const, research: true, conflictSides: true, decideHere: true };
    const older = exportGedcom(now, opts).text;
    assert.doesNotMatch(older, /_STROM_WHY|\n3 _BY |_STROM_DEVICE/u, "an older app: nothing new");
    const file = exportGedcom(now, { ...opts, decideClaims: { agent: true } }).text;
    const day = new Date().toISOString().slice(0, 10);
    assert.equal(conflictOf(file, "P0001", "X0001").split("2 DECI")[1], ` 70 let při úmrtí 1917 → 1847 (S0001)\n3 _STROM_WHY Věk při úmrtí opsal farář z matriky\n3 _BY app\n3 _AT ${day}\n`);
    assert.equal(conflictOf(file, "P0001", "X0002").split("2 DECI")[1], ` Dolní Lhota (S0002)\n3 _STROM_WHY sňatek uvádí rodiště\n3 _BY device\n3 _STROM_DEVICE Telefon Lhotáků\n3 _AT ${day}\n`);
    assert.equal(hasGedErrors(validateGedcom(file)), false, JSON.stringify(validateGedcom(file)));
    // the person's birth stays as it was: a decision closes the conflict, the facts change by their own commands
    assert.match(file, /\n1 BIRT\n2 DATE ABT 1847\n/u);
    // an agent's decision: said as the agent's — where no agent works, nobody
    await w.ok(["conflict", "add", "Povolání Jana Lhotáka", "--about", "P1", "--claim", "S1: rolník", "--claim", "S2: chalupník"], AGENT); // X3
    await w.ok(["conflict", "resolve", "X3", "--resolution=rolník (S0001)", "--reasoning=pozdější pramen"], AGENT);
    const t3 = Tree.open(w.cwd, w.env);
    assert.match(conflictOf(exportGedcom(t3, { ...opts, decideClaims: { agent: true } }).text, "P0001", "X0003"), /\n3 _STROM_WHY pozdější pramen\n3 _BY agent\n3 _AT /u);
    assert.doesNotMatch(conflictOf(exportGedcom(t3, { ...opts, decideClaims: { agent: false } }).text, "P0001", "X0003"), /_BY/u, "an archive says nothing of an agent");
    // the bridge's /tree.ged: a beta copy of the app and the production app from 3.37.0 get it, an older one not
    const ged = (url: string, version = "3.37.0") => buildGed({ root: w.cwd, env: { ...w.env, STROM_APP_URL: url }, head: headOf(w.cwd) ?? "", version, links: [], budgetMs: 0 }).bytes.toString("utf8");
    assert.match(conflictOf(ged("https://beta.stromapp.info/run/"), "P0001", "X0001"), /\n3 _STROM_WHY Věk při úmrtí/u);
    assert.match(conflictOf(ged("https://stromapp.info/run/"), "P0001", "X0001"), /\n3 _STROM_WHY Věk při úmrtí/u);
    assert.doesNotMatch(ged("https://stromapp.info/run/", "3.36.0"), /_STROM_WHY/u);
    // a conflict still open
    await w.ok(["conflict", "add", "Křestní jméno Jana Lhotáka", "--about", "P1", "--claim", "S1: Jan", "--claim", "S2: Johann"], AGENT); // X4

    // an archive: the open conflict between sources waits for the person, in the app too (claims, fact, person)
    await w.ok(["mode", "archive"], { tty: true, answers: ["", "", ""] });
    const archive = Tree.open(w.cwd, w.env);
    const items = waitingFor(archive, { conflictsApp: true, claimsApp: true }).filter((x) => x.item.kind === "conflict");
    assert.deepEqual(items.map((x) => [x.item.id, x.item.claims, x.item.fact, x.item.person, x.item.take, x.terminalOnly]), [["X0004", 2, "EVEN", "P0001", undefined, undefined]]);
    // an app of the gate before: the terminal's alone
    assert.deepEqual(waitingFor(archive, { conflictsApp: true }).filter((x) => x.item.kind === "conflict").map((x) => x.terminalOnly), []);
  } finally {
    w.cleanup();
    clock.stop();
  }
});

type Sealed = Answer & { s?: number; data?: any };

test("the Strom app paired here decides a conflict between sources by a claim or its own words, with the person's reason; an agent with the bridge's token decides nothing", { skip, timeout: 240_000 }, async () => {
  const w = new World();
  try {
    await lhotak(w);
    await w.ok(["conflict", "add", "Povolání Jana Lhotáka", "--about", "P1", "--claim", "S1: rolník", "--claim", "S2: chalupník"], AGENT); // X3
    // a conflict of the user's edit (X4): decided by side only
    const given = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", given]);
    const sent = path.join(w.dir, "app.ged");
    fs.writeFileSync(sent, fs.readFileSync(given, "utf8").replace("2 DATE ABT 1847", "2 DATE 1846"));
    await w.ok(["sync", sent, "--apply"]);
    const opened = async () => ((await w.ok(["conflict", "list", "--json"])).json as { conflicts: { id: string; state: string }[] }).conflicts.filter((c) => c.state === "open").map((c) => c.id);
    assert.deepEqual(await opened(), ["X0001", "X0002", "X0003", "X0004"]);

    const codeFile = path.join(w.dir, "here-code.txt");
    const env = { STROM_ISOLATED: "1", STROM_PHONE_TEST: "loopback", STROM_HERE_TEST_CODE: codeFile, STROM_APP_URL: "https://beta.stromapp.info/run/" };
    const url = ((await w.ok(["live", "start", "--json"], { env })).json as { url: string }).url;
    const features = (await request("GET", `${url}/status`, undefined, { Origin: APP.Origin })).json.features as string[];
    assert.ok(features.includes("decide.claims") && features.includes("decide.here"), JSON.stringify(features));

    // ——— an agent with the token and no pairing: a claim decides nothing ———
    for (const b of [{ claim: 1, reasoning: "pohřeb" }, { resolution: "1847", reasoning: "pohřeb" }]) {
      const plain = await request("POST", `${url}/conflict/X0001`, JSON.stringify(b), APP);
      assert.equal(plain.status, 403, plain.text);
      assert.equal(plain.json.code, "decide.link");
    }

    // ——— the app here, paired by the person's code ———
    const asked = await request("POST", `${url}/device/here`, JSON.stringify({ name: "Počítač Lhotáků" }), APP);
    assert.equal(asked.status, 200, asked.text);
    const pairId = asked.json.pairId as string;
    const key = deviceKey(fromB64url(asked.json.secret, 32)!, pairId);
    const typed = fs.readFileSync(codeFile, "utf8").trim();
    const paired = await request("POST", `${url}/device/here/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), code: typed }), APP);
    assert.equal(paired.status, 200, paired.text);
    const id = openPair(key, pairId, paired.json)!.device.id;
    const x = async (r: Omit<DeviceRequest, "tree" | "m">): Promise<Sealed> => {
      const e = sealRequest(key, id, Date.now(), { m: "POST", tree: "", ...r });
      const got = await request("POST", `${url}/device/x`, JSON.stringify(e), { "Content-Type": "application/json" });
      if (got.status !== 200) return got;
      const inner = openResponse(key, id, e.n, got.json);
      assert.ok(inner, "the answer opens with K");
      const body = responseBody(inner);
      return { ...got, s: inner.s, data: body ? JSON.parse(body.toString("utf8")) : undefined };
    };
    const refused = async (b: Record<string, unknown>, status: number, code: string, p = "device/conflict/X0001"): Promise<Record<string, any>> => {
      const r = await x({ p, b });
      assert.equal(r.s, status, JSON.stringify([b, r.data]));
      assert.equal(r.data.code, code, JSON.stringify(r.data));
      return r.data;
    };

    // no reason: none made up — the person's own is needed (in the research's language)
    const noWhy = await refused({ claim: 1 }, 400, "conflict.needs-reasoning");
    assert.match(noWhy.text, /chybí důvod/u);
    await refused({ claim: 1, reasoning: "   " }, 400, "conflict.needs-reasoning");
    // a claim and its own words at once, a claim of no number, another word: not read
    await refused({ claim: 1, resolution: "1847", reasoning: "x" }, 400, "device.body");
    await refused({ claim: "1", reasoning: "x" }, 400, "device.body");
    await refused({ claim: 0, reasoning: "x" }, 400, "device.body");
    await refused({ resolution: "   ", reasoning: "x" }, 400, "conflict.needs-resolution");
    await refused({ claim: 1, reasoning: "x", leave: true }, 403, "device.computer-only");
    // the claims changed since the app showed them: how many, the one picked — the claims now, nothing written
    const changed = await refused({ claim: 1, claims: 2, reasoning: "pohřeb" }, 409, "conflict.changed");
    assert.deepEqual(changed.claims, [{ value: "70 let při úmrtí 1917 → 1847", source: "S0001" }, { value: "24 let při sňatku 1872 → 1848", source: "S0002" }, { value: "podle rodiny 1846" }]);
    assert.match(changed.text, /Tvrzení X0001 se mezitím změnila/u);
    await refused({ claim: 2, was: "23 let při sňatku 1872 → 1849", reasoning: "pohřeb" }, 409, "conflict.changed");
    await refused({ claim: 4, reasoning: "pohřeb" }, 409, "conflict.changed");
    // a side is no claim's, a claim no edit's
    await refused({ take: "user", reasoning: "x" }, 422, "conflict.no-edit");
    const bySide = await refused({ claim: 1, reasoning: "x" }, 422, "conflict.by-side", "device/conflict/X0004");
    assert.match(bySide.text, /výběrem strany/u);
    // several at once: one at a time — nothing written
    const bulk = await x({ p: "device/decide", b: { items: [{ conflict: "X0002", claim: 1, reasoning: "x" }, { conflict: "X0004", take: "user" }] } });
    assert.equal(bulk.s, 400, JSON.stringify(bulk.data));
    assert.equal(bulk.data.code, "decide.one-by-one");
    assert.deepEqual(await opened(), ["X0001", "X0002", "X0003", "X0004"], "nothing decided");

    // a claim picked, its words as the app showed them (decomposed): the terminal's conclusion, the person's reason
    const why = "Věk při úmrtí opsal farář z matriky 👨‍👩‍👧".normalize("NFD");
    const picked = await x({ p: "device/conflict/X0001", b: { claim: 1, claims: 3, was: "70 let při úmrtí 1917 → 1847".normalize("NFD"), reasoning: why } });
    assert.equal(picked.s, 200, JSON.stringify(picked.data));
    assert.equal(picked.data.decided, "X0001");
    assert.equal(picked.data.resolution, "70 let při úmrtí 1917 → 1847 (S0001)");
    assert.equal(picked.data.claim, 1);
    assert.equal(picked.data.person, "P0001");
    assert.match(picked.data.head, /^[0-9a-f]{40}$/);
    assert.match(picked.data.parent, /^[0-9a-f]{40}$/);
    const shown = (await w.ok(["conflict", "show", "X0001", "--json"])).json as Record<string, any>;
    const c1 = (shown.conflict ?? shown) as Conflict;
    assert.deepEqual([c1.state, c1.resolution, c1.reasoning, c1.decidedBy, c1.decidedIn], ["resolved", "70 let při úmrtí 1917 → 1847 (S0001)", `${why.normalize("NFC")} (rozhodnutí uživatele)`, "user", "app"]);
    // the person's birth as it was
    const person = (await w.ok(["person", "show", "P1", "--json"])).json as Record<string, any>;
    assert.match(JSON.stringify(person), /ABT 1847/u);
    // decided meanwhile: how, by whom — nothing written
    const twice = await refused({ claim: 2, reasoning: "sňatek" }, 409, "conflict.decided");
    assert.equal(twice.decided.by, "app");
    assert.equal(twice.decided.resolution, "70 let při úmrtí 1917 → 1847 (S0001)");

    // its own words ("Jiný závěr"): written as they are, NFC
    const own = await x({ p: "device/conflict/X0002", b: { resolution: "  Lhota, čp. 12  ".normalize("NFD"), reasoning: "obě matriky jinak" } });
    assert.equal(own.s, 200, JSON.stringify(own.data));
    assert.equal(own.data.resolution, "Lhota, čp. 12");
    assert.equal(own.data.claim, undefined);
    // the agent after the person's decision: opens it again only on a source the decision did not weigh, with a reason
    const again = await w.run(["conflict", "add", "Rok narození Jana Lhotáka", "--about", "P1", "--fact", "BIRT", "--claim", "S1: 1847", "--claim", "S2: 1848", "--json"], AGENT);
    assert.notEqual(again.code, 0);
    assert.match(again.out + again.err, /conflict\.user-decided/u);

    // the bridge's /tree.ged for a beta copy: the decision with its reason, who and when
    const tg = await request("GET", `${url}/tree.ged`, undefined, { Origin: APP.Origin, "X-Strom-App-Version": "3.37.0" });
    assert.equal(tg.status, 200);
    assert.match(conflictOf(tg.text, "P0001", "X0001"), /\n2 DECI 70 let při úmrtí 1917 → 1847 \(S0001\)\n3 _STROM_WHY Věk při úmrtí opsal farář z matriky 👨‍👩‍👧\n3 _BY app\n3 _AT \d{4}-\d{2}-\d{2}\n/u);

    await w.ok(["live", "stop"]);
    await until("the bridge stopped", async () => !(await request("GET", `${url}/status`).then(() => true, () => false)), { ms: 10_000 });
  } finally {
    await w.run(["live", "stop"]).catch(() => undefined);
    w.cleanup();
  }
});

// Found verifying spec 177 (2026-12-08): a conflict decided at 00:56 in Prague was said decided "7. 12." — the Strom
// file's _AT was the UTC day of the moment. The day is the person's own (this computer's calendar), the hypotheses'
// days too (_AT, _PREV _AT, _LEFT).
test("the day a conflict or a hypothesis was decided, in the Strom file: this computer's day, never the UTC day before just after midnight", { skip, timeout: 120_000 }, async () => {
  const tz = process.env.TZ;
  process.env.TZ = "Europe/Prague";
  // 8 December 2026, 00:56 in Prague: 7 December 23:56 UTC
  const clock = fixedClock(Date.UTC(2026, 11, 7, 23, 56, 0));
  const w = new World();
  Object.assign(w.env, clock.env, { TZ: "Europe/Prague" });
  try {
    await lhotak(w);
    await w.ok(["hypothesis", "add", "Byl Jan Lhoták z Dolní Lhoty?", "--about", "P1", "--variant", "A: ano", "--variant", "B: ne"]); // H1
    await w.ok(["hypothesis", "add", "Byl Jan Lhoták z Horní Lhoty?", "--about", "P1", "--variant", "A: ano", "--variant", "B: ne"]); // H2
    await w.ok(["conflict", "resolve", "X1", "--resolution=70 let při úmrtí 1917 → 1847 (S0001)", "--from-app", `--reasoning=${ui("cs", "ui.link.conflict.by", { why: "pohřeb" })}`]);
    await w.ok(["hypothesis", "decide", "H1", "--decision", "A — sňatek S0002"]);
    await w.ok(["hypothesis", "decide", "H2", "--keep-open"]);
    const tree = Tree.open(w.cwd, w.env);
    assert.match(tree.get<Conflict>("X0001")!.decidedAt ?? "", /^2026-12-07T23:5/u, "kept as the moment it was (UTC)");
    const file = exportGedcom(tree, { for: "strom", research: true, conflictSides: true, decideHere: true, decideClaims: { agent: true }, hypothesisDecider: true, hypothesisPick: { agent: true } } as never).text;
    assert.match(conflictOf(file, "P0001", "X0001"), /\n3 _AT 2026-12-08\n/u);
    const hypo = (id: string) => new RegExp(`1 _STROM_HYPO ${id}\\n((?:[2-9].*\\n)*)`).exec(file)?.[1] ?? "";
    assert.match(hypo("H0001"), /\n2 _AT 2026-12-08\n/u);
    assert.match(hypo("H0002"), /\n2 _LEFT 2026-12-08\n/u);
    assert.doesNotMatch(file, /_AT 2026-12-07|_LEFT 2026-12-07/u);
  } finally {
    w.cleanup();
    clock.stop();
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});
