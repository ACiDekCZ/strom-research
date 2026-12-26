// Given names that are one name in another language of the registers: a parish register writes Latin (Wenceslaus,
// Catharina, Joannes), one kept in German German (Wenzel, Katharina, Johann), the family says it in its own language
// (Václav, Kateřina, Jan). The table is the Strom app's (its given-names.ts) and changes only with it, so a name in a
// text ends the same in both programs (gedcom/livingtexts.ts). A form of two names (Albert, for Vojtěch too) is in no
// group: a group says "the same" only where it is.

import { foldWord, nameForms } from "./nameforms.ts";

const GROUPS: readonly string[] = [
  // men
  "Václav Wenceslaus Venceslaus Wenzel Wenzl",
  "Jan Joannes Johannes Ioannes Johann Hans",
  "Josef Josephus Joseph",
  "Jiří Georgius Georg",
  "František Franciscus Franz",
  "Antonín Antonius Anton",
  "Matěj Matthias Mathias",
  "Matouš Matthaeus Matthäus",
  "Tomáš Thomas",
  "Martin Martinus",
  "Petr Petrus Peter",
  "Pavel Paulus Paul",
  "Jakub Jacobus Jakob",
  "Ondřej Andreas",
  "Vojtěch Adalbertus Adalbert",
  "Karel Carolus Karl",
  "Jindřich Henricus Heinrich",
  "Michal Michael",
  "Mikuláš Nicolaus Nikolaus",
  "Lukáš Lucas Lukas",
  "Filip Philippus Philipp",
  "Vavřinec Laurentius Lorenz",
  "Bartoloměj Bartholomaeus Bartholomäus",
  "Štěpán Stephanus Stephan Stefan",
  "Ignác Ignatius Ignaz",
  "Vincenc Vincentius Vinzenz",
  "Florián Florianus Florian",
  "Prokop Procopius",
  "Kryštof Christophorus Christoph",
  "Ludvík Ludovicus Ludwig",
  "Zikmund Sigismundus Sigmund",
  "Bedřich Fridericus Friedrich",
  "Augustin Augustinus",
  "Šimon Simon Simeon",
  // women
  "Marie Maria",
  "Kateřina Catharina Catherina Katharina Katarina",
  "Alžběta Elisabetha Elisabeth Elisabet",
  "Magdalena Magdalene Majdalena",
  "Barbora Barbara",
  "Dorota Dorothea",
  "Terezie Tereza Theresia Therese",
  "Johana Joanna Johanna",
  "Veronika Veronica",
  "Rozálie Rosalia Rosalie",
  "Františka Francisca Franziska",
  "Josefa Josepha",
  "Markéta Margaretha Margarethe Margareta",
  "Ludmila Ludmilla",
  "Apolena Apollonia Apolonia",
  "Voršila Ursula",
  "Zuzana Susanna Susanne",
  "Klára Clara Klara",
  "Anežka Agnes",
];

/** The forms of each group, folded, by every one of them. */
const GROUP_OF = new Map<string, readonly string[]>();
for (const group of GROUPS) {
  const forms = group.split(" ").map(foldWord);
  for (const f of forms) GROUP_OF.set(f, forms);
}

/** A given name (one word) in the other languages of the registers, folded; none when no group has it. */
export function otherGivenForms(name: string): readonly string[] {
  const word = foldWord(name);
  return (GROUP_OF.get(word) ?? []).filter((f) => f !== word);
}

/** The forms a text gives a name in the other languages, without those that are another name there (Johann, not "Johanna"). */
export function otherGivenCases(name: string): Set<string> {
  const out = new Set<string>();
  const group = GROUP_OF.get(foldWord(name));
  for (const other of otherGivenForms(name)) for (const f of nameForms(other)) if ((GROUP_OF.get(f) ?? group) === group) out.add(f);
  return out;
}
