// GEDCOM 5.5.1 export — the automated output of a research.
//
// Written to the Strom import contract (docs/GEDCOM-IMPORT.md of the Strom app) and
// generalised from an earlier research exporter:
// - every fact under its own standard tag where readers look for it; value
//   tags (OCCU, RELI, TITL, NATI) carry the fact on the tag line; family-only
//   tags stay on FAM;
// - of several facts of one kind the best-supported comes first — readers
//   take the first BIRT as the birth;
// - QUAY is the quality of each citation's evidence (5.5.1), not the
//   certainty of the conclusion; leads and possible facts say so in a note;
// - REFN carries our ID so a round trip through the Strom app is matched
//   without guessing.
//
// Two files from the same evidence, for two readers:
// - "standard": plain GEDCOM 5.5.1 for any program — no extension tags,
//   associations on the individual (ASSO), the words of a record as citation
//   DATA/TEXT, a story as a note;
// - "strom": shaped to what the Strom app reads (agreed with it; its
//   docs/GEDCOM-IMPORT.md): _WITN, _FREL/_MREL, _STORY, the transcript as the
//   source's TEXT, one source per entry with one PAGE (Strom keeps the first PAGE
//   of a source; where in the entry a fact was read is the citation's DATA TEXT), and —
//   in an export with images only — the entry cut out of its scan as the
//   source's OBJE (_STROM_KIND excerpt, a data URL in FILE). For a Strom
//   older than STROM_READS_TAGS, AGE, CAUS, ADDR and _FREL/_MREL are also said
//   in notes.

import { GedWriter, linesText, clipChars, lineValue } from "./lines.ts";
import { labels, RELA, type LabelKey } from "./labels.ts";
import { noteWhole } from "../core/model.ts";
import type { ChildRelation, Citation, Conflict, Event, Family, Hypothesis, HypothesisVariant, Input, Media, Name, Participant, Person, Place, RecordSet, Repository, Search, Source, Story, Task, ValueOrigin } from "../core/model.ts";
import { agentDecided, changeKeeps, linkInTree, pickableInApp, recordedLinks, reopenBlock } from "../core/hypolinks.ts";
import { birthEvent, bothSurnames, claimText, conflictTitle, coupleSides, currentName, displayName, familySides, formatName, gedcomTitledName, noName, preferredOrder, primaryName, relationTo, shownName } from "../core/people.ts";
import { foldText } from "../core/text.ts";
import { kindOfLabel } from "../core/labelkind.ts";
import { relaForApp } from "../core/roles.ts";
import { dateYears } from "../core/gdate.ts";
import { humanAge, isGedcomAge, normalizeAge } from "../core/age.ts";
import { orderCitations, quayAt, sourceEvents, type OrderOf } from "../core/citeorder.ts";
import { VERSION, type Tree } from "../core/tree.ts";
import { dataUrl, turned, type Excerpt, type ExcerptOmitted } from "../core/excerpt.ts";
import { scanPages } from "../core/imagepages.ts";
import { composedPage, sourceCallNumber, sourceImage, treePointer } from "../core/sourcefields.ts";
import { IMAGE_MIME, IMAGE_REF } from "../core/liveimages.ts";
import type { TreeMediaItem, TreeMediaPlaces } from "../core/treemedia.ts";
import { numbersOnly } from "../core/streets.ts";
import { factRef, nameRef, sexRef } from "../core/origin.ts";
import { familiesInOrder, marriagesOf, namesInOrder } from "../core/married.ts";
import { proposalKind } from "../core/proposals.ts";
import { otherNames, recordIndex } from "../core/placeid.ts";
import { branchJoined, kinship, mainPerson } from "../core/kin.ts";
import { hypothesisPeople } from "../core/directions.ts";
import * as git from "../core/git.ts";
import { treeEdges, type Edge, type Island } from "../core/edge.ts";
import type { TracePerson } from "../core/extendedcut.ts";
import type { TableMarks, TableWait } from "../core/tablemarks.ts";
import { readersOf } from "../core/review.ts";
import { confirmedOn, factMark, localDayOf, markOf, nameMark } from "../core/readers.ts";
import type { HandedFrom, HandedValues } from "../core/handedfrom.ts";
import { nameEid } from "../core/namestatus.ts";
import { chosenValue, reasonWords, sentOfSide, sexRaw, sideEffect, sideText, sidesOf } from "../core/conflicts.ts";
import { settledClaim } from "../core/labels.ts";
import { humanTask } from "../cli/human.ts";
import { parseYears } from "../core/years.ts";
import { sourcesNamed, storySources } from "../core/storykeep.ts";
import { deletedSource } from "../core/sourceretract.ts";
import { writeHouses, type HouseOut } from "../core/housesync.ts";
import { cropFor, readAppCrops, writeAppRecords, writeAppRecordsHead, writeCrop, type AppRecordsOut } from "../core/apprecords.ts";
import { idOrder } from "../core/idorder.ts";

export const GED_PROFILES = ["standard", "strom"] as const;
export type GedProfile = (typeof GED_PROFILES)[number];

/**
 * The first Strom version that reads AGE, CAUS, ADDR, _FREL/_MREL and more source notes itself (each NOTE, REPO >
 * CALN, the transcript as TEXT): 3.0.0 — found 2026-10-02, when the notes repeating them showed every cause and age
 * twice. An app of unknown version is taken for today's: every app that opens a research reads them.
 */
export const STROM_READS_TAGS: string | undefined = "3.0.0";

/**
 * The first Strom version that reads a source's REFN, the citation's DATA DATE and the excerpts of entries.
 * An app of unknown version is taken for today's (stromapp.info serves the latest; an older one only lists
 * the tags it leaves out, nothing is lost).
 */
export const STROM_READS_EXCERPTS: string | undefined = "3.1.0";

/** Does this Strom read the standard tags, so the notes repeating them can go? `unknown`: the answer for an app of unknown version. */
export function stromReadsTags(version: string | undefined, from: string | undefined = STROM_READS_TAGS, unknown = false): boolean {
  if (!from) return false;
  if (!version) return unknown;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(from)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/** What the app is given of a record of the material: its bytes by reference (their hash) or in the file (a data URL). */
export type AppMediaFile = { ref: string; mime: string; bytes: number; width?: number; height?: number } | { data: string; mime: string };

/** FORM of a file the app sends: its type's second part (jpeg, png, pdf …), else its name's extension. */
function formOfFile(mime: string | undefined, name: string): string | undefined {
  const sub = mime?.split("/")[1]?.toLowerCase();
  if (sub && mime !== "application/octet-stream") return sub === "svg+xml" ? "svg" : sub;
  const ext = /\.([\p{L}\p{N}]{1,8})$/u.exec(name)?.[1]?.toLowerCase();
  return ext === "jpg" ? "jpeg" : ext;
}

export interface ExportOptions {
  /** Who reads the file: any program (standard, the default) or the Strom app. */
  for?: GedProfile;
  /** The Strom version the file is for (the "strom" profile). */
  stromVersion?: string | undefined;
  /** Only these persons (and families among them); default everyone. */
  persons?: Set<string>;
  /** The person the file opens on (its first INDI), instead of the tree's main person: a person's family tree (spec 093 K2.3). */
  main?: string;
  /** Tied to nothing of the research (a person's family tree, spec 093 K2.4): no _STROM_TREE, _STROM_HEAD, _STROM_LINKS, _STROM_ASOF. */
  untied?: boolean;
  /**
   * The living a protected file keeps to their name (spec 151): never named nor pointed at in another's record — a
   * witness or godparent of theirs left out of the event, a stepchild of theirs out of the family's note.
   */
  hidden?: Set<string>;
  /** These removed (retracted) persons too — a sync compares an older copy's edits of a removed person with them as they are now. */
  removed?: Set<string>;
  /** The Strom profile with images: the entry cut out of its scan, for each source that has clips. */
  excerpts?: (s: Source) => Excerpt[];
  /** The Strom profile: the commit of the research the file is of (default: the tree's HEAD) — what strom sync compares a returning tree with. */
  head?: string;
  /** In memory only (strom sync), never in a file: each fact's ID under it (2 _EID E0001). */
  ids?: boolean;
  /** The Strom profile, for an app that opens strom-research:// links (appOpensLinks): each excerpt's mark (2 _STROM_CLIP). */
  clips?: boolean;
  /** …and the links this computer takes (1 _STROM_LINKS send excerpt) — only in the GEDCOM the bridge serves, never in a file. */
  links?: string[];
  /** …and their scheme when it is not strom-research (a second installation's: 2 _SCHEME strom-research-beta). */
  linkScheme?: string;
  /**
   * The Strom profile, for an app that shows what the research knows of a person (appOpensLinks): its open and
   * decided conflicts, open hypotheses, what was searched for them (_STROM_CONFLICT, _STROM_HYPO, _STROM_SEARCHED)
   * and as of when (1 _STROM_ASOF). The app never sends them back: the research is where they live.
   */
  research?: boolean;
  /**
   * …and, for an app that shows where the tree ends (appShowsEdges), what the research knows there: per person above
   * whom the tree does not go on, why and what comes next (_STROM_EDGE), per person of a family nothing links to the
   * tree, the hypotheses that would join it (_STROM_ISLAND) — core/edge.ts. Of the research at the time of the file.
   */
  edges?: boolean;
  /**
   * …and, for an app that shows it (appShowsStoryDrafts), the new version of a story the user approved, waiting for
   * them beside it (2 _DRAFT under _STORY): the approved one stays the story until they decide.
   */
  storyDrafts?: boolean;
  /**
   * The research's trace of an extended person's family tree (spec 163 U2, core/extendedcut.ts), per person: the
   * notes (any program) and, in the Strom profile, the marks of the joins (_STROM_EDGE, _STROM_ISLAND) — nothing else
   * of the research's work. The file is tied to nothing of the research (untied).
   */
  trace?: Map<string, TracePerson>;
  /**
   * For a Strom app that reads titles (APP_READS_TITLES): a name with a title spells its parts out under its NAME line
   * (NPFX, GIVN, SURN, NSFX). The line says the title for every reader; the standard file always spells them out.
   */
  titles?: boolean;
  /** For a Strom app that keeps a couple's events (APP_SHOWS_COUPLE_EVENTS): their residence as RESI under FAM. */
  coupleResi?: boolean;
  /** For a Strom app that shows who read a source (APP_SHOWS_SOURCE_READS): _STROM_READ, and _STROM_VERIFIED on the app's. */
  sourceReads?: boolean;
  /**
   * …and, for an app that confirms a transcript (appConfirmsTranscripts), under _STROM_READ the mark of each wording
   * (2 _TXT, none on a source taken out) and the day the user confirmed it while that holds (2 _CONF).
   */
  confirms?: boolean;
  /** For a Strom app that keeps parents who are no couple (APP_KNOWS_NO_COUPLE): _STROM_NO_COUPLE on such a family. */
  noCouple?: boolean;
  /** The user's order of a person's marriages by hand (spec 152): `1 _STROM_FAMS_ORDER MANUAL` — the Strom file, an app that keeps it (APP_KNOWS_FAMS_ORDER). */
  marriageOrder?: boolean;
  /**
   * What the person said of the houses (spec 170 K1.1): `0 @Hn@ _HOUSE` records — the Strom file, an app that reads them
   * (APP_READS_HOUSES); `more`: _NOTSAME, _LOC, _HIDE_LOC, _REVEAL too (APP_READS_HOUSE_MORE).
   */
  houses?: HouseOut;
  /**
   * What only the Strom app keeps of its tree (spec 168 U2, core/apprecords.ts): its lists, views of the table and — with
   * its files (appMedia), `crops` — each portrait's crop, as it sent them. Only the whole tree to an app that reads them
   * (APP_READS_APP_RECORDS); never for other programs, a protected file or a part of the tree.
   */
  appRecords?: AppRecordsOut;
  /** The Strom profile, an app that shows it (APP_SHOWS_FACT_STATUS): how sure each fact is as 2 _STROM_STATUS, not as a note. */
  factStatus?: boolean;
  /**
   * The Strom profile, for an app that reads how sure a name is (APP_READS_NAME_STATUS, spec 066 P5): under each NAME
   * with a status and a citation `2 _STROM_STATUS` (with factStatus); under the name of the person's identity, with
   * verify, `2 _STROM_EID P….N` (`3 _TXT`: core/readers.ts nameMark), `2 _STROM_CONFIRMED <day>`, `2 _STROM_VERIFY`
   * (verify's entry under the name's id, core/namestatus.ts nameEid) and `2 _STROM_CHECKED` — after its SOUR and
   * _STROM_ORIGIN, as a fact's.
   */
  nameStatus?: boolean;
  /** For a Strom app that knows an archive (APP_KNOWS_ARCHIVE): 1 _STROM_MODE archive in the header. */
  archive?: boolean;
  /**
   * For a Strom app that turns an excerpt itself (APP_TURNS_EXCERPTS): one cut from a picture on its side as it lies,
   * with 2 _STROM_ORIENT. Anything else gets it turned already, without the tag (an older app would show it lying).
   */
  turnsExcerpts?: boolean;
  /**
   * The bridge's file with the images by reference (GET /tree.ged?images=ref, spec 071): each excerpt kept by the
   * SHA-256 of its JPEG's bytes (the callback keeps it and says its hash), named in 2 FILE strom-image:<sha256> with
   * 3 _MIME, _WIDTH, _HEIGHT (its pixels as the bytes have them) and _BYTES, never the data URL. A file that leaves the
   * computer never has it.
   */
  imageRef?: (jpeg: Uint8Array) => string;
  /**
   * The Strom profile, for an app that asks for the files of its tree (GET /tree.ged?media=app, spec 108): each record
   * of the material in the tree an OBJE at each of its places, as the app sent it — its working copy by reference
   * (2 FILE strom-image:<sha256> with 3 _MIME, _WIDTH, _HEIGHT, _BYTES) or in the file (a data URL), else its name alone
   * (originalOnly); _STROM_SHA, _STROM_ORIENT, TITL/_STROM_NAME, 3 TYPE, _DATE, NOTE, _STROM_KIND photo of a portrait.
   */
  appMedia?: { places: TreeMediaPlaces; fileOf: (rec: Input) => AppMediaFile | undefined };
  /**
   * The Strom profile, for an app that shows what a hypothesis would connect (APP_SHOWS_HYPOTHESIS_LINKS): under each
   * open hypothesis (_STROM_HYPO) its variants (2 _VAR) with their claim, links and sources, and where the tree ends
   * the parents a variant names but nobody linked (2 _END named).
   */
  hypothesisLinks?: boolean;
  /**
   * The Strom profile, for an app that shows who decided a hypothesis (APP_SHOWS_HYPOTHESIS_DECIDER): under a decided or
   * abandoned _STROM_HYPO, 2 _BY agent (an agent's decision only), 2 DECI and 2 _AT (the day on this computer's calendar); an agent's
   * decision sent always.
   */
  hypothesisDecider?: boolean;
  /**
   * The Strom profile, for an app that decides a hypothesis by a pick (APP_DECIDES_HYPOTHESES, spec 074): 2 _BY app,
   * 2 _PICK Y, 2 _PREV, 2 _REOPEN no, 2 _PROP, 2 _LEFT under each _STROM_HYPO and 3 _AGAINST, 3 _PEOPLE under each
   * of its 2 _VAR. agent: an agent works on this research — false in an archive, which says nothing of an agent (no
   * 2 _PROP, no _BY agent).
   */
  hypothesisPick?: { agent: boolean };
  /**
   * The Strom profile, for an app that decides a conflict of the user's edit by side (APP_DECIDES_CONFLICTS): under an
   * open one it may, 2 _STROM_TAKE Y; under each of its values the side (3 _STROM_SIDE user|research), the value empty
   * when the side's is (a title taken off), a sex also as 3 _STROM_RAW M|F|U.
   */
  conflictSides?: boolean;
  /**
   * With conflictSides, for an app that decides a child's parents and a person removed itself (APP_DECIDES_HERE, spec
   * 174 U3): an open conflict of a child's parents (FAMC) by side too, 2 _STROM_TAKE Y and 2 _STROM_CHILD @P…@ under
   * it, under each of its values 3 _STROM_FAM @F…@ (the research's family of the child; the user's parents' family when
   * the research has one) and 3 _STROM_PARENT @P…@ per parent; under each value of an open conflict of a person removed
   * on one side (PERSON) 3 _STROM_EFFECT keep|remove (what taking it does to the person) and, on the side that removes
   * them naming the earlier send, 3 _STROM_SENT I…. Pointers only to records in the file.
   */
  decideHere?: boolean;
  /**
   * The Strom profile, for an app that decides a conflict between sources itself (APP_DECIDES_CLAIMS, spec 177): under
   * the DECI of each decided conflict 3 _STROM_WHY (the reason in the person's words, without "(the user's decision)"),
   * 3 _BY terminal | app | device | agent (none for a decision of an older strom that kept no one; never agent where
   * `agent` is false: an archive), 3 _STROM_DEVICE <name> (decided on a device) and 3 _AT YYYY-MM-DD (the day on this computer's calendar).
   */
  decideClaims?: { agent: boolean };
  /**
   * The Strom profile, for an app that opens a reading of a document from its source (APP_SHOWS_READINGS): a source
   * made of a reading confirmed in the app carries 1 _STROM_READING D… with 2 _STROM_ENTRY e….
   */
  readings?: boolean;
  /**
   * The Strom profile, for an app that reads a source again from its original (appReadsSourcesAgain): whether a source
   * can be read again here (core/sourceread.ts readsAgain), as 1 _STROM_ORIG Y. Never given in an archive.
   */
  original?: (s: Source) => boolean;
  /**
   * The Strom profile, for an app that says why a source has no image and asks the research for it
   * (APP_SHOWS_OMITTED_IMAGES): a source whose excerpts the file leaves out, though the research has them, carries
   * 1 _STROM_IMG_OMITTED <why> with 2 _STROM_CLIP <mark> for each of them (planExcerpts().omitted).
   */
  omitted?: (s: Source) => ExcerptOmitted | undefined;
  /**
   * The Strom profile, for an app that carries them over (APP_READS_SURNAME_GROUPS): the person's groups of a surname's
   * forms and the suggestions they rejected (core/surnames.ts), in the header as the Strom app writes them —
   * 1 NOTE Strom surname-variant groups / 1 NOTE Strom surname-variant rejections, 2 CONT a group (its forms apart by
   * " | "), a long one on in 3 CONC. Both always, empty too (no 2 CONT: none).
   */
  surnameGroups?: { groups: string[][]; rejected: string[][] };
  /**
   * The Strom profile, for an app that keeps them (APP_READS_LINES): the bounds of a lineage the person set
   * (core/lineages.ts) — 1 _STROM_LINE FOUNDER|NOCARRY on each person who has one (after SEX), and 1 _STROM_LINES Y in
   * the header always, no person with one too (the file says them all: none is none).
   */
  lines?: Map<string, "FOUNDER" | "NOCARRY">;
  /**
   * The Strom profile, for an app that keeps them (APP_READS_LINE_NAMES): the names of lineages given by hand
   * (core/lineages.ts) — 1 _STROM_LINE_NAME on each person who has one, 1 _STROM_LINE_NAMES Y in the header always.
   */
  lineNames?: Map<string, string>;
  /**
   * The Strom profile, for an app that reads them (APP_READS_PLACE_RECORDS): under each PLAC of a fact that belongs to
   * a place record of the research (one of its names, any accent; a street by its town) 3 _STROM_PLACE @L…@, and each
   * record something points to (a PLAC, another's _STROM_IN) as 0 @L…@ _STROM_PLACE — its names (the first today's,
   * 2 LANG, 2 DATE FROM/TO, after it 2 TYPE form|alt when known), MAP, _STROM_JUR, _STROM_IN, who put it on the map and when, why, from what, verified, or not
   * located and what would decide it. The app never sends them back as edits: the research is where they live.
   */
  placeRecords?: boolean;
  /**
   * The Strom profile, for an app that shows them (APP_SHOWS_ORIGIN, spec 066 U3): where each value came from —
   * `2 _STROM_ORIGIN import <key> [DATE PLAC VAL] | user | tree | research` under each fact, `2 _STROM_ORIGIN … [GIVN SURN]`
   * under each NAME, `1 _STROM_SEX_ORIGIN …` on a person of a known sex; the family tree's value an agent changed on a
   * record as one `_STROM_WAS <value>` for each part changed, with `_STROM_IMPORT <key>`, its `_PART` and `_REF` (the
   * opaque key the bridge's POST /facts/revert takes back); each import the file names in the header (`1 _STROM_IMPORT <key>` with
   * `2 SOUR`, `VERS`, `DATE`, `_AT`, `FILE`, `_SHA`); `2 _STROM_KIND import|user` under the conflict of a proposal.
   */
  origins?: boolean;
  /**
   * The bridge's /tree.ged alone, for an app that shows it (APP_SHOWS_HANDOVER, spec 201 V3): whom a fact, a name, a
   * source or a search came from — `_STROM_FROM <name>` with `_RESULT <n>` and `_TASK T…` under it. The name of a living
   * helper: never given for a file that leaves the research.
   */
  handed?: HandedValues;
  /**
   * The Strom profile, for an app that shows them (APP_SHOWS_VERIFY, spec 065): under each fact of a person and of a
   * family its ID (`2 _STROM_EID E…`, right after the fact's line — what the bridge's POST /verify and /facts/confirm
   * take — with `3 _TXT <mark>`, the mark of what the fact says, core/readers.ts factMark: POST /facts/confirm takes
   * it back and refuses a value changed since), the user's confirmation against the scan (`2 _STROM_CONFIRMED <day>`), how it waits for its verification
   * (`2 _STROM_VERIFY wait|asked|images|permission`, `3 _POS n` for wait|asked: its task's place in the queue) and the
   * last verification by an agent (`2 _STROM_CHECKED proven|kept` with `3 DATE`, `3 _WHY <the reason>` for kept and
   * `3 _READERS 2` where another model than the one that read it agreed). The map: how the facts wait
   * (core/verify.ts verifyMarks; empty in an archive). The app never sends them back as edits: strom sync passes them.
   */
  verify?: ReadonlyMap<string, { state: string; pos?: number }>;
  /**
   * The Strom profile, for an app that reads a source's location field by field (APP_READS_SOURCE_FIELDS, spec 075):
   * after its PAGE (composed of them, readable by any program) 1 _STROM_FOLIO, 1 _STROM_IMAGE (also one only its
   * registered images give) and 1 _STROM_LOCATOR (the rest), each where it has one.
   */
  sourceFields?: boolean;
  /**
   * The Strom profile, for an app that reads the main citation (APP_READS_MAIN_CITATION, spec 095): `_STROM_MAIN Y`
   * under the user's main citation of a fact (first in the order in every file anyway) and the events a record records
   * (`1 DATA / 2 EVEN`) on its source — the file for other programs has them always (GEDCOM 5.5.1 EVENTS_RECORDED).
   */
  mainCitations?: boolean;
  /**
   * The Strom profile, for an app that shows the research in its table (APP_SHOWS_RESEARCH_TABLE; core/tablemarks.ts):
   * in the header `1 _STROM_DIRECTIONS Y` (the file says the lines, all of them) with `1 _STROM_DIRECTION G…` per line
   * (`2 NAME`, `2 TYPE ancestors|descendants|person|question`, `2 _FOCUS P…`, `2 STAT active|paused|done`) and
   * `1 _STROM_BRANCH B-P…` per branch off the lines (`2 _VIA P…` with `3 TYPE sibling|partner|child|parent|other`,
   * `2 _NEAREST G…`, `2 _DIRECTION G…` when the person added it to a line, `2 _MODE` the person's own choice); under
   * each person `1 _STROM_DIRECTION [G…]` per place among the lines (`2 TYPE line|partner|branch|island`, `2 _BRANCH
   * B-P…`; a person outside them all has none), `1 _STROM_WAIT T…` per waiting task about them (`2 TYPE` the kind of
   * wait, `2 TITL` the task, `2 _ON` what it waits for, `2 _GROUP` where it is handled with `3 TYPE` and `3 _KEY` and
   * `3 _URL`, `2 STAT todo|sent`, `2 _SENT <when>`, `2 _PRIO n`) and `1 _STROM_ADDED <when, UTC to the second>` on a
   * person the research added. The app never sends them back as edits: strom sync passes them.
   */
  table?: TableMarks;
}

/** The header notes of the Strom app with the groups of a surname's forms and the suggestions rejected (its ged-exporter). */
export const SURNAME_GROUPS_MARK = "Strom surname-variant groups";
export const SURNAME_REJECTIONS_MARK = "Strom surname-variant rejections";

export interface ExportResult {
  text: string;
  stats: { persons: number; families: number; sources: number; repositories: number; events: number; skipped: number };
}

/** A source named by its ID in a text of any script (never \b, which knows only ASCII letters): as namesId. */
const SOURCE_ID = /(?<![\p{L}\p{M}\p{N}])S\d{4,}(?![\p{L}\p{M}\p{N}])/gu;

/** Whose IDs a person's REFN carries: a tree coming back is matched by them (strom sync, the Strom app). */
export const REFN_TYPE = "strom-research";

/** Tags whose value IS the fact and rides on the tag line. */
const VALUE_TAGS = new Set(["OCCU", "RELI", "TITL", "NATI"]);

/** Tags the Strom importer reads on INDI (contract, "Events" + note tags). */
const INDI_TAGS = new Set([
  "BIRT", "DEAT", "BAPM", "CHR", "CHRA", "CONF", "FCOM", "BARM", "BASM", "ORDN", "EDUC", "GRAD", "OCCU", "RESI",
  "EMIG", "IMMI", "NATU", "RELI", "TITL", "NATI", "ADOP", "WILL", "PROB", "BURI", "CREM", "CENS", "EVEN", "RETI",
]);
/** Tags read on FAM (RESI is standard on FAM but Strom does not read it yet: see famTag). */
const FAM_TAGS = new Set(["MARR", "DIV", "MARB", "MARC", "MARL", "MARS", "ANUL", "DIVF", "ENGA", "CENS", "EVEN"]);
/** Our kinds with no standard tag of their own: exported as EVEN + TYPE. */
const AS_EVEN: Record<string, LabelKey> = { MILI: "MILI" };
/** Events that may carry "Y" when nothing else is known about them (5.5.1). */
const Y_TAGS = new Set(["BIRT", "CHR", "DEAT", "BURI", "CREM", "ADOP", "BAPM", "CHRA", "CONF", "FCOM", "ORDN", "NATU", "EMIG", "IMMI", "CENS", "PROB", "WILL", "GRAD", "RETI", "MARR", "DIV", "ANUL", "ENGA", "MARB", "MARC", "MARL", "MARS", "DIVF"]);

/**
 * The words of the records cited, each once (K052: a record cited twice put the same "Zápis: „…“" twice into one note);
 * the same words compared as they read, with their spaces and form evened out.
 */
export function quotesOnce(quotes: (string | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const q of quotes) {
    const key = q?.normalize("NFC").replace(/\s+/g, " ").trim();
    if (!q || !key || seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

/** _FREL/_MREL values (Legacy, RootsMagic, FTM). */
const FREL: Record<ChildRelation, string> = { birth: "Natural", adopted: "Adopted", step: "Step", foster: "Foster", unknown: "Unknown" };

/**
 * A name of no given name with the surname Unknown, any case ("? /Unknown/"): the Strom app's old way of writing a person
 * of no name and no surname looks the same — the file says its parts (GIVN, SURN), so the surname is read as one.
 */
const unknownSurname = (n: Name) => noName(n.given) && foldText(n.surname) === "unknown";

/** GEDCOM NAME TYPE for our kinds of name ("religious" is a user-defined type). */
const NAME_TYPE: Record<NonNullable<Name["kind"]>, string> = { birth: "birth", married: "married", alias: "aka", religious: "religious" };

/** A fact the GEDCOM writes: never a retracted or disproven one. */
export function factWritten(e: Event): boolean {
  return !(e.retracted || e.status === "retracted" || e.status === "disproven");
}

/** The families the GEDCOM writes: none removed, their partners and children among the persons written, more than `min` of them. */
function familiesWritten(tree: Tree, personIds: Set<string>, min: number): Family[] {
  return tree
    .list<Family>("family")
    .filter((f) => !f.retracted)
    .map((f) => ({ ...f, partners: f.partners.filter((p) => personIds.has(p)), children: f.children.filter((c) => personIds.has(c.person)) }))
    .filter((f) => f.partners.length + f.children.length > min);
}

/**
 * The places of the facts exactly as the GEDCOM writes them (`2 PLAC` under a fact of a person or a family, the whole
 * tree: every person not removed) — each with the years its facts give. One reading for the export and for the history
 * at the places of the tree (core/pastevents.ts): the key the Strom app pairs its places by.
 */
export function factPlaces(tree: Tree): Map<string, number[]> {
  const persons = tree.list<Person>("person").filter((p) => !p.retracted);
  const out = new Map<string, number[]>();
  const add = (e: Event) => {
    if (!factWritten(e) || !e.place) return;
    const key = lineValue(e.place);
    if (!key) return;
    const years = out.get(key) ?? [];
    if (e.date) years.push(...dateYears(e.date));
    out.set(key, years);
  };
  for (const p of persons) for (const e of p.events) add(e);
  for (const f of familiesWritten(tree, new Set(persons.map((p) => p.id)), 0)) for (const e of f.events) add(e);
  return out;
}

/** The GEDCOM's words for the parts of a fact and of a name (the Strom file's `_STROM_ORIGIN`, `_PART`). */
const FACT_PART_TAGS: Record<"date" | "place" | "value", string> = { date: "DATE", place: "PLAC", value: "VAL" };
const NAME_PART_TAGS: Record<"given" | "surname", string> = { given: "GIVN", surname: "SURN" };

export function exportGedcom(tree: Tree, opts: ExportOptions = {}): ExportResult {
  const { lines, stats } = exportLines(tree, opts);
  return { text: linesText(lines), stats };
}

/**
 * The same, line by line (none holds a line break): the tree for the Strom app with its images is a text of hundreds of
 * megabytes, checked and written so without one text made of it (commands/output.ts writeTreeGed).
 */
export function exportLines(tree: Tree, opts: ExportOptions = {}): { lines: string[]; stats: ExportResult["stats"] } {
  const lang = tree.config.lang;
  const L = labels(lang);
  const w = new GedWriter();
  const stats = { persons: 0, families: 0, sources: 0, repositories: 0, events: 0, skipped: 0 };
  const strict = (opts.for ?? "standard") === "standard";
  // Strom profile: say in notes what the Strom app does not read from the tags yet.
  const repeat = !strict && !stromReadsTags(opts.stromVersion, STROM_READS_TAGS, true);
  // The entry's own identity and date: any program; Strom from the version that reads them (unknown: today's), and
  // always when the file carries images of entries.
  const carries = !!opts.excerpts && tree.list<Source>("source").some((s) => !s.retracted && opts.excerpts!(s).length > 0);
  const entries = strict || carries || stromReadsTags(opts.stromVersion, STROM_READS_EXCERPTS, true);

  const everyone = tree.list<Person>("person");
  const personById = new Map(everyone.map((p) => [p.id, p]));
  const eventById = new Map<string, Event>([...everyone, ...tree.list<Family>("family")].flatMap((r) => r.events.map((e) => [e.id, e] as const)));
  const persons = everyone.filter((p) => (!p.retracted || !!opts.removed?.has(p.id)) && (!opts.persons || opts.persons.has(p.id)));
  // The main person first: programs (the Strom app too) open on the first person of a file.
  const main = opts.main ?? mainPerson(tree);
  const at = persons.findIndex((p) => p.id === main);
  if (at > 0) persons.unshift(...persons.splice(at, 1));
  const personIds = new Set(persons.map((p) => p.id));
  const families = familiesWritten(tree, personIds, opts.persons ? 1 : 0);
  const familyIds = new Set(families.map((f) => f.id));
  // The Strom app gets no source of a sync ("edits in the Strom app"): its own tree cited back at it, one more each send,
  // cluttering its list of sources — the facts it alone stands for are leads (a note says so). Other programs get it.
  const syncs = strict ? new Set<string>() : new Set(tree.list<Input & { sync?: unknown }>("input").filter((i) => i.sync).map((i) => i.id));
  const sources = tree.list<Source>("source").filter((s) => !s.retracted && !(s.input && syncs.has(s.input)));
  const sourceById = new Map(sources.map((s) => [s.id, s]));
  const repos = tree.list<Repository>("repository");
  const recordsets = new Map(tree.list<RecordSet>("recordset").map((b) => [b.id, b]));
  // the page of a scan in the archive: an image's own, never its book's address where strom knows the image's (1221)
  const scans = scanPages(tree);

  // xrefs: our IDs are already unique and stable — use them directly.
  const x = (id: string) => `@${id}@`;
  // the files of the app's tree (spec 108): only to an app that asks for them
  const media = opts.for === "strom" ? opts.appMedia?.places : undefined;
  const sourceIds = new Set(sources.map((s) => s.id));
  /** One file of the app's tree at one of its places, as the app sent it (spec 108 §2/§3). */
  // the crops of the portraits (spec 168), to an app that reads them with its files
  const appRecords = !strict && !opts.persons && !opts.hidden ? opts.appRecords : undefined;
  const crops = appRecords && appRecords.crops !== false && media ? readAppCrops(tree) : undefined;
  const appObje = (level: number, item: TreeMediaItem, at: "person" | "family" | "event" | "source", owner?: string) => {
    const rec = item.rec;
    const l = level + 1;
    const got = opts.appMedia!.fileOf(rec);
    w.line(level, "OBJE");
    const form = formOfFile(got?.mime ?? rec.working?.mime ?? rec.mime, rec.name);
    if (form) {
      w.line(l, "FORM", form);
      if (rec.materialKind) w.line(l + 1, "TYPE", rec.materialKind);
    }
    // the title the user or the research gave beside the file's name; none: the name alone (as the app sends it)
    if (rec.title) {
      w.line(l, "TITL", rec.title);
      w.line(l, "_STROM_NAME", rec.name);
    } else w.line(l, "TITL", rec.name);
    if (item.first && at === "person") w.line(l, "_STROM_KIND", "photo");
    // how the app crops the portrait, as it sent it: only with the same file the portrait is now
    const crop = crops && item.first && at === "person" && owner ? cropFor(crops, owner, [rec.sha, rec.working?.sha]) : undefined;
    if (crop) writeCrop(w, tree, l, crop, familyIds);
    // a couple's photo Y, its attachments N: a couple with attachments alone is read back with no photo (spec 108)
    if (at === "family") w.line(l, "_PRIM", item.first ? "Y" : "N");
    const note = [...rec.notes].reverse().find((n) => n.by === "user")?.text;
    if (note) w.text(l, "NOTE", note);
    for (const sid of item.sources)
      if (sourceIds.has(sid)) {
        citedSources.add(sid);
        w.line(l, "_SOUR", x(sid));
      }
    if (rec.sha) w.line(l, "_STROM_SHA", rec.sha);
    if (rec.orient) w.line(l, "_STROM_ORIENT", String(rec.orient));
    if (got && "ref" in got) {
      w.line(l, "FILE", `${IMAGE_REF}${got.ref}`);
      w.line(l + 1, "_MIME", got.mime);
      if (got.width && got.height) {
        w.line(l + 1, "_WIDTH", String(got.width));
        w.line(l + 1, "_HEIGHT", String(got.height));
      }
      w.line(l + 1, "_BYTES", String(got.bytes));
    } else if (got) w.wrapped(l, "FILE", got.data);
    else w.line(l, "FILE", rec.name);
    if (rec.date) w.line(l, "_DATE", rec.date);
  };
  const citedSources = new Set<string>();
  // Strom profile: one PAGE per source (Strom keeps the first) — the source's place in the book, else the first cited;
  // a family tree with no place of its own each citation its own line of it (the app makes a page of the tree of each),
  // never a pointer an import or a sync made ("I1 BIRT" — found by the joint check of spec 066 as the PAGE of every
  // fact of the tree; each citation says it in DATA TEXT)
  const stromPages = new Map<string, string | undefined>();
  const stromPage = (s: Source, c: Citation): string | undefined => {
    if (!stromPages.has(s.id)) stromPages.set(s.id, composedPage(s, lang) ?? (s.kind === "family-tree" ? undefined : c.locator));
    const own = stromPages.get(s.id);
    if (own !== undefined || s.kind !== "family-tree") return own;
    return c.locator?.trim() && !treePointer(c.locator) ? c.locator : undefined;
  };

  // Places with coordinates, looked up by folded name.
  const coords = new Map<string, { lat: number; lon: number }>();
  for (const pl of tree.list<Place>("place")) if (pl.coords && !pl.retracted) for (const n of pl.names) coords.set(foldText(n.name), pl.coords);
  // The research's place record of each fact's place, for an app that reads them; the records pointed to, written last.
  const placeOf = opts.placeRecords && !strict ? recordIndex(tree) : undefined;
  const placesPointed = new Set<string>();
  // Where each value came from (spec 066), for an app that shows it: the imports the values name, by their sources.
  const origins = !!opts.origins && opts.for === "strom";
  // Whom a value came from (spec 201 V3): given for the bridge's file alone.
  const handed = opts.for === "strom" ? opts.handed : undefined;
  const fromLine = (level: number, from: HandedFrom | undefined): void => {
    if (!from) return;
    w.text(level, "_STROM_FROM", from.name);
    w.line(level + 1, "_RESULT", String(from.result));
    w.line(level + 1, "_TASK", from.task);
  };
  // The verification of facts against their originals (spec 065), for an app that shows it.
  const verify = opts.for === "strom" ? opts.verify : undefined;
  // how sure a name is, its confirmation (spec 066 P5): for an app that reads them (APP_READS_NAME_STATUS) alone
  const nameMarks = opts.for === "strom" && !!opts.nameStatus;
  const importsNamed = new Map<string, Source>();
  const importKey = (id: string | undefined): string | undefined => {
    const s = id ? tree.get<Source>(id) : undefined;
    if (!s || s.type !== "source") return undefined;
    const key = s.imported?.key ?? s.id;
    if (origins && !importsNamed.has(key)) importsNamed.set(key, s);
    return key;
  };
  if (origins) {
    // named before the header is written: it says each of them
    for (const p of persons) {
      for (const n of p.names) (importKey(n.origin?.by === "import" ? n.origin.source : undefined), importKey(n.was?.source));
      importKey(p.sexOrigin?.by === "import" ? p.sexOrigin.source : undefined);
      importKey(p.sexWas?.source);
    }
    for (const o of [...persons, ...families])
      for (const e of o.events) if (factWritten(e)) (importKey(e.origin?.by === "import" ? e.origin.source : undefined), importKey(e.was?.source));
    // the imports of the IDs records had in a family tree (spec 066 K3.2)
    for (const o of [...persons, ...families]) for (const e of o.originalIds ?? []) if (tree.get<Source>(e.source)?.imported) importKey(e.source);
  }
  /**
   * The IDs a record had in the family trees it came from (spec 066 K3.2), for an app that shows where values came
   * from: `1 _STROM_IMPORT <key>` (`_STROM_XID` where the record did not come of it), its xref and ID lines as read.
   */
  const originalIdLines = (o: Person | Family): void => {
    if (!origins) return;
    for (const e of o.originalIds ?? []) {
      if (!tree.get<Source>(e.source)?.imported) continue;
      w.line(1, e.xid ? "_STROM_XID" : "_STROM_IMPORT", importKey(e.source)!);
      if (e.xref) w.line(2, "_XREF", `@${e.xref}@`);
      for (const l of e.ids ?? []) {
        w.line(2, l.tag, l.value);
        if (l.type) w.line(3, "TYPE", l.type);
      }
    }
  };

  // the people each variant joins, counted once (a hypothesis is written under each of its people)
  const joined = new Map<string, number>();
  let kin: ReturnType<typeof kinship> | undefined;

  // What the research knows beyond the facts (the Strom profile, opts.research): read once.
  const research = {
    conflicts: opts.research ? tree.list<Conflict>("conflict") : [],
    // with the people each is about: its subject's, and those its variants name (core/directions.ts hypothesisPeople);
    // for an app that shows what a hypothesis would connect, a decided or abandoned one too while a variant of it has
    // links — the app tells "decided for B" (its ghost now a real link) from "decided otherwise" (STAT, _CHOSEN); for an
    // app that decides them by a pick, a decided one it may pick again too — also one whose variants connect nothing (K1.6)
    hypotheses: opts.research
      ? tree
          .list<Hypothesis>("hypothesis")
          .filter((h) => !h.retracted && (h.state === "open" || (opts.hypothesisLinks && h.variants.some((v) => v.links?.length)) || (opts.hypothesisDecider && agentDecided(h)) || (!!opts.hypothesisPick && pickableInApp(h))))
          .map((h) => ({ h, people: hypothesisPeople(tree, h) }))
      : [],
    // a search is of the people of the task it served
    searched: opts.research
      ? tree
          .list<Search>("search")
          .map((q) => ({ search: q, people: (q.task ? tree.get<Task>(q.task)?.subject : undefined) ?? [] }))
          .filter((x) => x.people.length)
      : [],
  };

  // the families written by their ID (a conflict about a family is the partners'): looked up, not searched for each person
  let knownOf: ReturnType<typeof aboutEach> | undefined;
  const familiesById = new Map<string, Family[]>();
  for (const f of families) (familiesById.get(f.id) ?? familiesById.set(f.id, []).get(f.id)!).push(f);

  // Where the tree ends, and the families nothing links to it (the Strom profile, opts.edges).
  const ends = opts.edges && opts.for === "strom" ? treeEdges(tree, { named: !!opts.hypothesisLinks }) : undefined;

  // Who read each source (the Strom profile, opts.sourceReads).
  const readers = opts.sourceReads && opts.for === "strom" ? readersOf(tree) : undefined;

  // ── header ──
  w.line(0, "HEAD");
  w.line(1, "SOUR", "STROM_RESEARCH");
  w.line(2, "VERS", VERSION);
  w.line(2, "NAME", "Strom Research");
  w.line(1, "DATE", gedDate(new Date()));
  // Which research this is: the Strom app updates the same tree when it is opened again.
  if (opts.for === "strom") {
    // (a person's family tree: none of it — the app takes it for a tree of its own, strom sync never for the research)
    if (!opts.untied) w.line(1, "_STROM_TREE", tree.config.id);
    // …and of which state of it: a tree coming back is compared with what it was given (strom sync)
    const head = opts.untied ? undefined : (opts.head ?? git.head(tree.root));
    if (head) w.line(1, "_STROM_HEAD", head);
    if (opts.links?.length && !opts.untied) {
      w.line(1, "_STROM_LINKS", opts.links.join(" "));
      if (opts.linkScheme) w.line(2, "_SCHEME", opts.linkScheme);
    }
    // when the research wrote it, to the second in UTC (the app shows the local day; DATE stays the day): every app takes
    // its first ten characters as the day before (N23)
    if (opts.research && !opts.untied) w.line(1, "_STROM_ASOF", asOfNow());
    // an archive (no agent; the app's data written as they come): for an app that knows it (APP_KNOWS_ARCHIVE)
    if (opts.archive && tree.config.mode === "archive") w.line(1, "_STROM_MODE", "archive");
    // the last name after a marriage of each person is the one now (spec 010 K4.1, K4.2): an app that reads it takes
    // the order as it is (the user's choice too), one that does not puts it right by the latest marriage itself
    w.line(1, "_STROM_MARRIED_LAST", "Y");
    // the file says the bounds of a lineage the person set, all of them (none: none), for an app that keeps them
    if (opts.lines) w.line(1, "_STROM_LINES", "Y");
    if (opts.lineNames) w.line(1, "_STROM_LINE_NAMES", "Y");
    // the kinds of the app's own data the file carries (spec 168): an app that reads them merges them item by item
    // (the crops: only once the app has sent them — before that its own would all be taken off at its first read, 168 D1)
    if (appRecords) writeAppRecordsHead(w, tree, { crops: !!crops?.received });
    // the research's lines and the branches off them, for an app that shows the research in its table
    if (opts.table) {
      w.line(1, "_STROM_DIRECTIONS", "Y");
      for (const l of opts.table.lines) {
        w.line(1, "_STROM_DIRECTION", l.id);
        w.line(2, "NAME", l.name);
        w.line(2, "TYPE", l.direction);
        w.line(2, "_FOCUS", l.focus);
        w.line(2, "STAT", l.state);
      }
      for (const b of opts.table.branches) {
        w.line(1, "_STROM_BRANCH", b.id);
        w.line(2, "_VIA", b.via.person);
        w.line(3, "TYPE", b.via.rel);
        if (b.nearest) w.line(2, "_NEAREST", b.nearest);
        if (b.line) w.line(2, "_DIRECTION", b.line);
        if (b.mode) w.line(2, "_MODE", b.mode);
      }
    }
    // the imports of family trees the values below came from: as the app names its own (the research's R1…, the app's I1…)
    for (const [key, s] of importsNamed) {
      w.line(1, "_STROM_IMPORT", key);
      const imp = s.imported;
      if (imp?.program) w.line(2, "SOUR", imp.program);
      if (imp?.version) w.line(2, "VERS", imp.version);
      if (imp?.date) w.line(2, "DATE", imp.date);
      if (imp?.at) w.line(2, "_AT", imp.at);
      if (imp?.file) w.line(2, "FILE", imp.file);
      if (imp?.sha) w.line(2, "_SHA", imp.sha);
    }
  }
  w.line(1, "SUBM", "@U1@");
  w.line(1, "GEDC");
  w.line(2, "VERS", "5.5.1");
  w.line(2, "FORM", "LINEAGE-LINKED");
  w.line(1, "CHAR", "UTF-8");
  w.text(1, "NOTE", `${tree.config.name}\n${L("header")}\n${L("generated")}`);
  // the person's groups of a surname's forms and the suggestions rejected: the Strom file of an app that keeps them
  if (!strict && opts.surnameGroups) {
    for (const [mark, list] of [[SURNAME_GROUPS_MARK, opts.surnameGroups.groups], [SURNAME_REJECTIONS_MARK, opts.surnameGroups.rejected]] as const) {
      w.line(1, "NOTE", mark);
      for (const forms of list) w.line(2, "CONT", forms.join(" | "));
    }
  }

  // ── people ──
  const famc = new Map<string, { fam: string; relation: string }[]>();
  const partnerIn = new Map<string, Family[]>();
  for (const f of families) {
    for (const p of f.partners) {
      partnerIn.set(p, [...(partnerIn.get(p) ?? []), f]);
    }
    for (const c of f.children) famc.set(c.person, [...(famc.get(c.person) ?? []), { fam: f.id, relation: c.relation }]);
  }

  for (const p of persons) {
    stats.persons++;
    w.record(x(p.id), "INDI");
    const primary = primaryName(p);
    const nameQuotes: string[] = [];
    // the name the person is shown by now (Name.primary): first for any program (GEDCOM 7: the preferred name first);
    // the Strom file keeps the name of their identity first (the app's birth surname) and says the mark — the names
    // after a marriage last, the one now the very last (spec 010 K4.1, K4.2: the one shown, the user's choice, else
    // the latest marriage's; the app keeps one name after a marriage: the last), so even an app that reads no mark
    // shows it (HEAD _STROM_MARRIED_LAST)
    const current = currentName(p);
    const rest = p.names.filter((n) => n !== primary && n !== current);
    // both surnames (spec 192, K1.7): for any program the official name of two first ("Jana /Nováková Dvořáková/"),
    // the birth name (TYPE birth) and the one after the marriage (TYPE married) after it; the Strom file has the
    // names as ever, BOTH under the one after the marriage
    const official = strict && bothSurnames(p) ? shownName(p) : undefined;
    const order =
      strict ? (official ? [primary, current, ...rest] : current === primary ? [primary, ...rest] : [current, primary, ...rest])
      : namesInOrder(p, marriagesOf(p.id, familiesInOrder(p, partnerIn.get(p.id) ?? []), (id) => personById.get(id), !!p.marriageOrder?.manual));
    if (official) {
      w.line(1, "NAME", gedcomTitledName(official));
      if (official.prefix) w.line(2, "NPFX", official.prefix);
      if (!official.given.includes(",") && official.given.replace(/\//g, "|").trim()) w.line(2, "GIVN", official.given.replace(/\//g, "|").trim());
      if (!official.surname.includes(",")) w.line(2, "SURN", official.surname.replace(/\//g, "|").trim());
      if (official.suffix) w.line(2, "NSFX", official.suffix);
    }
    for (const n of order) {
      // a name with a title says it in the line (any program shows it) and spells its parts out below: NPFX, GIVN, SURN,
      // NSFX — for any program (GEDCOM 5.5.1's own tags), for the Strom app from its 3.10 (titles; an older one reads
      // the line). A part holding a comma gets no GIVN / SURN (GEDCOM reads commas there as a list); the line has it.
      w.line(1, "NAME", gedcomTitledName(n));
      // "?" with the surname Unknown ("? /Unknown/"): spelled out in every file, titles or not — the Strom app from
      // 3.10.0-beta.7 reads "? /Unknown/" without its SURN as a person of no surname (its old way of writing one; T08b-a)
      const titled = (n.prefix || n.suffix) && (strict || opts.titles);
      if (titled || unknownSurname(n)) {
        const part = (v: string) => v.replace(/\//g, "|").trim();
        if (titled && n.prefix) w.line(2, "NPFX", n.prefix);
        if (part(n.given) && !n.given.includes(",")) w.line(2, "GIVN", part(n.given));
        if (part(n.surname) && !n.surname.includes(",")) w.line(2, "SURN", part(n.surname));
        if (titled && n.suffix) w.line(2, "NSFX", n.suffix);
      }
      // "birth" says something only next to another name
      if (n.kind && (n.kind !== "birth" || p.names.length > 1)) w.line(2, "TYPE", NAME_TYPE[n.kind]);
      else if (official && n === primary) w.line(2, "TYPE", NAME_TYPE.birth);
      if (!strict && n.primary) w.line(2, "_STROM_PRIMARY", n.both && n.kind === "married" ? "BOTH" : "Y");
      const quotes = ordered(n.citations ?? []).map((c) => citation(2, c));
      for (const q of quotesOnce(quotes)) nameQuotes.push(`${L("name")} ${formatName(n)} — ${L("quote")}: „${q}“`);
      if (origins) {
        w.line(2, "_STROM_ORIGIN", originSaid(n.origin, NAME_PART_TAGS));
        // one for each part changed, the part's value alone (a given name, a surname)
        for (const k of n.was?.parts ?? []) wasLine(2, n.was![k] ?? "", n.was!.source, NAME_PART_TAGS[k], nameRef(p, p.names.indexOf(n)));
      }
      fromLine(2, handed?.name(p, n));
      // how sure the name is (spec 066 P5): a status a record gives it — none without one
      if (nameMarks && opts.factStatus && n.status && n.citations?.length) w.line(2, "_STROM_STATUS", n.status);
      // the name of their identity: its id and mark, the person's confirmation, how it waits, the last verification
      if (n === primary && nameMarks && verify) {
        w.line(2, "_STROM_EID", nameEid(p));
        w.line(3, "_TXT", nameMark(n));
        verifyLines(n, verify.get(nameEid(p)));
      } else if (n === primary && opts.ids && n.confirmed && /^\d{4}-\d{2}-\d{2}/.test(n.confirmed.at)) w.line(2, "_STROM_CONFIRMED", n.confirmed.at.slice(0, 10));
    }
    w.line(1, "SEX", p.sex);
    // where the sex came from (spec 066): of a known sex, or one an import gave
    if (origins && (p.sex !== "U" || p.sexOrigin || p.sexWas)) {
      w.line(1, "_STROM_SEX_ORIGIN", originSaid(p.sexOrigin, {}));
      if (p.sexWas) wasLine(2, p.sexWas.sex, p.sexWas.source, "SEX", sexRef(p));
    }
    // the person's bound of a lineage (the Strom profile, an app that keeps it)
    const line = opts.for === "strom" ? opts.lines?.get(p.id) : undefined;
    if (line) w.line(1, "_STROM_LINE", line);
    const lineName = opts.for === "strom" ? opts.lineNames?.get(p.id) : undefined;
    if (lineName) w.line(1, "_STROM_LINE_NAME", lineName);
    w.line(1, "REFN", p.id);
    w.line(2, "TYPE", REFN_TYPE);
    originalIdLines(p);
    const deferred: string[] = [];
    const assos: { person: string; rela: string }[] = [];
    for (const e of preferredOrder(p.events)) deferred.push(...event(e, "INDI", {}, assos));
    // the person's contact (spec 134 U11): a residence of e-mails alone (5.5.1 has EMAIL beside an event's address, at
    // most three), no date, no status, no mark of strom's — the user's, as the Strom app and other programs read it
    const emails = p.contact?.emails ?? [];
    for (let i = 0; i < emails.length; i += 3) {
      w.line(1, "RESI");
      for (const m of emails.slice(i, i + 3)) w.line(2, "EMAIL", m.normalize("NFC"));
    }
    // 5.5.1 has associations on the individual only (strict); the event's note names the event.
    for (const a of assos) {
      w.line(1, "ASSO", x(a.person));
      w.line(2, "RELA", a.rela);
    }
    for (const n of p.notes) w.text(1, "NOTE", noteWhole(n));
    for (const d of [...nameQuotes, ...deferred]) w.text(1, "NOTE", d);
    story(p.story);
    for (const m of media?.persons.get(p.id) ?? []) appObje(1, m, "person", p.id);
    if (opts.research && opts.for === "strom") known(p);
    const tr = opts.trace?.get(p.id);
    if (tr) traceLines(tr);
    if (ends) {
      const e = ends.edges.get(p.id);
      if (e) edge(e);
      const isle = ends.islands.get(p.id);
      if (isle) island(isle);
    }
    if (opts.table && opts.for === "strom") {
      for (const at of opts.table.places.get(p.id) ?? []) {
        w.line(1, "_STROM_DIRECTION", at.line);
        w.line(2, "TYPE", at.role);
        if (at.branch) w.line(2, "_BRANCH", at.branch);
      }
      for (const wt of opts.table.waits.get(p.id) ?? []) waitLines(wt);
      const added = opts.table.added.get(p.id);
      if (added) w.line(1, "_STROM_ADDED", added);
    }
    for (const link of famc.get(p.id) ?? []) {
      w.line(1, "FAMC", x(link.fam));
      if (link.relation === "adopted" || link.relation === "foster") w.line(2, "PEDI", link.relation);
      else if (link.relation === "step") strict ? w.text(2, "NOTE", L("step")) : w.line(2, "PEDI", "step");
    }
    // their families in the person's order (spec 152: the app's order by hand, the order another program gave), the
    // user's order by hand said for the Strom app (its marriageOrderManual; an older one skips the line, nothing lost)
    if (!strict && opts.marriageOrder && p.marriageOrder?.manual && (partnerIn.get(p.id)?.length ?? 0) > 1) w.line(1, "_STROM_FAMS_ORDER", "MANUAL");
    for (const f of familiesInOrder(p, partnerIn.get(p.id) ?? [])) w.line(1, "FAMS", x(f.id));
  }

  // ── families ──
  for (const f of families) {
    stats.families++;
    w.record(x(f.id), "FAM");
    const [a, b] = f.partners.map((id) => persons.find((p) => p.id === id)!);
    // HUSB/WIFE by sex as the Strom app sides a couple (its coupleSides): a man HUSB, a woman WIFE, an unknown sex the
    // side the other leaves free; two of one sex, or two unknown, keep the order given — never a partner left out
    // (found: two women, or a woman and one of unknown sex, written with the WIFE alone). One alone: a woman WIFE.
    // The sides kept when a sex of theirs changed (Family.husb): an app that guesses an unknown sex by the side sees
    // no change (familySides) — only in the Strom file: every version of the app keeps a couple's partners in the order
    // of HUSB and WIFE and counts another order as a changed couple, and draws and exports them by sex itself. The
    // standard file by coupleSides alone (B5-c): another program reads HUSB as the man, WIFE as the woman — never a man
    // WIFE or a woman HUSB beside one of unknown sex there (found: a man of the app written WIFE beside one unknown)
    const [husb, wife] = strict ? coupleSides(a, b) : familySides(f, a, b);
    if (husb) w.line(1, "HUSB", x(husb.id));
    if (wife) w.line(1, "WIFE", x(wife.id));
    // Children by birth, the unknown ones last, in the order they were added.
    const born = (id: string) => dateYears(birthEvent(personById.get(id)!)?.date ?? "")[0] ?? Infinity;
    // The record naming the family itself (a child's parents), where no fact of it carries one.
    const deferred: string[] = [];
    for (const c of [...f.children].sort((m, n) => born(m.person) - born(n.person))) {
      w.line(1, "CHIL", x(c.person));
      // a stepchild of both (or of the one parent): PEDI has no word for it — the Strom app and others read _FREL/_MREL
      // (found on Mac: a stepchild lost in the app after a load of the research)
      if (!c.relations && (strict || c.relation !== "step")) continue;
      // A child related differently to each parent (a stepchild of the husband, the wife's own):
      // _FREL/_MREL as Legacy, RootsMagic and FTM write it; strict GEDCOM has no place for it but a note.
      const rel = (p: Person | undefined) => (p ? relationTo(c, p.id) : undefined);
      const [fr, mr] = [rel(husb), rel(wife)];
      if (!strict) {
        if (fr) w.line(2, "_FREL", FREL[fr]);
        if (mr) w.line(2, "_MREL", FREL[mr]);
      }
      if ((strict || repeat) && !opts.hidden?.has(c.person)) {
        const as = (r: ChildRelation) => L(r === "unknown" ? "unknownRelation" : r);
        const who = [husb && fr ? `${displayName(husb)}: ${as(fr)}` : "", wife && mr ? `${displayName(wife)}: ${as(mr)}` : ""].filter(Boolean).join(", ");
        deferred.push(`${displayName(personById.get(c.person)!)} — ${who}`);
      }
    }
    // parents who are no couple (one parent alone, or two the app keeps so), nothing of a couple with them: said, so the
    // Strom app draws no placeholder partner beside the one
    const parents = [husb, wife].filter(Boolean).length;
    const coupled = f.events.some((e) => !e.retracted) || f.notes.length > 0 || !!f.story || (f.citations ?? []).some((c) => sourceById.has(c.source)) || !!f.union;
    if (opts.noCouple && opts.for === "strom" && (parents === 1 || (parents === 2 && f.noCouple)) && !coupled) w.line(1, "_STROM_NO_COUPLE", "Y");
    // how the couple is bound where its facts cannot say it: one partner married to somebody unknown (with no child, or
    // with their children) — a bare MARR, and DIV when divorced, as the Strom app's beta.55 and beta.56 write it (any
    // program reads a marriage); partners or separated as the app's _STAT
    const had = (kind: string) => f.events.some((e) => !e.retracted && e.kind === kind);
    if (parents === 1 && f.union) {
      if ((f.union === "married" || f.union === "divorced") && !had("MARR")) w.line(1, "MARR");
      if (f.union === "divorced" && !had("DIV")) w.line(1, "DIV");
    }
    if (!strict && (f.union === "partners" || f.union === "separated")) w.line(1, "_STAT", f.union === "partners" ? "Partners" : "Separated");
    originalIdLines(f);
    const quotes = ordered(f.citations ?? []).map((c) => citation(1, c));
    for (const q of quotesOnce(quotes)) deferred.push(`${L("family")} — ${L("quote")}: „${q}“`);
    for (const e of preferredOrder(f.events)) deferred.push(...event(e, "FAM", { husb: husb?.id, wife: wife?.id }, []));
    for (const n of f.notes) w.text(1, "NOTE", noteWhole(n));
    for (const d of deferred) w.text(1, "NOTE", d);
    story(f.story);
    for (const m of media?.families.get(f.id) ?? []) appObje(1, m, "family");
    // No REFN on FAM: the Strom importer reads REFN on individuals only.
  }

  // ── sources and repositories ──
  const usedRepos = new Set<string>();
  for (const s of sources) {
    if (!citedSources.has(s.id) && opts.persons) continue;
    writeSource(s);
  }
  function writeSource(s: Source): void {
    stats.sources++;
    w.record(x(s.id), "SOUR");
    // the events the record records (GEDCOM 5.5.1 EVENTS_RECORDED): what the order of a fact's citations goes by
    const recorded = strict || opts.mainCitations ? sourceEvents(s) : [];
    if (recorded.length) {
      w.line(1, "DATA");
      w.line(2, "EVEN", recorded.join(", "));
    }
    w.text(1, "TITL", s.title);
    // who made it (spec 195 K5.2): the Strom app keeps it as a line of its note and gives AUTH back while that line stands
    if (s.author?.trim()) w.text(1, "AUTH", s.author.trim());
    const set = s.recordset ? recordsets.get(s.recordset) : undefined;
    const repo = s.repository ?? set?.repository;
    // the book's call number (the source's own, else its record set's): CALN under REPO — a source of no archive known
    // with a call number of its own a REPO with no pointer (GEDCOM 5.5.1: n REPO [@R@|<NULL>]); a record set's alone
    // stays in its note there, as before
    const caln = sourceCallNumber(s, set);
    if (repo && repos.some((r) => r.id === repo)) {
      w.line(1, "REPO", x(repo));
      if (caln) w.line(2, "CALN", caln);
      usedRepos.add(repo);
    } else if (s.callNumber?.trim()) {
      w.line(1, "REPO");
      w.line(2, "CALN", s.callNumber.trim());
    }
    // Where in the book, for Strom on the record itself: the app's "reference" of the source (it reads 1 PAGE there in
    // every version; GEDCOM 5.5.1 has PAGE on a citation only, so another program gets it in the note) — composed of the
    // folio, the rest of the location and the image given (core/sourcefields.ts): the locator alone where none is
    const composed = composedPage(s, lang);
    const page = !strict && composed?.trim() ? composed : undefined;
    if (page) w.text(1, "PAGE", page);
    // the fields themselves, for a Strom app that reads them (an older one counts them as tags it left out): the image
    // also where only the registered scans give it
    if (!strict && opts.sourceFields) {
      const image = sourceImage(s, (id) => tree.get<Media>(id));
      if (s.folio?.trim()) w.text(1, "_STROM_FOLIO", s.folio.trim());
      if (image) w.text(1, "_STROM_IMAGE", image.value);
      // one only its registered scans give, so marked: the app adds it to the location and cuts no other number of an
      // image out of it (that of an index the location names is no image of the entry); an older app passes the line
      if (image?.derived) w.line(2, "_STROM_DERIVED", "Y");
      if (s.locator?.trim()) w.text(1, "_STROM_LOCATOR", s.locator);
    }
    // The words of the record are the source's TEXT (in both files: Strom reads it there).
    if (s.transcript) w.text(1, "TEXT", s.transcript);
    // the page of its scan in the online archive, for Strom: the app links it (its excerpts' own _URL first); GEDCOM
    // 5.5.1 has no WWW on a source, so another program gets the address in the note
    const www = strict ? undefined : scans.source(s);
    if (www) w.text(1, "WWW", www);
    const url = s.url ?? set?.url;
    const head = [
      set ? `${L("recordset")}: ${set.title}${set.callNumber && (strict || repeat) ? ` (${set.callNumber})` : ""}` : "",
      page ? "" : (composed ?? ""),
      s.date ? `${L("recorded")}: ${s.date}` : "",
      s.language ? `${L("language")}: ${s.language}` : "",
      url ? `${L("url")}: ${url}${s.accessed ? ` (${s.accessed})` : ""}` : "",
      `${L("evidence")}: ${L(s.form)}, ${L(s.information)}`,
    ].filter(Boolean);
    const sections = [
      head.join("\n"),
      s.notes.map((n) => n.text).join("\n"),
      repeat && s.transcript ? `${L("transcript")}:\n${s.transcript}` : "",
      s.translation ? `${L("translation")}:\n${s.translation}` : "",
    ].filter(Boolean);
    // One note while Strom keeps a single note per source (a second one replaced the first).
    if (repeat) {
      if (sections.length) w.text(1, "NOTE", sections.join("\n\n"));
    } else for (const section of sections) w.text(1, "NOTE", section);
    // The research's number of the source: the Strom app knows the same entry again by it.
    if (entries) w.line(1, "REFN", s.id);
    // who read the record: the user (their transcript in the app, when it counts), the research, both; nobody: none
    if (readers && s.kind !== "family-tree" && s.kind !== "family-memory") {
      const who = readers.get(s.id) ?? new Set<string>();
      const user = who.has("user");
      const research = [...who].some((x) => x !== "user");
      if (user || research) {
        w.line(1, "_STROM_READ", user && research ? "both" : user ? "user" : "research");
        // the wording the research has (the app gives it back confirming it) and the day the user confirmed it; a
        // source taken out none (nothing to confirm there)
        const txt = opts.confirms && !s.retracted ? markOf(s) : undefined;
        if (txt) {
          const on = confirmedOn(s);
          if (on) w.line(2, "_CONF", on);
          w.line(2, "_TXT", txt);
        }
      }
    }
    if (opts.sourceReads && s.app?.verified) w.line(1, "_STROM_VERIFIED", "Y");
    // its original here, with a transcript to hold a new reading against: the app offers to read it again (POST /sources/read)
    if (opts.original && !s.retracted && opts.original(s)) w.line(1, "_STROM_ORIG", "Y");
    fromLine(1, handed?.record(s.id));
    // the reading of a document the source is an entry of: the app opens its result there (its pages, translation)
    if (opts.readings && s.reading) {
      w.line(1, "_STROM_READING", s.reading);
      if (s.readingEntry) w.line(2, "_STROM_ENTRY", s.readingEntry);
    }
    for (const cut of opts.excerpts?.(s) ?? []) {
      const e = opts.turnsExcerpts ? cut : turned(cut);
      w.line(1, "OBJE");
      w.line(2, "FORM", "jpg");
      w.line(2, "_STROM_KIND", "excerpt");
      if (opts.clips && e.clip) w.line(2, "_STROM_CLIP", e.clip);
      const page = scans.excerpt(e.url, e.media, s);
      if (page) w.text(2, "_URL", page);
      if (opts.imageRef) {
        w.line(2, "FILE", `${IMAGE_REF}${opts.imageRef(e.jpeg)}`);
        w.line(3, "_MIME", IMAGE_MIME);
        w.line(3, "_WIDTH", String(e.width));
        w.line(3, "_HEIGHT", String(e.height));
        w.line(3, "_BYTES", String(e.jpeg.length));
      } else w.wrapped(2, "FILE", dataUrl(e));
      // the original it is cut from, by its content: the app knows the research has it (and sends it not again)
      const original = tree.get<Media | Input>(e.media);
      if (original?.sha) w.line(2, "_STROM_SHA", original.sha);
      // cut as the picture lies in its file: how the app turns it for showing (a phone's photo, EXIF 2–8)
      if (e.orient) w.line(2, "_STROM_ORIENT", String(e.orient));
    }
    for (const m of media?.sources.get(s.id) ?? []) appObje(1, m, "source");
    // the excerpts the research has that this file leaves out, and why: the app says so and asks for them (/excerpt/<S>)
    const left = opts.omitted?.(s);
    if (left) {
      w.line(1, "_STROM_IMG_OMITTED", left.why);
      for (const mark of left.clips) w.line(2, "_STROM_CLIP", mark);
    }
  }
  for (const r of repos) {
    if (!usedRepos.has(r.id)) continue;
    stats.repositories++;
    w.record(x(r.id), "REPO");
    w.line(1, "NAME", r.name);
    if (r.url) w.text(1, "NOTE", `${L("url")}: ${r.url}`);
  }

  if (placeOf) placeRecordsOut();

  // The houses (spec 030 U4b, spec 170 K1.1): what the person said of them given back as the app's `0 @Hn@ _HOUSE`
  // (core/housesync.ts writeHouses) — to an app that reads them (APP_READS_HOUSES), the lines of spec 170 only to one
  // that reads those (APP_READS_HOUSE_MORE); never in the file for other programs.
  if (!strict && opts.houses) writeHouses(w, tree, { more: opts.houses.more, ...(opts.persons ? { persons: opts.persons } : {}), ...(opts.hidden ? { hidden: opts.hidden } : {}) });

  // The app's lists and views of the table (spec 168 U2), as it sent them, its references the research's now
  if (appRecords) writeAppRecords(w, tree, { persons: personIds, families: familyIds });

  w.record("@U1@", "SUBM");
  w.line(1, "NAME", "Strom Research");
  w.line(0, "TRLR");
  return { lines: w.lines, stats };

  // ── the research's place records something points to (and their parents, which they point to) ──
  function placeRecordsOut(): void {
    const all = new Map(tree.list<Place>("place").filter((p) => !p.retracted).map((p) => [p.id, p]));
    const todo = [...placesPointed];
    const out = new Set<string>();
    while (todo.length) {
      const id = todo.pop()!;
      const p = all.get(id);
      if (!p || out.has(id)) continue;
      out.add(id);
      if (p.parent && all.has(p.parent)) todo.push(p.parent);
    }
    const span = (from?: number, to?: number) => (from !== undefined && to !== undefined ? `FROM ${from} TO ${to}` : from !== undefined ? `FROM ${from}` : to !== undefined ? `TO ${to}` : undefined);
    for (const id of [...out].sort(idOrder)) {
      const p = all.get(id)!;
      w.record(x(p.id), "_STROM_PLACE");
      // each name once (core/placeid.ts otherNames); after today's, what it is: a form the facts write, another name
      for (const n of [...p.names.slice(0, 1), ...otherNames(p)]) {
        w.line(1, "NAME", n.name);
        if (n.lang) w.line(2, "LANG", n.lang);
        const d = span(n.from, n.to);
        if (d) w.line(2, "DATE", d);
        if (n.kind) w.line(2, "TYPE", n.kind);
      }
      if (p.coords) {
        w.line(1, "MAP");
        w.line(2, "LATI", `${p.coords.lat < 0 ? "S" : "N"}${Math.abs(p.coords.lat)}`);
        w.line(2, "LONG", `${p.coords.lon < 0 ? "W" : "E"}${Math.abs(p.coords.lon)}`);
      }
      for (const j of p.jurisdictions) {
        w.line(1, "_STROM_JUR", `${j.kind} ${j.name}`);
        const d = span(j.from, j.to);
        if (d) w.line(2, "DATE", d);
      }
      if (p.parent && all.has(p.parent)) w.line(1, "_STROM_IN", x(p.parent));
      const loc = p.locating;
      // who put it on the map: coordinates of no known origin (before identification was kept) are the person's
      const by = loc?.by ?? (p.coords ? "person" : undefined);
      if (by) w.line(1, "_STROM_BY", by);
      if (loc?.at) w.line(1, "_STROM_AT", loc.at.slice(0, 10));
      if (loc?.why) w.text(1, "_STROM_WHY", loc.why);
      if (loc?.source) {
        w.text(1, "_STROM_SRC", loc.source.title);
        if (loc.source.url) w.line(2, "WWW", loc.source.url);
      }
      if (loc?.verified) w.line(1, "_STROM_VERIFIED", loc.verified.slice(0, 10));
      if (!p.coords && p.unlocated) {
        w.text(1, "_STROM_UNLOCATED", p.unlocated);
        if (loc?.needs) w.text(2, "_STROM_NEEDS", loc.needs);
      }
    }
  }

  // ── one fact; returns notes that must go one level up (value tags) ──
  /**
   * Where a value came from, as the Strom file says it: `import <key> [parts]`, `user` (the person changed it, put it
   * back, took a proposal, sent it from the app as an edit), `tree` (the user's family tree taken in, unchanged by the
   * person since: an app before the word reads no origin), `research` (no origin).
   */
  function originSaid<P extends string>(o: ValueOrigin<P> | undefined, tags: Partial<Record<string, string>>): string {
    if (!o) return "research";
    if (o.by === "user") return o.tree ? "tree" : "user";
    const key = importKey(o.source);
    return ["import", ...(key ? [key, ...(o.parts ?? []).map((k) => tags[k] ?? k.toUpperCase())] : [])].join(" ");
  }

  /** One part of the family tree's value changed since: `_STROM_WAS <its value>`, its import, its `_PART`, the key to put it back. */
  function wasLine(level: number, value: string, source: string | undefined, part: string, ref: string): void {
    w.line(level, "_STROM_WAS", value || undefined);
    const key = importKey(source);
    if (key) w.line(level + 1, "_STROM_IMPORT", key);
    w.line(level + 1, "_PART", part);
    w.line(level + 1, "_REF", ref);
  }

  /**
   * A fact's verification against its originals (spec 065, APP_SHOWS_VERIFY) — or the name of a person's identity's
   * (spec 066 P5, APP_READS_NAME_STATUS): the user's confirmation, how it waits, the last result.
   */
  function verifyLines(e: Pick<Event, "confirmed" | "verified"> & { status?: Event["status"] | undefined }, waits: { state: string; pos?: number } | undefined): void {
    if (e.confirmed && /^\d{4}-\d{2}-\d{2}/.test(e.confirmed.at)) w.line(2, "_STROM_CONFIRMED", e.confirmed.at.slice(0, 10));
    if (waits) {
      w.line(2, "_STROM_VERIFY", waits.state);
      if (waits.pos !== undefined && (waits.state === "wait" || waits.state === "asked")) w.line(3, "_POS", waits.pos);
    }
    // the last result while the status agrees with it (proven while proven, kept while not)
    const v = e.verified;
    if (!v || (v.result === "proven") !== (e.status === "proven")) return;
    w.line(2, "_STROM_CHECKED", v.result);
    const at = new Date(v.at);
    if (!Number.isNaN(at.getTime())) w.line(3, "DATE", gedDate(at));
    if (v.result === "kept" && v.reason?.trim()) w.text(3, "_WHY", v.reason);
    if (v.readers === 2) w.line(3, "_READERS", 2);
  }

  /**
   * A shared event of the Strom app (spec 085), the Strom profile alone, for any app (an older one leaves what it does
   * not know under a fact): a person's copy of it (2 _STROM_SHARE <id>, 3 _ROLE the person's role as written), and a
   * role at another's event (2 _STROM_ROLE <role>, 3 _STROM_AT @…@ whose — only one of this file —, 4 TYPE its tag).
   */
  function shareLines(e: Event, on: "INDI" | "FAM"): void {
    if (on === "INDI" && e.share) {
      w.line(2, "_STROM_SHARE", e.share.id);
      if (e.share.role) w.line(3, "_ROLE", e.share.role);
    }
    if (!e.roleAt) return;
    w.line(2, "_STROM_ROLE", e.roleAt.role);
    const at = e.roleAt.at;
    if (!at || !(personIds.has(at) || familiesById.has(at))) return;
    w.line(3, "_STROM_AT", x(at));
    if (e.roleAt.kind) w.line(4, "TYPE", e.roleAt.kind);
  }

  function event(e: Event, on: "INDI" | "FAM", couple: { husb?: string | undefined; wife?: string | undefined }, assos: { person: string; rela: string }[]): string[] {
    if (!factWritten(e)) {
      stats.skipped++;
      return [];
    }
    const allowed = on === "INDI" ? INDI_TAGS : FAM_TAGS;
    let tag = e.kind;
    let typeLabel = e.label;
    // a person's census written as an event of its own ("Sčítání lidu", by hand or from an older app) goes as the census
    // it is (K052): the Strom app makes such an event a census when it saves the tree, so the research's version would
    // never pair with the tree the person has; the record keeps what was written
    const asCensus = on === "INDI" && tag === "EVEN" && kindOfLabel(typeLabel) === "CENS";
    if (asCensus) {
      tag = "CENS";
      typeLabel = undefined;
    } else if (on === "FAM" && tag === "RESI" && (strict || opts.coupleResi)) {
      // standard on FAM; for a Strom app before its couple's events an EVEN named so
    } else if (AS_EVEN[tag] || !allowed.has(tag)) {
      typeLabel = e.label ?? (AS_EVEN[tag] ? L(AS_EVEN[tag]!) : L(tag as LabelKey) ?? tag);
      tag = "EVEN";
    }
    stats.events++;
    const up: string[] = [];
    const empty = !e.date && !e.place;
    if (VALUE_TAGS.has(tag)) w.line(1, tag, e.value);
    else w.line(1, tag, tag === "EVEN" && !typeLabel ? e.value : empty && Y_TAGS.has(tag) ? "Y" : undefined);
    if (verify) {
      w.line(2, "_STROM_EID", e.id);
      // the mark of what it says: the app gives it back confirming the fact (a value changed since is refused)
      w.line(3, "_TXT", factMark(e));
    }
    if (tag === "EVEN" && typeLabel) w.line(2, "TYPE", typeLabel);
    if (opts.ids) w.line(2, "_EID", e.id);
    if (e.date) w.line(2, "DATE", e.date);
    if (e.place) {
      w.line(2, "PLAC", e.place);
      const c = coords.get(foldText(e.place));
      if (c) {
        w.line(3, "MAP");
        w.line(4, "LATI", `${c.lat < 0 ? "S" : "N"}${Math.abs(c.lat)}`);
        w.line(4, "LONG", `${c.lon < 0 ? "W" : "E"}${Math.abs(c.lon)}`);
      }
      const record = placeOf?.(e.place);
      if (record) {
        w.line(3, "_STROM_PLACE", x(record.id));
        placesPointed.add(record.id);
      }
    }
    const noteParts: string[] = [];
    // A house is an address within the place: "2 ADDR čp. 13" (the value on the line, as Strom reads it); the word for
    // a house number only before numbers alone — a street with its number ("Dlouhá 12") is said as it is.
    if (e.house) {
      const addr = numbersOnly(e.house) ? `${L("house")} ${e.house}` : e.house;
      w.line(2, "ADDR", addr);
      if (strict && e.place) w.line(3, "CITY", e.place.split(",")[0]!.trim());
      if (repeat) noteParts.push(addr);
    }
    if (e.cause) {
      w.line(2, "CAUS", e.cause);
      if (repeat) noteParts.push(`${L("cause")}: ${e.cause}`);
    }
    // Ages: a person's under the event, the partners' under HUSB/WIFE.
    // An age that is no GEDCOM AGE ("dospělý") has no tag to go into: the note says it, whatever Strom reads.
    const ageNotes: string[] = [];
    let ageUntagged = false;
    if (on === "INDI" && e.age) {
      const age = normalizeAge(e.age);
      if (age && isGedcomAge(age)) w.line(2, "AGE", age);
      else ageUntagged = true;
      ageNotes.push(humanAge(age ?? e.age, lang));
    }
    if (on === "FAM" && e.ages)
      for (const [role, id] of [["HUSB", couple.husb], ["WIFE", couple.wife]] as const) {
        const raw = id ? e.ages[id] : undefined;
        if (!raw) continue;
        const age = normalizeAge(raw);
        if (age && isGedcomAge(age)) {
          w.line(2, role);
          w.line(3, "AGE", age);
        } else ageUntagged = true;
        ageNotes.push(`${displayName(personById.get(id!)!)} ${humanAge(age ?? raw, lang)}`);
      }
    if (opts.for === "strom") shareLines(e, on);
    // one event the app shares among people (spec 085): its note is the one of every copy, so nothing of one copy goes
    // into it — the status of this copy and its age stay out (spec 106, the app's question 9); its AGE and its
    // _STROM_STATUS say them
    const shared = on === "INDI" && opts.for === "strom" && !!e.share;
    const cites = ordered(e.citations, { kind: e.kind, date: e.date });
    for (const c of cites) citation(2, c, e.kind);
    for (const pt of e.participants ?? []) participant(pt, on, noteParts, assos);
    if (opts.factStatus && opts.for === "strom") w.line(2, "_STROM_STATUS", e.status);
    else if (!shared && (e.status === "lead" || e.status === "possible")) noteParts.unshift(L(e.status));
    if (origins) {
      w.line(2, "_STROM_ORIGIN", originSaid(e.origin, FACT_PART_TAGS));
      // one for each part changed, never joined (a place has commas of its own): its value as the fact's line has it
      for (const k of e.was?.parts ?? []) wasLine(2, e.was![k] ?? "", e.was!.source, FACT_PART_TAGS[k], factRef(e));
    }
    fromLine(2, handed?.fact(e));
    if (verify) verifyLines(e, verify.get(e.id));
    // in memory (strom sync's snapshot of the research): the user's confirmation against the scan, what a send compares
    else if (opts.ids && e.confirmed && /^\d{4}-\d{2}-\d{2}/.test(e.confirmed.at)) w.line(2, "_STROM_CONFIRMED", e.confirmed.at.slice(0, 10));
    // the value of an event of its own that is only its name again (1 EVEN Census) says nothing beside the census
    // (an event with a name has its words here, as the app reads them; without one they are on its line already)
    if (!VALUE_TAGS.has(tag) && e.value && (tag !== "EVEN" || (typeLabel && foldText(e.value) !== foldText(typeLabel))) && !(asCensus && kindOfLabel(e.value) === "CENS")) {
      noteParts.push(e.value);
      // in memory (strom sync's snapshot): which lines of the note are the event's words
      if (opts.ids && (tag === "EVEN" || tag === "MILI")) w.text(2, "_WORDS", e.value);
    }
    // The ages for a Strom older than STROM_READS_TAGS (or with no AGE form), the words of the record always.
    if (!shared && (repeat || ageUntagged) && ageNotes.length) noteParts.push(`${L("age")}: ${ageNotes.join(", ")}`);
    if (!strict) noteParts.push(...quotesOnce(cites.map((c) => c.quote)).map((q) => `${L("quote")}: „${q}“`));
    if (e.note) noteParts.push(e.note);
    for (const m of media?.events.get(e.id) ?? []) appObje(2, m, "event");
    if (noteParts.length) {
      // Under a value tag a NOTE would be glued onto the fact; it goes to the person instead.
      if (VALUE_TAGS.has(tag)) up.push(`${L(tag as LabelKey)} — ${e.value}${e.date ? ` (${e.date})` : ""}: ${noteParts.join(" ")}`);
      else w.text(2, "NOTE", noteParts.join("\n"));
    }
    return up;
  }

  /**
   * What the research knows of each person, found once (every person beside every conflict, hypothesis and search took a
   * second of a long research, 1225), each list in the order of its records: a conflict about a family is its partners'.
   */
  function aboutEach() {
    const byPerson = <T>(list: T[], people: (x: T) => Iterable<string>) => {
      const out = new Map<string, T[]>();
      for (const x of list) for (const id of new Set(people(x))) (out.get(id) ?? out.set(id, []).get(id)!).push(x);
      return out;
    };
    return {
      conflicts: byPerson(research.conflicts, (c) => c.subject.flatMap((id) => [id, ...(familiesById.get(id) ?? []).flatMap((f) => f.partners)])),
      hypotheses: byPerson(research.hypotheses, (h) => h.people),
      searched: byPerson(research.searched, (q) => q.people),
    };
  }

  /**
   * The story of a person or a couple: _STORY as Strom reads it (the facts it
   * rests on as DATA lines, the caveat as NOTE); a note in strict GEDCOM.
   */
  /** What the research knows of a person beyond the facts: its conflicts, open hypotheses, what was searched for them. */
  function known(p: Person): void {
    const about = (knownOf ??= aboutEach());
    for (const c of about.conflicts.get(p.id) ?? []) {
      w.line(1, "_STROM_CONFLICT", c.id);
      // the fact it is about: its tag, else a conflict of the research named by its title
      w.line(2, "TYPE", c.fact ?? "EVEN");
      w.text(2, "TITL", conflictTitle(tree, c));
      w.line(2, "STAT", c.state === "resolved" ? "decided" : "open");
      // an agent's proposal to change the user's value or an import's (spec 066): whose value it would change — whose it
      // is now (the person may have changed an imported value since), as conflict list/show say it
      if (origins && c.proposal) w.line(2, "_STROM_KIND", proposalKind(tree, c)!);
      // a source it stands on the person deleted (spec 117 K1.7): to be looked at again, its state kept — sent to every
      // app (an older one skips the tag); under each value and the decision, the deleted source in place of its SOUR
      if (c.review) w.line(2, "_STROM_REVIEW", c.review.why);
      const deleted = (id: string | undefined): id is string => !!id && deletedSource(tree.get<Source>(id));
      // a conflict of the user's edit the app decides by side (open: it may now), each value with its side
      // a child's parents (FAMC) only to an app that decides them itself (spec 174 U3): an older one sees nothing new
      const here = !!opts.decideHere && c.state === "open";
      const sides = opts.conflictSides && opts.for === "strom" && (here || c.fact !== "FAMC") ? sidesOf(c) : undefined;
      if (sides && c.state === "open") w.line(2, "_STROM_TAKE", "Y");
      // the child a conflict of its parents is about, and each side's family and parents (only records in the file)
      const parents = here && sides && c.parents ? c.parents : undefined;
      if (parents && personIds.has(parents.child)) w.line(2, "_STROM_CHILD", x(parents.child));
      const sideFamily = (side: "user" | "research"): { family?: string; partners: string[] } => {
        if (!parents) return { partners: [] };
        const id = side === "research" ? parents.from : parents.to;
        const f = id ? families.find((y) => y.id === id) : undefined;
        return { ...(f ? { family: f.id } : {}), partners: side === "research" ? (tree.get<Family>(parents.from)?.partners ?? []) : parents.partners };
      };
      for (const claim of c.claims) {
        const side = sides ? (claim === sides.user ? "user" : claim === sides.research ? "research" : undefined) : undefined;
        // in the research's language (found on Mac: "14 JAN 1931, Dolní Lhota, house 12" in the app's dialog); a side's
        // empty value empty (2 VAL alone: the app shows it as empty)
        w.text(2, "VAL", side ? sideText(tree, c, claim) : claimText(tree, c, claim));
        // its source, also one an older strom left as a batch's label in the value ("@s: …", core/labels.ts)
        const source = settledClaim(tree, c, claim).source;
        if (source && sourceById.has(source)) {
          citedSources.add(source);
          w.line(3, "SOUR", x(source));
        }
        else if (deleted(source)) w.line(3, "_STROM_RETRACTED", source);
        if (side) {
          w.line(3, "_STROM_SIDE", side);
          if (c.fact === "SEX") w.line(3, "_STROM_RAW", sexRaw(claim.value));
          if (parents) {
            const { family, partners } = sideFamily(side);
            if (family) w.line(3, "_STROM_FAM", x(family));
            for (const p of new Set(partners)) if (personIds.has(p)) w.line(3, "_STROM_PARENT", x(p));
          }
          // a person removed on one side: what the side does to them, the send that removed them
          const effect = here ? sideEffect(c, side) : undefined;
          if (effect) {
            w.line(3, "_STROM_EFFECT", effect);
            const sent = effect === "remove" ? sentOfSide(claim) : undefined;
            if (sent) w.line(3, "_STROM_SENT", sent);
          }
        }
      }
      if (c.state === "resolved" && c.resolution) {
        w.text(2, "DECI", c.resolution);
        // the value it chose, where the conclusion is a fact's (spec 196 §G.1): a GEDCOM date or a place, what strom
        // conflict apply writes into the fact — the Strom app offers that fix where the fact differs (an older app skips it)
        const chosen = chosenValue(tree, c);
        if (chosen) w.line(3, "_STROM_VALUE", chosen.value);
        // the deleted sources the decision named or took the cited value of (the user's edit, an agent's proposal)
        const cites = [...(c.taken === "user" ? (c.edit?.cites ?? []) : []), ...(c.taken === "research" ? (c.proposal?.cites ?? []) : [])].map((x) => x.source);
        for (const id of new Set([...sourcesNamed(tree, `${c.resolution}\n${c.reasoning ?? ""}`), ...cites])) if (deleted(id)) w.line(3, "_STROM_RETRACTED", id);
        // why, who and when (spec 177): the person's words, where it was decided — an archive says nothing of an agent
        const claims = opts.decideClaims;
        if (claims) {
          const why = c.reasoning ? reasonWords(tree.lang, c.reasoning) : "";
          if (why) w.text(3, "_STROM_WHY", why);
          const by = c.decidedBy === "agent" ? (claims.agent ? "agent" : undefined) : c.decidedVia ? "device" : c.decidedIn === "app" ? "app" : c.decidedBy === "user" ? "terminal" : undefined;
          if (by) w.line(3, "_BY", by);
          const device = by === "device" ? (c.decidedVia?.name || c.decidedVia?.id) : undefined;
          if (device) w.text(3, "_STROM_DEVICE", device);
          // the day it was decided on this computer's calendar, as the person lived it (never the UTC day: after midnight the day before)
          if (c.decidedAt && /^\d{4}-\d{2}-\d{2}/u.test(c.decidedAt)) w.line(3, "_AT", localDayOf(c.decidedAt));
        }
      }
    }
    for (const { h } of about.hypotheses.get(p.id) ?? []) {
      w.line(1, "_STROM_HYPO", h.id);
      w.text(2, "TITL", h.question);
      if (opts.hypothesisLinks || opts.hypothesisDecider) {
        w.line(2, "STAT", h.state);
        if (h.state === "decided" && h.chosen) w.line(2, "_CHOSEN", h.chosen);
      }
      // who decided it, why and when (an agent's decision marked; none: the person's)
      const pick = opts.hypothesisPick;
      if (opts.hypothesisDecider && h.state !== "open") {
        if (agentDecided(h)) {
          if (!pick || pick.agent) w.line(2, "_BY", "agent");
        } else if (pick && h.decidedIn === "app") w.line(2, "_BY", "app");
        if (h.decision) w.text(2, "DECI", h.decision);
        if (h.decidedAt && /^\d{4}-\d{2}-\d{2}/u.test(h.decidedAt)) w.line(2, "_AT", localDayOf(h.decidedAt));
      }
      if (pick) hypothesisPicks(h, pick.agent);
      w.text(2, "NOTE", h.variants.map((v) => `${v.label}: ${v.claim}`).join("\n"));
      if (opts.hypothesisLinks) for (const v of h.variants) variant(h, v);
    }
    for (const { search: q } of about.searched.get(p.id) ?? []) {
      w.line(1, "_STROM_SEARCHED");
      w.text(2, "TITL", q.question);
      const years = parseYears(q.scope.years);
      if (years) w.line(2, "DATE", years.to !== years.from ? `FROM ${years.from} TO ${years.to}` : String(years.from));
      w.line(2, "RESN", q.result === "found" ? "found" : "none");
      w.line(2, "_AT", q.created.slice(0, 10));
      fromLine(2, handed?.record(q.id));
    }
  }

  /**
   * A variant of a hypothesis: its claim, what it would connect — only a link all of whose records are in the file,
   * and of an open one none the tree has already (a child of that family; a decided one keeps it: the link it chose,
   * now recorded); never one person merged into the other —, of an open one what it says that the tree records already
   * (3 _INTREE: nothing uncertain to show, never "not linked yet"), and the sources its claim and support name (the
   * app's ZADANI_VYZKUM_nejista-spojeni.md).
   */
  /**
   * What an app that decides a hypothesis by a pick reads of it (spec 074, V11): whether a pick decides it, the decision
   * before (its variant, by whom, why, when), why it cannot be taken back (an agent recorded it, or other work stands on
   * what the decision wrote), the agent's proposal
   * (never where no agent works) and the day it was left open.
   */
  function hypothesisPicks(h: Hypothesis, agent: boolean): void {
    if (pickableInApp(h)) w.line(2, "_PICK", "Y");
    const prev = h.previous;
    if (prev) {
      w.line(2, "_PREV", prev.state === "decided" && prev.chosen ? prev.chosen : "none");
      if (prev.by === "agent" && agent) w.line(3, "_BY", "agent");
      else if (prev.by === "user" && prev.in === "app") w.line(3, "_BY", "app");
      if (prev.decision) w.text(3, "DECI", prev.decision);
      if (prev.at && /^\d{4}-\d{2}-\d{2}/u.test(prev.at)) w.line(3, "_AT", localDayOf(prev.at));
    }
    // why it cannot be taken back: links an agent recorded (tree), or other work on what the decision wrote (work)
    const blocked = reopenBlock(tree, h);
    if (blocked) {
      w.line(2, "_REOPEN", "no");
      w.line(3, "TYPE", blocked.type);
      w.line(3, "_COUNT", String(blocked.count));
      // the variants a pick of which changes nothing on the tree: the old link stays (other work stands on it) and
      // theirs cannot be written — never "another variant picked changes it" there
      for (const v of h.variants) if (changeKeeps(tree, h, v).blocked.length) w.line(3, "_STAYS", v.label);
    }
    if (h.state !== "open") return;
    const p = h.proposal;
    if (p && agent) {
      w.line(2, "_PROP", p.abandon || !p.variant ? "none" : p.variant);
      if (p.decision) w.text(3, "DECI", p.decision);
      if (/^\d{4}-\d{2}-\d{2}/u.test(p.at)) w.line(3, "_AT", localDayOf(p.at));
    }
    if (h.leftOpen && /^\d{4}-\d{2}-\d{2}/u.test(h.leftOpen)) w.line(2, "_LEFT", localDayOf(h.leftOpen));
  }

  function variant(h: Hypothesis, v: HypothesisVariant): void {
    const open = h.state === "open";
    w.line(2, "_VAR", v.label);
    w.text(3, "TITL", v.claim);
    const person = (id: string) => personIds.has(id);
    for (const l of v.links ?? []) {
      // of an open one, a link the tree records since: said as the tree's own below (_INTREE), never as one to show
      if (open && linkInTree(tree, l)) continue;
      if (l.kind === "child") {
        const parents = [...new Set(l.parents ?? [])];
        // the family named, else the one its parents have made since (_PAR: parents who have no family together)
        const f = l.family ? families.find((x) => x.id === l.family) : families.find((x) => parents.length && x.partners.length === parents.length && parents.every((p) => x.partners.includes(p)));
        if (!person(l.person) || (l.family && !f) || (!f && (!parents.length || !parents.every(person))) || (open && f?.children.some((c) => c.person === l.person))) continue;
        w.line(3, "_LINK", "child");
        w.line(4, "_PERS", x(l.person));
        if (f) w.line(4, "_FAM", x(f.id));
        else for (const p of parents) w.line(4, "_PAR", x(p));
      } else {
        const people = [...new Set(l.persons)];
        if (people.length < 2 || !people.every(person)) continue;
        w.line(3, "_LINK", l.kind);
        for (const p of people) w.line(4, "_PERS", x(p));
      }
    }
    for (const l of recordedLinks(tree, h, v)) {
      // the family that records it, and its people — all in the file
      const f = linkInTree(tree, l);
      const people = l.kind === "child" ? [l.person] : [...new Set(l.persons)];
      if (!f || !families.some((y) => y.id === f.id) || !people.every(person)) continue;
      w.line(3, "_INTREE", l.kind);
      for (const p of people) w.line(4, "_PERS", x(p));
      w.line(4, "_FAM", x(f.id));
    }
    const named = new Set([v.claim, ...v.support].flatMap((text) => text.match(SOURCE_ID) ?? []));
    for (const s of named)
      if (sourceById.has(s)) {
        citedSources.add(s);
        w.line(3, "SOUR", x(s));
      }
    if (!opts.hypothesisPick) return;
    // what speaks against it, each as written, with the sources it names that are in the file
    for (const text of v.against) {
      if (!text.trim()) continue;
      w.text(3, "_AGAINST", text);
      for (const s of new Set(text.match(SOURCE_ID) ?? []))
        if (sourceById.has(s)) {
          citedSources.add(s);
          w.line(4, "SOUR", x(s));
        }
    }
    // the people off the tree it joins (core/kin.ts branchJoined, the number the research weighs a large branch by)
    const key = `${h.id} ${v.label}`;
    if (!joined.has(key)) joined.set(key, branchJoined(tree, h, v, (kin ??= kinship(tree))));
    const joins = joined.get(key)!;
    if (joins > 0) w.line(3, "_PEOPLE", String(joins));
  }

  /** Years as a GEDCOM date: one year, or FROM … TO …. */
  function years(r: { from: number; to: number }): string {
    return r.from === r.to ? String(r.from) : `FROM ${r.from} TO ${r.to}`;
  }

  /**
   * Where the tree ends above a person: what is missing, whether the research reaches them, what the records say
   * so far, what comes next — and what that rests on (core/edge.ts; the app's ZADANI_VYZKUM_kraj-stromu.md).
   */
  function edge(e: Edge): void {
    w.line(1, "_STROM_EDGE", e.missing);
    w.line(2, "_SCOPE", e.scope);
    if (e.research) w.line(2, "_RESEARCH", e.research);
    if (e.generation !== undefined) w.line(2, "_GEN", String(e.generation));
    w.line(2, "_END", e.end);
    w.line(2, "_NEXT", e.next);
    if (e.estimate) {
      w.line(2, "_EST", e.estimate.year ? String(e.estimate.year) : "");
      if (e.estimate.place) w.text(3, "PLAC", e.estimate.place);
      if (e.estimate.basis) w.line(3, "_BASIS", `${e.estimate.basis.kind} ${e.estimate.basis.year}`);
    }
    if (e.window) w.line(2, "DATE", years(e.window));
    if (e.recordsFrom) w.line(2, "_RECORDS", String(e.recordsFrom));
    for (const b of e.books) {
      w.line(2, "_BOOK", b.id);
      w.text(3, "TITL", b.title);
      const y = parseYears(b.years);
      if (y) w.line(3, "DATE", years({ from: y.from, to: y.to }));
      w.line(3, "_ACCESS", b.access);
      // its scans weak (their long side, px): an app that does not know it passes it by
      if (b.weak) w.line(3, "_WEAK", String(b.weak));
    }
    for (const r of e.covered) w.line(2, "_COVERED", years(r));
    for (const r of e.noRecords) w.line(2, "_NORECORDS", years(r));
    for (const t of e.tasks) {
      w.line(2, "_TASK", t.id);
      w.line(3, "_LEVEL", t.level);
      w.line(3, "STAT", t.state);
      w.text(3, "TITL", humanTask(tree, t.what, lang));
      if (t.position) w.line(3, "_POS", String(t.position));
      if (t.held) w.line(3, "_HELD", t.held);
      if (t.until) w.line(3, "_UNTIL", t.until);
      if (t.on) w.text(3, "NOTE", t.on);
    }
    for (const id of e.tried) w.line(2, "_TRIED", id);
    for (const h of e.hypotheses) {
      w.line(2, "_HYPO", h.id);
      for (const j of h.each ?? []) {
        w.line(3, "_JOIN", j.person);
        // each join on its own: the variants that name the person, the family off the tree it belongs to (an older app
        // passes level 4 by and takes the numbers of the hypothesis, those of the first join)
        if (opts.hypothesisLinks) for (const v of j.variants ?? []) w.line(4, "_VAR", v);
        if (j.island) {
          w.line(4, "_ISLAND", String(j.island.people));
          w.line(4, "_HELD", String(j.island.held));
        }
      }
      // which variant would make the join (an app that shows what a hypothesis would connect)
      if (opts.hypothesisLinks) for (const v of h.variants ?? []) w.line(3, "_VAR", v);
      if (h.island) {
        w.line(3, "_ISLAND", String(h.island.people));
        w.line(3, "_HELD", String(h.island.held));
      }
      for (const t of h.tests) w.line(3, "_TEST", t);
    }
    for (const c of e.conflicts) w.line(2, "_CONFLICT", c);
    if (e.searches) w.line(2, "_SEARCHES", String(e.searches));
    if (e.sessions) {
      w.line(2, "_SESSIONS", String(e.sessions));
      if (e.cost !== undefined) w.line(3, "_COST", e.cost.toFixed(2));
      if (e.costPartial) w.line(3, "_PARTIAL", "Y");
    }
    if (e.last) w.line(2, "_LAST", e.last);
  }

  /** A person of a family nothing links to the tree: how many people it has, the hypotheses that would join it, the tasks waiting for it. */
  /** A task about the person that waits for something outside: what, for what, where it is handled, sent when. */
  function waitLines(t: TableWait): void {
    w.line(1, "_STROM_WAIT", t.task);
    w.line(2, "TYPE", t.kind);
    w.text(2, "TITL", t.what);
    if (t.on) w.text(2, "_ON", t.on);
    w.line(2, "_GROUP", t.group.name.normalize("NFC"));
    w.line(3, "TYPE", t.group.kind);
    w.line(3, "_KEY", t.group.key.normalize("NFC"));
    if (t.group.url) w.text(3, "_URL", t.group.url);
    w.line(2, "STAT", t.phase);
    if (t.sent) w.line(2, "_SENT", asOfNow(new Date(t.sent)));
    w.line(2, "_PRIO", String(t.priority));
  }

  /** The research's trace of an extended cut (opts.trace): the notes, and the Strom app's marks of the joins in its profile. */
  function traceLines(t: TracePerson): void {
    for (const n of t.notes) w.text(1, "NOTE", n);
    if (strict) return;
    if (t.edge) {
      w.line(1, "_STROM_EDGE", t.edge.missing);
      w.line(2, "_SCOPE", t.edge.scope);
      for (const h of t.edge.hypos) {
        w.line(2, "_HYPO", h.id);
        for (const j of h.joins) {
          w.line(3, "_JOIN", j.person);
          for (const v of j.variants ?? []) w.line(4, "_VAR", v);
        }
      }
    }
    if (t.island) {
      w.line(1, "_STROM_ISLAND", String(t.island.size));
      for (const h of t.island.hypos) {
        w.line(2, "_HYPO", h.id);
        for (const j of h.joins) w.line(3, "_JOIN", j);
        for (const v of h.variants ?? []) w.line(3, "_VAR", v);
      }
    }
  }

  function island(i: Island): void {
    w.line(1, "_STROM_ISLAND", String(i.people.length));
    for (const h of i.hypotheses) {
      w.line(2, "_HYPO", h.id);
      for (const j of h.joins) w.line(3, "_JOIN", j);
      if (opts.hypothesisLinks) for (const v of h.variants ?? []) w.line(3, "_VAR", v);
    }
    if (i.held) w.line(2, "_HELD", String(i.held));
  }

  function story(st: Story | undefined): void {
    if (!st) return;
    if (strict) {
      w.text(1, "NOTE", [st.title, st.text, st.note].filter(Boolean).join("\n\n"));
      return;
    }
    w.line(1, "_STORY");
    w.line(2, "TYPE", "vypraveni");
    if (st.title) w.text(2, "TITL", st.title);
    w.line(2, "STAT", st.status === "final" ? "hotovo" : "navrh");
    w.text(2, "TEXT", st.text);
    const data = (level: number, facts: string[]) => {
      for (const id of facts) {
        const e = eventById.get(id);
        if (!e || e.retracted) continue;
        const cites = [...new Set(e.citations.map((c) => c.source))].join(", ");
        w.line(level, "DATA", clipChars([e.kind, e.date, e.place, e.value, cites ? `[${cites}]` : ""].filter(Boolean).join(" "), 200));
      }
    };
    // the sources it rests on — those its facts cite, those of its background and those its text names by ID — each a
    // record of the file, so a reader shows their titles and addresses even where the text names none (found
    // 2026-11-03); an app that does not read them passes them by
    const sour = (level: number, v: Pick<Story, "facts" | "sources" | "text" | "title" | "note">) => {
      for (const s of storySources(tree, v, eventById)) {
        if (!sourceById.has(s.id)) continue;
        citedSources.add(s.id);
        w.line(level, "SOUR", x(s.id));
      }
    };
    data(2, st.facts);
    if (st.note) w.text(2, "NOTE", st.note);
    sour(2, st);
    // the new version of a story the user approved: it waits for them, the approved one stays (an app that shows it)
    if (st.draft && opts.storyDrafts) {
      w.line(2, "_DRAFT");
      if (st.draft.title) w.text(3, "TITL", st.draft.title);
      w.text(3, "TEXT", st.draft.text);
      data(3, st.draft.facts);
      if (st.draft.note) w.text(3, "NOTE", st.draft.note);
      sour(3, st.draft);
      w.line(3, "_AT", st.draft.at.slice(0, 10));
    }
  }

  /**
   * A source citation at `level`: when the record was made as DATA DATE (5.5.1), the quote as DATA TEXT —
   * for Strom also where in the entry the fact was read, when that is not the source's PAGE; returns the
   * quote when it has to go into a note (Strom does not read DATA TEXT yet).
   */
  /** Citations in the order of spec 095 K1.1 (core/citeorder.ts): the stored order stays as it is. */
  function ordered(citations: readonly Citation[], fact?: OrderOf): Citation[] {
    return orderCitations(citations, (id) => sourceById.get(id), fact);
  }

  function citation(level: number, c: Citation, factKind?: string): string | undefined {
    const src = sourceById.get(c.source);
    if (!src) return undefined;
    citedSources.add(c.source);
    const page = strict ? (c.locator ?? composedPage(src, lang)) : stromPage(src, c);
    w.line(level, "SOUR", x(c.source));
    if (page) w.text(level + 1, "PAGE", page);
    w.line(level + 1, "QUAY", quayAt(src, c, factKind));
    if (c.main && opts.mainCitations && !strict) w.line(level + 1, "_STROM_MAIN", "Y");
    // a family tree's line in DATA TEXT also beside its PAGE (as the file gave it before)
    const where = !strict && c.locator && (c.locator !== page || src.kind === "family-tree") ? c.locator : undefined;
    const quote = [where, c.quote].filter(Boolean).join(" — ") || undefined;
    const date = entries ? src.date : undefined;
    if (date || quote) {
      w.line(level + 1, "DATA");
      if (date) w.line(level + 2, "DATE", date);
      if (quote) w.text(level + 2, "TEXT", quote);
    }
    return strict ? undefined : c.quote;
  }

  function participant(pt: Participant, on: "INDI" | "FAM", noteParts: string[], assos: { person: string; rela: string }[]): void {
    if (pt.person && opts.hidden?.has(pt.person)) return;
    const rela = RELA[pt.role] ?? "Participant";
    const linked = pt.person && personIds.has(pt.person) ? pt.person : undefined;
    // A person of the tree outside this export is named, never shown as a bare ID.
    const name = pt.name ?? (pt.person ? (personById.get(pt.person) ? displayName(personById.get(pt.person)!) : pt.person) : "");
    if (strict) {
      if (linked && on === "INDI") assos.push({ person: linked, rela });
      noteParts.push(`${L(pt.role as LabelKey)}: ${name}${pt.note ? ` (${pt.note})` : ""}`);
      return;
    }
    // a midwife whose note says she was one ("porodní bába"): "Present" with the note, as the Strom app keeps it
    const forApp = relaForApp(pt.role, pt.note);
    if (linked) {
      w.line(2, "ASSO", x(linked));
      w.line(3, "RELA", forApp);
    } else {
      w.line(2, "_WITN", name);
      w.line(3, "RELA", forApp);
    }
    if (pt.note) w.text(3, "NOTE", pt.note);
  }
}

function gedDate(d: Date): string {
  const m = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][d.getUTCMonth()];
  return `${d.getUTCDate()} ${m} ${d.getUTCFullYear()}`;
}

/** When the research wrote the file (1 _STROM_ASOF): ISO 8601 to the second in UTC ("2026-10-31T06:12:05Z"). */
export function asOfNow(d: Date = new Date()): string {
  return `${d.toISOString().slice(0, 19)}Z`;
}
