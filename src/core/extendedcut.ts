/**
 * The extended cut of a person's family tree (spec 163 U2): the cut (core/personcut.ts) and, beside it, the families
 * off the tree the research would join to someone of the cut — the Strom app's rule (its giftExtendedCut, group A):
 * a family nothing links to the tree (core/edge.ts, an island) goes in whole when an open hypothesis names one of its
 * people and someone of the cut. The families no hypothesis joins to the cut (B), the other side through partners (D)
 * and the rest of the tree (E) stay out. With them goes the research's trace of the join and nothing else of its work:
 * per person of the cut the hypothesis would join a family to, and per person of that family, a note (any program)
 * and the marks the Strom app reads (_STROM_EDGE, _STROM_ISLAND) — never its tasks, waits or working notes. The living
 * protected in the file are named in the trace as the file names them and never pointed at (_JOIN), as in the app's
 * gift-research-trace.ts: their names in the hypotheses' texts too.
 */
import type { Tree } from "./tree.ts";
import type { Hypothesis, Person } from "./model.ts";
import { treeEdges, type Island } from "./edge.ts";
import { foldWord, nameFormsCache, nameTokens, wordsAt, wordsOf } from "./nameforms.ts";
import { displayName, primaryName } from "./people.ts";
import { aboutPeople, linkPeople } from "./directions.ts";
import { labels } from "../gedcom/labels.ts";
import type { LivingMode } from "../gedcom/privacy.ts";

/** A family off the tree the extended cut takes: its people, the people of the cut it would be joined to, by which hypotheses. */
export interface AddedFamily {
  people: string[];
  anchors: string[];
  hypotheses: string[];
}

/** What a person of the file carries of the research (the GEDCOM writer: core/gedcom export, opts.trace). */
export interface TracePerson {
  notes: string[];
  edge?: { missing: string; scope: string; hypos: { id: string; joins: { person: string; variants?: string[] }[] }[] };
  island?: { size: number; hypos: { id: string; joins: string[]; variants?: string[] }[] };
}

export interface ExtendedCut {
  families: AddedFamily[];
  /** The people the families add (none of them in the cut). */
  added: Set<string>;
  edges: ReturnType<typeof treeEdges>;
}

/**
 * The people a hypothesis joins by its fields alone — whom it is about (its subject) and what its variants' links would
 * connect — never an ID its question or a claim names in words: the Strom app's one rule for group A (spec 163 K1.5).
 * The edge (core/edge.ts) reads the words too; the extended cut does not.
 */
function fieldPeople(tree: Tree, id: string): Set<string> {
  const h = tree.get<Hypothesis>(id);
  if (!h) return new Set();
  const named = [...aboutPeople(tree, h.subject), ...h.variants.flatMap((v) => (v.links ?? []).flatMap((l) => linkPeople(tree, l)))];
  return new Set(
    named.filter((x) => {
      const p = tree.get<Person>(x);
      return p && !p.retracted;
    }),
  );
}

/** The edges, each island's hypotheses with the joins of their fields alone (fieldPeople): what the extended cut reads. */
function byFields(tree: Tree, edges: ReturnType<typeof treeEdges>): ReturnType<typeof treeEdges> {
  const fields = new Map<string, Set<string>>();
  const of = (id: string) => fields.get(id) ?? fields.set(id, fieldPeople(tree, id)).get(id)!;
  const isles = new Map<Island, Island>();
  const islands = new Map<string, Island>();
  for (const [person, isle] of edges.islands) {
    let mine = isles.get(isle);
    if (!mine) {
      const hypotheses = isle.hypotheses
        .filter((h) => isle.people.some((x) => of(h.id).has(x)))
        .map((h) => ({ ...h, joins: h.joins.filter((j) => of(h.id).has(j)) }))
        .filter((h) => h.joins.length);
      isles.set(isle, (mine = { ...isle, hypotheses }));
    }
    islands.set(person, mine);
  }
  const edgesNow = new Map(
    [...edges.edges].map(([person, edge]) => [person, { ...edge, hypotheses: edge.hypotheses.map((h) => (h.each ? { ...h, each: h.each.filter((j) => of(h.id).has(j.person)) } : h)) }]),
  );
  return { edges: edgesNow, islands };
}

/** The families off the tree an open hypothesis would join to someone of `cut` (group A), each whole. */
export function extendedCut(tree: Tree, cut: Set<string>): ExtendedCut {
  const edges = byFields(tree, treeEdges(tree, { named: true }));
  const families: AddedFamily[] = [];
  const added = new Set<string>();
  const seen = new Set<Island>();
  for (const isle of edges.islands.values()) {
    if (seen.has(isle)) continue;
    seen.add(isle);
    const joining = isle.hypotheses.filter((h) => h.joins.some((j) => cut.has(j)));
    const people = isle.people.filter((id) => !cut.has(id));
    if (!joining.length || !people.length) continue;
    const anchors = [...new Set(joining.flatMap((h) => h.joins.filter((j) => cut.has(j))))];
    families.push({ people, anchors, hypotheses: joining.map((h) => h.id) });
    for (const id of people) added.add(id);
  }
  return { families, added, edges };
}

/** How the file protects the living: the mode, who is protected in it (IDs), who is living in the whole tree (IDs). */
export interface TraceProtection {
  mode: Exclude<LivingMode, "full">;
  protectedIds: Set<string>;
  living: Set<string>;
}

/**
 * The trace of the research the extended cut carries, per person of the file (`persons`: the cut and the families).
 * `strom`: the marks for the Strom app too (the standard file: the notes alone).
 */
export function extendedTrace(tree: Tree, ext: ExtendedCut, persons: Set<string>, opts: { strom: boolean; protection?: TraceProtection | undefined }): Map<string, TracePerson> {
  const L = labels(tree.lang);
  const omitted = L("traceOmitted");
  const guard = opts.protection;
  const shielded = (id: string) => !!guard?.protectedIds.has(id);
  const inFile = (id: string) => persons.has(id) && !(guard?.mode === "omit" && shielded(id));
  // a person as the file names them (spec 151: the name a protected record keeps)
  const fileName = (id: string): string => {
    const p = tree.get<Person>(id);
    if (!p || !inFile(id)) return omitted;
    if (!shielded(id)) return displayName(p);
    const n = primaryName(p);
    if (guard!.mode === "initials") return [initialOf(n.given), initialOf(n.surname)].filter(Boolean).join(" ") || L("livingPerson");
    if (guard!.mode === "surname") return [L("livingPerson"), n.surname].filter(Boolean).join(" ");
    return L("livingPerson");
  };
  // the research's marks name only the people the file carries as they are (their number with them)
  const linked = (id: string) => inFile(id) && !shielded(id);
  const scrub = guard ? livingNames(tree, persons, guard, fileName, omitted) : (s: string) => s;
  const text = (s: string | undefined) => scrub(oneLine(s));
  const out = new Map<string, TracePerson>();
  const at = (id: string): TracePerson => {
    let t = out.get(id);
    if (!t) out.set(id, (t = { notes: [] }));
    return t;
  };
  const byHypo = new Map<string, AddedFamily[]>();
  for (const f of ext.families) for (const h of f.hypotheses) byHypo.set(h, [...(byHypo.get(h) ?? []), f]);

  // the people of the cut: each hypothesis that would join a family to them, as a note; their edge's marks
  const anchors = [...new Set(ext.families.flatMap((f) => f.anchors))];
  for (const a of anchors) {
    if (!linked(a)) continue;
    const edge = ext.edges.edges.get(a);
    const marks: NonNullable<TracePerson["edge"]>["hypos"] = [];
    for (const [hid, fams] of byHypo) {
      if (!fams.some((f) => f.anchors.includes(a))) continue;
      const h = tree.get<Hypothesis>(hid);
      if (!h) continue;
      const theirs = new Set(fams.filter((f) => f.anchors.includes(a)).flatMap((f) => f.people));
      const head = L("traceHead").replace("{id}", h.id).replace("{status}", L("traceOpen"));
      const title = text(h.question);
      const parts = [title ? `${head} – ${title}` : head];
      const versions = h.variants.filter((v) => text(v.claim)).map((v) => `${v.label} – ${text(v.claim)}`);
      if (versions.length) parts.push(`${L("traceVersions")}: ${versions.join("; ")}`);
      // the people of the family the hypothesis names (as the file names them), else the family
      const named = [...fieldPeople(tree, h.id)].filter((id) => theirs.has(id));
      parts.push(`${L("traceJoin")}: ${[...new Set((named.length ? named : [...theirs]).map(fileName))].join(", ")}`);
      at(a).notes.push(parts.join("\n"));
      const eh = edge?.hypotheses.find((x) => x.id === hid);
      const joins = (eh?.each ?? []).filter((j) => theirs.has(j.person) && linked(j.person)).map((j) => ({ person: j.person, ...(j.variants?.length ? { variants: [...j.variants] } : {}) }));
      if (joins.length) marks.push({ id: hid, joins });
    }
    if (opts.strom && edge && marks.length) at(a).edge = { missing: edge.missing, scope: edge.scope, hypos: marks };
  }

  // the people of the families: to whom of the cut and by which hypotheses, as a note; the island's marks
  for (const f of ext.families) {
    for (const id of f.people) {
      if (!linked(id)) continue;
      const isle = ext.edges.islands.get(id);
      if (!isle) continue;
      const byAnchor = new Map<string, string[]>();
      const marks: NonNullable<TracePerson["island"]>["hypos"] = [];
      for (const h of isle.hypotheses) {
        const to = h.joins.filter((j) => f.anchors.includes(j));
        if (!to.length) continue;
        for (const j of to) byAnchor.set(j, [...new Set([...(byAnchor.get(j) ?? []), h.id])]);
        const joins = to.filter(linked);
        if (joins.length) marks.push({ id: h.id, joins, ...(h.variants?.length ? { variants: [...h.variants] } : {}) });
      }
      if (!byAnchor.size) continue;
      for (const [anchor, ids] of byAnchor) at(id).notes.push(L("traceIsland").replace("{name}", fileName(anchor)).replace("{ids}", ids.join(", ")));
      if (opts.strom && marks.length) at(id).island = { size: isle.people.length, hypos: marks };
    }
  }
  return out;
}

function initialOf(name: string): string {
  const first = [...name.trim().normalize("NFC")][0] ?? "";
  return /^\p{L}/u.test(first) ? `${first.toLocaleUpperCase()}.` : "";
}

/** One line of a text: its breaks folded, the note's own lines the only ones. */
function oneLine(s: string | undefined): string {
  return (s ?? "").replace(/\s*[\r\n]+\s*/g, " ").trim();
}

// ── the names of the protected in the research's texts (the Strom app's livingNames, gift-research-trace.ts) ──

/** A name word with its other gender (Lhoták → Lhotáková, Černý → Černá): carried by the file, it tells nothing more. */
function genderForms(word: string): string[] {
  const n = foldWord(word);
  const stem = /[aeiouy]$/.test(n) && n.length >= 3 ? n.slice(0, -1) : n;
  const out = [n, stem + "ova"];
  if (/[yi]$/.test(n) && n.length >= 3) out.push(stem + "a");
  return out;
}

/** The ways a text writes a person's whole name: given names and surname in either order, also the first given name alone. */
function wholeNameOrders(p: Person): string[][] {
  const givens = [...new Set(p.names.map((n) => n.given).filter(Boolean))].map((g) => wordsOf(g)).filter((g) => g.length);
  const surnames = [...new Set(p.names.map((n) => n.surname).filter(Boolean))].map((s) => wordsOf(s)).filter((s) => s.length);
  const out: string[][] = [];
  for (const g of givens) {
    for (const s of surnames) {
      out.push([...g, ...s], [...s, ...g]);
      if (g.length > 1) out.push([g[0]!, ...s], [...s, g[0]!]);
    }
  }
  return out;
}

interface NameMatcher {
  who: string | null;
  words: Set<string>[];
  to: string | null;
}

/**
 * A text with the names and numbers of the protected as the file writes them: a protected person of the file by
 * their protected name, a living person the file leaves out (the cut's, or the tree's outside it) as left out, a
 * word of their names alone as "…" unless someone the file names as they are carries it. The names of the others
 * (the dead of the whole tree too) stay. Only words starting with a capital count.
 */
function livingNames(tree: Tree, persons: Set<string>, guard: TraceProtection, fileName: (id: string) => string, omitted: string): (text: string) => string {
  const everyone = tree.list<Person>("person").filter((p) => !p.retracted);
  const hidden: { p: Person; to: string }[] = [];
  const kept: Person[] = [];
  const refs = new Map<string, { who: string; to: string }>();
  for (const p of everyone) {
    const there = persons.has(p.id) && !(guard.mode === "omit" && guard.protectedIds.has(p.id));
    if (there ? guard.protectedIds.has(p.id) : guard.living.has(p.id)) {
      const to = there ? fileName(p.id) : omitted;
      hidden.push({ p, to });
      refs.set(p.id, { who: p.id, to: there ? to : "…" });
    } else kept.push(p);
  }
  if (!hidden.length) return (s) => s;
  const formsOf = nameFormsCache();
  const allWords = (p: Person) => wordsOf(...p.names.flatMap((n) => [n.given, n.surname]));
  const matchers: NameMatcher[] = [];
  const hiddenWords: { who: string; word: string }[] = [];
  for (const { p, to } of hidden) {
    for (const order of wholeNameOrders(p)) if (order.length > 1) matchers.push({ who: p.id, words: order.map(formsOf), to });
    for (const w of allWords(p)) hiddenWords.push({ who: p.id, word: w });
  }
  const fileWords = new Set<string>();
  for (const p of kept) {
    for (const order of wholeNameOrders(p)) if (order.length > 1) matchers.push({ who: null, words: order.map(formsOf), to: null });
    for (const w of allWords(p)) fileWords.add(w);
  }
  const carried = new Set<string>();
  for (const w of fileWords) for (const f of genderForms(w)) carried.add(f);
  matchers.sort((a, b) => b.words.length - a.words.length || (a.to === null ? 1 : 0) - (b.to === null ? 1 : 0));
  const byFirst = new Map<string, NameMatcher[]>();
  for (const m of matchers) for (const f of m.words[0]!) byFirst.set(f, [...(byFirst.get(f) ?? []), m]);
  const fileKeys = new Set([...fileWords].map(foldWord));
  const singleOf = new Map<string, string | null>();
  for (const h of hiddenWords) {
    if (carried.has(foldWord(h.word))) continue;
    for (const f of formsOf(h.word)) {
      if (fileKeys.has(f)) continue;
      singleOf.set(f, singleOf.has(f) && singleOf.get(f) !== h.who ? null : h.who);
    }
  }
  return (text) => {
    const tokens = nameTokens(text);
    let out = "";
    let pos = 0;
    const put = (from: number, to: number, value: string) => {
      out += text.slice(pos, from) + value;
      pos = to;
    };
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]!;
      const ref = refs.get(t.raw);
      if (ref) {
        put(t.start, t.end, ref.to);
        continue;
      }
      if (!t.cap) continue;
      let hit: { m: NameMatcher; n: number } | undefined;
      for (const m of byFirst.get(t.key) ?? []) {
        if (!wordsAt(m.words, tokens, i, text)) continue;
        hit = { m, n: m.words.length };
        break;
      }
      if (hit) {
        if (hit.m.to !== null) put(t.start, tokens[i + hit.n - 1]!.end, hit.m.to);
        i += hit.n - 1;
        continue;
      }
      if (singleOf.has(t.key)) put(t.start, t.end, "…");
    }
    return out + text.slice(pos);
  };
}
