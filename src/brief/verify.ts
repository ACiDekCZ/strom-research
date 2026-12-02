// The brief of a task of verification against the originals (spec 065, core/verify.ts): each fact on a line as the
// tree has it — its kind, date, place, how sure it is, whose value it is — with the originals it cites and their images,
// and how: the entry read on the image first (blind: another reader, K2.2), then compared; the result with strom verify
// done; a different value never overwritten where it is the user's or a family tree's (spec 066: only proposed); a fact
// the user confirmed against the scan never changed. A search (verify:search, a bulk one's of a family tree's leads):
// the record the citation names found and cited first, within the archives' terms. The name of a person's identity
// (P0012.N, spec 066 P5) as a fact: the name in the same entry compared with it, never changed here.

import type { Event, Name, Source, Task } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import { regionText } from "../core/media.ts";
import { composedPage } from "../core/sourcefields.ts";
import { setsWithImages } from "../core/mediaindex.ts";
import { provesIt } from "../core/evidence.ts";
import { langName } from "../core/lang.ts";
import { birthOriginals, isCheckedId, isNameId, isVerifyTask, searchesRecord, taskItems } from "../core/verifyfacts.ts";
import type { Section } from "./brief.ts";

/** Whose value a fact (or a name) is (spec 066): the user's or a family tree's is never overwritten, only proposed. */
function whose(e: Pick<Event, "origin"> | Pick<Name, "origin">): string | undefined {
  if (!e.origin) return undefined;
  if (e.origin.by === "user") return e.origin.tree ? "the user's family tree's value" : "the user's value";
  return `a family tree's value${e.origin.parts?.length ? ` (${e.origin.parts.join(", ")})` : ""}`;
}

/** A cited source as the line under its fact says it: the original's images and how to look at the entry. */
function sourceLine(tree: Tree, id: string, original: boolean, withImages: Set<string>): string {
  const s = tree.get<Source>(id);
  if (!s || s.type !== "source") return `      ${id} (no longer there)`;
  // where the entry stands: the folio and the image (given) the locator does not say, the locator
  const where = composedPage(s, "en");
  const head = `      ${s.id} ${s.title}${where ? ` · ${where}` : ""}${original ? "" : ` · ${s.kind}, not the original`}`;
  if (!original) return head;
  const looks: string[] = [];
  for (const c of s.clips ?? []) looks.push(`strom media view ${c.media} --crop ${regionText(c.region)}`);
  for (const m of s.media ?? []) if (!(s.clips ?? []).some((c) => c.media === m)) looks.push(`strom media view ${m}`);
  if (s.input) looks.push(`strom media view ${s.input}`);
  if (looks.length) return `${head}\n        the entry: ${looks.join(" · ")}`;
  if (s.recordset && withImages.has(s.recordset)) return `${head}\n        the book ${s.recordset} is here: find the image of ${where ?? "the entry"} (strom source show ${s.id}), then strom media view ${s.recordset}:<n>`;
  return `${head}\n        no image of it here${s.recordset ? ` (${s.recordset})` : ""}: fetched only within the archive's terms (strom fetch … --recordset ${s.recordset ?? "B…"}), else --kept --reason`;
}

/** One line of each fact of the task, the sources it cites under it. */
export function verifyItems(tree: Tree, task: Task): string[] {
  const facts = new Map(taskItems(tree, task).map((f) => [f.item.id, f]));
  const withImages = setsWithImages(tree);
  const out: string[] = [];
  for (const id of task.where) {
    if (!isCheckedId(id)) continue;
    const f = facts.get(id);
    if (!f) {
      out.push(`  ${id} (no longer there)`);
      continue;
    }
    const e = f.item;
    const ev = e.event;
    const said = ev
      ? [`${e.id} ${e.kind}`, ev.date ? ` ${ev.date}` : "", ev.place ? `, ${ev.place}` : "", ev.house ? ` ${ev.house}` : "", ev.value ? ` "${ev.value}"` : "", ` [${ev.status}]`, ` · ${f.owner.id}`].join("")
      : `${e.id} NAME "${[e.name?.given, e.name?.surname].filter(Boolean).join(" ")}" [${e.status ?? "no status"}] · ${f.owner.id}`;
    const marks = [
      e.retracted ? "taken back: nothing to do" : undefined,
      e.confirmed ? `confirmed by the user against the scan ${e.confirmed.at.slice(0, 10)}: theirs — never changed, nothing to do` : undefined,
      e.verified && !e.confirmed ? `verified ${e.verified.at.slice(0, 10)}: ${e.verified.result}${e.verified.reason ? ` — “${e.verified.reason}”` : ""}` : undefined,
      whose(ev ?? e.name ?? {}),
    ].filter(Boolean);
    out.push(`  ${said}${marks.length ? ` · ${marks.join(" · ")}` : ""}`);
    if (!e.citations.length) out.push("      cites nothing");
    for (const sid of [...new Set(e.citations.map((c) => c.source))]) {
      const original = e.citations.some((c) => c.source === sid && provesIt(tree, c));
      out.push(sourceLine(tree, sid, original, withImages));
    }
    // a name that cites no original of the person's birth or baptism (spec 066 K7.1): read in that entry, cited first
    if (e.name && f.owner.type === "person") {
      const births = [...birthOriginals(tree, f.owner)];
      const cited = new Set(e.citations.map((c) => c.source));
      if (births.length && !births.some((sid) => cited.has(sid))) {
        out.push(`      cites no original of the birth or baptism: read the name in its entry, cite it first — strom cite ${f.owner.id} ${births[0]} --locator "…" --quote "…" --information primary`);
        for (const sid of births) out.push(sourceLine(tree, sid, true, withImages));
      }
    }
  }
  return out;
}

/** How, for the agent (English, the reason in the research language). */
function how(tree: Tree, task: Task): string[] {
  const lang = langName(tree.lang);
  const result = [
    `  The same → strom verify done E… --proven --image M… (the image you read it on; B…:n for a book's image).`,
    `  Unsure (the reading, or whether the entry is this person) → strom verify done E… --kept --reason "…" — the reason in`,
    `  ${lang}, the user sees it.`,
    "  A different value: the research's own → strom event edit E… --date … --cite S… --locator … (then verify done);",
    "  the user's or a family tree's value → the same strom event edit only proposes it (a conflict the user decides) —",
    "  never overwritten; then --kept --reason. A fact the user confirmed against the scan is theirs: never changed.",
  ];
  // the name of a person's identity among them: compared with the name in the same entry
  const names = task.where.filter(isNameId);
  const first = names[0];
  if (first)
    result.push(
      `  The name (${names.join(", ")}): the name in the entry compared with the person's — the same name in Latin or another`,
      `  language's form (Wenceslaus · Václav, Johann · Jan) agrees → strom verify done ${first} --proven --image M…;`,
      "  A birth surname in the entry of a birth or baptism where the person's name has the surname of a marriage agrees:",
      "  compare the entry with the person's birth name (a name of kind birth); none yet → record it as one",
      `  (strom name add ${first.slice(0, -2)} "… /…/" --kind birth --cite S… --quote "…"), then strom verify done ${first} --proven`,
      "  --image M… — a birth surname alone is never a reason for --kept.",
      `  Another name, or unsure → strom verify done ${first} --kept --reason "…" with a conflict (strom conflict add) or`,
      "  the entry's form as a name of its own (strom name add … --cite S…) — the name itself never changed here.",
      "  A name that cites no original yet: cite it to the entry first (strom cite P… S… --information primary), then as above.",
    );
  if (searchesRecord(task))
    return [
      "How (no original of these facts was read: a family tree's, an index's, another's reading):",
      "  1. Find the record the citation names (archive, book, page: strom source show S…) — within the archives' terms,",
      "     nothing fetched beyond them; a sharper part of an image only offered to the user, never fetched on your own.",
      "  2. Read the entry yourself, register it (strom source add … --recordset B… --information primary) and cite it:",
      "     strom cite E… S… --locator \"…\" --information primary (a name: strom cite P… S… …).",
      "  3. Then compare with the fact:",
      ...result,
      "  Not found: strom search add … (a search in vain is a result), then strom verify done E… --kept --reason \"…\".",
    ];
  return [
    "How:",
    "  1. Read the entry on the image of the original yourself first (strom media view … as above), before the fact and",
    "     the transcript: read blind you are another reader — that is what the verification is worth.",
    "  2. Then compare it with the fact and the source's transcript (strom source show S…).",
    ...result,
  ];
}

/** The section of a task of verification: required, after the task. */
export function verifySection(tree: Tree, task: Task): Section | undefined {
  if (!isVerifyTask(task) || !task.where.length) return undefined;
  return {
    name: "verify",
    required: true,
    pointer: `strom task show ${task.id}`,
    text: [`## To verify (against the originals — each fact ends with strom verify done)`, ...verifyItems(tree, task), "", ...how(tree, task)].join("\n"),
  };
}
