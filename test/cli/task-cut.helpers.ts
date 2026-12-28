// A small research of made-up names (Lhoták, Lhota) for the tests of a task handed over: what goes along with it
// (task-cut.test.ts) and its package (task-pack.test.ts, task-hand.test.ts).

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { AnyRecord } from "../../src/core/model.ts";
import { RECORD_TYPES } from "../../src/core/model.ts";
import { validateRecord } from "../../src/core/validate.ts";

export const AT = "2026-01-02T03:04:05.000Z";
export type Raw = Record<string, unknown>;
export const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export const event = (id: string, kind: string, date: string, source?: string, more: Raw = {}): Raw => ({ id, kind, date, status: source ? "proven" : "possible", citations: source ? [{ source, confidence: "high" }] : [], ...more });
export const person = (given: string, surname: string, sex: string, born?: number, died?: number, more: Raw = {}): Raw => ({
  names: [{ given, surname }], sex, notes: [],
  events: [...(born ? [event("E0001", "BIRT", String(born))] : []), ...(died ? [event("E0002", "DEAT", String(died))] : [])],
  ...more,
});
export const family = (partners: string[], children: string[], more: Raw = {}): Raw => ({ partners, children: children.map((p) => ({ person: p, relation: "birth" })), events: [], notes: [], ...more });
export const source = (title: string, more: Raw = {}): Raw => ({ kind: "baptism", title, information: "primary", form: "original", notes: [], ...more });
export const book = (title: string, more: Raw = {}): Raw => ({ title, kinds: ["baptism"], places: ["L0001"], access: "online-free", calibration: [], notes: [], ...more });
export const task = (subject: string[], where: string[], more: Raw = {}): Raw => ({ level: "link", priority: 3, what: "Křest Vojtěcha Lhotáka", where, why: "chybí", doneWhen: "nalezen", state: "open", origin: "user", subject, notes: [], ...more });
export const search = (of: string, books: string[], more: Raw = {}): Raw => ({ question: "Křest", task: of, recordsets: books, scope: {}, method: "page-by-page", result: "negative", findings: [], by: "main", notes: [], ...more });
/** What stands in the file of an image, by its hash. */
export const CONTENT = new Map<string, string>();
export const image = (name: string, more: Raw = {}): Raw => {
  CONTENT.set(sha(name), name);
  return { sha: sha(name), file: `media/${sha(name).slice(0, 2)}/${sha(name).slice(2, 4)}/${sha(name)}.jpg`, mime: "image/jpeg", size: Buffer.byteLength(name), notes: [], ...more };
};

/** Four generations about Vojtěch (P0001), a line that has nothing to do with him (P0020…), a living granddaughter (P0010). */
export const RECORDS: Record<string, Raw> = {
  P0001: person("Vojtěch", "Lhoták", "M", undefined, 1910, {
    events: [
      event("E0001", "BIRT", "1850", "S0001", { place: "Lhota", participants: [{ person: "P0012", role: "witness" }, { person: "P0010", role: "witness" }] }),
      event("E0002", "DEAT", "1910"),
    ],
    story: { text: "Vyprávění o Vojtěchovi.", status: "draft", facts: ["E0001"], at: AT, by: "agent" },
  }),
  P0002: person("Matěj", "Lhoták", "M", 1820, 1880),
  P0003: person("Dorota", "Lhotáková", "F", 1825, 1890),
  P0004: person("Šimon", "Lhoták", "M", 1790, 1850, { notes: [{ at: AT, by: "user", text: "Poznámka k dědovi." }] }),
  P0005: person("Barbora", "Lhotáková", "F", 1795, 1860),
  P0006: person("Rozálie", "Zkušební", "F", 1855, 1920),
  P0007: person("Kryštof", "Zkušební", "M", 1825, 1890),
  P0008: person("Anežka", "Lhotáková", "F", 1880, 1950),
  P0009: person("Hynek", "Vymyšlený", "M", 1878, 1945),
  P0010: person("Jitka", "Vymyšlená", "F", 1990),
  P0012: person("Tobiáš", "Svědek", "M", 1800, 1870, { notes: [{ at: AT, by: "user", text: "Poznámka ke svědkovi." }] }),
  P0013: person("Alžběta", "Vymyšlená", "F", 1905, 1970),
  P0020: person("Cizí", "Nesouvisející", "M", 1840, 1900, { events: [event("E0001", "BIRT", "1840", "S0002")] }),
  F0001: family(["P0002", "P0003"], ["P0001"]),
  F0002: family(["P0004", "P0005"], ["P0002"], { notes: [{ at: AT, by: "user", text: "Poznámka k prarodičům." }] }),
  F0003: family(["P0001", "P0006"], ["P0008"], { events: [event("E0001", "MARR", "1878", "S0003")] }),
  F0004: family(["P0009", "P0008"], ["P0010", "P0013"]),
  F0005: family(["P0007"], ["P0006"]),
  S0001: source("Křest 1850", { recordset: "B0001", media: ["M0001"] }),
  S0002: source("Křest 1840", { recordset: "B0001", media: ["M0002"] }),
  S0003: source("Svatba 1878", { kind: "marriage", media: ["M0003", "M0004"] }),
  S0004: source("List 1990", { kind: "letter", media: ["M0005"] }),
  B0001: book("Lhota N 1850–1870", { repository: "R0001" }),
  B0002: book("Lhota O 1870–1890", { repository: "R0001" }),
  B0003: book("Jinde N 1700–1720", { places: ["L0003"] }),
  R0001: { name: "Zkušební archiv", automation: "unknown", notes: [] },
  L0001: { names: [{ name: "Lhota" }], parent: "L0002", jurisdictions: [], notes: [] },
  L0002: { names: [{ name: "Zkušební okres" }], jurisdictions: [], notes: [] },
  L0003: { names: [{ name: "Jinde" }], jurisdictions: [], notes: [] },
  M0001: image("jedna", { recordset: "B0001", image: 5 }),
  M0002: image("dva", { recordset: "B0001", image: 6 }),
  M0003: image("rodinná fotografie"),
  M0004: image("svatba", { recordset: "B0002", image: 9 }),
  M0005: image("list"),
  T0001: task(["P0001"], ["B0001"]),
  T0002: task([], ["B0001"], { what: "Přečíst obrázek 5", awaits: undefined }),
  T0003: task(["L0001"], ["matriky Lhoty"], { what: "Najít knihy Lhoty" }),
  T0004: task(["S0002"], ["B0001"], { what: "Přečíst křest" }),
  T0005: task([], ["někde v matrikách"], { what: "Něco najít" }),
  T0006: task(["G0001"], ["matriky"], { what: "Celá linie", research: "G0001" }),
  T0007: task(["P0010"], ["B0001"], { what: "Doplnit narození Jitky Vymyšlené" }),
  T0008: task(["P0012"], ["B0001"], { what: "Křest svědka" }),
  G0001: { name: "Lhotákovi", focus: "P0001", direction: "ancestors", question: "Předci Vojtěcha", state: "active", priority: 3, limits: {}, notes: [] },
  Q0001: search("T0001", ["B0002"]),
  Q0002: search("T0008", ["B0001"], { scope: { surnames: ["Nesouvisející"] } }),
  Q0003: search("T0008", ["B0001"], { scope: { surnames: ["Lhoták"] } }),
  K0001: { scope: "recordset", target: "B0001", rule: "Rejstřík je vzadu.", notes: [] },
  K0002: { scope: "recordset", target: "B0003", rule: "Kniha začíná uprostřed.", notes: [] },
};

const TYPE = new Map(Object.entries(RECORD_TYPES).map(([type, x]) => [(x as { prefix: string }).prefix, type]));

export async function world(change: (r: Record<string, Raw>) => void = () => {}): Promise<{ w: World; tree: Tree; shared: string }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const tree = Tree.open(w.cwd, w.env);
  const all = structuredClone(RECORDS);
  change(all);
  // a fact has a number of its own in the whole research
  let n = 0;
  for (const r of Object.values(all)) {
    const now = new Map(((r.events ?? []) as Raw[]).map((e) => [e.id, (e.id = `E${String(++n).padStart(4, "0")}`)]));
    const story = r.story as { facts: string[] } | undefined;
    if (story) story.facts = story.facts.map((id) => now.get(id)!);
  }
  const wrong: string[] = [];
  tree.withTreeLock(() => {
    for (const [id, r] of Object.entries(all)) {
      const rec = JSON.parse(JSON.stringify({ id, type: TYPE.get(id[0]!), created: AT, updated: AT, ...r })) as AnyRecord;
      wrong.push(...validateRecord(rec).map((e) => `${id} ${e.path} ${e.message}`));
      tree.put(rec, { op: "import", targets: [id], summary: id });
    }
  });
  assert.deepEqual(wrong, []);
  tree.commit("a research of the test");
  const shared = path.join(w.home, "shared");
  for (const r of Object.values(all)) {
    if (typeof r.sha !== "string" || typeof r.file !== "string") continue;
    fs.mkdirSync(path.dirname(path.join(shared, r.file)), { recursive: true });
    fs.writeFileSync(path.join(shared, r.file), CONTENT.get(r.sha) ?? "x");
  }
  return { w, tree, shared };
}
