// The trace of a research in a family tree that is not this research's (spec 163 U2): a person's family tree extended
// for going on with the research — the Strom app's gift or strom's `export gedcom --person … --extended` — carries the
// open hypotheses that would join a family off the tree to someone of the tree. Read from its marks (_STROM_EDGE /
// _STROM_ISLAND … _HYPO … _JOIN P…, a number the file's REFN gives) and from its notes (in any of the languages the
// trace is written in); taken as open hypotheses of the research. A join to a person the file protects (living) has
// its note alone, no mark and no number: the family comes in as an island, its hypothesis about it alone.

import { LABELS } from "../gedcom/labels.ts";
import { children, val, type GedNode } from "../gedcom/parse.ts";
import type { Hypothesis, HypothesisVariant } from "./model.ts";
import { phrase } from "./phrases.ts";
import { create } from "./records.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";

/** One hypothesis of the file, by its ID there (H…). */
export interface TraceHypothesis {
  id: string;
  /** Its question, from the head of a note of the person it would join a family to. */
  question?: string;
  /** The lines of that note beside the head, the versions and the join (the hypothesis's note in the app). */
  note?: string;
  variants?: { label: string; claim: string }[];
  /** The people of the file it is about, by xref: who carries a mark or a note of it. */
  people: string[];
  /** The people its marks join them to, by the number the file gives them (REFN). */
  joins: string[];
  /** Whom a note of the family says it would be joined to (a protected person: as the file names them). */
  named: string[];
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const langs = Object.values(LABELS) as Record<string, string>[];
const HYPO_ID = String.raw`H\d+`;
/** The head of an anchor's note in any language of the trace: its ID and question. */
const HEADS = langs.map((l) => new RegExp(`^${escape(l.traceHead!).replace("\\{id\\}", `(${HYPO_ID})`).replace("\\{status\\}", "[^)\\n]+")}(?: – (.+))?$`, "u"));
/** A family's note: whom to, by which hypotheses. */
const ISLANDS = langs.map((l) => new RegExp(`^${escape(l.traceIsland!).replace("\\{name\\}", "(.+?)").replace("\\{ids\\}", `(${HYPO_ID}(?:, ${HYPO_ID})*)`)}$`, "u"));
const VERSIONS = langs.map((l) => `${l.traceVersions}: `);
const JOINS = langs.map((l) => `${l.traceJoin}: `);

/** The trace a file carries; nothing when it carries none. */
export function readTrace(individuals: GedNode[], noteText: (n: GedNode) => string): Map<string, TraceHypothesis> {
  const out = new Map<string, TraceHypothesis>();
  const of = (id: string): TraceHypothesis => {
    let h = out.get(id);
    if (!h) out.set(id, (h = { id, people: [], joins: [], named: [] }));
    return h;
  };
  const add = (list: string[], x: string) => {
    if (x && !list.includes(x)) list.push(x);
  };
  for (const r of individuals) {
    for (const n of children(r, "NOTE")) {
      const lines = noteText(n).normalize("NFC").split("\n").map((l) => l.trim());
      const head = HEADS.map((re) => re.exec(lines[0] ?? "")).find(Boolean);
      if (head) {
        const h = of(head[1]!);
        add(h.people, r.xref!);
        if (head[2]?.trim() && !h.question) h.question = head[2].trim();
        const rest: string[] = [];
        for (const line of lines.slice(1)) {
          const v = VERSIONS.find((p) => line.startsWith(p));
          if (v) h.variants ??= versions(line.slice(v.length));
          else if (!JOINS.some((p) => line.startsWith(p)) && line) rest.push(line);
        }
        if (rest.length && !h.note) h.note = rest.join("\n");
        continue;
      }
      for (const line of lines) {
        const isle = ISLANDS.map((re) => re.exec(line)).find(Boolean);
        if (!isle) continue;
        for (const id of isle[2]!.split(", ")) {
          const h = of(id);
          add(h.people, r.xref!);
          add(h.named, isle[1]!.trim());
        }
      }
    }
    for (const mark of [...children(r, "_STROM_EDGE"), ...children(r, "_STROM_ISLAND")])
      for (const hy of children(mark, "_HYPO")) {
        const id = hy.value.trim();
        if (!new RegExp(`^${HYPO_ID}$`, "u").test(id)) continue;
        const h = of(id);
        add(h.people, r.xref!);
        for (const j of children(hy, "_JOIN")) add(h.joins, j.value.trim());
      }
  }
  return out;
}

/** "A – one claim; B – another" → the variants, in their order. */
function versions(text: string): { label: string; claim: string }[] | undefined {
  const got = text
    .split(/;\s+(?=[\p{L}\p{N}]{1,4} – )/u)
    .map((part) => /^([\p{L}\p{N}]{1,4}) – (.+)$/u.exec(part.trim()))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ label: m[1]!, claim: m[2]!.trim() }));
  return got.length ? got : undefined;
}

/**
 * The file's hypotheses as open hypotheses of the research, about the people they came in as (`person`: a person of
 * the file by xref; `numbered`: one by the number the file gives, REFN). One the research has already (the same question
 * about the same people) is not made again. The IDs made.
 */
export function takeTrace(
  tree: Tree,
  trace: Map<string, TraceHypothesis>,
  ids: { person: (xref: string) => string | undefined; numbered: (refn: string) => string | undefined },
  file: string,
): string[] {
  const made: string[] = [];
  const lang = tree.config.lang;
  const have = tree.list<Hypothesis>("hypothesis");
  for (const h of [...trace.values()].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }))) {
    const subject = [...new Set([...h.people.map(ids.person), ...h.joins.map(ids.numbered)].filter((x): x is string => !!x))];
    if (!subject.length) continue;
    const question = (h.question ?? phrase(lang, "import.trace.question", { who: h.named.join(", ") || "?", id: h.id })).slice(0, 500);
    const same = (x: Hypothesis) => foldText(x.question) === foldText(question) && x.subject.length === subject.length && subject.every((s) => x.subject.includes(s));
    if (have.some(same)) continue;
    const variants: HypothesisVariant[] =
      h.variants && h.variants.length >= 2
        ? h.variants.map((v) => ({ label: v.label, claim: v.claim, support: [], against: [] }))
        : [
            { label: "A", claim: h.variants?.[0]?.claim ?? phrase(lang, "import.trace.yes"), support: [], against: [] },
            { label: "B", claim: phrase(lang, "import.trace.no"), support: [], against: [] },
          ];
    const note = [phrase(lang, "import.trace.note", { file, id: h.id }), h.note].filter(Boolean).join("\n");
    const rec = create<Hypothesis>(tree, "hypothesis", { question, subject, variants, state: "open", note }, (id) => `+${id} hypothesis from ${h.id} of the file (import)`, subject);
    have.push(rec);
    made.push(rec.id);
  }
  return made;
}

/** The number a person has in the file (REFN P…): what the marks of the trace join to. */
export function fileNumber(r: GedNode): string | undefined {
  return children(r, "REFN").map((c) => c.value.trim()).find((v) => /^P\d+$/u.test(v)) ?? (val(r, "REFN") || undefined);
}
