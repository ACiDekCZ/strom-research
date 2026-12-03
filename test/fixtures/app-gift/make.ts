// The Strom app's gift of a person's family tree, extended for going on with the research (spec 163 U1), on a made-up
// family: kept as test/fixtures/app-gift/*.ged for the research's import of its trace (spec 163 U2). Written by the
// app's own code (its cut, its protection of the living, its trace, its exporter). Needs the app's repository beside this
// one (of 163 U1 or later) with its node_modules:
//
//   ../strom-beta/node_modules/.bin/tsx test/fixtures/app-gift/make.ts
//
// (or STROM_APP_REPO=<a checkout>). The initials file (Czech): Karel living, his family's join a note alone.

import fs from "node:fs";
import path from "node:path";
const repo = path.resolve(process.env.STROM_APP_REPO ?? path.join(import.meta.dirname, "..", "..", "..", "..", "strom-beta"));
const B = path.join(repo, "src");
const { createEmptyData } = await import(`${B}/data.ts`);
const { defaultGiftPrivacy, giftCutData, giftProtectedData } = await import(`${B}/gift-tree.ts`);
const { giftResearchTrace } = await import(`${B}/gift-research-trace.ts`);
const { exportToGedcom } = await import(`${B}/ged-exporter.ts`);

const P = (k: string) => `lh_${k}`;
function tree(): any {
  const d: any = createEmptyData();
  const add = (k: string, firstName: string, lastName: string, gender: string, o: any = {}) => {
    d.persons[P(k)] = { id: P(k), firstName, lastName, gender, isPlaceholder: false, partnerships: [], parentIds: [], childIds: [], ...o };
  };
  const union = (k: string, a: string, b: string | null, children: string[] = []) => {
    const id = `lh_u_${k}`;
    const pb = b ?? null;
    d.partnerships[id] = { id, person1Id: P(a), person2Id: pb ? P(pb) : P(a), childIds: children.map(P), status: "married" };
    for (const p of [a, ...(pb ? [pb] : [])]) d.persons[P(p)].partnerships.push(id);
    for (const c of children) for (const p of [a, ...(pb ? [pb] : [])]) {
      d.persons[P(p)].childIds.push(P(c));
      d.persons[P(c)].parentIds.push(P(p));
    }
  };
  const island = (size: number, hypos: any[] = []) => ({ island: { size, hypos } });
  add("zofie", "Žofie", "Lhotáková", "female", { birthDate: "1990", refn: "P0001" });
  add("karel", "Karel", "Lhoták", "male", { birthDate: "1955", refn: "P0002" });
  add("marta", "Marta", "Hrubá", "female", { birthDate: "1958", deathDate: "2010", refn: "P0003" });
  add("vaclav", "Václav", "Lhoták", "male", { birthDate: "1920", deathDate: "1990", refn: "P0004" });
  add("bozena", "Božena", "Lhotáková", "female", { birthDate: "1924", deathDate: "1995", refn: "P0005" });
  union("km", "karel", "marta", ["zofie"]);
  union("vb", "vaclav", "bozena", ["karel"]);
  // a family off the tree a hypothesis of Václav's edge joins (group A)
  const H1 = [{ id: "H0001", join: "P0004", variants: ["A"] }];
  add("matous", "Matouš", "Lhoták", "male", { birthDate: "1890", deathDate: "1950", refn: "P0101", research: island(3, H1) });
  add("anna", "Anna", "Tichá", "female", { birthDate: "1893", deathDate: "1960", refn: "P0102", research: island(3, H1) });
  add("ludmila", "Ludmila", "Lhotáková", "female", { birthDate: "1922", deathDate: "2001", refn: "P0103", research: island(3, H1) });
  union("ma", "matous", "anna", ["ludmila"]);
  d.persons[P("vaclav")].research = {
    edge: { missing: "parents", scope: "in", books: [], covered: [], noRecords: [], conflicts: [], tried: [], tasks: [{ id: "T0001", title: "Matrika Lhoty" }],
      hypos: [{ id: "H0001", tests: ["T0001"], join: "P0101", island: 3, joins: [{ person: "P0101", variants: ["A"], island: 3 }] }] },
    hypotheses: [{ id: "H0001", title: "Byl Matouš Lhoták otcem Václava?", note: "Dům Lhotáků stál v Lhotě.", status: "open",
      variants: [{ id: "A", title: "Matouš je otcem Václava", links: [] }, { id: "B", title: "Matouš je jeho strýc", links: [] }] }],
  };
  // a family off the tree joined by its own hypothesis to Karel, who is living (protected: a NOTE alone)
  add("jiri", "Jiří", "Lhoták", "male", { birthDate: "1921", deathDate: "1980", refn: "P0104", research: island(3, [{ id: "H0002", join: "P0002", variants: ["A"] }]) });
  add("zdenka", "Zdeňka", "Lhotáková", "female", { birthDate: "1925", deathDate: "1990", refn: "P0106", research: island(3, [{ id: "H0002", join: "P0002", variants: ["A"] }]) });
  add("ondrej", "Ondřej", "Lhoták", "male", { birthDate: "1950", deathDate: "2015", refn: "P0105", research: island(3, [{ id: "H0002", join: "P0002", variants: ["A"] }]) });
  union("jo", "jiri", "zdenka", ["ondrej"]);
  d.persons[P("karel")].research = { hypotheses: [{ id: "H0002", title: "Je Ondřej bratrancem Karla?", status: "open", variants: [{ id: "A", title: "ano", links: [] }, { id: "B", title: "ne", links: [] }] }] };
  // a family no hypothesis joins (group B)
  add("oto", "Oto", "Lhota", "male", { birthDate: "1880", deathDate: "1940", refn: "P0201", research: island(1) });
  return d;
}

const out = import.meta.dirname;
const cut = { recipients: [P("zofie")], depth: 2, branches: {}, extended: true };
for (const [name, others, lang] of [["gift-extended-initials.ged", "initials", "cs"], ["gift-extended-full.ged", "full", "en"]] as const) {
  const d = tree();
  const data = giftProtectedData(d, cut as any, { ...defaultGiftPrivacy(), others } as any, { photos: true, currentYear: 2026, lang } as any);
  const trace = giftResearchTrace(data, lang, [], giftCutData(d, cut as any));
  const ged = exportToGedcom(data, "Lhotákovi", { researchTrace: trace ?? undefined }).content;
  fs.writeFileSync(path.join(out, name), ged);
  console.log(name, ged.length, trace ? trace.persons.size : 0);
}
