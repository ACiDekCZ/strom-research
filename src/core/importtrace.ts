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
import { clipText, foldText } from "./text.ts";
import { now, type Tree } from "./tree.ts";
import { validateRecord } from "./validate.ts";
import { idOrder } from "./idorder.ts";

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

/** The trace a file carries (nothing when it carries none): its hypotheses, and its notes that are trace alone. */
export interface Trace {
  hypotheses: Map<string, TraceHypothesis>;
  /** A note of a person that is the trace and nothing else (an anchor's note, a family's lines): the hypotheses it is of. */
  notes: Map<GedNode, string[]>;
}

/** The trace a file carries; nothing when it carries none. */
export function readTrace(individuals: GedNode[], noteText: (n: GedNode) => string): Trace {
  const out = new Map<string, TraceHypothesis>();
  const notes = new Map<GedNode, string[]>();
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
        notes.set(n, [head[1]!]);
        continue;
      }
      const ids: string[] = [];
      let other = false;
      for (const line of lines) {
        const isle = ISLANDS.map((re) => re.exec(line)).find(Boolean);
        if (!isle) {
          if (line) other = true;
          continue;
        }
        for (const id of isle[2]!.split(", ")) {
          const h = of(id);
          add(h.people, r.xref!);
          add(h.named, isle[1]!.trim());
          add(ids, id);
        }
      }
      // a note with words of its own beside the trace stays the person's note
      if (ids.length && !other) notes.set(n, ids);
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
  return { hypotheses: out, notes };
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

/** The limits of a hypothesis (core/schema.ts): its question, a variant's claim. */
const QUESTION_MAX = 300;
const CLAIM_MAX = 500;

/** A hypothesis of the file as the research would make it. */
export interface PlannedHypothesis {
  /** Its ID in the file. */
  from: string;
  question: string;
  subject: string[];
  variants: HypothesisVariant[];
  note: string;
}

/** What becomes of the file's hypotheses. */
export interface TracePlan {
  make: PlannedHypothesis[];
  /** The file's hypotheses the research takes (made, or one it has already): their notes are the hypothesis's, not the people's. */
  taken: Set<string>;
  /** Those that cannot be a hypothesis of the research even so (their notes stay the people's): why. */
  skipped: { id: string; why: string }[];
}

/**
 * The file's hypotheses as open hypotheses of the research, about the people they came in as (`person`: a person of
 * the file by xref; `numbered`: one by the number the file gives, REFN) — planned before the people are made, so that
 * the note a hypothesis came from goes with it, not on the person. One the research has already (the same question
 * about the same people) is not made again. A question or a claim longer than a hypothesis holds is cut (whole
 * characters), whole in its note; one that is no hypothesis even so is skipped — never the import with it.
 */
export function planTrace(
  tree: Tree,
  trace: Trace,
  ids: { person: (xref: string) => string | undefined; numbered: (refn: string) => string | undefined },
  file: string,
): TracePlan {
  const plan: TracePlan = { make: [], taken: new Set(), skipped: [] };
  const lang = tree.config.lang;
  const have: { question: string; subject: string[] }[] = tree.list<Hypothesis>("hypothesis");
  for (const h of [...trace.hypotheses.values()].sort((a, b) => idOrder(a.id, b.id))) {
    const subject = [...new Set([...h.people.map(ids.person), ...h.joins.map(ids.numbered)].filter((x): x is string => !!x))];
    if (!subject.length) continue;
    const asked = clipText(h.question ?? phrase(lang, "import.trace.question", { who: h.named.join(", ") || "?", id: h.id }), QUESTION_MAX);
    const question = asked.text;
    const same = (x: { question: string; subject: string[] }) => foldText(x.question) === foldText(question) && x.subject.length === subject.length && subject.every((s) => x.subject.includes(s));
    if (have.some(same)) {
      plan.taken.add(h.id);
      continue;
    }
    const claims =
      h.variants && h.variants.length >= 2
        ? h.variants.map((v) => ({ label: v.label, claim: v.claim }))
        : [
            { label: "A", claim: h.variants?.[0]?.claim ?? phrase(lang, "import.trace.yes") },
            { label: "B", claim: phrase(lang, "import.trace.no") },
          ];
    const clipped = claims.map((v) => ({ ...v, clip: clipText(v.claim, CLAIM_MAX) }));
    const variants: HypothesisVariant[] = clipped.map((v) => ({ label: v.label, claim: v.clip.text, support: [], against: [] }));
    // what was cut is kept whole in the hypothesis's note
    const whole = [...(asked.cut ? [h.question!] : []), ...clipped.filter((v) => v.clip.cut).map((v) => `${v.label} – ${v.claim}`)];
    const note = [phrase(lang, "import.trace.note", { file, id: h.id }), ...whole, h.note].filter(Boolean).join("\n");
    const t = now();
    const problems = validateRecord({ id: "H0001", type: "hypothesis", question, subject, variants, state: "open", notes: [], created: t, updated: t });
    if (problems.length) {
      plan.skipped.push({ id: h.id, why: problems.map((p) => `${p.path} ${p.message}`).join("; ") });
      continue;
    }
    plan.make.push({ from: h.id, question, subject, variants, note });
    plan.taken.add(h.id);
    have.push({ question, subject });
  }
  return plan;
}

/** The planned hypotheses made, about those of their people the import made (`there`). The IDs made, and those skipped. */
export function takeTrace(tree: Tree, plan: TracePlan, there: (id: string) => boolean): { made: string[]; skipped: { id: string; why: string }[] } {
  const made: string[] = [];
  const skipped = [...plan.skipped];
  for (const p of plan.make) {
    const subject = p.subject.filter(there);
    if (!subject.length) continue;
    try {
      const rec = create<Hypothesis>(tree, "hypothesis", { question: p.question, subject, variants: p.variants, state: "open", note: p.note }, (id) => `+${id} hypothesis from ${p.from} of the file (import)`, subject);
      made.push(rec.id);
    } catch (e) {
      // never the import for a hypothesis of the file
      skipped.push({ id: p.from, why: e instanceof Error ? e.message : String(e) });
    }
  }
  return { made, skipped };
}

/** The number a person has in the file (REFN P…): what the marks of the trace join to. */
export function fileNumber(r: GedNode): string | undefined {
  return children(r, "REFN").map((c) => c.value.trim()).find((v) => /^P\d+$/u.test(v)) ?? (val(r, "REFN") || undefined);
}
