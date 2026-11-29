// The tree check as a person reads it in the terminal (verification of 091, findings 1–3): strom health in the
// research's language (--lang too; English for an agent), each step a strom command a person types (the bridge's
// action only in --json), the facts to verify "of N people", and the reports' times in local time, never UTC.
// Verification of 151 (findings 2–4): what grew and the people without a record in each language's plural; strom
// health list and show in the research's language too (English for an agent); the times on a fixed clock.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { aiWords, builtinLines, localAt, stepWords } from "../../src/commands/health.ts";
import { ui } from "../../src/cli/ui.ts";
import type { HealthBuiltin, HealthStep } from "../../src/core/health.ts";

const opts = { skip: !hasGit, timeout: 240_000 };

function sample(): HealthBuiltin {
  return {
    at: "2026-11-28T12:31:00.000Z",
    head: "abc1234",
    check: { ok: false, errors: 2, warnings: 1, unproven: 3, at: "2026-11-28T12:31:00.000Z" },
    growth: { days: 30, persons: 4, facts: 9, sources: 2 },
    lines: [{ id: "G0001", name: "Lhoták", state: "active", tasks: 0, waiting: 4, stuck: true }],
    queue: { open: 0, parked: 1, empty: true },
    sentOld: [{ id: "T0007", what: "Matrika Lhota", sentDay: "2026-09-01", days: 88 }],
    decide: { conflict: 2, story: 1 },
    fixes: [{ id: "participant-names", count: 413, paid: false }],
    verify: { waiting: 6, byLine: { G0001: { people: 5, facts: 6 } } },
    edges: { unsearched: 2, people: ["P0003", "P0004"] },
    batches: { open: 0, unsorted: 0 },
    material: { unlinked: 3 },
    tasksAudit: 0,
    citations: { noPage: 1, noImage: 0 },
    steps: [
      { kind: "check", count: 2, action: "open" },
      { kind: "line-stuck", subject: "G0001", count: 4, action: "waiting?research=G0001" },
      { kind: "line-stuck", subject: "G0002", action: "work?research=G0002" },
      { kind: "sent-old", count: 1, action: "waiting" },
      { kind: "decide", count: 3, action: "waiting" },
      { kind: "queue-empty", action: "open" },
      { kind: "fix", subject: "participant-names", count: 413, action: "fixes?id=participant-names" },
      { kind: "verify-line", subject: "G0001", count: 6, action: "verify-line:G0001" },
      { kind: "edge", count: 2, action: "open" },
      { kind: "material", count: 3, action: "materials" },
    ],
  };
}

test("health's words: every step a strom command, never the bridge's action; each language its own; the facts of N people", () => {
  const b = sample();
  for (const lang of ["en", "cs", "de", "pl"]) {
    const text = builtinLines(b, lang).join("\n");
    for (const s of b.steps) assert.ok(!text.includes(s.action) || !/[?:]/u.test(s.action), `${lang}: ${s.action}`);
    assert.doesNotMatch(text, /\?research=|\?id=|verify-line:|→ (?:open|waiting|materials)$/mu, lang);
    for (const s of b.steps) assert.match(stepWords(s as HealthStep, lang).command, /^strom [\p{L}]/u, `${lang}: ${s.kind}`);
    assert.doesNotMatch(text, /\{[\p{L}]+\}/u, `${lang}: no placeholder left`);
  }
  assert.deepEqual(
    b.steps.map((s) => stepWords(s as HealthStep, "en").command),
    [
      "strom check",
      "strom task list --research G0001 --state waiting",
      "strom run --research G0002",
      "strom task list --state waiting",
      "strom status",
      "strom run",
      "strom fixes show participant-names",
      "strom verify bulk --scope line --of G0001 --dry-run",
      "strom edge",
      "strom input list",
    ],
  );
  const en = builtinLines(b, "en").join("\n");
  assert.match(en, /Facts to verify: 6 \(G0001: 6 facts of 5 people\)/u);
  assert.doesNotMatch(en, /6 of 5/u);
  assert.match(en, /^  1\. the data check found errors: 2 → strom check$/mu);
  assert.match(builtinLines(b, "cs").join("\n"), /Údaje k ověření: 6 \(G0001: 6 údajů u 5 osob\)/u);
  assert.match(builtinLines(b, "cs").join("\n"), /^Další kroky:$/mu);
  assert.match(builtinLines(b, "de").join("\n"), /6 Angaben zu 5 Personen/u);
  assert.match(builtinLines(b, "pl").join("\n"), /6 faktów u 5 osób/u);
  // one of one: the singular
  assert.match(builtinLines({ ...b, verify: { waiting: 1, byLine: { G0001: { people: 1, facts: 1 } } } }, "cs").join("\n"), /1 údaj u 1 osoby/u);
});

test("health's growth and the people without a record: each language's plural", () => {
  const b = sample();
  const one = { ...b, check: { ...b.check, unproven: 1 }, growth: { days: 30 as const, persons: 1, facts: 1, sources: 1 } };
  const few = { ...b, check: { ...b.check, unproven: 3 }, growth: { days: 30 as const, persons: 3, facts: 2, sources: 4 } };
  const many = { ...b, check: { ...b.check, unproven: 9 }, growth: { days: 30 as const, persons: 11, facts: 9, sources: 5 } };
  const said = (x: HealthBuiltin, lang: string) => builtinLines(x, lang).slice(0, 2).join("\n");
  assert.match(said(one, "en"), /1 person without a record that proves them/u);
  assert.match(said(one, "en"), /^Grew in 30 days: \+1 person, \+1 fact, \+1 source$/mu);
  assert.match(said(many, "en"), /^Grew in 30 days: \+11 people, \+9 facts, \+5 sources$/mu);
  assert.match(said(one, "cs"), /1 osoba bez záznamu, který ji dokládá/u);
  assert.match(said(one, "cs"), /^Přibylo za 30 dní: \+1 osoba, \+1 údaj, \+1 pramen$/mu);
  assert.match(said(few, "cs"), /3 osoby bez záznamu, který je dokládá/u);
  assert.match(said(few, "cs"), /^Přibylo za 30 dní: \+3 osoby, \+2 údaje, \+4 prameny$/mu);
  assert.match(said(many, "cs"), /9 osob bez záznamu, který je dokládá/u);
  assert.match(said(many, "cs"), /^Přibylo za 30 dní: \+11 osob, \+9 údajů, \+5 pramenů$/mu);
  assert.match(said(one, "de"), /^In 30 Tagen hinzugekommen: \+1 Person, \+1 Angabe, \+1 Quelle$/mu);
  assert.match(said(many, "de"), /^In 30 Tagen hinzugekommen: \+11 Personen, \+9 Angaben, \+5 Quellen$/mu);
  assert.match(said(one, "pl"), /1 osoba bez zapisu, który ją potwierdza/u);
  assert.match(said(one, "pl"), /^Przybyło w ciągu 30 dni: \+1 osoba, \+1 fakt, \+1 źródło$/mu);
  assert.match(said(few, "pl"), /3 osoby bez zapisu, który je potwierdza/u);
  assert.match(said(few, "pl"), /^Przybyło w ciągu 30 dni: \+3 osoby, \+2 fakty, \+4 źródła$/mu);
  assert.match(said(many, "pl"), /9 osób bez zapisu, który je potwierdza/u);
  assert.match(said(many, "pl"), /^Przybyło w ciągu 30 dni: \+11 osób, \+9 faktów, \+5 źródeł$/mu);
});

test("health's times: local time, never UTC", () => {
  const tz = process.env.TZ;
  try {
    process.env.TZ = "Europe/Prague";
    assert.equal(localAt("2026-11-28T12:31:00.000Z"), "2026-11-28 13:31");
    process.env.TZ = "America/New_York";
    assert.equal(localAt("2026-11-28T02:05:00.000Z"), "2026-11-27 21:05");
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
  assert.equal(localAt("no time"), "no time");
});

test("strom health in the research's language (--lang too), English for an agent; list and show in local time", opts, async () => {
  const tz = process.env.TZ;
  // a fixed clock: 18 Nov 2026, 03:00 UTC — noon in Tokyo
  process.env.TZ = "Asia/Tokyo";
  const clock = fixedClock(Date.UTC(2026, 10, 18, 3, 0, 0));
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Čeněk /Lhoták/", "--sex", "M"]);
    const cs = await w.ok(["health"]);
    assert.match(cs.out, /^Kontrola stromu · celý strom · [0-9a-f]{7}$/mu);
    assert.match(cs.out, /^Kontrola dat: v pořádku/mu);
    assert.match(cs.out, /^Přibylo za 30 dní: \+1 osoba, /mu);
    assert.doesNotMatch(cs.out, /tree check|grew in/iu);
    const de = await w.ok(["health", "--lang", "de"]);
    assert.match(de.out, /^Prüfung des Stammbaums · /mu);
    const agent = await w.ok(["health"], { env: { CLAUDECODE: "1" } });
    assert.match(agent.out, /^Tree check · the whole tree · /mu);
    assert.match(agent.out, /^Data check: in order/mu);
    // an agent asking in a language gets it
    assert.match((await w.ok(["health", "--lang", "pl"], { env: { CLAUDECODE: "1" } })).out, /^Kontrola drzewa · /mu);

    assert.match((await w.ok(["health", "list"])).out, /^zatím žádná zpráva \(strom health --save/mu);
    const saved = await w.ok(["health", "--save", "--json"]);
    const at = ((await w.ok(["health", "list", "--json"])).json.reports as { id: string; at: string }[])[0]!.at;
    assert.equal(saved.json.id, "C0001");
    assert.match(at, /^2026-11-18T03:0/u, "the fixed clock");
    assert.match(localAt(at), /^2026-11-18 12:0\d$/u);
    for (const args of [["health", "list"], ["health", "show", "C0001"]]) {
      const out = (await w.ok(args)).out;
      assert.match(out, /^C0001  2026-11-18 12:0\d  vestavěná · celý strom · uloženo$/mu, `${args.join(" ")}: ${out}`);
      assert.ok(!out.includes("2026-11-18 03:0"), `${args.join(" ")}: no UTC`);
      assert.doesNotMatch(out, /built-in|· tree ·|· built/u, `${args.join(" ")}: the research's language`);
    }
    assert.match((await w.ok(["health", "show", "C0001"])).out, /Vestavěná část tehdy:/u);
    // an agent: English, as the rest of strom health; --lang its language
    assert.match((await w.ok(["health", "list"], { env: { CLAUDECODE: "1" } })).out, /^C0001  2026-11-18 12:0\d  built-in · tree · built$/mu);
    assert.match((await w.ok(["health", "show", "C0001"], { env: { CLAUDECODE: "1" } })).out, /^C0001  .* built-in · tree · built$/mu);
    assert.match((await w.ok(["health", "list", "--lang", "de"])).out, /^C0001  .* eingebaut · ganzer Stammbaum · gespeichert$/mu);
    assert.match((await w.ok(["health", "list", "--lang", "pl"])).out, /^C0001  .* wbudowana · całe drzewo · zapisano$/mu);
  } finally {
    clock.stop();
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
    w.cleanup();
  }
});

// 091 (the doc's finding): strom health --ai and --dry — what is asked, what it takes, the checks by the Strom app's
// names, the queued task and a large scope — in the research's language too, never English sentences to a person.
const ENGLISH = /AI checks|about \d|sessions? |first in the queue|large scope|Where to search|what changed|checked by the AI/u;

test("strom health --ai and --dry in the research's language (--lang too), English for an agent", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Čeněk /Lhoták/", "--sex", "M"]);
    const cs = (await w.ok(["health", "--ai", "default", "--dry"])).out;
    assert.match(cs, /^Kontroly AI G,A,B,C,D,H,I – celý strom: asi \d+–\d+ min, 1 sezení$/mu);
    assert.match(cs, /^ {2}G Kde hledat dál: asi \d+–\d+ min$/mu);
    assert.match(cs, /^ {2}I Jména v rodu: asi \d+–\d+ min$/mu);
    assert.doesNotMatch(cs, ENGLISH, cs);
    const de = (await w.ok(["health", "--ai", "G,A", "--dry", "--lang", "de"])).out;
    assert.match(de, /^Die KI-Prüfungen G,A – der ganze Baum: etwa \d+–\d+ Min\., 1 Sitzung$/mu);
    assert.match(de, /^ {2}A Erzählungen und Notizen: etwa /mu);
    const pl = (await w.ok(["health", "--ai", "G", "--dry", "--lang", "pl"])).out;
    assert.match(pl, /^Kontrole AI G – całe drzewo: około \d+–\d+ min, 1 sesja$/mu);
    assert.match(pl, /^ {2}G Gdzie szukać dalej: około /mu);
    const agent = (await w.ok(["health", "--ai", "default", "--dry"], { env: { CLAUDECODE: "1" } })).out;
    assert.match(agent, /^The AI checks G,A,B,C,D,H,I of the whole tree: about \d+–\d+ min, 1 session$/mu);
    assert.match(agent, /^ {2}G Where to search next: about \d+–\d+ min$/mu);
    // asked: the report and its task first in the queue, said as a person reads it
    const asked = (await w.ok(["health", "--ai", "G"])).out;
    assert.match(asked, /^C0001: Kontroly AI G – celý strom — úkol T\d+ je první ve frontě \(udělá ho příští sezení\)$/mu);
    assert.match(asked, /^asi \d+–\d+ min, 1 sezení$/mu);
    assert.doesNotMatch(asked, ENGLISH, asked);
    const changed = (await w.ok(["health", "--ai", "G", "--changed", "--dry"])).out;
    assert.match(changed, /^Kontroly AI G – celý strom(, jen co se změnilo od C0001 \(\d+ záznam\p{L}*\)| \(kontrolou AI zatím neprošlo: všechno\)): asi /mu);
    assert.doesNotMatch(changed, ENGLISH, changed);
  } finally {
    w.cleanup();
  }
});

test("the words of the AI checks asked: what changed, none before, the cost and a large scope in each language's plural", () => {
  const est = { total: { minutes: [4, 9] as [number, number], sessions: 2, usd: 1.5 }, byType: {}, people: 900, large: true };
  const cs = aiWords("cs", ["G", "A"], "linie Lhoták", est, { report: "C0003", records: ["P0001", "P0002", "P0003"] });
  assert.equal(cs.of, "Kontroly AI G,A – linie Lhoták, jen co se změnilo od C0003 (3 záznamy)");
  assert.match(cs.take, /^asi 4–9 min, 2 sezení, asi 1,50\s?US\$$/u);
  assert.equal(aiWords("cs", ["G"], "celý strom", est, {}).of, "Kontroly AI G – celý strom (kontrolou AI zatím neprošlo: všechno)");
  const pl = aiWords("pl", ["G"], "całe drzewo", { ...est, total: { minutes: [4, 9], sessions: 5 } }, { report: "C0001", records: ["P0001", "P0002", "P0003", "P0004", "P0005"] });
  assert.equal(pl.of, "Kontrole AI G – całe drzewo, tylko to, co zmieniło się od C0001 (5 wpisów)");
  assert.equal(pl.take, "około 4–9 min, 5 sesji");
  const de = aiWords("de", ["G"], "der ganze Baum", { ...est, total: { minutes: [4, 9], sessions: 1 } });
  assert.equal(de.of, "Die KI-Prüfungen G – der ganze Baum");
  assert.equal(de.take, "etwa 4–9 Min., 1 Sitzung");
  assert.equal(ui("cs", "ui.health.ai.large", { n: 900 }), "Velký rozsah (900 osob): rychlejší s --changed nebo v rozsahu jedné linie");
  assert.equal(ui("en", "ui.health.ai.large", { n: 1 }), "A large scope (1 person): quicker with --changed, or the scope of one line");
  const en = aiWords("en", ["G"], "the whole tree", est);
  assert.match(en.take, /^about 4–9 min, 2 sessions, about US\$1\.50$/u);
});
