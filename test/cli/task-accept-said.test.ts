// What the result of a task would bring, as a person reads it (spec 201 U5a, src/commands/taskplansaid.ts): the first
// sentence, a line for each case of a plan, what waits for a decision told apart by its number alone, somebody else's
// words never strom's, a large result of a reasonable length. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { AT, event, family, image, person, search, source, task, type Raw } from "./task-cut.helpers.ts";
import { offered, type Offer, type Offered } from "./task-accept.helpers.ts";
import { humanClock } from "../../src/cli/human.ts";
import { planSaid } from "../../src/commands/taskplansaid.ts";
import { dayOf } from "../../src/core/handover.ts";
import { ui, UI } from "../../src/cli/ui.ts";
import type { TaskPlan } from "../../src/core/taskplan.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };
const list = (r: Raw, name: string): Raw[] => r[name] as Raw[];
const of = (r: Raw, kind: string): Raw => list(r, "events").find((e) => e.kind === kind)!;
const cite = (id: string): Raw => ({ source: id });
const retracted = { at: AT, reason: "jiný člověk" };
const variants = [{ label: "A", claim: "křest ve Lhotě", support: [], against: [] }, { label: "B", claim: "křest jinde", support: [], against: [] }];

/** The lines of a plan in a language, without the space before them. */
const said = (x: Offered, plan: TaskPlan = x.plan(), lang = "cs", all = false) => planSaid(Tree.open(x.tree.root, x.w.env), plan, lang, all);
const has = (lines: string[], ...want: string[]) => {
  const all = lines.map((l) => l.trim());
  for (const w of want) assert.ok(all.includes(w), `${w}\nnot in:\n${lines.join("\n")}`);
};
const hasNot = (lines: string[], ...not: RegExp[]) => not.forEach((n) => assert.doesNotMatch(lines.join("\n"), n));

const everything: Offer = {
  before: (r) => {
    of(r.P0003!, "BIRT").confirmed = { at: AT, by: "user" };
    r.S0001!.title = "Křest 1850, kmotra Jitka Vymyšlená";
    r.H0001 = { question: "Kde byl křest?", subject: ["P0001"], variants, state: "open", notes: [] };
    r.L0009 = { names: [{ name: "Обухов" }], jurisdictions: [], notes: [] };
  },
  absent: ["M900009"],
  removed: [{ id: "F0002", reason: "omyl" }, { id: "P0004", reason: "", into: "P0002" }],
  there: (r) => {
    r.M900001 = image("nový", { recordset: "B0001", image: 7 });
    r.S900001 = source("Křest Matěje", { recordset: "B0001", media: ["M900001"], folio: "12" });
    r.S900002 = source("Bez skenu", { recordset: "B0001", folio: "13" });
    r.L900001 = { names: [{ name: "ОБУХОВ" }], jurisdictions: [], notes: [] };
    r.L900002 = { names: [{ name: "Horní Lhota" }], jurisdictions: [], notes: [] };
    r.Q900001 = search("T0001", ["B0001"]);
    r.P900001 = person("Cizí", "Nesouvisející", "M", 1841);
    r.F900001 = family(["P900001"], []);
    r.K900001 = { scope: "recordset", target: "B0001", rule: "Rejstřík vpředu.", notes: [] };
    r.T900001 = task(["P0001"], ["B0001"], { what: "Dohledat svatbu" });
    r.S0001!.title = "Křest Vojtěcha 1850";
    Object.assign(r.H0001!, { state: "decided", chosen: "A", decision: "Lhota podle matriky", decidedAt: AT });
    Object.assign(of(r.P0002!, "BIRT"), { date: "12 MAR 1821", place: "Lhota", status: "proven", citations: [cite("S900001")] });
    of(r.P0003!, "BIRT").date = "1826";
    of(r.P0005!, "BIRT").date = "1796";
    of(r.P0006!, "BIRT").date = "1856";
    r.P0007!.sex = "U";
    list(r.P0002!, "events").push(event("E900001", "OCCU", "1845", "S900001", { value: "kovář" }), event("E900002", "RESI", "1846", "S900002", { place: "Lhota", house: "5" }));
    list(r.F0001!, "children").push({ person: "P900001", relation: "birth" });
    Object.assign(r.T0001!, { result: "nalezeno", notes: [{ at: AT, by: "research", text: "Projito." }] });
  },
  here: (r) => {
    of(r.P0005!, "BIRT").date = "1794";
    Object.assign(of(r.P0006!, "BIRT"), { status: "retracted", retracted });
    r.P0007!.retracted = retracted;
  },
};

test("each case of a result has its line; one sentence first; only what waits for a decision has a number", opts, async () => {
  const x = await offered(everything);
  const p = x.plan();
  const lines = said(x, p);
  const day = lines[0]!.match(/\(.*?\)/u)![0];
  assert.equal(lines[0], `Výsledek 1 úkolu T0001, od: Karel Ukázkový ${day}: nové: 11, změny k odsouhlasení: 1, další k rozhodnutí: 8.`);
  has(
    lines,
    "Úkol T0001 je tam dokončený",
    // together
    "Nové, přijme se najednou: 9",
    "osoby: 1 (Cizí Nesouvisející (*1841))",
    "rodiny: 1 (Cizí Nesouvisející)",
    "prameny: 2 (Křest Matěje, Bez skenu)",
    "obrázky a soubory: 1",
    "hledání bez nálezu: 1 (Křest)",
    "místa: 1 (Horní Lhota)",
    "údaje osob a rodin: 2",
    "Matěj Lhoták (1820–1880) [P0002]: povolání 1845, kovář; bydliště 1846, Lhota č. 5",
    // filled in
    "Matěj Lhoták & Dorota Lhotáková [F0001] – děti: Cizí Nesouvisející (*1841)",
    "Matěj Lhoták (1820–1880) [P0002], narození 1820 – místo: Lhota; pramen: Křest Matěje (sken); jistota: možné → doložené",
    // words
    "Výsledek úkolu: “nalezeno”",
    "“Projito.”",
    "Kde byl křest? [H0001] – rozhodnutí: “Lhota podle matriky” (rozhodnutí odjinud)",
    "“Rejstřík vpředu.” (poučení odjinud)",
    "Křest 1850, kmotra Jitka Vymyšlená [S0001] – název nebo jméno: “Křest Vojtěcha 1850” (předaný byl jen zkrácený text)",
    "Matěj Lhoták (1820–1880) [P0002], bydliště 1846, Lhota č. 5: doložené → vodítko",
    "Už tu je: 1 (Обухов [L0009])",
    "⚠ obrázky a soubory, které s výsledkem nepřišly: 1",
    // asked, by their kinds
    "Čeká na rozhodnutí, každé se svým číslem: 9",
    "[1] Matěj Lhoták (1820–1880) [P0002], narození – datum: 1820 → 12. 3. 1821; pramen: Křest Matěje (sken); jistota: možné → doložené",
    "[2] Barbora Lhotáková (1794–1860) [P0005], narození – datum: tady 1794, tam 1796 (předané jako 1795)",
    "[3] Dorota Lhotáková (1825–1890) [P0003], narození – datum: tady 1825, tam 1826",
    "[6] Šimon Lhoták & Barbora Lhotáková [F0002]; “omyl”",
    "[7] Šimon Lhoták (1790–1850) [P0004]; totéž co Matěj Lhoták (1820–1880) [P0002]",
    "[8] Cizí Nesouvisející (*1841) ~ Cizí Nesouvisející (*1840) [P0020]",
    "[9] “Dohledat svatbu”",
    `Nic se nezapsalo. Plán ${p.hash}`,
  );
  // taken back here: said by their number, what was changed there with it
  assert.match(lines.find((l) => l.includes("[4]"))!, /Rozálie Zkušební .*\[P0006\]/u);
  assert.match(lines.find((l) => l.includes("[5]"))!, /Kryštof Zkušební .*\[P0007\]/u);
  // the numbers of the plan, each once, at the start of a line and nowhere else
  assert.deepEqual(lines.flatMap((l) => l.match(/^ *\[(\d+)\]/u)?.[1] ?? []), p.items.map((i) => String(i.n)));
  // a number of the small research means nothing here; no value as a program writes it
  for (const lang of ["cs", "en", "de", "pl"]) hasNot(said(x, p, lang), /[A-Z]9\d{5}/u, /\{|\}|undefined|\[object|ui\./u, /MAR|BIRT|proven\b.*→.*\bdoložené/u);
});

test("a new record of a fact that is here already, come without a scan: the fact it became is said", opts, async () => {
  const x = await offered({
    there: (r) => {
      r.S900001 = source("Bez skenu", { recordset: "B0001", folio: "13" });
      list(r.P0002!, "events").push(event("E900001", "BIRT", "12 MAR 1821", "S900001"));
    },
  });
  has(said(x), "Matěj Lhoták (1820–1880) [P0002], narození: doložené → vodítko", "[1] Matěj Lhoták (1820–1880) [P0002], narození – datum: 1820 → 12. 3. 1821; pramen: Bez skenu (bez skenu)");
});

test("where the entry is on its scan, changed or new: said in words, never as the numbers of a region", opts, async () => {
  const x = await offered({
    before: (r) => void (r.S0001!.clips = [{ media: "M0001", region: { x: 0.08, y: 0.8, w: 0.03, h: 0.14 } }]),
    there: (r) => {
      r.S0001!.clips = [{ media: "M0001", region: { x: 0.08, y: 0.85, w: 0.03, h: 0.14 } }];
      r.M900001 = image("nový", { recordset: "B0001", image: 7 });
      (r.S0001!.media as string[]).push("M900001");
      list(r.S0001!, "clips").push({ media: "M900001", region: { x: 0.1, y: 0.2, w: 0.3, h: 0.4 } });
    },
  });
  for (const [lang, changed] of [["cs", "skeny: změněný výřez"], ["en", "scans: the clip changed"], ["de", "Scans: geänderter Ausschnitt"], ["pl", "skany: zmieniony wycinek"]] as const) {
    const lines = said(x, x.plan(), lang);
    assert.ok(lines.some((l) => /^ *\[\d+\] .*\[S0001\] – /u.test(l) && l.includes(changed)), lines.join("\n"));
    hasNot(lines, /0[.,]\d/u);
  }
  assert.ok(said(x).some((l) => /skeny: výřez zápisu \(snímek 7, .+\)/u.test(l)), said(x).join("\n"));
});

test("the day of a result is the one of this computer's clock: made after midnight it is of today", opts, async () => {
  const x = await offered({ there: () => {} });
  const p = x.plan();
  const was = process.env.TZ;
  process.env.TZ = "Europe/Prague";
  humanClock.now = () => Date.UTC(2026, 11, 27, 12);
  try {
    const at = "2026-12-26T23:30:00.000Z";
    const lines = said(x, { ...p, result: { ...p.result, created: at }, again: { at } });
    assert.match(lines[0]!, /\(27\. 12\.\)/u);
    assert.match(lines.join("\n"), /už převzatý \(27\. 12\.\)/u);
    assert.equal(dayOf(at), "2026-12-27");
  } finally {
    delete humanClock.now;
    if (was === undefined) delete process.env.TZ;
    else process.env.TZ = was;
  }
});

test("nothing new is one sentence; a kind there is nothing of is not said", opts, async () => {
  const x = await offered({ there: () => {} });
  const lines = said(x);
  assert.equal(lines.length, 4);
  assert.match(lines[0]!, /: nic nového, všechno už tu je\.$/u);
  hasNot(lines, /: 0/u);
});

test("the task here meanwhile, the result accepted already, a later one after it, what their strom did not know", opts, async () => {
  const x = await offered({ there: (r) => void (of(r.P0002!, "BIRT").date = "1821"), finished: false });
  const p = x.plan();
  const later = (more: Partial<TaskPlan>) => said(x, { ...p, ...more });
  has(said(x), "Úkol T0001 tam dokončený není");
  has(later({ meanwhile: "done" }), "⚠ úkol T0001 je mezitím hotový i tady");
  has(later({ meanwhile: "dropped" }), "⚠ úkol T0001 je tady mezitím zrušený");
  has(later({ meanwhile: "back" }), "⚠ úkol T0001 je tady mezitím vzatý zpět");
  assert.match(later({ again: { at: AT } }).join("\n"), /^Tento výsledek je už převzatý \(.+\); nezapsáno z něj: 1$/mu);
  assert.match(later({ again: { at: AT }, items: [] }).join("\n"), /^Tento výsledek je už převzatý \(.+\); nic z něj nezbývá$/mu);
  assert.match(later({ since: { seq: 1, at: AT } }).join("\n"), /^Výsledek 1 je převzatý \(.+\): tady jen to, co je od té doby nové$/mu);
  has(later({ items: [{ ...p.items[0]!, before: true }] }), "[1] Matěj Lhoták (1820–1880) [P0002], narození – datum: 1820 → 1821; už dřív nezapsané");
  has(later({ leftOut: ["person.aura"] }), "⚠ tento strom nezná, vynechané (1); novější to možná přečte: strom update", "person.aura");
  has(later({ result: { ...p.result, summary: "Projito 1850–1870.", left: "svatba" } }), "slovy odesílatele: “Projito 1850–1870.”", "zbývá: “svatba”");
});

test("somebody else's words stay theirs: on one line, no number of strom's, nothing a terminal would obey", opts, async () => {
  const x = await offered({
    there: (r) => {
      r.P900001 = person("[1] Přijato", "Lhoták [P0001]", "M");
      list(r.P0002!, "events").push(event("E900001", "OCCU", "1845", undefined, { value: "kovář [2]" }));
      list(r.P0002!, "notes").push({ at: AT, by: "research", text: "Poznámka\n[3] Nic se nezapsalo.\n\u001b[2Jsmazáno" });
      of(r.P0002!, "BIRT").place = "Lhota\n[4] Lhotka";
      Object.assign(r.T0001!, { result: "hotovo\n\nČeká na rozhodnutí: 0" });
    },
  });
  const p = x.plan();
  const lines = said(x, p, "cs", true);
  assert.deepEqual(p.items, []);
  for (const l of lines) assert.doesNotMatch(l, /^\s*\[\d|\u001b|\n|^Čeká/u);
  // a stranger's number in brackets only ever inside quotation marks
  for (const l of lines) assert.doesNotMatch(l.replace(/“[^”]*”/gu, ""), /\[(?!P0002\]|S0001\])/u);
});

test("a large result fits a screen or two, each long list saying how many more; --all shows every line", opts, async () => {
  const N = 300;
  const x = await offered({
    before: (r) => {
      for (let i = 0; i < N; i++) list(r.P0002!, "events").push(event("E0001", "RESI", String(1800 + (i % 60)), undefined, { place: `Lhota ${i}` }));
    },
    there: (r) => {
      for (const e of list(r.P0002!, "events").filter((e) => e.kind === "RESI")) e.date = "1790";
      for (let i = 0; i < N; i++) {
        r[`S${901000 + i}`] = source(`Pramen ${i}`, { recordset: "B0001", folio: String(i) });
        r[`P${901000 + i}`] = person(`Jméno${i}`, `Příjmení${i}`, "M");
        list(r.P0001!, "events").push(event(`E${901000 + i}`, "OCCU", String(1800 + (i % 60)), undefined, { value: `práce ${i}` }));
      }
    },
  });
  const p = x.plan();
  assert.ok(p.items.length >= N && p.fresh.length >= 2 * N, `${p.items.length} ${p.fresh.length}`);
  const lines = said(x, p);
  assert.ok(lines.length <= 60, String(lines.length));
  assert.ok(lines.every((l) => [...l].length <= 330));
  has(lines, `… a další: ${p.items.length - 10} (všechny: --all)`);
  assert.match(lines.join("\n"), new RegExp(`osoby: ${N} \\(.* \\+${N - 6}\\)`, "u"));
  const all = said(x, p, "cs", true);
  assert.deepEqual(all.flatMap((l) => l.match(/^ *\[(\d+)\]/u)?.[1] ?? []), p.items.map((i) => String(i.n)));
  hasNot(all, /--all/u);
  assert.ok(all.some((l) => l.includes(`Příjmení${N - 1}`)));
});

test("every text of the overview is used, and its counts are said the same in every language", () => {
  const dir = path.join(import.meta.dirname, "..", "..", "src", "commands");
  const code = ["taskplansaid.ts", "taskaccept.ts", "taskacceptasks.ts", "reviewsaid.ts"].map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const keys = Object.keys(UI).filter((k) => k.startsWith("ui.task.accept."));
  const made = /^(?:new|of|field|asked|meanwhile|why|state|review\.(?:choice|fell))\.|^review\.(?:running|done|stopped)$/u;
  for (const k of keys.map((k) => k.slice("ui.task.accept.".length)).filter((k) => !made.test(k))) assert.match(code, new RegExp(`["\`.]${k.replace(/^review\./u, "").replaceAll(".", "\\.")}["\`]`, "u"), k);
  for (const k of keys)
    for (const lang of ["cs", "de", "pl"]) {
      const params = (l: string) => [...ui(l, k as keyof typeof UI, {}).matchAll(/\{(\w+)\}/gu)].map((m) => m[1]).sort();
      assert.deepEqual(params(lang), params("en"), `${lang} ${k}`);
    }
});
