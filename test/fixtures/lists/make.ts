// Makes the research of a published strom that holds the lists of people of a published Strom app — every list it had
// before lists of houses and of the material (spec 191 K5.5): made by hand, automatic, by a rule, the ready-made one,
// with a symbol and notes, deleted; and (where that strom has `strom list`) one worked by an agent, one with its task,
// one an agent made. The app's file is written by the app's own exporter, the research by the release's own code:
//
//   git archive v1.46.0 | tar -x -C /tmp/strom-1.46.0
//   STROM_APP_REPO=<a checkout of the app's v3.41.0, with its node_modules> node test/fixtures/lists/make.ts /tmp/strom-1.46.0/src/cli.ts
//
// → beside this file, for test/cli/list-kinds.test.ts (the 1.46.0 ones, but the first):
//   <version>.tar.gz   the research (home and config, as test/fixtures/releases)
//   <version>.json     what `strom list ls|show` of the release says of it (text and --json)
//   <version>.back.ged the tree given to the app and sent back by it unchanged
//   <version>.kinds.ged the same with a list of houses and one of the material (the app keeps the fields it does not know)

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cli = path.resolve(process.argv[2] ?? "");
if (!process.argv[2] || !fs.existsSync(cli)) throw new Error("give the release's src/cli.ts");
const repo = path.resolve(process.env.STROM_APP_REPO ?? path.join(import.meta.dirname, "..", "..", "..", "..", "strom"));

const people = [
  "0 HEAD", "1 SOUR STROM", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1880", "2 PLAC Dolní Lhota",
  "0 @I2@ INDI", "1 NAME Mlhoslav /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1885",
  "0 @I3@ INDI", "1 NAME Bohumil /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1890",
  "0 @I4@ INDI", "1 NAME Ostrožka /Lhotecká/", "1 SEX F", "1 BIRT", "2 DATE 1892",
  "0 TRLR", "",
].join("\n");
// the lists as the app holds them, its people by the names above (each given name one person)
const [k, m, b, o] = ["{Kapradin}", "{Mlhoslav}", "{Bohumil}", "{Ostrožka}"];
const lists = [
  // made by hand: the person's own order, one taken off, ticked off, a symbol, notes with an emoji and another script
  {
    id: "pl-rucni", name: "Vojáci z Lhoty – Лхота", dynamic: false, personIds: [b, k], removed: [m], sort: "manual", checklist: true, done: [k], updated: "2026-12-18T09:00:00.120Z",
    alert: { on: true, symbol: { t: "emoji", v: "⚔️" }, preset: "soldier", note: "Ověřit ve vojenském archivu\nněkdy v létě", where: { card: true, table: false }, gift: false },
    personNotes: [{ person: b, note: `dělostřelec 👨‍👩‍👧 ${"příliš žluťoučký kůň ".repeat(11).trim()}` }, { person: k, note: "Лхотак – служил" }],
  },
  { id: "pl-auto", name: "Předkové Bohumila", dynamic: true, rule: { kind: "ancestors", personId: b, generations: 5, personName: "Bohumil Lhoták" }, sort: "gen", updated: "2026-12-18T09:01:00.000Z" },
  { id: "pl-pravidlo", name: "Lhotáci 1880–1890", dynamic: false, personIds: [k, m, b], sort: "old", custom: { v: 1, root: { t: "group", op: "all", items: [{ t: "cond", c: "gender", p: { value: "male" } }] }, auto: true }, updated: "2026-12-18T09:02:00.000Z" },
  { id: "added30", name: "", dynamic: true, rule: { kind: "added", days: 30 }, builtin: "added30", sort: "added", updated: "2026-12-18T09:03:00.000Z" },
  { id: "pl-ukol", name: "Švadleny", dynamic: false, personIds: [o], sort: "name", updated: "2026-12-18T09:04:00.000Z" },
  { id: "pl-prazdny", name: "Zatím nikdo", dynamic: false, personIds: [], sort: "old", updated: "2026-12-18T09:05:00.000Z" },
];

// a list of houses and one of the material (spec 191 §1), as an app that knows them keeps them: long notes full of
// characters of more code units, so that a line of the file ends inside one
const kinds = [
  {
    id: "pl-domy", name: "K návštěvě", kind: "houses", dynamic: false, personIds: [], sort: "manual", updated: "2026-12-24T19:00:00Z",
    houses: [
      { house: "dolni lhota|16", name: "Dolní Lhota čp. 16", note: "Klíče má soused 🗝️" },
      { house: "belokamen|3", name: "Bělokamen čp. 3" },
      { house: "лхота|7", name: "Лхота 7", note: "👨‍👩‍👧‍👦🏡".repeat(150) },
      { house: "dolni lhota|2", name: "Dolní Lhota čp. 2" },
    ],
    alert: { on: true, symbol: { t: "emoji", v: "🏠" }, note: "Objet v létě", where: { card: true, table: true }, gift: false },
  },
  {
    id: "pl-svatby", name: "Svatby", kind: "media", dynamic: false, personIds: [], sort: "manual", updated: "2026-12-24T19:01:00.500Z",
    media: Array.from({ length: 23 }, (_x, i) => ({ sha: i.toString(16).padStart(2, "0").repeat(32), att: `att-${23 - i}`, ...(i % 2 ? { file: `I${String(i).padStart(4, "0")}` } : {}), name: `Svatba ${i + 1} – Лхота`, ...(i % 3 ? { note: `Pro babičku ${"💒é漢".repeat(i * 4)}` } : {}) })),
  },
];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-lists-"));
const home = path.join(dir, "home");
fs.mkdirSync(home);
const ged = path.join(dir, "Lhotákovi.ged");
const script = path.join(dir, "app.ts");
fs.writeFileSync(
  script,
  `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${JSON.stringify(path.join(repo, "src", "ged-parser.ts"))};
import { exportToGedcom } from ${JSON.stringify(path.join(repo, "src", "ged-exporter.ts"))};
import { sanitizePersonList } from ${JSON.stringify(path.join(repo, "src", "person-lists-data.ts"))};
const [out, given, more, research] = process.argv.slice(2);
const data: any = convertToStrom(parseGedcom(fs.readFileSync(given!, "utf8"))).data;
const raw = more!.replace(/\\{([^{}"]+)\\}/gu, (_all, name) => (Object.values(data.persons).find((p: any) => p.firstName === name) as any)?.id ?? _all);
for (const l of JSON.parse(raw)) {
  const taken = sanitizePersonList(l);
  if (!taken) throw new Error("the app does not take the list " + l.id);
  (data.personLists ??= []).push(taken);
}
if (!research) data.personListsDeleted = [{ id: "pl-smazany", at: "2026-12-17T09:00:00.000Z" }];
fs.writeFileSync(out!, exportToGedcom(data, "Lhotákovi", { appRecords: true, ...(research ? { research: JSON.parse(research) } : {}) }).content);
`,
);
/** A tree read by the app and written by it, these lists put in; to a research (its id and head): as the app sends it. */
const app = (out: string, given: string, more: unknown[], research?: { id: string; head: string }): void => {
  const r = spawnSync(path.join(repo, "node_modules", ".bin", "tsx"), [script, out, given, JSON.stringify(more), ...(research ? [JSON.stringify(research)] : [])], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || String(r.error));
};
const plain = path.join(dir, "people.ged");
fs.writeFileSync(plain, people);
app(ged, plain, lists);
if (!/^0 @L\d+@ _STROM_LIST$/mu.test(fs.readFileSync(ged, "utf8"))) throw new Error("the app's file carries no list");
const gitconfig = path.join(dir, "gitconfig");
fs.writeFileSync(gitconfig, "");
const env = {
  HOME: home, USERPROFILE: home, STROM_CONFIG_DIR: path.join(dir, "config"), LANG: "cs_CZ.UTF-8", PATH: process.env.PATH ?? "",
  GIT_CONFIG_GLOBAL: gitconfig, GIT_CONFIG_NOSYSTEM: "1", STROM_NO_DIALOG: "1", STROM_NO_OPEN: "1", STROM_NO_INSTALL: "1", STROM_UPDATES: "off", STROM_APP_DIRS: "",
};
let cwd = dir;
const strom = (args: string[], more: Record<string, string> = {}): string => {
  const r = spawnSync(process.execPath, [cli, ...args], { cwd, env: { ...env, ...more }, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`strom ${args.join(" ")} → ${r.status}\n${r.stdout}\n${r.stderr}`);
  return r.stdout;
};
const version = strom(["--version"]).trim().split("\n")[0]!.replace(/^strom /, "");
strom(["setup", "--yes", "--lang", "cs"]);
strom(["init", "Lhotákovi"]);
cwd = path.join(home, "Documents", "Strom", "Lhotákovi");
strom(["intake", ged]);
if (fs.existsSync(path.join(path.dirname(cli), "core", "applists.ts"))) {
  const AGENT = { CLAUDECODE: "1" };
  strom(["source", "add", "Kmenový list Mlhoslava Lhotáka", "--kind", "military"]);
  strom(["list", "task", "pl-ukol", "--request", "švadleny z Lhoty\na okolí"], { STROM_FOR_APP: "1" });
  strom(["list", "add", "pl-ukol", "P2", "--why", "šila u Lhotáků 🧵", "--source", "S1"], AGENT);
  strom(["list", "create", "Lhotečtí vojáci"], AGENT);
  strom(["list", "add", "Lhotečtí vojáci", "P3", "--why", "sloužil 1914–1918", "--source", "S1"], AGENT);
}
strom(["check"]);

// what the release says of the lists, and the tree given to the app and sent back
if (fs.existsSync(path.join(path.dirname(cli), "core", "applists.ts"))) {
  const said: Record<string, unknown> = {};
  const all = JSON.parse(strom(["list", "ls", "--json"])).lists as { id: string }[];
  for (const args of [["list", "ls"], ...all.map((l) => ["list", "show", l.id])]) said[args.join(" ")] = { text: strom(args), json: JSON.parse(strom([...args, "--json"])) };
  fs.writeFileSync(path.join(import.meta.dirname, `${version}.json`), `${JSON.stringify(said, null, 1)}\n`);
  const given = path.join(dir, "given.ged");
  strom(["export", "gedcom", "--living", "full", "--for", "strom", "--out", given], { STROM_APP_VERSION: "3.41.0", STROM_APP_URL: "https://stromapp.info" });
  const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).stdout.trim();
  const research = { id: JSON.parse(fs.readFileSync(path.join(cwd, "strom.json"), "utf8")).id as string, head };
  app(path.join(import.meta.dirname, `${version}.back.ged`), given, [], research);
  app(path.join(import.meta.dirname, `${version}.kinds.ged`), given, kinds, research);
}

fs.rmSync(path.join(cwd, ".strom", "bin"), { recursive: true, force: true });
// (where the release's code lay on this computer: no part of the fixture)
const config = path.join(dir, "config", "config.json");
const { lastProgram: _here, ...kept } = JSON.parse(fs.readFileSync(config, "utf8"));
fs.writeFileSync(config, JSON.stringify(kept, null, 2));
const out = path.join(import.meta.dirname, `${version}.tar.gz`);
const tar = spawnSync("tar", ["-czf", out, "home", "config"], { cwd: dir, env: { ...process.env, COPYFILE_DISABLE: "1" } });
if (tar.status !== 0) throw new Error(`tar: ${tar.stderr}`);
console.log(fs.readFileSync(path.join(cwd, "data", "app", "lists.json"), "utf8"));
fs.rmSync(dir, { recursive: true, force: true });
console.log(`${out} (${fs.statSync(out).size} B)`);
