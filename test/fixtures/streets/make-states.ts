// Writes the "states" of assets/terms/streets.json: the names of the states a place may begin with ("Polsko, Tykocin",
// "Italia, Barolo") — never a municipality, so what follows it is no street (core/streets.ts splitStreet) and its place
// record is never the municipality of a house (core/houses.ts). The states of today as the ICU of Node names them in the
// languages below (long and short, each name once), and the states of the past a family's records name, kept here by
// hand. Run after adding a language or a state of the past: node test/fixtures/streets/make-states.ts — the app copies
// the file (its copy of the street words) and runs the shared cases (cases.json) over it.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, "..", "..", "..", "assets", "terms", "streets.json");

const LANGS = ["cs", "sk", "de", "en", "pl", "hu", "fr", "it", "es", "pt", "nl", "uk", "ru", "sl", "hr", "sr-Latn", "ro", "sv", "da", "nb", "fi", "lt", "lv", "et"];
/** Codes that are no state: the EU, the euro area, the UN, outlying Oceania, unknown, pseudo-locales. */
const NOT = new Set(["EU", "EZ", "UN", "QO", "ZZ", "XA", "XB"]);
/** The states of the past (and the lands of a crown a record names as one), in the languages of their records. */
const PAST = [
  "Rakousko-Uhersko", "Österreich-Ungarn", "Austria-Hungary", "Austro-Węgry", "Osztrák–Magyar Monarchia", "Rakúsko-Uhorsko",
  "Uhersko", "Uhorsko", "Ungarn", "Kingdom of Hungary", "Węgry",
  "Prusko", "Preußen", "Preussen", "Prussia", "Prusy",
  "Československo", "Česko-Slovensko", "Tschechoslowakei", "Czechoslovakia", "Czechosłowacja", "Csehszlovákia",
  "Protektorát Čechy a Morava", "Protektorat Böhmen und Mähren",
  "Sovětský svaz", "SSSR", "Sowjetunion", "Soviet Union", "USSR", "Związek Radziecki", "ZSRR", "СССР", "Советский Союз",
  "Jugoslávie", "Jugoslawien", "Yugoslavia", "Jugosławia", "Juhoslávia",
  "Ruské impérium", "Russisches Kaiserreich", "Russian Empire", "Cesarstwo Rosyjskie", "Российская империя",
  "Německá říše", "Deutsches Reich", "German Empire", "Rzesza Niemiecka",
  "Rakouské císařství", "Kaisertum Österreich", "Austrian Empire",
  "NDR", "DDR", "East Germany", "NSR", "BRD", "West Germany",
  "Sasko", "Sachsen", "Saxony", "Bavorsko", "Bayern", "Bavaria",
  // never a name a municipality has too (Halič, Halicz: towns)
  "Galizien", "Galicia", "Galicja",
  "Čechy", "Böhmen", "Bohemia", "Morava", "Mähren", "Moravia", "Slezsko", "Schlesien", "Silesia", "Śląsk",
];

const codes: string[] = [];
for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) codes.push(String.fromCharCode(a, b));
const names = new Set<string>();
for (const lang of LANGS)
  for (const style of ["long", "short"] as const) {
    const d = new Intl.DisplayNames([lang], { type: "region", fallback: "none", style });
    for (const c of codes) {
      if (NOT.has(c)) continue;
      const name = d.of(c);
      // a name with its explanation ("Kongo – Kinshasa", "Myanmar (Barma)") is never a part of a place as written
      if (name && !/[(),–]/u.test(name)) names.add(name.normalize("NFC"));
    }
  }
for (const n of PAST) names.add(n.normalize("NFC"));

const terms = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
terms.states = [...names].sort((a, b) => a.localeCompare(b, "en"));
fs.writeFileSync(file, `${JSON.stringify(terms, null, 2)}\n`);
console.log(`${(terms.states as string[]).length} states (ICU ${process.versions.icu}) → ${path.relative(process.cwd(), file)}`);
