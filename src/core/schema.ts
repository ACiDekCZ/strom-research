// Declarative field rules for record types. Used for write-time validation
// and by `strom check` (including references between records).

import {
  ACCESS,
  AUTOMATION,
  CHECK_ANSWERS,
  HOUSE_CERTAINTIES,
  HOUSE_FAMILY_OUTCOMES,
  HOUSE_FAMILY_RELATIONS,
  HOUSE_EVENT_KINDS,
  HOUSE_HOLDER_HOWS,
  HOUSE_LOCATION_HOWS,
  HOUSE_LOOK_NEXT,
  HOUSE_READ_EXTENTS,
  HOUSE_MAP_KINDS,
  HOUSE_NAME_BYS,
  HOUSE_NUMBER_CERTAINTIES,
  HOUSE_ORIGINS,
  HOUSE_RESIDENT_ROLES,
  REGION_SOURCE_KINDS,
  INPUT_KINDS,
  JURISDICTIONS,
  PLACE_BY,
  LESSON_DETAIL_MAX,
  LESSON_MAX,
  LESSON_SCOPES,
  SEARCH_METHODS,
  SEARCH_RESULTS,
  SOURCE_KINDS,
  TASK_LEVELS,
  TASK_STATES,
  VARIANT_LINK_KINDS,
  WAIT_KINDS,
  type RecordType,
} from "./model.ts";
import { normalizeDate } from "./gdate.ts";

export type Spec =
  | { t: "string"; req?: boolean; enum?: readonly string[]; max?: number; date?: boolean }
  | { t: "number"; req?: boolean; min?: number; max?: number; int?: boolean }
  | { t: "ref"; req?: boolean; to: RecordType | RecordType[] }
  | { t: "refs"; req?: boolean; to: RecordType | RecordType[]; min?: number }
  | { t: "strings"; req?: boolean; min?: number }
  | { t: "array"; req?: boolean; of: Record<string, Spec>; min?: number }
  | { t: "object"; req?: boolean; of: Record<string, Spec> }
  | { t: "any" };

const S = (extra: Partial<{ req: boolean; enum: readonly string[]; max: number; date: boolean }> = {}): Spec => ({ t: "string", ...extra });
const R = (to: RecordType | RecordType[], req = false): Spec => ({ t: "ref", to, req });
const RS = (to: RecordType | RecordType[], min = 0): Spec => ({ t: "refs", to, req: true, min });
/** A fraction of an image (0–1). */
const F: Spec = { t: "number", req: true, min: 0, max: 1 };

const ANY_SUBJECT: RecordType[] = ["person", "family", "place", "recordset", "repository", "source", "research", "input", "house"];
/** A task can also be about a conflict or a hypothesis: the work that decides it. */
const TASK_SUBJECT: RecordType[] = [...ANY_SUBJECT, "conflict", "hypothesis"];

/** A claim's sources in a house: a source of the research with its page, or an address. */
const HOUSE_SOURCES: Spec = { t: "array", of: { source: R("source"), page: S({ max: 200 }), url: S({ max: 2000 }) } };
/** What every item of a house has: its short ID, who wrote it, when. */
/** One reading again of what a finding contradicts (HouseUnknown.reads). */
const HOUSE_REREAD = { at: S({ req: true, max: 40 }), from: { t: "number", req: true, min: 1, max: 9999, int: true }, to: { t: "number", req: true, min: 1, max: 9999, int: true }, found: { t: "any", req: true }, text: S({ req: true, max: 1000 }), task: R("task"), source: R("source"), page: S({ max: 200 }) } as const;
const HOUSE_ITEM = { id: S({ req: true, max: 12 }), origin: S({ req: true, enum: HOUSE_ORIGINS }), at: S({ max: 40 }) };
/** A date of a house as the record gives it: a year, a year and a month, a day ("1781", "1868-05"). */
const HOUSE_DATE = S({ max: 40 });
/** How an item is a person of the tree, and the user's word that it is not one (spec 145 T36). */
const HOUSE_LINKED = {
  link: { t: "object", of: { by: S({ req: true, enum: ["research", "user"] }), at: S({ req: true, max: 40 }), why: { t: "strings" } } },
  unlinked: { t: "object", of: { at: S({ req: true, max: 40 }), persons: { t: "strings", req: true } } },
} satisfies Record<string, Spec>;

export const SCHEMAS: Partial<Record<RecordType, Record<string, Spec>>> = {
  house: {
    place: R("place", true),
    // required of a house, empty in a municipality's record (town: validate.ts checkHouse)
    house: S({ max: 100 }),
    name: S({ max: 200 }),
    nameBy: S({ enum: HOUSE_NAME_BYS }),
    numbers: {
      t: "array",
      req: true,
      of: { ...HOUSE_ITEM, number: S({ req: true, max: 100 }), from: HOUSE_DATE, to: HOUSE_DATE, certainty: S({ req: true, enum: HOUSE_NUMBER_CERTAINTIES }), sources: HOUSE_SOURCES, proposed: { t: "any" }, text: S({ max: 1000 }), confirmed: S({ max: 40 }), notSame: S({ max: 40 }) },
    },
    location: {
      t: "object",
      of: {
        lat: { t: "number", req: true, min: -90, max: 90 },
        lon: { t: "number", req: true, min: -180, max: 180 },
        how: S({ req: true, enum: HOUSE_LOCATION_HOWS }),
        certainty: S({ req: true, enum: HOUSE_CERTAINTIES }),
        sources: HOUSE_SOURCES,
        origin: S({ req: true, enum: HOUSE_ORIGINS }),
        confirmed: S({ max: 40 }),
        confirmedPoint: { t: "any" },
      },
    },
    timeline: { t: "array", req: true, of: { ...HOUSE_ITEM, date: HOUSE_DATE, kind: S({ req: true, enum: HOUSE_EVENT_KINDS }), text: S({ req: true, max: 1000 }), certainty: S({ req: true, enum: HOUSE_CERTAINTIES }), sources: HOUSE_SOURCES, material: R("input") } },
    holders: { t: "array", req: true, of: { ...HOUSE_ITEM, name: S({ req: true, max: 200 }), person: R("person"), ...HOUSE_LINKED, from: HOUSE_DATE, to: HOUSE_DATE, how: S({ req: true, enum: HOUSE_HOLDER_HOWS }), certainty: S({ req: true, enum: HOUSE_CERTAINTIES }), sources: HOUSE_SOURCES } },
    residents: { t: "array", req: true, of: { ...HOUSE_ITEM, name: S({ req: true, max: 200 }), person: R("person"), ...HOUSE_LINKED, role: S({ req: true, enum: HOUSE_RESIDENT_ROLES }), from: HOUSE_DATE, to: HOUSE_DATE, certainty: S({ enum: HOUSE_CERTAINTIES }), sources: HOUSE_SOURCES } },
    look: {
      t: "object",
      of: {
        text: S({ req: true, max: 2000 }),
        certainty: S({ req: true, enum: HOUSE_CERTAINTIES }),
        images: { t: "array", of: { url: S({ max: 2000 }), license: S({ max: 200 }), credit: S({ max: 300 }), file: R("input"), sha: S({ max: 64 }), mime: S({ max: 100 }), house: { t: "any" }, taken: { t: "any" }, at: S({ max: 40 }), kind: S({ enum: ["photo", "map"] }), private: { t: "any" } } },
        origin: S({ req: true, enum: HOUSE_ORIGINS }),
      },
    },
    maps: { t: "array", req: true, of: { ...HOUSE_ITEM, kind: S({ req: true, enum: HOUSE_MAP_KINDS }), url: S({ max: 2000 }), manual: { t: "any" }, sheet: S({ max: 200 }), label: S({ max: 300 }) } },
    passed: { t: "array", req: true, of: { ...HOUSE_ITEM, what: S({ req: true, max: 1000 }), source: R("source"), url: S({ max: 2000 }), found: { t: "any" }, checklist: { t: "any" }, range: { t: "object", of: { extent: S({ req: true, enum: HOUSE_READ_EXTENTS }), years: S({ max: 100 }), pages: S({ max: 200 }) } }, of: { t: "strings" }, left: { t: "strings" }, unavailable: { t: "any" }, task: R("task") } },
    manual: { t: "array", req: true, of: { ...HOUSE_ITEM, what: S({ req: true, max: 1000 }), url: S({ max: 2000 }), why: S({ max: 500 }) } },
    unknown: { t: "array", req: true, of: { ...HOUSE_ITEM, text: S({ req: true, max: 1000 }), question: R("task"), about: S({ enum: ["look"] }), against: S({ max: 12 }), source: R("source"), years: { t: "object", of: { from: { t: "number", req: true, min: 1, max: 9999, int: true }, to: { t: "number", req: true, min: 1, max: 9999, int: true } } }, reads: { t: "array", of: HOUSE_REREAD }, settled: { t: "object", of: { at: S({ req: true, max: 40 }), by: { t: "string", req: true, enum: ["user"] } } } } },
    lookCheck: { t: "object", of: { next: S({ req: true, enum: HOUSE_LOOK_NEXT }), text: S({ req: true, max: 1000 }), task: R("task"), at: S({ req: true, max: 40 }), origin: S({ req: true, enum: HOUSE_ORIGINS }) } },
    pictureSearch: { t: "object", of: { at: S({ req: true, max: 40 }), found: { t: "any" }, text: S({ max: 1000 }), task: R("task") } },
    window: { t: "object", of: { from: { t: "number", req: true, min: 0, max: 9999, int: true }, to: { t: "number", req: true, min: 0, max: 9999, int: true }, past: S({ enum: ["none"] }), future: S({ enum: ["none"] }), at: S({ req: true, max: 40 }), task: R("task") } },
    locationSearch: { t: "object", of: { at: S({ req: true, max: 40 }), found: { t: "any" }, text: S({ max: 1000 }), task: R("task"), basis: S({ max: 64 }), steps: S({ max: 1000 }) } },
    pictures: { t: "array", of: { ...HOUSE_ITEM, url: S({ req: true, max: 2000 }), license: S({ req: true, max: 200 }), credit: S({ max: 300 }), shows: S({ req: true, max: 1000 }) } },
    fieldNames: {
      t: "array",
      of: { ...HOUSE_ITEM, name: S({ req: true, max: 200 }), kind: S({ max: 100 }), lat: { t: "number", min: -90, max: 90 }, lon: { t: "number", min: -180, max: 180 }, house: S({ max: 100 }), url: S({ max: 2000 }), source: R("source") },
    },
    streets: {
      t: "array",
      of: { ...HOUSE_ITEM, name: S({ req: true, max: 200 }), was: S({ max: 200 }), from: S({ max: 40 }), renumbered: S({ max: 1000 }), text: S({ max: 1000 }), url: S({ max: 2000 }), source: R("source") },
    },
    // the lists of sources of regions founded for this municipality (spec 209)
    regions: {
      t: "array",
      of: {
        ...HOUSE_ITEM,
        key: S({ req: true, max: 100 }),
        name: S({ req: true, max: 80 }),
        country: S({ max: 2 }),
        names: { t: "strings" },
        was: { t: "strings" },
        done: S({ max: 40 }),
        base: { t: "strings" },
        gaps: { t: "array", of: { ...HOUSE_ITEM, place: R("place"), from: { t: "number", min: 1, max: 9999, int: true }, to: { t: "number", min: 1, max: 9999, int: true }, why: S({ max: 500 }), seen: S({ max: 40 }) } },
        sources: {
          t: "array",
          req: true,
          of: {
            ...HOUSE_ITEM,
            kind: S({ enum: REGION_SOURCE_KINDS }),
            what: S({ max: 1000 }),
            url: S({ max: 2000 }),
            years: S({ max: 100 }),
            by: S({ enum: ["agent", "hand"] }),
            opened: S({ max: 40 }),
            of: S({ max: 60 }),
            none: { t: "any" },
            gone: S({ max: 40 }),
            failed: { t: "strings" },
            added: S({ max: 40 }),
            ids: { t: "strings" },
            why: S({ max: 500 }),
            off: { t: "object", of: { at: S({ req: true, max: 40 }), by: S({ req: true, enum: HOUSE_ORIGINS }), why: S({ max: 500 }) } },
          },
        },
      },
    },
    archiveOnly: { t: "array", req: true, of: { ...HOUSE_ITEM, archive: S({ req: true, max: 300 }), fond: S({ max: 300 }), signature: S({ max: 200 }), what: S({ max: 1000 }), url: S({ max: 2000 }) } },
    town: { t: "any" },
    text: S({ max: 2000 }),
    done: S({ max: 40 }),
    sensitive: { t: "strings" },
    byUser: { t: "any" },
    // other records of the same house the person joined in the app (A…)
    same: { t: "strings" },
    // the records the person said are not this house (A…), the point left out of outputs, the items shown all the same
    notSameAs: { t: "strings" },
    hideLocation: { t: "any" },
    reveal: { t: "strings" },
    // the story of the house (spec 145 T4): validate.ts checkStory, its facts the house's items and E…
    story: { t: "any" },
  },
  source: {
    kind: S({ req: true, enum: SOURCE_KINDS }),
    title: S({ req: true, max: 300 }),
    recordset: R("recordset"),
    repository: R("repository"),
    input: R("input"),
    locator: S({ max: 300 }),
    folio: S({ max: 100 }),
    image: S({ max: 100 }),
    callNumber: S({ max: 200 }),
    date: S({ date: true }),
    transcript: S(),
    translation: S(),
    language: S(),
    information: S({ req: true, enum: ["primary", "secondary", "unknown"] }),
    form: S({ req: true, enum: ["original", "derivative", "authored"] }),
    url: S(),
    accessed: S(),
    media: { t: "refs", to: "media" },
    clips: { t: "array", of: { media: R("media", true), region: { t: "object", req: true, of: { x: F, y: F, w: F, h: F } } } },
    cited: { t: "object", of: { source: R("source", true), key: S({ req: true, max: 64 }), files: { t: "array", of: { file: S({ req: true, max: 2000 }), media: R("media") } } } },
    read: { t: "object", of: { user: { t: "object", of: { how: S({ req: true, enum: ["hand", "confirm", "earlier"] }), at: S({ req: true }), txt: S({ max: 64 }) } }, declined: { t: "strings" } } },
  },
  repository: {
    name: S({ req: true, max: 200 }),
    country: S(),
    region: S(),
    url: S(),
    terms: S({ max: 1000 }),
    automation: S({ req: true, enum: AUTOMATION }),
  },
  recordset: {
    title: S({ req: true, max: 300 }),
    repository: R("repository"),
    callNumber: S(),
    kinds: { t: "strings", req: true },
    places: { t: "strings", req: true },
    years: S(),
    access: S({ req: true, enum: ACCESS }),
    url: S(),
    images: { t: "number", int: true, min: 1 },
    calibration: { t: "array", req: true, of: { image: { t: "number", req: true, int: true, min: 1 }, page: S({ req: true }) } },
    layout: S({ max: 1000 }),
    duplicates: { t: "object", of: { of: RS("recordset", 1), reason: S({ req: true, max: 1000 }) } },
    imagePages: {
      t: "object",
      of: {
        runs: { t: "array", req: true, min: 1, of: { from: { t: "number", req: true, int: true, min: 1 }, to: { t: "number", req: true, int: true, min: 1 }, at: S({ req: true, max: 2000 }) } },
        images: { t: "number", req: true, int: true, min: 1 },
        page: S({ req: true, max: 2000 }),
        at: S({ req: true, max: 40 }),
        by: S({ req: true, max: 40 }),
        connector: S({ max: 80 }),
      },
    },
    catalog: S({ max: 2000 }),
  },
  place: {
    names: { t: "array", req: true, min: 1, of: { name: S({ req: true }), lang: S(), from: { t: "number", int: true }, to: { t: "number", int: true } } },
    kind: S(),
    coords: { t: "object", of: { lat: { t: "number", req: true, min: -90, max: 90 }, lon: { t: "number", req: true, min: -180, max: 180 } } },
    unlocated: S({ max: 300 }),
    parent: R("place"),
    jurisdictions: {
      t: "array",
      req: true,
      of: {
        kind: S({ req: true, enum: JURISDICTIONS }),
        name: S({ req: true }),
        from: { t: "number", int: true },
        to: { t: "number", int: true },
        repository: R("repository"),
        recordsets: RS("recordset"),
      },
    },
    locating: {
      t: "object",
      of: {
        by: S({ req: true, enum: PLACE_BY }),
        at: S({ req: true }),
        why: S({ max: 1000 }),
        source: { t: "object", of: { title: S({ req: true, max: 300 }), url: S({ max: 2000 }) } },
        verified: S(),
        verifiedWhy: S({ max: 1000 }),
        verifiedSource: { t: "object", of: { title: S({ req: true, max: 300 }), url: S({ max: 2000 }) } },
        checkWhy: S({ max: 1000 }),
        checked: S(),
        needs: S({ max: 300 }),
        context: { t: "number", int: true, min: 0 },
        kept: { t: "object", of: { lat: { t: "number", req: true, min: -90, max: 90 }, lon: { t: "number", req: true, min: -180, max: 180 } } },
        question: { t: "any" },
      },
    },
  },
  search: {
    question: S({ req: true, max: 300 }),
    recordsets: RS("recordset"),
    scope: { t: "object", req: true, of: { years: S(), surnames: { t: "strings" }, places: { t: "strings" }, pages: S() } },
    method: S({ req: true, enum: SEARCH_METHODS }),
    result: S({ req: true, enum: SEARCH_RESULTS }),
    findings: RS("source"),
    task: R("task"),
    by: S({ req: true, enum: ["main", "reader", "user"] }),
  },
  task: {
    level: S({ req: true, enum: TASK_LEVELS }),
    priority: { t: "number", req: true, int: true, min: 1, max: 5 },
    what: S({ req: true, max: 200 }),
    where: { t: "strings", req: true, min: 1 },
    why: S({ req: true, max: 1000 }),
    doneWhen: S({ req: true, max: 500 }),
    subject: RS(TASK_SUBJECT),
    research: R("research"),
    state: S({ req: true, enum: TASK_STATES }),
    parkedUntil: S(),
    parkedFor: S({ max: 40 }),
    postponed: { t: "object", of: { until: S(), since: S({ req: true }), tries: { t: "number", req: true, min: 0, int: true }, recordset: R("recordset", true), images: S({ req: true, max: 400 }), why: S({ req: true, enum: ["held", "stopped"] }), at: { t: "strings" } } },
    putOff: { t: "object", of: { why: S({ req: true, enum: ["browser", "archive"] }), until: S({ req: true }), since: S({ req: true }), tries: { t: "number", req: true, min: 0, int: true }, host: S({ max: 300 }), url: S({ max: 2000 }), on: S(), at: S() } },
    tried: { t: "object", of: { since: S({ req: true }), tries: { t: "number", req: true, min: 1, int: true } } },
    heldFrom: S({ enum: ["waiting"] }),
    waitingOn: S(),
    awaits: { t: "object", of: { recordset: R("recordset", true), images: S({ req: true, max: 200 }), folder: S({ req: true, max: 200 }), again: S({ max: 200 }) } },
    awaitsCheck: { t: "object", of: { url: S({ req: true, max: 2000 }), ask: S({ req: true }) } },
    awaitsPermission: { t: "object", of: { hosts: { t: "strings", req: true, min: 1 }, since: S({ req: true }), title: S({ max: 300 }) } },
    wait: { t: "object", of: { kind: S({ enum: WAIT_KINDS }), to: S({ max: 300 }), note: S({ max: 500 }), url: S({ max: 2000 }), book: R("recordset"), takeBack: { t: "strings" }, human: { t: "any" }, byHand: S({ max: 40 }) } },
    taken: { t: "object", of: { at: S({ req: true }), url: S({ req: true, max: 2000 }), signedAt: S({ req: true }), was: { t: "any" } } },
    sent: { t: "object", of: { at: S({ req: true }), by: S({ req: true }) } },
    splitFrom: R("task"),
    auditFix: { t: "object", of: { at: S({ req: true }), by: S({ req: true }), givenIn: S({ enum: ["app"] }), before: { t: "any" }, made: { t: "strings", req: true }, after: { t: "any" } } },
    auditKept: { t: "object", of: { at: S({ req: true }), by: S({ req: true }), givenIn: S({ enum: ["app"] }), kinds: { t: "strings", req: true }, wait: S({ req: true, max: 64 }) } },
    answers: { t: "array", of: { by: S({ req: true, enum: ["person"] }), asked: S({ req: true }), url: S({ max: 2000 }), check: S({ enum: CHECK_ANSWERS }), answer: S({ max: 500 }), at: S({ req: true }), via: S({ enum: ["terminal", "window"] }), givenIn: S({ enum: ["app"] }), device: { t: "object", of: { id: S({ req: true, max: 40 }), name: S({ max: 200 }) } }, whole: S({ max: 4000 }), takeBack: { t: "object", of: { asked: { t: "strings", req: true }, allowed: { t: "strings", req: true } } }, waited: { t: "object", of: { waitingOn: S(), wait: { t: "any" }, awaits: { t: "any" }, sent: { t: "any" }, at: S({ req: true }), ahead: { t: "any" } } } } },
    files: { t: "array", of: { input: R(["input", "media"], true), by: S({ req: true, max: 100 }), asked: S({ req: true }), at: S({ req: true }) } },
    result: S({ max: 1000 }),
    produced: { t: "strings" },
    origin: S({ req: true }),
    helps: S({ max: 500 }),
    queueAt: { t: "object", of: { do: S({ req: true, enum: ["next", "last"] }), at: S({ req: true }) } },
    droppedBy: S({ enum: ["person"] }),
    houses: { t: "refs", to: "house" },
    asked: S({ max: 40 }),
    lookDo: S({ enum: ["picture"] }),
    lookFind: { t: "any" },
    lookPoint: { t: "object", of: { lat: { t: "number", req: true, min: -90, max: 90 }, lon: { t: "number", req: true, min: -180, max: 180 } } },
    lookLocate: { t: "any" },
    lookAddress: { t: "object", of: { at: S({ req: true, max: 40 }), found: { t: "number", min: 0, max: 1000 }, failed: { t: "any" } } },
    extend: S({ enum: ["past", "future", "both"] }),
    scope: { t: "object", of: { kind: S({ req: true, enum: ["new", "rest", "chosen", "all"] }), sources: { t: "strings" }, people: { t: "any" } } },
    reread: { t: "object", of: { unknown: S({ req: true, max: 12 }), from: { t: "number", req: true, min: 1, max: 9999, int: true }, to: { t: "number", req: true, min: 1, max: 9999, int: true } } },
    refresh: { t: "object", of: { shipped: { t: "strings" }, gone: { t: "strings" }, gaps: { t: "strings" } } },
    retried: { t: "object", of: { at: S({ req: true }), by: S({ req: true, max: 100 }), givenIn: S({ enum: ["app"] }), times: { t: "strings" } } },
    kinds: { t: "strings" },
    proposal: { t: "object", of: { source: R("source", true), text: S({ req: true }), by: S({ req: true, max: 100 }), at: S({ req: true }), why: S({ max: 1000 }), reading: S({ max: 64 }) } },
    instruction: { t: "object", of: { text: S({ req: true, max: 2000 }), materials: RS("input"), from: S({ req: true, enum: ["app", "cli"] }), at: S({ req: true, max: 40 }), by: S({ req: true, max: 100 }) } },
    listWork: S({ enum: ["describe"] }),
    review: {
      t: "object",
      of: {
        at: S({ req: true, max: 40 }),
        changes: { t: "array", req: true, of: { kind: S({ req: true, enum: ["hypothesis", "conflict", "merge", "detach", "duplicate", "proven", "searched", "line"] }), ref: S({ req: true, max: 40 }), at: S({ req: true, max: 40 }), outcome: S({ max: 40 }), title: S({ max: 200 }) } },
        proposal: { t: "object", of: { do: S({ req: true, enum: ["keep", "reword", "drop", "merge", "restore"] }), why: S({ req: true, max: 300 }), text: S({ max: 2000 }), into: S({ max: 40 }), at: S({ req: true, max: 40 }), run: S({ max: 64 }), unsure: { t: "any" } } },
        person: { t: "any" },
      },
    },
    reviewKept: { t: "strings" },
    reviewDone: { t: "object", of: { undo: S({ req: true, max: 64 }), at: S({ req: true, max: 40 }), did: S({ req: true, enum: ["kept", "dropped", "reworded", "merged", "restored", "noted"] }), before: { t: "any" }, by: S({ enum: ["agent"] }), why: S({ max: 300 }), into: S({ max: 40 }), run: S({ max: 64 }), asOf: S({ max: 40 }) } },
    reviewNoted: { t: "array", of: { undo: S({ req: true, max: 64 }), at: S({ req: true, max: 40 }), notes: { t: "strings" }, asOf: S({ max: 40 }) } },
    reviewDropped: { t: "array", of: { kind: S({ req: true, max: 20 }), ref: S({ req: true, max: 40 }), outcome: S({ max: 40 }) } },
    listAdded: { t: "refs", to: "person" },
    // a task handed over (spec 201): what it was before is put back as it was, whatever fields it had
    handed: { t: "object", of: { id: S({ req: true, max: 64 }), on: S({ req: true }), own: { t: "any" }, before: { t: "any" } } },
    handovers: {
      t: "array",
      of: {
        id: S({ req: true, max: 64 }),
        tasks: { t: "refs", to: "task" },
        lead: { t: "ref", to: "task" },
        to: S({ req: true, max: 300 }),
        at: S({ req: true, max: 40 }),
        by: S({ req: true, max: 100 }),
        token: S({ max: 64 }),
        head: S({ max: 64 }),
        sent: { t: "any" },
        schema: { t: "number", int: true, min: 1 },
        pack: S({ max: 64 }),
        hidden: { t: "strings" },
        own: { t: "any" },
        files: { t: "strings" },
        whatOut: { t: "string" },
        fromName: S({ max: 300 }),
        snoozed: S({ max: 40 }),
        dropped: { t: "strings" },
        results: { t: "any" },
        back: { t: "object", of: { at: S({ req: true, max: 40 }), by: S({ req: true, max: 100 }) } },
      },
    },
    undone: {
      t: "object",
      of: {
        at: S({ req: true, max: 40 }),
        by: S({ req: true, max: 100 }),
        givenIn: S({ enum: ["app"] }),
        head: S({ req: true, max: 64 }),
        back: { t: "number", req: true, int: true, min: 0 },
        out: { t: "number", req: true, int: true, min: 0 },
        tasks: { t: "number", req: true, int: true, min: 0 },
      },
    },
  },
  conflict: {
    title: S({ req: true, max: 200 }),
    fact: S({ max: 8 }),
    subject: RS(ANY_SUBJECT, 1),
    // a value may be empty: the user's edit took a title off (decided by side, the title goes)
    claims: { t: "array", req: true, min: 2, of: { source: R("source"), value: S({ max: 500 }), note: S({ max: 500 }), text: S({ max: 500 }) } },
    state: S({ req: true, enum: ["open", "resolved"] }),
    resolution: S({ max: 500 }),
    reasoning: S({ max: 2000 }),
    decidedBy: S({ enum: ["user", "agent"] }),
    decidedIn: S({ enum: ["app"] }),
    decidedVia: { t: "object", of: { id: S({ req: true, max: 40 }), name: S({ max: 200 }) } },
    decidedAt: S(),
    leftToAgent: S(),
    taken: S({ enum: ["user", "research"] }),
  },
  hypothesis: {
    question: S({ req: true, max: 300 }),
    subject: RS(ANY_SUBJECT, 1),
    variants: {
      t: "array",
      req: true,
      min: 2,
      of: {
        label: S({ req: true, max: 20 }),
        claim: S({ req: true, max: 500 }),
        support: { t: "strings", req: true },
        against: { t: "strings", req: true },
        // what the variant would connect (strom hypothesis link): the records it names are references `check` follows
        links: {
          t: "array",
          of: {
            kind: S({ req: true, enum: VARIANT_LINK_KINDS }),
            person: R("person"),
            family: R("family"),
            parents: { t: "refs", to: "person" },
            persons: { t: "refs", to: "person" },
          },
        },
        linked: { t: "refs", to: ["person", "family"] },
      },
    },
    state: S({ req: true, enum: ["open", "decided", "abandoned"] }),
    decision: S({ max: 1000 }),
    chosen: S({ max: 20 }),
    decidedBy: S({ enum: ["user"] }),
    // an agent's decision (hypotheses.decide agent): who; when it was decided; an open one the person left open
    decidedByAgent: S({ max: 100 }),
    decidedAt: S(),
    // the person's decision through the Strom app's link; the decision a later one replaced (the app's _PREV)
    decidedIn: S({ enum: ["app"] }),
    decidedVia: { t: "object", of: { id: S({ req: true, max: 40 }), name: S({ max: 200 }) } },
    previous: {
      t: "object",
      of: { state: S({ req: true, enum: ["decided", "abandoned"] }), chosen: S({ max: 20 }), decision: S({ max: 1000 }), at: S(), by: S({ req: true, enum: ["user", "agent"] }), in: S({ enum: ["app"] }) },
    },
    leftOpen: S(),
    proposal: {
      t: "object",
      of: { variant: S({ max: 20 }), decision: S({ req: true, max: 1000 }), abandon: { t: "any" }, reason: S({ max: 1000 }), by: S({ req: true }), at: S({ req: true }) },
    },
    // a hypothesis of a house (spec 145 T34): the item off the tree, the person of the tree, its check
    house: {
      t: "object",
      of: {
        house: R("house", true),
        item: S({ req: true, max: 12 }),
        name: S({ req: true, max: 300 }),
        to: R("person", true),
        relation: S({ req: true, enum: HOUSE_FAMILY_RELATIONS }),
        basis: S({ req: true, enum: ["surname", "record"] }),
        certainty: S({ req: true, enum: HOUSE_CERTAINTIES }),
        sources: HOUSE_SOURCES,
        check: { t: "object", of: { task: R("task", true), outcome: S({ enum: HOUSE_FAMILY_OUTCOMES }), at: S(), text: S({ max: 1000 }) } },
        aside: { t: "object", of: { person: R("person", true), at: S({ req: true }), task: { t: "object", of: { id: R("task", true), state: S({ req: true, enum: TASK_STATES }) } } } },
        linked: R("person"),
      },
    },
  },
  lesson: {
    scope: S({ req: true, enum: LESSON_SCOPES }),
    target: R(["repository", "recordset", "place"]),
    rule: S({ req: true, max: LESSON_MAX }),
    detail: S({ max: LESSON_DETAIL_MAX }),
  },
  session: {
    task: R("task"),
    research: R("research"),
    state: S({ req: true, enum: ["open", "closed", "interrupted"] }),
    runner: S(),
    worker: S(),
    agent: S(),
    model: S(),
    effort: S(),
    strom: S(),
    from: { t: "any" },
    endedBy: S({ enum: ["user", "run", "chat", "agent"] }),
    unsaved: S({ enum: ["tried", "unopened"] }),
    started: S({ req: true }),
    ended: S(),
    summary: S({ max: 2000 }),
    next: S({ max: 1000 }),
    metrics: { t: "any" },
  },
  input: {
    name: S({ req: true }),
    file: S(),
    text: S(),
    sha: S(),
    size: { t: "number", int: true, min: 0 },
    mime: S(),
    from: S(),
    kind: S({ req: true, enum: INPUT_KINDS }),
    state: S({ req: true, enum: ["new", "processed", "skipped"] }),
    source: R("source"),
    imported: { t: "any" },
    persons: { t: "refs", to: "person" },
    batch: S(),
    path: S({ max: 500 }),
    sorted: { t: "any" },
    declined: { t: "any" },
    declinedHouses: { t: "any" },
    read: { t: "strings" },
    title: S({ max: 200 }),
    date: S({ date: true }),
    hidden: { t: "any" },
    houses: { t: "refs", to: "house" },
    ownResearch: { t: "any" },
    // the frames on a photo (spec 188): checked whole by core/regions.ts when written
    regions: { t: "any" },
    // the agent's proposals that left the list, as it made them (spec 188: the app's Undo)
    regionsProposed: { t: "any" },
    cited: { t: "array", of: { source: R("source", true), file: S({ req: true, max: 2000 }) } },
  },
  media: {
    sha: S({ req: true }),
    file: S({ req: true }),
    mime: S({ req: true }),
    size: { t: "number", req: true, int: true, min: 0 },
    width: { t: "number", int: true, min: 1 },
    height: { t: "number", int: true, min: 1 },
    recordset: R("recordset"),
    image: { t: "number", int: true, min: 0 },
    part: { t: "object", of: { x: F, y: F, w: F, h: F } },
    page: S({ max: 100 }),
    url: S(),
    from: S(),
    fetched: { t: "object", of: { connector: S({ req: true, max: 100 }), book: S({ req: true, max: 300 }), via: S({ enum: ["browser"] }) } },
    accessed: S(),
    renumbered: { t: "array", of: { at: S({ req: true }), from: { t: "number", req: true, int: true, min: 0 }, to: { t: "number", req: true, int: true, min: 0 }, reason: S({ req: true }) } },
  },
};

export interface SpecProblem {
  path: string;
  message: string;
}

export interface RefUse {
  path: string;
  id: string;
  to: RecordType[];
}

function prefixOk(id: string, to: RecordType[], prefixes: Record<string, string>): boolean {
  return to.some((t) => id.startsWith(prefixes[t]!) && /^[A-Z]\d{4,}$/.test(id));
}

/** Validate fields against a spec; collect references for `check`. */
export function checkFields(
  value: Record<string, unknown>,
  spec: Record<string, Spec>,
  prefixes: Record<string, string>,
  path: string,
  out: SpecProblem[],
  refs: RefUse[],
): void {
  for (const [key, rule] of Object.entries(spec)) {
    const v = value[key];
    const p = path ? `${path}.${key}` : key;
    if (v === undefined || v === null) {
      if ("req" in rule && rule.req) out.push({ path: p, message: "is required" });
      continue;
    }
    switch (rule.t) {
      case "any":
        break;
      case "string":
        if (typeof v !== "string") out.push({ path: p, message: "must be text" });
        else {
          if (rule.req && v.trim() === "") out.push({ path: p, message: "must not be empty" });
          if (rule.enum && !rule.enum.includes(v)) out.push({ path: p, message: `must be one of ${rule.enum.join(", ")}` });
          if (rule.max && [...v].length > rule.max) out.push({ path: p, message: `is longer than ${rule.max} characters` });
          if (rule.date && normalizeDate(v) !== v) out.push({ path: p, message: `"${v}" is not a normalized GEDCOM date` });
        }
        break;
      case "number":
        if (typeof v !== "number" || Number.isNaN(v)) out.push({ path: p, message: "must be a number" });
        else {
          if (rule.int && !Number.isInteger(v)) out.push({ path: p, message: "must be a whole number" });
          if (rule.min !== undefined && v < rule.min) out.push({ path: p, message: `must be at least ${rule.min}` });
          if (rule.max !== undefined && v > rule.max) out.push({ path: p, message: `must be at most ${rule.max}` });
        }
        break;
      case "ref": {
        const to = Array.isArray(rule.to) ? rule.to : [rule.to];
        if (typeof v !== "string" || !prefixOk(v, to, prefixes)) out.push({ path: p, message: `must be a ${to.join("/")} ID` });
        else refs.push({ path: p, id: v, to });
        break;
      }
      case "refs": {
        const to = Array.isArray(rule.to) ? rule.to : [rule.to];
        if (!Array.isArray(v)) out.push({ path: p, message: "must be a list of IDs" });
        else {
          if (rule.min && v.length < rule.min) out.push({ path: p, message: `needs at least ${rule.min}` });
          v.forEach((id, i) => {
            if (typeof id !== "string" || !prefixOk(id, to, prefixes)) out.push({ path: `${p}[${i}]`, message: `must be a ${to.join("/")} ID` });
            else refs.push({ path: `${p}[${i}]`, id, to });
          });
        }
        break;
      }
      case "strings":
        if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) out.push({ path: p, message: "must be a list of texts" });
        else if (rule.min && v.length < rule.min) out.push({ path: p, message: `needs at least ${rule.min}` });
        break;
      case "array":
        if (!Array.isArray(v)) out.push({ path: p, message: "must be a list" });
        else {
          if (rule.min && v.length < rule.min) out.push({ path: p, message: `needs at least ${rule.min}` });
          v.forEach((item, i) => {
            if (item === null || typeof item !== "object") out.push({ path: `${p}[${i}]`, message: "must be an object" });
            else checkFields(item as Record<string, unknown>, rule.of, prefixes, `${p}[${i}]`, out, refs);
          });
        }
        break;
      case "object":
        if (typeof v !== "object" || Array.isArray(v)) out.push({ path: p, message: "must be an object" });
        else checkFields(v as Record<string, unknown>, rule.of, prefixes, p, out, refs);
        break;
    }
  }
}
