// `strom check` — does the evidence hold together? Findings are errors (block the automatic commit), warnings (to look
// into) or hints (leads, "info": never blocking, never counted as warnings).

import { streetPlaces } from "./streetfix.ts";
import { streetsOf, withoutPrepositions } from "./streets.ts";
import { editDecisions } from "./editdecisionfix.ts";
import { wokenWaits } from "./wokenwaitfix.ts";
import { isArchive } from "./mode.ts";
import fs from "node:fs";
import path from "node:path";
import { RECORD_TYPES, type Conflict, type Family, type Input, type Media, type Person, type RecordType } from "./model.ts";
import { Settings } from "./config.ts";
import { recordRefs, validateRecord } from "./validate.ts";
import { readJson, readJsonIfExists } from "./json.ts";
import { Tree, prefixOf } from "./tree.ts";
import { isBirthFamily, ownAncestors } from "./people.ts";
import { afterDeath, afterDeathMessage } from "./afterdeath.ts";
import { longNames, NAME_WORDS_MAX } from "./participants.ts";
import { sameStrongIds } from "./originalids.ts";
import { twoPeople } from "./quality.ts";
import { isCensus } from "./labelkind.ts";
import { treeChecks, type TreeFinding } from "./treechecks.ts";
import { imagePageFixes } from "./imagepagefix.ts";
import { wantedBooks } from "./imagelist.ts";
import { ALT_BIRTH_DIFFERS, ALT_DEATH_DIFFERS, SAME_NAME_SIBLING, SIBLINGS_TOO_CLOSE, SURNAME_AS_HUSBAND } from "./quality.ts";

export interface Finding {
  /** error blocks the automatic commit; warn is to look into; info is a lead (a hint), neither blocking nor a warning. */
  level: "error" | "warn" | "info";
  code: string;
  message: string;
  id?: string;
  file?: string;
  hint?: string;
  /** How many it stands for, where one finding says them all (files only in iCloud, files of the shared folder missing). */
  count?: number;
  /** What a person reads of it in their language (after-death: the person, the event, the death). */
  params?: Record<string, string>;
}

export function check(tree: Tree, opts: { files?: boolean } = {}): Finding[] {
  const out: Finding[] = [];
  const seen = new Map<string, string>();

  // 1. every file parses, is valid, and its name matches its ID
  for (const [type, def] of Object.entries(RECORD_TYPES) as [RecordType, (typeof RECORD_TYPES)[RecordType]][]) {
    const dir = path.join(tree.dataDir, def.dir);
    if (opts.files === false || !fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      if (!f.endsWith(".json")) continue;
      const file = tree.relative(path.join(dir, f));
      let rec: { id?: string; type?: string };
      try {
        rec = readJson(path.join(dir, f));
      } catch (err) {
        out.push({ level: "error", code: "json", file, message: (err as Error).message });
        continue;
      }
      if (rec.id !== f.slice(0, -5)) out.push({ level: "error", code: "file-name", file, message: `file name does not match id ${rec.id}` });
      if (rec.type !== type) out.push({ level: "error", code: "wrong-dir", file, message: `record of type ${rec.type} in ${def.dir}/` });
      for (const p of validateRecord(rec)) out.push({ level: "error", code: "schema", id: rec.id, file, message: `${p.path} ${p.message}` });
      if (rec.id) {
        if (seen.has(rec.id)) out.push({ level: "error", code: "duplicate-id", id: rec.id, message: `also in ${seen.get(rec.id)}` });
        seen.set(rec.id, file);
      }
    }
  }

  // 2. references point to existing records
  const persons = tree.list<Person>("person");
  const families = tree.list<Family>("family");
  for (const type of Object.keys(RECORD_TYPES) as RecordType[])
    for (const rec of tree.list(type))
      for (const ref of recordRefs(rec))
        if (!tree.get(ref.id)) out.push({ level: "error", code: "dangling", id: rec.id, message: `${ref.path} → ${ref.id} does not exist` });

  // 3. a child belongs to at most one birth family
  const birthFamily = new Map<string, string>();
  for (const f of families.filter((x) => !x.retracted))
    for (const c of f.children) {
      if (!isBirthFamily(f, c.person)) continue;
      const prev = birthFamily.get(c.person);
      if (prev) out.push({ level: "error", code: "two-birth-families", id: c.person, message: `child of both ${prev} and ${f.id}` });
      else birthFamily.set(c.person, f.id);
    }

  // 3b. nobody is their own ancestor (a merge or a link that closed a circle)
  for (const circle of ownAncestors(tree))
    out.push({
      level: "error",
      code: "own-ancestor",
      id: circle[0],
      message: circle.length === 1 ? `${circle[0]} is their own parent` : `their own ancestors: ${circle.join(" → ")} → ${circle[0]} (each a child of the next)`,
      hint: `take out the link made by mistake: strom family edit <F…> --remove <who> --reason "…"`,
    });

  // 4. event IDs are unique across the tree
  const eventOwner = new Map<string, string>();
  for (const r of [...persons, ...families])
    for (const e of r.events) {
      const prev = eventOwner.get(e.id);
      if (prev) out.push({ level: "error", code: "duplicate-id", id: e.id, message: prev === r.id ? `two facts of ${r.id} have this number` : `event in both ${prev} and ${r.id}`, hint: "strom fixes show fact-numbers   (the user sets it right: strom fixes run fact-numbers)" });
      eventOwner.set(e.id, r.id);
    }

  // 5. a proven fact beside an open conflict about the same person: the proof is not finished (GPS)
  for (const x of tree.list<Conflict>("conflict").filter((c) => c.state === "open"))
    for (const id of x.subject) {
      const p = tree.get<Person>(id);
      if (p?.type === "person" && p.events.some((e) => e.status === "proven" && !e.retracted))
        out.push({ level: "warn", code: "open-conflict", id: x.id, message: `open while ${id} has proven facts — resolve it: strom conflict resolve ${x.id} --resolution … --reasoning …` });
    }

  // 5b. a house number written into the place: the place stops matching its books and its other facts; a municipality
  // written in a sentence ("v Lhotici v čp. 46") offered as the research writes it elsewhere ("Lhotice")
  let towns: ReturnType<typeof streetsOf> | undefined;
  for (const owner of [...persons, ...families])
    for (const e of owner.events) {
      const m = e.place && !e.retracted ? houseIn(e.place) : undefined;
      if (m)
        out.push({
          level: "warn",
          code: "house-in-place",
          id: e.id,
          message: `place "${e.place}" holds a house number`,
          hint: `strom event edit ${e.id} --place "${m.sentence ? (towns ??= streetsOf(tree)).townOf(m.place, true) : m.place}" --house ${m.house} --reason "the house number out of the place"`,
        });
    }

  // 5c. a person named alive after their death (an event or a marriage certainly after it), unless the person marked
  // it no error — a warning to look into, never blocking
  for (const a of afterDeath(tree))
    out.push({
      level: "warn",
      code: "after-death",
      id: a.event.id,
      message: afterDeathMessage(a),
      hint: `strom person show ${a.person}`,
      params: { person: a.person, kind: a.kind, event: a.event.kind, date: a.event.date ?? "", death: a.death.date ?? "", year: a.year },
    });

  // 5d. a participant's name that holds what the record says beside it (written before strom refused it): one warning,
  // how many — strom fixes sets them apart, as the person decides
  const long = longNames(tree);
  if (long.count)
    out.push({
      level: "warn",
      code: "participant-long-name",
      id: long.first,
      count: long.count,
      message: `${long.count} participant name${long.count === 1 ? "" : "s"} hold${long.count === 1 ? "s" : ""} more than a name (more than ${NAME_WORDS_MAX} words, or a number)`,
      hint: "strom fixes show participant-names",
    });

  // 5e. a fact whose place holds a street or a house number (written before strom refused it): one warning, how many —
  // strom fixes sets them right, as the person decides
  const streets = streetPlaces(tree);
  if (streets.count)
    out.push({
      level: "warn",
      code: "street-place",
      id: streets.first,
      count: streets.count,
      message: `${streets.count} fact${streets.count === 1 ? "" : "s"} hold${streets.count === 1 ? "s" : ""} a street or a house number in the place (the place is the municipality, the street and the number the house)`,
      hint: "strom fixes show street-places",
    });

  // 5f. what an agent decided of the user's own edits in the Strom app, and tasks images woke though they waited for
  // somebody's answer (written before strom refused them): one warning each, how many — strom fixes sets them right, as
  // the person decides (an archive says nothing of an agent's work)
  if (!isArchive(tree)) {
    const decided = editDecisions(tree);
    if (decided.count)
      out.push({
        level: "warn",
        code: "agent-decided-edit",
        id: decided.first,
        count: decided.count,
        message: `${decided.count} disagreement${decided.count === 1 ? "" : "s"} with the user's own edit in the Strom app ${decided.count === 1 ? "was" : "were"} decided by an agent, not by the user (before strom refused it)`,
        hint: "strom fixes show edit-decisions",
      });
    const woken = wokenWaits(tree);
    if (woken.count)
      out.push({
        level: "warn",
        code: "woken-wait",
        id: woken.first,
        count: woken.count,
        message: `${woken.count} task${woken.count === 1 ? "" : "s"} waiting for somebody's answer ${woken.count === 1 ? "was" : "were"} put back in the queue by images of another book registered (before strom stopped it)`,
        hint: "strom fixes show woken-waits",
      });
  }

  // 5g. two people with the same strong ID of a family tree (a _UID, FamilySearch's ID): most likely one made twice (a
  // newer file of the same tree taken in before strom knew it as the same, found 2026-11-08) — compared, merged on the
  // person's word only; a pair the person said are two is not said again
  const apart = twoPeople(tree);
  for (const d of sameStrongIds(tree).filter((x) => !apart(x.a, x.b)))
    out.push({
      level: "warn",
      code: "same-original-id",
      id: d.b,
      message: `${d.a} and ${d.b} have the same ID of a family tree (${d.kind}) — likely one person twice`,
      hint: `strom person compare ${d.a} ${d.b} — one person: strom person merge ${d.a} ${d.b} --reason "…"; two: strom quality dismiss possibleDuplicate ${d.a} ${d.b}`,
      params: { a: d.a, b: d.b },
    });

  // 5h. one person in two censuses of the same date (K052: an event of its own "Sčítání lidu" beside a CENS the household
  // command wrote, or one census written twice): most likely one record twice — looked into, never blocking; a fact the
  // person wrote is taken back only on their word (strom event retract makes it a proposal)
  for (const f of twoCensuses(persons))
    out.push({
      level: "warn",
      code: "two-censuses",
      id: f.person,
      message: `${f.person} has ${f.events.length} censuses of ${f.date}: ${f.events.join(", ")} — likely one record twice`,
      hint: `strom person show ${f.person} — one census twice: keep the one that says more (household, citations), retract the other: strom event retract <${f.events.join("|")}> --reason "the census of ${f.date} twice"`,
      params: { person: f.person, date: f.date, events: f.events.join(",") },
    });

  // 5i. what the Strom app's validation finds too (spec 196): an alternative birth or death of another date, siblings
  // of one name, a mother's children born too close (warnings), a woman of her husband's surname (a lead, info) — the
  // person marks one "not an error" as in the app; no task is made of them
  for (const f of treeChecks(tree)) out.push(treeFinding(f));

  // 5j. sources of a scan linking their book at the archive, not the image the entry is on (1221: the Strom app opens
  // the book's first image): those whose image's page strom knows for certain — strom fixes sets them right, as the
  // person decides (a warning); the rest a lead only (no image number, no page of the book known around it): the page
  // written once somebody has it open in the archive's viewer, no task made of them; the person's own never said
  const pages = imagePageFixes(tree);
  const sure = pages.fixes;
  const unsure = pages.left.filter((l) => l.why !== "user");
  if (sure.length)
    out.push({
      level: "warn",
      code: "image-pages",
      id: sure[0]!.source,
      count: sure.length,
      message: `${sure.length} source${sure.length === 1 ? " links" : "s link"} the book at the archive, not the image the entry is on — strom knows the image's page`,
      hint: "strom fixes show image-pages",
    });
  // a book whose page at the archive lists its images (MZA, in a browser): its list noted once gives them their page
  const lists = unsure.length ? wantedBooks(tree).filter((b) => !b.why).length : 0;
  if (unsure.length)
    out.push({
      level: "info",
      code: "book-address",
      id: unsure[0]!.source,
      count: unsure.length,
      message: `${unsure.length} source${unsure.length === 1 ? " links" : "s link"} the book at the archive, not the image the entry is on — its page not known for certain (no image number, or no page of the book's images known around it)`,
      hint: lists
        ? `the list of images of ${lists === 1 ? "1 book" : `${lists} books`} noted once from ${lists === 1 ? "its" : "their"} page at the archive gives them their page: strom recordset pages (the books, the cost; --tasks the person's instructions for the agent)`
        : 'nothing to do now; once the image\'s page is open in the archive\'s viewer: strom source edit S… --url "<the image\'s page>" --reason "…" (strom fixes show image-pages lists them)',
    });

  // 6. counters are ahead of every ID on disk
  const counters = readJsonIfExists<Record<string, number>>(path.join(tree.dataDir, "_counters.json")) ?? {};
  for (const id of [...seen.keys(), ...eventOwner.keys()]) {
    const prefix = prefixOf(id);
    if (!prefix) continue;
    if ((counters[prefix] ?? 0) < Number(id.slice(1)))
      out.push({ level: "warn", code: "counter", id, message: `counter ${prefix} is behind existing IDs (it self-heals on next write)` });
  }

  return out;
}

/** The code, the words for the agent and the level of a finding of the checks the Strom app makes too (spec 196). */
const TREE_CHECKS: Record<string, { code: string; level: "warn" | "info"; says: (f: TreeFinding) => string; verify: string }> = {
  [ALT_BIRTH_DIFFERS]: {
    code: "alt-birth",
    level: "warn",
    says: (f) => `${f.persons[0]} has another birth date (${f.subject}) than the main one: ${f.detail}`,
    verify: "verify which record is right; a misreading is corrected, two real records stay as alternatives",
  },
  [ALT_DEATH_DIFFERS]: {
    code: "alt-death",
    level: "warn",
    says: (f) => `${f.persons[0]} has another death date (${f.subject}) than the main one: ${f.detail}`,
    verify: "verify which record is right; a misreading is corrected, two real records stay as alternatives",
  },
  [SAME_NAME_SIBLING]: {
    code: "same-name-sibling",
    level: "warn",
    says: (f) => `${f.persons.join(" and ")} are siblings of one given name and the elder is not known dead before the younger's birth: ${f.detail}`,
    verify: "look for the elder's death or burial before the younger's birth, or whether one is someone else's child",
  },
  [SIBLINGS_TOO_CLOSE]: {
    code: "siblings-too-close",
    level: "warn",
    says: (f) => `${f.persons.join(" and ")} are children of one mother born less than nine months apart: ${f.detail}`,
    verify: "verify both births in the records — a misread date, or a child of another mother",
  },
  [SURNAME_AS_HUSBAND]: {
    code: "surname-as-husband",
    level: "info",
    says: (f) => `${f.persons.join(" and ")}: the wife has her husband's surname and no father in the tree (${f.detail}) — maybe her married name, not her birth name`,
    verify: "look for her birth name in the marriage record",
  },
};

function treeFinding(f: TreeFinding): Finding {
  const c = TREE_CHECKS[f.kind]!;
  const dismiss = `strom quality dismiss ${f.kind} ${f.persons.join(" ")}${f.subject ? ` --subject ${f.subject}` : ""}`;
  return {
    level: c.level,
    code: c.code,
    id: f.persons[0],
    message: c.says(f),
    hint: `${c.verify} (strom person show ${f.persons[0]}); the user can mark it no error: ${dismiss}`,
    params: { kind: f.kind, persons: f.persons.join(","), ...(f.subject ? { subject: f.subject } : {}), detail: f.detail },
  };
}

/** People with two or more censuses (CENS, or EVEN named a census) of one date: the person, the date, the events. */
export function twoCensuses(persons: Person[]): { person: string; date: string; events: string[] }[] {
  const out: { person: string; date: string; events: string[] }[] = [];
  for (const p of persons) {
    if (p.retracted) continue;
    const byDate = new Map<string, { date: string; events: string[] }>();
    for (const e of p.events) {
      if (e.retracted || !e.date?.trim() || !isCensus(e)) continue;
      const key = e.date.normalize("NFC").replace(/\s+/g, " ").trim().toUpperCase();
      const at = byDate.get(key) ?? { date: e.date.trim(), events: [] };
      at.events.push(e.id);
      byDate.set(key, at);
    }
    for (const at of byDate.values()) if (at.events.length > 1) out.push({ person: p.id, ...at });
  }
  return out;
}

export function hasErrors(findings: Finding[]): boolean {
  return findings.some((f) => f.level === "error");
}

/**
 * "Vavřinec čp. 13", "Týnec, Haus-Nr. 5", "Oakham No. 12" → the settlement and the house; a settlement written in a
 * sentence ("v Lhotě v čp. 12") without its prepositions ("Lhotě").
 */
export function houseIn(place: string): { place: string; house: string; sentence?: true } | undefined {
  const m = /^(.*?)[\s,]+(?:č\.\s?p\.?|čp\.?|č\.\s?d\.?|c\.\s?p\.?|cp\.|Haus-?\s?N(?:r|ro)\.?|Nr\.|No\.|house\s+(?:No\.?)?|dům\s+(?:č\.)?)\s*(\d+[\w/-]*)\s*$/iu.exec(place.normalize("NFC").trim());
  const written = m ? m[1]!.trim().replace(/,$/, "") : "";
  const settlement = withoutPrepositions(written);
  if (!m || !settlement) return undefined;
  return { place: settlement, house: m[2]!, ...(settlement !== written ? { sentence: true as const } : {}) };
}

export const SHARED_MISSING = "shared-missing";

/**
 * The family's material and the images nobody can fetch again whose file in the shared folder is not on this computer
 * (found in the audit: the research's folder brought back from a backup without the shared one — check said "nothing
 * lost"): one warning, how many and the first, the way back. The records are whole (a warning, no error); only whether
 * each file is there is asked — never read. The images an archive gives again (fetched) are not counted: strom fetch
 * puts them back.
 */
export function sharedMissing(tree: Tree): Finding[] {
  const shared = new Settings(tree.env, {}).shared()?.value;
  const there = (rel: string) => shared !== undefined && fs.existsSync(path.join(shared, rel));
  const gone: string[] = [];
  for (const i of tree.list<Input>("input")) if (i.file?.startsWith("media:") && !there(i.file.slice(6))) gone.push(i.id);
  for (const m of tree.list<Media>("media")) if (!m.retracted && !m.fetched && m.file && !there(m.file)) gone.push(m.id);
  if (!gone.length) return [];
  const first = gone[0]!;
  return [
    {
      level: "warn",
      code: SHARED_MISSING,
      id: first,
      count: gone.length,
      message: `${gone.length} ${gone.length === 1 ? "file" : "files"} of the shared folder not on this computer (the first: ${first}) — the family's material and images strom keeps beside the research, not in its folder`,
      hint: `bring the shared folder back from a backup of the whole Strom folder (its subfolder shared); where the first belongs: strom ${first.startsWith("I") ? "input" : "media"} show ${first}`,
    },
  ];
}
