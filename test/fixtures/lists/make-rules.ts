// Makes the app's sends with lists that keep themselves up to date by a rule (spec 202), written by the app's own
// exporter and worked out by its own rules, from the tree of 1.46.0.back.ged (make.ts):
//
//   STROM_APP_REPO=<a checkout of the app with automatic lists of houses, its node_modules> node test/fixtures/lists/make-rules.ts
//
// → beside this file, for test/cli/list-rules.test.ts:
//   rules.ged        an automatic list of houses, one of people who lived in its houses, one of the material by a rule the
//                    app itself cannot read whole (customUnknown), a fixed list made by a rule
//   rules-moved.ged  a person given a house in the app: the same lists, the same times, only what is on them another

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const repo = path.resolve(process.env.STROM_APP_REPO ?? path.join(import.meta.dirname, "..", "..", "..", "..", "strom-beta"));
const cond = (c: string, p: object, more: object = {}) => ({ t: "cond", c, p, ...more });
const rule = (op: string, items: unknown[], auto = true) => ({ v: 1, root: { t: "group", op, items }, auto });
const lists = [
  {
    id: "pl-domy-sam", name: "Domy Lhotáků – Лхота", kind: "houses", dynamic: false, personIds: [], sort: "place", updated: "2026-12-25T10:00:00.000Z", houses: [],
    custom: rule("all", [
      cond("hPeople", { by: "person", personId: "{Mlhoslav}", personName: "Mlhoslav Lhoták" }, { not: true }),
      { t: "group", op: "any", items: [cond("hText", { query: "Lhota 🏡" }), cond("hCount", { what: "persons", cmp: "min", n: 1 })] },
    ]),
    alert: { on: true, symbol: { t: "emoji", v: "🏠" }, where: { card: true, table: true }, gift: false },
  },
  { id: "pl-zili", name: "Žili v domech Lhotáků", dynamic: false, personIds: [], sort: "old", updated: "2026-12-25T10:01:00.000Z", custom: rule("all", [cond("livedInHouseList", { listId: "pl-domy-sam", listName: "Domy Lhotáků – Лхота" })]) },
  {
    id: "pl-fotky-sam", name: "Fotky z Lhoty", kind: "media", dynamic: false, personIds: [], sort: "date", updated: "2026-12-25T10:02:00.000Z",
    media: [{ sha: "0a".repeat(32), att: "att-1", name: "Svatba – Лхота" }],
    custom: rule("all", [cond("mNewer", { "klíč": "@nikdo@ é漢", person: "{Kapradin}", deep: [{ n: 1.5, none: null }] })]),
  },
  { id: "pl-domy-pevny", name: "Zmrazené domy", kind: "houses", dynamic: false, personIds: [], sort: "manual", updated: "2026-12-25T10:03:00.000Z", houses: [{ house: "dolni lhota|16", name: "Dolní Lhota čp. 16", note: "Klíče má soused 🗝️" }], custom: rule("all", [cond("hHistory", {})], false) },
];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-rules-"));
const script = path.join(dir, "app.ts");
const src = (f: string) => JSON.stringify(path.join(repo, "src", f));
fs.writeFileSync(
  script,
  `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${src("ged-parser.ts")};
import { exportToGedcom } from ${src("ged-exporter.ts")};
import { sanitizePersonList } from ${src("person-lists-data.ts")};
import { lineageIndexOf, withCustomSnapshot } from ${src("person-lists.ts")};
import { withItemSnapshot } from ${src("item-list-rules.ts")};
const [given, lists, out, moved] = process.argv.slice(2);
const text = fs.readFileSync(given!, "utf8");
const data: any = convertToStrom(parseGedcom(text)).data;
const by = (name: string): any => Object.values(data.persons).find((p: any) => p.firstName === name);
const raw = lists!.replace(/\\{([^{}":,]+)\\}/gu, (all, name) => by(name)?.id ?? all);
for (const l of JSON.parse(raw)) {
  const taken = sanitizePersonList(l);
  if (!taken) throw new Error("the app does not take the list " + l.id);
  (data.personLists ??= []).push(taken);
}
const research = { id: /^1 _STROM_TREE (.*)$/mu.exec(text)![1]!.trim(), head: /^1 _STROM_HEAD (.*)$/mu.exec(text)![1]!.trim() };
// what the app does after each change: the houses first, then the people who lived in them
const worked = (d: any): any => {
  d = { ...d, personLists: d.personLists.map((l: any) => withItemSnapshot(lineageIndexOf(d), l) ?? l) };
  return { ...d, personLists: d.personLists.map((l: any) => withCustomSnapshot(lineageIndexOf(d), l) ?? l) };
};
const write = (file: string, d: any) => fs.writeFileSync(file, exportToGedcom(d, "Lhotákovi", { appRecords: true, research }).content);
const set = (d: any, name: string, more: object) => { const p = by(name); return { ...d, persons: { ...d.persons, [p.id]: { ...d.persons[p.id], ...more } } }; };
const first = worked(set(data, "Kapradin", { birthAddress: "čp. 16" }));
write(out!, first);
write(moved!, worked(set(first, "Bohumil", { birthPlace: "Bělokamen", birthAddress: "čp. 3" })));
`,
);
const file = (name: string) => path.join(import.meta.dirname, name);
const r = spawnSync(path.join(repo, "node_modules", ".bin", "tsx"), [script, file("1.46.0.back.ged"), JSON.stringify(lists), file("rules.ged"), file("rules-moved.ged")], { cwd: dir, encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr || String(r.error));
fs.rmSync(dir, { recursive: true, force: true });
