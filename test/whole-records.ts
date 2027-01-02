// One record of every kind that goes with a task handed over, with every field core/handfields.ts sends to the person's
// own computer whole (`V`) and all core/schema.ts knows inside it, of made-up people (test/unit/own-links.test.ts,
// test/cli/task-own-links.test.ts). What a link names is not among them, unless the test puts it there.

import type { AnyRecord } from "../src/core/model.ts";

export const AT = "2026-01-02T03:04:05.000Z";
const DAY = "2026-01-02";
/** The session that wrote it all. */
export const SESSION = "N0007";
const base = (id: string, type: string) => ({ id, type, created: AT, updated: AT });
const by = SESSION;
const taken = { at: AT, reason: "omyl", by };
const edit = { text: "Dřívější znění.", at: AT, by, reason: "překlep" };
const note = { at: AT, by, text: "Poznámka.", edits: [edit] };
const notes = { notes: [note], retractedNotes: [{ ...note, retracted: taken }] };
const cites = [{ source: "S0901", locator: "s. 5" }];
const verified = { at: AT, by, model: "m", result: "proven", reason: "sedí", task: "T0901", cites: ["S0901"], readers: 2, mark: "m1" };
const was = { source: "S0901", parts: ["date", "place", "value"], cites, because: ["S0902"], at: AT, by, date: "1851", place: "Lhota", value: "kovář" };
const event = (id: string) => ({
  id, kind: "BIRT", date: "1850", place: "Lhota", status: "possible", citations: cites, note: "K narození.", participants: [{ person: "P0901", role: "witness" }],
  uncited: [{ source: "S0901", locator: "s. 6", at: AT, by: "user", sync: "x", cleared: { at: AT, reason: "zpět" } }],
  noteEdits: [edit], retractedNotes: [{ ...note, retracted: taken }], retracted: { at: AT, reason: "omyl" }, was, verified,
});
const telling = { title: "O rodu", text: "Vyprávění.", facts: ["E0001"], sources: ["S0901"], history: ["E0001"], note: "k textu", dropped: [{ ref: "S0901", why: "nesedí" }], seen: ["S0901"], at: AT, by };
const story = { ...telling, status: "final", draft: telling };
const originalIds = [{ source: "S0901", xref: "I1", ids: [{ tag: "EXID", value: "x1", type: "t" }] }];
const list = { id: "x", name: "Seznam", kind: "work", rule: "r", count: 2, missing: 1, at: AT, file: "seznam.csv" };
const region = { id: "g1", x: 0.1, y: 0.1, w: 0.2, h: 0.2, kind: "face", part: "face", personId: "P0901", houseId: "A0901", by: "user", state: "confirmed", confidence: "high", suggestPersonId: "P0901", suggestHouseId: "A0901", suggestSure: "high", stale: true };
const item = (id: string) => ({ id, origin: "research", at: DAY });
const houseSources = [{ source: "S0901", page: "5", url: "https://example.org/5" }];
const dweller = (id: string) => ({
  ...item(id), name: "Vojtěch Lhoták", person: "P0901", link: { by: "research", at: DAY, why: ["name"] }, unlinked: { at: DAY, persons: ["P0901"] },
  from: "1850", to: "1860", certainty: "high", sources: houseSources,
});
const gone = { what: "fact", ref: "P0901", person: "P0901", role: "witness", name: "Vojtěch Lhoták", text: "text", at: AT, details: ["date"], back: "x" };

export const wholeRecords = (): AnyRecord[] =>
  [
    {
      ...base("P0001", "person"), names: [{ given: "Vojtěch", surname: "Lhoták", citations: cites, was: { ...was, parts: ["given"], given: "Vojta" }, verified }], sex: "M",
      sexWas: { sex: "U", source: "S0901", cites, because: ["S0902"], at: AT, by }, events: [event("E0001")], story,
      retractedNames: [{ given: "Vojta", surname: "Lhoták", citations: cites, retracted: taken, place: 1, verified }], retractedStories: [{ ...telling, status: "draft", retracted: taken }],
      originalIds, contact: { emails: ["v@example.org"] }, marriageOrder: { families: ["F0001"], manual: true }, ...notes,
    },
    {
      ...base("F0001", "family"), partners: ["P0001", "P0901"], children: [{ person: "P0902", relation: "birth" }],
      events: [{ ...event("E0002"), kind: "MARR", ages: { P0001: "30y" } }], citations: cites, story: { ...story, facts: ["E0002"], draft: { ...telling, facts: ["E0002"] } },
      retractedStories: [{ ...telling, status: "draft", retracted: taken }], originalIds, ...notes,
    },
    { ...base("G0001", "research"), name: "G0001", focus: "P0001", direction: "ancestors", state: "active", priority: 3, review: { scope: "person", reread: "S0901", people: ["P0901"], unproven: true }, ...notes },
    {
      ...base("S0001", "source"), kind: "baptism", title: "Křest 1850", information: "primary", form: "original", recordset: "B0901", repository: "R0901", input: "I0901", media: ["M0901"],
      clips: [{ media: "M0901", region: { x: 0, y: 0, w: 1, h: 1 } }], app: { read: true, verified: true }, reading: "x1", readingEntry: "1", readings: ["x1"],
      readDecided: { reading: "x1", take: "keep", at: AT, task: "T0901" }, read: { user: { how: "hand", at: AT, txt: "x" }, declined: ["x1"] },
      imported: { key: "k", program: "p", version: "1", date: DAY, at: AT, file: "f.ged", sha: "s" }, cited: { source: "S0901", key: "k", files: [{ file: "F:\\foto\\a.jpg", media: "M0901" }] }, ...notes,
    },
    { ...base("R0001", "repository"), name: "Zkušební archiv", automation: "unknown", ...notes },
    {
      ...base("B0001", "recordset"), title: "Lhota N", repository: "R0901", kinds: ["baptism"], places: ["L0901"], access: "online-free", calibration: [], duplicates: { of: ["B0901"], reason: "tatáž" },
      images: 9, imagePages: { runs: [{ from: 1, to: 9, at: "https://example.org/{n}" }], images: 9, page: "https://example.org", at: AT, by, connector: "c" }, catalog: "https://example.org", ...notes,
    },
    {
      ...base("L0001", "place"), names: [{ name: "Lhota" }], parent: "L0901", jurisdictions: [{ kind: "parish", name: "Lhota", repository: "R0901", recordsets: ["B0901"] }],
      locating: {
        by: "research", at: AT, why: "podle mapy", source: { title: "Mapa", url: "https://example.org/m" }, verified: AT, verifiedWhy: "sedí", verifiedSource: { title: "Lexikon", url: "https://example.org/l" },
        checkWhy: "dvě", checked: AT, needs: "mapa", context: 1, kept: { lat: 1, lon: 1 }, question: { kind: "propose", at: AT, why: "dvě Lhoty" },
      },
      ...notes,
    },
    { ...base("Q0001", "search"), question: "Křest", task: "T0901", recordsets: ["B0901"], scope: {}, method: "page-by-page", result: "negative", findings: ["S0901"], by: "main", together: { reading: "1850-01-01-B0901-1-2", letter: "A" }, ...notes },
    { ...base("T0001", "task"), level: "link", priority: 3, what: "Křest", where: ["B0901"], why: "chybí", doneWhen: "nalezen", subject: ["P0001"], state: "open", origin: "user", listWork: "describe", model: "m", ...notes },
    {
      ...base("X0001", "conflict"), title: "Dvě data", subject: ["P0001"], fact: "BIRT", claims: [{ source: "S0901", value: "1850", sent: { input: "I0901" } }, { value: "1851" }], state: "open",
      edit: { event: "E0001", alt: true, date: "1851", place: "Lhota", value: "x", cites, became: { id: "E0001", was: "possible" } }, gone, along: [gone], alongBack: "x", older: { slot: "s", change: "c", back: "b" },
      proposal: {
        kind: "user", by, at: AT, cites, name: { person: "P0901", index: 0, given: "Vojta", surname: "Lhoták" }, sex: { person: "P0901", sex: "M" }, retract: { event: "E0001", reason: "omyl" },
        handover: "x", primary: { person: "P0901", index: 0 },
      },
      leftToAgent: AT, taken: "user", review: { why: "source.retracted", sources: ["S0901"], at: AT }, ...notes,
    },
    {
      ...base("H0001", "hypothesis"), question: "Kdo je otec?", subject: ["P0001"], state: "open",
      variants: [{ label: "A", claim: "Matěj", support: ["S0901"], against: [], links: [{ kind: "child", person: "P0001", family: "F0901" }], linked: ["P0901"] }, { label: "B", claim: "Šimon", support: [], against: [] }],
      previous: { state: "decided", chosen: "A", decision: "Matěj", at: AT, by: "agent", in: "app" }, leftOpen: AT, proposal: { variant: "A", decision: "Matěj", reason: "sedí", by, at: AT },
      wrote: [{ link: { kind: "child", person: "P0901", family: "F0901" }, family: "F0901", made: true, cited: ["S0901"], moved: { from: "F0901", child: { person: "P0901", relation: "birth" }, index: 0 }, at: AT }],
      moveKept: ["F0901"],
      house: {
        house: "A0901", item: "r1", name: "Vojtěch Lhoták", to: "P0901", relation: "child", basis: "surname", certainty: "high", sources: houseSources,
        check: { task: "T0901", outcome: "up", at: AT, text: "sedí" }, aside: { person: "P0901", at: AT, task: { id: "T0901", state: "open" } }, linked: "P0901",
      },
      ...notes,
    },
    { ...base("K0001", "lesson"), scope: "recordset", target: "B0901", rule: "Rejstřík je vzadu.", detail: "Od strany 200.", ...notes },
    {
      ...base("I0001", "input"), name: "list.txt", kind: "document", state: "processed", source: "S0901", persons: ["P0901"], families: ["F0901"], houses: ["A0901"], date: "1990", title: "List",
      links: [{ type: "about", ref: "P0901", event: "E0001", order: 1, at: AT, input: "I0901", retracted: { at: AT, reason: "user", input: "I0901" } }], from: "babička", imported: { persons: 1, families: 1, sources: 1 },
      batch: "x", declined: [{ person: "P0901", at: AT, by }], declinedHouses: [{ house: "A0901", at: AT, by }], sorted: { as: "document", persons: ["P0901"], source: "S0901", reason: "list", at: AT, by },
      read: ["x1"], hidden: { at: AT, by, reason: "other", was: "new" }, origin: "own", working: { sha: "s", mime: "image/jpeg", bytes: 1, width: 1, height: 1 }, titled: { by: "research", at: AT },
      list, witness: "P0901", ownResearch: true, noSort: { at: AT }, regions: [region], regionsProposed: [region], cited: [{ source: "S0901", file: "F:\\foto\\a.jpg" }], ...notes,
    },
    {
      ...base("M0001", "media"), sha: "0".repeat(64), file: `media/00/00/${"0".repeat(64)}.jpg`, mime: "image/jpeg", size: 1, recordset: "B0901", image: 1, from: "strýc", list,
      renumbered: [{ at: AT, from: 1, to: 2, reason: "nový konektor" }], ...notes,
    },
    {
      ...base("A0001", "house"), place: "L0901", house: "5", name: "U Lhotáků", nameBy: "user",
      numbers: [{ ...item("n1"), number: "5", certainty: "high", sources: houseSources, proposed: true, confirmed: AT, notSame: AT }],
      location: { lat: 1, lon: 1, how: "cadastre", certainty: "high", sources: houseSources, origin: "research", confirmed: AT, confirmedPoint: true },
      timeline: [{ ...item("e1"), date: "1850", kind: "built", text: "Postaven", certainty: "high", sources: houseSources, material: "I0901" }], holders: [{ ...dweller("h1"), how: "purchase" }], residents: [{ ...dweller("r1"), role: "tenant" }],
      look: { text: "Přízemní.", certainty: "high", images: [{ url: "https://example.org/f", license: "CC0", credit: "k", file: "I0901", sha: "s", mime: "image/jpeg", at: AT, kind: "photo" }], origin: "research" },
      lookCheck: { next: "none", text: "Nic dalšího.", task: "T0901", at: AT, origin: "research" }, pictureSearch: { at: AT, found: true, text: "nic", task: "T0901" },
      locationSearch: { at: AT, found: true, text: "nic", task: "T0901", basis: "b", steps: "s" }, window: { from: 1800, to: 1900, at: AT, task: "T0901" },
      maps: [], passed: [{ ...item("p1"), what: "Pozemková kniha", source: "S0901", found: false, range: { extent: "targeted", years: "1790–1810", pages: "f. 3–9" } }], manual: [], unknown: [{ ...item("u1"), text: "Kdo stavěl?", question: "T0901" }, { ...item("u2"), text: "Kniha říká jinak.", against: "p1", source: "S0901", years: { from: 1793, to: 1795 }, reads: [{ at: "2027-01-05", from: 1793, to: 1794, found: true, text: "Matěj v domě 9.", task: "T0901", source: "S0901", page: "f. 7" }], settled: { at: "2027-01-06", by: "user" } }], archiveOnly: [],
      pictures: [{ ...item("i1"), url: "https://example.org/o", license: "CC0", credit: "k", shows: "Dům" }], sensitive: ["e1"], byUser: true, same: ["A0901"], notSameAs: ["A0902"], hideLocation: true, reveal: ["e1"], done: AT,
      story: { ...story, facts: ["e1"], draft: { ...telling, facts: ["e1"] } }, ...notes,
    },
  ] as unknown as AnyRecord[];
