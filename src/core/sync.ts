// strom sync: a family tree coming back — from the Strom app, or another
// program's file — compared with the research, and what the user changed taken
// in without ever losing what the research rests on.
//
// Three states are compared, each read the same way (a GEDCOM snapshot):
//   base      what the research gave the app — its export at the commit the
//             file names (_STROM_HEAD), rebuilt from the tree's history;
//   incoming  the file;
//   ours      the research now.
// The user's edits are where incoming differs from base; what the research did
// since is never taken for the user undoing it. Without a base (another
// program, an older export) only additions are taken, differences are shown.
//
// Nothing is overwritten or deleted without a trace: additions go in as leads
// citing one source ("edits in the Strom app"), a lead is corrected with the
// reason, a fact a record proves that the user saw in the app and changed there
// is withdrawn with the reason, its source kept, and the user's word stands in
// its place (B091). Where the research changed it since, or nobody can tell what
// the user saw (no _STROM_HEAD, an agent's send): a conflict to decide, or — the
// user's choice (sync.edits user) — the user's word too. What the user deleted in the app
// (a state given had it) is taken away with its history, asked about when a record
// gives it; what the copy never had is only reported. One sync is
// one input, one source and one commit, and can be undone (strom sync undo).

import { renumber, renumbered, renumberedMade } from "./factnumberfix.ts";
import { refuseShared } from "./sharednumber.ts";
import { appResidenceContact, emailOf, gedcomPersonContact, joinEmails, residenceContact, sameEmails, withEmails, type AppResidence } from "./contact.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CHILD_RELATIONS, EVENT_KINDS as FACT_KINDS, MATERIAL_KINDS, NOTE_MAX, RECORD_TYPES, UNIONS, eventKind, noteWhole, treeNoteText, type AnyRecord, type RecordType, type ChildLink, type UncitedEntry, type EventShare, type ChildRelation, type Citation, type Conflict, type ConflictGone, type Event, type Family, type House, type AppClient, type Input, type Media, type MediaLink, type Name, type Note, type RetractedNote, type OriginalIds, type Participant, type ParticipantRole, type Person, type Place, type RecordSet, type Repository, type Session, type Sex, type ShorterNote, type Source, type Story, type Task, type Union, type ValueOrigin } from "./model.ts";
import { composedPage, locatorOverlap, sourceCallNumber, sourceImage } from "./sourcefields.ts";
import { checkStatus, isCompiled } from "./evidence.ts";
import { deletedSource, retractSources, restoreSources, RETRACT_MOST } from "./sourceretract.ts";
import { clearRemoved } from "./citeorder.ts";
import { phrase } from "./phrases.ts";
import { addChild, addEvent, addFamily, addName, addNote, editEvent, editPerson, findEventOwner, markPrimaryName, noteParts, retractEvent, retractPerson } from "./actions.ts";
import { exportGedcom, REFN_TYPE } from "../gedcom/export.ts";
import { children, parseGedcomText, val, type GedNode } from "../gedcom/parse.ts";
import { bothNamesRead, primaryMarkOf, settleBoth } from "./married.ts";
import { APP_COUPLE_EVENTS, APP_EVENTS, appEventMarks, appLooseFamilies, appMarriedName, appNobody, appParticipants, appPersonEvent, appUnionFacts, childRelation, detailLine, factDetails, fromFlexDate, importDate, partnersAges, marnmNames, readGedName, readGedSex, stromAppFile, type StromEvent } from "./import.ts";
import { humanAge, normalizeAge } from "./age.ts";
import { appAge, appDate } from "./appshapes.ts";
import { dateYears } from "./gdate.ts";
import { create, update } from "./records.ts";
import { decodeText, foldText, safeFolderName } from "./text.ts";
import { decodeGedcom, decodingNote, looksLikeGedcom, saidEncoding, type DecodingNote, type GedcomDecoding } from "../gedcom/encoding.ts";
import { hasHouseMark } from "./streets.ts";
import { eventMarksOf, gedcomRole, participantRole, roleWord } from "./roles.ts";
import { LABELS, labels, type LabelKey } from "../gedcom/labels.ts";
import { eventName, humanDate, humanDay } from "../cli/human.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { APP_WORDS, type AppNoted, appNotedLine, heldByApp, isExhumation, kindOfLabel } from "./labelkind.ts";
import { StromError, UsageError } from "./errors.ts";
import { jsonPrivacyOf, privacyOf } from "../gedcom/privacy.ts";
import * as git from "./git.ts";
import { blobOf, now, sourceWrites, Tree, typeOfId, type Op } from "./tree.ts";
import { settledRecord } from "./validate.ts";
import { verifyConfirm } from "./verify.ts";
import { ORIGINS_SETTLED } from "./originfix.ts";
import { eventWordsGiven } from "./eventwords.ts";
import { nameEid, parseNameEid } from "./namestatus.ts";
import { actsAsArchive } from "./state.ts";
import { appSides, claimOf, sideTaken } from "./conflicts.ts";
import { userReading } from "./readers.ts";
import { applyProposal, changedPerson, deletedImportSource, FACT_PARTS, factChanges, factRef, importSourceFor, importsOfHead, knownImportSource, markUnder, NAME_PARTS, nameRef, originOfMark, personChangedFact, primaryVerdict, proposedLine, proposeFact, proposeName, proposePrimary, proposeRetract, proposeSex, researchChangedFact, sexRef, verdictOf, type FactPart, type ImportMark, type ImportOf } from "./origin.ts";
import { APP_DATA_FAMS_ORDER, APP_DATA_SEX_UNKNOWN, APP_DATA_SOURCE_FIELDS, appDataDecidesShares, appAsksMissing, appKnowsFamsOrder, appDataMainCitation, appDataPartNotes, appReadsMainCitation, appReadsNameStatus, appSendsPartNotes, appSendsUncite, appDecidesShares, appKeepsPeriods, appKnowsNoCouple, appKeepsSourceFields, appKnowsPrimaryBoth, appKnowsPrimaryName, appReadsLineNames, appReadsLines, appReadsSurnameGroups, appShowsVerify, appWritesWhole, isAppVersion } from "./stromapp.ts";
import { lineMarkOf, lineMarks, lineagesAt, planLines, setLineMark, undoLineMark, type LineChange, type LineMark, cleanLineName, lineNames, lineNamesAt, planLineNames, setLineName, undoLineName, type LineNameChange } from "./lineages.ts";
import { Settings } from "./config.ts";
import { deletionRuns } from "./deletions.ts";
import { applySurnameChange, formsSaid, planSurnames, readMarkLines, readSurnames, surnamesAt, undoSurnameChange, type SurnameChange, type SurnameEntry, type SurnameMarks } from "./surnames.ts";
import { SURNAME_GROUPS_MARK, SURNAME_REJECTIONS_MARK } from "../gedcom/export.ts";
import { bestGrade, checkReading, readingGrade, readingResult, readingSource, surer, takeReadingImages, type ReadFact, type ReadGrade, type ReadingCheck, type ReadingMark, type ReadingRefusal } from "./readsync.ts";
import { earlierNoteTexts, editNote, restoreName, restoreNote, retractName, retractNote } from "./retractions.ts";
import { mendAll } from "./damaged.ts";
import { sourceNoteEdits } from "./sourcenote.ts";
import { APP_FROM, sentByApp } from "./originals.ts";
import { inTree, servedCopy, servedWithMedia } from "./treemedia.ts";
import { MediaReader, recordOfFile, storeRel, mimeOfForm, type MediaFact, type MediaResolve, type MediaUnreadable, type SMediaFile, type SMediaPlace } from "./appmedia.ts";
import { cleanTitle, closesCircle, familiesAsPartner, formatName, foundTitles, gedcomTitledName, markValue, parseName, primaryName, readMarkValue, sameName as sameWords, shownName, shownWith, titledName } from "./people.ts";
import { canonicalize } from "./json.ts";
import { askShorterNote, shorterAsked, shorterWaiting, SHORTER_ORIGIN } from "./shorternote.ts";
import { appIdBlocks, entryOf, idsAdded, joinIds, livePerson, matchByIds, personIndex, withoutIds, type AddedIds, type IdBlock } from "./originalids.ts";
import { noteReplacedPhoto } from "./regionslooked.ts";
import { recordsBySha } from "./shaindex.ts";
import { APP_CROPS_FILE, appItemsAt, cropOfObje, gedAppRecords, type AppCropKept, type AppItemLeft, type AppRecordsIn, type AppRefs, type PortraitIn } from "./apprecords.ts";
import { applyHouseChange, gedHouses, givenHouses, housesGone, houseWordsSaid, jsonHouses, planHouses, takeHouseWord, undoHouseAdd, undoHouseEdit, type HouseChange, type SHouse } from "./housesync.ts";
import { isAgent } from "./which.ts";
import { writableUnasked } from "./integrity.ts";
import { liveHolder, processAlive } from "./lock.ts";
import { idOrder } from "./idorder.ts";
import { ofFolder } from "./remembered.ts";
import { writeInto } from "./inside.ts";
import { addAll, keepOnly } from "./longlists.ts";

// ── snapshots ────────────────────────────────────────────────────────────────

export interface SFact {
  kind: string;
  date?: string;
  place?: string;
  value?: string;
  label?: string;
  /** What the record says of it besides (the Strom app's fields from 3.7): the cause, the age (GEDCOM form), the house. */
  cause?: string;
  age?: string;
  house?: string;
  /** A couple's fact: each partner's age (the person's key → GEDCOM form). */
  ages?: Record<string, string>;
  /** The sources it cites (keys of the snapshot's sources), with where in them. */
  cites?: SCite[];
  /** Who else the record names at it: godparents, witnesses, the officiant … */
  parts?: SPart[];
  /** Ours and base only: the fact's ID in the research. */
  id?: string;
  /** The Strom app's mark of an import (`2 _STROM_IMPORT Ix [DATE PLAC]`): read of the app's file alone. */
  mark?: ImportMark;
  /**
   * The user's confirmation against the scan (`2 _STROM_CONFIRMED YYYY-MM-DD`, spec 065): its day (or "" for a mark of
   * no day). Of the research's or the Strom app's own file alone; planSync drops it of an app below APP_SHOWS_VERIFY.
   */
  confirmed?: string;
  /**
   * The fact's ID in the research as the Strom app keeps it (`2 _STROM_EID E…`, given in the research's Strom file, spec
   * 065): read where the confirmations are. A confirmation the file lacks of a fact that carries its ID (the app saw its
   * state) is taken back (the app's "Dotazy 2", 4); a fact of it sent in another shape of the same kind is written in the
   * research's shape (sameFactShapes) — never otherwise used to pair facts.
   */
  eid?: string;
  /** The number it came under, where the person's own fact stands in the place of that one now (`id`, `eid`): inPlace. */
  under?: string;
  /** An applied `event.edit`'s before only: where the fact's values came from before (an undo puts it back). */
  prior?: { origin?: Event["origin"]; was?: Event["was"] };
  /**
   * The Strom app's mark of an event it shares among people (spec 085: `2 _STROM_SHARE <id>` + `3 _ROLE`/`3 ROLE`, its
   * JSON's `shareId` + `shareRole`): a person's fact only. Never part of factKey — a copy with it and one without are
   * the same fact.
   */
  share?: EventShare;
  /** A role at another's event (`2 _STROM_ROLE`, `3 _STROM_AT`, `4 TYPE`; the JSON's `roleAt`): never part of factKey. */
  roleAt?: SRoleAt;
  /**
   * The fact's note as the file has it (`2 NOTE` under it, the app's JSON event `note`): of a fact that is no value of
   * its own (an occupation's is its value). The research's own is its export's — the words strom says there besides
   * (the status, a quote) with the fact's note. Never part of factKey.
   */
  note?: string;
  /** What the file says of an occupation, a religion, a title besides its value: kept with a new one, never compared. */
  remark?: string;
  /**
   * The words of an event with a name, of a military service: lines of its note in the file for the app. The research's
   * own say them (`_WORDS`, in memory alone), the app's are found by their place in the note (wordsFound; "": taken off
   * there), and `rest` is the note without them. A plan makes them the fact's value (wordsRaised) — none is left then.
   */
  words?: string;
  rest?: string;
  /** Words an earlier copy of the app's took off (`words` ""), as they were: set back in a later one, they are the words again. */
  wordsWere?: string;
}

/**
 * A role at another's event as a snapshot has it: whose by the snapshot's key — a person's, or "fam:" and the partners'
 * keys of a family (famKey) —, the GEDCOM tag of that event (only where whose is said: the file gives it under it).
 */
export interface SRoleAt {
  role: ParticipantRole;
  at?: string;
  kind?: string;
}

/** Someone the record names at a fact: a person of the file (its key), or a name as written; their role. */
export interface SPart {
  role: ParticipantRole;
  person?: string;
  name?: string;
  note?: string;
}

/** A citation of a fact: the source (its key in the snapshot), the page, when the entry was written, its QUAY. */
export interface SCite {
  source: string;
  page?: string;
  date?: string;
  quay?: number;
  /** The user's main citation of the fact (`_STROM_MAIN Y`, the app's JSON `citationMain`; spec 095). */
  main?: true;
}

/** A source as a file has it: one entry of a register (the Strom app's way), or a book of older trees. */
export interface SSource {
  /** Our ID (REFN S…) — or "x:<xref>" for one the file brought. */
  key: string;
  /**
   * The file's own mark of it (its xref without the @, the JSON's id) where the key is an ID it gives (REFN S…): one the
   * research does not know (another research's number, a copy of a tree that had one) is the file's own (checkIdentity).
   */
  fileId?: string;
  title: string;
  /**
   * Who made it (AUTH; the app's JSON `author`, else its `gedcomAuthor` while the line of its note made of it stands —
   * spec 195 K5.2). The Strom app keeps it as a line of the source's note ("Author: …") and gives AUTH back while that
   * line is unchanged: an edited line comes as a line of the note (sourceAuthorIn).
   */
  author?: string;
  /** The archive's name. */
  repo?: string;
  /**
   * Where in the book: the source's page, else its first citation's — of a source given field by field (`structured`)
   * the rest of the location (_STROM_LOCATOR; none: none), its PAGE composed of the fields.
   */
  page?: string;
  /** The PAGE line as the file has it (of the record), whatever its fields say. */
  pageLine?: string;
  /**
   * Of a source given field by field, its first citation's page: an app before 3.27.0-beta.5 gave a source with no page of
   * its own that one (as an older strom read it), no page the user wrote.
   */
  citedPage?: string;
  /** The page of its first citation in the file, whoever cites it (a person's name, a couple too): the app's page of a source with none. */
  firstPage?: string;
  /** The folio or page as the book numbers it (_STROM_FOLIO; the app's JSON `folio`). */
  folio?: string;
  /** The image number(s) (_STROM_IMAGE; the app's JSON `image`). */
  image?: string;
  /** The book's call number (REPO > CALN; the app's JSON `callNumber`). */
  callNumber?: string;
  /** The location given field by field (a _STROM_FOLIO, _STROM_IMAGE or _STROM_LOCATOR on the record; a key of them in JSON): PAGE is no edit then. */
  structured?: true;
  /** The words of the entry. */
  text?: string;
  /** When the entry was written (its citations' DATA DATE). */
  date?: string;
  url?: string;
  note?: string;
  /** The quality the file gives its citations (GEDCOM QUAY 0–3), the first one. */
  quay?: number;
  /** The user ticked "transcript verified" in the app (_STROM_VERIFIED Y). */
  verified?: boolean;
  /** An entry of a reading of a document the person confirmed in the app (_STROM_READING D…, checked before taken). */
  reading?: ReadingMark;
  /** Its own files in the app's tree (1 OBJE under the source). */
  media?: SMediaPlace[];
}

/** How a file of the app's tree is read (the files of its OBJE): their bytes kept in a store as they are read, or not read at all. */
export interface ReadOptions {
  /** `resolve`: how a file the send names by its hash (_STROM_DATA, spec 133) is found beyond the store (appmedia.mediaResolver). */
  media?: false | { store?: string | undefined; resolve?: MediaResolve | undefined };
}

/**
 * The story of a person or a couple as a file gives it (1 _STORY: TITL, STAT, TEXT — spec 195 K5.1): what the user
 * writes in the Strom app (its title and text). The text normalized as a story is kept (storyText).
 */
export interface SStory {
  title?: string;
  text: string;
  /** STAT hotovo (final) or navrh (draft); none said: the user's own story of the app. */
  status?: "draft" | "final";
}

export interface SPerson {
  /** Our ID (REFN) — or "x:<xref>" for someone the file brought. */
  key: string;
  /** The file's own mark of them (its xref without the @, the JSON's id) where the key is an ID it gives (REFN P…). */
  fileId?: string;
  names: string[];
  /** M, F — or U where the file means the sex left unknown (Snapshot.sexU, U01); none: the file says nothing of it. */
  sex?: string;
  facts: SFact[];
  notes: string[];
  /** Every note under them, their facts' too: what the research has said of them (a note coming back folded is known by it). */
  said: string;
  /** The sources of the person themselves (the Strom app's sources of a person; the research's citations of their names). */
  cites?: SCite[];
  /**
   * The names of `names` after a marriage, beside the one they are shown by (NAME + TYPE married, _MARNM; the Strom app's
   * marriedSurname from its spec 010): the last one is the one now — of the app, the one it keeps; of the research's
   * file (HEAD _STROM_MARRIED_LAST), the one now by the latest marriage or the user's choice (spec 010 K4.1, K4.2).
   * Never `names[0]`.
   */
  married?: string[];
  /**
   * The name they are shown by (spec 024, the user's choice) as the Strom app sees it: "birth" (names[0]), "married|<the
   * name's key>" (the one name after a marriage the app keeps: the last), "both|<its key>" (both surnames, spec 192:
   * that name, then the birth one; from an app before APP_KNOWS_PRIMARY_BOTH "none"), "none" (no choice, or a name the app has no
   * place for); undefined where the file says nothing of it (an app before APP_KNOWS_PRIMARY_NAME, its mark missing).
   */
  primary?: string;
  /** A husband (HUSB) in a family of the file: the sex the Strom app gives someone of none (male, else female). */
  husb?: true;
  /** Their bound of a lineage the user set in the Strom app (1 _STROM_LINE): read only where the file says them (Snapshot.lines). */
  line?: LineMark;
  /** The name of a lineage the user gave by hand (1 _STROM_LINE_NAME, spec 207): read only where the file says them (Snapshot.lineNames). */
  lineName?: string;
  /**
   * The titles of the name they are shown by (NPFX / NSFX, the app's titleBefore / titleAfter): never part of
   * `names[0]`, which is the name without them.
   */
  titles?: Titles;
  /** The Strom app's marks of an import of their names (by the name's line in `names`) and of their sex (the person's, or its SEX's). */
  nameMarks?: Record<string, ImportMark>;
  /**
   * The user's confirmation of the name of their identity against the scan (`2 _STROM_CONFIRMED YYYY-MM-DD` under the
   * first NAME, spec 066 P5): its day ("" a mark of no day). Of the research's or the app's own file alone; planSync
   * drops it of an app below APP_READS_NAME_STATUS.
   */
  nameConfirmed?: string;
  /** The person the first NAME's id names (`2 _STROM_EID P….N`, the app saw its state): only for taking a confirmation back. */
  nameEid?: string;
  sexMark?: ImportMark;
  /** The mark is the SEX line's own (not the person's): only such a mark makes a changed sex the import's. */
  sexMarkOwn?: true;
  /** The IDs they had in a family tree of an import (the Strom app's `1 _STROM_IMPORT Ix` / `_STROM_XID` blocks, spec 066 K3.2). */
  ids?: IdBlock[];
  /** Their files in the app's tree: the portrait, attachments, their events'. */
  media?: SMediaPlace[];
  /**
   * The order of their families (spec 152): each by its partners' keys (famKey), as the file gives them (FAMS, the app's
   * JSON person.partnerships); only of two or more.
   */
  fams?: string[];
  /** The user set that order by hand (the Strom app's `1 _STROM_FAMS_ORDER MANUAL`, its JSON's marriageOrderManual). */
  famsManual?: true;
  /**
   * How to reach them (spec 134 U11): their e-mails — "1 RESI" / "2 EMAIL", a residence of nothing but "E-mail: x"
   * notes (the Strom app up to 3.31), "1 EMAIL"; the app's JSON emails. The same rule (core/contact.ts) for the head,
   * the file and the research: a tree nobody changed brings no change.
   */
  emails?: string[];
  /** Their story (1 _STORY, the app's JSON person.story — spec 195 K5.1). */
  story?: SStory;
}

/** The titles of a name: before it ("Ing.") and after it ("ml."). */
export interface Titles {
  before?: string;
  after?: string;
}

export interface SFamily {
  partners: string[];
  children: string[];
  facts: SFact[];
  /** The sources of the family itself (the couple, a child's parents) where no fact of it carries them. */
  cites?: SCite[];
  /** The couple's notes (1 NOTE under FAM; the Strom app's one note of a partnership). */
  notes?: string[];
  /** The couple's story (1 _STORY under FAM, the app's JSON partnership.story — spec 195 K5.1). */
  story?: SStory;
  /** Every note under it, its facts' too (the app joins a marriage's note into the couple's). */
  said?: string;
  /** Ours and base only. */
  id?: string;
  /** Of a file: the research's family of a couple one of whom is removed, their children's with the other. */
  of?: string;
  /** Who the app has as witnesses of a couple with no marriage (1 _STROM_WITNESSES Y under FAM, never beside a MARR): no marriage said by it. */
  witnesses?: SPart[];
  /** The family's mark in the file (ours and base: the research's ID). */
  xref?: string;
  /** A child who is not the partners' own (the child's PEDI, _FREL/_MREL alike): adopted, foster, step — by the child's key. */
  relations?: Record<string, string>;
  /** A child related otherwise to each parent (_FREL/_MREL, the app's parentRelTypes): by the child's key, each parent's key → birth, adopted, step, foster. */
  relationsBy?: Record<string, Record<string, string>>;
  /** What the file says of a child's tie to a parent that the research has no word for: by the child's key, the words. */
  relationsUnknown?: Record<string, string[]>;
  /** Parents of a child who are no couple (the Strom app's 1 _STROM_NO_COUPLE Y, its beta.39). */
  noCouple?: true;
  /** How the couple is bound where its facts cannot say it (Family.union). */
  union?: Union;
  /** The IDs it had in a family tree of an import (the Strom app's blocks, spec 066 K3.2). */
  ids?: IdBlock[];
  /** Its files in the app's tree: the couple's photo, attachments, its events'. */
  media?: SMediaPlace[];
}

/** The words of a _STAT (the Strom app's own, also Legacy's and FTM's) as a union, or nothing it names. */
function unionOfStat(value: string | undefined): Union | undefined {
  const v = (value ?? "").trim().toLowerCase();
  if (v === "married" || v === "divorced" || v === "separated") return v;
  if (["partners", "partner", "unmarried", "unmarried couple", "never married", "cohabiting", "living together", "domestic partnership"].includes(v)) return "partners";
  return undefined;
}

/**
 * A family's union as the research keeps it: a couple's only what its facts cannot say (partners, separated); a family
 * of one partner (married to somebody unknown — the Strom app's beta.55 with no child, its beta.56 with their children
 * too) any, from its bare MARR or DIV too: none said, the one parent's children, no couple.
 */
function unionOf(stat: Union | undefined, alone: boolean, married: boolean, divorced: boolean): Union | undefined {
  if (alone) return stat ?? (divorced ? "divorced" : married ? "married" : undefined);
  return stat === "partners" || stat === "separated" ? stat : undefined;
}

/** Where a place is on the map, as a file has it (the Strom app keeps it for the place's name). */
export interface SPlace {
  name: string;
  lat: number;
  lon: number;
}

export interface Snapshot {
  format: "gedcom" | "strom-json";
  /**
   * The file carries stories (a _STORY, a story of its JSON): a story the app was given and it no longer has is taken
   * off there — a file with none (an app that does not carry them, or every story taken off) only says so (spec 195).
   */
  stories?: true;
  /** The research the file is of (_STROM_TREE), and the state of it (_STROM_HEAD). */
  treeId?: string;
  head?: string;
  persons: Map<string, SPerson>;
  families: SFamily[];
  /** The places with coordinates, by placeKey. */
  places?: Map<string, SPlace>;
  /** The sources, by key. */
  sources?: Map<string, SSource>;
  /** How the user's transcripts count (the Strom app's setting, _STROM_TRANSCRIPTS): lead unless evidence. */
  transcripts?: "lead" | "evidence";
  /**
   * The file writes SEX U where the research's unknown stands (the Strom app's `_STROM_SEX_U Y`, its JSON's
   * `research.sexU`): a sex it gives there is the user's — no guess of the app's to tell from it.
   */
  sexU?: true;
  /** The tree of the Strom app it is (_STROM_APP_TREE): its own browser, profile or computer. */
  appTree?: string;
  /**
   * The device of the Strom app that sent it (spec 094; HEAD `1 _STROM_CLIENT <id>` with `2 NAME <name>`, the JSON's
   * `research.client`): its own ID and a name to read it by.
   */
  client?: AppClient;
  /** The imports of family trees the Strom app's file names (HEAD `1 _STROM_IMPORT Ix`, spec 066): by key. */
  imports?: Map<string, ImportOf>;
  /** The send this copy is a copy of, with the user's edits since (_STROM_SINCE R…): their edits are counted against it. */
  since?: string;
  /**
   * The send this window's data surely hold (_STROM_BASE R…), or "unsure": `since` is the tree's, whichever window sent —
   * a window that never loaded it still has the values from before (`olderWindow`). None: an app that does not say.
   */
  standsOn?: string;
  /** A send taken back, sent again (strom's own mark, _STROM_AGAIN R…): against the research as the undo left it. */
  again?: string;
  /**
   * The research's sources the person deleted in the Strom app (HEAD `1 _STROM_SOURCE_DELETED S…`, one line each; spec
   * 117 K1.4): the research deletes them too (core/sourceretract.ts) when the file may say so — never a source merely missing.
   */
  sourcesDeleted?: string[];
  /**
   * What this very send of the Strom app carries (HEAD `1 _STROM_FIELDS contact,titles,…`, spec 1222 D1): a value of
   * these it was given and lacks is one the user deleted; a word missing says the send left the field out — nothing is
   * inferred. Undefined: an app before the line — nothing new is inferred of it.
   */
  fields?: Set<string>;
  /** People the user joined into another in the app (HEAD `1 _STROM_MERGED P…`, `2 _INTO P…`, spec 1222 D2): the one gone → the one of the file who has their facts now. */
  merged?: Map<string, string>;
  /** The Strom app's version that wrote the file (its HEAD: 1 SOUR STROM, 2 VERS). */
  appVersion?: string;
  /** The data version of the Strom app's JSON the file is (its `version`): the gates of what it decides by it. */
  dataVersion?: number;
  /**
   * The file is of a Strom app that keeps a source's location field by field (its 3.27.0-beta.5, its JSON's data version
   * 18): a folio, image or call number it was given and does not give back is one the user removed (spec 075, B).
   */
  fieldsKept?: true;
  /**
   * The groups of a surname's forms the user made one family, and the suggestions rejected (the header's notes "Strom
   * surname-variant groups|rejections", core/surnames.ts): undefined where neither note is there.
   */
  surnames?: SurnameMarks;
  /**
   * The file says the bounds of a lineage the user set (its header's 1 _STROM_LINES Y, the Strom app from 3.19): each
   * person's `line` is all of them, none is none. Undefined: the file says nothing of them (an older app).
   */
  lines?: true;
  /** The same of the names of lineages given by hand (its header's 1 _STROM_LINE_NAMES Y, the Strom app from 3.42): each person's `lineName`. */
  lineNames?: true;
  problems: string[];
  /** How the file was read (readTreeFile): a Windows code page it was in, the characters it could not read. */
  decoding?: DecodingNote;
  /** The files of the app's tree it carries (OBJE), each once: its key (the original's hash, else its bytes') → the file. */
  media?: Map<string, SMediaFile>;
  /** Files whose data could not be read: said, never written (media.unreadable). */
  mediaUnreadable?: MediaUnreadable[];
  /** A file of the app: the state of the research its events' words are told by (wordsFound; its own, else the one of the send it stands on). */
  wordsHead?: string;
  /** The houses the Strom app keeps (`0 @Hn@ _HOUSE`, its data version 27; its JSON's houses; core/housesync.ts), by their xref (the JSON's: key). */
  houses?: Map<string, SHouse>;
  /**
   * What only the Strom app keeps of its tree (spec 168 U2, core/apprecords.ts): its lists, views of the table and the
   * header's marks — only of the app's GEDCOM; `persons`: the file's people by their xref (no @) → their key here.
   */
  appRecords?: AppRecordsIn & { persons: Map<string, string> };
}

const OUR_ID = /^P\d{4,}$/;
const OUR_SOURCE = /^S\d{4,}$/;

const fold = (s: string | undefined) => (s ? foldText(s).replace(/\s+/g, " ").trim() : "");
/** Lower case, accents kept: "Dvořak" is not "Dvořák" — a corrected accent is an edit. */
const exact = (s: string | undefined) => (s ? s.normalize("NFC").toLocaleLowerCase().replace(/\s+/g, " ").trim() : "");
/** As exact, the case kept: a place or a value whose case alone the user changed (K1215) — never a key of a pairing. */
const cased = (s: string | undefined) => (s ? s.normalize("NFC").replace(/\s+/g, " ").trim() : "");
/** Christening and baptism are one fact here, as in the import. */
/** A kind for a comparison: a christening is a baptism; a graduation the Strom app keeps as education (it reads GRAD so, 1130). */
export const kindOf = (k: string) => (k === "CHR" ? "BAPM" : k === "GRAD" ? "EDUC" : k);
/** A fact for a comparison. An event's label only where nothing else tells it apart: it is in the language of whoever wrote it. */
export const factKey = (f: SFact) => [kindOf(f.kind), f.date ?? "", exact(f.place), exact(f.value), f.date || f.place ? "" : isExhumation(f) ? "exhumation" : fold(f.label)].join("|");
/** A name for a comparison: "? /Novák/", "Jan //" and "Jan /?/" are the names the research has. */
const nameKey = (n: string) => exact(n.replace(/[/?]/g, " "));

/** Titles as a snapshot keeps them: none when neither is said. */
function titlesFrom(before: unknown, after: unknown): Titles | undefined {
  const [b, a] = [cleanTitle(before), cleanTitle(after)];
  return b || a ? { ...(b ? { before: b } : {}), ...(a ? { after: a } : {}) } : undefined;
}

/**
 * A person of the file whose name says no titles (no NPFX / NSFX, no titleBefore / titleAfter) where the research's
 * name has them: an app that reads no titles (the Strom app before 3.10) keeps them in the name — the research gives
 * them in the NAME line ("Ing. Jan /Novák/ ml." comes back "Ing. Jan /Novák ml./"). Found there, they are the person's
 * titles still, taken off the name: never a new name, never a title taken away. Where the name has them no more, the
 * user took them off (an app of titles or not: what it shows them as).
 */
function titlesInName(p: SPerson, known: (Titles | undefined)[]): void {
  if (p.titles || !p.names[0]) return;
  let line = p.names[0];
  const got: Titles = {};
  for (const t of known) {
    if (!t) continue;
    const found = foundTitles(line, { before: got.before ? undefined : t.before, after: got.after ? undefined : t.after });
    if (!found.before && !found.after) continue;
    line = found.line;
    if (found.before) got.before = found.before;
    if (found.after) got.after = found.after;
  }
  if (!got.before && !got.after) return;
  p.names[0] = line;
  p.titles = got;
}

/** The conflict tag of a title: GEDCOM's own (NPFX before the name, NSFX after it). */
const titleTag = (part: "before" | "after") => (part === "before" ? "NPFX" : "NSFX");

/** A conflict of a title the user edited in the Strom app, open with this word of theirs ("" none): asked already. */
function openTitleConflict(tree: Tree, id: string, part: "before" | "after", theirs: string): boolean {
  return tree
    .list<Conflict>("conflict")
    .some((x) => x.state === "open" && x.fact === titleTag(part) && x.subject[0] === id && x.claims[1]?.note === "the user's edit" && exact(x.claims[1].value) === exact(theirs));
}

/**
 * A title of the name a person is shown by set ("" taken off) — the name citing where it came from (once) — and what
 * an undo needs: the title before, the citation it added.
 */
export function setTitle(tree: Tree, owner: string, part: "before" | "after", value: string, citation: Citation | undefined, reason: string): Applied {
  const key = part === "before" ? "prefix" : "suffix";
  const shown = primaryName(tree.get<Person>(owner)!);
  const was = shown[key] ?? "";
  const cites = !!citation && !(shown.citations ?? []).some((c) => c.source === citation.source && c.locator === citation.locator);
  update<Person>(
    tree,
    owner,
    "person",
    (x) => {
      const at = x.names.indexOf(primaryName(x));
      return { ...x, names: x.names.map((n, i) => (i !== at ? n : titled({ ...n, ...(cites ? { citations: [...(n.citations ?? []), citation!] } : {}) }, key, value))) };
    },
    { op: "person.edit", summary: `${owner} title ${part} the name ${value ? `"${value}"` : "taken off"}${was ? ` (was "${was}")` : ""}`, reason },
  );
  return { do: "name.title", id: owner, before: JSON.stringify({ part, was, ...(cites ? { cited: citation } : {}) }) };
}

/** A name with this title set ("" none). */
function titled(n: Name, key: "prefix" | "suffix", value: string): Name {
  const { [key]: _gone, ...rest } = n;
  const v = cleanTitle(value);
  return v ? { ...rest, [key]: v } : rest;
}

/** A place's name as the Strom app keys its coordinates (placeKey of its places.ts): no accents, case, stops or commas. */
export const placeKey = (s: string) => foldText(s.replace(/[.,;]/g, " ")).replace(/\s+/g, " ").trim();

/** The Strom app's own key of a place's coordinates in its JSON (places.ts). */
const appPlaceKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,;]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** GEDCOM's N50.042 / E15.358 (also a bare or negative number): degrees, the south and west negative. */
function degrees(v: string | undefined, neg: string, max: number): number | undefined {
  const m = /^\s*([NSEW])?\s*(-?\d{1,3}(?:\.\d+)?)\s*$/i.exec(v ?? "");
  if (!m) return undefined;
  const n = Number(m[2]) * (m[1]?.toUpperCase() === neg ? -1 : 1);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : undefined;
}

/** The places of a GEDCOM with their MAP > LATI/LONG, wherever a PLAC is. */
function gedPlaces(records: GedNode[]): Map<string, SPlace> {
  const out = new Map<string, SPlace>();
  const walk = (n: GedNode) => {
    for (const c of n.children) {
      const map = c.tag === "PLAC" ? c.children.find((x) => x.tag === "MAP") : undefined;
      const lat = map ? degrees(val(map, "LATI"), "S", 90) : undefined;
      const lon = map ? degrees(val(map, "LONG"), "W", 180) : undefined;
      const name = c.value.replace(/\s+/g, " ").trim();
      if (lat !== undefined && lon !== undefined && name && !out.has(placeKey(name))) out.set(placeKey(name), { name, lat, lon });
      walk(c);
    }
  };
  for (const r of records) if (r.tag === "INDI" || r.tag === "FAM") walk(r);
  return out;
}

/** The same point: the Strom app keeps six decimals. */
const samePoint = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => Math.abs(a.lat - b.lat) < 5e-7 && Math.abs(a.lon - b.lon) < 5e-7;

/** The app's words of each language, folded, → the fact they are of. */
const appWords = (birth: readonly string[], death: readonly string[]): Map<string, string> =>
  new Map([...birth.map((w) => [fold(w), "BIRT"] as const), ...death.map((w) => [fold(w), "DEAT"] as const)]);

/** The Strom app's "Birth (alternative record)": a second birth or death of ours coming back as an event of its own. */
const ALTERNATIVE = appWords(APP_WORDS.altBirth, APP_WORDS.altDeath);

/** The Strom app's entry of a birth, a death (its gedcomNotes.birthRecord, deathRecord) → the fact it is of. */
const ENTRY = appWords(APP_WORDS.birthRecord, APP_WORDS.deathRecord);

/** Facts there is one of: an edit of one is a change, not a second fact. */
export const ONE = new Set(["BIRT", "BAPM", "DEAT", "BURI", "CREM", "MARR", "DIV"]);

type GedReaders = { cite?: (n: GedNode) => SCite | undefined; parts?: (n: GedNode) => SPart[]; mark?: (n: GedNode) => ImportMark | undefined; confirmed?: boolean; problems?: string[]; note?: (n: GedNode) => string; objects?: (n: GedNode, f: SFact) => void };

function gedFacts(node: GedNode, couple?: { HUSB?: string | undefined; WIFE?: string | undefined }, read: GedReaders = {}): SFact[] {
  return cleanFacts(rawFacts(node, couple, read));
}

/** What the Strom app adds of its own: an alternative birth or death as an event, a "Birth record" beside a birth, every couple married. */
function cleanFacts(facts: SFact[]): SFact[] {
  for (const f of facts) {
    const alt = f.kind === "EVEN" && f.label ? ALTERNATIVE.get(fold(f.label)) : undefined;
    if (alt) {
      f.kind = alt;
      if (f.value === f.label) delete f.value;
      delete f.label;
    }
  }
  // (an event of its own is that whatever its date and place: a fire on the day of a move, a custody on the day of a
  // death — left out for being of the same day and place as another fact, its edit in the app made a second event)
  return entriesHome(facts, false).filter((f) => !bareMarriage(f));
}

/**
 * The Strom app's entry of a birth or death (an event only to carry the people of the entry where it has no baptism or
 * burial): theirs are the birth's, the death's — or it is that birth, that death. The app gives its entries no number;
 * an event of that name with the research's own is the research's, edited and deleted as any other (`numbered`: those
 * too, against a file that numbers none — nothing tells them from the app's there).
 */
function entriesHome(facts: SFact[], numbered: boolean): SFact[] {
  let out = facts;
  for (const f of facts) {
    const of = f.kind === "EVEN" && f.label && (numbered || !(f.id || f.eid)) ? ENTRY.get(fold(f.label)) : undefined;
    if (!of) continue;
    const host = facts.find((o) => o !== f && o.kind !== "EVEN" && (o.kind === of || kindOf(o.kind) === (of === "BIRT" ? "BAPM" : "BURI")));
    if (host) {
      host.parts = mergeParts(host.parts, f.parts ?? []);
      if (!host.parts.length) delete host.parts;
      out = out.filter((x) => x !== f);
    } else {
      f.kind = of;
      delete f.label;
    }
  }
  return out;
}

/** A marriage with nothing known of it: every couple of the Strom app is "married" (its witnesses are something). */
function bareMarriage(f: SFact): boolean {
  return f.kind === "MARR" && !f.date && !f.place && !f.value && !f.parts?.length && !Object.keys(detailsOf(f)).length;
}

/** Participants of two lists, each once (the same person or name in the same role). */
function mergeParts(a: SPart[] | undefined, b: SPart[]): SPart[] {
  const out = [...(a ?? [])];
  for (const p of b) if (!out.some((x) => x.role === p.role && (p.person ? x.person === p.person : fold(x.name) === fold(p.name)))) out.push(p);
  return out;
}

/**
 * The people a file's facts name, read before all its people were: "@<ref>" → their key; one the file does not have
 * (cut out of it) is named by nobody, as the Strom app leaves them out.
 */
function resolveParts(facts: SFact[], key: (ref: string) => string | undefined): void {
  for (const f of facts) {
    if (!f.parts) continue;
    const out: SPart[] = [];
    for (const p of f.parts) {
      if (!p.person?.startsWith("@")) {
        out.push(p);
        continue;
      }
      const k = key(p.person.slice(1));
      if (k) out.push({ ...p, person: k });
      else if (p.name) out.push({ role: p.role, name: p.name, ...(p.note ? { note: p.note } : {}) });
    }
    if (out.length) f.parts = mergeParts([], out);
    else delete f.parts;
  }
}

/**
 * Whose a role at another's event was, read before all the file's people and families were: "@<ref>" → the person's
 * key, else the family's ("fam:" and its partners' keys); one the file does not have — the role alone (its kind too:
 * the file gives it only under whose).
 */
function resolveRoleAt(facts: SFact[], person: (ref: string) => string | undefined, family: (ref: string) => string | undefined): void {
  for (const f of facts) {
    if (!f.roleAt?.at?.startsWith("@")) continue;
    const ref = f.roleAt.at.slice(1);
    const at = person(ref) ?? family(ref);
    f.roleAt = { role: f.roleAt.role, ...(at ? { at } : {}), ...(at && f.roleAt.kind ? { kind: f.roleAt.kind } : {}) };
  }
}

function rawFacts(node: GedNode, couple?: { HUSB?: string | undefined; WIFE?: string | undefined }, { cite, parts, mark, confirmed, problems, note, objects }: GedReaders = {}): SFact[] {
  const out: SFact[] = [];
  for (const c of node.children) {
    if (["NAME", "SEX", "REFN", "NOTE", "FAMC", "FAMS", "HUSB", "WIFE", "CHIL", "SOUR", "OBJE", "ASSO", "_STORY"].includes(c.tag)) continue;
    const kind = eventKind(c.tag);
    if (!kind) continue;
    // a person's residence of nothing but a contact is none: its e-mails the person's (SPerson.emails)
    if (!couple && c.tag === "RESI" && residenceContact(c, note).onlyContact) continue;
    const f: SFact = { kind };
    const date = importDate(val(c, "DATE"));
    if (date) f.date = date;
    const place = val(c, "PLAC");
    if (place) f.place = place.replace(/\s+/g, " ");
    const value = c.value.trim();
    if (value && value !== "Y") f.value = value.replace(/\s+/g, " ");
    if (kind === "EVEN") f.label = val(c, "TYPE") ?? f.value ?? "EVEN";
    // a couple's residence written as an event named so (for a Strom app before its couple's events): their residence
    if (couple && kind === "EVEN" && COUPLE_RESIDENCE.has(fold(f.label))) {
      f.kind = "RESI";
      delete f.label;
    }
    details(f, val(c, "CAUS"), couple ? undefined : val(c, "AGE"), val(c, "ADDR"));
    if (couple)
      for (const role of ["HUSB", "WIFE"] as const) {
        const who = couple[role];
        const age = val(c.children.find((x) => x.tag === role), "AGE");
        const a = who && age?.trim() ? normalizeAge(age) : undefined;
        if (a) f.ages = { ...f.ages, [who!]: a };
      }
    const id = val(c, "_EID");
    if (id) f.id = id;
    const cites = cite ? children(c, "SOUR").map(cite).filter((x): x is SCite => !!x) : [];
    if (cites.length) f.cites = cites;
    const named = parts ? parts(c) : [];
    if (named.length) f.parts = named;
    const m = mark?.(c);
    if (m) f.mark = m;
    // the user's confirmation against the scan: its day as the file says it (a day of no form: a mark of no day)
    const conf = confirmed ? c.children.find((x) => x.tag === "_STROM_CONFIRMED") : undefined;
    if (conf) {
      const day = conf.value.trim().slice(0, 10);
      f.confirmed = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : "";
    }
    // the fact's ID the app was given (what it saw the state of): only for taking a confirmation back
    const eid = confirmed ? val(c, "_STROM_EID")?.trim().toUpperCase() : undefined;
    if (eid && /^E\d{1,9}$/u.test(eid)) f.eid = eid;
    // the Strom app's shared event (a person's fact) and a role at another's: whose by its xref, resolved once all are read
    const marks = eventMarksOf(c, !couple, () => undefined);
    if (marks.share) f.share = marks.share;
    if (marks.unreadable) problems?.push(`${c.tag}: the mark of a shared event "${marks.unreadable}" is no ID of one (1–64 letters and digits) — the fact taken without it`);
    if (marks.roleAt) f.roleAt = { role: marks.roleAt.role, ...(marks.atXref ? { at: `@${marks.atXref.replace(/@/g, "")}` } : {}), ...(marks.atXref && marks.roleAt.kind ? { kind: marks.roleAt.kind } : {}) };
    // its note (an occupation's NOTE is the person's: the value is the fact)
    // — what it says besides the value is kept with a new one (1222)
    const said = note ? factNote(children(c, "NOTE").map(note).join("\n")) : undefined;
    if (said) f[VALUE_KINDS.has(f.kind) ? "remark" : "note"] = said;
    // (the research's own export in memory: which lines of the note are the event's words)
    const words = id ? val(c, "_WORDS") : undefined;
    if (words) {
      f.words = words;
      const rest = withoutWords(said, words) ?? said;
      if (rest) f.rest = rest;
    }
    // the files of the app's tree the fact has (2 OBJE under it): read with the person's, the family's
    objects?.(c, f);
    out.push(f);
  }
  return out;
}

/** A fact's cause, age and house as the file has them, in the research's form (an age it cannot read: none) — as strom intake reads them (factDetails). */
function details(f: SFact, cause: string | undefined, age: string | undefined, house: string | undefined): void {
  const { ageAsWritten: _unread, ...said } = factDetails(cause, age, house);
  Object.assign(f, said);
}

/** The details of a fact the research compares, besides the partners' ages. */
const DETAILS = ["cause", "age", "house"] as const;

/** A couple's residence as an event of that name (the export's label in any language). */
const COUPLE_RESIDENCE = new Set(["en", "cs", "de", "pl", "sk"].map((l) => fold(labels(l)("RESI"))));

/** The words the export puts in a fact's note for its status alone (a lead, a possible fact), in any language. */
const STATUS_WORDS = new Set(["en", "cs", "de", "pl", "sk"].flatMap((l) => (["lead", "possible"] as const).map((k) => fold(labels(l)(k)))));

/**
 * A fact the research gave the Strom app with nothing in it the app keeps (1130): no date, place, value or label, no
 * cause, age or house, nobody named, no source given (a sync's own the app is never given), a note of its status alone —
 * a person's residence, a birth known only to have been. The app leaves such a fact out of what it sends (found: a
 * residence of an imported tree, "no longer in it" on every send), so its missing is no word of the user's. Only those
 * two (checked against the app 3.34: its exporter writes no birth of nothing, its parser takes a person's residence of
 * nothing for a contact alone); a death of nothing it sends as DEAT Y, any other fact of nothing as its own event, so
 * theirs missing is the user's deletion.
 */
const BARE_DROPPED = new Set(["BIRT", "RESI"]);
function bareFact(f: SFact, family: boolean): boolean {
  if (family || !BARE_DROPPED.has(f.kind)) return false;
  if (f.date || f.place || f.value || f.label || f.cause || f.age || f.house || f.parts?.length || f.cites?.length) return false;
  if (f.ages && Object.keys(f.ages).length) return false;
  return (f.note ?? "").split("\n").every((line) => !line.trim() || STATUS_WORDS.has(fold(line)));
}

/**
 * What the Strom app holds of a fact the research gave it, and so sends back when nobody touched it; undefined — nothing:
 * the whole of it a line of a note (a retirement), or left out (a birth of a cause alone). Only what is held can be
 * missing by the user's hand: every "gone from the file" — the fact, a detail of it, who was at it — asks here (1223 D1).
 */
export function appHolds(f: SFact, family: boolean): SFact | undefined {
  const held = heldByApp(f);
  return held && !bareFact(held, family) && !bareMarriage(held) ? held : undefined;
}

/** What a fact says besides, one entry each: cause, age, house, and "ages:<key>" for a partner's age. */
export function detailsOf(f: { cause?: string | undefined; age?: string | undefined; house?: string | undefined; ages?: Record<string, string> | undefined }): Record<string, string> {
  const out: Record<string, string> = {};
  for (const d of DETAILS) if (f[d]) out[d] = f[d]!;
  for (const [who, a] of Object.entries(f.ages ?? {})) if (a) out[`ages:${who}`] = a;
  return out;
}

/** Whether two facts say the same details (a house, an age, a cause…): what factKey leaves out. */
function sameDetails(a: SFact, b: SFact): boolean {
  const [x, y] = [detailsOf(a), detailsOf(b)];
  return Object.keys(x).every((d) => exact(x[d]) === exact(y[d]));
}

/** Every note under a record, its facts' and citations' too, as one text. */
function allNotes(n: GedNode, noteText: (n: GedNode) => string): string {
  const out: string[] = [];
  const walk = (x: GedNode) => {
    for (const c of x.children) {
      if (c.tag === "NOTE" || c.tag === "TEXT" || c.tag === "PAGE" || c.tag === "PLAC" || c.tag === "ADDR") out.push(c.tag === "NOTE" ? noteText(c) : c.value);
      walk(c);
    }
  };
  walk(n);
  return out.join("\n");
}

/** Words of a text, folded; numbers too (house numbers, years). */
const wordsOf = (t: string) => foldText(t).match(/[\p{L}\p{M}\p{N}]{2,}/gu) ?? [];

/** The words of a text's labels — what stands before a colon on a line ("Birth:", "Address: "): the app's own in its shapes. */
const labelWords = (t: string) => new Set(t.split("\n").flatMap((l) => l.split(":").slice(0, -1).flatMap(wordsOf)));

/**
 * A note the research has said already, folded into another shape by the app ("Birth: Address: čp. 35 …" of a
 * fact's notes): hardly a word of it that the research has not.
 */
function knownNote(text: string, said: Set<string>): boolean {
  const w = new Set(wordsOf(text));
  const unknown = [...w].filter((x) => !said.has(x));
  if (unknown.length <= w.size * 0.2) return true;
  // a word or two of the app's own labels ("Birth:", "Address:") in front of what the research said — never a short
  // note all new, nor the user's word beside one the research has (B-2: "Kim z matriky", the name and a word)
  const labels = labelWords(text);
  return unknown.length < 3 && unknown.length * 2 <= w.size && unknown.every((x) => labels.has(x));
}

/** The clauses of a line, each its words in order as compared; one before a colon is a label ("Birth:", "Address:"). */
function clausesOf(line: string): { words: string; label: boolean }[] {
  return [...line.matchAll(/([^:.,;!?()„“”"«»–—\n]*)([:.,;!?()„“”"«»–—\n]|$)/gu)].map((m) => ({ words: wordsOf(m[1]!).join(" "), label: m[2] === ":" })).filter((c) => c.words);
}

/**
 * What the research said, clause by clause, for telling the app's own shape of it from a line written with its words:
 * a line made of its words alone, none of its clauses in the order the research wrote them, is the user's ("father bought
 * the house" added under a long note of the family — the longer the note, the more words it had "said" already; 1222).
 */
function saidClauses(said: string[]): (line: string) => boolean {
  let whole: string | undefined;
  return (line) => {
    whole ??= said.flatMap((t) => t.split(/\n+/)).map((l) => `|${clausesOf(l).map((c) => c.words).join("|")}|`).join("");
    const parts = clausesOf(line);
    return parts.every((c) => c.label || whole!.includes(`|${c.words}|`));
  };
}

/**
 * What the user wrote behind one of these lines on the same line (the end of a note's box in the app: "… by the record.
 * Died of typhus."): the text behind the longest of them, the app's label before it left out; undefined — none begins it.
 */
function behindLine(line: string, lines: readonly string[]): string | undefined {
  const l = noteLine(line);
  const label = /^[^:]{1,40}: /u.exec(l)?.[0].length ?? 0;
  let tail: string | undefined;
  for (const start of new Set([0, label])) {
    const rest = l.slice(start);
    for (const x of lines) {
      // the line ends there: no longer word of it (typed right behind a full stop is behind it)
      if (!x || rest.length <= x.length || !rest.startsWith(x) || (/[\p{L}\p{M}\p{N}]$/u.test(x) && /^[\p{L}\p{M}\p{N}]/u.test(rest.slice(x.length)))) continue;
      const behind = rest.slice(x.length).trim();
      // (" · ": the app's own join of what a fact says)
      if (!behind.startsWith("·") && wordsOf(behind).length && (tail === undefined || behind.length < tail.length)) tail = behind;
    }
  }
  return tail;
}

/** What the user wrote behind a line the app made of a fact it has no field for (appNotedLine), on the same line. */
export function behindNoted(line: string, noted: Pick<AppNoted, "upTo">): string | undefined {
  const l = noteLine(line);
  // (its name alone is no such line to write behind: a changed day is the user's line, whole)
  const named = /(?<=[^:]): \S/u.exec(l);
  if (!named) return undefined;
  const inWord = (i: number) => /[\p{L}\p{M}\p{N}]/u.test(l[i]!) && /[\p{L}\p{M}\p{N}]/u.test(l[i - 1]!);
  // (a character of two code units, a rare Chinese one or an emoji: never its half)
  const half = (i: number) => /^[\uD800-\uDBFF][\uDC00-\uDFFF]$/.test(l.slice(i - 1, i + 1));
  const at = noted.upTo(l, (i) => i >= named.index + 3 && i < l.length && !inWord(i) && !half(i));
  if (at === undefined) return undefined;
  const behind = l.slice(at).replace(/^[\s.,;]+/u, "");
  return !/^[·:]/u.test(behind) && wordsOf(behind).length ? behind : undefined;
}

/** A line of a note as compared: NFC, its spaces one (the app joins what GEDCOM splits). */
export const noteLine = (t: string): string => {
  const had = noteLines.get(t);
  if (had !== undefined) return had;
  const line = t.normalize("NFC").replace(/\s+/g, " ").trim();
  if (noteLines.size >= 20_000) noteLines.clear();
  noteLines.set(t, line);
  return line;
};
/** The lines compared lately (a plan compares each of a research's lines several times over). */
const noteLines = new Map<string, string>();

/** A note sent as compared with the one it may be the beginning of: a character the cut broke at its end (U+FFFD, half of a pair) left out. */
export const sentNote = (sent: string) => noteLine(sent.replace(/(?:\uFFFD|[\uD800-\uDBFF])+$/u, ""));

/**
 * Whether a note sent (`sent`) is the beginning alone of a longer one (`whole`): cut short — as the Strom app 3.28.0
 * sent the note of someone a fact names (its first line), and a tree it kept since sends it still. Compared as lines
 * (noteLine, sentNote), decomposed: a cut between a letter and its accent ("sedla" of "sedlák") is a beginning too. No
 * `whole`: no.
 */
export function cutShort(sent: string, whole: string | undefined): boolean {
  if (!whole) return false;
  const a = sentNote(sent).normalize("NFD");
  const b = noteLine(whole).normalize("NFD");
  return a.length > 0 && a.length < b.length && b.startsWith(a);
}

/** A change that asks the person (a participant's note sent shorter than the research's): written as a task, though nothing of it is. */
export const asksPerson = (c: Change) => c.code === "note.shorter";

/** What a change of a participant's note sent shorter asks the person (core/shorternote.ts): none without the fact or the notes. */
export function shorterOf(c: Pick<Change, "was" | "part" | "wasPart">): ShorterNote | undefined {
  const [p, w] = [c.part, c.wasPart];
  if (!c.was?.id || !p?.note || !w?.note) return undefined;
  return { event: c.was.id, role: w.role, ...(w.person ? { person: w.person } : { name: w.name ?? "" }), sent: sentNote(p.note), whole: noteLine(w.note) };
}

/** A line strom intake writes into a fact's note itself: what a file said that the fact has no place for. */
/**
 * The lines of `was` the lines of `now` replace (spec 195 K3.1): the two aligned by their longest common run of lines,
 * between two lines both have each line of `was` gone paired in order with a line of `now` come in the same place.
 * Pairs of indices; none past ALIGN_MAX lines either side (no pairing guessed in a note that long).
 */
function replacedLines(was: string[], now: string[]): [number, number][] {
  return aligned(was, now).replaced;
}
/** The lines both have, in one order (as replacedLines aligns them): pairs of indices. */
const bothLines = (was: string[], now: string[]): [number, number][] => aligned(was, now).kept;
function aligned(was: string[], now: string[]): { replaced: [number, number][]; kept: [number, number][] } {
  const [out, kept]: [number, number][][] = [[], []];
  if (!was.length || !now.length || was.length > ALIGN_MAX || now.length > ALIGN_MAX) return { replaced: out!, kept: kept! };
  const m = was.length;
  const n = now.length;
  const lcs: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) lcs[i]![j] = was[i] === now[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  let [i, j] = [0, 0];
  let gone: number[] = [];
  let came: number[] = [];
  const flush = () => {
    for (let k = 0; k < Math.min(gone.length, came.length); k++) out!.push([gone[k]!, came[k]!]);
    [gone, came] = [[], []];
  };
  while (i < m || j < n) {
    if (i < m && j < n && was[i] === now[j]) {
      flush();
      kept!.push([i++, j++]);
    } else if (j >= n || (i < m && lcs[i + 1]![j]! >= lcs[i]![j + 1]!)) gone.push(i++);
    else came.push(j++);
  }
  flush();
  return { replaced: out!, kept: kept! };
}
/** So many lines of a note at most are aligned line by line. */
const ALIGN_MAX = 400;

/**
 * Whether a line of the research's note is still somewhere in what a file says of its owner (`there`, one line as
 * noteLine makes it): whole, or its beginning — an app may keep a long note cut short (spec 195: a cut is no removal).
 */
export function stillSaid(there: string, line: string): boolean {
  if (there.includes(line)) return true;
  const start = [...line].slice(0, STILL_SAID_START).join("");
  return start.length < line.length && there.includes(start);
}
/** So many characters of a line's beginning tell it is still there (cut short by the app or not). */
const STILL_SAID_START = 40;

export const STROM_NOTE_LINE = /^(?:source there|date as written|age as written): |^(?:husband|wife) aged /u;

/**
 * A line the export for the app puts into a fact's note besides the fact's own note, in any language a strom wrote it
 * in (the research's language changed, an older strom's English): the fact's status, a record's words, the ages.
 */
const EXPORT_SAYS = Object.values(LABELS).map((l) => ({ exact: [l.lead, l.possible].map(noteLine), starts: [`${l.quote}: „`, `${l.age}: `].map((s) => s.normalize("NFC")) }));
export const exportSays = (line: string) => EXPORT_SAYS.some((x) => x.exact.includes(line) || x.starts.some((s) => line.startsWith(s)));

/**
 * A fact's note as compared: its lines as compared, none empty, without the labelled details the Strom app writes
 * back into it ("Věk: 61 let" — the fact's age, compared as one); undefined when nothing is left.
 */
export function factNote(text: string): string | undefined {
  const lines = text.split(/\r?\n/).map(noteLine).filter((l) => l && !detailLine(l));
  return lines.length ? lines.join("\n") : undefined;
}
/** What a fact's note says of its own: without the lines strom writes there for the export (its status, a quote) — the app sends none of those back. */
const ownWords = (f: SFact | undefined): string => (factNote(f?.note ?? "") ?? "").split("\n").filter((l) => !STROM_NOTE_LINE.test(l) && !exportSays(l)).join("\n");
/** A fact as a window has it, to tell whether it changed it: its value, details and note, without the lines strom itself puts into the note (the app sends none of them back). */
const factSaid = (f: SFact) => `${factKey(f)}\n${JSON.stringify(detailsOf(f))}\n${ownWords(f)}`;

/** The words of a line as the user wrote them (lower case, accents kept, a letter alone too): what an edit changes. */
const lineWords = (t: string) => new Set(t.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []);

/**
 * Of the research's lines, the one this line is an edit of: at least `share` of the words of the longer of the two in
 * both (a year changed, a name corrected, a word added or taken away), the most of them.
 */
export function closest<T extends { line: string }>(ours: T[], line: string, share: number): T | undefined {
  const w = lineWords(line);
  let best: T | undefined;
  let most = 0;
  for (const x of ours) {
    const v = lineWords(x.line);
    const both = [...w].filter((y) => v.has(y)).length;
    if (both && both >= share * Math.max(w.size, v.size) && both > most) [best, most] = [x, both];
  }
  return best;
}

/** A note with one of its lines (as compared) another: the first such line, the others as they are. */
function swapLine(text: string, was: string, now: string): string {
  const lines = text.split("\n");
  const i = lines.findIndex((l) => noteLine(l) === was);
  if (i >= 0) lines[i] = now;
  return lines.join("\n");
}

/**
 * A note with one of its lines another (swapLine over its whole text): a note longer than one holds kept so — its
 * beginning and the whole (a note of the user's own tree), else the text alone.
 */
/** A note as a tree's note keeps it (treeNoteText): NFC, no spaces before a line's end, trimmed. */
function wholeNote(text: string): string {
  return text.normalize("NFC").replace(/\s+\n/g, "\n").trim();
}

function swapNoteLine(n: Note, was: string, now: string): Note {
  const { whole: _whole, ...rest } = n;
  const text = swapLine(noteWhole(n), was, now);
  return { ...rest, ...(text.length > NOTE_MAX ? treeNoteText(text) : { text }) };
}

/** The line only adds words around the research's ("Address: čp. 35" of "čp. 35"): the app's own shape, no line of its own. */
function onlyAdds(ours: string, line: string): boolean {
  const w = lineWords(line);
  return [...lineWords(ours)].every((y) => w.has(y));
}

/**
 * A tree the Strom app sent the bridge, with the version the app said with it (X-Strom-App-Version, ?app=) as its HEAD's
 * 2 VERS under 1 SOUR STROM, where the file names no version of the app (the app writes "1.0" there): the file is read
 * as the app that wrote it means it ("? /Unknown/" before 3.10.0-beta.7: no surname; T08b). A version of the app the
 * file says, another program's file, or no version said: as it came.
 */
export function stampAppVersion(text: string, version: string | undefined): string {
  if (!version || !isAppVersion(version)) return text;
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const next = lines.findIndex((l, i) => i > 0 && /^\s*0\s/.test(l));
  const end = next < 0 ? lines.length : next;
  const sour = lines.findIndex((l, i) => i < end && /^\s*1\s+SOUR\s+STROM\s*$/.test(l));
  if (sour < 0) return text;
  for (let i = sour + 1; i < end && /^\s*(?:[2-9]|\d{2,})\s/.test(lines[i]!); i++) {
    const vers = /^\s*2\s+VERS(?:\s+(.*))?$/.exec(lines[i]!);
    if (!vers) continue;
    if (isAppVersion((vers[1] ?? "").trim())) return text;
    lines[i] = `2 VERS ${version}`;
    return lines.join(eol);
  }
  lines.splice(sour + 1, 0, `2 VERS ${version}`);
  return lines.join(eol);
}

/**
 * The reading a source of the app is an entry of: 1 _STROM_READING D… (2 _STROM_ENTRY e…), and the originals its
 * excerpts are cut from (2 _STROM_SHA under its OBJE, or 1 _STROM_SHA of its own).
 */
function readingMarkOf(r: GedNode): { reading?: ReadingMark } {
  const n = r.children.find((c) => c.tag === "_STROM_READING");
  const id = n?.value.trim();
  if (!n || !id) return {};
  const entry = val(n, "_STROM_ENTRY")?.trim();
  const shas = [...children(r, "_STROM_SHA"), ...children(r, "OBJE").flatMap((o) => children(o, "_STROM_SHA"))].map((x) => x.value.trim().toLowerCase()).filter(Boolean);
  return { reading: { id, ...(entry ? { entry } : {}), shas: [...new Set(shas)] } };
}

/** A GEDCOM file (or one of ours, in memory) as a snapshot; an unreadable one throws. */
/** The normalized text of a story (as strom story set keeps it): line ends, NFC, at most one blank line, trimmed. */
export function storyText(t: string): string {
  return t.normalize("NFC").replace(/\r\n?/g, "\n").replace(/[ \t]+$/gmu, "").replace(/\n{3,}/g, "\n\n").trim();
}

/** A story's status as a file says it (STAT hotovo / navrh, the app's final / draft). */
function storyStatus(v: unknown): SStory["status"] {
  const t = typeof v === "string" ? v.trim().toLowerCase() : "";
  return t === "hotovo" || t === "final" ? "final" : t === "navrh" || t === "draft" ? "draft" : undefined;
}

/** The story of a record of a GEDCOM file (its first 1 _STORY with a text; its _DRAFT is the research's, never read). */
function gedStory(r: GedNode): SStory | undefined {
  for (const n of r.children.filter((c) => c.tag === "_STORY")) {
    const text = storyText(n.children.find((c) => c.tag === "TEXT")?.value ?? "");
    if (!text) continue;
    const title = storyText(n.children.find((c) => c.tag === "TITL")?.value ?? "");
    const status = storyStatus(n.children.find((c) => c.tag === "STAT")?.value);
    return { ...(title ? { title } : {}), text, ...(status ? { status } : {}) };
  }
  return undefined;
}

/** The story of a person or a partnership of the app's JSON (person.story, partnership.story). */
function jsonStory(v: unknown): SStory | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as { title?: unknown; text?: unknown; status?: unknown };
  const text = typeof o.text === "string" ? storyText(o.text) : "";
  if (!text) return undefined;
  const title = typeof o.title === "string" ? storyText(o.title) : "";
  const status = storyStatus(o.status);
  return { ...(title ? { title } : {}), text, ...(status ? { status } : {}) };
}

export function readGedcom(text: string, lang = "en", opts: ReadOptions = {}): Snapshot {
  const parsed = parseGedcomText(text);
  const problems = parsed.problems;
  // a person of both surnames (spec 192) in the shape of a file for other programs: as the Strom file has them
  const records = parsed.records.map((r) => (r.tag === "INDI" ? bothNamesRead(r) : r));
  const head = records.find((r) => r.tag === "HEAD");
  /** A file of the Strom app (its HEAD: 1 SOUR STROM): its own ways of writing are read as it means them. */
  const fromApp = stromAppFile(head);
  // the research's own file (what it gave the app, the research now): it says every choice of a name shown by
  const research = val(head, "SOUR")?.trim() === "STROM_RESEARCH";
  // what only the Strom app or the research writes of the user's readings (a transcript that counts, one verified): from
  // any other program's file nothing — its words never make the user a reader or a fact more than a lead (spec 022 O4)
  const trusted = fromApp.app || research;
  const notes = new Map(records.filter((r) => r.tag === "NOTE" && r.xref).map((r) => [r.xref!, r.value]));
  const noteText = (n: GedNode) => (/^@[^@]+@$/.test(n.value.trim()) ? (notes.get(n.value.trim()) ?? "") : n.value);
  // the sources: ours by their REFN, the file's own by their xref
  const sources = new Map<string, SSource>();
  const sourceKeys = new Map<string, string>();
  const repoNames = new Map(records.filter((r) => r.tag === "REPO" && r.xref).map((r) => [r.xref!, val(r, "NAME")?.trim() ?? ""]));
  for (const r of records.filter((x) => x.tag === "SOUR" && x.xref)) {
    const refn = val(r, "REFN")?.trim();
    const key = refn && OUR_SOURCE.test(refn) && !sources.has(refn) ? refn : `x:${r.xref!.replace(/@/g, "")}`;
    sourceKeys.set(r.xref!, key);
    const repo = r.children.find((c) => c.tag === "REPO");
    const repoName = repo ? (/^@[^@]+@$/.test(repo.value.trim()) ? repoNames.get(repo.value.trim()) : repo.value.trim()) || val(repo, "NAME") : undefined;
    const text = r.children.find((c) => c.tag === "TEXT");
    const pageLine = val(r, "PAGE")?.trim();
    // the location field by field (spec 075): the fields count, PAGE is composed of them; else PAGE is the location
    const structured = r.children.some((c) => c.tag === "_STROM_FOLIO" || c.tag === "_STROM_IMAGE" || c.tag === "_STROM_LOCATOR");
    const page = structured ? val(r, "_STROM_LOCATOR")?.trim() : pageLine;
    const folio = structured ? val(r, "_STROM_FOLIO")?.trim() : undefined;
    const image = structured ? val(r, "_STROM_IMAGE")?.trim() : undefined;
    const callNumber = repo ? val(repo, "CALN")?.trim() : undefined;
    const url = val(r, "WWW")?.trim();
    const note = children(r, "NOTE").map(noteText).map((t) => t.trim()).filter(Boolean).join("\n\n");
    const author = val(r, "AUTH")?.normalize("NFC").trim();
    sources.set(key, {
      key,
      ...(key.startsWith("x:") ? {} : { fileId: r.xref!.replace(/@/g, "") }),
      title: (val(r, "TITL") ?? "").replace(/\s+/g, " ").trim(),
      ...(author ? { author } : {}),
      ...(repoName?.trim() ? { repo: repoName.trim() } : {}),
      ...(page ? { page } : {}),
      ...(pageLine ? { pageLine } : {}),
      ...(folio ? { folio } : {}),
      ...(image ? { image } : {}),
      ...(callNumber ? { callNumber } : {}),
      ...(structured ? { structured: true as const } : {}),
      ...(text?.value.trim() ? { text: text.value.trim() } : {}),
      ...(url ? { url } : {}),
      ...(note ? { note } : {}),
      ...(trusted && /^y(es)?$/i.test(val(r, "_STROM_VERIFIED")?.trim() ?? "") ? { verified: true } : {}),
      ...(trusted ? readingMarkOf(r) : {}),
    });
  }
  const cite = (n: GedNode): SCite | undefined => {
    const key = sourceKeys.get(n.value.trim());
    if (!key) return undefined;
    const page = val(n, "PAGE")?.trim();
    const date = importDate(val(n.children.find((c) => c.tag === "DATA"), "DATE"));
    const q = Number.parseInt(val(n, "QUAY") ?? "", 10);
    const main = /^y(es)?$/i.test(val(n, "_STROM_MAIN")?.trim() ?? "");
    return { source: key, ...(page ? { page } : {}), ...(date ? { date } : {}), ...(q >= 0 && q <= 3 ? { quay: q } : {}), ...(main ? { main: true as const } : {}) };
  };
  // who else a record names at a fact: a person of the file (resolved to their key once all are read), or a name
  const partsOf = (c: GedNode): SPart[] => {
    const out: SPart[] = [];
    for (const n of c.children) {
      if (n.tag !== "ASSO" && n.tag !== "_WITN" && n.tag !== "WITN") continue;
      const v = n.value.replace(/\s+/g, " ").trim();
      if (!v) continue;
      // GEDCOM 7: a ROLE (with its PHRASE) before a RELA, as the intake reads it (core/import.ts)
      const roleNode = n.tag === "ASSO" ? children(n, "ROLE")[0] : undefined;
      const g7 = roleNode ? gedcomRole(roleNode.value, val(roleNode, "PHRASE"), lang) : undefined;
      const noted = children(n, "NOTE").map(noteText).join(" ").replace(/\s+/g, " ").trim();
      const { role, note } = g7 ? { role: g7.role, note: [g7.note, noted].filter(Boolean).join("; ") } : participantRole(val(n, "RELA"), noted, n.tag === "ASSO" ? "other" : "witness");
      out.push({ role, ...(n.tag === "ASSO" ? { person: `@${v.replace(/@/g, "")}` } : { name: v }), ...(note ? { note } : {}) });
    }
    return out;
  };
  // the imports of family trees the app names, and its marks of them: of the app's file alone — another program's
  // `_STROM_IMPORT` is never read (its values are all the import's of strom's own key, core/import.ts)
  const imports = fromApp.app ? importsOfHead(head) : undefined;
  const markOf = (n: GedNode | undefined) => markUnder(n, imports);
  // the user's confirmations against the scan (spec 065): of the research's or the app's own file alone
  // the files of the app's tree (its OBJE): read one at a time, their bytes kept as they are read when a store is given
  const objects = opts.media === false ? undefined : new MediaReader(records, { store: opts.media?.store, resolve: opts.media?.resolve, problems, note: noteText });
  const unreadable: MediaUnreadable[] = [];
  const factObjects = new Map<SFact, { nodes: GedNode[]; eid?: string }>();
  const onFact = objects
    ? (c: GedNode, f: SFact) => {
        const nodes = children(c, "OBJE");
        const eid = val(c, "_STROM_EID")?.trim().toUpperCase();
        if (nodes.length) factObjects.set(f, { nodes, ...(eid && /^E\d{1,9}$/u.test(eid) ? { eid } : {}) });
      }
    : undefined;
  /** The places of the files a person or a family has: the record's own OBJE, then its facts'. */
  const placesOf = (r: GedNode, facts: SFact[], at: { person?: string; family?: string[] }): SMediaPlace[] => {
    if (!objects) return [];
    const out: SMediaPlace[] = [];
    const said = (u: { unreadable: string }) => unreadable.push({ name: u.unreadable, ...(at.person ? { person: at.person } : {}), ...(at.family ? { family: at.family } : {}) });
    const own = children(r, "OBJE").map((n) => ({ n, got: objects.read(n) }));
    // a couple's photo: where any of its files says _PRIM, only the one marked Y (none: no photo — only attachments);
    // a file that says none of it (an older app): the first image, as the app reads it; the rest attachments
    const marked = own.some((o) => o.got && "key" in o.got && o.got.prim !== undefined);
    const firstPhoto = !at.family ? undefined : marked ? own.find((o) => o.got && "key" in o.got && o.got.prim) : own.find((o) => o.got && "key" in o.got && o.got.image);
    let order = 0;
    for (const { n, got } of own) {
      if (!got) continue;
      if ("unreadable" in got) {
        said(got);
        continue;
      }
      const sources = got.sources.map((x) => sourceKeys.get(x)).filter((k): k is string => !!k);
      const one = (got.portrait && at.person) || (firstPhoto && firstPhoto.got === got);
      // how the app crops a portrait (spec 168): kept as it came, never read (core/apprecords.ts)
      const crop = one && at.person && fromApp.app ? cropOfObje(n) : undefined;
      out.push({ file: got.key, order: one ? 0 : order++, ...(one && at.person ? { portrait: true as const } : one ? { photo: true as const } : {}), ...(crop ? { crop } : {}), ...(sources.length ? { sources } : {}) });
    }
    for (const f of facts) {
      const held = factObjects.get(f);
      if (!held) continue;
      let n = 0;
      for (const node of held.nodes) {
        const got = objects.read(node);
        if (!got) continue;
        if ("unreadable" in got) {
          said(got);
          continue;
        }
        const fact: MediaFact = { kind: f.kind, ...(f.date ? { date: f.date } : {}), ...(f.place ? { place: f.place } : {}), ...(f.value ? { value: f.value } : {}), ...(f.label ? { label: f.label } : {}), ...(held.eid ? { eid: held.eid } : {}) };
        out.push({ file: got.key, order: n++, fact });
      }
    }
    return out;
  };
  const read = { cite, parts: partsOf, mark: markOf, confirmed: trusted, problems, note: noteText, ...(onFact ? { objects: onFact } : {}) };
  const keys = new Map<string, string>();
  const persons = new Map<string, SPerson>();
  for (const r of records.filter((x) => x.tag === "INDI" && x.xref)) {
    const refn = r.children.find((c) => c.tag === "REFN");
    const type = refn ? val(refn, "TYPE") : undefined;
    const ours = refn && OUR_ID.test(refn.value.trim()) && (!type || type === REFN_TYPE) ? refn.value.trim() : undefined;
    const key = ours && !persons.has(ours) ? ours : `x:${r.xref!.replace(/@/g, "")}`;
    keys.set(r.xref!, key);
    const sex = readGedSex(r, fromApp);
    // each NAME read as strom intake reads it (readGedName): its parts (GIVN, SURN) first, the line's surname after the
    // given name where it has no slashes (N11), the titles apart; a person of no name and no surname the Strom app
    // writes "? //" (its stand-in for an unknown parent: "//", nobody) — and "? /Unknown/" before its 3.10.0-beta.7 (or
    // a file that says no version of it): a person, of no surname; from it on "? /Unknown/" is the surname Unknown (T08b)
    const named = children(r, "NAME")
      .map((n) => ({ n, ...readGedName(n, fromApp) }))
      .filter(({ n, nameless }) => nameless || [n.value, val(n, "GIVN") ?? "", val(n, "SURN") ?? ""].join("").replace(/[/?\s]/g, ""));
    // the titles of the name they are shown by (NPFX / NSFX) apart from it: the line says them too, taken off it (the
    // other names keep theirs in the line, as the Strom app keeps them)
    const titles = named[0] ? titlesFrom(named[0].name.prefix, named[0].name.suffix) : undefined;
    // (the research's own person: no name at all, as the research writes it — never another name, never a rename);
    // what stands for no name ("N/A /Chrpa/", "N.N.") is the research's "?" (T08)
    const kept = named.filter(({ nameless }) => !(ours && nameless));
    const names = kept.map(({ name, nameless }, i) => (nameless ? "? //" : gedcomTitledName(i === 0 && titles ? { given: name.given, surname: name.surname } : name)));
    // the names after a marriage (TYPE married; another program's _MARNM, a name of its own), never the one shown
    const married = names.filter((_, i) => i > 0 && kept[i]!.name.kind === "married");
    for (const m of names.length ? marnmNames(r, (n) => readGedName(n, fromApp).name.given) : []) {
      const line = gedcomTitledName(m);
      if (names.some((n) => nameKey(n) === nameKey(line))) continue;
      names.push(line);
      married.push(line);
    }
    // a placeholder of the Strom app (an unknown parent drawn in the tree): nobody
    if (!ours && !names.length) continue;
    // the name they are shown by (spec 024) as the app sees it: its birth name (the first), its one name after a marriage
    // (the last TYPE married, else the last _MARNM), else none — a mark missing says it only in the research's own file
    // — both surnames (spec 192, BOTH under any NAME): "both|<the key of its name after a marriage>", none without one
    const mi = kept.findIndex(({ n }) => !!primaryMarkOf(n));
    const typed = names.filter((_, i) => i > 0 && i < kept.length && kept[i]!.name.kind === "married");
    const appMarried = typed.at(-1) ?? married.at(-1);
    const both = mi >= 0 && primaryMarkOf(kept[mi]!.n) === "BOTH";
    const primary =
      both ? (appMarried ? `both|${nameKey(appMarried)}` : "none")
      : mi === 0 ? "birth" : mi > 0 && names[mi] === appMarried ? `married|${nameKey(names[mi]!)}` : mi > 0 || research ? "none" : undefined;
    const facts = gedFacts(r, undefined, read);
    // a godparent other programs give the person (1 ASSO): theirs at the baptism, else the birth
    const host = facts.find((f) => kindOf(f.kind) === "BAPM") ?? facts.find((f) => f.kind === "BIRT");
    for (const a of children(r, "ASSO")) {
      const { role, note } = participantRole(val(a, "RELA"), children(a, "NOTE").map(noteText).join(" "), "other");
      if (role === "godparent" && host && a.value.trim()) host.parts = mergeParts(host.parts, [{ role, person: `@${a.value.trim().replace(/@/g, "")}`, ...(note ? { note } : {}) }]);
    }
    // the sources of the person: the Strom app's (1 SOUR), the research's of their names
    const cites = [...children(r, "SOUR"), ...children(r, "NAME").flatMap((n) => children(n, "SOUR"))].map(cite).filter((x): x is SCite => !!x);
    // their bound of a lineage (a value of a later app: none)
    const line = children(r, "_STROM_LINE").map((n) => lineMarkOf(n.value)).reduce<LineMark | undefined>((a, m) => (a === "FOUNDER" || m === "FOUNDER" ? "FOUNDER" : (a ?? m)), undefined);
    const lineName = children(r, "_STROM_LINE_NAME").map((n) => cleanLineName(n.value)).find(Boolean);
    // the app's marks of an import: of each name, of the sex (its SEX's, else the person's — they came of that file)
    const nameMarks: Record<string, ImportMark> = {};
    kept.forEach(({ n }, i) => {
      const m = markOf(n);
      if (m && names[i] !== undefined && !nameMarks[names[i]!]) nameMarks[names[i]!] = m;
    });
    // the user's confirmation of the name of their identity (spec 066 P5): the first NAME's, of the research's or the
    // app's own file alone — its status, id and verification never an edit (the research's own marks)
    const first = trusted ? kept[0]?.n : undefined;
    const nameConf = first?.children.find((x) => x.tag === "_STROM_CONFIRMED");
    const nameConfirmed = nameConf ? (/^\d{4}-\d{2}-\d{2}$/.test(nameConf.value.trim().slice(0, 10)) ? nameConf.value.trim().slice(0, 10) : "") : undefined;
    const nameEid = first ? parseNameEid(val(first, "_STROM_EID")) : undefined;
    const sexOwn = sex ? markOf(children(r, "SEX")[0]) : undefined;
    const sexMark = sex ? (sexOwn ?? markOf(r)) : undefined;
    // the IDs they had in a family tree the app imported (its blocks of an import its HEAD names; never its level-1 _UID)
    const ids = imports ? appIdBlocks(r, (k) => imports.has(k), problems, r.xref!.replace(/@/g, "")) : [];
    const media = placesOf(r, facts, { person: key });
    const emails = gedcomPersonContact(r, noteText).emails;
    const story = gedStory(r);
    persons.set(key, {
      key,
      ...(key.startsWith("x:") ? {} : { fileId: r.xref!.replace(/@/g, "") }),
      names,
      ...(sex ? { sex } : {}),
      facts,
      notes: children(r, "NOTE").map(noteText).map((t) => t.trim()).filter(Boolean),
      said: allNotes(r, noteText),
      ...(cites.length ? { cites } : {}),
      ...(titles ? { titles } : {}),
      ...(married.length ? { married } : {}),
      ...(primary ? { primary } : {}),
      ...(line ? { line } : {}),
      ...(lineName ? { lineName } : {}),
      ...(Object.keys(nameMarks).length ? { nameMarks } : {}),
      ...(nameConfirmed !== undefined ? { nameConfirmed } : {}),
      ...(nameEid ? { nameEid } : {}),
      ...(sexMark ? { sexMark } : {}),
      ...(sexOwn ? { sexMarkOwn: true as const } : {}),
      ...(ids.length ? { ids } : {}),
      ...(media.length ? { media } : {}),
      ...(emails.length ? { emails } : {}),
      ...(story ? { story } : {}),
    });
  }
  // how a child belongs to a family (the child's FAMC + PEDI: adopted, foster, step): none said is birth
  const pedi = new Map<string, string>();
  for (const r of records.filter((x) => x.tag === "INDI" && x.xref && keys.has(x.xref)))
    for (const l of children(r, "FAMC")) {
      const rel = val(l, "PEDI")?.trim().toLowerCase();
      if (rel === "adopted" || rel === "foster" || rel === "step") pedi.set(`${l.value.trim()}|${keys.get(r.xref!)}`, rel);
    }
  const families: SFamily[] = [];
  for (const r of records.filter((x) => x.tag === "FAM")) {
    const who = (tag: string) => children(r, tag).map((c) => keys.get(c.value.trim())).filter((k): k is string => !!k && persons.has(k));
    const cites = children(r, "SOUR").map(cite).filter((x): x is SCite => !!x);
    const notes = children(r, "NOTE").map(noteText).map((t) => t.trim()).filter(Boolean);
    const [husb, wife] = [who("HUSB")[0], who("WIFE")[0]];
    const ties: Ties = {};
    // the child's tie to each parent: _FREL (the husband), _MREL (the wife) — Legacy, RootsMagic, FTM, the Strom app (a
    // stepchild: PEDI has no word for it) — over the PEDI that speaks for both
    for (const c of children(r, "CHIL")) {
      const k = keys.get(c.value.trim());
      if (!k || !persons.has(k)) continue;
      const both = pedi.get(`${r.xref}|${k}`) ?? "birth";
      const by: Record<string, string> = {};
      for (const [parent, tag] of [[husb, "_FREL"], [wife, "_MREL"]] as const) {
        if (!parent) continue;
        const said = val(c, tag)?.trim();
        const rel = childRelation(said);
        if (said && !rel) (ties.relationsUnknown ??= {})[k] = [...(ties.relationsUnknown[k] ?? []), said];
        by[parent] = rel ?? both;
      }
      settleTie(ties, k, by, both);
    }
    const partners = [...who("HUSB"), ...who("WIFE")];
    for (const k of who("HUSB")) persons.get(k)!.husb = true;
    const union = unionOf(unionOfStat(val(r, "_STAT")), partners.length === 1, children(r, "MARR").length > 0, children(r, "DIV").length > 0);
    const raw = rawFacts(r, { HUSB: husb, WIFE: wife }, read);
    const facts = cleanFacts(raw);
    // without a marriage the union's sources are the family's own, as readStromJson reads them: the Strom app before
    // 3.30.0-beta.4 gives a family of one parent with more children a bare MARR carrying the family's citations
    if (!facts.some((f) => f.kind === "MARR"))
      for (const c of raw.filter((f) => f.kind === "MARR" && !facts.includes(f)).flatMap((f) => f.cites ?? []))
        if (!cites.some((x) => x.source === c.source && x.page === c.page)) {
          const { main: _main, ...own } = c;
          cites.push(own);
        }
    const famIds = imports && r.xref ? appIdBlocks(r, (k) => imports.has(k), problems, r.xref.replace(/@/g, "")) : [];
    const media = partners.length ? placesOf(r, facts, { family: partners }) : [];
    const story = gedStory(r);
    const seen = fromApp.app && !facts.some((f) => f.kind === "MARR") ? children(r, "_STROM_WITNESSES").filter((n) => n.value.trim().toUpperCase() === "Y").flatMap(partsOf) : [];
    families.push({
      ...(seen.length ? { witnesses: seen } : {}),
      ...(famIds.length ? { ids: famIds } : {}),
      ...(r.xref ? { xref: r.xref.replace(/@/g, "") } : {}),
      partners,
      children: who("CHIL"),
      ...ties,
      ...(val(r, "_STROM_NO_COUPLE")?.trim().toUpperCase() === "Y" ? { noCouple: true as const } : {}),
      ...(union ? { union } : {}),
      facts,
      ...(cites.length ? { cites } : {}),
      ...(notes.length ? { notes } : {}),
      said: allNotes(r, noteText),
      ...(media.length ? { media } : {}),
      ...(story ? { story } : {}),
    });
  }
  // a source's own files (1 OBJE under it, not the research's excerpts)
  if (objects)
    for (const r of records.filter((x) => x.tag === "SOUR" && x.xref)) {
      const key = sourceKeys.get(r.xref!)!;
      const out: SMediaPlace[] = [];
      for (const n of children(r, "OBJE")) {
        const got = objects.read(n);
        if (!got) continue;
        if ("unreadable" in got) unreadable.push({ name: got.unreadable, source: key });
        else out.push({ file: got.key, order: out.length });
      }
      if (out.length) sources.get(key)!.media = out;
    }
  const ofFile = (ref: string) => {
    const k = keys.get(`@${ref}@`);
    return k && persons.has(k) ? k : undefined;
  };
  resolveParts([...persons.values()].flatMap((p) => p.facts).concat(families.flatMap((f) => f.facts)), ofFile);
  for (const f of families) {
    if (!f.witnesses) continue;
    const held: SFact = { kind: "MARR", parts: f.witnesses };
    resolveParts([held], ofFile);
    if (held.parts) f.witnesses = held.parts;
    else delete f.witnesses;
  }
  resolveRoleAt(
    [...persons.values()].flatMap((p) => p.facts).concat(families.flatMap((f) => f.facts)),
    (ref) => {
      const k = keys.get(`@${ref}@`);
      return k && persons.has(k) ? k : undefined;
    },
    (ref) => {
      const fam = families.find((f) => f.xref === ref);
      return fam?.partners.length ? `fam:${famKey(fam.partners)}` : undefined;
    },
  );
  citedDetails(sources, [...persons.values()].flatMap((p) => p.facts).concat(families.flatMap((f) => f.facts)));
  // the first page in the order of the file, a name's and the couple's own citations too: the one the app takes (1223 E6)
  const citing = records.filter((r) => r.tag === "INDI" || r.tag === "FAM").flatMap((r) => r.children.flatMap((c) => (c.tag === "SOUR" ? [c] : c.tag === "OBJE" ? [] : children(c, "SOUR"))));
  for (const c of citing.map(cite)) {
    const s = c?.page ? sources.get(c.source) : undefined;
    if (s && s.firstPage === undefined) s.firstPage = c!.page!;
  }
  // the order of each person's families (spec 152): their FAMS as the file gives them, by the partners; the user's
  // order by hand only of a Strom file (its 1 _STROM_FAMS_ORDER MANUAL)
  const famPartners = new Map(families.filter((f) => f.xref).map((f) => [f.xref!, f.partners]));
  for (const r of records.filter((x) => x.tag === "INDI" && x.xref && keys.has(x.xref))) {
    const p = persons.get(keys.get(r.xref!)!);
    if (!p) continue;
    const order = children(r, "FAMS").map((l) => famPartners.get(l.value.trim().replace(/@/g, ""))).filter((x): x is string[] => !!x?.length).map(famKey);
    if (order.length > 1) p.fams = order;
    if (trusted && order.length > 1 && val(r, "_STROM_FAMS_ORDER")?.trim().toUpperCase() === "MANUAL") p.famsManual = true;
  }
  const treeId = val(head, "_STROM_TREE");
  const at = val(head, "_STROM_HEAD");
  const transcripts = trusted && val(head, "_STROM_TRANSCRIPTS")?.trim().toLowerCase() === "evidence" ? "evidence" : "lead";
  // SEX U where the sex is unknown in the app (its header's mark, an app from 3.10.0-beta.11): no guess of it (U01)
  const sexU = fromApp.sexUnknown;
  const appTree = val(head, "_STROM_APP_TREE")?.trim();
  const device = head ? children(head, "_STROM_CLIENT")[0] : undefined;
  const client = device ? appClient(device.value, val(device, "NAME"), (why) => problems.push(why)) : undefined;
  const since = val(head, "_STROM_SINCE")?.trim();
  const standsOn = val(head, "_STROM_BASE")?.trim();
  const again = val(head, "_STROM_AGAIN")?.trim();
  // the sources the person deleted in the app (spec 117 K1.4): an older strom passes the lines by, as any mark it does not know
  const sourcesDeleted = head ? deletedSourcesOf(children(head, "_STROM_SOURCE_DELETED").map((n) => n.value ?? "")) : [];
  const appVersion = fromApp.app ? val(children(head!, "SOUR")[0], "VERS")?.trim() : undefined;
  // what the send carries and whom the user joined into whom (spec 1222 D1, D2): only the Strom app's file says so
  const fields = fromApp.app ? sentFieldsOf(children(head!, "_STROM_FIELDS").map((n) => n.value ?? "")) : undefined;
  const merged = fromApp.app ? mergedOf(children(head!, "_STROM_MERGED").map((n) => [n.value ?? "", val(n, "_INTO") ?? ""]), (id) => persons.has(id)) : undefined;
  const surnames = head ? surnameMarksOf(head) : undefined;
  const lines = /^y(es)?$/i.test(val(head, "_STROM_LINES")?.trim() ?? "");
  const lineNamed = /^y(es)?$/i.test(val(head, "_STROM_LINE_NAMES")?.trim() ?? "");
  // the houses the app keeps (its data version 27): only from the Strom app's file
  const houses = fromApp.app ? gedHouses(records) : undefined;
  // its lists, views of the table and the header's marks of them (spec 168): only from the Strom app's file
  const app = fromApp.app ? gedAppRecords(records, head) : undefined;
  const appRecords = app ? { ...app, persons: new Map([...keys].map(([x, k]) => [x.replace(/@/g, ""), k])) } : undefined;
  return {
    format: "gedcom",
    ...(records.some((r) => (r.tag === "INDI" || r.tag === "FAM") && r.children.some((c) => c.tag === "_STORY")) ? { stories: true as const } : {}),
    ...(appVersion ? { appVersion } : {}),
    ...(appKeepsSourceFields(appVersion) ? { fieldsKept: true as const } : {}),
    ...(surnames ? { surnames } : {}),
    ...(lines ? { lines: true as const } : {}),
    ...(lineNamed ? { lineNames: true as const } : {}),
    ...(treeId ? { treeId } : {}),
    ...(at ? { head: at } : {}),
    persons,
    families,
    places: gedPlaces(records),
    sources,
    transcripts,
    ...(sexU ? { sexU: true as const } : {}),
    ...(imports?.size ? { imports } : {}),
    ...(appTree && SEND_MARK.test(appTree) ? { appTree } : {}),
    ...(client ? { client } : {}),
    ...(since && INTAKE.test(since) ? { since } : {}),
    ...(standsOn && (standsOn === "unsure" || INTAKE.test(standsOn)) ? { standsOn } : {}),
    ...(again && INTAKE.test(again) ? { again } : {}),
    ...(sourcesDeleted.length ? { sourcesDeleted } : {}),
    ...(fields ? { fields } : {}),
    ...(merged?.size ? { merged } : {}),
    ...(objects?.files.size ? { media: objects.files } : {}),
    ...(unreadable.length ? { mediaUnreadable: unreadable } : {}),
    ...(houses ? { houses } : {}),
    ...(appRecords ? { appRecords } : {}),
    problems,
  };
}

/** The fields of `_STROM_FIELDS` the research reads. */
type SentField = "contact" | "titles" | "source.fields" | "citation.main" | "media.date" | "houses" | "place.map";

/** The words of `_STROM_FIELDS` (spec 1222 D1); no line: undefined. A word nothing here reads is passed by where it is asked for. */
function sentFieldsOf(lines: string[]): Set<string> | undefined {
  if (!lines.length) return undefined;
  return new Set(lines.flatMap((l) => l.split(",")).map((w) => w.trim().toLowerCase()).filter(Boolean));
}

/** The most joined people a file says (the app writes the newest 50). */
const MERGED_MOST = 50;

/**
 * Who was joined into whom (`_STROM_MERGED P…` / `_INTO P…`, spec 1222 D2), P2 and P0002 one person: only of one the file
 * has no more into one it has — anything else says nothing.
 */
function mergedOf(marks: [string, string][], here: (id: string) => boolean): Map<string, string> {
  const id = (v: string) => (/^P\d{1,7}$/u.test(v.trim()) ? `P${v.trim().slice(1).replace(/^0+(?=\d)/u, "").padStart(4, "0")}` : undefined);
  const out = new Map<string, string>();
  for (const [from, to] of marks.slice(0, MERGED_MOST)) {
    const [gone, into] = [id(from), id(to)];
    if (gone && into && gone !== into && !here(gone) && here(into)) out.set(gone, into);
  }
  return out;
}

/** The IDs of `_STROM_SOURCE_DELETED` lines (S42, s0042 → S0042), each once, at most RETRACT_MOST — anything else no source. */
export function deletedSourcesOf(values: string[]): string[] {
  const out: string[] = [];
  for (const v of values) {
    const m = /^S(\d{1,9})$/iu.exec(v.trim());
    const id = m ? `S${m[1]!.padStart(4, "0")}` : undefined;
    if (id && !out.includes(id) && out.length < RETRACT_MOST) out.push(id);
  }
  return out;
}

/** A source's page where it has none of its own (the research's export: its citations'), when written, its quality: from the first citation. */
function citedDetails(sources: Map<string, SSource>, facts: SFact[]): void {
  for (const f of facts)
    for (const c of f.cites ?? []) {
      const s = sources.get(c.source);
      if (!s) continue;
      // a location given field by field has its rest where the file says it (none: none), never a citation's
      if (!s.page && !s.structured && c.page) s.page = c.page;
      else if (!s.page && s.structured && c.page && s.citedPage === undefined) s.citedPage = c.page;
      if (!s.date && c.date) s.date = c.date;
      if (s.quay === undefined && c.quay !== undefined) s.quay = c.quay;
    }
}

/** Facts whose value is what they are (the GEDCOM tag's value). */
export const VALUE_KINDS = new Set(["OCCU", "RELI", "TITL", "NATI"]);

/** Facts the Strom app keeps as fields of the person or of the couple, one of each: written anew there, the same one. */
const OF_ITS_OWNER = new Set(["BIRT", "DEAT", "MARR", "DIV"]);

/** A fact that is its value (an occupation, a religion) without one: no fact — its value taken off in the app (B-1). */
const bare = (f: { kind: string; value?: string | undefined }) => VALUE_KINDS.has(kindOf(f.kind)) && !f.value?.trim();

interface AppPerson {
  id: string;
  /** The person's story (spec 195 K5.1). */
  story?: unknown;
  /** The person's partnerships in their order (the app's spec 152: by hand where marriageOrderManual). */
  partnerships?: unknown;
  /** The user set that order by hand (the app's data version 28, spec 152): true, else none. */
  marriageOrderManual?: unknown;
  /** The person's parents (both of a couple's child; one where the other is not known — the app's beta.39 sends it). */
  parentIds?: string[];
  /** The child's tie to a parent who is not their own: the parent's id → adoptive, step, foster. */
  parentRelTypes?: Record<string, string>;
  firstName?: string;
  lastName?: string;
  gender?: string;
  /** The research's unknown sex standing (with `research.sexU`): its `gender` only the app's stand-in. */
  sexUnknown?: boolean;
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  deathPlace?: string;
  notes?: string;
  refn?: string;
  refnType?: string;
  isPlaceholder?: boolean;
  nameVariants?: string[];
  /** The surname after the (last) marriage (spec 010): with the person's first name, a name of the married kind. */
  marriedSurname?: string;
  /** The given names of the name after the marriage when they are not the person's (the app's 3.26). */
  marriedFirstName?: string;
  /** The name the person is shown by (spec 024, the user's choice): the birth one (lastName), the one after the marriage; none: no choice. */
  primaryName?: string;
  birthAddress?: string;
  deathCause?: string;
  deathAge?: string;
  deathAddress?: string;
  birthSourceIds?: string[];
  deathSourceIds?: string[];
  /** The sources of the person themselves. */
  sourceIds?: string[];
  /** The titles of the name (the app's 3.10): "Ing.", "ml.". */
  titleBefore?: string;
  titleAfter?: string;
  events?: (Pick<StromEvent, "shareId" | "shareRole" | "roleAt" | "gedcomEmails"> & { type: string; customLabel?: string; date?: string; place?: string; note?: string; cause?: string; age?: string; address?: string; sourceIds?: string[]; participants?: AppParticipant[] })[];
  /** How to reach the person (spec 134 U11; the app from 3.32). */
  emails?: string[];
}
/** Someone at an event of the Strom app: a person of its tree, or a name as the register writes it. */
interface AppParticipant {
  role?: string;
  personId?: string;
  name?: string;
  note?: string;
}
/** A source of the Strom app (one entry of a register; a whole book in older trees). */
interface AppSource {
  id?: string;
  title?: string;
  /** Who made it, where the app gives it (spec 195 K5.2); else the author it took from a file while its note's line stands. */
  author?: string;
  gedcomAuthor?: string;
  repository?: string;
  reference?: string;
  /** The location field by field (spec 075): with any of them `reference` is the rest of it. */
  folio?: string;
  image?: string;
  callNumber?: string;
  url?: string;
  note?: string;
  quality?: number;
  transcript?: string;
  recordDate?: string;
  refn?: string;
  transcriptVerified?: boolean;
  /** A reading of a document confirmed (spec 013): its D…, its entry, the original (else its excerpts' originalSha). */
  reading?: string;
  readingEntry?: string;
  readingSha?: string;
  excerpts?: { originalSha?: string }[];
}
interface AppPartnership {
  /** The couple's story (spec 195 K5.1). */
  story?: unknown;
  person1Id?: string;
  person2Id?: string;
  childIds?: string[];
  status?: string;
  startDate?: string;
  startPlace?: string;
  endDate?: string;
  endPlace?: string;
  address?: string;
  /** The partners' ages at the wedding: the app's person id → age (3.7). */
  ages?: Record<string, string>;
  /** The couple's other events (the app's 3.8, data version 10). */
  events?: (Pick<StromEvent, "roleAt"> & { type: string; customLabel?: string; date?: string; place?: string; note?: string; cause?: string; address?: string; ages?: Record<string, string>; sourceIds?: string[]; participants?: AppParticipant[] })[];
  /** The witnesses at the wedding (the app's data version 6). */
  participants?: AppParticipant[];
  /** The sources of the union (its marriage record and the like; the app's 3.9 writes them under MARR). */
  sourceIds?: string[];
  /** The couple's one note (its GEDCOM: 1 NOTE under FAM). */
  note?: string;
}

/** A tree of the Strom app (its JSON) as a snapshot. */
export function readStromJson(data: unknown, lang = "en"): Snapshot {
  const d = data as { version?: unknown; houses?: unknown; persons?: Record<string, AppPerson>; partnerships?: Record<string, AppPartnership>; places?: Record<string, { lat?: unknown; lon?: unknown }>; sources?: Record<string, AppSource>; research?: { id?: string; head?: string; transcripts?: string; sexU?: unknown; client?: { id?: unknown; name?: unknown } } };
  if (!d || typeof d !== "object" || !d.persons || typeof d.persons !== "object") throw new UsageError("not a family tree of the Strom app: no persons in it", { code: "tree.unreadable" });
  // the sex "unknown" is the user's (U01): a sex of its own from the app's data version 12 (its 3.10.0-beta.11), never
  // a guess of it; before it, only where the research's unknown stood beside the app's stand-in (research.sexU)
  const sexU = (typeof d.version === "number" && d.version >= APP_DATA_SEX_UNKNOWN) || d.research?.sexU === true;
  // a source's location field by field (spec 075): from the data version that keeps it, a field not given back is removed
  const fieldsKept = typeof d.version === "number" && d.version >= APP_DATA_SOURCE_FIELDS;
  // the sources: ours by their REFN, the app's own by its ID; a citation takes the entry's page, date and quality
  const sources = new Map<string, SSource>();
  const sourceKeys = new Map<string, string>();
  for (const [id, a] of Object.entries(d.sources && typeof d.sources === "object" ? d.sources : {})) {
    if (!a || typeof a !== "object") continue;
    const refn = typeof a.refn === "string" ? a.refn.trim() : "";
    const key = OUR_SOURCE.test(refn) && !sources.has(refn) ? refn : `x:${a.id ?? id}`;
    sourceKeys.set(a.id ?? id, key);
    const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
    const date = fromFlexDate(str(a.recordDate));
    const q = typeof a.quality === "number" && a.quality >= 0 && a.quality <= 3 ? Math.round(a.quality) : undefined;
    const structured = typeof a.folio === "string" || typeof a.image === "string" || typeof a.callNumber === "string";
    sources.set(key, {
      key,
      ...(key.startsWith("x:") ? {} : { fileId: String(a.id ?? id) }),
      title: (str(a.title) ?? "").replace(/\s+/g, " "),
      ...(withAuthor(jsonAuthor(str(a.author), str(a.gedcomAuthor), str(a.note)))),
      ...(str(a.repository) ? { repo: str(a.repository)! } : {}),
      ...(str(a.reference) ? { page: str(a.reference)! } : {}),
      ...(str(a.folio) ? { folio: str(a.folio)! } : {}),
      ...(str(a.image) ? { image: str(a.image)! } : {}),
      ...(str(a.callNumber) ? { callNumber: str(a.callNumber)! } : {}),
      ...(structured ? { structured: true as const } : {}),
      ...(str(a.transcript) ? { text: str(a.transcript)! } : {}),
      ...(date ? { date } : {}),
      ...(str(a.url) ? { url: str(a.url)! } : {}),
      ...(str(a.note) ? { note: str(a.note)! } : {}),
      ...(q !== undefined ? { quay: q } : {}),
      ...(a.transcriptVerified === true ? { verified: true } : {}),
      ...(str(a.reading)
        ? {
            reading: {
              id: str(a.reading)!,
              ...(str(a.readingEntry) ? { entry: str(a.readingEntry)! } : {}),
              shas: [...new Set([a.readingSha, ...(Array.isArray(a.excerpts) ? a.excerpts.map((x) => x?.originalSha) : [])].map((x) => str(x)?.toLowerCase()).filter((x): x is string => !!x))],
            },
          }
        : {}),
    });
  }
  // the main citation of a fact (spec 095): the source the holder's citationMain names for the list, from data version 21
  const mainsKept = appDataMainCitation(typeof d.version === "number" ? d.version : undefined);
  const citesOf = (ids: unknown, main?: unknown): SCite[] | undefined => {
    const chosen = mainsKept && typeof main === "string" ? sourceKeys.get(main) : undefined;
    const out = (Array.isArray(ids) ? ids : [])
      .map((x) => (typeof x === "string" ? sourceKeys.get(x) : undefined))
      .filter((k): k is string => !!k)
      .map((k, i, all) => {
        const s = sources.get(k)!;
        return { source: k, ...(s.page ? { page: s.page } : {}), ...(s.date ? { date: s.date } : {}), ...(s.quay !== undefined ? { quay: s.quay } : {}), ...(k === chosen && all.indexOf(k) === i ? { main: true as const } : {}) };
      });
    return out.length ? out : undefined;
  };
  const mainOf = (holder: unknown, field: string): unknown => {
    const m = holder && typeof holder === "object" ? (holder as { citationMain?: unknown }).citationMain : undefined;
    return m && typeof m === "object" ? (m as Record<string, unknown>)[field] : undefined;
  };
  // who else is at an event: a person of the app's tree (resolved to their key once all are read), or a name
  const partsOf = (list: unknown): SPart[] | undefined => {
    const out: SPart[] = appParticipants(list).map((x) => ({ role: x.role, ...(x.appPerson ? { person: `@${x.appPerson}` } : {}), ...(x.name ? { name: x.name } : {}), ...(x.note ? { note: x.note } : {}) }));
    return out.length ? out : undefined;
  };
  const keys = new Map<string, string>();
  const persons = new Map<string, SPerson>();
  const problems: string[] = [];
  // the app's shared event and a role at another's (spec 085): whose by the app's IDs ("@" a person's, "@%" a
  // partnership's), resolved once all are read
  const marksOf = (f: SFact, e: { shareId?: unknown; shareRole?: unknown; roleAt?: unknown }, person: boolean): void => {
    const m = appEventMarks(e, person);
    if (m.share) f.share = m.share;
    if (m.unreadable) problems.push(`${f.kind}: the mark of a shared event "${m.unreadable}" is no ID of one (1–64 letters and digits) — the fact taken without it`);
    if (m.roleAt) {
      const at = m.atPerson ? `@${m.atPerson}` : m.atPartnership ? `@%${m.atPartnership}` : undefined;
      f.roleAt = { role: m.roleAt.role, ...(at ? { at } : {}), ...(at && m.roleAt.kind ? { kind: m.roleAt.kind } : {}) };
    }
  };
  for (const p of Object.values(d.persons)) {
    // a placeholder of the Strom app (an unknown parent drawn in the tree): nobody (as strom intake reads it)
    if (appNobody(p)) continue;
    const refn = p.refn?.trim();
    const key = refn && OUR_ID.test(refn) && (!p.refnType || p.refnType === REFN_TYPE) && !persons.has(refn) ? refn : `x:${p.id}`;
    keys.set(p.id, key);
    const facts: SFact[] = [];
    const fact = (kind: string, date?: string, place?: string, label?: string, value?: string, more: { cause?: string | undefined; age?: string | undefined; house?: string | undefined; sourceIds?: unknown; main?: unknown; participants?: unknown; marks?: { shareId?: unknown; shareRole?: unknown; roleAt?: unknown }; note?: unknown } = {}) => {
      const f: SFact = { kind };
      // an occupation's first line is its value; the rest is what the user says of it
      const said = typeof more.note === "string" ? factNote(VALUE_KINDS.has(kind) ? more.note.split("\n").slice(1).join("\n") : more.note) : undefined;
      if (said) f[VALUE_KINDS.has(kind) ? "remark" : "note"] = said;
      if (more.marks) marksOf(f, more.marks, true);
      const cites = citesOf(more.sourceIds, more.main);
      if (cites) f.cites = cites;
      const parts = partsOf(more.participants);
      if (parts) f.parts = parts;
      const g = fromFlexDate(date);
      if (g) f.date = g;
      if (place?.trim()) f.place = place.trim().replace(/\s+/g, " ");
      if (label) f.label = label;
      if (value?.trim()) f.value = value.trim().replace(/\s+/g, " ");
      details(f, more.cause, more.age, more.house);
      if (f.date || f.place || label || kind !== "EVEN") facts.push(f);
    };
    if (p.birthDate || p.birthPlace || p.birthAddress) fact("BIRT", p.birthDate, p.birthPlace, undefined, undefined, { house: p.birthAddress, sourceIds: p.birthSourceIds, main: mainOf(p, "birthSourceIds") });
    if (p.deathDate || p.deathPlace || p.deathCause || p.deathAge || p.deathAddress)
      fact("DEAT", p.deathDate, p.deathPlace, undefined, undefined, { cause: p.deathCause, age: p.deathAge, house: p.deathAddress, sourceIds: p.deathSourceIds, main: mainOf(p, "deathSourceIds") });
    // how to reach them (spec 134 U11): the app's e-mails, its residences' (of nothing but a contact: no event)
    let emails = joinEmails(Array.isArray(p.emails) ? p.emails.filter((x): x is string => typeof x === "string") : [], []);
    for (const e of p.events ?? []) {
      // a godparent's or a wedding witness's own event (spec 085 K2.2): an EVEN named in the research's language
      const what = e && typeof e.type === "string" ? appPersonEvent(e, lang) : undefined;
      const kind = what && Object.hasOwn(APP_EVENTS, e.type) ? APP_EVENTS[e.type]! : what?.kind;
      if (!what || !kind || ((kind === "BIRT" || kind === "DEAT") && facts.some((f) => f.kind === kind))) continue;
      if (what.kind === "RESI") {
        const ct = appResidenceContact(e as AppResidence);
        emails = joinEmails(emails, ct.emails);
        if (ct.onlyContact) continue;
      }
      // an occupation, a religion, a title: the app keeps what it is as the event's note (its first line)
      const value = VALUE_KINDS.has(kind) ? e.note?.split("\n")[0] : undefined;
      fact(what.kind, e.date, e.place, what.kind === "EVEN" ? (kind === "MILI" ? e.customLabel || "EVEN" : what.label || "EVEN") : undefined, value, { cause: e.cause, age: e.age, house: e.address, sourceIds: e.sourceIds, main: mainOf(e, "sourceIds"), participants: e.participants, marks: e, note: e.note });
    }
    const name = `${p.firstName ?? ""} /${p.lastName ?? ""}/`.trim();
    if (!key.startsWith("P") && !`${p.firstName ?? ""}${p.lastName ?? ""}`.replace(/[?\s]/g, "")) {
      keys.delete(p.id);
      continue;
    }
    const cites = citesOf(p.sourceIds);
    const titles = titlesFrom(p.titleBefore, p.titleAfter);
    // the surname after the marriage (spec 010) with its own given names or the person's first name: a name of the
    // married kind, after the one shown and before the other forms (as the app's GEDCOM gives it, as strom intake reads it)
    const married = appMarriedName(p);
    const names = [name, ...(married ? [married] : []), ...(p.nameVariants ?? [])].filter((n) => n.replace(/[/?\s]/g, ""));
    // the name the user chose to show them by (spec 024): the birth one, the one after the marriage; none said: nothing
    const primary = p.primaryName === "birth" ? "birth" : p.primaryName === "married" && married ? `married|${nameKey(married)}` : p.primaryName === "both" && married ? `both|${nameKey(married)}` : undefined;
    persons.set(key, {
      key,
      ...(key.startsWith("x:") ? {} : { fileId: String(p.id) }),
      ...(primary ? { primary } : {}),
      ...(titles ? { titles } : {}),
      names: names.filter((n, i) => n !== married || names.findIndex((m) => nameKey(m) === nameKey(n)) === i),
      ...(married && names.findIndex((n) => nameKey(n) === nameKey(married)) > 0 ? { married: [married] } : {}),
      // the sex left unknown a value like the others (U01): the app's gender unknown from its data version 12, the
      // research's unknown standing beside its stand-in (research.sexU) before it; else male and female only — a gender
      // missing says nothing of it (B5-d)
      ...(d.research?.sexU === true && p.sexUnknown ? { sex: "U" } : p.gender === "male" ? { sex: "M" } : p.gender === "female" ? { sex: "F" } : sexU && p.gender === "unknown" ? { sex: "U" } : {}),
      facts: cleanFacts(facts),
      notes: p.notes?.trim() ? [p.notes.trim()] : [],
      said: p.notes ?? "",
      ...(cites ? { cites } : {}),
      ...(emails.length ? { emails } : {}),
      ...(jsonStory(p.story) ? { story: jsonStory(p.story)! } : {}),
    });
  }
  // a partner's age by the app's person id → by the person's key
  const agesOf = (ages: Record<string, string> | undefined): Record<string, string> | undefined => partnersAges(ages, (id) => keys.get(id));
  /** The children's ties to each of their parents, as the app keeps them on the child (parentRelTypes). */
  const appTies = (kids: string[], parents: (string | undefined)[]): Ties => {
    const ties: Ties = {};
    for (const c of kids) {
      const p = d.persons?.[c];
      const k = keys.get(c);
      if (!p || !k) continue;
      const by: Record<string, string> = {};
      for (const parent of parents) {
        const pk = parent ? keys.get(parent) : undefined;
        if (!parent || !pk) continue;
        const said = p.parentRelTypes?.[parent];
        const rel = childRelation(said);
        if (said && !rel) (ties.relationsUnknown ??= {})[k] = [...(ties.relationsUnknown[k] ?? []), said];
        by[pk] = rel ?? "birth";
      }
      settleTie(ties, k, by, "birth");
    }
    return ties;
  };
  const families: SFamily[] = [];
  for (const u of Object.values(d.partnerships ?? {})) {
    const partners = [u.person1Id, u.person2Id].map((x) => (x ? keys.get(x) : undefined)).filter((k): k is string => !!k);
    const facts: SFact[] = [];
    // the wedding and the divorce as the app's GEDCOM writes them (as strom intake reads them; a bare wedding is none)
    const wrote = appUnionFacts(u, (id) => persons.has(keys.get(id) ?? ""));
    if (wrote.marriage) {
      const f: SFact = { kind: "MARR" };
      const g = fromFlexDate(u.startDate);
      if (g) f.date = g;
      if (u.startPlace?.trim()) f.place = u.startPlace.trim();
      details(f, undefined, undefined, u.address);
      const ages = agesOf(u.ages);
      if (ages) f.ages = ages;
      // the union's sources: the app gives them under its marriage (what the family itself cites is no news, newCites)
      const cites = citesOf(u.sourceIds, mainOf(u, "sourceIds"));
      if (cites) f.cites = cites;
      const parts = partsOf(u.participants);
      if (parts) f.parts = parts;
      // as the GEDCOM's: a bare MARR is no news (cleanFacts)
      if (!bareMarriage(f)) facts.push(f);
    }
    // the couple's other events (the app's 3.8)
    for (const e of u.events ?? []) {
      const kind = APP_COUPLE_EVENTS[e.type];
      if (!kind) continue;
      const f: SFact = { kind };
      const g = fromFlexDate(e.date);
      if (g) f.date = g;
      if (e.place?.trim()) f.place = e.place.trim().replace(/\s+/g, " ");
      if (kind === "EVEN") f.label = e.customLabel || "EVEN";
      details(f, e.cause, undefined, e.address);
      const ages = agesOf(e.ages);
      if (ages) f.ages = ages;
      const cites = citesOf(e.sourceIds, mainOf(e, "sourceIds"));
      if (cites) f.cites = cites;
      const parts = partsOf(e.participants);
      if (parts) f.parts = parts;
      marksOf(f, e, false);
      const said = typeof e.note === "string" ? factNote(e.note) : undefined;
      if (said) f.note = said;
      if (f.date || f.place || f.label || kind !== "EVEN") facts.push(f);
    }
    // the divorce (the app's 3.7 keeps its place too; a couple separated: when they parted; bare: divorced, no more known)
    if (wrote.divorce) {
      const f: SFact = { kind: "DIV" };
      const g = fromFlexDate(u.endDate);
      if (g) f.date = g;
      if (u.endPlace?.trim()) f.place = u.endPlace.trim();
      facts.push(f);
    }
    // without a marriage the union's sources are the family's own (a child's parents)
    const cites = facts.some((f) => f.kind === "MARR") ? undefined : citesOf(u.sourceIds);
    const note = typeof u.note === "string" && u.note.trim() ? u.note.trim() : undefined;
    const kids = (u.childIds ?? []).filter((c) => keys.has(c));
    // the app's "?" is nobody: one partner alone — married to somebody unknown
    const said = UNIONS.includes(u.status as Union) ? (u.status as Union) : undefined;
    // the app's every partnership is married unless said otherwise: one child's "?" so is only the child's one parent
    // known (its GEDCOM gives it no MARR either), the "?" of brothers and sisters or one with no child the partner's union
    const union = partners.length === 1 && kids.length === 1 && said === "married" ? undefined : unionOf(said, partners.length === 1, said === "married", said === "divorced");
    const story = jsonStory(u.story);
    families.push({ partners, children: kids.map((c) => keys.get(c)!), ...appTies(kids, [u.person1Id, u.person2Id]), facts, ...(cites ? { cites } : {}), ...(note ? { notes: [note] } : {}), said: note ?? "", ...(union ? { union } : {}), ...(story ? { story } : {}) });
  }
  // a child of one parent (no couple of the app holds the tie): a family of that parent (as strom intake reads it)
  for (const loose of appLooseFamilies(d, (id) => persons.has(keys.get(id) ?? ""))) {
    const ties = appTies(loose.children, loose.parents);
    families.push({
      partners: loose.parents.map((x) => keys.get(x)!),
      children: loose.children.map((c) => keys.get(c)!),
      facts: [],
      said: "",
      ...(ties.relations ? { relations: ties.relations } : {}),
      ...(ties.relationsBy ? { relationsBy: ties.relationsBy } : {}),
    });
  }
  resolveParts([...persons.values()].flatMap((p) => p.facts).concat(families.flatMap((f) => f.facts)), (ref) => {
    const k = keys.get(ref);
    return k && persons.has(k) ? k : undefined;
  });
  const ofPerson = (id: string) => {
    const k = keys.get(id);
    return k && persons.has(k) ? k : undefined;
  };
  resolveRoleAt(
    [...persons.values()].flatMap((p) => p.facts).concat(families.flatMap((f) => f.facts)),
    (ref) => (ref.startsWith("%") ? undefined : ofPerson(ref)),
    (ref) => {
      const u = ref.startsWith("%") ? d.partnerships?.[ref.slice(1)] : undefined;
      const partners = u ? [u.person1Id, u.person2Id].map((x) => (x ? ofPerson(x) : undefined)).filter((k): k is string => !!k) : [];
      return partners.length ? `fam:${famKey(partners)}` : undefined;
    },
  );
  // the order of each person's partnerships (spec 152), by the partners; the user's order by hand (marriageOrderManual)
  for (const a of Object.values(d.persons)) {
    const p = a && typeof a === "object" ? persons.get(keys.get(a.id) ?? "") : undefined;
    if (!p || !Array.isArray(a.partnerships)) continue;
    const order = a.partnerships
      .map((id) => (typeof id === "string" ? d.partnerships?.[id] : undefined))
      .map((u) => (u ? [u.person1Id, u.person2Id].map((x) => (x ? ofPerson(x) : undefined)).filter((k): k is string => !!k) : []))
      .filter((x) => x.length)
      .map(famKey);
    if (order.length > 1) p.fams = order;
    if (order.length > 1 && a.marriageOrderManual === true) p.famsManual = true;
  }
  // the app's coordinates are kept for the place's name (its placeKey): the names are its facts'
  const places = new Map<string, SPlace>();
  const geo = d.places && typeof d.places === "object" ? d.places : {};
  for (const f of [...persons.values()].flatMap((p) => p.facts).concat(families.flatMap((x) => x.facts))) {
    const k = f.place ? placeKey(f.place) : "";
    const g = f.place ? geo[appPlaceKey(f.place)] : undefined;
    if (!g || places.has(k) || typeof g.lat !== "number" || typeof g.lon !== "number") continue;
    if (Math.abs(g.lat) <= 90 && Math.abs(g.lon) <= 180) places.set(k, { name: f.place!, lat: g.lat, lon: g.lon });
  }
  const r = d.research;
  const transcripts = r?.transcripts === "evidence" ? "evidence" : "lead";
  const client = r?.client && typeof r.client === "object" ? appClient(r.client.id, r.client.name, (why) => problems.push(why)) : undefined;
  // the houses the app keeps (StromData.houses, spec 170): the person's word of them, as its file's _HOUSE gives it
  const houses = jsonHouses(d.houses);
  const stories = [...Object.values(d.persons ?? {}), ...Object.values(d.partnerships ?? {})].some((x) => !!x && typeof x === "object" && !!x.story);
  return { format: "strom-json", ...(stories ? { stories: true as const } : {}), ...(houses ? { houses } : {}), ...(r?.id ? { treeId: r.id } : {}), ...(r?.head ? { head: r.head } : {}), ...(client ? { client } : {}), persons, families, places, sources, transcripts, ...(sexU ? { sexU: true as const } : {}), ...(fieldsKept ? { fieldsKept: true as const } : {}), ...(typeof d.version === "number" ? { dataVersion: d.version } : {}), problems };
}

/**
 * A family tree file as text: a GEDCOM by the Strom app's rule (a Windows program's code page: 1 CHAR ANSI, CP1250),
 * the app's JSON as saved (a BOM, UTF-16).
 */
export function treeFileText(file: string): { text: string; decoded?: GedcomDecoding } {
  const bytes = fs.readFileSync(file);
  if (path.extname(file).toLowerCase() !== ".ged" && !looksLikeGedcom(bytes)) return { text: decodeText(bytes) };
  const decoded = decodeGedcom(bytes);
  return { text: decoded.text, decoded };
}

/** A family tree file as UTF-8 text to keep: a GEDCOM read in a code page says UTF-8 in its header now. */
export function treeFileKept(file: string): string {
  const { text, decoded } = treeFileText(file);
  return decoded && saidEncoding(decoded) ? text.replace(/^(\s*1\s+CHAR\s+).*$/m, "$1UTF-8") : text;
}

/** A file coming back: GEDCOM or the Strom app's JSON; empty or unreadable throws. */
export function readTreeFile(file: string, lang?: string, opts: ReadOptions = {}): Snapshot {
  const { text, decoded } = treeFileText(file);
  if (!text.trim()) throw new UsageError(`${path.basename(file)} is empty`, { code: "tree.empty", params: { file: path.basename(file) } });
  let snap: Snapshot;
  if (/^﻿?\s*[{[]/.test(text)) {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new UsageError(`${path.basename(file)} is not readable JSON: ${(e as Error).message}`, { code: "tree.unreadable", params: { file: path.basename(file) } });
    }
    refuseProtected(file, jsonPrivacyOf(data), lang);
    snap = readStromJson(data, lang);
  } else if (/^﻿?\s*0\s+HEAD/m.test(text)) {
    refuseProtected(file, privacyOf(text), lang);
    snap = readGedcom(text, lang, opts);
  }
  else throw new UsageError(`${path.basename(file)} is neither a GEDCOM file nor a family tree of the Strom app`, { code: "tree.unreadable", params: { file: path.basename(file) } });
  if (!snap.persons.size) throw new UsageError(`${path.basename(file)} has no people in it`, { hint: "a file exported from the Strom app or another family-tree program", code: "tree.empty", params: { file: path.basename(file) } });
  const note = decoded ? decodingNote(decoded) : {};
  if (note.unreadable) snap.problems.push(`${note.unreadable} character(s) could not be read (line ${(note.unreadableLines ?? []).join(", ")})`);
  if (note.encoding || note.unreadable) snap.decoding = note;
  return snap;
}

/**
 * A file with the living protected (spec 151: 1 _STROM_PRIVACY of a GEDCOM, privacy of a JSON): never a source of
 * changes — the details of the living missing in it would look deleted.
 */
function refuseProtected(file: string, shield: ReturnType<typeof privacyOf>, lang?: string): void {
  if (!shield) return;
  const n = shield.living ?? 0;
  throw new UsageError(`${path.basename(file)} is a file with the living protected (${modeSaid(shield.mode, "en")}): the details of ${n} living ${n === 1 ? "person are" : "people are"} missing in it — never a source of changes`, {
    hint: "a full export of the Strom app (without the protection of the living); a protected file opens only as a new tree",
    code: "tree.protected",
    params: { file: path.basename(file), mode: modeSaid(shield.mode, lang), n: String(n) },
  });
}

/** A mode of the protection of the living in words of the research's language (the CLI's own catalog). */
const MODE_SAID: Record<string, Record<string, string>> = {
  initials: { en: "initials + birth year", cs: "iniciály + rok narození", de: "Initialen + Geburtsjahr", pl: "inicjały + rok urodzenia" },
  surname: { en: "surname only", cs: "jen příjmení", de: "nur Nachname", pl: "tylko nazwisko" },
  hidden: { en: "hide names", cs: "skrýt jména", de: "Namen ausblenden", pl: "ukryj imiona i nazwiska" },
};
const modeSaid = (mode: string, lang?: string) => MODE_SAID[mode]?.[lang ?? "en"] ?? MODE_SAID[mode]?.en ?? mode;

/** How a family's children are tied to its parents, as a snapshot keeps it. */
type Ties = Pick<SFamily, "relations" | "relationsBy" | "relationsUnknown">;

/** A child's ties to each parent: one for both (none said: birth), else each its own. */
function settleTie(ties: Ties, child: string, by: Record<string, string>, both: string): void {
  const all = [...new Set(Object.values(by))];
  const one = all.length ? (all.length === 1 ? all[0] : undefined) : both;
  if (one) {
    if (one !== "birth") (ties.relations ??= {})[child] = one;
  } else (ties.relationsBy ??= {})[child] = by;
}

/** A child's tie to one parent of a family as a snapshot has it (none said: birth). */
const tieOf = (f: SFamily, child: string, parent: string) => f.relationsBy?.[child]?.[parent] ?? f.relations?.[child] ?? "birth";

/** A name without the mark of the one after a marriage now (Name.marriedNow). */
function withoutNow(n: Name): Name {
  const { marriedNow: _m, ...rest } = n;
  return rest;
}

/**
 * What one plan asks for again and again and nothing of which changes while it is made (a plan only reads): the text of
 * the export of a research at a state, of a send a copy stands on. Texts only — each asker reads its own snapshot of
 * them (a plan changes the ones it has). None outside a plan.
 */
let texts: { trees: WeakMap<Tree, string>; sends: Map<string, string>; places: WeakMap<Tree, Map<string, string>> } | undefined;

/** Our records as the app is given them: the export for it, read like any file — with the facts' IDs. */
export function snapshotOfTree(tree: Tree): Snapshot {
  // a couple's residence as RESI, its value in its note — as the Strom app is given it (an older app's event of that name
  // reads as RESI either way; without it the value was lost here and came back as the user's note, 1130)
  let text = texts?.trees.get(tree);
  if (text === undefined) {
    text = exportGedcom(tree, { for: "strom", ids: true, titles: true, sourceFields: true, mainCitations: true, marriageOrder: true, coupleResi: true, noCouple: true }).text;
    texts?.trees.set(tree, text);
  }
  const snap = readGedcom(text);
  // what the person's word on the houses was (their _HOUSE as the app is given them): a copy of the app that changed
  // nothing of a house never sets back what another window or device changed since (core/housesync.ts planHouses)
  const houses = givenHouses(tree);
  return houses ? { ...snap, houses } : snap;
}

/** The folders of data/ the export for the app reads (inputs: which sources are a sync's, never given to the app; houses: the person's word on them). */
const EXPORTED = ["persons", "families", "sources", "repositories", "places", "recordsets", "inputs", "houses"];

/** The research at a commit, as it was given the app — undefined when the history does not have it. */
export function snapshotAt(tree: Tree, head: string): Snapshot | undefined {
  if (!/^[0-9a-f]{7,64}$/i.test(head)) return undefined;
  if (!git.hasCommit(tree.root, head)) return undefined;
  // the research as it is now, when that is the state the app was given (most sends): read as it is, not rebuilt from
  // the history (a tree of 2 200 people: 4 s of a send's 7)
  // (that every record read is that state's is told by its content: an agent may have committed since HEAD was asked)
  const now = git.head(tree.root);
  if (now && now.startsWith(head.toLowerCase()) && git.changes(tree.root, ["strom.json"]).length === 0) {
    for (const [type, { dir }] of Object.entries(RECORD_TYPES) as [RecordType, { dir: string }][]) if (EXPORTED.includes(dir)) tree.records(type);
    if (tree.readAsOf(now)) return snapshotOfTree(tree);
  }
  // a commit never changes: made once a process (a send with sends taken back since compares each of them too)
  const key = `${tree.root}\u0000${head.toLowerCase()}${wholeHistory.on ? "\u0000whole" : ""}`;
  const known = AT.get(key);
  if (known) return inPlace(tree, renumberedSnapshot(tree, structuredClone(known), "id"));
  const made = rebuiltAt(tree, head);
  if (made) {
    AT.set(key, structuredClone(made));
    if (AT.size > 4) AT.delete(AT.keys().next().value!);
  }
  return made && inPlace(tree, renumberedSnapshot(tree, made, "id"));
}

/** The names of lineages the research has, where a file's stand (persons/<ID>/lineName): what mends a damaged one. */
const namedLines = (tree: Tree) => ({ persons: new Map([...lineNames(tree)].map(([id, lineName]) => [id, { lineName }])) });

/** A state from before two facts of one number were told apart (fix fact-numbers), the facts under their numbers now: `id` the research's own, `eid` as the Strom app keeps it. */
function renumberedSnapshot(tree: Tree, snap: Snapshot, key: "id" | "eid"): Snapshot {
  const items = renumbered(tree);
  for (const owner of new Set(items.map((i) => i.owner))) {
    const person = snap.persons.get(owner)?.facts;
    if (person) renumber(items, owner, person, key);
    const couple = person ? undefined : tree.get<Family>(owner);
    if (couple?.type !== "family") continue;
    // a couple has no key of its own there: the same partners — changed since: one of them, with the very fact
    const of = new Set(couple.partners);
    const its = snap.families.filter((f) => f.partners.length === of.size && f.partners.every((x) => of.has(x)));
    const mine = items.filter((i) => i.owner === owner);
    const facts =
      its.find((f) => f.facts.some((x) => mine.some((i) => x[key] === i.id || x[key] === i.to))) ??
      snap.families.find((f) => f.partners.some((x) => of.has(x)) && f.facts.some((x) => mine.some((i) => x[key] === i.id && x.kind === i.kind && (x.date ?? "") === (i.date ?? ""))));
    if (facts) renumber(items, owner, facts.facts, key);
  }
  return snap;
}

/**
 * The person's own facts written in the place of a record's (B091), by the number of that one: the app keeps the number it
 * was given and the research keeps the record's fact withdrawn, so what a copy of the app says under it is said of theirs.
 */
function placesTaken(tree: Tree): Map<string, string> {
  const known = texts?.places.get(tree);
  if (known) return known;
  const out = new Map<string, string>();
  const { instead } = takenOff(tree);
  if (instead.size)
    for (const rec of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
      const by = new Map((rec.events ?? []).map((e) => [e.id, e]));
      for (const e of rec.events ?? []) {
        // (one edited again and again: the last of them)
        const seen = new Set<string>();
        let now: Event | undefined = e;
        while (now?.retracted && !seen.has(now.id)) {
          seen.add(now.id);
          now = by.get(instead.get(now.id) ?? "");
        }
        if (now && now !== e && !now.retracted) out.set(e.id, now.id);
      }
    }
  texts?.places.set(tree, out);
  return out;
}

/** A copy of the app, or a state it was given, each fact under the number of what stands in its place in this research now (placesTaken). */
function inPlace(tree: Tree, snap: Snapshot): Snapshot {
  const places = placesTaken(tree);
  for (const { facts } of [...snap.persons.values(), ...snap.families])
    for (const f of facts) {
      const key = f.id ? "id" : "eid";
      const under = f.under ?? f[key];
      if (!under) continue;
      const to = places.get(under);
      if (to && !facts.some((x) => x !== f && x[key] === to)) {
        f[key] = to;
        f.under = under;
      } else if (f.under) {
        f[key] = under;
        delete f.under;
      }
    }
  return snap;
}

/** The research at commits of its history, rebuilt (the last few). */
const AT = ofFolder(new Map<string, Snapshot>());

/**
 * The records of data/ the export reads as they were at a commit, made of the ones the tree has read and of those that
 * are others there (a send stands on a state a few commits back: a few files of thousands) — undefined where that is
 * not certain, for whatever reason: then every one is read out of the history (rebuiltAt).
 *
 * Which are the same is told by the content each was read of (blobOf), never by what changed between the commit and
 * HEAD: an agent commits while a send is taken in, and HEAD, the files and what was read of them are then of three
 * moments — a person it wrote was in the state the app was given, and asked about as deleted there (1222).
 */
function recordsAt(tree: Tree, head: string): Map<RecordType, [name: string, rec: AnyRecord][]> | undefined {
  const blobs = git.blobsAt(tree.root, head, EXPORTED.map((d) => `data/${d}`));
  if (!blobs) return undefined;
  const typeOf = new Map((Object.entries(RECORD_TYPES) as [RecordType, { dir: string }][]).filter(([, { dir }]) => EXPORTED.includes(dir)).map(([type, { dir }]) => [dir, type]));
  const out = new Map<RecordType, [string, AnyRecord][]>([...typeOf.values()].map((type) => [type, []]));
  const other: { file: string; name: string; type: RecordType }[] = [];
  for (const [file, blob] of blobs) {
    const [, dir = "", name = "", ...deeper] = file.split("/");
    const type = typeOf.get(dir);
    if (!type || deeper.length || !name.endsWith(".json")) return undefined;
    const held = tree.records(type).get(name.slice(0, -5));
    if (held && blobOf(held) === blob) out.get(type)!.push([name, held]);
    else other.push({ file, name, type });
  }
  // most of the research another: nothing to gain
  if (other.length > 3000) return undefined;
  const then = git.showFiles(tree.root, head, other.map((o) => o.file));
  for (const { file, name, type } of other) {
    try {
      const rec = settledRecord(JSON.parse(then.get(file)!) as AnyRecord);
      if (`${rec.id}.json` !== name || rec.type !== type) return undefined;
      out.get(type)!.push([name, rec]);
    } catch {
      return undefined;
    }
  }
  // in the order a folder is read
  for (const records of out.values()) records.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return out;
}

/** For a test: every state read whole out of the history, as before recordsAt (the two must say the same). */
export const wholeHistory = { on: false };

function rebuiltAt(tree: Tree, head: string, only?: Set<string>): Snapshot | undefined {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-sync-"));
  try {
    const config = git.showFile(tree.root, head, "strom.json");
    if (!config) return undefined;
    writeInto(path.join(dir, "strom.json"), config);
    const near = wholeHistory.on ? undefined : recordsAt(tree, head);
    if (near) {
      const then = Tree.open(dir, tree.env);
      if (only) {
        near.set("family", []);
        near.set("person", near.get("person")!.filter(([, p]) => only.has(p.id)));
      }
      for (const [type, records] of near) then.hold(type, records.map(([, rec]) => rec));
      return snapshotOfTree(then);
    }
    // what the export reads: not the images, tasks, sessions … of the research; `only`: these people's own facts (no families)
    const files = (only ? EXPORTED.filter((d) => d !== "persons" && d !== "families") : EXPORTED)
      .flatMap((d) => git.listFiles(tree.root, head, `data/${d}`))
      .concat(only ? [...only].map((id) => `data/persons/${id}.json`) : [], "data/_counters.json");
    for (const [file, text] of git.showFiles(tree.root, head, files)) {
      if (text === undefined) continue;
      fs.mkdirSync(path.join(dir, path.dirname(file)), { recursive: true });
      writeInto(path.join(dir, file), text);
    }
    return snapshotOfTree(Tree.open(dir, tree.env));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ── from the Strom app, through the bridge ──────────────────────────────────

/** Where the trees the Strom app sends wait, in the tree folder but outside its data (never committed). */
export const SYNC_INBOX = path.join(".strom", "sync");

/** At most so large a tree the bridge takes (a GEDCOM with images of every entry is tens of MB). */
export const SYNC_MAX_BYTES = 200 * 1024 * 1024;

/**
 * One tree the Strom app sent (POST <bridge>/sync, asked for or not): what the app said of it and what became of it,
 * kept beside it in the inbox (`received-<intake>.json`) — the app follows its send by `intake` (the bridge's /status).
 */
export interface Received {
  /** Its mark: "R" + when it came + a few random letters. */
  intake: string;
  at: string;
  /** The file in the inbox (its name); once decided moved aside (`keptAs`). */
  file: string;
  /** Where the file is kept once decided (`kept/<its name>`, the last KEPT_SENDS): what the app sent, to look at later. */
  keptAs?: string;
  /** The app's own tree it is (`_STROM_APP_TREE`): a newer send of the same tree replaces it. */
  tree?: string;
  /** The app's mark of the state it sent (`_STROM_SENT`). */
  sent?: string;
  /** The device of the app that sent it (`_STROM_CLIENT`, spec 094). */
  client?: AppClient;
  /** The copy it stands on as it says it (`_STROM_SINCE`, `_STROM_BASE`): never written itself, the next one stands there too (`writtenBefore`). None in a send an older strom took: read from its file. */
  stands?: { since?: string; base?: string };
  /** How the user's transcripts count (`_STROM_TRANSCRIPTS`): lead unless the app says evidence. */
  transcripts: "lead" | "evidence";
  /** Changes it brings against the research at `counted` (its head then); once decided the ones written (writtenCount). */
  changes: number;
  counted: string;
  /**
   * Not counted yet: the bridge that writes it at once leaves the count to the strom that writes it (planned once, there)
   * — `changes` means nothing until that strom says it (countedReceived).
   */
  counting?: true;
  /**
   * Waits; written into the research; thrown away by the person; replaced by a newer send; brought nothing new; written
   * and taken back (strom sync undo); could not be written (why: `reason` — the app may send it again).
   */
  state: "pending" | "written" | "discarded" | "replaced" | "nothing" | "undone" | "failed";
  /** When it was written, thrown away, replaced or taken back. */
  decided?: string;
  /** Written: the sync's input. */
  input?: string;
  /** Taken back, then sent again by the app (POST /sync/<R…>/again): the send it came again as. */
  again?: string;
  /** Thrown away: why, in the person's words; failed: what went wrong. */
  reason?: string;
  /** Failed: what went wrong as a program reads it (the app says it in its language), with its IDs. */
  reasonCode?: string;
  reasonParams?: Record<string, string>;
  /** Tried to write and found the research busy (another strom at work): so many times so far. */
  tries?: number;
  /** Written or brought nothing: what an archive did not take away — the window that sent it never had it. */
  kept?: number;
  /** People and sources it named by the app's own marks, given their IDs when it came (the app's xref → P…, S…). */
  known?: { persons: Record<string, string>; sources: Record<string, string> };
  /** Written or brought nothing: the changes of the file not written and why (spec 095 V5) — at most NOT_WRITTEN_KEPT, `notWrittenCount` all. */
  notWritten?: NotWritten[];
  notWrittenCount?: number;
  /** Written: the changes the research could not write (at most NOT_WRITTEN_KEPT). */
  skipped?: Skipped[];
  /**
   * Written or brought nothing: the changes of it the research does not have (left out, a deletion only said…), each by
   * the hash of its key — a copy of this send (_STROM_SINCE) stands on them, yet the research never took them: tried
   * again with it (spec 1222 N1). None in the sends of an older strom: theirs are not brought up by themselves.
   */
  unwritten?: string[];
  /** What it could not write was tried again with a later send, the app having loaded the research since: not once more. */
  retried?: true;
  /** Written: the changes of the app's files it wrote (spec 108) — at most NOT_WRITTEN_KEPT, `mediaCount` all. */
  media?: MediaWritten[];
  mediaCount?: number;
  /** Written: what the user deleted in the app taken away with it (spec 1222) — at most NOT_WRITTEN_KEPT, `removedCount` all. */
  removed?: SyncRemoved[];
  removedCount?: number;
  /** Written or brought nothing: the questions of earlier sends it would ask again, waiting still or decided to keep (X…). */
  waiting?: string[];
  keptByDecision?: string[];
  /** Written or brought nothing: the send (I…) whose question of many people missing at once waited after it (its own, or an earlier one's). */
  missing?: string;
  /** Written: the research's sources the person deleted in the app, deleted with it (spec 117 K1.4, `_STROM_SOURCE_DELETED`). */
  retracted?: string[];
  /**
   * The app said the send carries every file of its tree (POST /sync?media=app, spec 108 P4): a place of a file it was
   * given with the files and no longer has is taken off. Without it the files only add.
   */
  mediaApp?: true;
  /**
   * Written: what it carried of its files whose records had no place in the tree at its head (the app was never given
   * them with the tree) — the base of their title, kind, date and note for the later sends of the same tree of the app.
   */
  mediaSent?: MediaCarried;
}

/** So many changes not written a send keeps for /status (the reply to POST /sync has them all). */
export const NOT_WRITTEN_KEPT = 50;

/** A change of the app's file not written, as the app reads it (POST /sync, /status sends; spec 095 K3.4). */
export interface NotWritten {
  /** The change's kind; `app.record`: a list or view of the app's own (spec 168, core/apprecords.ts), params kind and id. */
  kind: ChangeKind | "app.record";
  person?: string;
  family?: string;
  /** A source (S…, or the file's @xref@ of one the research does not have) and a place (its name as the file has it). */
  source?: string;
  place?: string;
  /** The fact's tag. */
  fact?: string;
  /** The older words: takenBack | kept | removed | report | pick (the code says it exactly). */
  why: string;
  code: NotWrittenCode;
  params: Record<string, string>;
  removedBy?: string;
  /** The sources the user gave it that went unwritten with it: the file's own keys (`@xref@` of one new). */
  cites?: string[];
}

/** A source of a change as the app names it: the research's S…, or the file's @xref@ of one the research does not have. */
function appSource(key: string): string {
  return key.startsWith("x:") ? `@${key.slice(2)}@` : key;
}

/**
 * What a change not written is about besides a person or a family, for the app to put it to its line: a source (the
 * research's S…, or the file's @xref@ of one the research does not have) and a place (its name as the file has it).
 */
export function notWrittenOf(c: Change): { source?: string; place?: string } {
  const source = c.sourceId ?? (c.source ? appSource(c.source) : undefined);
  const cited = c.kind.startsWith("source.") || c.kind.startsWith("media.") || c.code === "source.retracted" || c.kind === "fact.uncite" || c.kind === "fact.main" || c.kind === "person.cite" || c.kind === "family.cite";
  return { ...(source && cited ? { source } : {}), ...(c.kind === "place.coords" && c.place?.name ? { place: c.place.name } : {}) };
}

/** Why a change is not written, by its stable code (spec 095 K3.4): its own where it has one, else what its kind and action say. */
export function notWrittenCode(c: Change): NotWrittenCode {
  if (c.takenBack) return "takenBack";
  if (c.code) return c.code;
  if (c.kept) return "kept";
  if (c.kind === "person.removed") return "person.removed";
  if (c.action === "pick") return "pick";
  if (c.kind.endsWith(".gone")) return "gone";
  return "report";
}

/** The changes of a plan not written (reported, or the user's to pick), each with its code and params, as the app reads them. */
export function notWrittenList(changes: readonly Change[]): NotWritten[] {
  return changes
    .filter((c) => c.action === "report" || c.action === "pick")
    .map((c) => {
      const about = notWrittenOf(c);
      const fact = c.fact?.kind ?? c.was?.kind;
      const event = c.was?.id ?? c.fact?.id;
      const params: Record<string, string> = {
        ...(c.person ? { person: c.person } : {}),
        ...(c.family ? { family: c.family } : {}),
        ...(fact ? { fact } : {}),
        ...(event ? { event } : {}),
        ...(about.source ? { source: about.source } : {}),
        ...(c.child ? { child: c.child } : {}),
        ...(c.takenBack ? { send: c.takenBack } : {}),
        ...(c.removedBy ? { sync: c.removedBy } : {}),
        ...(c.window ? { window: c.window } : {}),
        ...(about.place ? { place: about.place } : {}),
        ...(c.media?.record ? { record: c.media.record } : {}),
        ...(c.code === "media.unreadable" && c.text ? { name: c.text, part: c.media ? "text" : "data" } : {}),
        ...(c.retractWhy ? { why: c.retractWhy } : {}),
        // taken off in the app (spec 195): the research's note by its number, a name as the person has it
        ...(c.noteN ? { note: String(c.noteN) } : {}),
        ...(c.kind === "name.gone" && c.code === "gone" && c.text ? { name: c.text } : {}),
        // a file's values taken off in the app (spec 195 K4.1): which of title, kind, date, note
        ...(c.kind === "media.edit" && c.code === "gone" && c.media?.fields?.length ? { fields: c.media.fields.join(",") } : {}),
        // a house of a municipality the research has no place of (core/housesync.ts): its municipality and number, its key
        // only when it has one (none without a place of the research — never an empty one)
        ...(c.house ? { ...(c.house.key ? { house: c.house.key } : {}), town: c.house.town, number: c.house.house } : {}),
      };
      return {
        kind: c.kind,
        ...(c.person ? { person: c.person } : {}),
        ...(c.family ? { family: c.family } : {}),
        ...about,
        ...(fact ? { fact } : {}),
        why: c.takenBack ? "takenBack" : c.kept ? "kept" : c.kind === "person.removed" ? "removed" : c.action,
        code: notWrittenCode(c),
        params,
        ...(c.removedBy ? { removedBy: c.removedBy } : {}),
        ...(c.uncited?.length ? { cites: c.uncited.map(appSource) } : {}),
      };
    });
}

/** Something the user deleted in the app taken away from the research with the send, as the app reads it (POST /sync `removed`, /status sends). */
export interface SyncRemoved {
  what: ConflictGone["what"] | "person";
  person?: string;
  family?: string;
  /** The fact (E…), and its tag. */
  event?: string;
  fact?: string;
  child?: string;
  name?: string;
  /** what place: its name; house: its key. */
  place?: string;
  house?: string;
}

/** What a sync took away of what the user deleted in the app (its history kept, an undo puts it back) — not what it left out. */
export function removedList(changes: readonly Change[], skipped: readonly Pick<Skipped, "n">[] = []): SyncRemoved[] {
  const left = new Set(skipped.map((x) => x.n));
  return changes
    .filter((c) => (c.deleted || (c.gone && !c.media)) && !c.takenBack && !c.kept && (c.action === "remove" || c.action === "correct") && !left.has(c.n))
    .map((c) => {
      const what = c.deleted?.what ?? (c.kind === "name.gone" ? "name" : c.kind === "story.gone" ? "story" : "note");
      const name = c.kind === "name.gone" ? c.text : c.kind === "fact.part" ? c.wasPart?.name : undefined;
      return {
        what,
        ...(c.person ? { person: c.person } : {}),
        ...(c.family ? { family: c.family } : {}),
        ...(c.was?.id ? { event: c.was.id, fact: c.was.kind } : {}),
        ...(c.child ? { child: c.child } : {}),
        ...(name ? { name } : {}),
        ...(what === "place" && c.place ? { place: c.place.name } : {}),
        ...(what === "house" && c.house ? { house: c.house.key } : {}),
      };
    });
}

/** A change of a file of the app's tree written, as the app reads it (POST /sync `media`, /status sends; spec 108). */
export interface MediaWritten {
  kind: ChangeKind;
  person?: string;
  family?: string;
  source?: string;
  /** An event's place: the research's event (its owner in person or family). */
  event?: string;
  /** The record of the material the file is (I…). */
  record: string;
  /** The file's title, the user's. */
  title?: string;
  /** media.edit: what of the record changed. */
  fields?: string[];
}

/** The changes of the app's files a sync wrote (not those left out), each with the place it is of and its record. */
export function mediaWritten(changes: readonly Change[], skipped: readonly Pick<Skipped, "n">[] = []): MediaWritten[] {
  const left = new Set(skipped.map((x) => x.n));
  return changes
    .filter((c) => c.media?.record && c.media.ref && c.action !== "report" && c.action !== "pick" && !left.has(c.n))
    .map((c) => {
      const m = c.media!;
      const at = m.ref!.startsWith("S") ? "source" : m.ref!.startsWith("F") ? "family" : "person";
      return {
        kind: c.kind,
        [at]: m.ref!,
        ...(m.event ? { event: m.event } : {}),
        record: m.record!,
        ...(c.text ? { title: c.text } : {}),
        ...(c.kind === "media.edit" && m.fields?.length ? { fields: m.fields } : {}),
      } as MediaWritten;
    });
}

/** What the app may say of a send in the file's HEAD: only these shapes are taken, anything else is ignored. */
const SEND_MARK = /^[A-Za-z0-9._:-]{1,64}$/;

/**
 * A device of the Strom app as a send names it (spec 094): its ID as a send's marks are (1–64 letters, digits, . _ : -),
 * its name in NFC with no control or direction marks, at most 60 characters as a person reads them. A name of broken
 * text (U+FFFD, half a surrogate pair) is none: the device goes by its ID (`problem` says why).
 */
export function appClient(id: unknown, name: unknown, problem?: (why: string) => void): AppClient | undefined {
  const key = typeof id === "string" ? id.trim() : "";
  if (!SEND_MARK.test(key)) return undefined;
  let said: string | undefined;
  if (typeof name === "string" && name.trim()) {
    // with the u flag a surrogate matches only alone (a pair is one character)
    if (/[\uFFFD\uD800-\uDFFF]/u.test(name)) problem?.(`the name of the device ${key} could not be read: the device goes by its ID`);
    else {
      const clean = name.normalize("NFC").replace(/[\p{Cc}\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u2028\u2029]/gu, " ").replace(/\s+/gu, " ").trim();
      const parts = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(clean)].map((x) => x.segment);
      said = (parts.length <= 60 ? clean : parts.slice(0, 60).join("").trim()) || undefined;
    }
  }
  return { id: key, ...(said ? { name: said } : {}) };
}

/**
 * A send as the device it came from is known (spec 094 K2.2): the gateway of the devices names a paired device to the
 * bridge, so the send's own words of its device go — HEAD's `1 _STROM_CLIENT` with what is under it (a GEDCOM), the
 * JSON's research.client — and the paired device's are written instead: a device never sends as another. Anything not a
 * GEDCOM or the app's JSON is left as it came; a GEDCOM's line ends (CRLF) and its BOM are kept.
 */
export function withSendClient(text: string, client: AppClient): string {
  const bom = text.startsWith("\uFEFF") ? "\uFEFF" : "";
  const body = text.slice(bom.length);
  if (/^\s*0\s+HEAD(?:\s|$)/.test(body)) {
    const eol = body.includes("\r\n") ? "\r\n" : "\n";
    const lines = body.split(/\r?\n/);
    const at = lines.findIndex((l) => /^\s*0\s+HEAD(?:\s|$)/.test(l));
    const next = lines.findIndex((l, i) => i > at && /^\s*0\s/.test(l));
    const end = next < 0 ? lines.length : next;
    const head: string[] = [];
    for (let i = at + 1; i < end; i++) {
      if (!/^\s*1\s+_STROM_CLIENT(?:\s|$)/.test(lines[i]!)) {
        head.push(lines[i]!);
        continue;
      }
      // the line and what is under it (its NAME)
      while (i + 1 < end && /^\s*(?:[2-9]|\d{2,})\s/.test(lines[i + 1]!)) i++;
    }
    const said = [`1 _STROM_CLIENT ${client.id}`, ...(client.name ? [`2 NAME ${client.name}`] : [])];
    return bom + [...lines.slice(0, at + 1), ...said, ...head, ...lines.slice(end)].join(eol);
  }
  let d: unknown;
  try {
    d = JSON.parse(body);
  } catch {
    return text;
  }
  if (!d || typeof d !== "object" || Array.isArray(d)) return text;
  const doc = d as { research?: unknown };
  const research = doc.research && typeof doc.research === "object" && !Array.isArray(doc.research) ? (doc.research as Record<string, unknown>) : {};
  doc.research = { ...research, client: { id: client.id, ...(client.name ? { name: client.name } : {}) } };
  return JSON.stringify(doc);
}

/** A device as a person reads it: its name, else the first letters of its ID. */
export function clientLabel(c: AppClient): string {
  return c.name ?? c.id.slice(0, 8);
}

/** The mark of a send the inbox took. */
const INTAKE = /^R\d{17}-[0-9a-f]{4}$/;

/** The app's words on a send (HEAD of its GEDCOM): its tree, its mark of the state, how its transcripts count. */
export function sendMarks(text: string): { tree?: string; sent?: string; client?: AppClient; stands: { since?: string; base?: string }; transcripts: "lead" | "evidence" } {
  const head = /^﻿?\s*0\s+HEAD[^\n]*\n((?:[1-9][^\n]*\n)*)/.exec(text.replace(/\r\n?/g, "\n"))?.[1] ?? "";
  const tag = (t: string) => new RegExp(`^1 ${t} +(.+?) *$`, "m").exec(head)?.[1];
  const tree = tag("_STROM_APP_TREE");
  const sent = tag("_STROM_SENT");
  // the device that sent it (spec 094): `1 _STROM_CLIENT <id>`, its name on the line under it (`2 NAME …`)
  const device = /^1 _STROM_CLIENT +(.+?) *\n(?:2 NAME +(.*?) *(?:\n|$))?/m.exec(head);
  const client = device ? appClient(device[1], device[2]) : undefined;
  const [since, base] = [tag("_STROM_SINCE"), tag("_STROM_BASE")];
  return {
    ...(client ? { client } : {}),
    stands: { ...(since && INTAKE.test(since) ? { since } : {}), ...(base && (base === "unsure" || INTAKE.test(base)) ? { base } : {}) },
    ...(tree && SEND_MARK.test(tree) ? { tree } : {}),
    ...(sent && SEND_MARK.test(sent) ? { sent } : {}),
    transcripts: tag("_STROM_TRANSCRIPTS")?.toLowerCase() === "evidence" ? "evidence" : "lead",
  };
}

const receivedFile = (root: string, intake: string) => path.join(root, SYNC_INBOX, `received-${intake}.json`);

function writeReceived(root: string, r: Received): void {
  const file = receivedFile(root, r.intake);
  writeInto(`${file}.${process.pid}`, JSON.stringify(r, null, 2));
  fs.renameSync(`${file}.${process.pid}`, file);
}

/** Every send the inbox remembers, the newest first. */
export function receivedAll(root: string): Received[] {
  const dir = path.join(root, SYNC_INBOX);
  if (!fs.existsSync(dir)) return [];
  const out: Received[] = [];
  for (const f of fs.readdirSync(dir)) {
    if (!/^received-R[0-9A-Za-z-]+\.json$/.test(f)) continue;
    try {
      out.push(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Received);
    } catch {
      // one being written
    }
  }
  return out.sort((a, b) => b.at.localeCompare(a.at) || b.intake.localeCompare(a.intake));
}

/** The sends that wait for the person's word (written or thrown away), the newest first. */
export function receivedPending(root: string): Received[] {
  return receivedAll(root).filter((r) => r.state === "pending" && fs.existsSync(path.join(root, SYNC_INBOX, r.file)));
}

/** The send kept as this file of the inbox, if it is one. */
export function receivedOf(root: string, file: string): Received | undefined {
  if (path.resolve(path.dirname(file)) !== path.resolve(root, SYNC_INBOX)) return undefined;
  return receivedAll(root).find((r) => r.file === path.basename(file));
}

/** What the sends an older strom took were looked through for, once (core/deletions.ts lookForLeft): beside them, as they are of this folder alone. */
export const LEFT_FILE = path.join(SYNC_INBOX, "left.json");

/**
 * The sends an older strom took (no `stands`) not looked through yet for what was taken back in the app and stayed in the
 * research (core/deletions.ts lookForLeft): until they are, nothing of the inbox is tidied away — neither a record nor a
 * file, a send is told only by the ones before it.
 */
export function notLookedThrough(root: string, all: readonly Received[] = receivedAll(root)): Received[] {
  const old = all.filter((r) => !r.stands && TAKEN.has(r.state));
  if (!old.length) return [];
  let looked: ReadonlySet<string> = new Set();
  try {
    const kept = JSON.parse(fs.readFileSync(path.join(root, LEFT_FILE), "utf8")) as { looked?: string[] };
    if (Array.isArray(kept.looked)) looked = new Set(kept.looked);
  } catch {
    // none looked through yet
  }
  return old.filter((r) => !looked.has(r.intake));
}

/** How many sends of the app are kept once decided or refused (`.strom/sync/kept/`). */
const KEPT_SENDS = 30;

/** The send of this name kept aside once it was decided, while it is one of the last (KEPT_SENDS). */
export function keptSend(root: string, name: string | undefined): string | undefined {
  if (!name || path.basename(name) !== name) return undefined;
  const file = path.join(root, SYNC_INBOX, "kept", name);
  return fs.existsSync(file) ? file : undefined;
}

/** What became of a send the research took: written, taken back since, nothing new in it. */
const TAKEN: ReadonlySet<Received["state"]> = new Set(["written", "undone", "nothing"]);

/** The kept file of the last send of each tree of the app the research took. */
function lastTaken(root: string): Set<string> {
  const last = new Map<string, string>();
  for (const r of receivedAll(root)) if (r.keptAs && TAKEN.has(r.state) && !last.has(r.tree ?? "")) last.set(r.tree ?? "", r.keptAs);
  return new Set(last.values());
}

/** A send's file moved aside (`kept/`, the newest KEPT_SENDS and the last taken), its name there; none: gone. */
function keepSent(root: string, from: string, prefix = ""): string | undefined {
  try {
    if (!fs.existsSync(from)) return undefined;
    const dir = path.join(root, SYNC_INBOX, "kept");
    fs.mkdirSync(dir, { recursive: true });
    const name = `${prefix}${path.basename(from)}`;
    fs.renameSync(from, path.join(dir, name));
    const all = fs.readdirSync(dir).map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t);
    // (however many came after it and were never written: the last one of each tree of the app the research took stays,
    // the next send is counted against it — `writtenBefore`)
    if (all.length <= KEPT_SENDS || notLookedThrough(root).length) return `kept/${name}`;
    const stays = lastTaken(root);
    for (const old of all.slice(KEPT_SENDS)) if (!stays.has(`kept/${old.f}`)) fs.rmSync(path.join(dir, old.f), { force: true });
    return `kept/${name}`;
  } catch {
    fs.rmSync(from, { force: true });
    return undefined;
  }
}

/** A send decided: its file goes aside (the research keeps what it wrote as the sync's input). */
function decide(root: string, r: Received, to: Partial<Received> & { state: Received["state"] }): Received {
  // what the app sent is kept aside, the last ones (found on Windows: what a send carried could not be found out once it
  // was written): a failed one to be written by hand (strom sync <file> --apply), any one to be looked at
  const keptAs = keepSent(root, path.join(root, SYNC_INBOX, r.file));
  const done: Received = { ...r, ...to, ...(keptAs ? { keptAs } : {}), decided: new Date().toISOString() };
  writeReceived(root, done);
  return done;
}

/**
 * How many changes of a send are the research's now: neither kept, only said nor left to pick, nor skipped, nor a
 * question open with the very same value already (`again`) — what the app says as written, in the answer to its POST
 * and in /status alike.
 */
export const writtenCount = (changes: readonly Change[], skipped: number, again = 0): number => Math.max(0, changes.filter((c) => c.action !== "pick" && c.action !== "report").length - skipped - again);

/** The send of this file was written into the research (as this sync's input), or it brought nothing it had not. */
export function settleReceived(
  root: string,
  file: string,
  to: ({ state: "written"; input: string; changes: number } | { state: "nothing"; changes: 0 }) & { kept?: number; notWritten?: NotWritten[]; skipped?: Skipped[]; media?: MediaWritten[]; retracted?: string[]; mediaSent?: MediaCarried; unwritten?: string[]; removed?: SyncRemoved[]; waiting?: string[] | undefined; keptByDecision?: string[] | undefined; missing?: string | undefined },
  applied: Applied[] = [],
): void {
  const r = receivedOf(root, file);
  if (r?.state !== "pending") return;
  // what this tree of the app had, for the next send of it (an archive takes away only what it had) — the people it
  // brought new by the IDs the research gave them
  try {
    const ids = new Map(applied.filter((a) => a.do === "person.add" && typeof a.before === "string").map((a) => [a.before as string, a.id]));
    if (r.tree) noteSeen(root, r.tree, r.intake, readTreeFile(file, undefined, { media: false }), ids);
  } catch {
    // its next send takes away as before
  }
  const { kept, notWritten, skipped, media, unwritten, removed, waiting, keptByDecision, missing, ...rest } = to;
  decide(root, r, {
    ...rest,
    ...(kept ? { kept } : {}),
    // what it did not write, for the app to say it later too (/status sends): the first ones, and how many
    ...(notWritten?.length ? { notWritten: notWritten.slice(0, NOT_WRITTEN_KEPT), notWrittenCount: notWritten.length } : {}),
    ...(skipped?.length ? { skipped: skipped.slice(0, NOT_WRITTEN_KEPT) } : {}),
    ...(unwritten?.length ? { unwritten } : {}),
    ...(removed?.length ? { removed: removed.slice(0, NOT_WRITTEN_KEPT), removedCount: removed.length } : {}),
    ...(waiting?.length ? { waiting } : {}),
    ...(keptByDecision?.length ? { keptByDecision } : {}),
    ...(missing ? { missing } : {}),
    ...(media?.length ? { media: media.slice(0, NOT_WRITTEN_KEPT), mediaCount: media.length } : {}),
  });
}

/** What an earlier send left (Plan.retried) was tried with this one: not again, unless it was left out once more. */
export function noteRetried(root: string, plan: Pick<Plan, "retried">, skipped: readonly Skipped[] = []): void {
  const r = plan.retried && !skipped.some((x) => x.kind === "child.moved") ? receivedAll(root).find((x) => x.intake === plan.retried) : undefined;
  if (r) writeReceived(root, { ...r, retried: true });
}

/** A send the bridge could not write: so said (the app may send it again); `retry`: the research was busy, tried again later. */
export function failReceived(root: string, intake: string, reason: string, retry: boolean, code?: { code?: string | undefined; params?: Record<string, string> | undefined }): Received | undefined {
  // pending; or said written by the sync whose commit the check of the research then refused and took back (its input
  // no longer in data/): never "written" for the app while nothing of it is in the research
  const gone = (x: Received) => x.state === "written" && !!x.input && !fs.existsSync(path.join(root, "data", "inputs", `${x.input}.json`));
  const r = receivedAll(root).find((x) => x.intake === intake && (x.state === "pending" || gone(x)));
  if (!r) return undefined;
  if (retry && r.state === "pending") {
    const next = { ...r, tries: (r.tries ?? 0) + 1 };
    writeReceived(root, next);
    return next;
  }
  return decide(root, r, { state: "failed", reason: reason.slice(0, 300), ...(code?.code ? { reasonCode: code.code } : {}), ...(code?.params ? { reasonParams: code.params } : {}) });
}

/**
 * What one tree of the app had when it last sent (its people, facts, children) — an archive takes away only what the
 * window that sends had: one whose data are older than the research it was given (two windows of one browser, one of
 * them stale) takes nothing away that it never had.
 */
export interface Seen {
  intake: string;
  persons: string[];
  facts: string[];
  children: string[];
  /** The places it had on the map (`place:<key>`) and the person's words on houses (`house:<key>:<what>`); none: a send before it was kept. */
  fields?: string[];
}

const seenFile = (root: string, appTree: string) => path.join(root, SYNC_INBOX, `seen-${appTree.replace(/[^A-Za-z0-9._-]/g, "_")}.json`);

export function readSeen(root: string, appTree: string): Seen | undefined {
  try {
    return JSON.parse(fs.readFileSync(seenFile(root, appTree), "utf8")) as Seen;
  } catch {
    return undefined;
  }
}

/** The facts of a person or family as an archive compares them: its key, the fact's key. */
const seenFact = (owner: string, f: SFact) => `${owner}|${factKey(f)}`;

function noteSeen(root: string, appTree: string, intake: string, snap: Snapshot, ids: Map<string, string> = new Map()): void {
  // a person new to the research by the ID it gave them; one it did not take: nobody to take away
  const id = (k: string) => (k.startsWith("x:") ? ids.get(k) : k);
  const persons = [...snap.persons.keys()].map(id).filter((k): k is string => !!k);
  const facts = [...snap.persons.entries()].flatMap(([k, p]) => (id(k) ? p.facts.map((f) => seenFact(id(k)!, f)) : []));
  const children: string[] = [];
  for (const f of snap.families) {
    if (f.partners.some((p) => !id(p))) continue;
    const key = famKey(f.partners.map((p) => id(p)!));
    facts.push(...f.facts.map((x) => seenFact(key, x)));
    children.push(...f.children.map(id).filter((c): c is string => !!c).map((c) => `${key}|${c}`));
  }
  const fields = [...[...(snap.places?.keys() ?? [])].map((k) => `place:${k}`), ...houseWordsSaid(snap.houses).map((w) => `house:${w}`)];
  const file = seenFile(root, appTree);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeInto(`${file}.${process.pid}`, JSON.stringify({ intake, persons, facts, children, fields } satisfies Seen));
  fs.renameSync(`${file}.${process.pid}`, file);
}

/** The sync of this input was taken back: the send it wrote says so (the app learns its edits are no longer the research's). */
export function undoReceived(root: string, input: string): void {
  const r = receivedAll(root).find((x) => x.input === input && x.state === "written");
  if (r) writeReceived(root, { ...r, state: "undone", decided: new Date().toISOString() });
}

/**
 * Sends of the app taken back (strom sync undo) after the state a copy of the app was made from (its _STROM_HEAD, the
 * JSON's research.head): the copy still carries what they brought.
 */
export function undoneSince(root: string, text: string): string[] {
  const head = /^1 _STROM_HEAD (\S+)/m.exec(text)?.[1] ?? /"head"\s*:\s*"([0-9a-f]{7,64})"/.exec(text)?.[1];
  if (!head || !/^[0-9a-f]{7,64}$/.test(head)) return [];
  const r = git.runGit(root, ["show", "-s", "--format=%cI", head]);
  const at = r.status === 0 ? Date.parse(r.stdout.trim()) : NaN;
  if (!Number.isFinite(at)) return [];
  // the commit's time is in whole seconds, an undo's to the millisecond: one in the same second as it is not after it;
  // one sent again and written is the research's again (found on Mac: "send again" offered for it, the one still taken
  // back never)
  const all = receivedAll(root);
  return all.filter((x) => x.state === "undone" && !resent(all, x) && x.decided && Date.parse(x.decided) >= at + 1000).map((x) => x.intake);
}

/** A send taken back that the app sent again and the research wrote (or found nothing new in): back in the research. */
export function resent(all: Received[], r: Received): boolean {
  const again = r.again ? all.find((x) => x.intake === r.again) : undefined;
  return again?.state === "written" || again?.state === "nothing";
}

/** A send taken back, sent again as another (its mark): said on it. */
export function markSentAgain(root: string, intake: string, as: string): void {
  const r = receivedAll(root).find((x) => x.intake === intake);
  if (r && r.state === "undone") writeReceived(root, { ...r, again: as });
}

/**
 * A send taken back, as it came (its kept file), to be sent again: against the research as its undo left it — its
 * _STROM_HEAD that state, marked _STROM_AGAIN — so what was written since is never set back unasked.
 */
export function undoneSend(root: string, intake: string): string | undefined {
  const r = receivedAll(root).find((x) => x.intake === intake);
  if (!r || r.state !== "undone" || !r.keptAs) return undefined;
  const file = path.join(root, SYNC_INBOX, r.keptAs);
  if (!fs.existsSync(file)) return undefined;
  const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  // the undo: the last commit of its input (the undo marks it undone)
  const undo = r.input && /^I\d+$/.test(r.input) ? git.runGit(root, ["log", "-1", "--format=%H", "--", `data/inputs/${r.input}.json`]).stdout?.trim() : undefined;
  if (!undo) return text;
  const marked = text.replace(/^1 _STROM_(HEAD|SINCE|BASE|AGAIN) [^\n]*\n/gm, "");
  return marked.replace(/^(0 HEAD[^\n]*\n)/, `$11 _STROM_HEAD ${undo}\n1 _STROM_AGAIN ${intake}\n`);
}

/** A conflict a sync opened, for the app: whose (a couple's: the family and its first partner), which fact. */
export interface SyncConflict {
  id: string;
  /** Something the user deleted in the app: what of it (spec 1222) — the user's side takes it away, the research's keeps it. */
  gone?: ConflictGone["what"];
  /** A value an older window of the app would set back over a newer one (the user's side the old value). */
  older?: true;
  person?: string;
  family?: string;
  fact?: string;
  /**
   * One the app offers to decide by side (the link conflict&do=decide&take=; never through the bridge): both sides' values in the research's language
   * (an empty one empty: a title taken off), a sex also as M, F or U.
   */
  take?: true;
  sides?: { user: string; research: string };
  raw?: { user: string; research: string };
  /**
   * A conflict of two sends (spec 094 K2.2): the research's value an earlier send of the user wrote — its input and the
   * device it came from — against this send's device. None where an agent or a record gave the research's value.
   */
  sent?: { user: { client?: AppClient }; research: { input?: string; client?: AppClient } };
}

/** The devices of a conflict of two sends (spec 094 K2.2), as the app is told them. */
export function sentSides(c: Conflict): { sent?: SyncConflict["sent"] } {
  const research = claimOf(c, "research")?.sent;
  if (!research) return {};
  const user = claimOf(c, "user")?.sent;
  return { sent: { user: user?.client ? { client: user.client } : {}, research: { ...(research.input ? { input: research.input } : {}), ...(research.client ? { client: research.client } : {}) } } };
}

/** The conflicts the sync of this input opened that still wait for the user's decision. */
export function syncConflicts(tree: Tree, input: string): SyncConflict[] {
  const sync = tree.list<SyncInput>("input").find((i) => i.id === input)?.sync;
  if (!sync || sync.undone) return [];
  const opened = new Set([...sync.applied.filter((a) => a.do === "conflict.add" || a.do === "conflict.edit").map((a) => a.id), ...(sync.asked ?? [])]);
  if (!opened.size) return [];
  const out: SyncConflict[] = [];
  for (const x of tree.list<Conflict>("conflict")) {
    if (!opened.has(x.id) || x.state !== "open") continue;
    const person = x.subject.find((s) => s.startsWith("P"));
    const family = x.subject.find((s) => s.startsWith("F"));
    const partner = person ?? (family ? tree.list<Family>("family").find((f) => f.id === family)?.partners[0] : undefined);
    out.push({ id: x.id, ...(partner ? { person: partner } : {}), ...(family ? { family } : {}), ...(x.fact ? { fact: x.fact } : {}), ...(x.gone ? { gone: x.gone.what } : {}), ...(x.older ? { older: true as const } : {}), ...appSides(tree, x), ...sentSides(x) });
  }
  return out;
}

/** Sends thrown away by the person (the named ones, else all that wait): what the app sent stays in the app. */
export function discardReceived(root: string, intakes: string[], reason?: string): Received[] {
  const pending = receivedPending(root);
  const pick = intakes.length ? pending.filter((r) => intakes.includes(r.intake)) : pending;
  return pick.map((r) => decide(root, r, { state: "discarded", ...(reason?.trim() ? { reason: reason.trim().slice(0, 200) } : {}) }));
}

/** Sends decided this long ago are forgotten (their marks only: the files went when they were decided). */
const RECEIVED_KEEP_MS = 30 * 24 * 60 * 60_000;
const RECEIVED_KEEP = 100;

/**
 * A tree the Strom app sent (POST <bridge>/sync): checked as any file, kept in the inbox to be shown and written on
 * the user's word — nothing of the research changes here. A send of the same tree of the app that still waits is
 * replaced by it (each carries the whole tree). Returns the file, how many changes it brings, and its mark.
 */
export function receiveTree(
  root: string,
  env: Tree["env"],
  text: string,
  opts: { keep?: string; again?: string; mediaApp?: boolean; plan?: boolean; times?: ReceiveTimes } = {},
): { file: string; changes: number; intake: string; counting?: true } {
  if (!/^﻿?\s*0\s+HEAD/.test(text)) throw new UsageError("not a GEDCOM file", { code: "tree.unreadable" });
  const dir = path.join(root, SYNC_INBOX);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString();
  // two sends within one millisecond (two browsers): each its own file
  const file = path.join(dir, `strom-app-${stamp.replace(/[:.]/g, "-")}-${crypto.randomBytes(3).toString("hex")}.ged`);
  const idsFrom = performance.now();
  const given = withKnownIds(root, env, text);
  writeInto(file, given.text);
  if (opts.times) opts.times.ids = performance.now() - idsFrom;
  const mark = { intake: `R${stamp.replace(/[^0-9]/g, "").slice(0, 17)}-${crypto.randomBytes(2).toString("hex")}`, at: stamp };
  if (opts.times) opts.times.intake = mark.intake;
  // a send taken back, sent again by the user: what it brings is theirs again (never left out as taken back)
  if (opts.again) markSentAgain(root, opts.again, mark.intake);
  const marks = sendMarks(text);
  const known = Object.keys(given.known.persons).length || Object.keys(given.known.sources).length ? { known: given.known } : {};
  // written at once by a strom of its own, nothing else being written: that strom counts it as it plans it (once) — it
  // waits here, its count not known yet; a refusal of it is the writer's (the bridge keeps the file aside then)
  if (opts.plan === false) {
    forgetDecided(root);
    const r: Received = { ...mark, file: path.basename(file), ...marks, changes: 0, counted: headOf(root), counting: true, state: "pending", ...known, ...(opts.mediaApp ? { mediaApp: true as const } : {}) };
    writeReceived(root, r);
    return { file, changes: 0, intake: r.intake, counting: true };
  }
  let changes: number;
  let about: Pick<Received, "waiting" | "keptByDecision" | "missing"> = {};
  try {
    const t = Tree.open(root, env);
    const planFrom = performance.now();
    const parts: PlanTimes = {};
    try {
      const plan = planSync(t, readTreeFile(file, t.config.lang), "conflict", { ...(opts.mediaApp ? { mediaApp: true } : {}), ...(opts.times ? { times: parts } : {}) });
      changes = plan.changes.length;
      about = { ...(plan.waiting ? { waiting: plan.waiting } : {}), ...(plan.decided ? { keptByDecision: plan.decided } : {}), ...(plan.missing?.people.length && plan.missing.was ? { missing: plan.missing.was } : {}) };
    } finally {
      if (opts.times) Object.assign(opts.times, { plan: performance.now() - planFrom, planParts: parts });
    }
  } catch (e) {
    // refused (another research's, one without the research's IDs…): kept aside too, to see what came (said with it)
    const kept = keepSent(root, file, "refused-");
    if (kept && e instanceof StromError && e.details === undefined) throw new UsageError(e.message, { ...(e.hint ? { hint: e.hint } : {}), ...(e.code ? { code: e.code } : {}), ...(e.params ? { params: e.params } : {}), details: { kept } });
    throw e;
  }
  // the one being written now (opts.keep) is not replaced under the writer's hands
  replaceOlder(root, marks.tree, opts.keep);
  forgetDecided(root);
  const r: Received = { ...mark, file: path.basename(file), ...marks, changes, counted: headOf(root), state: "pending", ...known, ...(opts.mediaApp ? { mediaApp: true as const } : {}) };
  // nothing the research has not: nothing waits (the app hears it from the answer)
  if (!changes) {
    if (r.tree) noteSeen(root, r.tree, r.intake, readTreeFile(file, undefined, { media: false }));
    decide(root, r, { state: "nothing", ...about });
  } else writeReceived(root, r);
  return { file, changes, intake: r.intake };
}

/** What the bridge's receiving of a send took (ms), for its line in live.log; the send's mark once it has one. */
export interface ReceiveTimes {
  intake?: string;
  /** withKnownIds and the inbox file written. */
  ids?: number;
  /** The bridge's own plan, when it planned (review mode), and its parts. */
  plan?: number;
  planParts?: PlanTimes;
}

/**
 * The sends of this tree of the app that wait, but the one named (`keep`, being written): replaced by a newer one —
 * only those that came before `before` (a send counted by its writer: one that came while it was counted is newer).
 */
function replaceOlder(root: string, appTree: string | undefined, keep: string | undefined, before?: string): void {
  for (const r of receivedPending(root))
    if ((r.tree ?? "") === (appTree ?? "") && r.intake !== keep && (before === undefined || Date.parse(r.at) <= Date.parse(before))) decide(root, r, { state: "replaced" });
}

/** The app may send every few minutes: what was decided is kept a while, and only so many. */
function forgetDecided(root: string): void {
  const all = receivedAll(root);
  const decided = all.filter((r) => r.state !== "pending");
  const over = (r: Received, i: number) => i >= RECEIVED_KEEP || Date.parse(r.decided ?? r.at) < Date.now() - RECEIVED_KEEP_MS;
  if (!decided.some(over) || notLookedThrough(root, all).length) return;
  for (const [i, r] of decided.entries())
    if (over(r, i)) fs.rmSync(receivedFile(root, r.intake), { force: true });
}

/**
 * A send left to its writer to count (receiveTree with plan false), counted by it: its changes against the research
 * now — and, as a send the bridge counts itself does, an older send of the same tree of the app that waits is replaced
 * by it. Nothing for a send the bridge counted (its count stands).
 */
export function countedReceived(root: string, file: string, changes: number): void {
  const r = receivedOf(root, file);
  if (!r?.counting || r.state !== "pending") return;
  replaceOlder(root, r.tree, r.intake, r.at);
  const { counting: _c, ...rest } = r;
  writeReceived(root, { ...rest, changes, counted: headOf(root) });
}

/**
 * A send its writer refused before it counted it (another research's, one without the research's IDs, empty): as a
 * send the bridge refuses itself — no record of it left, its file kept aside to see what came. Its place there (kept/…).
 * One the app was answered already (`told`: it came while another was written, 202 at once — 1216): its record stays,
 * failed with the reason, as the app finds it in /status `sends` — never a send gone without a word.
 */
export function refuseReceived(root: string, intake: string, told?: { reason: string; code?: string | undefined; params?: Record<string, string> | undefined }): string | undefined {
  const r = receivedAll(root).find((x) => x.intake === intake && x.state === "pending");
  if (!r) return undefined;
  const kept = keepSent(root, path.join(root, SYNC_INBOX, r.file), "refused-");
  if (told) {
    const { counting: _c, ...rest } = r;
    decide(root, rest, { state: "failed", reason: told.reason.slice(0, 300), ...(told.code ? { reasonCode: told.code } : {}), ...(told.params ? { reasonParams: told.params } : {}) });
  } else fs.rmSync(receivedFile(root, r.intake), { force: true });
  return kept;
}

/**
 * The state of the research a plan stands on: its last commit, while nothing of data/ or strom.json differs from it —
 * undefined otherwise. The same state later (under the tree lock) and the plan made before holds: nothing was written
 * between (every write ends in a commit).
 */
export function planState(tree: Tree): string | undefined {
  const head = git.head(tree.root);
  if (!head) return undefined;
  return git.changes(tree.root, ["data", "strom.json"]).length === 0 ? head : undefined;
}

/**
 * The people and sources earlier sends of this tree of the app brought, under the IDs the research gave them: the app
 * that does not load the research again keeps its own marks for them (found on Mac: a son added in the app, his birth
 * changed in it, came as another son). Only those the research still has, and only where the name the file gives is
 * theirs (an app that gave the same mark to someone else keeps it).
 */
function withKnownIds(root: string, env: Tree["env"], text: string): { text: string; known: { persons: Record<string, string>; sources: Record<string, string> } } {
  const known = { persons: {} as Record<string, string>, sources: {} as Record<string, string> };
  const as = (t: string) => ({ text: t, known });
  const appTree = sendMarks(text).tree;
  if (!appTree) return as(text);
  const sends = receivedAll(root)
    .filter((r) => r.tree === appTree && r.state === "written" && r.input)
    .sort((a, b) => Date.parse(a.decided ?? a.at) - Date.parse(b.decided ?? b.at));
  if (!sends.length) return as(text);
  let tree: Tree;
  try {
    tree = Tree.open(root, env);
  } catch {
    return as(text);
  }
  const named = new Map<string, string>();
  for (const r of sends)
    for (const a of tree.get<SyncInput>(r.input!)?.sync?.applied ?? [])
      if ((a.do === "person.add" || a.do === "source.add") && typeof a.before === "string" && a.before.startsWith("x:")) named.set(`@${a.before.slice(2)}@`, a.id);
  if (!named.size) return as(text);
  const lines = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    out.push(line);
    const m = /^0 (@[^@\s]+@) (INDI|SOUR)\b/.exec(line);
    const id = m ? named.get(m[1]!) : undefined;
    if (!m || !id) continue;
    let end = i + 1;
    while (end < lines.length && !lines[end]!.startsWith("0 ")) end++;
    const body = lines.slice(i + 1, end);
    if (body.some((l) => /^1 REFN /.test(l))) continue;
    if (m[2] === "INDI") {
      // the app's own mark of the person it sent: theirs while the file still describes them — a name of theirs, or
      // renamed whole (Jan → Petr) the same sex and birth year
      const p = tree.get<Person>(id);
      const name = body.find((l) => l.startsWith("1 NAME "))?.slice(7) ?? "";
      const sex = body.find((l) => l.startsWith("1 SEX "))?.slice(6).trim();
      const born = /^1 (?:BIRT|CHR|BAPM)\n2 DATE [^\n]*?(\d{3,4})\s*$/m.exec(body.join("\n"))?.[1];
      const theirBirth = (p?.events ?? []).filter((e) => !e.retracted && ["BIRT", "CHR", "BAPM"].includes(e.kind)).map((e) => /(\d{3,4})\s*$/.exec(e.date ?? "")?.[1]);
      const same = !!p && (p.names.some((n) => sharesWord(gedcomName(n), name)) || (!!sex && sex === p.sex && !!born && theirBirth.includes(born)));
      if (!p || p.retracted || !same) continue;
      out.push(`1 REFN ${id}`, `2 TYPE ${REFN_TYPE}`);
      known.persons[m[1]!] = id;
    } else {
      const src = tree.get<Source>(id);
      if (!src || src.retracted) continue;
      out.push(`1 REFN ${id}`);
      known.sources[m[1]!] = id;
    }
  }
  return as(out.join("\n"));
}

/** The research's last commit (empty in a tree with none). */
function headOf(root: string): string {
  return git.headCommit(root) ?? "";
}

/** One send for the app (/status): its tree of the app (else the research's), its mark, and what it brings. */
export interface InboxTree {
  tree: string;
  intake: string;
  at: string;
  /** None while its writer counts it (Received.counting). */
  changes?: number;
  sent?: string;
}

/**
 * What waits in the inbox, for the app (/status): each send that waits, its changes counted again once the research
 * changed since (and kept, so asking each minute counts nothing) — while the person reviews them (sync.review); else
 * their writer counts them.
 */
export function inboxTrees(root: string, env: Tree["env"]): InboxTree[] {
  const out: InboxTree[] = [];
  const pending = receivedPending(root);
  if (!pending.length) return out;
  const head = headOf(root);
  let tree: Tree | undefined;
  // a research that writes the app's sends at once: each waits for its writer, who counts it as it writes it — never
  // planned again here at every commit (1216: a large research while its agent wrote, 36–44 s of every /status, the app
  // said the research does not run); its count as it came stands meanwhile
  let recounts: boolean | undefined;
  const recount = () => {
    if (recounts === undefined) {
      tree ??= Tree.open(root, env);
      recounts = !actsAsArchive(tree) && new Settings(env, {}).syncReview(tree.config);
    }
    return recounts;
  };
  for (const r of pending) {
    let changes = r.changes;
    // its writer counts it: neither counted here nor said as none
    if (r.counting) {
      tree ??= Tree.open(root, env);
      out.push({ tree: r.tree ?? tree.config.id, intake: r.intake, at: r.at, ...(r.sent ? { sent: r.sent } : {}) });
      continue;
    }
    if (head && r.counted !== head && recount()) {
      try {
        tree ??= Tree.open(root, env);
        changes = planSync(tree, readTreeFile(path.join(root, SYNC_INBOX, r.file), tree.config.lang), "conflict").changes.length;
        // the research took all it brings meanwhile (another send of it): nothing waits
        if (!changes) {
          decide(root, r, { state: "nothing", changes, counted: head });
          continue;
        }
        writeReceived(root, { ...r, changes, counted: head });
      } catch {
        // counted the next time
      }
    }
    tree ??= Tree.open(root, env);
    out.push({ tree: r.tree ?? tree.config.id, intake: r.intake, at: r.at, changes, ...(r.sent ? { sent: r.sent } : {}) });
  }
  return out;
}

/** How the app's last sends went (/status `sends`): those of the last days, the newest first. */
export function recentSends(root: string, tree?: Tree, days = 7, max = 20): Record<string, unknown>[] {
  const since = Date.now() - days * 24 * 60 * 60_000;
  const all = receivedAll(root);
  const missing = tree && all.some((r) => r.missing) ? missingWaiting(tree) : undefined;
  return all
    .filter((r) => Date.parse(r.decided ?? r.at) >= since)
    .slice(0, max)
    .map((r) => ({
      intake: r.intake,
      at: r.at,
      state: r.state,
      // not counted yet (its writer counts it): no number rather than none
      ...(r.counting ? {} : { changes: r.changes }),
      ...(r.tree ? { tree: r.tree } : {}),
      ...(r.sent ? { sent: r.sent } : {}),
      ...(r.client ? { client: r.client } : {}),
      ...(r.input ? { input: r.input } : {}),
      ...(r.again ? { again: r.again } : {}),
      // taken back, then sent again and written: the research's again — nothing to send again
      ...(r.state === "undone" && resent(all, r) ? { resent: true } : {}),
      // written: the conflicts it opened that still wait for the user (none: an empty list)
      ...(r.state === "written" && r.input && tree ? { conflicts: syncConflicts(tree, r.input) } : {}),
      ...(r.decided && r.state !== "pending" ? { decidedAt: r.decided } : {}),
      ...(r.reason ? { reason: r.reason } : {}),
      ...(r.reasonCode ? { reasonCode: r.reasonCode } : {}),
      ...(r.reasonParams ? { reasonParams: r.reasonParams, ...(tree ? { reasonNames: namesOf(tree, r.reasonParams) } : {}) } : {}),
      // an archive: what it did not take away (the window that sent it never had it)
      ...(r.kept ? { kept: r.kept } : {}),
      // what it did not write and why, as the reply to its POST /sync said it (spec 095 V5): the first ones, and how many
      ...(r.notWritten?.length ? { notWritten: r.notWritten, notWrittenCount: r.notWrittenCount ?? r.notWritten.length } : {}),
      ...(r.removed?.length ? { removed: r.removed, removedCount: r.removedCount ?? r.removed.length } : {}),
      ...(r.waiting?.length ? { waiting: r.waiting } : {}),
      ...(r.keptByDecision?.length ? { keptByDecision: r.keptByDecision } : {}),
      // many people missing at once, one question of them all: while it waits
      ...(missing && r.missing === missing.input ? { missing: missingSays(missing) } : {}),
      ...(r.skipped?.length ? { skipped: r.skipped } : {}),
      // the app's files it wrote (spec 108): the first ones, and how many
      ...(r.media?.length ? { media: r.media, mediaCount: r.mediaCount ?? r.media.length } : {}),
      ...(r.retracted?.length ? { retracted: r.retracted } : {}),
      // pending, tried while the research was busy: so many times so far (it is tried again)
      ...(r.state === "pending" && r.tries ? { tries: r.tries } : {}),
    }));
}

/** Why the Strom app sends nothing: the tree unchanged since the research gave it, the user said no, no tree of this research in it. */
export const SEND_REASONS = ["unchanged", "cancelled", "no-tree"] as const;
export type SendReason = (typeof SEND_REASONS)[number];

/** The Strom app says it sends nothing (POST <bridge>/cancel): noted for strom sync --app, which stops waiting. */
export function noteNothingSent(root: string, reason: string): SendReason {
  const why = (SEND_REASONS as readonly string[]).includes(reason) ? (reason as SendReason) : "cancelled";
  const dir = path.join(root, SYNC_INBOX);
  fs.mkdirSync(dir, { recursive: true });
  writeInto(path.join(dir, `nothing-${Date.now()}.json`), JSON.stringify({ reason: why, at: new Date().toISOString() }));
  return why;
}

/** The app said it sends nothing since `since` (ms): why. */
export function nothingSince(root: string, since: number): SendReason | undefined {
  const dir = path.join(root, SYNC_INBOX);
  if (!fs.existsSync(dir)) return undefined;
  const last = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("nothing-") && f.endsWith(".json"))
    .map((f) => path.join(dir, f))
    .filter((f) => fs.statSync(f).mtimeMs >= since)
    .sort()
    .pop();
  if (!last) return undefined;
  try {
    return (JSON.parse(fs.readFileSync(last, "utf8")) as { reason: SendReason }).reason;
  } catch {
    return "cancelled";
  }
}

/** The newest tree the app sent since `since` (ms), if any. */
export function receivedSince(root: string, since: number): string | undefined {
  const dir = path.join(root, SYNC_INBOX);
  if (!fs.existsSync(dir)) return undefined;
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".ged") && !f.startsWith("adopt-"))
    .map((f) => path.join(dir, f))
    .filter((f) => fs.statSync(f).mtimeMs >= since)
    .sort()
    .pop();
}

// ── a tree of the Strom app becomes a research (strom-research://new, ?adopt=) ──

/** Where a new research waits for the tree of the app it was started for: the app's mark, since when. */
const ADOPT_FILE = path.join(".strom", "adopt.json");
/** How long the app's mark is good (the app keeps it an hour too). */
export const ADOPT_FOR_MS = 60 * 60_000;

/**
 * This research waits for the app's tree with this mark (the link's app=…). `transfer`: the file the app's tree came
 * in from a browser the app cannot reach strom from (Safari: strom-prenos-….json) — the bridge gives it to the app in
 * the browser it moves to (GET /transfer) while the research waits.
 */
export function awaitAdoption(root: string, token: string, transfer?: string, existing = false): void {
  fs.mkdirSync(path.join(root, ".strom"), { recursive: true });
  writeInto(path.join(root, ADOPT_FILE), JSON.stringify({ token, at: new Date().toISOString(), ...(transfer ? { transfer } : {}), ...(existing ? { existing } : {}) }));
}

/**
 * What this research waits for: the mark, until when, the file of a transfer (while it is there), and whether the tree
 * goes into a research made before (`existing`: one whose tree never came, D4) — none when it waits for none.
 */
export function adoptionWait(root: string): { token: string; until: string; transfer?: string; existing?: true } | undefined {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as { token?: string; at?: string; done?: string; transfer?: string; existing?: boolean };
    const at = Date.parse(a.at ?? "");
    if (!a.token || a.done || !(Date.now() - at < ADOPT_FOR_MS)) return undefined;
    const transfer = a.transfer && fs.existsSync(a.transfer) ? a.transfer : undefined;
    return { token: a.token, until: new Date(at + ADOPT_FOR_MS).toISOString(), ...(transfer ? { transfer } : {}), ...(a.existing ? { existing: true as const } : {}) };
  } catch {
    return undefined;
  }
}

/** The mark of the tree this research waits for — none when it waits for none, got it already, or waited too long. */
export function pendingAdoption(root: string): string | undefined {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as { token?: string; at?: string; done?: string };
    return a.token && !a.done && Date.now() - Date.parse(a.at ?? "") < ADOPT_FOR_MS ? a.token : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The app's tree for a new research (POST <bridge>/adopt): a GEDCOM, kept in the inbox as it came (adopt-<when>.ged)
 * and, without the images written into it, as the research's own document of it (<the research's name>.ged) — the
 * one the bridge takes in. Nothing of the research changes here; it is adopted once taken in (markAdopted).
 */
export function receiveAdopted(root: string, text: string, from?: string): string {
  if (!pendingAdoption(root)) throw new UsageError("this research waits for no tree", { code: "adopt.none" });
  if (!/^\uFEFF?\s*0\s+HEAD/.test(text)) throw new UsageError("not a GEDCOM file", { code: "tree.unreadable" });
  // a tree with no people yet (installed from the app's start screen, C1) is handed over too: the research stays empty,
  // linked to the app, and its first people come by a send (adoptedEmpty)
  const dir = path.join(root, SYNC_INBOX);
  fs.mkdirSync(dir, { recursive: true });
  writeInto(path.join(dir, `adopt-${new Date().toISOString().replace(/[:.]/g, "-")}.ged`), text);
  let name = "tree";
  try {
    name = JSON.parse(fs.readFileSync(path.join(root, "strom.json"), "utf8")).name || name;
  } catch {
    // the tree's own name then
  }
  // whole, its images too: the files of the app's tree become records of the material as it is taken in (spec 108);
  // the copy the research keeps of it goes without them (strom sync)
  const kept = path.join(dir, `${safeFolderName(name)}.ged`);
  writeInto(kept, text);
  // which copy of the app handed it over (its page's origin): said where it went
  const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as Record<string, string>;
  writeInto(path.join(root, ADOPT_FILE), JSON.stringify({ ...a, received: new Date().toISOString(), ...(from ? { from } : {}) }));
  return kept;
}

/**
 * A research made for a tree of the app that never came (its handover did not happen — the tree stayed in a browser
 * the app could not reach strom from): since when. Waiting still, or waited out; never one that got its tree.
 */
export function adoptionNeverCame(root: string): { at: string } | undefined {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as { token?: string; at?: string; done?: string };
    return a.token && !a.done && a.at ? { at: a.at } : undefined;
  } catch {
    return undefined;
  }
}

/** The app asked what this research waits for (GET /adopt): noted once — a terminal still waiting knows the app got here. */
export function noteAdoptAsked(root: string): void {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as Record<string, string>;
    if (a.asked && Date.parse(a.asked) >= Date.parse(a.at ?? "")) return;
    writeInto(path.join(root, ADOPT_FILE), JSON.stringify({ ...a, asked: new Date().toISOString() }));
  } catch {
    // nothing waits
  }
}

/** Whether the app has asked this research since `since` (ms) what it waits for. */
export function adoptAskedSince(root: string, since: number): boolean {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as { asked?: string };
    return Boolean(a.asked && Date.parse(a.asked) >= since);
  } catch {
    return false;
  }
}

/** A GEDCOM of the app's with no people in it (a tree just made, C1): handed over, nothing to take in. */
export function adoptedEmpty(text: string): boolean {
  return !/^1 INDI\b|^0 @[^@]+@ INDI\b/m.test(text);
}

/** The app's tree taken in (its input; `app`: the version of the app that handed it over): the research waits for no tree any more. */
export function markAdopted(root: string, input: string | undefined, app?: string): void {
  const { taking: _t, failed: _f, ...a } = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as Record<string, unknown>;
  writeInto(path.join(root, ADOPT_FILE), JSON.stringify({ ...a, done: new Date().toISOString(), ...(input ? { input } : {}), ...(app ? { app } : {}) }));
}

/** The app's tree taken in since `since` (ms): its input (empty when it brought nothing to write), the app's version. */
export function adoptedAt(root: string, since: number): { input?: string; app?: string } | undefined {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as { done?: string; input?: string; app?: string };
    return a.done && Date.parse(a.done) >= since ? { ...(a.input ? { input: a.input } : {}), ...(a.app ? { app: a.app } : {}) } : undefined;
  } catch {
    return undefined;
  }
}

/** What is at work on the app's tree: the strom that takes it in, since when, the file, the app that handed it over. */
export interface AdoptTaking {
  at: string;
  pid: number;
  file: string;
  app?: string;
}

/** How the handing over of the app's tree stands (/status adoption): none for a research nothing was handed to. */
export type AdoptState = { state: "running"; since: string } | { state: "done"; at: string } | { state: "failed"; at: string; reason?: string; code?: string };

const adoptFile = (root: string): { token?: string; at?: string; done?: string; taking?: AdoptTaking; failed?: { at: string; reason?: string; code?: string } } | undefined => {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8"));
  } catch {
    return undefined;
  }
};

export function adoptState(root: string): AdoptState | undefined {
  const a = adoptFile(root);
  if (!a) return undefined;
  if (a.done) return { state: "done", at: a.done };
  if (a.taking) return { state: "running", since: a.taking.at };
  return a.failed ? { state: "failed", ...a.failed } : undefined;
}

/** The app's tree is being taken in by this strom: kept on disk, so a bridge started after this one ended goes on with it. */
export function noteAdoptTaking(root: string, taking: AdoptTaking): void {
  const { failed: _f, ...a } = JSON.parse(fs.readFileSync(path.join(root, ADOPT_FILE), "utf8")) as Record<string, unknown>;
  writeInto(path.join(root, ADOPT_FILE), JSON.stringify({ ...a, taking }));
}

/** The taking in on the way, or the one whose bridge ended with no word of how it went. */
export function adoptTaking(root: string): AdoptTaking | undefined {
  const a = adoptFile(root);
  return a?.done ? undefined : a?.taking;
}

/**
 * Whether the strom of a taking in lives still. A pid of before the computer started last, or older than the longest
 * taking in, says nothing: the system gave it to somebody else.
 */
export function adoptAlive(taking: AdoptTaking, uptimeMs = os.uptime() * 1000): boolean {
  const age = Date.now() - Date.parse(taking.at);
  return age < uptimeMs && age < 6 * ADOPT_FOR_MS && processAlive(taking.pid);
}

/** Whether nobody is in the research: the first person not withdrawn answers, never all of them read. */
export function nobodyIn(tree: Tree): boolean {
  const dir = path.dirname(tree.recordPath("person", "P0001"));
  if (!fs.existsSync(dir)) return true;
  return !fs.readdirSync(dir).some((f) => f.endsWith(".json") && tree.get<Person>(f.slice(0, -5))?.retracted === undefined);
}

/**
 * How a taking in ended whose strom said nothing of it (the computer switched off, short of memory, its bridge gone):
 * written whole — committed, if that was all it missed — it is in (its input); else what it left half written in a
 * research nobody was in is taken back, as a strom that fails takes its own back, and it can be handed over again.
 */
export function settleTaken(tree: Tree, file: string): { input: string } | undefined {
  if (liveHolder(tree.treeLockFile)) throw new StromError("the research is being written by another strom");
  return tree.withTreeLock(() => {
    const sha = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
    const input = tree.list<SyncInput>("input").findLast((i) => i.sha === sha && i.sync && !i.sync.undone);
    const left = git.changes(tree.root, ["data/", "inputs/", "strom.json"]);
    if (input && !nobodyIn(tree)) {
      if (!left.length) return { input: input.id };
      if (writableUnasked(tree)) {
        tree.commit("The family tree of the Strom app, taken in by a strom that ended before it saved it");
        return { input: input.id };
      }
    }
    // somebody in the saved research: what waits beside them may be anybody's, strom check says it
    if (left.length && !git.listFiles(tree.root, "HEAD", "data/persons").length) tree.backToSaved(left);
    return undefined;
  });
}

/**
 * Why the app's tree was not taken (POST <bridge>/adopt refused, or it could not be taken in): noted for the research in
 * the terminal, which stops waiting, and for the app (adoptState). The research waits for it again, an hour from now.
 */
export function noteAdoptFailed(root: string, why: "empty" | "other", reason?: string, code?: string): void {
  const at = new Date().toISOString();
  const { taking: _t, ...a } = (adoptFile(root) ?? {}) as Record<string, unknown>;
  if (a.token && !a.done) writeInto(path.join(root, ADOPT_FILE), JSON.stringify({ ...a, at, failed: { at, ...(reason ? { reason } : {}), ...(code ? { code } : {}) } }));
  const dir = path.join(root, SYNC_INBOX);
  fs.mkdirSync(dir, { recursive: true });
  writeInto(path.join(dir, `adopt-failed-${Date.now()}.json`), JSON.stringify({ why, at: new Date().toISOString(), ...(reason ? { reason } : {}) }));
}

/** A family tree file without the images written into it (data: URLs): a GEDCOM's FILE with its CONC lines, a JSON's strings. */
export function withoutImages(text: string): string {
  const left = (bytes: number) => `[image left out, ${Math.round(bytes / 1024)} kB]`;
  // GEDCOM: n FILE data:… and the n+1 CONC/CONT lines that go on with it
  const ged = text.replace(/^(\d+) FILE data:[^\r\n]*(?:\r?\n(?:\d+) CON[CT] [^\r\n]*)*/gm, (m, level: string) => `${level} FILE ${left(m.length)}`);
  // JSON: "data:image/…;base64,…"
  return ged.replace(/"data:image\/[^"]*"/g, (m) => `"${left(m.length)}"`);
}

/** The app's tree was refused, or could not be taken in, since `since` (ms): why (and what went wrong). */
export function adoptFailedSince(root: string, since: number): { why: "empty" | "other"; reason?: string } | undefined {
  const dir = path.join(root, SYNC_INBOX);
  if (!fs.existsSync(dir)) return undefined;
  const last = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("adopt-failed-"))
    .map((f) => path.join(dir, f))
    .filter((f) => fs.statSync(f).mtimeMs >= since)
    .sort()
    .pop();
  if (!last) return undefined;
  try {
    const f = JSON.parse(fs.readFileSync(last, "utf8")) as { why: "empty" | "other"; reason?: string };
    return { why: f.why === "empty" ? "empty" : "other", ...(f.reason ? { reason: f.reason } : {}) };
  } catch {
    return { why: "other" };
  }
}

/** The tree the app handed over since `since` (ms), if any. */
export function adoptedSince(root: string, since: number): string | undefined {
  const dir = path.join(root, SYNC_INBOX);
  if (!fs.existsSync(dir)) return undefined;
  return fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("adopt-") && f.endsWith(".ged"))
    .map((f) => path.join(dir, f))
    .filter((f) => fs.statSync(f).mtimeMs >= since)
    .sort()
    .pop();
}

// ── is it ours? ──────────────────────────────────────────────────────────────

export interface Identity {
  /** How many of the file's people are ours by their ID (and a name alike). */
  matched: number;
  /** Our IDs whose name in the file is someone else's: taken as new people. */
  strangers: string[];
}

/**
 * Refuse a file that is not this research: another research's (its tree ID), or one where few people are ours.
 * A file of this research (its tree ID) is ours by the IDs it carries, whatever the names — a person renamed in the app
 * is a change of the name (found on Windows: people named "1", "2", "3", one renamed, all taken for strangers). Without
 * the tree ID our IDs with another person's name are not matched (another research's IDs, a file edited by hand).
 */
export function checkIdentity(tree: Tree, incoming: Snapshot, force = false): Identity {
  if (incoming.treeId && incoming.treeId !== tree.config.id)
    throw new UsageError(`this file is of another research (${incoming.treeId}), not of "${tree.config.name}"`, {
      hint: "open that research, or add the file as leads: strom intake <file>",
      code: "tree.other-research",
      params: { id: incoming.treeId, name: tree.config.name },
    });
  const strangers: string[] = [];
  let matched = 0;
  for (const [key, p] of incoming.persons) {
    if (key.startsWith("x:")) continue;
    // a person the app removed since (an older copy, another browser's) is ours too: never another person beside them
    const ours = resolve(tree, key) ?? removedOf(tree, key, true);
    const alike = ours && (incoming.treeId === tree.config.id || ours.names.some((n) => p.names.some((m) => sameName(`${n.given} ${n.surname}`, m) || sharesWord(`${n.given} ${n.surname}`, m))));
    if (ours && alike) matched++;
    else strangers.push(key);
  }
  for (const key of strangers) {
    const p = incoming.persons.get(key)!;
    incoming.persons.delete(key);
    // the file's own mark of them (a copy of a tree of another research, spec 139 K5.4): what the app learns their new
    // ID by — the other research's number only where the file gives no mark of its own
    const own = p.fileId ? `x:${p.fileId}` : undefined;
    const other = own && !incoming.persons.has(own) ? own : `x:${key}`;
    incoming.persons.set(other, { ...p, key: other });
    for (const f of incoming.families) {
      f.partners = f.partners.map((k) => (k === key ? other : k));
      f.children = f.children.map((k) => (k === key ? other : k));
    }
  }
  foreignSources(tree, incoming);
  // a research with nobody in it yet has nothing to compare with: its first tree is taken (found in an archive: the
  // first send from the app refused as "0 of 3 people")
  if (!force && !incoming.treeId && tree.countLive("person") > 0 && matched < Math.max(1, incoming.persons.size / 2))
    throw new UsageError(
      `this does not look like the family tree of "${tree.config.name}": ${matched} of its ${incoming.persons.size} people are the research's`,
      {
        hint: "another family tree goes in as leads: strom intake <file> — it is yours after all: strom sync <file> --force",
        code: "tree.foreign",
        params: { matched: String(matched), people: String(incoming.persons.size), name: tree.config.name },
      },
    );
  return { matched, strangers };
}

/**
 * The sources the file names by an ID the research never gave (REFN S… of another research: a copy of a tree that had
 * one, spec 139 K5.4): the file's own, under its own mark — the citations of them too — so what they become is told the
 * app by the file's xref. Only an ID with no record at all here: a source of the research merged or retracted is its own.
 */
function foreignSources(tree: Tree, incoming: Snapshot): void {
  const sources = incoming.sources;
  if (!sources?.size) return;
  const moved = new Map<string, string>();
  for (const [key, s] of [...sources]) {
    if (key.startsWith("x:") || !s.fileId || tree.get(key)) continue;
    const own = `x:${s.fileId}`;
    if (sources.has(own)) continue;
    sources.delete(key);
    sources.set(own, { ...s, key: own });
    moved.set(key, own);
  }
  if (!moved.size) return;
  const cites = (list: SCite[] | undefined) => list?.forEach((c) => (c.source = moved.get(c.source) ?? c.source));
  const facts = (list: SFact[]) => list.forEach((f) => cites(f.cites));
  for (const p of incoming.persons.values()) {
    cites(p.cites);
    facts(p.facts);
  }
  for (const f of incoming.families) {
    cites(f.cites);
    facts(f.facts);
  }
}

/** The same name, folded: one of a single letter or digit too ("1", "J."), which shares no word. */
function sameName(a: string, b: string): boolean {
  const norm = (s: string) => fold(s.replace(/\//g, " ")).split(" ").filter(Boolean).join(" ");
  return !!norm(a) && norm(a) === norm(b);
}

function sharesWord(a: string, b: string): boolean {
  const words = (s: string) => new Set(fold(s.replace(/\//g, " ")).split(" ").filter((w) => w.length > 1));
  const x = words(a);
  return [...words(b)].some((w) => x.has(w));
}

/** Our person by ID, through merges. */
function resolve(tree: Tree, id: string): Person | undefined {
  let p = tree.get<Person>(id);
  for (let hops = 0; p?.mergedInto && hops < 10; hops++) p = tree.get<Person>(p.mergedInto);
  return p && p.type === "person" && !p.retracted ? p : undefined;
}

/**
 * The person of this ID, removed (retracted) — after a merge, the one merged into. `byApp`: only one a send from the
 * Strom app removed (one retracted otherwise — a person the app brought, taken back by an undo — is no one an older copy
 * may name: it goes on as before, matched to the newcomer it is or new).
 */
function removedOf(tree: Tree, id: string, byApp = false): Person | undefined {
  let p = tree.get<Person>(id);
  for (let hops = 0; p?.mergedInto && hops < 10; hops++) p = tree.get<Person>(p.mergedInto);
  return p && p.type === "person" && p.retracted && (!byApp || removedBySync(tree, p.id) || removedByDecision(tree, p.id)) ? p : undefined;
}

// ── the changes ──────────────────────────────────────────────────────────────

export type ChangeKind =
  | "person.new"
  | "fact.new"
  | "fact.changed"
  | "fact.differs"
  | "fact.gone"
  | "fact.detail"
  | "name.new"
  | "name.changed"
  | "name.gone"
  | "name.title"
  | "name.shown"
  | "name.now"
  | "sex.changed"
  | "note.new"
  | "note.changed"
  | "note.gone"
  | "story.new"
  | "story.changed"
  | "story.gone"
  | "family.new"
  | "child.new"
  | "child.gone"
  | "child.parents"
  | "child.relation"
  | "child.moved"
  | "partner.new"
  | "partner.gone"
  | "couple.gone"
  | "family.union"
  | "person.gone"
  | "person.removed"
  /** Someone an earlier send removed, put back in the app by the window that knows of it (1222 A4). */
  | "person.back"
  /** A couple deleted in the app, put back there by the window that knows of it: a couple again, with what went with it. */
  | "couple.back"
  /** What a question of a deletion (`question`) asks about, put back in the app by the window that deleted it: the question closes (1222 A6). */
  | "deletion.back"
  /** Many people the file lacks at once (Change.missing): one question of all of them — or, none missing any more, it closes. */
  | "people.missing"
  | "place.coords"
  | "source.new"
  | "source.changed"
  | "source.reading"
  | "source.verified"
  | "source.title"
  | "source.author"
  | "source.archive"
  | "source.note"
  | "fact.cite"
  | "fact.part"
  | "person.cite"
  | "family.cite"
  | "surname.group"
  | "surname.reject"
  | "surname.warning"
  | "lineage.mark"
  | "lineage.name"
  | "ids.add"
  | "fact.confirm"
  | "name.confirm"
  | "origin.import"
  | "fact.share"
  | "fact.main"
  | "fact.uncite"
  | "fact.note"
  | "fact.part.note"
  | "media.photo"
  | "media.couplePhoto"
  | "media.attachment"
  | "media.link"
  | "media.edit"
  | "media.photo.removed"
  | "media.couplePhoto.removed"
  | "media.attachment.removed"
  | "media.unlink"
  | "source.retract"
  | "contact.email"
  /** Something of a field a send says it carries (_STROM_FIELDS) the user took off in the app (`deleted`): asked about, or taken away. */
  | "field.gone"
  | "marriage.order"
  | "house.name"
  | "house.number"
  | "house.same"
  | "house.notSame"
  | "house.location"
  | "house.hideLocation"
  | "house.reveal"
  | "house.town"
  | "house.unknown";

/** A change of a file of the app's tree (media.*): which file of the send, the place it gets, what of it changes. */
export interface MediaChange {
  /** The file (its key in the send's `media`). */
  file: string;
  /** The place it gets: its kind and order; a source's by the file's key, an event's by the fact as the file has it. */
  link?: { type: MediaLink["type"]; order: number; source?: string; fact?: MediaFact };
  /** media.edit: what of the record changes (title, kind, date, note — original, working, orient: only kept). */
  fields?: string[];
  /** The record (I…): the one the research has, or the one made when written. */
  record?: string;
  /** A portrait's, a couple's photo: the record whose place the new version takes (its link retracted, `replaced`). */
  replaces?: string;
  /** The research's event (E…) of an event's place, when it is known. */
  event?: string;
  /** Once written: the research's person, family or source (P…, F…, S…) the place is of — an event's, its owner. */
  ref?: string;
  /** The place taken off (spec 108 P3, P4): the app given it with its files no longer has it — `record`'s link at `ref`. */
  retract?: true;
}

/** What strom does with a change: adds it, corrects a lead, a conflict, the user's edit wins, the place's position set, only when picked, nothing, withdrawn, what a record's fact lacks added to it. */
export type ChangeAction = "add" | "correct" | "conflict" | "user" | "set" | "pick" | "report" | "remove" | "refine";

export interface Change {
  n: number;
  kind: ChangeKind;
  action: ChangeAction;
  /** A note of the research's record taken off in the app (note.gone): its number (strom note list). */
  noteN?: number;
  /**
   * A story of a person or a couple (spec 195 K5.1): as the file gives it (story.new, story.changed), and as the
   * research has it (`was`: story.changed, story.gone).
   */
  story?: { title?: string; text?: string; status?: "draft" | "final"; was?: { title?: string; text: string } };
  /** A fact's note, a participant's note or another name taken off in the app (spec 195 K4.1): what is written takes it off. */
  gone?: true;
  /**
   * What of a research the user deleted in the app (planned()'s `deletedHere`): taken away (remove), or the question it
   * is (conflict) — where a record gives it, the research changed it since, or no send of the window had it yet.
   */
  deleted?: ConflictGone | { what: "person"; ref: string };
  /** The person: our ID, or the file's key of a new one. */
  person?: string;
  /** Their name as the file has it. */
  name?: string;
  /** A family: our ID when it exists. */
  family?: string;
  /** The partners (keys) of a family change. */
  partners?: string[];
  child?: string;
  /** place.coords: the place as the file has it, the research's place and where the research has it now. */
  place?: SPlace & { id?: string; was?: { lat: number; lon: number } };
  fact?: SFact;
  /** What the research has (ours) — for a change or a difference. */
  was?: SFact;
  /** name.changed: the name the person is shown by in the research (the file's new one is `text`). */
  wasName?: string;
  /** name.new: a name after a marriage (spec 010): added of the married kind. */
  married?: true;
  /** name.shown: the name the person is shown by as the app sees it (SPerson.primary), the file's and the research's. */
  shown?: { theirs: string; mine: string };
  /** name.title: which title of the name the person is shown by, and the research's (the file's is `text`, "" none). */
  title?: { part: "before" | "after"; was: string };
  text?: string;
  /**
   * note.changed: the research's note (its time) and its line the user edited (the file's line is `text`); `whole`: the
   * note an older strom cut at its first 500 characters (`was`, ending "…"), given whole again (`text`, the whole note).
   * source.note: the source's note, whole, as the plan saw it (none: a new one of the user's).
   */
  note?: { at: string; was: string; whole?: true };
  /** A source: its key in the file, and the research's source it is (a change of one the research has). */
  source?: string;
  sourceId?: string;
  /** source.title, source.author, source.archive: the research's value (the file's new one is `text`). */
  wasTitle?: string;
  /** source.changed, source.reading: what of the source the user edited (none said: its words and page, as before 1.31). */
  fields?: SourceEdit[];
  /** source.changed, source.reading: the fields of the location the user removed in the app (spec 075, B), each with the research's value. */
  removed?: { field: SourceField; was: string }[];
  /** A fact taken with its sources: it stands on the user's reading of a record (their transcript counts as one). */
  reads?: boolean;
  /**
   * fact.part: who the file names at the fact (`was` the research's fact), and the research's entry of them (its role).
   * fact.part.note: the same person in the same role, the note the file gives them (`part`) and the research's (`wasPart`).
   */
  part?: SPart;
  wasPart?: SPart;
  /** fact.note: the research's note of the fact (`was`) as it is ("" none); the note it becomes is `text`. */
  noteWas?: string;
  /** person.cite, family.cite: the sources the file gives the person or the family themselves. */
  cites?: SCite[];
  /** An archive keeps what the window that sent never had (its data older than the research it was given): only said. */
  kept?: true;
  /** What a send taken back since the copy was made brought (its mark, R…): only said, never written again. */
  takenBack?: string;
  /** person.removed: the sync (I…) that removed the person the copy still has — `strom sync undo` of it puts them back. */
  removedBy?: string;
  /** person.removed: whose removal it is to the window that sends: another window's ("other", the send says what it holds), or not told ("unknown"). */
  window?: "other" | "unknown";
  /** couple.back: the couple's facts that went with it and the file has again (E…), each with its status before; fact.new: the research's own fact a deletion took off, back. */
  restores?: Record<string, string>;
  /** fact.new that puts the research's own fact back: the user's fact written in its place, which goes. */
  replaces?: string;
  /** couple.gone: the person whose deletion takes it (their marriage without children). */
  goneWith?: string;
  /** partner.gone, person.gone asked about: what of their couple went with them, waiting for the same answer (Conflict.along). */
  along?: ConflictGone[];
  /** deletion.back: the question (X…) that closes; person.cite, family.cite: the one whose answer took the source off. */
  question?: string;
  /** person.gone of an older copy: who edited the person since — another copy of the app, the research, both. */
  editedBy?: "app" | "research" | "both" | "record" | "unseen";
  /** people.missing: whom the file lacks, of how many (Plan.missing). */
  missing?: MissingPeople;
  /** family.new, partner.new: the two parents are no couple (the Strom app's _STROM_NO_COUPLE). */
  noCouple?: true;
  /** family.new, family.union: how the couple is bound (Family.union); family.union: the research's before ("" none). */
  union?: Union;
  wasUnion?: Union | "";
  /** family.new, child.new, child.relation: a child's tie to each parent (the child's key → the parent's key → birth, adopted, step, foster). */
  ties?: Record<string, Record<string, string>>;
  /** fact.changed, a conflict of a value a later send of the app changed: set back to an earlier send's, or cited by the user since. */
  asked?: "setBack" | "cited";
  /** A value an older window of the app sets back over a newer one it never loaded (`olderWindow`): the question it is. */
  older?: OlderEdit;
  /** A change only said or left to pick: the file's sources it gave the fact that the research's fact does not cite — not written with it. */
  uncited?: string[];
  /** fact.changed: what of the research's fact the user took off in the app, the fact kept (B-1). */
  off?: ("date" | "place" | "value")[];
  /**
   * fact.changed: the user changed only the case of the place or the value in the app ("děčín" → "Děčín", K1215): the
   * research's fact paired as it is (factKey ignores case), only its text written — its ID, citations, status and origin kept.
   */
  cased?: ("place" | "value")[];
  /** What an earlier send only added to a record's fact is taken back in the app: that send's citation goes with it (1223 H6). */
  added?: boolean;
  /** source.new: the reading of a document it says it is an entry of (_STROM_READING), as checked — not ok: the app's own source. */
  reading?: { id: string; ok: boolean; entry?: string; code?: ReadingRefusal; edited?: true };
  /** surname.*: a group of a surname's forms or a rejection the user decided in the app, as it changes the research's (core/surnames.ts). */
  surname?: SurnameChange;
  /** lineage.mark: a person's bound of a lineage the user set in the app, and the research's (core/lineages.ts). */
  line?: LineChange;
  /** lineage.name: the name of a lineage the user gave (or took back) in the app, and the research's (core/lineages.ts). */
  lineName?: LineNameChange;
  /** marriage.order: the person's families in the user's order by hand (spec 152), each by its partners' keys as the file has them (famKey). */
  order?: string[];
  /** ids.add: the IDs a person or a family of the research had in a family tree the app imported, as the file gives them (spec 066 K3.2). */
  ids?: IdBlock[];
  /** fact.confirm, name.confirm: the user's confirmation against the scan given in the app (its day, "" none said), or taken back. */
  confirm?: { on: boolean; day: string };
  /**
   * origin.import: a value the research has as the person's own that the app's file marks of an import (`mark`) — a fact
   * (`was` the research's), a name (`text`, as the file has it) or the sex (`text`): the import's from now on.
   */
  imported?: { what: "fact" | "name" | "sex"; mark: ImportMark };
  /**
   * fact.share: which mark of the Strom app the file gives the research's fact (`was`) — one event shared among people
   * (`share`), a role at another's (`roleAt`); the file's fact without it: the mark taken off (spec 085).
   */
  shared?: "share" | "roleAt";
  /**
   * fact.main: the user cancelled the main citation of the fact (`sourceId`, the research's) in the app — none: the
   * file's source (`source`, the research's `sourceId`) is the fact's main citation now (spec 095 K2.2).
   */
  mainOff?: true;
  /**
   * fact.uncite: the places in the source (`sourceId`) the fact cited it at when the app was given it (`_STROM_HEAD`,
   * "" none) — only these are removed (a citation the research added since stays); none known: every citation of it.
   */
  locators?: string[];
  /** Why a change is not written, as a program reads it (spec 095 K3.4) where its kind and action do not say it. */
  code?: NotWrittenCode;
  /** media.*: the file of the app's tree it is of (core/appmedia.ts). */
  media?: MediaChange;
  /**
   * source.retract (spec 117 K1.4): a source the person deleted in the app (`sourceId`) — deleted in the research too
   * (action user), or not, and why (report, code source.retract-skipped).
   */
  retractWhy?: RetractSkipped;
  /** house.*: what the file says of a house (its `_HOUSE` or JSON houses, core/housesync.ts): a name, a number, two joined or told apart, a point, its marks, a municipality or a house unknown. */
  house?: HouseChange;
}

/** What an older window's change would set back, as its question keeps it (Conflict.older) and says it. */
export interface OlderEdit {
  /** What it is of: the same thing is asked about once, whatever the values. */
  slot: string;
  /** What strom would do with the change, were it no older window's. */
  action: ChangeAction;
  owner: string;
  fact: string;
  who: string;
  what: string;
  /** Each side as strom compares it, and as a person reads it ("" nothing there). */
  user: { value: string; text: string };
  research: { value: string; text: string };
}

/** Why a source the app's file says the person deleted is not deleted in the research (spec 117 R4, J7). */
export type RetractSkipped = "noHead" | "partial" | "stillCited" | "unknown" | "retracted" | "notPerson";

/**
 * Why a change of the app's file is not written (spec 095 K3.4): stable codes — new ones are only added, none changes
 * its meaning. The app says each in its language by the code and its params (`notWrittenList`).
 */
export type NotWrittenCode =
  | "takenBack"
  | "note.shorter"
  | "kept"
  | "gone"
  | "person.removed"
  | "person.merged"
  | "pick"
  | "conflict.open"
  | "sentSince"
  | "confirm.changed"
  | "relation.unknown"
  | "surname.kept"
  | "surname.warning"
  /** lineage.name: a lineage's name whose characters were lost on the way: the research's stays. */
  | "lineage.damaged"
  | "cite.olderApp"
  | "cite.sourceRemoved"
  | "cite.notCarried"
  | "fact.noMatch"
  /** fact.part: witnesses the app has of a couple with no marriage (_STROM_WITNESSES): the research has none to name them at. */
  | "witness.noMarriage"
  | "event.retracted"
  | "media.eventMissing"
  | "media.unreadable"
  | "source.retract-skipped"
  | "source.retracted"
  | "house.town"
  | "house.unknown"
  | "app.unreadable"
  | "app.tooLarge"
  | "report";

export interface Plan {
  changes: Change[];
  /** The file's sources that are the research's (its REFN, or the same entry): the file's key → the research's ID. */
  sources: Map<string, string>;
  /** The file's new sources that are an entry of a reading the research keeps (checked): the file's key → the check. */
  readings?: Map<string, ReadingCheck>;
  /** Compared with what the research gave (base) — or only with the research now. */
  base: boolean;
  head?: string;
  /** The file has far fewer people than it was given: nothing is taken as removed. */
  partial: boolean;
  identity: Identity;
  /** The file's texts whose characters a line split damaged (U+FFFD), mended from what the research has: no edit. */
  mended?: number;
  /** The person's questions the file would ask again, asked by an earlier send and still waiting (their tasks): no change, said. */
  waiting?: string[];
  /** The questions of something deleted in the app the person decided to keep (X…), the file still without it: not asked again, said. */
  decided?: string[];
  /** What the send carries of its files whose records had no place in the tree at its head (kept with it: Received.mediaSent). */
  mediaCarried?: MediaCarried;
  /**
   * The one question of many people missing as this send leaves it: whom (none: it closes), and the send that asked it
   * before (`was`), which it takes over from. The same people as before are no change of the send, only said here.
   * `each`: few of them left, a question each now.
   */
  missing?: MissingPeople & { was?: string; each?: string[] };
  /** The earlier send whose change the research could not write is tried again with this one (loadedOver): its intake. */
  retried?: string;
}

/** Someone a send's file lacks, in the question of many missing at once: as a question of them alone would say it. */
export interface MissingPerson {
  id: string;
  /** Why they are asked about (Change.editedBy). */
  by: NonNullable<Change["editedBy"]>;
  /** What of their couple went from the file with them (Conflict.along). */
  along?: ConflictGone[];
}

/** Many people a send's file lacks at once, asked about by one question: them, and out of how many. */
export interface MissingPeople {
  of: number;
  people: MissingPerson[];
}

/** So many people missing at once at most, each is a question of its own; more, and over a tenth of the tree, one for all. */
export const MISSING_LIMIT = 10;

/** The question of many people missing that waits: the send that asks it, whom of them the research still has. */
export interface MissingWaiting extends MissingPeople {
  input: string;
  at: string;
  /** What each reason stands on for a removal (the send's source). */
  source?: string;
}

/** Whether a send's question of many people missing waits: not answered, its send not taken back, no later one's in its place. */
export function missingOpen(tree: Tree, i: SyncInput): boolean {
  const m = i.sync?.missing;
  if (!m || i.sync!.undone || m.answer) return false;
  // (one closed by a send taken back since waits again)
  return !m.closed || !!tree.get<SyncInput>(m.closed)?.sync?.undone;
}

/** The people of it the research still has as they were (one removed or joined into another since is asked about no more). */
export function missingHere(tree: Tree, i: SyncInput): MissingPerson[] {
  return (i.sync?.missing?.people ?? []).filter((x) => {
    const p = tree.get<Person>(x.id);
    return !!p && !p.retracted && !p.mergedInto;
  });
}

/** The question of many people missing that waits for the person, if any: the newest send's. */
export function missingWaiting(tree: Tree): MissingWaiting | undefined {
  for (const i of tree.list<SyncInput>("input").filter((x) => x.sync?.missing).sort((a, b) => idOrder(b.id, a.id))) {
    if (!missingOpen(tree, i)) continue;
    const people = missingHere(tree, i);
    if (people.length) return { input: i.id, at: i.created, of: Math.max(i.sync!.missing!.of, people.length), people, ...(i.source ? { source: i.source } : {}) };
  }
  return undefined;
}

/** The app's mark of that question (GET /waiting, POST /sync `missing`). */
export const missingKey = (input: string) => `W-N-${input}`;

/** What a send says of the question of many missing it asked, or left waiting (POST /sync, /status sends). */
export interface MissingSaid {
  id: string;
  count: number;
  of: number;
}
export const missingSays = (w: MissingWaiting): MissingSaid => ({ id: missingKey(w.input), count: w.people.length, of: w.of });

/** That of the send of this input: none once it is answered or gone, or a later one's in its place. */
export function missingSaid(tree: Tree, input: string | undefined): MissingSaid | undefined {
  const w = input ? missingWaiting(tree) : undefined;
  return w && w.input === input ? missingSays(w) : undefined;
}

/**
 * The question of many people missing as a send being written leaves it — none where it stays as it is: the send taken
 * back before brings it again, or the person wrote only some of the changes (`only`) and this was none of them.
 */
export function missingWritten(plan: Plan, only?: ReadonlySet<number>): Plan["missing"] {
  const m = plan.missing;
  if (!m) return undefined;
  const off = (c: Change) => !!c.takenBack || (!!only && !only.has(c.n));
  if (plan.changes.some((c) => c.kind === "people.missing" && off(c))) return undefined;
  // asked one by one from now on: only with every question of them written
  if (!m.people.length && plan.changes.some((c) => c.kind === "person.gone" && !!m.each?.includes(c.person!) && off(c))) return undefined;
  return m;
}

/** A file whose confirmations against the scan do not count (an app that was never given them): none of them read. */
function unconfirmed(s: Snapshot): void {
  for (const facts of [...[...s.persons.values()].map((p) => p.facts), ...s.families.map((f) => f.facts)]) for (const f of facts) delete f.confirmed;
}

/** A file whose confirmations of names do not count (an app that was never given them, APP_READS_NAME_STATUS): none read. */
function unconfirmedNames(s: Snapshot): void {
  for (const p of s.persons.values()) {
    delete p.nameConfirmed;
    delete p.nameEid;
  }
}

/** Does a record prove it: proven or probable, from a record — not a family tree, not someone's word. */
function recordBacked(tree: Tree, e: Event | undefined): boolean {
  if (!e || (e.status !== "proven" && e.status !== "probable")) return false;
  return e.citations.some((c) => {
    const s = tree.get<Source>(c.source);
    return !!s && !isCompiled(s);
  });
}

/**
 * Whether the person's fact stands in the place of one a record proved (B091): deleted whole, what the record says is gone
 * from the tree with it — asked about as that one's own deletion is, never let through by an edit made before it.
 */
function inRecordsPlace(tree: Tree, id: string): boolean {
  const places = [...placesTaken(tree)].filter(([, now]) => now === id).map(([before]) => before);
  if (!places.length) return false;
  const { off } = takenOff(tree);
  return places.some((x) => {
    const e = eventById(tree, x);
    return !!e && recordBacked(tree, { ...e, status: (off.get(x) ?? e.status) as Event["status"] });
  });
}

/** What of the research a change says the user deleted in the app, as a question of it keeps it. None: nothing deleted. */
function goneOf(c: Change): ConflictGone | undefined {
  const who = (p: SPart) => ({ role: p.role, ...(p.person ? { person: p.person } : p.name ? { name: p.name } : {}) });
  const owner = c.family ?? c.person;
  switch (c.kind) {
    case "fact.gone":
      return c.was?.id ? { what: "fact", ref: c.was.id } : undefined;
    case "fact.detail":
      return c.gone && c.was?.id ? { what: "detail", ref: c.was.id, details: (c.text ?? "").split(" ").filter(Boolean).sort() } : undefined;
    case "fact.part":
      return !c.part && c.wasPart && c.was?.id ? { what: "part", ref: c.was.id, ...who(c.wasPart) } : undefined;
    case "fact.note":
      return c.code === "gone" && c.was?.id ? { what: "note", ref: c.was.id } : undefined;
    case "fact.part.note":
      return c.code === "gone" && c.wasPart && c.was?.id ? { what: "note", ref: c.was.id, ...who(c.wasPart) } : undefined;
    case "child.gone":
      return { what: "child", ref: c.family!, person: c.child! };
    case "child.relation":
      return c.gone ? { what: "relation", ref: c.family!, person: c.child! } : undefined;
    case "partner.gone":
      return { what: "partner", ref: c.family!, person: c.person! };
    case "couple.gone":
      return { what: "couple", ref: c.family! };
    case "name.gone":
      return { what: "name", ref: c.person!, text: c.text ?? "" };
    case "note.gone":
      return c.code === "gone" && c.note && owner ? { what: "note", ref: owner, at: c.note.at, text: c.text ?? "" } : undefined;
    case "story.gone":
      return c.code === "gone" && owner && c.story?.was ? { what: "story", ref: owner, text: c.story.was.text } : undefined;
    default:
      return undefined;
  }
}

/**
 * Whether a state of the app lacks what a question of a deletion asks about (`ours`: the research, which has it):
 * undefined — it cannot be told of it. `source`: a source of a file as the research's.
 */
function goneIn(tree: Tree, ours: Snapshot, snap: Snapshot, g: ConflictGone, source: (key: string) => string): boolean | undefined {
  const who = (k: string) => (k.startsWith("x:") ? k : (resolve(tree, k)?.id ?? k));
  const key = (f: SFamily) => famKey(f.partners.map(who));
  const people = (s: Snapshot) => [...s.persons.values(), ...s.families];
  if ((g.what as string) === "person") return ![...snap.persons.keys()].some((k) => who(k) === g.ref);
  if (g.ref.startsWith("E")) {
    const its = people(ours).find((x) => x.facts.some((f) => f.id === g.ref));
    const mine = its?.facts.find((f) => f.id === g.ref);
    if (!its || !mine) return undefined;
    const all = people(snap).flatMap((x) => x.facts);
    // (without its number, in a file that numbers its facts: written anew by the user for the same person, more of such
    // than the research has besides — else it is another, added in the app: 1223 G1, I3)
    const numbers = !OF_ITS_OWNER.has(kindOf(mine.kind)) && all.some((x) => x.id || x.eid);
    const anew = () => {
      const own = [...snap.persons].find(([k]) => !("partners" in its) && who(k) === who(its.key))?.[1] ?? snap.families.find((f) => "partners" in its && key(f) === key(its));
      // (whoever it is of is not there at all: joined into another in the app, deleted)
      if (!own) return undefined;
      const alike = own.facts.filter((x) => !x.id && !x.eid && factKey(x) === factKey(mine) && fold(detailsOf(x).house ?? "") === fold(detailsOf(mine).house ?? ""));
      return alike[its.facts.filter((x) => x !== mine && factKey(x) === factKey(mine) && !own.facts.some((y) => (y.id ?? y.eid) === x.id)).length];
    };
    const f = all.find((x) => x.id === g.ref || x.eid === g.ref) ?? (numbers ? anew() : all.find((x) => !x.id && !x.eid && factKey(x) === factKey(mine)));
    if (g.what === "fact") return !f;
    if (!f) return undefined;
    const part = (x: SFact) => x.parts?.find((p) => p.role === g.role && (g.person ? !!p.person && who(p.person) === g.person : fold(p.name) === fold(g.name)));
    if (g.what === "detail") return !(g.details ?? []).every((k) => detailsOf(f)[k] === detailsOf(mine)[k]);
    if (g.what === "part") return !part(f);
    if (g.what === "main") return !f.cites?.some((c) => c.main && source(c.source) === g.text);
    if (g.what === "note") return noteLine((g.role ? part(f)?.note : ownWords(f)) ?? "") !== noteLine((g.role ? part(mine)?.note : ownWords(mine)) ?? "");
    return undefined;
  }
  if (g.ref.startsWith("F") && g.what !== "note" && g.what !== "story" && g.what !== "cite") {
    const mine = ours.families.find((f) => f.xref === g.ref);
    if (!mine) return undefined;
    const same = snap.families.filter((f) => key(f) === key(mine));
    const kid = (f: SFamily) => f.children.find((c) => who(c) === g.person);
    if (g.what === "child") return !same.some(kid);
    if (g.what === "couple") return !same.some((f) => !f.noCouple);
    if (g.what === "partner") return !same.length;
    if (g.what === "relation") {
      const f = same.find(kid);
      const ties = (x: SFamily, c: string) => JSON.stringify([x.relations?.[c], x.relationsBy?.[c]]);
      return f ? ties(f, kid(f)!) !== ties(mine, g.person!) : undefined;
    }
    return undefined;
  }
  if (g.what === "source") {
    const [x, mine] = [snap.sources, ours.sources].map((m) => [...(m ?? [])].find(([k]) => source(k) === g.ref)?.[1]);
    return x && mine ? !(g.details ?? []).every((d) => entryWords(x[d as SourceField]) === entryWords(mine[d as SourceField])) : undefined;
  }
  if (g.what === "place") return snap.places ? !tree.get<Place>(g.ref)?.names.some((n) => snap.places!.has(placeKey(n.name))) : undefined;
  if (g.what === "house") return ours.houses ? housesGone(tree, snap.houses, ours.houses, ours.houses).some((h) => h.id === g.ref && (g.details ?? []).includes(h.item)) : undefined;
  if (g.what === "mediaDate") {
    const rec = tree.get<Input>(g.ref);
    const f = rec ? [...(snap.media?.values() ?? [])].find((x) => recordOfFile([rec], x)) : undefined;
    return f ? fileValue(f, "date") === undefined : undefined;
  }
  const mine = g.ref.startsWith("F") ? ours.families.find((f) => f.xref === g.ref) : ours.persons.get(g.ref);
  const own = g.ref.startsWith("F") ? mine && snap.families.find((f) => key(f) === key(mine as SFamily)) : [...snap.persons].find(([k]) => who(k) === g.ref)?.[1];
  if (!own) return undefined;
  if (g.what === "name") return !("names" in own && [...own.names, ...(own.married ?? [])].some((n) => nameKey(n) === nameKey(g.text ?? "")));
  if (g.what === "contact") return !("emails" in own && own.emails?.some((e) => e.toLowerCase() === (g.text ?? "").toLowerCase()));
  if (g.what === "story") return noteLine(own.story?.text ?? "") !== noteLine(g.text ?? "");
  if (g.what === "cite") return ![...(own.cites ?? []), ...own.facts.flatMap((f) => f.cites ?? [])].some((c) => source(c.source) === g.text);
  if (g.what === "note") {
    const lines = new Set((own.notes ?? []).flatMap((n) => n.split("\n")).map(noteLine));
    return !(g.text ?? "").split("\n").every((l) => lines.has(noteLine(l)));
  }
  return undefined;
}

/** Whether a record gives what the user deleted in the app (recordBacked, nameBacked): a person by any of theirs, a family tie by the couple's or the child's birth. */
export function backedDeletion(tree: Tree, c: Pick<Change, "person">, g: ConflictGone | undefined): boolean {
  const facts = (x: Person | Family | undefined) => !!x?.events.some((e) => !e.retracted && recordBacked(tree, e));
  const cited = (x: Family) =>
    !!x.citations?.some((y) => {
      const s = tree.get<Source>(y.source);
      return !!s && !s.retracted && !isCompiled(s);
    });
  // (a child's birth or baptism names the parents)
  const born = (id: string) => !!tree.get<Person>(id)?.events.some((e) => !e.retracted && ["BIRT", "BAPM", "CHR"].includes(kindOf(e.kind)) && recordBacked(tree, e));
  if (!g) {
    const p = c.person ? tree.get<Person>(c.person) : undefined;
    if (!p) return false;
    return facts(p) || p.names.some((n) => nameBacked(tree, n)) || tree.list<Family>("family").some((f) => !f.retracted && f.partners.includes(p.id) && (facts(f) || cited(f) || f.children.some((x) => born(x.person))));
  }
  if (g.ref.startsWith("E")) return (g.what !== "note" && recordBacked(tree, eventById(tree, g.ref))) || (g.what === "fact" && inRecordsPlace(tree, g.ref));
  const rec = tree.get<Person | Family>(g.ref);
  if (!rec) return false;
  if (g.what === "name" && rec.type === "person") return rec.names.some((n) => nameKey(gedcomName(n)) === nameKey(g.text ?? "") && nameBacked(tree, n));
  if (rec.type !== "family") return false;
  if (g.what === "child") return cited(rec) || born(g.person!);
  return facts(rec) || cited(rec) || (g.what === "partner" && rec.children.some((x) => born(x.person)));
}

/** A name as GEDCOM writes it (Given /Surname/). */
function gedcomName(n: Name): string {
  return `${n.given} /${n.surname}/`.trim();
}

/** A note of a record, by its time: its first words (for the line of the history that says it was taken off). */
function noteText(tree: Tree, id: string, at: unknown): string {
  const rec = tree.get<Person | Family | Source>(id) as { notes?: { at: string; text: string }[] } | undefined;
  const t = rec?.notes?.find((n) => n.at === at)?.text ?? "";
  const one = t.replace(/\s+/g, " ").trim();
  return (one.length > 60 ? `${one.slice(0, 59)}…` : one).replace(/"/g, "'");
}

/** Does a record give the name: one of its sources is not a family tree, nor someone's word. */
function nameBacked(tree: Tree, n: Name): boolean {
  return (n.citations ?? []).some((c) => {
    const s = tree.get<Source>(c.source);
    return !!s && !s.retracted && !isCompiled(s);
  });
}

/** The operations that make a fact or a name (an event added, a person or a family with theirs, a name added). */
const MAKING_OPS = new Set(["event.add", "person.add", "family.add", "person.name"]);
const FACT_ID = /(?<![\p{L}\p{M}\p{N}])E\p{N}{4,}(?![\p{L}\p{M}\p{N}])/gu;
/** The operation that settled the values' origins in a research (core/originfix.ts): from it on the person's writes say theirs. */
const ORIGINS_SETTLE = (o: Op) => o.op === "origins.fix" || (o.op === "tree.settle" && o.summary.startsWith("where the values came from"));

/** A value's making: who ("user" the person or a script, else an agent or a session) and when. */
interface Made {
  by: string;
  at: string;
}

/** Who made each fact and each name, by the research's operations, and since when the person's writes say theirs. */
export interface Makers {
  facts: Map<string, Made>;
  /** Per person: the summary's start of a name added and who added it, oldest first. */
  names: Map<string, (Made & { name: string })[]>;
  /** The last settling of origins ("" a research born so; none: one no strom marked yet). */
  since?: string;
}

/** The makers of the facts and names of a research, read from its operation logs (kept in its cache). */
export function makersOf(tree: Tree): Makers {
  const facts = new Map<string, Made>();
  const names = new Map<string, (Made & { name: string })[]>();
  let since: string | undefined;
  for (const o of tree.opsKept("makers-1", (x) => MAKING_OPS.has(x.op) || ORIGINS_SETTLE(x))) {
    if (ORIGINS_SETTLE(o)) {
      if (!since || o.at > since) since = o.at;
      continue;
    }
    const ids = o.op === "event.add" ? o.targets.filter((t) => /^E\p{N}{4,}$/u.test(t)) : (o.summary.match(FACT_ID) ?? []);
    for (const id of ids) if (!facts.has(id)) facts.set(id, { by: o.by, at: o.at });
    const owner = o.targets[0];
    if (!owner || typeOfId(owner) !== "person") continue;
    const head = o.op === "person.name" ? `${owner} name ` : o.op === "person.add" ? `+${owner} ` : undefined;
    if (!head || !o.summary.startsWith(head)) continue;
    const list = names.get(owner) ?? [];
    list.push({ name: o.summary.slice(head.length).normalize("NFC"), by: o.by, at: o.at });
    names.set(owner, list);
  }
  // a fact given a number of its own since (fix fact-numbers): the history knows it under the one it had
  for (const [id, made] of renumberedMade(tree)) facts.set(id, made);
  // a research born with its origins settled (no settling operation): every write of it says whose it is
  if (since === undefined && tree.config.settled?.includes(ORIGINS_SETTLED)) since = "";
  return { facts, names, ...(since !== undefined ? { since } : {}) };
}

/**
 * Whose a value with no origin is (spec 195): the research's where an agent or a session made it, or anyone once the
 * research's origins were settled (the person's writes say theirs since); one made before by the person, or by nothing
 * the history tells (an import, an older strom), the user's — never taken for the research's.
 */
export function madeByResearch(makers: Makers, of: { fact: string } | { person: string; name: Name }): boolean {
  let made: Made | undefined;
  if ("fact" in of) made = makers.facts.get(of.fact);
  else {
    const text = gedcomTitledName(of.name).normalize("NFC");
    made = (makers.names.get(of.person) ?? []).find((m) => m.name === text || (m.name.startsWith(text) && /^[ ;]/u.test(m.name.slice(text.length))));
  }
  if (!made) return false;
  return made.by !== "user" || (makers.since !== undefined && made.at > makers.since);
}

/**
 * A fact by its number. `of`: the person or family it is of, where it is known — two facts may share a number an older
 * strom gave twice (K079): what only compares takes the one of `of`, what writes refuses the number first (refuseShared).
 */
function eventById(tree: Tree, id: string | undefined, of?: string): Event | undefined {
  if (!id) return undefined;
  const owners = tree.factOwners(id);
  const owner = of && owners.includes(of) ? of : owners[0];
  return owner ? tree.get<Person | Family>(owner)?.events.find((x) => x.id === id) : undefined;
}

const famKey = (partners: string[]): string => {
  // (one or two nearly always, and asked for each family of a large tree many times over: no copy, no sort)
  if (partners.length === 2) return partners[0]! <= partners[1]! ? `${partners[0]}+${partners[1]}` : `${partners[1]}+${partners[0]}`;
  return partners.length === 1 ? partners[0]! : [...partners].sort().join("+");
};

/**
 * The witnesses the app has of a couple with no marriage (spec 1222 D4; the app writes no MARR of nothing but them, and
 * one would make the couple married). Where the marriage the copy was given — or the research's, for a copy of a send —
 * says nothing but who was at it, the file has it still, with these people: one taken off is a person off a fact, one
 * more is added. Else no marriage is read of them: those the copy did not have are returned, to be said.
 */
function witnessesRead(incoming: Snapshot, base: Snapshot | undefined, ours: Snapshot): { family: SFamily; part: SPart }[] {
  const out: { family: SFamily; part: SPart }[] = [];
  const of = (snap: Snapshot | undefined, f: SFamily) => snap?.families.find((x) => x.partners.length && famKey(x.partners) === famKey(f.partners));
  const marriage = (f: SFamily | undefined) => f?.facts.find((x) => x.kind === "MARR");
  const only = (f: SFact | undefined) => !!f?.parts?.length && !f.date && !f.place && !f.value;
  for (const f of incoming.families) {
    if (!f.witnesses?.length || !f.partners.length) continue;
    const b = of(base, f);
    const given = marriage(b);
    const mine = marriage(of(ours, f));
    const from = given ?? (b?.witnesses ? mine : undefined);
    if (from && only(from)) {
      const { id: _id, parts: _parts, ...rest } = from;
      const eid = from.id ?? from.eid;
      f.facts.push({ ...rest, ...(eid ? { eid } : {}), parts: f.witnesses });
      if (!given && b) b.facts.push({ ...from, parts: b.witnesses! });
      continue;
    }
    // the marriage itself taken off, who was at it kept: asked about (deletedHere), never taken away with them
    if (given) continue;
    // (no marriage in the research: said on every send, as long as it holds)
    for (const part of f.witnesses) if (!mine || !b?.witnesses?.some((x) => x.role === part.role && (part.person ? x.person === part.person : fold(x.name) === fold(part.name)))) out.push({ family: f, part });
  }
  return out;
}

/**
 * People the user joined into one in the app (spec 1222 D2): the file names the one kept wherever the one gone stood —
 * a partner, a child, someone a fact names. The research joins nobody by itself (strom person merge), so those ties are
 * read as the copy was given them: no partner or child taken off, no second family beside the same one.
 */
function joinedApart(incoming: Snapshot, base: Snapshot, merged: Map<string, string>): void {
  const kept = (k: string) => merged.get(k) ?? k;
  const theirs = new Map(base.families.filter((b) => b.partners.length).map((b) => [famKey(b.partners), b]));
  const renamed = new Map<string, string>();
  const rekey = <V>(o: Record<string, V>, from: string, to: string) => {
    if (!(from in o)) return;
    o[to] = o[from]!;
    delete o[from];
  };
  const here = new Set(incoming.families.map((f) => famKey(f.partners)));
  for (const f of incoming.families) {
    const key = famKey(f.partners);
    if (!theirs.has(key)) {
      const was = base.families.filter((b) => b.partners.some((k) => merged.has(k)) && famKey([...new Set(b.partners.map(kept))]) === key && !here.has(famKey(b.partners)));
      if (was.length === 1) {
        for (const k of was[0]!.partners) {
          if (!merged.has(k)) continue;
          for (const by of Object.values(f.relationsBy ?? {})) rekey(by, kept(k), k);
        }
        f.partners = [...was[0]!.partners];
        renamed.set(key, famKey(f.partners));
      }
    }
    const b = theirs.get(famKey(f.partners));
    for (const child of b?.children ?? []) {
      const into = merged.get(child);
      if (!into || f.children.includes(child) || !f.children.includes(into) || b!.children.includes(into)) continue;
      f.children = f.children.map((k) => (k === into ? child : k));
      for (const by of [f.relations, f.relationsBy, f.relationsUnknown]) if (by) rekey(by as Record<string, unknown>, into, child);
    }
  }
  if (renamed.size) for (const p of incoming.persons.values()) if (p.fams) p.fams = p.fams.map((k) => renamed.get(k) ?? k);
  const parts = new Map<string, SPart[]>();
  const facts = (s: Snapshot) => [...s.persons.values(), ...s.families].flatMap((o) => o.facts);
  for (const f of facts(base)) if (f.parts && (f.id ?? f.eid)) parts.set((f.id ?? f.eid)!, f.parts);
  for (const f of facts(incoming)) {
    const was = f.eid ? parts.get(f.eid) : undefined;
    if (!was || !f.parts) continue;
    const at = (list: SPart[], role: string, person: string) => list.some((x) => x.role === role && x.person === person);
    for (const x of was) {
      const into = x.person ? merged.get(x.person) : undefined;
      if (!into || at(f.parts, x.role, x.person!) || at(was, x.role, into)) continue;
      f.parts = f.parts.map((y) => (y.role === x.role && y.person === into ? { ...y, person: x.person! } : y));
    }
  }
}

/**
 * The changes a file brings, in the order they are applied. `edits`: what a change of a fact a record proves
 * becomes. Without a base only additions are taken; differences wait to be picked.
 */
/**
 * What a sync not the person's does to a change of a value of the user's or an imported family tree's (spec 066 U3):
 * "propose" — it becomes a proposal the user decides; "guarded" — not written at all (what a proposal cannot carry);
 * undefined — written as the change says. For the preview of an agent's sync (found by the verification of 066 U3:
 * it said "corrected" of what the sync only proposes); applySync decides the same way, change by change.
 */
export function guardedChange(tree: Tree, c: Change, g: { decidePerson?: boolean }): "propose" | "guarded" | undefined {
  if (tree.personWrites) return undefined;
  const guarded = <P extends string>(origin: ValueOrigin<P> | undefined, parts: readonly (P | undefined)[], citations: readonly Citation[] | undefined) =>
    parts.length > 0 && verdictOf(tree, origin, parts, citations, { decidePerson: !!g.decidePerson }).kind === "propose";
  const owner = c.person && !c.person.startsWith("x:") ? tree.get<Person>(c.person) : undefined;
  const mine = c.was?.id ? eventById(tree, c.was.id, c.family ?? c.person) : undefined;
  switch (c.kind) {
    case "fact.changed":
    case "fact.differs": {
      if (!mine || !c.fact) return undefined;
      if (!(c.action === "correct" || c.action === "user" || c.action === "refine" || (c.kind === "fact.differs" && c.action === "pick" && !recordBacked(tree, mine)))) return undefined;
      if (bare(c.fact) || c.action === "user") return guarded(mine.origin, [...FACT_PARTS], mine.citations) ? "propose" : undefined;
      const change = { date: c.fact.date ?? "", place: c.fact.place ?? "", ...(c.fact.value !== undefined ? { value: c.fact.value } : c.off?.includes("value") ? { value: "" } : {}) };
      const parts = factChanges(mine, c.action === "refine" ? { date: c.fact.date ?? mine.date ?? "", place: c.fact.place ?? mine.place ?? "", ...(c.fact.value ? { value: c.fact.value } : {}) } : change);
      if (!guarded(mine.origin, parts.length ? parts : [...FACT_PARTS], mine.citations)) return undefined;
      return parts.length ? "propose" : "guarded";
    }
    case "fact.gone":
      return c.action === "remove" && mine && !mine.retracted && guarded(mine.origin, [...FACT_PARTS], mine.citations) ? "propose" : undefined;
    case "fact.detail": {
      if (!mine || !c.fact || c.action === "conflict") return undefined;
      const [fd, md] = [detailsOf(c.fact), detailsOf(mine)];
      const overwrites = Object.keys(fd).some((d) => fd[d] !== md[d] && !!md[d]);
      return overwrites && guarded(mine.origin, [...FACT_PARTS], mine.citations) ? "guarded" : undefined;
    }
    case "fact.note":
      // a note added where none was takes nothing of the user's; one written over stays the user's to change
      return mine?.note && c.action === "correct" && guarded(mine.origin, [...FACT_PARTS], mine.citations) ? "guarded" : undefined;
    case "fact.part.note":
      return mine && c.wasPart?.note && c.action === "correct" && guarded(mine.origin, [...FACT_PARTS], mine.citations) ? "guarded" : undefined;
    case "name.changed": {
      if (!owner || !c.text || !(c.action === "correct" || c.action === "user")) return undefined;
      const shown = primaryName(owner);
      const wanted = parseName(c.text);
      return guarded(shown.origin, NAME_PARTS.filter((k) => shown[k] !== wanted[k]), shown.citations) ? "propose" : undefined;
    }
    case "sex.changed":
      return owner && c.text && c.action !== "conflict" && c.action !== "report" && owner.sex !== "U" && c.text !== owner.sex && guarded(owner.sexOrigin, [undefined], undefined) ? "propose" : undefined;
    default:
      return undefined;
  }
}

/** The parts of a plan timed on their own (planSync's `times`). */
export const PLAN_PARTS = ["ours", "given", "since", "after", "window", "mend", "again", "identity", "sources", "people", "families", "files", "rest"] as const;
export type PlanPart = (typeof PLAN_PARTS)[number];

/**
 * Where a plan spends its time, in ms: the research's own snapshot (ours), the research at the copy's head (given: every
 * snapshotAt planSync asks itself), the send a copy stands on (since), the sends written since its head (after), the
 * state its window has (window), the damaged characters mended (mend), a plan made once more (again: an older window, what a send left), whose tree it is
 * (identity), its sources, people, families and files compared, the rest. Each part without the parts timed inside it: they add up to the whole.
 */
export type PlanTimes = Partial<Record<PlanPart, number>>;

/** Times the parts of one plan into `into` (each without what is timed inside it). */
function partClock(into: PlanTimes | undefined): PartClock {
  if (!into) return UNTIMED;
  const inner: number[] = [];
  const open = (part: PlanPart) => {
    const start = performance.now();
    inner.push(0);
    return () => {
      const all = performance.now() - start;
      const nested = inner.pop() ?? 0;
      into[part] = (into[part] ?? 0) + all - nested;
      if (inner.length) inner[inner.length - 1]! += all;
    };
  };
  const timed = <T>(part: PlanPart, fn: () => T): T => {
    const done = open(part);
    try {
      return fn();
    } finally {
      done();
    }
  };
  return Object.assign(timed, { open });
}

/** Times a part of a plan done by a function; `open`: a stretch of the plan, till what it gives is called. */
type PartClock = (<T>(part: PlanPart, fn: () => T) => T) & { open(part: PlanPart): () => void };

/** A plan not timed, or timed as a whole by who asked for it. */
const UNTIMED: PartClock = Object.assign(<T>(_part: PlanPart, fn: () => T): T => fn(), { open: () => () => {} });

/**
 * A test's plan as slow as a large research's (the sources only, 1216): STROM_TEST_PLAN_MS each plan lasts so long —
 * whatever plans it (the bridge, its writer, /status) shows so whether the bridge answers meanwhile.
 */
function slowPlanOfTest(env: Tree["env"]): void {
  if (!import.meta.url.endsWith(".ts")) return;
  const ms = Number(env.STROM_TEST_PLAN_MS);
  if (Number.isFinite(ms) && ms > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.min(ms, 60_000));
}

/**
 * The people an earlier send removed whom the file has again (1222 A4): the app's undo of a removal it sent. Only where
 * the window says what its data hold (_STROM_BASE) and that state lacks them — it knows they are gone; a window that
 * still has them from before puts nobody back (`person.removed`).
 */
function putBack(tree: Tree, incoming: Snapshot): Change[] {
  const on = incoming.standsOn;
  if (!on || on === "unsure" || !incoming.since || incoming.again) return [];
  const gone = [...incoming.persons].filter(([k]) => !k.startsWith("x:") && !resolve(tree, k) && removedOf(tree, k, true));
  const held = gone.length ? sinceBase(tree, { ...incoming, since: on }) : undefined;
  if (!held) return [];
  return gone
    .filter(([k]) => !held.persons.has(k))
    .map(([k, p]) => {
      const r = removedOf(tree, k)!;
      const by = removedByInput(tree, r.id);
      return { n: 0, kind: "person.back" as const, action: "add" as const, person: r.id, name: p.names[0] ?? r.id, ...(by ? { removedBy: by } : {}) };
    });
}

// What a question's decision took away is kept with it (gone.back, alongBack, edit.became, parents.at) until the
// research's side puts it back: decided again in words, with no side taken, it is away still.

/** What the newest taking away of a couple did (a send, the person's decision, the deletions answered at once), and the sync (I…) it was. */
function coupleRemoval(tree: Tree, family: string): { by?: string; applied: Applied[] } | undefined {
  const all: { at: string; by?: string; applied: Applied[] }[] = [];
  for (const i of tree.list<SyncInput>("input")) if (i.sync && !i.sync.undone) all.push({ at: i.created, by: i.id, applied: i.sync.applied });
  for (const x of tree.list<Conflict>("conflict"))
    if (x.state === "resolved" && sideTaken(x) !== "research" && x.gone?.what === "couple" && x.gone.ref === family && x.gone.back) all.push({ at: x.decidedAt ?? x.updated, applied: JSON.parse(x.gone.back) as Applied[] });
    else if (x.state === "resolved" && sideTaken(x) !== "research" && x.alongBack) all.push({ at: x.decidedAt ?? x.updated, applied: JSON.parse(x.alongBack) as Applied[] });
  for (const run of deletionRuns(tree)) all.push({ at: run.at, applied: run.applied });
  return all.filter((x) => x.applied.some((a) => a.do === "family.couple" && a.id === family)).sort((a, b) => b.at.localeCompare(a.at) || (b.by ?? "").localeCompare(a.by ?? ""))[0];
}

/** Where in the family a partner stood before they were taken from it the last time (and the family's husband), if they were. */
function partnerPlace(tree: Tree, family: string, partner: string): { at: number; husb?: string } | undefined {
  const all: { at: string; applied: Applied[] }[] = [
    ...tree.list<SyncInput>("input").flatMap((i) => (i.sync && !i.sync.undone ? [{ at: i.created, applied: i.sync.applied }] : [])),
    ...tree.list<Conflict>("conflict").flatMap((x) => (x.state === "resolved" && sideTaken(x) !== "research" && x.gone?.what === "partner" && x.gone.back ? [{ at: x.decidedAt ?? x.updated, applied: JSON.parse(x.gone.back) as Applied[] }] : [])),
    ...deletionRuns(tree),
  ];
  for (const run of all.sort((a, b) => b.at.localeCompare(a.at)))
    for (const a of run.applied)
      if (a.do === "partner.remove" && a.id === family) {
        const b = JSON.parse(String(a.before ?? "{}")) as { partner?: string; at?: number; husb?: string };
        if (b.partner === partner && typeof b.at === "number") return { at: b.at, ...(b.husb ? { husb: b.husb } : {}) };
      }
  return undefined;
}

/**
 * Where among the family's children one goes who was taken from it before and is put back (none known: only that they
 * were), if they were. The order before the removals is made again, the newest first — several taken at once each say
 * where they stood among those left then (1223 A1).
 */
function childPlace(tree: Tree, family: string, child: string): { at?: number } | undefined {
  const all: { at: string; applied: Applied[] }[] = [
    ...tree.list<SyncInput>("input").flatMap((i) => (i.sync && !i.sync.undone ? [{ at: i.created, applied: i.sync.applied }] : [])),
    ...tree.list<Conflict>("conflict").flatMap((x) => (x.state === "resolved" && sideTaken(x) !== "research" && x.gone?.what === "child" && x.gone.back ? [{ at: x.decidedAt ?? x.updated, applied: JSON.parse(x.gone.back) as Applied[] }] : [])),
    // (theirs by the user's word: moved to the parents they said)
    ...tree.list<Conflict>("conflict").flatMap((x) => (x.state === "resolved" && sideTaken(x) !== "research" && x.parents?.at !== undefined ? [{ at: x.decidedAt ?? x.updated, applied: [{ do: "child.remove" as const, id: x.parents.from, before: JSON.stringify({ person: x.parents.child, at: x.parents.at }) }] }] : [])),
    ...deletionRuns(tree),
  ];
  const went = all
    .sort((a, b) => a.at.localeCompare(b.at))
    .flatMap((run) => run.applied.filter((a) => a.do === "child.remove" && a.id === family).map((a) => JSON.parse(String(a.before ?? "{}")) as { person?: string; at?: number }));
  if (!went.some((b) => b.person === child)) return undefined;
  const here = (tree.get<Family>(family)?.children ?? []).map((c) => c.person).filter((x) => x !== child);
  const order = here.filter((x) => !went.some((b) => b.person === x));
  for (const b of went.reverse()) {
    if (!b.person || typeof b.at !== "number") continue;
    const was = order.indexOf(b.person);
    if (was >= 0) order.splice(was, 1);
    order.splice(b.at, 0, b.person);
  }
  const at = order.indexOf(child);
  return at < 0 ? {} : { at: here.filter((x) => order.indexOf(x) < at).length };
}

/** A family whose couple was deleted, a couple again: these of its facts back, each with its status before. */
function coupledAgain(f: Family, restores: Record<string, string>): Family {
  const { noCouple: _n, retracted: _r, ...rest } = f;
  return {
    ...rest,
    events: f.events.map((e) => {
      if (!e.retracted || !(e.id in restores)) return e;
      const { retracted: _gone, ...x } = e;
      return { ...x, status: restores[e.id] } as Event;
    }),
  };
}

/**
 * The couples deleted in the app that the file has again (its undo of a deletion it sent): only where the state the
 * window's data hold lacks the couple — what it says they hold (_STROM_BASE), or, with no send of its own since, the
 * research it loaded. A window that has the couple from before puts none back; nor does an app that does not know
 * parents who are no couple (its file never says so), nor a JSON (it has no word of it). Back with the couple: the
 * facts that went with it and the file has — the same ones, with their sources; one the file lacks stays withdrawn.
 * (The facts that went with one partner taken from a family come back each by itself: `factsBack`.)
 */
function couplesBack(tree: Tree, incoming: Snapshot): Change[] {
  if (incoming.format !== "gedcom" || incoming.again || (incoming.since && (!incoming.standsOn || incoming.standsOn === "unsure"))) return [];
  if (!incoming.since && (!incoming.head || !incoming.appVersion || !appKnowsNoCouple(new Settings(tree.env, {}), incoming.appVersion))) return [];
  const who = (k: string) => (k.startsWith("x:") ? k : (resolve(tree, k)?.id ?? k));
  const key = (f: { partners: string[] }) => famKey(f.partners.map(who));
  const couples = new Map(incoming.families.filter((f) => f.partners.length === 2 && !f.noCouple).map((f) => [key(f), f]));
  // (a family withdrawn whole, back as parents who are no couple: the same family, its partnership off after)
  const parents = new Map([...incoming.families.filter((f) => f.partners.length === 2).map((f) => [key(f), f] as const), ...couples]);
  const all = tree.list<Family>("family").filter((f) => f.partners.length === 2 && !f.mergedInto);
  // (with a partner still away — one no window put back — no couple comes back)
  const here = (f: Family) => f.partners.every((p) => !tree.get<Person>(p)?.retracted);
  const live = new Set(all.filter((f) => !f.retracted && !f.noCouple).map(key));
  // (a family withdrawn whole: only by the window's own word that it knows, never a couple made anew after a load)
  const gone = all.filter((f) => (f.retracted ? !!incoming.since && parents.has(key(f)) : f.noCouple && couples.has(key(f))) && !live.has(key(f)) && here(f));
  if (!gone.length) return [];
  const held = incoming.since ? sinceBase(tree, { ...incoming, since: incoming.standsOn! }) : snapshotAt(tree, incoming.head!);
  if (!held) return [];
  const knows = new Set(held.families.filter((f) => f.partners.length === 2 && !f.noCouple).map(key));
  const knew = new Set(held.families.filter((f) => f.partners.length === 2).map(key));
  // of the facts that went, those the file has
  const again = (f: Family, went: Record<string, string>, file: SFamily): Record<string, string> => {
    if (!Object.keys(went).length) return {};
    const theirs = file.facts;
    const view = withBack(tree, new Set(), new Map([[f.id, coupledAgain(f, went)]]));
    const mine = (snapshotOfTree(view).families.find((x) => x.xref === f.id)?.facts ?? []).filter((x) => x.id && x.id in went);
    const alone = (list: SFact[], x: SFact) => list.filter((y) => kindOf(y.kind) === kindOf(x.kind)).length === 1;
    return Object.fromEntries(
      mine
        .filter((x) => theirs.some((y) => y.id === x.id || y.eid === x.id || factKey(y) === factKey(x) || (kindOf(y.kind) === kindOf(x.kind) && alone(theirs, x) && alone(mine, x))))
        .map((x) => [x.id!, went[x.id!]!]),
    );
  };
  const out: Change[] = [];
  for (const f of gone) {
    if ((f.retracted ? knew : knows).has(key(f))) continue;
    const removal = coupleRemoval(tree, f.id);
    if (f.retracted && !removal) continue;
    const went: Record<string, string> = {};
    for (const a of removal?.applied ?? []) if (a.do === "event.retract" && f.events.some((e) => e.id === a.id && e.retracted)) went[a.id] = String(a.before ?? "lead");
    const restores = again(f, went, parents.get(key(f))!);
    out.push({ n: 0, kind: "couple.back", action: "add", family: f.id, partners: f.partners, restores, ...(removal?.by ? { removedBy: removal.by } : {}) });
  }
  return out;
}

/**
 * The facts deletions took off (a send, the person's decision, the deletions answered at once), the newest of each: its
 * status before (`off`), and the user's fact written in the place of one a record gives (`instead`).
 */
function takenOff(tree: Tree): { off: Map<string, string>; instead: Map<string, string> } {
  const all: { at: string; applied: Applied[] }[] = [
    ...tree.list<SyncInput>("input").flatMap((i) => (i.sync && !i.sync.undone ? [{ at: i.created, applied: i.sync.applied }] : [])),
    ...tree.list<Conflict>("conflict").flatMap((x) => (x.state === "resolved" && sideTaken(x) !== "research" ? [x.gone?.back, x.alongBack].filter((b) => !!b).map((b) => ({ at: x.decidedAt ?? x.updated, applied: JSON.parse(b!) as Applied[] })) : [])),
    ...deletionRuns(tree),
  ];
  for (const x of tree.list<Conflict>("conflict"))
    if (x.state === "resolved" && sideTaken(x) !== "research" && x.edit?.became) all.push({ at: x.decidedAt ?? x.updated, applied: [{ do: "event.retract", id: x.edit.event, before: x.edit.became.was }, { do: "event.add", id: x.edit.became.id, before: x.edit.event }] });
  const off = new Map<string, string>();
  const instead = new Map<string, string>();
  for (const run of all.sort((a, b) => a.at.localeCompare(b.at)))
    for (const a of run.applied)
      if (a.do === "event.retract") {
        off.set(a.id, String(a.before ?? "lead"));
        instead.delete(a.id);
      } else if (a.do === "event.add" && typeof a.before === "string") instead.set(a.before, a.id);
  return { off, instead };
}

/** The record of the research with this fact of it back, as it was. */
function withEvent<T extends Person | Family>(rec: T, id: string, status: string): T {
  return {
    ...rec,
    events: rec.events.map((e) => {
      if (e.id !== id || !e.retracted) return e;
      const { retracted: _gone, ...x } = e;
      return { ...x, status } as Event;
    }),
  };
}

/**
 * The facts a deletion took off that the file has again, the very same (its undo of a deletion it sent): the research's
 * own fact back — its number, sources and status — never a second one written beside it. Only where the state the
 * window's data hold (`held`) lacks the fact, and the record has no such fact now; one the user changed on the way
 * is that fact by its number, edited (without one, or a field of the app's own, a new fact of theirs, as ever); one the
 * research itself withdrew is a new one too.
 */
function factsBack(tree: Tree, incoming: Snapshot, held: () => Snapshot | undefined): { changes: Change[]; records: Map<string, Person | Family> } {
  const none = { changes: [], records: new Map<string, Person | Family>() };
  if (incoming.again) return none;
  const { off, instead } = takenOff(tree);
  if (!off.size) return none;
  const places = placesTaken(tree);
  // (as the app says it, never the one in its place)
  const numberOf = (f: SFact) => f.under ?? f.eid ?? f.id;
  const who = (k: string) => (k.startsWith("x:") ? k : (resolve(tree, k)?.id ?? k));
  const files = new Map<string, { facts: SFact[]; partners?: string[] }>();
  for (const [k, p] of incoming.persons) if (!k.startsWith("x:")) files.set(who(k), { facts: p.facts });
  const couples = new Map(incoming.families.map((f) => [famKey(f.partners.map(who)), f]));
  const records = new Map<string, Person | Family>();
  const found: { fact: SFact; id: string; rec: Person | Family; facts: SFact[]; partners?: string[] }[] = [];
  for (const rec of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
    if (rec.retracted || rec.mergedInto || (rec.type === "family" && rec.noCouple)) continue;
    const away = rec.events.filter((e) => e.retracted && off.has(e.id)).reverse();
    if (!away.length) continue;
    // a family by its fact's number too: with the partner back it is no longer the one of the same partners
    const file =
      rec.type === "person"
        ? files.get(rec.id)
        : (couples.get(famKey(rec.partners)) ?? incoming.families.find((f) => rec.partners.every((p) => f.partners.map(who).includes(p)) && f.facts.some((x) => !!numberOf(x) && away.some((e) => e.id === numberOf(x)))));
    const partners = rec.type === "family" ? (file as SFamily | undefined)?.partners.map(who) : undefined;
    for (const e of away) {
      const numbered = file?.facts.filter((x) => numberOf(x) === e.id) ?? [];
      for (const fact of numbered.length ? numbered : (file?.facts.filter((x) => !numberOf(x) && kindOf(x.kind) === kindOf(e.kind)) ?? [])) if (!found.some((x) => x.fact === fact || x.id === e.id)) found.push({ fact, id: e.id, rec, facts: file!.facts, ...(partners ? { partners } : {}) });
    }
  }
  const had = found.length ? held() : undefined;
  if (!had) return none;
  const hadFacts = (x: { rec: Person | Family; partners?: string[] }) => (x.partners ? had.families.filter((f) => famKey(f.partners.map(who)) === famKey(x.partners!)).flatMap((f) => f.facts) : [...had.persons].filter(([k]) => who(k) === x.rec.id).flatMap(([, p]) => p.facts));
  // as the research would give each: the same words as the file's, or it is another fact
  const all = new Map<string, Person | Family>();
  for (const x of found) all.set(x.rec.id, withEvent(all.get(x.rec.id) ?? x.rec, x.id, off.get(x.id)!));
  const [now, then] = [snapshotOfTree(tree), snapshotOfTree(withBack(tree, new Set(), all))];
  // (each in the research's shape: the christening of an adult the app keeps as a baptism is that very fact — 1223 E5)
  sameFactShapes(incoming, [then]);
  sameFactShapes(had, [then]);
  const factsOf = (s: Snapshot, rec: Person | Family) => (rec.type === "person" ? s.persons.get(rec.id) : s.families.find((f) => f.xref === rec.id))?.facts ?? [];
  const changes: Change[] = [];
  for (const x of found) {
    const mine = factsOf(then, x.rec).find((f) => f.id === x.id);
    if (!mine) continue;
    // its own number and another day, place or value: the user put it back and edited it since — the fact it was, the
    // edit planned against it (1223 G1: else a second fact stood for its number, taken for any that says the same)
    const edited = factKey(mine) !== factKey(x.fact);
    if (edited && (numberOf(x.fact) !== x.id || OF_ITS_OWNER.has(kindOf(mine.kind)) || kindOf(mine.kind) !== kindOf(x.fact.kind))) continue;
    // one that says the same is there — unless the file has both, each under its own number (two alike, one deleted and put back: 1223 H4)
    const numbered = numberOf(x.fact) === x.id;
    // (…or the window had it under its own: one deleted there since — 1223 I1; the person's in the place of another: under that one's)
    const other = (id: string | undefined) => numbered && !!id && id !== x.id && [...x.facts, ...hadFacts(x)].some((f) => numberOf(f) === id || places.get(numberOf(f) ?? "") === id);
    // …nor is one the user added in the app, without a number: another of theirs
    const byNumber = numbered && !OF_ITS_OWNER.has(kindOf(mine.kind));
    const theirs = byNumber ? new Set(hadFacts(x).filter((f) => !numberOf(f)).map(factKey)) : new Set<string>();
    const alike = (f: SFact) => factKey(f) === factKey(mine) && !other(numberOf(f)) && !theirs.has(factKey(f));
    // the user's fact in its place goes with it — while it is that still: one a record proved since is the research's
    const own = places.get(x.id) ?? instead.get(x.id);
    const its = own ? factsOf(now, x.rec).find((f) => f.id === own) : undefined;
    // (…nor one the file still has beside it, as a fact the user added there: more of them than others here say it)
    const had = byNumber ? hadFacts(x).find((f) => numberOf(f) === x.id) : undefined;
    const says = (f: SFact) => factKey(f) === factKey(its!);
    const besides = (f: SFact) => f.id !== own && says(f) && !x.facts.some((y) => numberOf(y) === f.id || places.get(numberOf(y) ?? "") === f.id);
    const beside = byNumber && !!its && x.facts.filter((f) => !numberOf(f) && says(f)).length > factsOf(now, x.rec).filter(besides).length;
    const now1 = own && !beside ? x.rec.events.find((e) => e.id === own && !e.retracted) : undefined;
    // the window had the fact, as the person's edit in its place left it, and says what the record gave again: that edit
    // taken back (B091) — said otherwise it is one more edit of theirs, planned as any
    const undone = !!had && !edited && !!its && factKey(had) !== factKey(x.fact) && factKey(its) === factKey(had);
    if (had ? !undone : !edited && (factsOf(now, x.rec).some(alike) || hadFacts(x).some(alike))) continue;
    if (now1 && now1.status !== "possible") continue;
    const back = withEvent(records.get(x.rec.id) ?? x.rec, x.id, off.get(x.id)!);
    records.set(x.rec.id, now1 ? { ...back, events: back.events.map((e) => (e.id === own ? { ...e, status: "retracted", retracted: { at: e.id, reason: x.id } } : e)) } : back);
    changes.push({ n: 0, kind: "fact.new", action: "add", ...(now1 ? { replaces: now1.id } : {}), ...(x.partners ? { family: x.rec.id, partners: x.partners } : { person: x.rec.id, name: incoming.persons.get(x.rec.id)?.names[0] ?? x.rec.id }), fact: edited ? mine : x.fact, restores: { [x.id]: off.get(x.id)! } });
  }
  return { changes, records };
}

/**
 * A parent deleted in the app, or taken off the couple: it sends a family of the other alone for each of their children. The research's one
 * family of them all, without the deleted: one again — else each child's parents would be asked about beside the
 * deletion itself, and the answers would set brothers and sisters apart.
 */
function oneFamilyAgain(tree: Tree, incoming: Snapshot): void {
  const idIn = (k: string) => (k.startsWith("x:") ? k : (resolve(tree, k)?.id ?? k));
  const there = new Set([...incoming.persons.keys()].map(idIn));
  const born = new Map<string, Family>();
  for (const o of tree.list<Family>("family")) if (!o.retracted && o.partners.length === 2) for (const c of o.children) if (c.relation === "birth" && !c.relations) born.set(c.person, o);
  const first = new Map<string, SFamily>();
  const merged = new Set<SFamily>();
  const ofOne = (f: SFamily): Family | undefined => {
    if (f.partners.length !== 1 || !f.children.length) return undefined;
    const of = new Set(f.children.map((c) => born.get(idIn(c))));
    const o = [...of][0];
    return of.size === 1 && o?.partners.includes(idIn(f.partners[0]!)) ? o : undefined;
  };
  // the other parent is there still, taken off the couple with every child of theirs: one deletion as well
  const couples = new Set(incoming.families.filter((f) => f.partners.length === 2).map((f) => famKey(f.partners.map(idIn))));
  const alone = new Map<string, { of: Set<string>; kids: Set<string> }>();
  for (const f of incoming.families) {
    const o = ofOne(f);
    if (!o) continue;
    const x = alone.get(o.id) ?? { of: new Set(), kids: new Set() };
    x.of.add(idIn(f.partners[0]!));
    for (const c of f.children) x.kids.add(idIn(c));
    alone.set(o.id, x);
  }
  const offAll = (o: Family) => !couples.has(famKey(o.partners)) && alone.get(o.id)!.of.size === 1 && o.children.every((c) => !there.has(c.person) || alone.get(o.id)!.kids.has(c.person));
  for (const f of incoming.families) {
    const o = ofOne(f);
    if (!o || (o.partners.every((p) => there.has(p) || !tree.get<Person>(p)) && !offAll(o))) continue;
    const one = first.get(o.id);
    if (!one) first.set(o.id, f);
    else if (!f.facts.length && !f.notes && !f.story && !f.media) {
      one.children.push(...f.children);
      if (f.relations) one.relations = { ...one.relations, ...f.relations };
      if (f.relationsBy) one.relationsBy = { ...one.relationsBy, ...f.relationsBy };
      merged.add(f);
    }
  }
  if (merged.size) incoming.families = incoming.families.filter((f) => !merged.has(f));
}

/**
 * The couples someone's deletion takes with them: they and another, no child of them in the research (`gone`: who goes in
 * the same send). In the app the whole partnership goes with a person; left here it would be a marriage to nobody.
 */
function childlessCouples(tree: Tree, person: string, gone: ReadonlySet<string> = new Set()): Family[] {
  const there = (id: string) => !gone.has(id) && !!resolve(tree, id);
  return tree.list<Family>("family").filter((f) => !f.retracted && !f.mergedInto && f.partners.length === 2 && f.partners.includes(person) && !f.children.some((x) => there(x.person)));
}

/** Someone taken away: their couples without children after them, each with its history (`undoSteps` puts them back). */
export function takeCouplesOf(tree: Tree, person: string, why: string): Applied[] {
  if (!tree.get<Person>(person)?.retracted) return [];
  return childlessCouples(tree, person).flatMap((f) => takeAway(tree, { what: "couple", ref: f.id }, why));
}

/** The research as it is with these removed people, couples and facts back, to plan against: only read, nothing of it is written. */
function withBack(tree: Tree, ids: ReadonlySet<string>, couples: ReadonlyMap<string, Person | Family> = new Map()): Tree {
  const alive = <T extends AnyRecord | undefined>(r: T): T => {
    if (r && couples.has(r.id)) return couples.get(r.id) as unknown as T;
    if (!r || !ids.has(r.id)) return r;
    const { retracted: _r, ...rest } = r as AnyRecord & { retracted?: unknown };
    return rest as unknown as T;
  };
  const view = Object.create(tree) as Tree;
  view.get = <T extends AnyRecord>(id: string) => alive(tree.get<T>(id));
  view.list = <T extends AnyRecord>(type: RecordType) => (type === "person" || type === "family" ? tree.list<T>(type).map(alive) : tree.list<T>(type));
  return view;
}

export function planSync(
  tree: Tree,
  incoming: Snapshot,
  edits: "conflict" | "user",
  opts: { force?: boolean; takenBack?: false; sent?: boolean; decidesShares?: boolean; readsMain?: boolean; readsNameStatus?: boolean; sendsUncite?: boolean; partNotes?: boolean; mediaApp?: boolean; times?: PlanTimes; back?: ReadonlySet<string>; restored?: ReadonlyMap<string, Record<string, string>>; instead?: ReadonlySet<string>; held?: () => Snapshot | undefined; on?: () => string | undefined } = {},
): Plan {
  if (!texts) {
    texts = { trees: new WeakMap(), sends: new Map(), places: new WeakMap() };
    try {
      standsOnWritten(tree, incoming);
      return planSync(tree, incoming, edits, opts);
    } finally {
      texts = undefined;
    }
  }
  slowPlanOfTest(tree.env);
  // (before anything is told by the file: which window sent it is told by what it says where)
  emptiedOff(tree, notesHome(tree, incoming));
  // people an earlier send removed whom this window knows removed and has again: planned as if they were back
  // (once: planned so, nobody of them is away any more; the couples: `restored` says they were looked for)
  const people = putBack(tree, incoming);
  const couples = opts.restored ? [] : couplesBack(people.length ? withBack(tree, new Set(people.map((c) => c.person!))) : tree, incoming);
  // the state the window's data hold (1222): what it says itself (or its file tells, `windowOf`), else the send it is a
  // copy of; with none since, the research it loaded
  // (told by the file as it came: planning takes out of it who is gone from the research)
  const on = opts.on ?? once(() => windowOf(tree, incoming));
  const held0 = opts.held ?? once(() => heldBy(tree, incoming, on()));
  const held = () => {
    const h = held0();
    return h && inPlace(tree, h);
  };
  const seen = people.length || couples.length ? withBack(tree, new Set(people.map((c) => c.person!)), new Map(couples.map((c) => [c.family!, coupledAgain(tree.get<Family>(c.family!)!, c.restores!)]))) : tree;
  const facts = opts.restored || opts.takenBack === false ? { changes: [], records: new Map<string, Person | Family>() } : factsBack(seen, incoming, held);
  const back = [...people, ...couples, ...facts.changes];
  if (back.length) {
    const ids = new Set([...people, ...couples].map((c) => c.person ?? c.family!));
    const restored = new Map(couples.map((c) => [c.family!, c.restores!]));
    for (const c of facts.changes) if (c.family) restored.set(c.family, { ...restored.get(c.family), ...c.restores });
    const view = withBack(seen, new Set(), facts.records);
    const plan = planSync(view, incoming, edits, { ...opts, back: ids, restored, instead: new Set(facts.changes.flatMap((c) => c.replaces ?? [])), on, held });
    const changes = [...back, ...plan.changes];
    changes.forEach((c, i) => (c.n = i + 1));
    return { ...plan, changes };
  }
  // the same `times` for several plans (one again under the lock): each adds its own
  const timedSum = () => Object.entries(opts.times ?? {}).reduce((a, [k, v]) => (k === "rest" ? a : a + (v ?? 0)), 0);
  const started = performance.now();
  const before = timedSum();
  const timed = partClock(opts.times);
  try {
    // what the send this copy is a copy of brought and the research never took: tried again (Received.unwritten) —
    // planned as against the research after its sends (planning changes the file's reading: a copy of it, without its files)
    const last = incoming.since && !incoming.again && opts.takenBack !== false ? receivedAll(tree.root).find((r) => r.intake === incoming.since) : undefined;
    const retry = new Set(last?.unwritten ?? []);
    const { media: _m, appRecords: _a, since: _s, ...rest } = incoming;
    const copy = retry.size && incoming.head ? (structuredClone(rest) as Snapshot) : undefined;
    // an older window of the app: what of it only sets back what another window sent since is asked about
    const stands = opts.takenBack !== false ? timed("window", on) : undefined;
    const window = stands ? (structuredClone(rest) as Snapshot) : undefined;
    const first = planned(tree, incoming, edits, { ...opts, held }, timed);
    const plan = window ? timed("again", () => olderWindow(tree, first, incoming, window, stands!, edits, { ...opts, held })) : first;
    olderWaiting(tree, incoming, plan);
    const lost = opts.takenBack !== false ? loadedOver(tree, incoming) : undefined;
    if (lost) {
      // (a child the person gave parents in this copy: theirs, nothing of the earlier send's)
      const said = new Set(plan.changes.flatMap((c) => (c.child ? [c.child] : [])));
      const earlier = timed("again", () => planned(tree, lost.copy, edits, { ...opts, held: undefined, force: true }, UNTIMED));
      for (const c of earlier.changes) if (c.kind === "child.moved" && c.action === "add" && !said.has(c.child!) && leftUnwritten(lost.left, c)) c.n = plan.changes.push(c);
      plan.retried = lost.intake;
    }
    if (!copy) return plan;
    const has = new Set(plan.changes.map((c) => keyHash(changeKey(c))));
    const more = timed("again", () => planned(tree, copy, edits, { ...opts, held, force: true }, UNTIMED));
    for (const c of more.changes) {
      const k = keyHash(changeKey(c));
      if (c.media || !leftUnwritten(retry, c) || has.has(k) || plan.changes.some((x) => x.older && editKey(x) === editKey(c))) continue;
      has.add(k);
      c.n = plan.changes.push(c);
    }
    const waits = [...new Set([...(plan.waiting ?? []), ...(more.waiting ?? [])])].sort(idOrder);
    const decided = [...new Set([...(plan.decided ?? []), ...(more.decided ?? [])])].sort(idOrder);
    return { ...plan, sources: new Map([...more.sources, ...plan.sources]), ...(waits.length ? { waiting: waits } : {}), ...(decided.length ? { decided } : {}) };
  } finally {
    if (opts.times) opts.times.rest = (opts.times.rest ?? 0) + Math.max(0, performance.now() - started - (timedSum() - before));
  }
}

function planned(
  tree: Tree,
  incoming: Snapshot,
  edits: "conflict" | "user",
  opts: { force?: boolean; takenBack?: false; sent?: boolean; decidesShares?: boolean; readsMain?: boolean; readsNameStatus?: boolean; sendsUncite?: boolean; partNotes?: boolean; mediaApp?: boolean; atHead?: boolean; back?: ReadonlySet<string>; restored?: ReadonlyMap<string, Record<string, string>>; instead?: ReadonlySet<string>; held?: () => Snapshot | undefined },
  timed: PartClock,
): Plan {
  // an archive (or a research waiting for its agent) mirrors the app: the user's word wins, what the app no longer has is withdrawn (with the reason)
  const mirror = actsAsArchive(tree);
  if (mirror) edits = "user";
  // what this tree of the app had when it last sent: an archive takes away only that (none sent yet: what it was given)
  const seen = mirror && incoming.appTree ? readSeen(tree.root, incoming.appTree) : undefined;
  const had = (list: "persons" | "facts" | "children", key: string) => !seen || seen[list].includes(key);
  // a research reads it too: what no send of that tree of the app had yet is never taken away unasked (spec 1222)
  let sentLast: Seen | undefined | null = null;
  const sentIt = (list: "persons" | "facts" | "children", key: string): boolean => {
    if (sentLast === null) sentLast = incoming.appTree ? readSeen(tree.root, incoming.appTree) : undefined;
    return !!sentLast && sentLast[list].includes(key);
  };
  /** A fact deleted in the app as it was given: its key among what a send had, and the fact. */
  const asGiven = new WeakMap<Change, { key: string; fact: SFact }>();
  const identity = timed("identity", () => checkIdentity(tree, incoming, opts.force));
  // the people removed whom the file still has by their ID — an older copy, another browser's that did not load the
  // research since (found on Mac: P0005 written beside the removed P0004): never new people; their family links stay in
  // their records (an undo, or the person taking them back, puts them there again), so the file's are left out here
  const removed = new Set([...incoming.persons.keys()].filter((k) => !k.startsWith("x:") && !resolve(tree, k) && removedOf(tree, k, true)));
  if (removed.size) {
    // their marriage that went with them: never made anew with the other alone by a window that has it from before; what
    // that window did not have before (a fact of the user's, a child) stays
    const idIn = (k: string) => (tree.get<Person>(k) ? (resolve(tree, k)?.id ?? removedOf(tree, k)?.id ?? k) : k);
    const keyIn = (x: SFamily) => famKey(x.partners.map(idIn));
    // what the research still has of the couple (their children with the other): it stays theirs, and in the file
    const living = tree.list<Family>("family").filter((x) => !x.retracted && !x.mergedInto);
    const emptied = new Set<SFamily>();
    for (const f of incoming.families) {
      if (f.partners.length === 2 && f.partners.some((k) => removed.has(k))) {
        const before = [incoming.head ? snapshotAt(tree, incoming.head) : undefined, opts.held?.()].flatMap((x) => x?.families.filter((y) => keyIn(y) === keyIn(f)) ?? []);
        if (before.length) {
          const lines = (x: SFamily) => (x.notes ?? []).flatMap((n) => n.split("\n")).map(noteLine);
          const pair = new Set(f.partners.map(idIn));
          const now = living.filter((x) => x.partners.length > 0 && x.partners.every((p) => pair.has(p)));
          const has = (x: SFact) => now.some((o) => (o.events ?? []).some((e) => !e.retracted && e.id === (x.eid ?? x.id)));
          const facts = new Set(before.flatMap((x) => x.facts.filter((y) => !has(y)).map(factSaid)));
          const notes = new Set(before.flatMap(lines));
          f.facts = f.facts.filter((x) => has(x) || !facts.has(factSaid(x)));
          const said = new Set(now.flatMap((x) => (x.notes ?? []).flatMap((n) => n.text.split("\n"))).map(noteLine));
          if (f.notes && !lines(f).some((n) => said.has(n)) && lines(f).every((n) => notes.has(n))) delete f.notes;
          if (!now.some((x) => x.story?.text) && before.some((x) => noteLine(x.story?.text ?? "") === noteLine(f.story?.text ?? ""))) delete f.story;
          if (!f.facts.length && !f.notes && !f.story) {
            delete f.cites;
            delete f.union;
            if (!f.children.some((k) => !removed.has(k))) emptied.add(f);
          }
        }
        const still = living.find((x) => famKey(x.partners) === keyIn(f));
        if (still) f.of = still.id;
      }
      f.partners = f.partners.filter((k) => !removed.has(k));
      f.children = f.children.filter((k) => !removed.has(k));
    }
    if (emptied.size) incoming.families = incoming.families.filter((f) => !emptied.has(f));
  }
  oneFamilyAgain(tree, incoming);
  // a copy of the app from before two facts of one number were told apart: the number it keeps is the fact's now
  renumberedSnapshot(tree, incoming, "eid");
  inPlace(tree, incoming);
  const ours = timed("ours", () => snapshotOfTree(tree));
  // characters the app's file damaged (an emoji split on a CONC line: U+FFFD U+FFFD) are not the user's edit: put back
  // from the same field of the same record in what the app was given, else in the research now
  let mended = timed("mend", () => mendAll(incoming, () => [incoming.head ? timed("given", () => snapshotAt(tree, incoming.head!)) : undefined, ours, namedLines(tree)]));
  knownNewcomers(incoming, ours);
  renamedInPlace(incoming, ours);
  knownByIds(tree, incoming);
  // the user's edits against the send this copy is a copy of (_STROM_SINCE) — else the research after the last send of
  // this tree of the app it wrote, else what the app was given
  // a send taken back, sent again: against the research as the undo left it (_STROM_HEAD is that, said by strom) — what
  // changed since is the research's, the user decides (found on Mac: a birth written since set back by the old send)
  const sentAgain = !!incoming.again && receivedAll(tree.root).some((r) => r.intake === incoming.again && r.state === "undone");
  // _STROM_SINCE stands on its own: a copy the app set back to its state before a load says no _STROM_HEAD (found on
  // Mac: an occupation edited after it added as a second one, two edits left "to pick" with nothing to pick)
  const since = !sentAgain ? timed("since", () => sinceBase(tree, incoming)) : undefined;
  // …its facts in the research's shape too, as the file's (below): else the same fact is two (1223 E3, E5)
  if (since) sameFactShapes(since, [ours]);
  // a send taken back, sent again: what it took away it takes away again, whatever the window has seen since (found on
  // Mac: the removal undone, sent again — "applied 0", the person kept as one the window never had)
  const again = sentAgain ? removalsOf(tree, incoming.again!) : new Set<string>();
  const after = incoming.head && !sentAgain && !since ? (opts.atHead ? { base: timed("given", () => snapshotAt(tree, incoming.head!)) } : timed("after", () => afterSends(tree, incoming))) : undefined;
  // the state both windows of one tree of the app loaded (_STROM_HEAD). The send a copy names (_STROM_SINCE) is the
  // tree's, not the window's: what another window sent since that state this one may never have loaded — and what it
  // lacks then is no deletion anyone can be sure of, so it is asked about, never taken away
  let loaded0: Snapshot | undefined | null = null;
  /** A state of the research, its events' words as the plan has them (none before it knows: `wordsRaised`). */
  let raise0: ((s: Snapshot) => Snapshot) | undefined;
  const raised = <T extends Snapshot | undefined>(s: T): T => (s && raise0 ? (raise0(s) as T) : s);
  // …unless the window says which send its data hold (_STROM_BASE): that state
  const stated = () => (!incoming.standsOn || !incoming.since || sentAgain ? undefined : incoming.standsOn === incoming.since ? since : sinceBase(tree, { ...incoming, since: incoming.standsOn }));
  const loaded = () => (loaded0 === null ? (loaded0 = raised(stated() ?? (incoming.head ? snapshotAt(tree, incoming.head) : undefined))) : loaded0);
  /** Who is apart again in this file from someone they were joined into (`base` has them from an earlier send). */
  const apart = new Set<string>();
  /** What the sends of the two as one cited at a fact ("E… S…"): the fact edited since, its copy is in none of them any more. */
  const citedJoined = new Set<string>();
  /**
   * What came to a person's fact with another joined into them in the app, once the two are apart again there (the join
   * undone): somebody the copy this one stands on had not is back, and the same fact of theirs says it. Gone from the
   * first one's fact with the undo, never anything the user took off it. (No need of _STROM_MERGED: an older app says none.)
   */
  const cameWith = (person: string | undefined, o: SFact, has: (f: SFact) => boolean): boolean => {
    if (!person || !base) return false;
    for (const [id, p] of incoming.persons)
      if (id !== person && (!base.persons.has(id) || apart.has(id)) && ours.persons.has(id) && p.facts.some((f) => factKey(f) === factKey(o) && sameDetails(f, o) && has(f))) return true;
    return false;
  };
  /** The questions of what the user deleted, and since when the copy stands on its state: a decision after it is about this very deletion. */
  let asked0: { stands: number; questions: Conflict[] } | undefined;
  const askedBefore = () => {
    if (asked0) return asked0;
    const from = since ? receivedAll(tree.root).find((r) => r.intake === incoming.since)?.at : incoming.head ? git.runGit(tree.root, ["show", "-s", "--format=%cI", incoming.head]).stdout?.trim() : undefined;
    return (asked0 = { stands: Date.parse(from ?? "") || 0, questions: tree.list<Conflict>("conflict").filter((x) => !x.retracted && (x.gone || x.fact === "PERSON")) });
  };
  const base = sentAgain && incoming.head ? timed("given", () => snapshotAt(tree, incoming.head!)) : (since ?? after?.base);
  // someone joined into another in the app and apart again: the send this copy stands on had them not — what they were
  // is what the last send with them said (an edit of theirs that waits, one written since: never a second fact, 1223 I)
  if (base && base === since)
    for (const id of base.merged?.keys() ?? []) {
      if (base.persons.has(id) || !incoming.persons.has(id) || !ours.persons.has(id)) continue;
      const before = lastWith(tree, incoming, id, citedJoined) ?? loaded()?.persons.get(id);
      if (before) {
        base.persons.set(id, before);
        apart.add(id);
      }
    }
  // a send that wrote damaged characters into the research before: what it gave the app is mended alike
  if (base) mended += timed("mend", () => mendAll(base, () => [ours]));
  // a period sent back as a range, an age without its units of nothing (a Strom app before 3.17.0-beta.9, or one whose
  // version the file does not say): the research's own form, never the user's edit (found on Mac: six conflicts and two
  // residences as leads from a send of surnames); an app that keeps them sends such a change only as the user's edit
  if (!appKeepsPeriods(incoming.appVersion)) appShapesKept(incoming, [base, ours], (key) => resolve(tree, key)?.id ?? key);
  // a fact of the research's ID sent in another shape of the same kind (1 CENS as 1 EVEN + 2 TYPE Census): that fact
  sameFactShapes(incoming, [base, ours]);
  notesHome(tree, incoming);
  // the words of an event with a name, which the app has in the event's note: the event's again in every state compared,
  // so an edit of them there is an edit of them — never a note beside the words it was made of
  wordsFound(tree, incoming, base);
  const words = wordsRaised(incoming, base, ours);
  // (a file that numbers no fact: the research's events named as the app's entries are read as those there)
  const unnumbered = ![...incoming.persons.values(), ...incoming.families].some((x) => x.facts.some((f) => !!f.eid));
  raise0 = (s) => {
    if (unnumbered) for (const p of s.persons.values()) p.facts = entriesHome(p.facts, true);
    return words(s);
  };
  raised(base);
  raised(ours);
  raised(loaded0 ?? undefined);
  /** The events with a name the app was given the words of: none in the file, the person took them off. */
  const hadWordsOf = new Set((base ? [...[...base.persons.values()].map((p) => p.facts), ...base.families.map((f) => f.facts)].flat() : []).filter((f) => wordsNoted(f)).map((f) => f.eid ?? f.id));
  // the titles an app that reads none keeps in the name (the research gives them in the NAME line): found there, the
  // person's titles still — in a copy of the app it stands on too (a send it kept: _STROM_SINCE)
  for (const [key, b] of base?.persons ?? []) if (!key.startsWith("x:")) titlesInName(b, [ours.persons.get(resolve(tree, key)?.id ?? key)?.titles]);
  for (const [key, p] of incoming.persons) if (!key.startsWith("x:")) titlesInName(p, [base?.persons.get(key)?.titles, ours.persons.get(resolve(tree, key)?.id ?? key)?.titles]);
  // what later sends of this tree of the app wrote, which this copy may never have had: set back in it, a conflict
  const sentSince = after?.sentSince;
  // what earlier sends of it wrote that later ones changed, the copy has as the earlier ones left it
  const setBefore = after?.sentBefore;
  // a copy of the app linked to the research that carries few of its people — most of the research's gone, people
  // without its IDs in their place (found on Windows: the app's own copy of a tree it handed over, a person renamed —
  // the whole tree written again beside itself): refused, never taken as new people (the person may, --force). Against
  // what the app was given; a copy that does not say which state it had (no _STROM_HEAD — the research never hands
  // over a tree without it) against the research now
  const given = base ?? ours;
  if (incoming.treeId && !opts.force) {
    const kept = [...given.persons.keys()].filter((k) => incoming.persons.has(k)).length;
    const strangers = [...incoming.persons.keys()].filter((k) => k.startsWith("x:")).length;
    const missing = given.persons.size - kept;
    // a small other tree under the research's ID (found on Mac: the app's demo tree, 30 strangers beside 954 people
    // gone, sent as the research's): strangers fewer than half of those missing, yet hardly anyone of the research's
    const known = [...incoming.persons.keys()].filter((k) => !k.startsWith("x:")).length;
    const sent = incoming.persons.size;
    const another = (sent >= 10 && known < sent / 10) || (sent >= 5 && known === 0);
    if (given.persons.size && kept < given.persons.size / 2 && strangers > 0 && (strangers >= missing / 2 || another))
      throw new UsageError(`the Strom app's copy carries ${kept} of the research's ${given.persons.size} people by their IDs — it would come in as another family tree beside them`, {
        hint: "load the research in the app again (its tree.ged), then send — or, if it is meant: strom sync <file> --force",
        code: "tree.no-ids",
        params: { kept: String(kept), people: String(given.persons.size) },
      });
  }
  const partial = !!base && incoming.persons.size < base.persons.size / 2;
  // the one rule of the person's edits (B091): what they saw in the app and changed there is written at once — a record's
  // value kept beside it with its source; a question only where the research wrote another value since, which the app
  // never loaded. It holds for their own sync, of a file that says what the app was given and is not cut to a part of
  // the tree; any other (an agent's, an older app's with nothing to stand on) as sync.edits says.
  const seesEdits = !!base && !partial && tree.personWrites;
  /**
   * Whether the person had this value of the research before them: `same` finds it in a state of the app. The state of the
   * research after an earlier send (an app that says no _STROM_SINCE) holds what the agents wrote before it as well, which
   * the app never loaded: there it must be what it loaded (_STROM_HEAD), or what a send of that app wrote itself (`own`).
   */
  const saw = (same: (s: Snapshot) => boolean, own?: () => boolean): boolean => {
    if (!seesEdits) return false;
    if (!after || opts.atHead) return true;
    const head = loaded();
    return !!head && (same(head) || !!own?.());
  };
  /** The sends of this tree of the app the research wrote since the state its copy names (_STROM_HEAD). */
  let ownSends0: Set<string> | undefined;
  const ownSends = () => (ownSends0 ??= new Set(incoming.head ? sendsAfter(tree, incoming, 30).map((x) => x.input) : []));
  const sawFact = (owner: string | undefined, o: SFact): boolean =>
    saw(
      (s) => !!owner && !!(owner.startsWith("F") ? s.families.find((x) => (x.xref ?? x.id) === owner)?.facts : s.persons.get(owner)?.facts)?.some((f) => (!o.id || !f.id || f.id === o.id) && factKey(f) === factKey(o)),
      () => !!o.id && ownSends().has(sentBefore(tree, o.id)?.input ?? ""),
    );
  /** What becomes of the person's change of what a record says: written where they saw it, else as sync.edits says. */
  const over = (seen: boolean): "conflict" | "user" => (seen ? "user" : edits);
  // an app that writes the whole of a fact (3.41.0 on, each of its kinds sent there and back in the tests): what is missing
  // there the person took off; of an older one, or one that does not say what it is, nobody can tell — asked about
  const writesWhole = !!incoming.fields || appWritesWhole(incoming.appVersion);
  /** The kinds of facts and their parts (two facts of it at least) that came without that part, every one: `KIND part`. */
  let lost0: Set<string> | undefined;
  const lostAll = (kind: string, part: "date" | "place" | "value"): boolean => {
    if (!lost0) {
      const had = new Map<string, [number, number]>();
      const back = new Map<string, SFact>();
      const all = (s: Snapshot) => [...[...s.persons.values()].flatMap((p) => p.facts), ...s.families.flatMap((f) => f.facts)];
      for (const f of all(incoming)) if (f.eid) back.set(f.eid, f);
      for (const b of base ? all(base) : []) {
        const f = back.get(b.id ?? b.eid ?? "");
        if (!f || kindOf(f.kind) !== kindOf(b.kind)) continue;
        for (const k of ["date", "place", "value"] as const) {
          if (!exact(b[k])) continue;
          const n = had.get(`${kindOf(b.kind)} ${k}`) ?? [0, 0];
          had.set(`${kindOf(b.kind)} ${k}`, [n[0] + 1, n[1] + (exact(f[k]) ? 1 : 0)]);
        }
      }
      lost0 = new Set([...had].filter(([, [given, kept]]) => given > 1 && !kept).map(([k]) => k));
    }
    return lost0.has(`${kind} ${part}`);
  };
  /** …of a person's own (their name, sex, parents). */
  const waitsFor = (person: string, fact: string, same: (value: string) => boolean): boolean =>
    tree.list<Conflict>("conflict").some((x) => x.state === "open" && !x.retracted && !x.gone && !x.primary && x.fact === fact && x.subject[0] === person && x.claims[1]?.note === "the user's edit" && same(x.claims[1].value));
  /** Whether a question of this very value waits for its answer: sent again it is nothing new, never the answer itself. */
  const waits = (action: string): boolean => action === "conflict" || (action === "user" && edits !== "user" && !mirror);
  // people the user joined into one in the app (_STROM_MERGED): the ties of the one gone stand under them as they were
  if (base && !mirror && incoming.merged) joinedApart(incoming, base, incoming.merged);
  // the witnesses of a couple with no marriage (_STROM_WITNESSES): compared with who the research names at its bare one
  const noMarriage = witnessesRead(incoming, base, ours);
  // a file that says every choice of the name a person is shown by: its mark missing is the user's "none" (spec 024)
  const knowsPrimary = appKnowsPrimaryName(new Settings(tree.env, {}), incoming.appVersion);
  // …and both surnames (spec 192): an app that sends them knows them; an older one never read BOTH (it saw no choice)
  const knowsBoth = appKnowsPrimaryBoth(new Settings(tree.env, {}), incoming.appVersion) || [...incoming.persons.values()].some((x) => x.primary?.startsWith("both|"));
  // the user's confirmations against the scan (spec 065): of an app that is given them (APP_SHOWS_VERIFY) alone — an
  // older one never had them, so a mark it lacks is never taken back (nor one it has taken); a copy the app sent before
  // (_STROM_SINCE) counts its own of such an app alone
  const readsConfirmed = appShowsVerify(new Settings(tree.env, {}), incoming.appVersion);
  if (!readsConfirmed) unconfirmed(incoming);
  if (base && base.appVersion && !appShowsVerify(new Settings(tree.env, {}), base.appVersion)) unconfirmed(base);
  // …and of the name of a person's identity (spec 066 P5): of an app that is given them (APP_READS_NAME_STATUS) alone
  const readsNameConfirmed = opts.readsNameStatus ?? appReadsNameStatus(new Settings(tree.env, {}), incoming.appVersion);
  if (!readsNameConfirmed) unconfirmedNames(incoming);
  if (base && base.appVersion && !(opts.readsNameStatus ?? appReadsNameStatus(new Settings(tree.env, {}), base.appVersion))) unconfirmedNames(base);
  // the app decides who shares an event (spec 085, APP_DECIDES_SHARES): of an app that does, a mark it changed or took
  // off since it was given is the user's; of any other only a mark the research's fact lacks is taken (never one changed)
  const decidesShares = opts.decidesShares ?? (incoming.format === "gedcom" ? appDecidesShares(new Settings(tree.env, {}), incoming.appVersion) : appDataDecidesShares(incoming.dataVersion));
  // the main citation of a fact and the citations the user removed from one (spec 095 K2.2, K3.1): of an app that reads
  // the main citation (APP_READS_MAIN_CITATION, its JSON from APP_DATA_MAIN_CITATION) alone — an older one is never
  // given one, so a mark missing there is never the user's "none" (nor where the copy it sent before was of such an
  // app); a removal only on the word of an app whose file says one (APP_SENDS_UNCITE), against what it was given
  const readsMain =
    opts.readsMain ??
    (incoming.format === "gedcom"
      ? appReadsMainCitation(new Settings(tree.env, {}), incoming.appVersion) && (!base?.appVersion || appReadsMainCitation(new Settings(tree.env, {}), base.appVersion))
      : appDataMainCitation(incoming.dataVersion));
  const sendsUncite = opts.sendsUncite ?? (incoming.format === "gedcom" && appSendsUncite(incoming.appVersion));
  // the note of someone a fact names: only of an app that gives it whole (APP_SENDS_PART_NOTES; its JSON from
  // APP_DATA_PART_NOTES) — an older one sends a longer note cut short, never an edit of the user's
  const partNotes = opts.partNotes ?? (incoming.format === "gedcom" ? appSendsPartNotes(incoming.appVersion) : appDataPartNotes(incoming.dataVersion));
  // the fields this send carries (_STROM_FIELDS, spec 1222 D1): said — one missing was deleted; silent — the send says
  // nothing of the field; neither — an app before the line, read as ever
  const says = (w: SentField) => !!incoming.fields?.has(w);
  const silent = (w: SentField) => !!incoming.fields && !incoming.fields.has(w);
  const changes: Change[] = [];
  const push = (c: Omit<Change, "n">) => {
    const wordsOff = c.kind === "fact.changed" && !c.fact?.value && !!c.was?.value && hadWordsOf.has(c.was.id) && !c.off?.includes("value");
    changes.push({ ...c, ...(wordsOff ? { off: [...(c.off ?? []), "value" as const] } : {}), n: changes.length + 1 });
  };
  // the person's questions asked by an earlier send, still waiting (planned again: not asked again, said)
  const waiting = new Set<string>();
  const decided = new Set<string>();
  /** What the file no longer has: an archive takes it away — unless the window that sends never had it (kept, said). */
  const gone = (itHad: boolean): { action: ChangeAction; kept?: true } => (!mirror ? { action: "report" } : itHad ? { action: "remove" } : { action: "report", kept: true });
  // the kinds of facts the file carries at all, of people and of families apart: one it never has is not "gone" (the
  // app does not keep it — the Strom app keeps a family's other events in the couple's note, though its people have them)
  const carried = new Set([...incoming.persons.values()].flatMap((p) => p.facts.map((f) => kindOf(f.kind))));
  const carriedFam = new Set(incoming.families.flatMap((f) => f.facts.map((x) => kindOf(x.kind))));
  // the sources first: what the file's citations are the research has, or what comes with them
  const readings = new Map<string, ReadingCheck>();
  // a source the person deleted, and what cites it, never comes back with a file (spec 117 J6): each said instead
  for (const c of withholdDeleted(tree, incoming)) push(c);
  const sources = timed("sources", () => planSources(tree, incoming, ours, base, push, readings, edits));
  const reads = readsFor(tree, incoming, sources, changes, readings);
  // the research's sources the file has at all (one it has nowhere the user removed in the app, or it never came)
  const inFile = new Set([...(incoming.sources?.keys() ?? [])].map((k) => sources.get(k) ?? k));
  // the sources the person deleted in the app (spec 117 K1.4): the research deletes them too — only on the person's own
  // send of a whole file the research gave the app, the source nowhere in it; anything else said, nothing deleted
  const namedDeleted = new Set(incoming.sourcesDeleted ?? []);
  for (const id of incoming.sourcesDeleted ?? []) {
    const s = tree.get<Source>(id);
    const why: RetractSkipped | undefined = !tree.personWrites
      ? "notPerson"
      : !incoming.head
        ? "noHead"
        : partial
          ? "partial"
          : citedInFile(incoming, sources, id)
            ? "stillCited"
            : !s || s.type !== "source"
              ? "unknown"
              : s.retracted
                ? "retracted"
                : undefined;
    push({ kind: "source.retract", ...(why ? { action: "report" as const, code: "source.retract-skipped" as const, retractWhy: why } : { action: "user" as const }), sourceId: id, ...(s?.title ? { text: s.title } : {}) });
  }
  // a source nothing cites, deleted in the app with no word of its own: it stays, and that is said by the send that lacks
  // it first (one something cites is said at what cites it; what an earlier send left is tried again without its _STROM_SINCE)
  if (incoming.appTree && !partial && !sentAgain && (incoming.since || !incoming.standsOn) && incoming.format === "gedcom")
    for (const key of loaded()?.sources?.keys() ?? []) {
      const s = key.startsWith("x:") ? undefined : tree.get<Source>(key);
      if (s?.type !== "source" || s.retracted || inFile.has(key) || namedDeleted.has(key) || citedInFile({ ...loaded()!, sources: undefined }, new Map(), key)) continue;
      push({ kind: "source.retract", action: "report", code: "cite.sourceRemoved", sourceId: key, text: s.title });
    }
  const idOf = (key: string) => (key.startsWith("x:") ? key : (resolve(tree, key)?.id ?? key));
  // who the records name at a fact: the same person by their key or a name of theirs; the role "other" is any role
  // (the Strom app has no name for an informant or a midwife)
  const partIds = (p: SPart, snap: Snapshot) =>
    new Set([...(p.person ? [`p:${idOf(p.person)}`, ...(snap.persons.get(p.person)?.names ?? []).map((n) => `n:${nameKey(n)}`)] : []), ...(p.name ? [`n:${nameKey(p.name)}`] : [])]);
  const sameWho = (a: SPart, sa: Snapshot, b: SPart, sb: Snapshot) => {
    const x = partIds(b, sb);
    return [...partIds(a, sa)].some((k) => x.has(k));
  };
  const sameRole = (a: SPart, b: SPart) => a.role === b.role || a.role === "other" || b.role === "other";
  // a mark of the Strom app as compared (spec 085): whose a role was by the research's IDs, its kind only with whose
  const atKey = (at: string | undefined) => (!at ? "" : at.startsWith("fam:") ? `fam:${famKey(at.slice(4).split("+").map(idOf))}` : idOf(at));
  const markKey = (f: SFact, shared: "share" | "roleAt") =>
    shared === "share" ? (f.share ? `${f.share.id}|${f.share.role ?? ""}` : "") : f.roleAt ? `${f.roleAt.role}|${atKey(f.roleAt.at)}|${f.roleAt.at ? (f.roleAt.kind ?? "") : ""}` : "";

  // the facts of a person or family as the research gave them at _STROM_HEAD (their IDs), read once when asked
  let headAt: Snapshot | undefined | null = null;
  const givenFactsOf = (owner: { person?: string; family?: string }) => {
    const rec = owner.person ? tree.get<Person>(owner.person) : owner.family ? tree.get<Family>(owner.family) : undefined;
    return rec?.events?.some((e) => e.retracted) ? factsAtHead(owner) : undefined;
  };
  const factsAtHead = (owner: { person?: string; family?: string }) => {
    if (headAt === null) headAt = raised(timed("given", () => snapshotAt(tree, incoming.head!)));
    return owner.person ? headAt?.persons.get(owner.person)?.facts : headAt?.families.find((x) => (x.id ?? x.xref) === owner.family)?.facts;
  };
  // The app's sends made before it marked what came of an import (1127: a person of an imported family tree sent with no
  // _STROM_IMPORT came in as the person's own, origin user — the app's ✓ "confirmed by a person"): a value the research
  // has so becomes the import's once a send marks it — the same value, the person's own and nothing more (no tree, no
  // parts, nothing kept to put back), cited to a send of the app (never one written at the research's terminal), not
  // confirmed on either side. The person's sync alone (the bridge, a terminal): an agent's would loosen the guard of the
  // user's value. Without a mark nothing is guessed.
  const retroImports = tree.personWrites && !!incoming.imports?.size;
  const sendSources = new Map<string, boolean>();
  /** Whether a value cites a source of a send of the app (its input a sync's), the day's "Edits in the Strom app". */
  const citesSend = (citations: readonly Citation[] | undefined) =>
    (citations ?? []).some((c) => {
      let known = sendSources.get(c.source);
      if (known === undefined) {
        const s = tree.get<Source>(c.source);
        const i = s?.type === "source" && s.input ? tree.get<SyncInput>(s.input) : undefined;
        known = !!i && i.type === "input" && !!i.sync;
        sendSources.set(c.source, known);
      }
      return known;
    });
  /** The person's own value and nothing more: `{by: "user"}` exactly. */
  const plainUser = (o: ValueOrigin<string> | undefined) => !!o && o.by === "user" && Object.keys(o).length === 1;
  const retroDone = new Set<string>();
  /** A fact of the research as the file has it (`o`), marked of an import there: the import's (origin.import). */
  const importDiff = (owner: { person?: string; family?: string; partners?: string[]; name?: string }, f: SFact, o: SFact) => {
    if (!retroImports || !f.mark || f.confirmed !== undefined || !o.id || retroDone.has(o.id)) return;
    const rec = owner.person ? tree.get<Person>(owner.person) : owner.family ? tree.get<Family>(owner.family) : undefined;
    if (!rec || rec.retracted || (rec.type === "person" && rec.mergedInto)) return;
    const e = rec.events.find((x) => x.id === o.id);
    if (!e || e.retracted || e.confirmed || e.was || !plainUser(e.origin) || !citesSend(e.citations)) return;
    retroDone.add(o.id);
    push({ kind: "origin.import", action: "user", ...owner, fact: f, was: o, imported: { what: "fact", mark: f.mark } });
  };
  /** The names and the sex of a person as the file has them, marked of an import there: the import's (origin.import). */
  const importPersonDiff = (id: string, name: string, p: SPerson) => {
    if (!retroImports) return;
    const rec = tree.get<Person>(id);
    if (!rec || rec.type !== "person" || rec.retracted || rec.mergedInto) return;
    p.names.forEach((text, i) => {
      const mark = p.nameMarks?.[text];
      // the file's confirmation is of its first name (the name of their identity)
      if (!mark || (i === 0 && p.nameConfirmed !== undefined) || retroDone.has(`N|${id}|${nameKey(text)}`)) return;
      const n = rec.names.find((m) => nameKey(gedcomName(m)) === nameKey(text));
      if (!n || n.confirmed || n.was || !plainUser(n.origin) || !citesSend(n.citations)) return;
      retroDone.add(`N|${id}|${nameKey(text)}`);
      push({ kind: "origin.import", action: "user", person: id, name, text, imported: { what: "name", mark } });
    });
    // the sex: of a person a send of the app wrote (a name of theirs cites one)
    if (p.sexMark && p.sex && p.sex !== "U" && rec.sex === p.sex && !rec.sexWas && plainUser(rec.sexOrigin) && rec.names.some((n) => citesSend(n.citations)))
      push({ kind: "origin.import", action: "user", person: id, name, text: p.sex, imported: { what: "sex", mark: p.sexMark } });
  };
  /** The details of a fact the app was given that the file's fact has no more (its cause, age, house, the partners' ages). */
  const detailsLost = (f: SFact, o: SFact, given: SFact | undefined): string[] => {
    if (!given || partial || o.share) return [];
    const [fd, od, bd] = [detailsOf(f), detailsOf(o), detailsOf(given)];
    const held = detailsOf(heldByApp(given) ?? {});
    const carries = (d: string) => {
      // what the app holds of the fact; a partner's age only where the file has that partner
      if (!Object.hasOwn(held, d)) return false;
      if (d.startsWith("ages:") && !incoming.persons.has(d.slice(5))) return false;
      // (an app that says what it sends keeps them all: the only one of a kind taken off is gone from the file whole — 1223 N3)
      if (since || incoming.fields) return true;
      detailsSent ??= new Set([...incoming.persons.values(), ...incoming.families].flatMap((x) => x.facts.flatMap((y) => Object.keys(detailsOf(y)).map((k) => k.split(":")[0]!))));
      return detailsSent.has(d.split(":")[0]!);
    };
    return Object.keys(bd).filter((d) => !!exact(bd[d]) && !exact(fd[d]) && !!exact(od[d]) && carries(d));
  };
  let detailsSent: Set<string> | undefined;
  /** Does the file number its facts (`2 _STROM_EID`, an app that keeps them): then one without a number is not the research's. */
  const numbersFacts = !unnumbered;
  // an occupation the user added there without saying which: one not known ("?", as an import keeps it), never left out
  // (one of the research's whose value was taken off is no fact any more: bare)
  if (numbersFacts)
    for (const s of [incoming, ...(base ? [base] : [])])
      for (const x of s.persons.values()) for (const f of x.facts) if (!f.eid && !f.id && bare(f) && (f.date || f.place)) f.value = "?";
  const factsDiff = (owner: { person?: string; family?: string; partners?: string[]; name?: string }, inc: SFact[], our: SFact[], was: SFact[] | undefined, isOurs: boolean, famCites?: SCite[], theirSaid = "") => {
    const ourKeys = new Set(our.map(factKey));
    const baseKeys = new Set((was ?? []).map(factKey));
    /**
     * The facts of the file that by their number (`2 _STROM_EID`) are the research's of a kind, paired before anything is
     * paired by what it says: of two burials, two homes, each stays itself, whatever its day or place is now (1223 E1, H1).
     * Of these the ones that say another thing than the research's: `twins` edited in the app since it was given them
     * (`mine` the research's now, `given` as the app was given it), `stood` as given, the research's another now (its own
     * change, or the edit still asked about). A fact without a number looks for its own among the rest only.
     */
    // (of an app that does not say what its data hold the base is the research's with that tree's earlier sends in it: the
    // number of a fact one of them added is one the window was never given — a fact without a number, as in the file)
    const headFacts = numbersFacts && !since && incoming.head && (was ?? []).some((b) => b.id && !inc.some((f) => f.eid === b.id)) ? factsAtHead(owner) : undefined;
    const atHead = headFacts && new Set(headFacts.map((g) => g.id));
    const numberOf = (b: SFact) => (atHead && b.id && !atHead.has(b.id) && !inc.some((f) => f.eid === b.id) ? undefined : (b.id ?? b.eid));
    const twins = new Map<SFact, { mine: SFact; given: SFact }>();
    const stood = new Map<SFact, { mine: SFact; given: SFact }>();
    const claimed = new Set<SFact>();
    const displaced = new Set<SFact>();
    for (const f of was ? inc : []) {
      const mine = f.eid ? our.find((o) => o.id === f.eid) : undefined;
      if (!mine || kindOf(mine.kind) !== kindOf(f.kind)) continue;
      // (a deleted one put back: what an earlier send wrote in its place, a burial — else it was only asked about, and
      // the research's own is what it is an edit of)
      let given = was!.find((b) => numberOf(b) === f.eid);
      if (!given && !OF_ITS_OWNER.has(kindOf(f.kind))) {
        // (each that says the same is one of the research's: the one over their number was written in its place)
        const same = (b: SFact) => !numberOf(b) && !claimed.has(b) && factKey(b) === factKey(mine);
        const others = our.filter((o) => o !== mine && factKey(o) === factKey(mine) && !was!.some((b) => numberOf(b) === o.id)).length;
        const placed = was!.filter(same)[others];
        // (that one there still beside it: one more fact, the research's own is of the number)
        const still = !!placed && inc.filter((x) => !x.eid && factKey(x) === factKey(placed)).length > others;
        if (placed && still) displaced.add(placed);
        given = placed && !still ? placed : mine;
      }
      if (!given || kindOf(given.kind) !== kindOf(f.kind) || claimed.has(given)) continue;
      claimed.add(given);
      if (factKey(mine) !== factKey(f)) (factKey(given) === factKey(f) ? stood : twins).set(f, { mine, given });
    }
    // one added in the place of a deleted one of a record's, asked about as its edit: the deleted one is back under its
    // number, so that question is no longer of the one added — still there beside it, it is one more fact (1223 G1).
    // (one an earlier send wrote is in the research already)
    const written = (b: SFact) => our.some((o) => factKey(o) === factKey(b) && !was!.some((x) => numberOf(x) === o.id));
    for (const x of was && numbersFacts ? tree.list<Conflict>("conflict") : []) {
      const event = x.edit?.event;
      if (x.state !== "open" || x.retracted || x.gone || !event || x.subject[0] !== (owner.person ?? owner.family)) continue;
      if (!inc.some((f) => f.eid === event) || was!.some((b) => numberOf(b) === event)) continue;
      for (const b of was!) if (!numberOf(b) && !written(b) && !OF_ITS_OWNER.has(kindOf(b.kind)) && kindOf(b.kind) === kindOf(x.fact ?? "") && claimValue(b) === x.claims[1]?.value) displaced.add(b);
    }
    const edited = new Set([...twins.values()].map((x) => x.given));
    /**
     * In a file that numbers its facts, each fact of the research is at most one of the file's (1223 G1–G5): the one of
     * its number, else — among those no number of the file holds — one that says the same (`ownOf`). A fact without a
     * number is one the user added in the app: the one an earlier send of it made here (`sentOf`: as that send had it,
     * `b`, and the research's, `o`), edited since perhaps; never an edit of a numbered fact now gone, never one the
     * research "has already" because a numbered one says, or said, the same. What gets none is new, what of the
     * research's gets none is gone. A file without numbers pairs by what the facts say alone, as ever; so do the
     * facts the app keeps as a person's or a couple's own fields (OF_ITS_OWNER). A number the research has no more (the
     * fact deleted by a send, or taken back) tells only which of the last send's it is: `beenOf`, edited since or not.
     */
    const alive = (n: string | undefined) => !!n && our.some((o) => o.id === n);
    const added = (f: SFact) => !!was && numbersFacts && !alive(f.eid) && !OF_ITS_OWNER.has(kindOf(f.kind));
    const ownOf = new Map<SFact, SFact>();
    const givenAs = new Map<SFact, SFact>();
    const sentOf = new Map<SFact, SFact>();
    const taken = new Set<SFact>();
    const beenOf = new Map<SFact, SFact>();
    const same = new Map<SFact, SFact>();
    const renewed = new Set<SFact>();
    /** Has the file's fact no words in its note that the research's of the same has not: nothing is lost where the two are one. */
    const saysNoMore = (f: SFact, o: SFact) => {
      const has = new Set([...ownWords(o).split("\n"), ...ownWords({ ...o, note: o.remark }).split("\n")].map(noteLine));
      return [ownWords(f), ownWords({ ...f, note: f.remark })].join("\n").split("\n").map(noteLine).every((l) => !l || has.has(l));
    };
    /** The same event of its own: by its label, or the kind it names in whatever language ("Military service", "Vojenská služba"). */
    const sameNamed = (a: SFact, b: SFact) => fold(a.label) === fold(b.label) || (!!namedKind(a) && namedKind(a) === namedKind(b));
    const sentFacts = numbersFacts ? (was ?? []).filter((b) => !displaced.has(b) && !alive(numberOf(b)) && !OF_ITS_OWNER.has(kindOf(b.kind))) : [];
    const free = numbersFacts ? our.filter((o) => !inc.some((f) => !!f.eid && f.eid === o.id && kindOf(f.kind) === kindOf(o.kind))) : our;
    if (inc.some(added) || sentFacts.length) {
      const numbered = new Set((was ?? []).map(numberOf).filter(Boolean));
      const matched = <T extends SFact>(f: SFact, among: T[], loose: (x: T) => boolean): T | undefined => {
        const mates = among.filter((x) => factKey(x) === factKey(f));
        const alike = mates.filter((x) => sameDetails(f, x));
        return alike.find((x) => fold(x.label) === fold(f.label)) ?? alike[0] ?? mates.find(loose);
      };
      // (one whose deletion waits for the user's answer is no fact added in the app)
      const asked = new Set(tree.list<Conflict>("conflict").flatMap((x) => (x.state === "open" && !x.retracted && x.gone?.what === "fact" ? [x.gone.ref] : [])));
      const later = free.filter((o) => !numbered.has(o.id) && !asked.has(o.id!));
      // the very same first, then one of another cause, age or house — but never one the research has as it is beside
      // (of two homes of one place and year, the copy of No. 14 is no edit of No. 15: 1223 I1)
      const there = (f: SFact) => our.some((o) => factKey(o) === factKey(f) && sameDetails(o, f));
      for (const loose of [false, true])
        for (const b of sentFacts) {
          if (sentOf.has(b)) continue;
          const o = matched(b, later.filter((x) => ![...sentOf.values()].includes(x)), () => loose && !there(b));
          if (o) sentOf.set(b, o);
        }
      const waits = free.filter((o) => asked.has(o.id!));
      const first = [...new Set([...sentOf.values(), ...later, ...free.filter((o) => !asked.has(o.id!)), ...waits])];
      const news = inc.filter(added);
      for (const f of news) {
        const b = f.eid ? sentFacts.find((x) => numberOf(x) === f.eid && kindOf(x.kind) === kindOf(f.kind)) : undefined;
        if (!b) continue;
        beenOf.set(f, b);
        if (factKey(b) === factKey(f)) givenAs.set(f, b);
        const o = sentOf.get(b);
        if (!o) continue;
        taken.add(o);
        if (factKey(o) === factKey(f)) ownOf.set(f, o);
      }
      for (const loose of [false, true])
        for (const f of news) {
          if (!givenAs.has(f) && !f.eid) {
            const b = matched(f, sentFacts.filter((x) => !numberOf(x) && ![...givenAs.values()].includes(x)), () => loose);
            if (b) givenAs.set(f, b);
          }
          if (ownOf.has(f)) continue;
          const o = matched(f, first.filter((x) => !taken.has(x)), (x) => loose && later.includes(x) && !there(f));
          if (o) {
            ownOf.set(f, o);
            taken.add(o);
          }
        }
      // what is left is asked of the research as the edits of this very send leave it: one it has then says the same —
      // under its own number in the window, as another window made it, of the two people joined in the app into one —
      // is that one (`same`); one it had till this send makes it say another thing is new (`renewed`), was it sent
      // with an earlier send or not (1223 I1–I4)
      // (an edit of an earlier send that waits for the person's answer is one of the window as well)
      const moved = new Set([...twins.values()].map((x) => x.mine));
      // (…and so is one of what the user added: the file's fact of the asked day is that one)
      const waited = (f: SFact) => free.some((o) => o.id && openConflict(tree, owner.person ?? owner.family, f, o.id) && tree.list<Conflict>("conflict").some((c) => c.state === "open" && !c.retracted && c.edit?.event === o.id));
      for (const [f, x] of stood) if (openConflict(tree, owner.person ?? owner.family, f, x.mine.id)) moved.add(x.mine);
      for (const f of news) {
        if (ownOf.has(f)) continue;
        const alike = our.filter((o) => factKey(o) === factKey(f) && sameNamed(o, f) && sameDetails(f, o) && saysNoMore(f, o));
        const o = alike.find((x) => !moved.has(x));
        if (o) {
          ownOf.set(f, o);
          same.set(f, o);
        } else if (givenAs.has(f) && our.some((x) => moved.has(x) && factKey(x) === factKey(f)) && !waited(f)) renewed.add(f);
      }
    }
    const take = (f: SFact, o: SFact | undefined) => {
      if (!o || !added(f)) return;
      ownOf.set(f, o);
      taken.add(o);
    };
    /** What an earlier send of the window added that the file says otherwise now, or no more: what `f` may be an edit of. */
    const sentLeft = (f: SFact) =>
      f.eid ? [beenOf.get(f)].filter((b) => !!b && !givenAs.has(f)).map((b) => b!) : sentFacts.filter((b) => !numberOf(b) && ![...givenAs.values()].includes(b) && !taken.has(sentOf.get(b)!));
    /** Can the fact as the app was given it be this one of the research's: not one of another's number. */
    const mayBe = (b: SFact, o: SFact) => !numberOf(b) || numberOf(b) === o.id || !our.some((x) => x.id === numberOf(b));
    /**
     * What the user's edit only added to a record's fact (`addsTo`: a place, a day of its year), taken back in the app:
     * the fact as the research gave it (`_STROM_HEAD`), the last send with the addition, and the fact cites a send for it.
     * The record never said it — nothing to ask (1223 H6).
     */
    const additionBack = (f: SFact, o: SFact): boolean => {
      if (!twins.has(f) || !base || !incoming.head || mirror || !citesSend(eventById(tree, o.id, owner.person ?? owner.family)?.citations)) return false;
      if (!headAt) headAt = raised(timed("given", () => snapshotAt(tree, incoming.head!)));
      const then = (owner.person ? headAt?.persons.get(owner.person)?.facts : headAt?.families.find((x) => (x.id ?? x.xref) === owner.family)?.facts)?.find((x) => numberOf(x) === o.id);
      return !!then && factKey(then) === factKey(f) && addsTo(then, o);
    };
    const incKeys = new Set(inc.filter((f) => !twins.has(f)).map(factKey));
    const used = new Set<string>();
    const partsOf = (facts: SFact[] | undefined) => (facts ?? []).flatMap((fact) => (fact.parts ?? []).map((part) => ({ fact, part })));
    const [ourParts, baseParts, incParts] = [partsOf(our), partsOf(was), partsOf(inc)];
    /**
     * The note of someone the file names at the research's fact (`o`) in the role the research gives them ("soused,
     * kovář"): the user's edit of it in the app. One the research has none of is added; one changed since the app was
     * given it corrects the research's — unless the research changed it since too (then picked); without what the app
     * was given, picked. A note the file no longer gives takes nothing away; a note whose words give the role (a midwife
     * the user called "porodní bába") changed into another role is no edit of a note (the role read from it differs).
     */
    const partNoteDiff = (f: SFact, o: SFact | undefined, p: SPart) => {
      if (!partNotes || !o?.id) return;
      const mine = (o.parts ?? []).find((x) => x.role === p.role && sameWho(p, incoming, x, ours));
      if (!p.note) {
        // the note given the app, the research's as it was then, that the file has nowhere of the owner: taken off in the
        // app (spec 195) — said, never in silence
        const given = mine?.note && was && !partial ? givenOf(o)?.parts?.find((x) => x.role === p.role && sameWho(p, incoming, x, base!)) : undefined;
        // as the app was given it: taken off (spec 195 K4.1); changed by the research since: only said
        const there = noteLine(theirSaid);
        if (given?.note && !stillSaid(there, noteLine(given.note)) && !stillSaid(there, noteLine(mine!.note!))) {
          if (noteLine(given.note) === noteLine(mine!.note!)) push({ kind: "fact.part.note", action: "correct", ...owner, fact: f, was: o, part: { ...p }, wasPart: mine!, gone: true });
          else push({ kind: "fact.part.note", action: "report", code: "gone", ...owner, fact: f, was: o, part: { ...p }, wasPart: mine! });
        }
        return;
      }
      if (!mine || noteLine(mine.note ?? "") === noteLine(p.note)) return;
      const given = was ? givenOf(o)?.parts?.find((x) => x.role === p.role && sameWho(p, incoming, x, base!)) : undefined;
      if (given && noteLine(given.note ?? "") === noteLine(p.note)) return;
      // the beginning alone of the research's note: a tree the app kept since its 3.28.0 sends a longer note cut short
      // still, or the user cut it — never taken (nothing guessed), the person asked once (core/shorternote.ts)
      if (cutShort(p.note, mine.note)) {
        const asked = { ...p, note: sentNote(p.note) };
        const ask = shorterOf({ was: o, part: asked, wasPart: mine });
        if (ask && !shorterAsked(tree, ask)) push({ kind: "fact.part.note", action: "report", code: "note.shorter", ...owner, fact: f, was: o, part: asked, wasPart: mine });
        else if (ask) {
          // asked by an earlier send: not asked again — said while it waits for the person's answer
          const open = shorterWaiting(tree, ask);
          if (open) waiting.add(open);
        }
        return;
      }
      // …or of what the app was given, the research's changed since: the app's cut, never an edit
      if (cutShort(p.note, given?.note)) return;
      const action: ChangeAction = !mine.note ? "add" : !given || noteLine(given.note ?? "") !== noteLine(mine.note) ? "pick" : "correct";
      push({ kind: "fact.part.note", action, ...owner, fact: f, was: o, part: { ...p, note: noteLine(p.note) }, wasPart: mine });
    };
    /** Who the file names at a fact the research has (`o`): one more is added, another role a change, as a fact's. */
    const partsDiff = (f: SFact, o: SFact | undefined, sure = true) => {
      for (const p of f.parts ?? []) {
        const known = ourParts.find((x) => sameWho(p, incoming, x.part, ours) && sameRole(p, x.part));
        if (known) {
          // a name of the research's the user linked to a person of the tree
          const linked = was && baseParts.some((x) => sameWho(p, incoming, x.part, base!) && x.part.person);
          if (p.person && !known.part.person && known.fact.id && !linked) push({ kind: "fact.part", action: "add", ...owner, fact: f, was: known.fact, part: p, wasPart: known.part });
          if (sure) partNoteDiff(f, o, p);
          continue;
        }
        if (was && baseParts.some((x) => sameWho(p, incoming, x.part, base!) && sameRole(p, x.part))) continue; // as given: the research changed it since
        if (!o?.id) continue;
        const other = ourParts.find((x) => x.fact.id === o.id && sameWho(p, incoming, x.part, ours));
        if (other) {
          // the same person in another role: the user's edit when the research gave it so
          const given = was?.length && baseParts.some((x) => sameWho(x.part, base!, other.part, ours) && x.part.role === other.part.role);
          const action = !given ? "pick" : recordBacked(tree, eventById(tree, o.id, owner.person ?? owner.family)) ? over(sawFact(owner.person ?? owner.family, o)) : "correct";
          if (action !== "conflict" || !openClaim(tree, owner.person ?? owner.family, partText(p, incoming)))
            push({ kind: "fact.part", action, ...owner, fact: f, was: o, part: p, wasPart: other.part });
          continue;
        }
        push({ kind: "fact.part", action: "add", ...owner, fact: f, was: o, part: p });
      }
    };
    /**
     * The user's confirmation against the scan (spec 065) of a fact the research has as the file has it (`o`): given in
     * the app since it was given (without a base: every one), or taken back there — what the research says already is
     * no news, what it changed since is the research's (its value changed in the app: never here, the mark is dropped).
     * Taken back only where the file's fact carries this fact's ID (`2 _STROM_EID`, the app saw its state): a copy of an
     * older app sent by a newer one has none, and never loses a confirmation (the app's "Dotazy 2", 4).
     */
    const confirmDiff = (f: SFact, o: SFact) => {
      const on = f.confirmed !== undefined;
      if (!readsConfirmed || !o.id || on === (o.confirmed !== undefined)) return;
      if (!on && f.eid !== o.id) return;
      const given = was?.find((b) => factKey(b) === factKey(o) && mayBe(b, o));
      if (was && on === (given?.confirmed !== undefined)) return;
      if (!was && !on) return;
      push({ kind: "fact.confirm", action: "user", ...owner, fact: f, was: o, confirm: { on, day: f.confirmed ?? "" } });
    };
    /**
     * The Strom app's marks of the research's fact as the file has it (`o`, spec 085): one the research's fact lacks is
     * added; of an app that decides who shares an event, one it changed or took off since it was given is the user's
     * (without what it was given: nothing — an older copy, another program may never have had it).
     */
    const shareDiff = (f: SFact, o: SFact) => {
      if (!o.id) return;
      for (const shared of ["share", "roleAt"] as const) {
        if (shared === "share" && owner.family) continue;
        const [mine, theirs] = [markKey(o, shared), markKey(f, shared)];
        if (mine === theirs) continue;
        if (!mine) {
          push({ kind: "fact.share", action: "add", ...owner, fact: f, was: o, shared });
          continue;
        }
        if (!decidesShares || !was) continue;
        const given = was.find((b) => factKey(b) === factKey(o) && mayBe(b, o));
        const gave = given ? markKey(given, shared) : "";
        // as it was given: the research changed it since; taken off: only the one it was given
        if (theirs ? gave === theirs : gave !== mine) continue;
        push({ kind: "fact.share", action: "user", ...owner, fact: f, was: o, shared });
      }
    };
    /** The fact as the app was given it (`o` the research's). */
    const givenOf = (o: SFact) => (o.id ? was?.find((b) => numberOf(b) === o.id && factKey(b) === factKey(o)) : undefined) ?? was?.find((b) => factKey(b) === factKey(o) && mayBe(b, o));
    /** What the fact's note says (an occupation's, its first line the value: what follows it, 1223 G4). */
    const noteOf = (f: SFact | undefined) => f?.note ?? f?.remark;
    /**
     * The note of the research's fact as the file has it (`o`): the user's edit of it in the app. Compared as the app
     * was given it — the words strom says there besides the fact's own note (its status, a quote: the export's), and a
     * line the research took off since, are none of the user's; the lines strom wrote into the note itself (where a
     * date or a source of another tree was) stay whatever the app did with them. A file that gives no note takes
     * nothing away (the app keeps a birth's or a marriage's note in the person's or the couple's). One the research
     * has none of is added; changed since the app was given it, it corrects the research's (the earlier kept in the
     * note's history) — unless the research changed it since too (then picked); without what the app was given, picked.
     */
    const noteDiff = (f: SFact, o: SFact) => {
      if (!o.id) return;
      const e = eventById(tree, o.id, owner.person ?? owner.family);
      if (!e || e.retracted) return;
      const linesOf = (t: string | undefined) => (t ? (factNote(t)?.split("\n") ?? []) : []);
      // the research's own lines as the app was given them, gone from the file's note and from all it says of the owner
      // (the app keeps a birth's or a marriage's note in the person's or the couple's — there it is still): taken off in
      // the app (spec 195), said. An event the app shares among people has one note there: never of a copy.
      const gone = () => {
        if (!was || partial || o.share) return;
        const given = linesOf(noteOf(givenOf(o)));
        const own = linesOf(e.note).filter((l) => !STROM_NOTE_LINE.test(l) && !exportSays(l));
        const theirs = linesOf(noteOf(f));
        // (the note of another event of the kind, each under its own number, is that one's: a note moved to it is off here)
        const others = f.eid === o.id ? inc.filter((x) => x !== f && !!x.eid && x.eid !== o.id && !!noteOf(x) && kindOf(x.kind) === kindOf(f.kind)) : [];
        const there = others.reduce((t, x) => t.replace(noteLine(noteOf(x)!), () => ""), noteLine(theirSaid));
        const off = (l: string) => !theirs.includes(l) && !stillSaid(there, l);
        const givenOwn = given.filter((l) => !STROM_NOTE_LINE.test(l) && !exportSays(l));
        if (!own.length || !own.some(off)) return;
        // as the app was given it: the lines taken off it (none left: the note off), its text before in its history
        // (spec 195 K4.1); changed by the research since (its text then among its edits, gone from the file): only said
        if (own.every((l) => given.includes(l))) {
          const next = (e.note ?? "").split(/\r?\n/).map(noteLine).filter((l) => l && !(own.includes(l) && off(l)));
          push({ kind: "fact.note", action: "correct", ...owner, fact: f, was: o, text: next.join("\n"), noteWas: e.note ?? "", gone: true });
        } else if (givenOwn.length && givenOwn.every(off) && (e.noteEdits ?? []).some((x) => linesOf(x.text).some((l) => givenOwn.includes(l))))
          push({ kind: "fact.note", action: "report", code: "gone", ...owner, fact: f, was: o, text: "", noteWas: e.note ?? "" });
      };
      if (!noteOf(f)) return gone();
      const own = linesOf(e.note);
      const exported = linesOf(noteOf(o));
      const given = was ? linesOf(noteOf(givenOf(o))) : undefined;
      // written behind a line strom says there (the fact's status, the record's words): the user's, that line strom's still
      const stroms = [...exported, ...(given ?? [])].filter((l) => !own.includes(l) && exportSays(l));
      const theirs = linesOf(noteOf(f)).flatMap((l) => {
        const line = stroms.includes(l) || own.includes(l) ? undefined : stroms.find((x) => behindLine(l, [x]) !== undefined && l.startsWith(x));
        return line ? [line, behindLine(l, [line])!] : [l];
      });
      const same = (a: string[], b: string[]) => a.join("\n") === b.join("\n");
      if (same(theirs, exported) || (given && same(theirs, given))) return;
      // an event the app shares among people (spec 085) has one note there: what another copy of it in the research
      // says (as it is, as the app was given it) is none of the user's — one edit of the user's, never one per copy
      const copies = o.share ? [ours, ...(base ? [base] : [])].flatMap((s) => [...s.persons.values()].flatMap((x) => x.facts.filter((y) => y.share?.id === o.share!.id && y.id !== o.id).flatMap((y) => linesOf(y.note)))) : [];
      if (copies.length && theirs.every((l) => copies.includes(l) || exported.includes(l) || given?.includes(l))) return;
      const strom = new Set([...exported, ...(given ?? []), ...copies].filter((l) => !own.includes(l)));
      const users = theirs.filter((l) => !strom.has(l) && (own.includes(l) || !exportSays(l)));
      if (!users.length) return gone();
      const raw = (e.note ?? "").split(/\r?\n/).map(noteLine).filter(Boolean);
      const kept = raw.filter((l) => (detailLine(l) || STROM_NOTE_LINE.test(l)) && !users.includes(l));
      // an occupation's note the app was given with the person's (its own place there is new): what is written is added to it
      const beside = VALUE_KINDS.has(kindOf(o.kind)) && own.length > 0 && !!given && !given.length;
      const next = beside ? [...raw, ...users.filter((l) => !raw.includes(l))] : [...kept, ...users];
      if (same(next, raw)) return;
      const action: ChangeAction = !own.length || beside ? "add" : !given || own.some((l) => !given.includes(l)) ? "pick" : "correct";
      push({ kind: "fact.note", action, ...owner, fact: f, was: o, text: next.join("\n"), noteWas: e.note ?? "" });
    };
    /**
     * The note of a fact changed in the app together with what the fact says (an event's words rewritten, and the note
     * beside them): the fact stays the research's own, so its note is a change of its own. A fact of the user's in its
     * place has their note with it.
     */
    const noteToo = (f: SFact, o: SFact, action: ChangeAction): void => {
      if (action !== "user" && !!f.eid && f.eid === o.id && was) noteDiff(f, o);
    };
    /**
     * The user's main citation of the research's fact as the file has it (`o`, spec 095 K2.2): one the file marks that
     * the fact has not (nor was it given so — the research's choice since stays) is the user's choice; none marked where
     * the research gave one the file still cites, the user's cancel. Only of an app that reads the main citation.
     */
    const mainDiff = (f: SFact, o: SFact) => {
      const e = readsMain && o.id ? eventById(tree, o.id, owner.person ?? owner.family) : undefined;
      if (!e || e.retracted) return;
      const mine = e.citations.find((c) => c.main)?.source;
      const given = givenOf(o)?.cites?.find((c) => c.main)?.source;
      const theirs = (f.cites ?? []).find((c) => c.main);
      if (theirs) {
        const id = sources.get(theirs.source);
        if ((id ?? theirs.source) === mine || (id ?? theirs.source) === given) return;
        push({ kind: "fact.main", action: "user", ...owner, fact: f, was: o, source: theirs.source, ...(id ? { sourceId: id } : {}), cites: [theirs] });
        return;
      }
      if (!mine || !was || given !== mine) return;
      const still = (f.cites ?? []).find((c) => (sources.get(c.source) ?? c.source) === mine);
      if (still) push({ kind: "fact.main", action: "user", mainOff: true, ...owner, fact: f, was: o, source: still.source, sourceId: mine, cites: [still] });
    };
    /** The sources a send of two people joined gave the fact, theirs again in this file (`f`), the two apart. */
    const joinedCites = (f: SFact, o: SFact): string[] => {
      const e = citedJoined.size && o.id ? eventById(tree, o.id, owner.person ?? owner.family) : undefined;
      const says = (x: SFact, s: string) => !!x.cites?.some((y) => (sources.get(y.source) ?? y.source) === s);
      return [...new Set((e?.citations ?? []).map((c) => c.source))].filter((s) => citedJoined.has(`${o.id} ${s}`) && !says(f, s) && cameWith(owner.person, f, (x) => says(x, s)));
    };
    /**
     * The citations the user removed from the research's fact in the app (spec 095 K3.1): a source the fact cited when
     * the app was given it (`_STROM_HEAD`) and cites still, that the file no longer gives it (nor its couple — the app's
     * one list of a union's sources). Removed only on the word of an app whose file says so (APP_SENDS_UNCITE); a source
     * the file has nowhere any more, or an app that does not say it: only reported, of an app that reads the main citation.
     */
    const unciteDiff = (f: SFact, o: SFact) => {
      if (!incoming.head || !was || partial || !o.id) return;
      const e = eventById(tree, o.id, owner.person ?? owner.family);
      const given = givenOf(o);
      // (none of its day: changed in the app, asked about — its sources of two people joined are told by their sends below)
      if (!e || e.retracted || (!given && !citedJoined.size)) return;
      const had = new Set((given?.cites ?? []).map((c) => c.source));
      // of two people joined, the copy of the fact had its own sources: written to the one fact here, theirs again once
      // the two are apart
      for (const b of was)
        if (given && b !== given && !numberOf(b) && factKey(b) === factKey(o) && sameDetails(b, o))
          for (const c of b.cites ?? []) if (cameWith(owner.person, o, (x) => !!x.cites?.some((y) => (sources.get(y.source) ?? y.source) === c.source))) had.add(c.source);
      const came = new Set(joinedCites(f, o).filter((s) => !had.has(s)));
      for (const s of came) had.add(s);
      if (!had.size) return;
      // a couple made anew by hand after its deletion, the fact without the research's number: its sources were never
      // there to be taken off — the fact comes back with them
      if (owner.family && !(f.eid ?? f.id) && opts.restored?.get(owner.family)?.[o.id]) return;
      // (one that a further copy of the fact cites — of two people joined in the app, each with it, the research with one:
      // the two are one here, nothing was taken off it)
      const copies = inc.filter((x) => x !== f && !alive(x.eid) && factKey(x) === factKey(f) && sameDetails(x, f));
      const further = our.filter((x) => factKey(x) === factKey(o) && sameDetails(x, o)).length <= copies.length ? copies : [];
      const here = new Set([...[f, ...further].flatMap((x) => x.cites ?? []), ...(owner.family ? (famCites ?? []) : [])].map((c) => sources.get(c.source) ?? c.source));
      for (const id of had) {
        // a source the file says the person deleted: said once, as its own line (spec 117 K1.4)
        if (here.has(id) || !e.citations.some((c) => c.source === id) || namedDeleted.has(id)) continue;
        const code: NotWrittenCode | undefined = !inFile.has(id) ? "cite.sourceRemoved" : !sendsUncite ? "cite.olderApp" : undefined;
        if (code) {
          if (readsMain) push({ kind: "fact.uncite", action: "report", code, ...owner, fact: f, was: o, sourceId: id });
          continue;
        }
        let locators = locatorsAt(tree, incoming.head, owner.person ?? owner.family, o.id, id);
        // cited there since the state the app was given: by this very window (its own send, nothing loaded since) all of
        // it goes; by another one's this never had — it stays, said
        if (locators && !locators.length) {
          const then = owner.person ? loaded()?.persons.get(owner.person)?.facts : loaded()?.families.find((x) => x.xref === owner.family)?.facts;
          if (!came.has(id) && !then?.some((x) => (numberOf(x) === o.id || (!numberOf(x) && factKey(x) === factKey(o))) && x.cites?.some((c) => c.source === id))) {
            push({ kind: "fact.uncite", action: "report", kept: true, code: "sentSince", ...owner, fact: f, was: o, sourceId: id });
            continue;
          }
          locators = undefined;
        }
        push({ kind: "fact.uncite", action: "user", ...owner, fact: f, was: o, sourceId: id, ...(locators ? { locators } : {}) });
      }
    };
    /**
     * The user's changes in the app of a fact the research took back since it gave it (`strom event retract`; spec 095
     * K3.4, found with the app's 3.29.0-beta.1): nothing is written on it, each said with its code, never in silence — a
     * citation removed (of an app whose file says it), one added, the main one chosen, a note, a detail, a confirmation.
     * The fact is not in the tree the app loads next, so nothing of it comes back.
     */
    const retractedDiff = (f: SFact, given: SFact) => {
      const said = (kind: ChangeKind, more: Partial<Change> = {}) => {
        const { cites: _c, ...bare } = f;
        push({ kind, action: "report", code: "event.retracted", ...owner, fact: bare, was: given, ...more });
      };
      const id = (c: SCite) => sources.get(c.source) ?? c.source;
      const here = new Set([...(f.cites ?? []), ...(owner.family ? (famCites ?? []) : [])].map(id));
      const had = new Set((given.cites ?? []).map((c) => c.source));
      if (incoming.head && !partial && sendsUncite) for (const s of had) if (!here.has(s)) said("fact.uncite", { sourceId: s });
      const fresh = (f.cites ?? []).filter((c) => !had.has(id(c)));
      if (fresh.length) push({ kind: "fact.cite", action: "report", code: "event.retracted", ...owner, fact: { ...f, cites: fresh }, was: given });
      const main = readsMain ? (f.cites ?? []).find((c) => c.main) : undefined;
      if (main && id(main) !== (given.cites ?? []).find((c) => c.main)?.source) said("fact.main", { source: main.source, sourceId: id(main), cites: [main] });
      const note = (t: string | undefined) => (t ? (factNote(t) ?? "") : "");
      if (f.note && note(f.note) !== note(given.note)) said("fact.note");
      const [fd, gd] = [detailsOf(f), detailsOf(given)];
      if (Object.keys(fd).some((d) => exact(fd[d]) !== exact(gd[d]))) said("fact.detail");
      if (f.confirmed !== undefined && given.confirmed === undefined) said("fact.confirm", { confirm: { on: true, day: f.confirmed } });
    };
    /**
     * The fact of this key as the app was given it, which the research took back since. A base that is the copy of an
     * earlier send (_STROM_SINCE) carries no IDs of facts: the ID is the research's at _STROM_HEAD, by the same key.
     */
    const retractedGiven = (k: string, among = was) => {
      for (const b of among ?? []) {
        if (factKey(b) !== k) continue;
        const id = b.id ?? (incoming.head ? givenFactsOf(owner)?.find((g) => factKey(g) === k && !!g.id)?.id : undefined);
        if (id && !our.some((o) => o.id === id) && eventById(tree, id, owner.person ?? owner.family)?.retracted) return { ...b, id };
      }
      return undefined;
    };
    /**
     * The case alone of the place or the value of the research's fact as the file has it (`o`) the user changed in the app
     * ("děčín" → "Děčín", K1215): the facts pair regardless of case (factKey), so the edit is found here — only against
     * what the app was given (the research's text as given, the file's another; without a base nothing: an older copy,
     * another program), never where the research changed it since. Written as another edit of the app's (a lead
     * corrected, a record's fact as edits say), only the text: its ID, citations, status and origin kept.
     */
    const caseDiff = (f: SFact, o: SFact) => {
      if (!was || !o.id) return;
      const given = givenOf(o);
      if (!given) return;
      const parts = (["place", "value"] as const).filter((k) => cased(f[k]) !== cased(o[k]) && exact(f[k]) === exact(o[k]) && cased(o[k]) === cased(given[k]) && !!cased(f[k]));
      if (!parts.length) return;
      const e = eventById(tree, o.id, owner.person ?? owner.family);
      if (!e || e.retracted) return;
      const action = recordBacked(tree, e) ? over(sawFact(owner.person ?? owner.family, o)) : "correct";
      if (waits(action) && openConflict(tree, owner.person ?? owner.family, f, numbersFacts ? o.id : undefined, action === "user")) return;
      push({ kind: "fact.changed", action, ...owner, fact: f, was: o, cased: [...parts] });
    };
    /**
     * Of a fact there is one of (a birth, a death, a couple's wedding), another the research wrote beside it since the app
     * was given it: the value the research says now, which the app never loaded — the person decides (B091).
     */
    const writtenBeside = (mine: SFact, f: SFact): SFact | undefined =>
      was && ONE.has(kindOf(mine.kind))
        ? our.find((o) => o !== mine && o.id !== mine.id && kindOf(o.kind) === kindOf(mine.kind) && factKey(o) !== factKey(f) && !was.some((b) => (!!o.id && numberOf(b) === o.id) || factKey(b) === factKey(o)))
        : undefined;
    /** What the file says of a fact in its fields of words. */
    const linesIn = (f: SFact): string[] => [f.label, f.note, f.remark, f.house, f.value, f.place].flatMap((x) => (x ?? "").split("\n")).map(noteLine).filter(Boolean);
    /** The words of a part gone, whole in another field of the same fact: the app's other shape of it, nothing taken off. */
    const movedWhole = (f: SFact, words: string): boolean => linesIn(f).some((l) => exact(l) === exact(words));
    /**
     * Whether a part of a fact the file no longer has (`words`) is one the person took off, for certain: the file is of an
     * app that writes all of a fact, its words are in nothing else the fact says there, and other facts of the kind have kept
     * theirs (gone from every one: the app has no place for it — the words of an event it was given in its note it has).
     * Else the person is asked.
     */
    const takenOffSure = (f: SFact, k: "date" | "place" | "value", words: string): boolean => writesWhole && ((k === "value" && hadWordsOf.has(f.eid)) || !lostAll(kindOf(f.kind), k)) && !linesIn(f).some((l) => stillSaid(l, noteLine(words)));
    // the facts of a main citation the research has not as the file has them (spec 095 K3.4): said, unless one comes new
    const mainsOff: SFact[] = [];
    for (const f of inc) {
      const k = factKey(f);
      const twin = twins.get(f);
      const stands = stood.get(f);
      // one the user added in the app (no number, in a file of numbers): only what is its own of the research's
      const plain = added(f);
      const gives = plain ? [givenAs.get(f)].filter((b) => !!b) : was;
      if (plain ? ownOf.has(f) : ourKeys.has(k) && !twin && !stands) {
        // the research has it: what the file says of it besides (its cause, age, house) may be the user's — paired
        // with the same details first (one lived in several houses of a place: each its own fact)
        const mates = plain ? [ownOf.get(f)!] : our.filter((x) => factKey(x) === k);
        // the research's fact it is: by the ID the app was given (`2 _STROM_EID`), else the one of the same details,
        // then of the same name (two events of one day and one source, told apart by their names only — 1115 B1)
        const byId = f.eid ? mates.find((x) => x.id?.toUpperCase() === f.eid) : undefined;
        const alike = mates.filter((x) => sameDetails(f, x));
        const named = (alike.length ? alike : mates).filter((x) => fold(x.label) === fold(f.label));
        const paired = byId ?? (named.length === 1 ? named[0]! : (alike[0] ?? mates[0]!));
        // what the user wrote of one fact (its note, a note of someone it names) only to the one it surely is: never
        // guessed among facts alike (the note of one would correct its twin's)
        const sure = !!byId || mates.length === 1 || alike.length === 1 || named.length === 1;
        partsDiff(f, paired, sure);
        // one the window has under its number too, or another window made it so: this copy of it takes nothing off it
        if (same.has(f)) {
          const cites = newCites(tree, f, [paired], was?.filter((x) => factKey(x) === k && mayBe(x, paired)) ?? [], sources, owner);
          if (cites.length) push({ kind: "fact.cite", action: "add", ...owner, fact: { ...f, cites }, was: paired, reads: cites.some((c) => reads(c.source)) });
          continue;
        }
        confirmDiff(f, paired);
        importDiff(owner, f, paired);
        shareDiff(f, paired);
        if (sure) noteDiff(f, paired);
        // facts alike (two events of a year, told apart by their names only) pair loosely: a source any of them cites is no news
        // (by its number: only what that very fact cites, or did when given)
        const own = byId && was?.find((x) => numberOf(x) === byId.id);
        const fresh = newCites(tree, f, own ? [byId] : mates, own ? [own] : (was?.filter((x) => factKey(x) === k && (!plain || mayBe(x, paired))) ?? []), sources, owner);
        if (fresh.length) push({ kind: "fact.cite", action: "add", ...owner, fact: { ...f, cites: fresh }, was: paired, reads: fresh.some((c) => reads(c.source)) });
        mainDiff(f, paired);
        // (deleted and written anew without its number: its sources were not taken off it, they come back with it)
        const anew = plain && !!paired.id && !!was?.some((b) => numberOf(b) === paired.id);
        if (!anew) unciteDiff(f, paired);
        if (sure) caseDiff(f, paired);
        // a detail (cause, age, house) the app was given that its fact no longer has: deleted there
        const lost = !mirror && sure && paired.id && !anew ? detailsLost(f, paired, givenOf(paired)) : [];
        if (lost.length) push({ kind: "fact.detail", action: "report", ...owner, fact: f, was: paired, gone: true, text: lost.join(" ") });
        // (by its number: against that very fact, not one alike in another house)
        const alikeGiven = plain ? was?.filter((x) => mayBe(x, paired)) : was;
        if (own ? sameDetails(f, byId) || (factKey(own) === k && sameDetails(f, own)) : mates.some((x) => sameDetails(f, x)) || alikeGiven?.some((x) => factKey(x) === k && sameDetails(f, x))) continue;
        const o = own ? byId : plain ? paired : (mates.find((x) => !inc.some((i) => factKey(i) === k && sameDetails(i, x))) ?? mates[0]!);
        const b = own ? (factKey(own) === k ? own : undefined) : was?.find((x) => factKey(x) === k && mayBe(x, o));
        const [fd, od, bd] = [detailsOf(f), detailsOf(o), b ? detailsOf(b) : undefined];
        const changed = Object.keys(fd).filter((d) => exact(fd[d]) !== exact(od[d]) && !(bd && exact(fd[d]) === exact(bd[d])));
        if (changed.length) {
          const added = changed.every((d) => !od[d]);
          const action = added ? "add" : !was ? "pick" : recordBacked(tree, eventById(tree, o.id, owner.person ?? owner.family)) ? (mirror || (bd && changed.every((d) => exact(od[d]) === exact(bd[d])) && sawFact(owner.person ?? owner.family, o)) ? "user" : "conflict") : "correct";
          if (!waits(action) || !openConflict(tree, owner.person ?? owner.family, f, numbersFacts ? o.id : undefined, action === "user")) push({ kind: "fact.detail", action, ...owner, fact: f, was: o });
        }
        continue;
      }
      const marked = readsMain ? (f.cites ?? []).find((c) => c.main) : undefined;
      if (marked && !retractedGiven(k, gives) && gives?.find((b) => factKey(b) === k)?.cites?.find((c) => c.main)?.source !== (sources.get(marked.source) ?? marked.source)) mainsOff.push(f);
      if (renewed.has(f)) {
        push({ kind: "fact.new", action: "add", ...owner, fact: f, ...((f.cites ?? []).some((c) => reads(c.source)) ? { reads: true } : {}) });
        continue;
      }
      const pair = twin ?? stands;
      const left = plain ? sentLeft(f) : [];
      const less = pair ? (knowsMore(pair.mine, f) ? pair.mine : undefined) : plain ? (givenAs.has(f) ? undefined : left.map((b) => sentOf.get(b)).find((o) => !!o && knowsMore(o, f))) : (our.find((o) => knowsMore(o, f) && !incKeys.has(factKey(o)) && !used.has(factKey(o))) ?? our.find((o) => knowsMore(o, f)));
      if (less) {
        // the file knows less of it (the date lost on the way) — or, against what the app was given, the user took a
        // part of it off, the fact itself kept (B-1, found with the app's 3.11.0-beta.2: a proven death's date taken off,
        // "not written 1", no conflict): its date, place or value as given, the research's still. A record's fact: the
        // user's to decide (empty where nothing is left); a lead corrected. Without a base nothing is taken off (an
        // older copy, another program: what it lacks it may never have had)
        partsDiff(f, less);
        shareDiff(f, less);
        const given = twin ? twin.given : less.id && !stands && !used.has(factKey(less)) ? ((plain ? left : was)?.find((b) => factKey(b) === factKey(less) && mayBe(b, less)) ??
          // (the research changed it since: by its number, never taken for a deletion of the whole of it — B091)
          (plain ? left : was)?.find((b) => numberOf(b) === less.id && !incKeys.has(factKey(b)) && !used.has(factKey(b)) && knowsMore(b, f))) : undefined;
        take(f, less);
        const off = given ? (["date", "place", "value"] as const).filter((k) => !!exact(given[k]) && !!exact(less[k]) && !exact(f[k]) && !movedWhole(f, less[k]!)) : [];
        if (off.length) {
          const back = additionBack(f, less);
          if (!twin) for (const x of [less, given!]) used.add(factKey(x));
          // (another than it was given — an edit of it asked about, the research's own since: the user's to decide)
          // …only something else of it changed since (the date): what was taken off is as they saw it, and goes
          const seen = sawFact(owner.person ?? owner.family, { ...less, ...given });
          const other = (factKey(given!) !== factKey(less) && !(seen && off.every((k) => exact(given![k]) === exact(less[k])))) || !!writtenBeside(less, f);
          const action = other ? "conflict" : recordBacked(tree, eventById(tree, less.id, owner.person ?? owner.family)) && !back ? over(seen && off.every((k) => takenOffSure(f, k, less[k]!))) : "correct";
          if (!waits(action) || !openConflict(tree, owner.person ?? owner.family, f, numbersFacts ? less.id : undefined, action === "user")) push({ kind: "fact.changed", action, ...owner, fact: f, was: less, off, ...(back ? { added: back } : {}) }), noteToo(f, less, action);
        }
        continue;
      }
      if (was && (stands || (plain ? givenAs.has(f) : baseKeys.has(k) && !twin))) {
        // as it was given: the research took it back since — what the user changed of it is said, nothing written
        const gave = retractedGiven(k, gives);
        if (gave) {
          retractedDiff(f, gave);
          continue;
        }
        // as it was given: the research changed it since — a later send of this tree of the app too, one this copy never
        // had (or the user set it back): kept, said
        const owned = owner.person ?? owner.family;
        // confirmed in the app since as it was given, the research changed or withdrew it meanwhile: only said
        if (f.confirmed !== undefined && was.find((b) => factKey(b) === k)?.confirmed === undefined)
          push({ kind: "fact.confirm", action: "report", code: "confirm.changed", ...owner, fact: f, confirm: { on: true, day: f.confirmed } });
        const sent = sentSince && owned ? (stands ? [stands.mine] : plain ? free.filter((o) => !taken.has(o)) : our).find((o) => kindOf(o.kind) === kindOf(f.kind) && !incKeys.has(factKey(o)) && !used.has(factKey(o)) && sentSince.has(`${owned}|${factKey(o)}`)) : undefined;
        if (sent) {
          take(f, sent);
          used.add(factKey(sent));
          // set back to what an earlier send wrote (a copy kept from before, or the user's word: the same file), or
          // given a source of the user's since (found on Mac: a citation lost with the value kept): the user decides
          const asked = setBefore?.has(`${owned}|${k}`) ? "setBack" : newCites(tree, f, [sent], was.filter((b) => factKey(b) === k), sources, owner).length ? "cited" : undefined;
          if (!asked) push({ kind: "fact.changed", action: "report", kept: true, code: "sentSince", ...owner, fact: f, was: sent });
          else if (!openConflict(tree, owned, f, numbersFacts ? sent.id : undefined)) push({ kind: "fact.changed", action: "conflict", asked, ...owner, fact: f, was: sent });
          continue;
        }
        const given = stands?.given ?? gives!.find((b) => factKey(b) === k);
        const now = stands?.mine ?? our.find((o) => !!o.id && o.id === given?.id);
        // the research changed it since, the user gave it a source of theirs meanwhile: never lost with it, the user decides
        if (now && newCites(tree, f, [now], [given!], sources, owner).length) {
          if (owned && !openConflict(tree, owned, f, numbersFacts ? now.id : undefined)) push({ kind: "fact.changed", action: "conflict", asked: "cited", ...owner, fact: f, was: now });
          continue;
        }
        partsDiff(f, now);
        continue;
      }
      const kind = kindOf(f.kind);
      // an edit of a fact there is one of: what it was; of a fact there may be more of (an occupation, a residence):
      // the one of its kind the file no longer has, as it was given — the only one, else the one it shares most with
      const before = twin ? twin.given : plain && beenOf.has(f) ? beenOf.get(f) : ONE.has(kind) ? (was ?? our).find((b) => kindOf(b.kind) === kind && !claimed.has(b) && !incKeys.has(factKey(b)) && !used.has(factKey(b))) : was ? (plain ? editOf(f, left.filter((b) => sentOf.has(b)), inc.filter((x) => added(x) && !ownOf.has(x)), left.map((b) => sentOf.get(b)!).filter(Boolean)) : editOf(f, was.filter((b) => !claimed.has(b)), inc.filter((x) => !twins.has(x) && !stood.has(x)), our)) : undefined;
      if (before && !twin) used.add(factKey(before));
      const mine = twin ? (factKey(twin.given) === factKey(twin.mine) ? twin.mine : undefined) : before ? ((plain ? sentOf.get(before) : undefined) ?? (plain ? free : our).find((o) => kindOf(o.kind) === kind && (was ? factKey(o) === factKey(before) && (!plain || (!taken.has(o) && mayBe(before, o))) : true))) : undefined;
      take(f, mine);
      // an edit of a fact of a kind there may be more of, whose value the research changed since it was given (a send
      // taken back put its own back): the one the research has in its place, the user's to decide — never a fact beside
      // it (found on Mac: two occupations after an undo, the app showing one)
      if (isOurs && !before && was) {
        const lost = (plain ? left : was).some((b) => kindOf(b.kind) === kind && !incKeys.has(factKey(b)) && !our.some((o) => factKey(o) === factKey(b)));
        const instead = (plain ? free.filter((o) => !taken.has(o) && !was.some((b) => numberOf(b) === o.id)) : our).filter((o) => kindOf(o.kind) === kind && !incKeys.has(factKey(o)) && !used.has(factKey(o)));
        if (lost && instead.length === 1) {
          take(f, instead[0]!);
          used.add(factKey(instead[0]!));
          if (!openConflict(tree, owner.person ?? owner.family, f, numbersFacts ? instead[0]!.id : undefined)) push({ kind: "fact.changed", action: "conflict", ...owner, fact: f, was: instead[0]! });
          continue;
        }
      }
      if (!isOurs || !before) {
        push({ kind: "fact.new", action: "add", ...owner, fact: f, ...((f.cites ?? []).some((c) => reads(c.source)) ? { reads: true } : {}) });
        continue;
      }
      if (!was) {
        push({ kind: "fact.differs", action: "pick", ...owner, fact: f, ...(mine ? { was: mine } : {}) });
        partsDiff(f, mine);
        continue;
      }
      if (!mine) {
        // the research changed or withdrew it since it was given: the user decides
        const now = twin?.mine ?? (plain ? free.filter((o) => !taken.has(o)) : our).find((o) => kindOf(o.kind) === kind);
        take(f, now);
        // …to what the person says as well, only less exact, and nothing it took off: they agree, the more exact is written
        if (now && seesEdits && addsTo(now, f) && (["date", "place", "value"] as const).every((k) => exact(now[k]) === exact(f[k]) || (!exact(now[k]) && !exact((twin?.given ?? before)?.[k])))) {
          push({ kind: "fact.changed", action: recordBacked(tree, eventById(tree, now.id, owner.person ?? owner.family)) ? "refine" : "correct", ...owner, fact: f, was: now });
          partsDiff(f, now);
          continue;
        }
        push({ kind: "fact.changed", action: now ? "conflict" : "add", ...owner, fact: f, ...(now ? { was: now } : {}) });
        continue;
      }
      const e = eventById(tree, mine.id, owner.person ?? owner.family);
      // what only adds to a record's fact (a place where it has none, a day of its year): added to it, citing the
      // user — no conflict where nothing disagrees
      if (recordBacked(tree, e) && addsTo(mine, f)) {
        push({ kind: "fact.changed", action: "refine", ...owner, fact: f, was: mine });
        partsDiff(f, mine);
        noteToo(f, mine, "refine");
        continue;
      }
      const back = recordBacked(tree, e) && additionBack(f, mine);
      const action = recordBacked(tree, e) && !back ? (seesEdits && writtenBeside(mine, f) ? "conflict" : over(sawFact(owner.person ?? owner.family, mine))) : "correct";
      // the user's edit in place of the record's fact takes the people the file names with it
      if (action !== "user") partsDiff(f, mine);
      // asked already: the conflict of this very edit is open
      if (waits(action) && openConflict(tree, owner.person ?? owner.family, f, numbersFacts ? mine.id : undefined, action === "user")) continue;
      push({ kind: "fact.changed", action, ...owner, fact: f, was: mine, ...(back ? { added: back } : {}) });
      noteToo(f, mine, action);
      if (action !== "conflict") for (const s of joinedCites(f, mine)) push({ kind: "fact.uncite", action: "user", ...owner, fact: f, was: mine, sourceId: s });
    }
    for (const f of mainsOff) if (!changes.some((c) => c.kind === "fact.new" && c.fact === f)) push({ kind: "fact.main", action: "report", code: "fact.noMatch", ...owner, fact: f });
    // who the research gave at a fact the file still has, no longer named at it (in no role)
    if (was?.length && !partial) {
      const said = new Set<SPart>();
      for (const b of baseParts) {
        if (incParts.some((x) => sameWho(x.part, incoming, b.part, base!)) || !appHolds(b.fact, !!owner.family)?.parts) continue;
        const mine = ourParts.find((x) => x.fact.id && sameWho(x.part, ours, b.part, base!) && sameRole(x.part, b.part));
        if (!mine || said.has(mine.part) || !inc.some((x) => kindOf(x.kind) === kindOf(mine.fact.kind))) continue;
        // (a person not in the file at all is left out of a fact with them: nothing taken off the fact)
        if (!mirror && b.part.person && !incoming.persons.has(b.part.person)) continue;
        // (a couple made anew by hand after its deletion: who was at its wedding was never there to be taken off)
        if (owner.family && opts.restored?.get(owner.family)?.[mine.fact.id!] && !inc.some((x) => (x.eid ?? x.id) === mine.fact.id)) continue;
        said.add(mine.part);
        push({ kind: "fact.part", action: mirror ? "remove" : "report", ...owner, was: mine.fact, wasPart: mine.part });
      }
    }
    if (was && !partial)
      for (const b of was) {
        // in a file of numbers, gone is what no fact of the file is (one of its number, one paired with it above)
        const counted = numbersFacts && !OF_ITS_OWNER.has(kindOf(b.kind));
        const theirs = counted ? (alive(numberOf(b)) ? our.find((o) => o.id === numberOf(b)) : sentOf.get(b)) : undefined;
        const has = (o: SFact) => taken.has(o) || inc.some((x) => !!x.eid && x.eid === o.id);
        if (!mirror) {
          // …or one the research changed since it was given (the same number, another day or place): asked about; one
          // whose number the file still has is an edit of it, never a deletion
          const eid = numberOf(b);
          const byNumber = eid ? our.find((o) => o.id === eid) : undefined;
          const now = counted ? theirs : byNumber && factKey(byNumber) === factKey(b) ? byNumber : (our.find((o) => !!o.id && factKey(o) === factKey(b)) ?? byNumber);
          // one of two that say the same: its number alone tells it is gone, where the file numbers all of the kind (1223 H4)
          const alike = !!now && now === byNumber && !!incoming.fields && inc.every((x) => kindOf(x.kind) !== kindOf(b.kind) || !!x.eid) && !inc.some((x) => x.eid === eid);
          if (!now) continue;
          if (counted ? has(now) : !alike && (incKeys.has(factKey(b)) || incKeys.has(factKey(now)) || used.has(factKey(b)) || used.has(factKey(now)) || inc.some((x) => !!x.eid && x.eid === now.id))) continue;
          if (keptOnce(owner, b, inc, incoming.fields ? was : []) || !appHolds(b, !!owner.family)) continue;
          const key = seenFact(owner.family ? famKey(owner.partners ?? []) : (owner.person ?? ""), b);
          // a kind of fact the file has nowhere is one the app does not keep — unless a file of its own had this very one, or it is an app that keeps them all (_STROM_FIELDS)
          if (!(owner.family ? carriedFam : carried).has(kindOf(b.kind)) && !since && !sentIt("facts", key) && !(incoming.appTree && (incoming.fields || APP_KEEPS.has(b.kind)))) continue;
          push({ kind: "fact.gone", action: "report", ...owner, was: now, ...(factKey(now) !== factKey(b) ? { code: "gone" as const } : {}) });
          asGiven.set(changes.at(-1)!, { key, fact: b });
          continue;
        }
        if ((counted ? !!theirs && !has(theirs) : !edited.has(b) && !incKeys.has(factKey(b)) && !used.has(factKey(b))) && (owner.family ? carriedFam : carried).has(kindOf(b.kind)) && ourKeys.has(factKey(b)) && !keptOnce(owner, b, inc, incoming.fields ? was : []) && !!appHolds(b, !!owner.family))
          push({ kind: "fact.gone", ...gone(had("facts", seenFact(owner.family ? famKey(owner.partners ?? []) : (owner.person ?? ""), b)) || (!!b.id && again.has(b.id))), ...owner, was: b });
      }
  };

  /** The sources the file gives a person or a family themselves that the research's record cites nowhere, nor did it when given. */
  const citesDiff = (owner: { person?: string; family?: string; partners?: string[]; name?: string }, inc: SCite[] | undefined, rec: Person | Family | undefined, given: SCite[] | undefined, facts?: SFact[]) => {
    const has = rec ? citedIn(rec) : new Set<string>();
    for (const c of given ?? []) has.add(c.source);
    const fresh = (inc ?? []).filter((c, i, all) => !has.has(sources.get(c.source) ?? c.source) && all.findIndex((x) => x.source === c.source) === i);
    const kind = owner.family || owner.partners ? "family.cite" : "person.cite";
    if (fresh.length) push({ kind, action: "add", ...owner, cites: fresh, ...(fresh.some((c) => reads(c.source)) ? { reads: true } : {}) });
    // a source the research gave the record itself that the file carries nowhere in it, though it has the source
    // (spec 095 K3.4): not removed — the app did not carry it; said to an app that reads the main citation
    if (!readsMain || !incoming.head || !rec || !given?.length || partial) return;
    const here = new Set([...(inc ?? []), ...(facts ?? []).flatMap((f) => f.cites ?? [])].map((c) => sources.get(c.source) ?? c.source));
    const now = citedIn(rec);
    for (const id of new Set(given.map((c) => c.source)))
      if (!here.has(id) && now.has(id) && inFile.has(id)) {
        // …of an app that says what its file carries: taken off there, the person's question (spec 1222)
        if (incoming.fields && !mirror && ownCites(rec).some((c) => c.source === id)) push({ kind: "field.gone", action: "conflict", ...owner, sourceId: id, deleted: { what: "cite", ref: rec.id, text: id } });
        else push({ kind, action: "report", code: "cite.notCarried", ...owner, sourceId: id });
      }
  };

  /**
   * A note coming back holds the research's too (the app joins them): only its lines the research has not said. A line
   * of the research's own note the user edited in the app (a year, a name: hardly a word else — N38, found with the
   * app's 3.10.0-beta.13: "nothing new taken", the edit lost) is no line the research has said: the user's own note
   * (typed by the user, or the app's) corrected, a session's kept and the user's line beside it (sync.edits user, an
   * archive: corrected too); a line like one the note still has, a line of its own. A line as the app was given it
   * (the base) is no edit: the research's since stays. The person's names (the partners') are no words the research
   * said in a note: a short note naming them is the user's (B-2: "Kim test" not taken).
   */
  /**
   * The lines of the research's notes (`mine`) the app was given (`given`: its notes as the app had them; undefined —
   * no state the file stands on — the research's now, of a file of this research alone) that the file has nowhere in
   * what it says of their owner (`theirs`: every note under them — a line the app keeps in another shape, "Birth: …",
   * is still there): taken off in the app (spec 195). Each note of the research with such lines, and its lines.
   */
  const notesGone = (given: string[] | undefined, theirs: string, mine: Note[] | undefined, edited: Set<string>): { note: Note; n: number; lines: string[] }[] => {
    if (partial || (!given && !incoming.treeId)) return [];
    const was = new Set((given ?? (mine ?? []).map(noteWhole)).flatMap((t) => t.split(/\n+/)).map(noteLine).filter(Boolean));
    const there = noteLine(theirs);
    return (mine ?? []).map((note, i) => {
      const now = noteWhole(note).split(/\n+/).map(noteLine).filter(Boolean);
      const then = (note.edits ?? []).flatMap((e) => e.text.split(/\n+/)).map(noteLine).filter(Boolean);
      // a copy older than the research's edit of the note (its text then still in the file): no removal
      if (then.some((l) => stillSaid(there, l))) return { note, n: i + 1, lines: [] };
      const lines = now.filter((l) => was.has(l) && !edited.has(l) && !stillSaid(there, l));
      if (lines.length || !given || now.some((l) => edited.has(l) || stillSaid(there, l))) return { note, n: i + 1, lines };
      // a note the research changed since it was given (its text then among its edits), the file having neither: gone
      // in the app as well — the note as the research has it now said (spec 195 K2.2)
      const given0 = then.filter((l) => was.has(l));
      return { note, n: i + 1, lines: given0.length ? now : [] };
    }).filter((x) => x.lines.length);
  };
  /**
   * The words the research took back or corrected (its earlier notes) that this window may still have from before: those
   * the state it loaded, or its own last send, had. One neither had is the user's again: put back by the app's undo, or
   * typed anew, after it went (1222 A1: a note taken off, sent, put back and sent stayed off). No state known: all.
   */
  const stillThere = (earlier: string[], b: { notes?: string[] } | undefined, then: { notes?: string[] } | undefined): string[] => {
    if (!base || !b || !then || !earlier.length) return earlier;
    const had = new Set([...(b.notes ?? []), ...(then.notes ?? [])].flatMap((t) => t.split(/\n+/)).map(noteLine));
    return earlier.map((t) => t.split(/\n+/).filter((l) => had.has(noteLine(l))).join("\n")).filter(Boolean);
  };
  /** Someone as the state the window loaded has them; not in it at all (deleted in the app, put back now): nothing of theirs. */
  const hadThen = (id: string): Pick<SPerson, "names" | "married" | "notes"> | undefined => loaded()?.persons.get(id) ?? (loaded() || opts.back?.has(id) ? { names: [], notes: [] } : undefined);
  /** Whether this window has a name the research took back by the user's own hand (stillThere): neither the state it loaded nor its last send had it. */
  const nameAgain = (id: string, n: string, b: SPerson | undefined): boolean => {
    const then = base ? hadThen(id) : undefined;
    return !!then && ![b ?? { names: [] }, then].some((x: Pick<SPerson, "names" | "married">) => [...x.names, ...(x.married ?? [])].some((m) => nameKey(m) === nameKey(n)));
  };
  const notesDiff = (owner: { person?: string; family?: string; partners?: string[]; name?: string }, inc: string[] | undefined, said: string[], facts: SFact[], mine: Note[] | undefined, given: string[] | undefined, theirs: string, factsGiven: SFact[] = []) => {
    // (made when a line asks: most people's notes are as the app was given them)
    let words0: Set<string> | undefined;
    const words = () => (words0 ??= new Set(wordsOf([...said, ...facts.map((f) => [f.place, f.value, f.label].join(" "))].join("\n"))));
    const inClauses = saidClauses([...said, ...facts.flatMap((f) => [f.place, f.value, f.label, f.date].filter((x): x is string => !!x))]);
    // said already, in the app's shape: its words the research's, and in the research's order
    // (or a line the app made of a fact it has no field for: "Retirement: before 29 Jun 1952", in any of its languages)
    let noted0: ReturnType<typeof appNotedLine> | undefined;
    // — as the research has the fact, or as the app was given it: changed by the research since, its old line is no note
    const lineOf = (f: SFact) => JSON.stringify([f.kind, f.date, f.value, f.label, f.place, f.house, f.cause, f.age, f.note]);
    const appNoted = () => {
      if (noted0) return noted0;
      const now = new Set(facts.map(lineOf));
      return (noted0 = appNotedLine([...facts, ...factsGiven.filter((f) => !now.has(lineOf(f)))]));
    };
    const noted = (text: string) => appNoted()(text);
    const known = (text: string) => noted(text) || (knownNote(text, words()) && inClauses(text));
    // what the research says, and what the app was given (the base: a copy older than the research's edit is no edit)
    const exactly = new Set(said.flatMap((t) => t.split(/\n+/)).map(noteLine).filter(Boolean));
    const sent = new Set((inc ?? []).flatMap((t) => t.split(/\n+/)).map(noteLine).filter(Boolean));
    // a note an older strom's intake cut (its first 499 characters and "…", by code point): the file giving the whole
    // note that begins so gives it back whole — no edit of the user's, only what was cut away. The older intake cut the
    // text as the file gave it, before it was kept in NFC: a text the app sent decomposed (NFD, "e" + "◌́", pasted text)
    // was cut at 499 code points of that form and is fewer now (N3). So not its length now but the length it was cut
    // at: its beginning decomposed holds at least 499 code points (no form of a text has more than its NFD, whatever
    // form the file gave), the note at most 500 — a user's short note ending in "…" is no such note — and the whole the
    // file gives begins with it (compared decomposed: a cut between a letter and its mark) and is longer.
    const nfd = (x: string) => x.normalize("NFD");
    const cut = (mine ?? []).filter((n) => n.whole === undefined && n.text.endsWith("…") && [...n.text].length <= NOTE_MAX && [...nfd(n.text.slice(0, -1))].length >= NOTE_MAX - 1);
    const mended = new Set<Note>();
    const rest: string[] = [];
    for (const t of inc ?? []) {
      const whole = wholeNote(t);
      const n = cut.find((x) => {
        const stem = nfd(x.text.slice(0, -1));
        return !mended.has(x) && whole !== x.text && nfd(whole).length > stem.length && nfd(whole).startsWith(stem);
      });
      if (!n) rest.push(t);
      else {
        mended.add(n);
        push({ kind: "note.changed", action: "correct", ...owner, text: whole, note: { at: n.at, was: n.text, whole: true } });
      }
    }
    const ours = (mine ?? []).filter((n) => !mended.has(n)).flatMap((n) => noteWhole(n).split(/\n+/).map(noteLine).filter(Boolean).map((line) => ({ note: n, line })));
    const used = new Set<(typeof ours)[number]>();
    const factLines = facts.flatMap((f) => f.note?.split("\n") ?? []);
    // a note of the research as the app was given it (unchanged since): its lines as compared
    const wholeKey = (text: string) => text.split(/\n+/).map(noteLine).filter(Boolean).join("\n");
    const givenWhole = new Set((given ?? []).map(wholeKey));
    const unchanged = (n: Note) => !!given && givenWhole.has(wholeKey(noteWhole(n)));
    // a line of the research's note the app has another line in the place of (spec 195 K3.1): an edit of it, however
    // unlike — only against the state the app was given, a line the file still has, knows or says elsewhere no such
    const replaced = new Map<string, (typeof ours)[number]>();
    if (given && !partial) {
      const was = given.flatMap((x) => x.split(/\n+/)).map(noteLine).filter(Boolean);
      const givenLines = new Set(was);
      const now = rest.flatMap((x) => x.split(/\n+/)).map(noteLine).filter(Boolean);
      const there = noteLine(theirs);
      for (const [i, j] of replacedLines(was, now)) {
        const [g, l] = [was[i]!, now[j]!];
        // (a session's note, the line made of words the research said: it stays, the user's line beside it — below)
        if (exactly.has(l) || sent.has(g) || replaced.has(l) || known(l) || there.includes(g) || (knownNote(l, words()) && ours.some((x) => x.line === g && x.note.by !== "user"))) continue;
        // the research's line as given, or the line of its note that had it then (changed since: the user's to pick)
        const free = (x: (typeof ours)[number]) => ![...replaced.values()].includes(x);
        const target = ours.find((x) => x.line === g && free(x)) ?? ours.find((x) => free(x) && !sent.has(x.line) && !givenLines.has(x.line) && (x.note.edits ?? []).some((e) => e.text.split(/\n+/).map(noteLine).includes(g)));
        if (target) replaced.set(l, target);
      }
    }
    for (const t of rest) {
      const lines = t.split(/\n+/).map((line) => line.trim()).filter(Boolean);
      const own = new Set<string>();
      const fresh = lines.filter((line) => {
        const l = noteLine(line);
        if (exactly.has(l) || noted(l)) return false;
        const swap = replaced.get(l);
        if (swap && !used.has(swap)) {
          used.add(swap);
          // the research changed that note since it was given: the user's to pick; else corrected, whoever wrote it — the
          // text it had kept in its history (strom note list), no second note beside it
          const was = { at: swap.note.at, was: swap.line };
          push({ kind: "note.changed", action: unchanged(swap.note) ? "correct" : "pick", ...owner, text: line.normalize("NFC"), note: was });
          return false;
        }
        // an edit of a line the note no longer has; a line beside one it still has, like it but for a word or two
        const edit = closest(ours.filter((x) => !used.has(x) && !sent.has(x.line)), l, 0.5);
        const like = !edit && closest(ours.filter((x) => sent.has(x.line) && !onlyAdds(x.line, l)), l, 0.6);
        if (edit) {
          used.add(edit);
          // a file that names no commit it stands on (an older export, another program's): which is newer nobody can
          // tell — only shown, taken with --only (N39: an older copy set the user's correction back)
          if (!base) {
            push({ kind: "note.changed", action: "pick", ...owner, text: line.normalize("NFC"), note: { at: edit.note.at, was: edit.line } });
            return false;
          }
          if (edit.note.by === "user" || edits === "user") {
            push({ kind: "note.changed", action: "correct", ...owner, text: line.normalize("NFC"), note: { at: edit.note.at, was: edit.line } });
            return false;
          }
        }
        if (edit || like) own.add(line);
        return !edit && !like && !known(line);
      });
      const take = fresh.length > 0 && !known(fresh.join("\n"));
      // behind a fact's note the app keeps in this one ("Birth: …"): what the user wrote behind it alone
      const out = lines.flatMap((line) => (own.has(line) ? [line] : take && fresh.includes(line) ? [(behindLine(line, factLines) ?? behindNoted(line, appNoted()))?.normalize("NFC") ?? line] : []));
      if (out.length) push({ kind: "note.new", action: "add", ...owner, text: out.join("\n") });
    }
    // a line edited in the app is the edit's, not gone
    const edited = new Set([...used].map((x) => x.line));
    // taken off in the app (spec 195 K2): a note the research has as the app was given it, taken back (or the lines
    // taken off it), with its history — changed by the research since, or no state given: only said
    for (const g of notesGone(given, theirs, mine, edited)) {
      const note = { at: g.note.at, was: noteWhole(g.note) };
      if (unchanged(g.note)) push({ kind: "note.gone", action: "remove", ...owner, text: g.lines.join("\n"), note, noteN: g.n, gone: true });
      else push({ kind: "note.gone", action: "report", code: "gone", ...owner, text: g.lines.join("\n"), note, noteN: g.n });
    }
  };

  /**
   * The names after a marriage (spec 010; the Strom app keeps one, the last, with its own first name): the same by its
   * surname — "Marie /Nováková/" of the app is the research's "Maria /Nováková/". One the research lacks is added of
   * the married kind (a name of the research the file now says is one after a marriage: that kind); one the app was
   * given and no longer has (taken off, or changed: the new one added) goes where only the user's edits or other
   * family trees gave it, a record's stays (said) — never the name they are shown by.
   * The one now (spec 010 K4.2): the app's one name after a marriage, where it is not the one now of the state the app
   * was given, is the user's choice — compared with that state alone (an app that did not take a newer one chooses
   * nothing); the research's name of it made the one now, one the research lacks added as the one now. A name after a
   * marriage the app gives as another form of the name (the one the user chose before) stays as it is.
   */
  const marriedDiff = (id: string, name: string, p: SPerson, o: SPerson, b: SPerson | undefined) => {
    const surname = (n: string) => exact(/\/([^/]*)\//.exec(n)?.[1] ?? "");
    const same = (n: string, list: string[]) => list.some((m) => nameKey(m) === nameKey(n) || (!!surname(n) && surname(m) === surname(n)));
    const person = tree.get<Person>(id);
    if (!person) return;
    const ofResearch = (n: string) => person.names.find((m) => nameKey(gedcomName(m)) === nameKey(n));
    const shown = o.names[0] ?? "";
    const [theirNow, givenNow] = [(p.married ?? []).at(-1), b?.married?.at(-1)];
    let chosen = theirNow && givenNow && !same(theirNow, [givenNow]) ? theirNow : undefined;
    if (chosen) {
      const target = ofResearch(chosen) ?? person.names.find((m) => m.kind === "married" && surname(gedcomName(m)) === surname(chosen!));
      // the research took it off since the app was given it, or took it back: that stays; the name of their identity
      // is no name after a marriage
      const off = !target && ((b?.married ?? []).some((m) => nameKey(m) === nameKey(chosen!)) || (person.retractedNames ?? []).some((m) => nameKey(gedcomName(m)) === nameKey(chosen!)));
      if (off || nameKey(chosen) === nameKey(shown) || (target && target === primaryName(person))) chosen = undefined;
      else if (!target?.marriedNow) push({ kind: "name.now", action: "correct", person: id, name, text: chosen, wasName: (o.married ?? []).at(-1) ?? "" });
    }
    for (const n of p.married ?? []) {
      if (n === chosen || same(n, o.married ?? [])) continue;
      const has = ofResearch(n);
      if (has) {
        // the research's own words of another kind: the file says they are a name after a marriage
        if (!has.kind && nameKey(n) !== nameKey(shown)) push({ kind: "name.new", action: "add", person: id, name, text: n, married: true });
        continue;
      }
      // the research took it off since the app was given it, or took it back (strom name retract): that stays
      if (b && (b.married ?? []).some((m) => nameKey(m) === nameKey(n))) continue;
      // (unless the user put it back after it went: 1222 A1)
      if ((person.retractedNames ?? []).some((m) => nameKey(gedcomName(m)) === nameKey(n)) && !nameAgain(id, n, b)) continue;
      push({ kind: "name.new", action: "add", person: id, name, text: n, married: true });
    }
    if (!b || partial) return;
    for (const g of b.married ?? []) {
      // still in the file (as a name after a marriage by its surname, or as another form — the one the user chose before
      // with the app's first name: spec 010 K4.2), or no longer the research's
      if (p.names.some((n) => nameKey(n) === nameKey(g)) || same(g, p.married ?? []) || p.names.slice(1).some((n) => !!surname(g) && surname(n) === surname(g))) continue;
      const mine = ofResearch(g);
      if (!mine || mine.kind !== "married" || nameKey(g) === nameKey(shown)) continue;
      push({ kind: "name.gone", action: nameBacked(tree, mine) ? "report" : "remove", person: id, name, text: gedcomName(mine) });
    }
  };

  /**
   * The name the person is shown by (spec 024): the user's choice, never a record's — compared as the app sees it
   * (SPerson.primary). Changed in the app only: taken; in the research only: the research's, given the app again; both,
   * apart: the user's to decide (or their word: sync.edits user, an archive). A mark missing from an app before
   * APP_KNOWS_PRIMARY_NAME (or one that says no version) changes nothing; without the state it was given only a choice
   * where the research has none is taken.
   */
  const primaryDiff = (id: string, name: string, p: SPerson, o: SPerson, b: SPerson | undefined) => {
    // both surnames (spec 192) as an app sees them: one before APP_KNOWS_PRIMARY_BOTH skipped BOTH — no choice; and
    // the app keeps a choice only of someone with a name after a marriage: the birth name marked of anyone else is no
    // choice there — its mark missing in the file takes nothing off (1223 H6)
    const seen = (x: SPerson) => (x.primary === undefined || (!knowsBoth && x.primary.startsWith("both|")) || (x.primary === "birth" && !x.married?.length) ? "none" : x.primary);
    const theirs = p.primary !== undefined || knowsPrimary ? seen(p) : undefined;
    const mine = seen(o);
    if (theirs === undefined || theirs === mine) return;
    let action: ChangeAction;
    if (b) {
      const given = seen(b);
      if (theirs === given) return;
      action = mine !== given ? (edits === "user" ? "user" : "conflict") : "correct";
    } else {
      if (mine !== "none" || theirs === "none") return;
      action = "add";
    }
    // as the line says it: the name each side shows them by ("" none chosen)
    // (both surnames, spec 192: the name after the marriage with the birth surname after it)
    const line = (x: SPerson, view: string) => {
      if (view === "birth") return x.names[0] ?? "";
      const two = view.startsWith("both|");
      const n = x.names.find((m) => `${two ? "both" : "married"}|${nameKey(m)}` === view);
      if (!n || !two) return n ?? "";
      const m = parseName(n);
      const birth = parseName(x.names[0] ?? "").surname.trim();
      return birth ? gedcomName({ ...m, surname: `${m.surname.trim()} ${birth}` }) : n;
    };
    push({ kind: "name.shown", action, person: id, name, shown: { theirs, mine }, text: line(p, theirs), wasName: line(o, mine) });
  };

  /**
   * The user's confirmation of the name of a person's identity against the scan (spec 066 P5), as a fact's (confirmDiff):
   * given in the app since it was given (without a base: every one), or taken back there — only of the name the research
   * has (renamed in the app: never here, the mark dropped); taken back only where the file's first NAME carries its id
   * (`2 _STROM_EID P….N`, the app saw its state).
   */
  const nameConfirmDiff = (id: string, name: string, p: SPerson, o: SPerson, b: SPerson | undefined) => {
    const on = p.nameConfirmed !== undefined;
    if (!readsNameConfirmed || on === (o.nameConfirmed !== undefined)) return;
    if (!p.names[0] || !o.names[0] || nameKey(p.names[0]) !== nameKey(o.names[0])) return;
    if (!on && p.nameEid !== id) return;
    if (b && on === (b.nameConfirmed !== undefined)) return;
    if (!b && !on) return;
    push({ kind: "name.confirm", action: "user", person: id, name, text: o.names[0], confirm: { on, day: p.nameConfirmed ?? "" } });
  };

  /** The user's edits of a person: the file's (`p`) against the research's (`o`) and what the app was given (`b`). */
  /**
   * The person's contact (spec 134 U11), the user's word: an e-mail the file has and the copy given lacked added (one
   * the research has, or took off since, not again); one the copy given had and the file lacks taken off — the only
   * thing a sync takes off of it, the user's change. Without the copy given only additions.
   */
  const contactDiff = (id: string, name: string, p: SPerson, o: SPerson, b: SPerson | undefined) => {
    const has = (l: readonly string[] | undefined, e: string) => (l ?? []).some((x) => x.toLowerCase() === e.toLowerCase());
    for (const e of p.emails ?? []) if (!has(o.emails, e) && (!b || !has(b.emails, e))) push({ kind: "contact.email", action: "add", person: id, name, text: e });
    if (!b || partial) return;
    const held = tree.get<Person>(id)?.contact?.emails;
    for (const e of b.emails ?? []) if (!has(p.emails, e) && has(held, e)) push({ kind: "contact.email", action: "remove", person: id, name, text: e });
  };
  /** A title the user took off in the app that the person decided to keep since the state the copy stands on. */
  const titleKept = (id: string, part: "before" | "after") =>
    tree.list<Conflict>("conflict").some((x) => !x.retracted && x.state === "resolved" && sideTaken(x) === "research" && x.fact === titleTag(part) && x.subject[0] === id && x.claims[1]?.note === "the user's edit" && !x.claims[1].value && Date.parse(x.decidedAt ?? x.updated) >= askedBefore().stands);
  const personDiff = (id: string, name: string, p: SPerson, o: SPerson, b: SPerson | undefined) => {
  factsDiff({ person: id, name }, p.facts, o.facts, b?.facts, true, undefined, p.said);
  citesDiff({ person: id, name }, p.cites, tree.get<Person>(id), b?.cites, p.facts);
  const ourNames = new Set(o.names.map(nameKey));
  const baseNames = new Set((b?.names ?? []).map(nameKey));
  // the name the person is shown by, renamed in the app (the one it was given gone from the file, the research's
  // still that one): a name no record gives is corrected; a record's — the user's edit wins (sync.edits user, an
  // archive: the new one shown, the record's kept beside it), else a conflict for the user (found on Windows: a
  // rename added as another name, the app showing the old one again)
  const [given, now, mine] = [b?.names[0], p.names[0], o.names[0]];
  const userRenamed = !!given && !!now && !!mine && !ourNames.has(nameKey(now)) && !p.names.some((n) => nameKey(n) === nameKey(given));
  const renamed = userRenamed && nameKey(mine!) === nameKey(given!);
  // renamed in the app and by the research since the copy was given: the user's to decide, never only another name
  // beside the research's (found on Mac: "Jonas Berg" added, "Johannes Bergh" shown, the app and the research apart)
  const both = userRenamed && !renamed;
  if (renamed || both) {
    const shown = primaryName(tree.get<Person>(id)!);
    push({ kind: "name.changed", action: renamed && !nameBacked(tree, shown) ? "correct" : over(renamed && !waitsFor(id, "NAME", (v) => nameKey(v) === nameKey(now)) && saw((s) => nameKey(s.persons.get(id)?.names[0] ?? "") === nameKey(mine!))), person: id, name, text: now, wasName: mine });
  }
  const theirMarried = new Set(p.married ?? []);
  // a name the research took back (strom name retract) is no name of the user's: an older copy still has it
  const goneNames = new Set((tree.get<Person>(id)?.retractedNames ?? []).map((n) => nameKey(gedcomName(n))));
  for (const n of p.names) if (!theirMarried.has(n) && !((renamed || both) && n === now) && !ourNames.has(nameKey(n)) && !baseNames.has(nameKey(n)) && (!goneNames.has(nameKey(n)) || nameAgain(id, n, b))) push({ kind: "name.new", action: "add", person: id, name, text: n });
  // another name the app was given, the research's still, that the file no longer has (nor as a name after the
  // marriage): taken off in the app (spec 195) — said, never in silence (a renamed one is the rename's)
  if (b && !partial) {
    const theirs = new Set([...p.names, ...(p.married ?? [])].map(nameKey));
    const given = new Set([b.names[0], ...(b.married ?? [])].filter((x): x is string => !!x).map(nameKey));
    const rec = tree.get<Person>(id);
    for (const n of b.names.slice(1)) {
      if (given.has(nameKey(n)) || theirs.has(nameKey(n)) || !ourNames.has(nameKey(n)) || nameKey(n) === nameKey(mine ?? "")) continue;
      // only the user's edits or other family trees gave it: taken back with its history (strom name restore puts it
      // back; spec 195 K4.1) — a record's stays, said with the command
      const own = rec?.names.find((x) => x.kind !== "married" && x !== primaryName(rec) && nameKey(gedcomName(x)) === nameKey(n));
      if (own && !nameBacked(tree, own)) push({ kind: "name.gone", action: "remove", person: id, name, text: n, gone: true });
      else push({ kind: "name.gone", action: "report", code: "gone", person: id, name, text: n });
    }
  }
  marriedDiff(id, name, p, o, b);
  primaryDiff(id, name, p, o, b);
  nameConfirmDiff(id, name, p, o, b);
  importPersonDiff(id, name, p);
  contactDiff(id, name, p, o, b);
  // the titles of the name they are shown by (T07), each apart and never as a change of the name itself: the user's
  // edit where the file's differs from what the app was given — one the name lacks added, a lead's corrected, a
  // record's name the user's to decide (or their word: sync.edits user, an archive); the research's changed since
  // too: the user's to decide. Without the state it was given only a title the name lacks is taken, another one
  // waits to be picked; a title the file lacks takes nothing away. Asked once: a conflict open with the user's word.
  for (const part of ["before", "after"] as const) {
    const [theirs, mine, given] = [p.titles?.[part] ?? "", o.titles?.[part] ?? "", b?.titles?.[part] ?? ""];
    if (exact(theirs) === exact(mine) || openTitleConflict(tree, id, part, theirs)) continue;
    // a send that carries no titles says nothing of one taken off (_STROM_FIELDS)
    if (!theirs && silent("titles")) continue;
    let action: ChangeAction;
    if (b) {
      if (exact(theirs) === exact(given)) continue;
      // taken off: the person's "keep" holds for this copy; one the window that sends never loaded is asked about
      if (!theirs && !mirror && titleKept(id, part)) continue;
      const since = exact(mine) !== exact(given);
      action = !mine && !since ? "add" : since || nameBacked(tree, primaryName(tree.get<Person>(id)!)) ? over(!since && (!!theirs || !says("titles") || exact(loaded()?.persons.get(id)?.titles?.[part] ?? "") === exact(mine)) && saw((s) => exact(s.persons.get(id)?.titles?.[part] ?? "") === exact(mine))) : !theirs && !mirror && says("titles") && exact(loaded()?.persons.get(id)?.titles?.[part] ?? "") !== exact(mine) ? "conflict" : "correct";
    } else {
      if (!theirs) continue;
      action = mine ? "pick" : "add";
    }
    push({ kind: "name.title", action, person: id, name, text: theirs, title: { part, was: mine } });
  }
  // the sex the user set: written where no record gives the person's facts, the user's to decide where one does
  // (found on Mac: only said, the app told "written", the app and the research apart); the research's unknown (U, which
  // the app cannot keep: it guesses one) counts — the user's edit of a sex given known, the research's U since, is the
  // user's to decide (found on Mac: Erik M → F in the app, U in the research, nothing written, nothing said); a sex
  // given unknown the app only guessed: nothing to tell from it — but a file that writes U where the unknown stands
  // (_STROM_SEX_U, the app's beta.61) gives a sex there only as the user's edit, and an older app's guess is known (a
  // husband male, anyone else female: its reading of SEX U), so another sex is the user's edit (found on Mac: Petr U,
  // guessed male, set female in the app, "changes 0" and the edit lost); the unknown such a file gives is a sex like
  // the others (U01): a known sex set unknown there is the user's edit too — a lead's corrected, a record's the
  // user's to decide (found with the app's 3.10.0-beta.11: M → U dropped in silence)
  const [mySex, givenSex] = [o.sex ?? "U", b ? (b.sex ?? "U") : undefined];
  const guessed = givenSex === "U" ? (incoming.sexU ? "U" : b!.husb ? "M" : "F") : undefined;
  if (p.sex && p.sex !== mySex && givenSex !== p.sex && (mySex !== "U" || (givenSex !== undefined && givenSex !== "U") || (guessed !== undefined && p.sex !== guessed))) {
    const backed = (tree.get<Person>(id)?.events ?? []).some((e) => !e.retracted && recordBacked(tree, e));
    const since = givenSex !== undefined && mySex !== givenSex;
    // set otherwise than the app guessed for the research's unknown: the user's to decide, record or none (Milan,
    // 2026-10-04: never lost in silence, a conflict; the app keeps "unknown" only after its 3.9) — but a file whose
    // unknown is exact guessed nothing (U01-d): a sex set there for the research's unknown is an edit like M → U, a
    // correction where no record gives the person's facts, the user's to decide where one does
    const overGuess = mySex === "U" && guessed !== undefined && !incoming.sexU;
    push({ kind: "sex.changed", action: b ? (backed || since || overGuess || edits === "user" ? over(!since && !overGuess && !waitsFor(id, "SEX", (v) => v === p.sex) && saw((s) => (s.persons.get(id)?.sex ?? "U") === mySex)) : "correct") : "report", person: id, name, text: p.sex });
  }
  // the notes the research took back or corrected since are words it said: an older copy's, no new note of the user's
  notesDiff({ person: id, name }, p.notes, [o.said, b?.said ?? "", ...stillThere(earlierNoteTexts(tree.get<Person>(id)), b ?? {}, base ? hadThen(id) : undefined)], o.facts, tree.get<Person>(id)?.notes, base ? (b?.notes ?? []) : undefined, p.said, b?.facts);
  storyDiff({ person: id, name }, p.story, o.story, base && b ? (b.story ?? null) : undefined);
  };

  /**
   * A person removed whom the file still has (`removed`): nothing of them written unless the copy edited them since it was
   * given them — an archive (or a research waiting for its agent) keeps those edits with the removed person (nothing
   * lost; an undo of this sync takes them off) and asks whether they come back, a conflict; else only said, with the sync
   * that removed them.
   */
  const removedDiff = (key: string, p: SPerson, name: string) => {
    const r = removedOf(tree, key)!;
    const b = base?.persons.get(key) ?? (incoming.head ? givenAt()?.persons.get(key) : undefined);
    const by = removedByInput(tree, r.id);
    const at = changes.length;
    // against them as they are now, with what other copies gave them since (a second edited copy: the user's to decide
    // against the first, never written over it in silence), and against what this copy was given
    if (mirror && b) personDiff(r.id, name, p, removedNow()?.persons.get(r.id) ?? b, b);
    const edited = changes.slice(at).some((c) => c.action !== "report" && c.action !== "pick");
    if (!edited) changes.splice(at);
    push({ kind: "person.removed", action: edited ? "conflict" : "report", person: r.id, name, ...(by ? { removedBy: by } : {}), window: incoming.standsOn && incoming.standsOn !== "unsure" ? "other" : "unknown" });
  };
  // the stories (spec 195 K5.1): the user's title and text compared — what the research keeps beside them (its facts,
  // sources, a new version waiting) stays; a file that carries no story says nothing of one taken off, unless the app
  // was given one story at most (the last one taken off)
  const storyKey = (x: SStory | undefined) => (x ? `${x.title ?? ""}\n\u0000${x.text}` : "");
  let givenStories: number | undefined;
  const storiesGiven = () => (givenStories ??= base ? [...base.persons.values()].filter((x) => x.story).length + base.families.filter((x) => x.story).length : 0);
  const storyDiff = (owner: { person?: string; family?: string; partners?: string[]; name?: string }, theirs: SStory | undefined, mine: SStory | undefined, given: SStory | null | undefined) => {
    if (storyKey(theirs) === storyKey(mine)) return;
    const was = mine ? { ...(mine.title ? { title: mine.title } : {}), text: mine.text } : undefined;
    if (theirs) {
      // the research took it off or changed it since, the file as it was given: nothing of the user's
      if (given && storyKey(given) === storyKey(theirs)) return;
      // an agent's sync writes it as a draft the user approves (a file carries no approval in): said so before it is written
      const status = isAgent(tree.env) ? "draft" : theirs.status;
      const story = { ...(theirs.title ? { title: theirs.title } : {}), text: theirs.text, ...(status ? { status } : {}), ...(was ? { was } : {}) };
      if (!mine) {
        push({ kind: "story.new", action: "add", ...owner, text: theirs.text, story });
        return;
      }
      // the research's as the app was given it: the user's edit, in its place; changed on both sides, or no state of
      // the files under the send: the user's to pick
      push({ kind: "story.changed", action: given && storyKey(given) === storyKey(mine) ? "correct" : "pick", ...owner, text: theirs.text, story });
      return;
    }
    if (!mine || partial || given === null) return;
    if (!incoming.stories && (given === undefined || storiesGiven() > 1)) return;
    // taken off in the app: the story as it was given taken off (strom story restore puts it back); changed by the
    // research since, or no state given: only said
    const off = given !== undefined && storyKey(given) === storyKey(mine);
    push({ kind: "story.gone", action: off ? "remove" : "report", ...(off ? { gone: true as const } : { code: "gone" }), ...owner, text: mine.text, story: { was: was! } });
  };
  let given0: Snapshot | undefined | null = null;
  const givenAt = () => (given0 === null ? (given0 = raised(timed("given", () => snapshotAt(tree, incoming.head!)))) : given0);
  let now0: Snapshot | undefined;
  const removedNow = () => (now0 ??= raised(readGedcom(exportGedcom(tree, { for: "strom", ids: true, titles: true, sourceFields: true, marriageOrder: true, removed: new Set([...removed].map((k) => removedOf(tree, k)!.id)) }).text)));

  // people
  const peopleDone = timed.open("people");
  for (const [key, p] of incoming.persons) {
    const name = p.names[0] ?? "?";
    if (key.startsWith("x:")) {
      push({ kind: "person.new", action: "add", person: key, name });
      factsDiff({ person: key, name }, p.facts, [], undefined, false);
      citesDiff({ person: key, name }, p.cites, undefined, undefined);
      for (const n of p.names.slice(1)) push({ kind: "name.new", action: "add", person: key, name, text: n, ...(p.married?.includes(n) ? { married: true as const } : {}) });
      for (const t of p.notes) push({ kind: "note.new", action: "add", person: key, name, text: t });
      for (const e of p.emails ?? []) push({ kind: "contact.email", action: "add", person: key, name, text: e });
      storyDiff({ person: key, name }, p.story, undefined, undefined);
      continue;
    }
    if (removed.has(key)) {
      removedDiff(key, p, name);
      continue;
    }
    const id = resolve(tree, key)!.id;
    const o = ours.persons.get(id);
    if (!o) continue;
    // (someone put back: against them as they were when they were removed)
    personDiff(id, name, p, o, base?.persons.get(key) ?? (opts.back?.has(id) ? o : undefined));
  }
  peopleDone();
  let edited0: Map<string, Set<"app" | "research">> | undefined;
  const editedHere = (key: string) => (edited0 ??= editedSince(tree, incoming)).get(key);
  // many people missing at once: one question for all of them, for an app that shows it (APP_ASKS_MISSING) — or while one
  // waits. A file of less than half the people is asked about so too; of an older app it takes nobody as gone
  const asked1 = base ? missingWaiting(tree) : undefined;
  const asksAtOnce = !!base && (!!asked1 || appAsksMissing(new Settings(tree.env, {}), incoming.appVersion));
  const asksPartial = partial && asksAtOnce && [...base!.persons.keys()].filter((k) => !incoming.persons.has(k) && ours.persons.has(k)).length > MISSING_LIMIT;
  if (base && (!partial || asksPartial))
    for (const [key, b] of base.persons)
      if (!incoming.persons.has(key) && ours.persons.has(key)) {
        if (!mirror) {
          push({ kind: "person.gone", action: "report", person: key, name: b.names[0] ?? key });
          continue;
        }
        const g = gone(had("persons", key) || again.has(key));
        // removed in a copy older than another's edit of them (another window, the person here): never removed over it in
        // silence — whether they go, the person's to decide (asked once: kept on the person's word, only said)
        const by = g.action === "remove" && !again.has(key) ? editedHere(key) : undefined;
        if (by) {
          push({ kind: "person.gone", action: keptByDecision(tree, key) ? "report" : "conflict", person: key, name: b.names[0] ?? key, editedBy: by.size > 1 ? "both" : [...by][0]! });
          continue;
        }
        // kept on the person's word after this very window removed them: its copy lacks them by its own removal, never
        // "the window never had them" — only said
        if (g.kept && !again.has(key) && keptFrom(tree, key, incoming.appTree)) {
          push({ kind: "person.gone", action: "report", person: key, name: b.names[0] ?? key });
          continue;
        }
        push({ kind: "person.gone", ...g, person: key, name: b.names[0] ?? key });
      }

  /** With each person taken away their marriages without children (one asked about: with the answer, `takeSide`). */
  const couplesGone = () => {
    const removed = changes.filter((c) => c.kind === "person.gone" && c.action === "remove").map((c) => c.person!);
    const all = new Set(removed);
    const said = new Set(changes.filter((c) => c.kind === "couple.gone").map((c) => c.family));
    for (const id of removed)
      for (const f of childlessCouples(tree, id, all)) {
        if (said.has(f.id) || sameKey(famKey(f.partners))) continue;
        said.add(f.id);
        push({ kind: "couple.gone", action: "remove", family: f.id, partners: f.partners, goneWith: id, deleted: { what: "couple", ref: f.id } });
      }
  };

  /** What of a couple went from the file with a parent asked about waits for the same answer (Conflict.along): put to them, `drop`ped as a change. */
  const alongOf = (c: Change) => goneOf(c.kind === "note.gone" || c.kind === "story.gone" ? { ...c, code: "gone" } : c);
  const gatherAlong = (drop: Set<Change>) => {
    for (const q of [...changes]) {
      if (drop.has(q) || q.action !== "conflict" || (q.kind !== "partner.gone" && q.kind !== "person.gone")) continue;
      for (const c of changes) {
        if (c === q || drop.has(c) || !c.family || (c.action !== "remove" && c.action !== "correct") || !["fact.gone", "note.gone", "story.gone"].includes(c.kind)) continue;
        const fam = tree.get<Family>(c.family);
        if (q.kind === "partner.gone" ? c.family !== q.family : !fam?.partners.includes(q.person!)) continue;
        const g = alongOf(c);
        if (!g) continue;
        (q.along ??= []).push(g);
        drop.add(c);
      }
    }
  };

  /**
   * Many people missing at once are one question (V1): those this send would ask about, and those of the question that
   * waits whom the file still lacks. The same people as it asks about already: no change, it stays. Few of them left:
   * a question each, as ever; none: it closes.
   */
  let missingNow: Plan["missing"];
  const missingAtOnce = () => {
    if (!asksAtOnce) return;
    const here = new Set([...incoming.persons.keys()].map(idOf));
    const { questions } = askedBefore();
    const removal = (x: Conflict) => x.fact === "PERSON" && x.claims.find((c) => c.note === "the user's edit")?.value === "removed" && (x.state === "open" || sideTaken(x) === "research");
    const single = new Set(questions.filter(removal).map((x) => x.subject[0]!));
    // back in the file: only of the window that knows they were gone (as `putBackAgain`) — another has them from before
    const held = asked1 && incoming.standsOn && incoming.standsOn !== "unsure" ? stated() : undefined;
    const back = (id: string) => here.has(id) && !!held && !held.persons.has(id);
    const people = new Map<string, MissingPerson>();
    for (const x of asked1?.people ?? []) if (!back(x.id) && !incoming.merged?.has(x.id) && !single.has(x.id)) people.set(x.id, x);
    const gone = changes.filter((c) => c.kind === "person.gone" && c.code !== "person.merged");
    const fresh = gone.filter((c) => c.action === "conflict");
    for (const c of fresh) {
      const along = [...(people.get(c.person!)?.along ?? [])];
      for (const g of c.along ?? []) if (!along.some((x) => sameGone(x, g))) along.push(g);
      people.set(c.person!, { id: c.person!, by: c.editedBy ?? "unseen", ...(along.length ? { along } : {}) });
    }
    const lacks = new Set([...people.keys(), ...gone.map((c) => c.person!), ...[...single].filter((id) => !here.has(id) && ours.persons.has(id))]);
    const of = new Set([...[...base!.persons.keys()].map(idOf).filter((id) => ours.persons.has(id)), ...lacks]).size;
    const was = asked1 ? { was: asked1.input } : {};
    if (people.size > MISSING_LIMIT && lacks.size > of / 10) {
      const all = [...people.values()].sort((a, b) => idOrder(a.id, b.id));
      missingNow = { of, people: all, ...was };
      const off = new Set(fresh);
      keepOnly(changes, (c) => !off.has(c));
      const same = asked1 && asked1.people.length === all.length && asked1.people.every((x) => people.has(x.id));
      if (!same) push({ kind: "people.missing", action: "conflict", missing: { of, people: all } });
    } else if (asked1) {
      missingNow = { of, people: [], ...was, ...(people.size ? { each: [...people.keys()] } : {}) };
      const asks = new Set(fresh.map((c) => c.person));
      for (const x of people.values())
        if (!asks.has(x.id)) push({ kind: "person.gone", action: "conflict", person: x.id, name: ours.persons.get(x.id)?.names[0] ?? x.id, editedBy: x.by, ...(x.along ? { along: x.along } : {}), deleted: { what: "person", ref: x.id } });
      if (!people.size) push({ kind: "people.missing", action: "correct", missing: { of, people: [] } });
    }
    changes.forEach((c, i) => (c.n = i + 1));
  };

  /**
   * An archive takes away unasked what the app no longer has — but many people at once (or any while the question of many
   * waits) are asked about there too, for an app that shows it: with them what of their couples went with them.
   */
  const mirroredGone = () => {
    const drop = new Set<Change>();
    if (asksAtOnce) {
      const people = changes.filter((c) => c.kind === "person.gone" && (c.action === "remove" || c.action === "conflict"));
      const missing = changes.filter((c) => c.kind === "person.gone").length;
      const many = people.length > MISSING_LIMIT && missing > base!.persons.size / 10;
      if (many || partial || asked1) {
        const asked2 = new Set(people.map((c) => c.person!));
        const waits = asked1?.people.flatMap((x) => x.along ?? []) ?? [];
        for (const c of people) {
          if (c.action !== "remove") continue;
          c.action = "conflict";
          c.editedBy = backedDeletion(tree, c, undefined) ? "record" : "unseen";
        }
        for (const x of asked1?.people ?? []) asked2.add(x.id);
        for (const c of changes) {
          if (c.action !== "remove" && c.action !== "correct") continue;
          // (a parent who is asked about leaves no couple before the answer)
          if (c.kind === "partner.gone" && asked2.has(c.person!)) drop.add(c);
          else if (waits.length) {
            const g = alongOf(c);
            if (g && waits.some((x) => sameGone(x, g))) drop.add(c);
          }
        }
        gatherAlong(drop);
      }
    }
    if (drop.size) keepOnly(changes, (c) => !drop.has(c));
    couplesGone();
    missingAtOnce();
  };

  /**
   * What the user deleted in the app, in a research (an archive mirrors the app: `gone` above). Taken away with its
   * history where only the user or another tree gave it, on the person's own sync, and only what the window that sends
   * surely had: its own earlier send (_STROM_SINCE), or what it was given and has sent. Anything a record gives, the
   * research changed since, or no send had yet: the person's question. Asked once — one still waiting is not asked
   * again; one they decided to keep stays, until a copy that has it again deletes it.
   */
  const deletedHere = () => {
    const own = tree.personWrites;
    const { stands, questions } = askedBefore();
    let head0: Snapshot | undefined | null = null;
    const atHead = () => (head0 === null ? (head0 = since || sentAgain ? base : raised(incoming.head ? snapshotAt(tree, incoming.head) : undefined)) : head0);
    // many people missing at once: a copy that is not whole rather than a deletion — nobody goes unasked
    const merged = incoming.merged;
    const missing = changes.filter((c) => c.kind === "person.gone" && !merged?.has(c.person!)).length;
    const many = missing > 10 && missing > base!.persons.size / 10;
    const eids = new Map([...incoming.persons].flatMap(([k, p]) => p.facts.flatMap((f) => (f.eid ? [[f.eid, k] as const] : []))));
    const couples = new Set(changes.filter((c) => c.kind === "couple.gone").map((c) => c.family));
    const parentsOf = (snap: Snapshot, child: string) => snap.families.filter((f) => f.partners.length && f.children.map((k) => (snap === incoming ? idOf(k) : k)).includes(child)).map((f) => famKey(snap === incoming ? f.partners.map(idOf) : f.partners));
    const drop = new Set<Change>();
    const leaving = new Set(changes.filter((c) => c.kind === "person.gone").map((c) => c.person!));
    const couplesWith = (id: string) => childlessCouples(tree, id, leaving).filter((f) => !sameKey(famKey(f.partners)));
    const partIn = (c: Change, f: SFact | undefined) => f?.parts?.find((x) => x.role === c.wasPart?.role && (c.wasPart.person ? x.person === c.wasPart.person : fold(x.name) === fold(c.wasPart.name)));
    /** Who was at a fact goes back with the person it came with, apart again (`cameWith`). */
    const cameBack = (c: Change) => !!c.was && !!c.wasPart && cameWith(c.person, c.was, (f) => !!partIn(c, f));
    const wasLoaded = (c: Change, g: ConflictGone | undefined): boolean => {
      const snap = loaded();
      if (!snap) return false;
      // (a state that is a file of the app has the research's numbers as it sent them, and none of what it added)
      const partners = c.family ? famKey(tree.get<Family>(c.family)?.partners ?? c.partners ?? []) : "";
      const fam = c.family ? (snap.families.find((f) => f.xref === c.family) ?? snap.families.find((f) => f.partners.length && famKey(f.partners) === partners)) : undefined;
      const own = c.family ? fam : c.person ? snap.persons.get(c.person) : undefined;
      if (!g) return !!own;
      // (as it was then: a value another window gave it since is that window's)
      const fact = c.was?.id ? (own?.facts.find((f) => f.id === c.was!.id || f.eid === c.was!.id) ?? own?.facts.find((f) => !f.id && !f.eid && factKey(f) === factKey(c.was!))) : undefined;
      const part = (f: SFact | undefined) => partIn(c, f);
      switch (g.what) {
        case "fact":
          return !!fact && factKey(fact) === factKey(c.was!);
        case "detail": {
          const then = fact ? detailsOf(fact) : {};
          const now = detailsOf(c.was!);
          return (g.details ?? []).every((k) => !!then[k] && then[k] === now[k]);
        }
        case "part":
          return !!part(fact) || (cameBack(c) && !!own?.facts.some((f) => !f.id && !f.eid && factKey(f) === factKey(c.was!) && !!part(f)));
        case "child":
          return !!fam?.children.includes(c.child!);
        case "relation":
          return !!fam?.children.includes(c.child!) && JSON.stringify([fam.relations?.[c.child!], fam.relationsBy?.[c.child!]]) === JSON.stringify([ours.families.find((f) => f.xref === c.family)?.relations?.[c.child!], ours.families.find((f) => f.xref === c.family)?.relationsBy?.[c.child!]]);
        case "partner":
          return !!fam?.partners.includes(c.person!);
        case "couple":
          return !!fam && fam.partners.length === 2 && (ours.families.find((f) => f.xref === c.family)?.facts ?? []).every((f) => fam.facts.some((x) => x.id === f.id || x.eid === f.id || (!x.id && !x.eid && factKey(x) === factKey(f))));
        case "name":
          return !!own && "names" in own && own.names.some((n) => nameKey(n) === nameKey(c.text ?? ""));
        case "note": {
          if (c.kind === "note.gone") {
            const then = new Set((own?.notes ?? []).flatMap((n) => n.split("\n")).map(noteLine));
            return (c.text ?? "").split("\n").every((l) => then.has(noteLine(l)));
          }
          return c.kind === "fact.part.note" ? noteLine(part(fact)?.note ?? "") === noteLine(c.wasPart?.note ?? "") : ownWords(fact) === ownWords(c.was);
        }
        case "story":
          return noteLine(own?.story?.text ?? "") === noteLine(c.story?.was?.text ?? "");
        // the fields a send may leave out: `fieldsGone`
        default:
          return false;
      }
    };
    // a note, a name, a story as given: taken off above — unless another window wrote it since
    if (!sentAgain)
      for (const c of changes) {
        if (!c.gone || c.media || c.takenBack || c.kept || (c.action !== "remove" && c.action !== "correct") || !["note.gone", "name.gone", "story.gone", "fact.note", "fact.part.note"].includes(c.kind)) continue;
        const g = goneOf({ ...c, code: "gone" });
        // (a question of the same deletion waiting, or answered since: that one, below)
        if (!g || (wasLoaded(c, g) && !questions.some((x) => sameGone(x.gone, g) && (x.state === "open" || (sideTaken(x) === "research" && Date.parse(x.decidedAt ?? x.updated) >= stands))))) continue;
        c.action = "report";
        c.code = "gone";
        delete c.gone;
      }
    for (const c of changes) {
      const person = c.kind === "person.gone";
      if (c.action !== "report" && !(c.kind === "child.relation" && c.gone)) continue;
      const g = person ? undefined : goneOf(c);
      if (!person && !g) continue;
      // someone the user joined into another (_STROM_MERGED), and what went with them: never a deletion
      if (merged) {
        if (person && merged.has(c.person!)) {
          c.code = "person.merged";
          continue;
        }
        const joined = (k: string | undefined) => !!k && merged.has(k);
        const fam = c.family ? base!.families.find((f) => f.xref === c.family) : undefined;
        if (joined(c.child) || joined(c.wasPart?.person) || (c.kind === "partner.gone" && joined(c.person)) || (fam?.partners.some(joined) && !incoming.families.some((f) => famKey(f.partners.map(idOf)) === famKey(fam.partners)))) {
          drop.add(c);
          continue;
        }
      }
      const owner = c.person ? c.person : c.family;
      let known = !!since && wasLoaded(c, g);
      // the state the copy stands on never had it: another window's since, or the research's — said, nobody asked
      let never = false;
      if (person) {
        const had = !!atHead()?.persons.has(c.person!);
        never = !!atHead() && !had;
        known ||= again.has(c.person!) || (sentIt("persons", c.person!) && had && wasLoaded(c, g));
      }
      else if (c.kind === "fact.gone") {
        // of a couple deleted whole: with it
        if (c.family && couples.has(c.family)) {
          drop.add(c);
          continue;
        }
        const was = asGiven.get(c);
        const had = c.family ? atHead()?.families.find((f) => f.xref === c.family || famKey(f.partners) === famKey(c.partners ?? []))?.facts : atHead()?.persons.get(owner!)?.facts;
        const at = !!was && !!had?.some((f) => factKey(f) === factKey(was.fact));
        never = !!atHead() && !!was && !at;
        known ||= again.has(g!.ref) || (at && sentIt("facts", was!.key) && wasLoaded(c, g));
      } else if (c.kind === "child.gone" || c.kind === "partner.gone") {
        // a child the file gives other parents now is moved to them, not deleted; one it gives the very parents it had is
        // off nobody there (the family of that number has another partner since, another window's edit: 1223 D5)
        if (c.kind === "child.gone") {
          const now = parentsOf(incoming, c.child!);
          const had = parentsOf(base!, c.child!);
          if (now.some((k) => !had.includes(k)) || (now.length && had.every((k) => now.includes(k)))) {
            drop.add(c);
            continue;
          }
        }
        const fam = tree.get<Family>(c.family!);
        const had = atHead()?.families.find((f) => f.xref === c.family);
        const at = c.kind === "child.gone" ? !!had?.children.includes(c.child!) : !!had?.partners.includes(c.person!);
        never = !!atHead() && !at;
        known ||= again.has(`${c.family}|${c.child ?? c.person}`) || (at && wasLoaded(c, g) && (c.kind === "child.gone" ? sentIt("children", `${famKey(fam?.partners ?? [])}|${c.child}`) : sentIt("persons", c.person!)));
      } else if (c.kind === "fact.part" && c.family && couples.has(c.family)) {
        drop.add(c);
        continue;
      }
      // two people the user joined into one: the other has their facts now — never a deletion
      if (person && ours.persons.get(c.person!)?.facts.some((f) => !!f.id && (eids.get(f.id) ?? c.person) !== c.person)) {
        c.code = "person.merged";
        continue;
      }
      // (a family just put back whole that the file gives as parents who are no couple: as this window has it)
      else if (c.kind === "couple.gone") known ||= !!opts.back?.has(c.family!);
      if (never && !known) continue;
      const same = questions.filter((x) => (person ? x.fact === "PERSON" && x.subject[0] === c.person && x.claims.find((y) => y.note === "the user's edit")?.value === "removed" : sameGone(x.gone, g)));
      const open = same.find((x) => x.state === "open");
      if (open) waiting.add(open.id);
      const keep = open ? undefined : same.find((x) => sideTaken(x) === "research" && x.state === "resolved" && Date.parse(x.decidedAt ?? x.updated) >= stands);
      if (keep) decided.add(keep.id);
      if (open || keep) {
        drop.add(c);
        continue;
      }
      c.deleted = g ?? { what: "person", ref: c.person! };
      if (c.kind === "child.relation") {
        if (!known || !own) c.action = "conflict";
        continue;
      }
      const edited = person && !again.has(c.person!) ? editedHere(c.person!) : undefined;
      // (a witness who came with somebody joined, gone with the undo of it: nothing of the record's is taken away)
      const backed = backedDeletion(tree, c, g) && !(c.kind === "fact.part" && cameBack(c));
      const changed = c.code === "gone";
      // a marriage of theirs the window never had (another window's, the research's since): never gone with them unasked
      if (person && known) known = couplesWith(c.person!).every((f) => wasLoaded({ n: 0, kind: "couple.gone", action: "report", family: f.id }, { what: "couple", ref: f.id }));
      delete c.code;
      // the marriage gone, its witnesses still the couple's in the app (_STROM_WITNESSES): not surely meant whole
      if (c.kind === "fact.gone" && c.family && kindOf(c.was?.kind ?? "") === "MARR" && incoming.families.some((f) => f.witnesses?.length && famKey(f.partners.map(idOf)) === famKey(tree.get<Family>(c.family!)?.partners ?? []))) known = false;
      // an agent's sync takes away no more than a fact the research itself wrote (its guard proposes the others)
      // (nobody goes unasked while the question of many missing at once waits)
      const unasked = known && !backed && !changed && !edited && !many && !(person && asked1) && (own || c.kind === "fact.gone");
      c.action = unasked ? "remove" : "conflict";
      if (person && !unasked) c.editedBy = edited ? (edited.size > 1 ? "both" : [...edited][0]!) : backed ? "record" : "unseen";
    }
    couplesGone();
    // a parent asked about (or the question of them waiting): what of their couple went from the file with them waits for
    // the same answer (Conflict.along) — never the marriage gone and the couple there still
    const waits = questions.filter((x) => x.state === "open" || (sideTaken(x) === "research" && Date.parse(x.decidedAt ?? x.updated) >= stands)).flatMap((x) => x.along ?? []);
    waits.push(...(asked1?.people.flatMap((x) => x.along ?? []) ?? []));
    if (waits.length)
      for (const c of changes) {
        if (drop.has(c) || (c.action !== "remove" && c.action !== "correct" && c.action !== "conflict")) continue;
        const g = alongOf(c);
        if (g && waits.some((x) => sameGone(x, g))) drop.add(c);
      }
    gatherAlong(drop);
    if (drop.size) keepOnly(changes, (c) => !drop.has(c));
    changes.forEach((c, i) => (c.n = i + 1));
    missingAtOnce();
  };

  /**
   * What the user deleted in the app of the fields a send may leave out (_STROM_FIELDS, spec 1222 D1): a contact, a
   * source's location, the main citation, a file's date, a place's position, the person's word on a house — by the same
   * rule as `deletedHere`. A field the send does not carry says nothing; of an app before the line nothing new is inferred.
   */
  const fieldsGone = () => {
    const { stands, questions } = askedBefore();
    const drop = new Set<Change>();
    const ask = (c: Change) => {
      const same = questions.filter((x) => sameGone(x.gone, c.deleted as ConflictGone));
      const open = same.find((x) => x.state === "open");
      if (open) waiting.add(open.id);
      const keep = open ? undefined : same.find((x) => sideTaken(x) === "research" && x.state === "resolved" && Date.parse(x.decidedAt ?? x.updated) >= stands);
      if (keep) decided.add(keep.id);
      if (open || keep) drop.add(c);
    };
    const asks = (c: Omit<Change, "n" | "kind" | "action">, g: ConflictGone) => push({ kind: "field.gone", action: "conflict", ...c, deleted: g });
    const about = (c: Change) => ({ ...(c.person ? { person: c.person } : {}), ...(c.family ? { family: c.family } : {}), ...(c.partners ? { partners: c.partners } : {}), ...(c.name ? { name: c.name } : {}) });
    for (const c of [...changes]) {
      if (c.kind === "contact.email" && c.action === "remove") {
        const has = loaded()?.persons.get(c.person!)?.emails?.some((x) => x.toLowerCase() === c.text!.toLowerCase());
        if (silent("contact")) drop.add(c);
        else if (!mirror && !has && says("contact")) {
          drop.add(c);
          asks({ ...about(c), text: c.text! }, { what: "contact", ref: c.person!, text: c.text! });
        } else if (!mirror && !has && loaded()) Object.assign(c, { action: "report", code: "gone" });
      } else if (c.kind === "fact.main" && c.mainOff) {
        const had = [...(loaded()?.persons.values() ?? []), ...(loaded()?.families ?? [])].flatMap((x) => x.facts).find((f) => f.id === c.was?.id)?.cites?.find((x) => x.main)?.source;
        if (silent("citation.main")) drop.add(c);
        else if (!mirror && says("citation.main") && had !== c.sourceId) {
          drop.add(c);
          asks({ ...about(c), was: c.was!, sourceId: c.sourceId! }, { what: "main", ref: c.was!.id!, text: c.sourceId! });
        }
      } else if (c.removed?.length && c.sourceId) {
        const then = loaded()?.sources?.get(c.sourceId);
        const off = silent("source.fields") ? c.removed : mirror || !says("source.fields") ? [] : c.kind === "source.reading" ? c.removed : c.removed.filter((x) => entryWords(then?.[x.field]) !== entryWords(x.was));
        if (!off.length) continue;
        if (says("source.fields")) asks({ sourceId: c.sourceId, text: off.map((x) => x.was).join(", ") }, { what: "source", ref: c.sourceId, details: off.map((x) => x.field).sort() });
        c.removed = c.removed.filter((x) => !off.includes(x));
        c.fields = (c.fields ?? []).filter((f) => !off.some((x) => x.field === f));
        if (!c.removed.length) delete c.removed;
        if (!c.fields.length) drop.add(c);
      }
    }
    // a place's position, the person's word on a house: known — the window loaded it, and a send of its tree had it
    const own = tree.personWrites;
    const sentField = (key: string) => {
      if (since || sentAgain) return true;
      if (sentLast === null) sentLast = incoming.appTree ? readSeen(tree.root, incoming.appTree) : undefined;
      return !!sentLast?.fields?.includes(key);
    };
    const goes = (known: boolean, sure: boolean, c: Omit<Change, "n" | "kind" | "action">, g: ConflictGone) => {
      if (mirror) push({ kind: "field.gone", ...(known && own ? { action: "remove" as const } : { action: "report" as const, kept: true as const }), ...c, deleted: g });
      else push({ kind: "field.gone", action: known && sure && own ? "remove" : "conflict", ...c, deleted: g });
    };
    if (says("place.map")) {
      const here = incoming.places ?? new Map<string, SPlace>();
      const still = new Set([...incoming.persons.values(), ...incoming.families].flatMap((x) => x.facts.map((f) => (f.place ? placeKey(f.place) : ""))));
      const done = new Set<string>();
      for (const [k, given] of base!.places ?? []) {
        const mine = ourPlaces.get(k);
        // (a place no fact of the file is at any more lost no position; one of several names has it under another)
        if (here.has(k) || !still.has(k) || !mine?.coords || done.has(mine.id) || mine.names.some((n) => here.has(placeKey(n.name)))) continue;
        done.add(mine.id);
        const then = loaded()?.places?.get(k);
        const at = `${mine.coords.lat} ${mine.coords.lon}`;
        const by = mine.locating?.by;
        goes(!!then && samePoint(then, given) && sentField(`place:${k}`), samePoint(given, mine.coords) && by !== "research" && by !== "adopted", { place: { name: mine.names[0]!.name, id: mine.id, ...mine.coords }, text: at }, { what: "place", ref: mine.id, text: at });
      }
    }
    if (says("houses"))
      for (const h of housesGone(tree, incoming.houses, base!.houses, loaded()?.houses))
        goes(h.known && sentField(`house:${h.key}:${h.what}`), !h.changed, { house: { what: h.what, key: h.key, town: h.town, house: h.house, id: h.id }, ...(h.text ? { text: h.text } : {}) }, { what: "house", ref: h.id, details: [h.item], ...(h.what === "name" || h.what === "location" ? { text: h.text! } : {}) });
    for (const c of changes) if (c.kind === "field.gone" && c.action !== "report" && !drop.has(c) && c.deleted && c.deleted.what !== "person") ask(c);
    if (drop.size) keepOnly(changes, (c) => !drop.has(c));
    changes.forEach((c, i) => (c.n = i + 1));
  };

  /**
   * The questions of a deletion whose thing the file has again (1222 A6): put back by the window that deleted it — it says
   * what its data hold (_STROM_BASE) and that state lacks it, this file has it. Each closes itself; one whose window only
   * has the thing from before, or from a load since, waits as ever.
   */
  const putBackAgain = () => {
    if (!incoming.standsOn || incoming.standsOn === "unsure") return;
    const open = tree.list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted && x.subject[0]);
    const held = open.length ? stated() : undefined;
    if (!held) return;
    const close = (x: Conflict) => {
      const owner = x.subject[0]!;
      push({ kind: "deletion.back", action: "correct", ...(owner.startsWith("F") ? { family: owner } : owner.startsWith("P") ? { person: owner, name: ours.persons.get(owner)?.names[0] ?? owner } : {}), text: x.title, question: x.id });
    };
    const who = (k: string) => (k.startsWith("x:") ? k : (resolve(tree, k)?.id ?? k));
    for (const x of open) {
      // whose child someone is, asked about on the way (one of two parents put back, then the other): the file gives them
      // the research's parents again, and those asked about no more
      if (x.fact === "FAMC") {
        const child = x.subject[0]!;
        const parents = (snap: Snapshot) => snap.families.filter((f) => f.partners.length && f.children.some((c) => who(c) === child)).map((f) => f.partners.map(who));
        const asked = (snap: Snapshot) => parents(snap).some((p) => (!!x.parents && famKey(p) === famKey(x.parents.partners)) || parentsText(tree, snap, p) === x.claims[1]?.value);
        const theirs = (snap: Snapshot) => parents(snap).some((p) => sameParents(child, p));
        // (the state before may have those asked about no more: a parent deleted meanwhile)
        if (!theirs(held) && theirs(incoming) && !asked(incoming)) close(x);
        continue;
      }
      // a day or a place of a fact taken off (or changed), as the research has it again
      const event = askedEvent(x);
      if (!x.gone && x.fact !== "PERSON") {
        const mine = event ? [...ours.persons.values(), ...ours.families].flatMap((o) => o.facts).find((f) => f.id === event) : undefined;
        const has = mine ? ownerIn(tree, incoming, x.subject[0]!) : undefined;
        // (the whole fact deleted meanwhile, on its own question, and back now: that state says neither side)
        const off = () => goneIn(tree, ours, held, { what: "fact", ref: event! }, (k) => sources.get(k) ?? k) === true;
        const own = mine && !OF_ITS_OWNER.has(kindOf(mine.kind)) ? has?.facts.filter((f) => (f.eid ?? f.id) === mine.id) : undefined;
        // (written anew in the window it has no number there: another's, moved to its day, is not it)
        const same = own?.length ? own : has?.facts.filter((f) => !own || !(f.eid ?? f.id));
        if (mine && same?.some((f) => factKey(f) === factKey(mine)) && (ownerSays(tree, held, x) || off()) && !ownerSays(tree, incoming, x)) close(x);
        continue;
      }
      if (!x.gone && x.claims.find((c) => c.note === "the user's edit")?.value !== "removed") continue;
      const g: ConflictGone = x.gone ?? { what: "person" as never, ref: x.subject[0]! };
      // (the state it stands on is read without its files: the question this very send of its asked)
      const lacked = g.what === "mediaDate" ? askedBySend(tree, x) === incoming.standsOn : goneIn(tree, ours, held, g, (k) => sources.get(k) ?? k);
      // (back as it was before a change of it the user has decided: the earlier one in its place)
      if (opts.instead?.has(g.ref)) {
        close(x);
        continue;
      }
      // (undefined: whom or what it is of was not in that state at all — taken off meanwhile, back now with it)
      if (lacked === false || (lacked === undefined && !/^[PFE]\d/u.test(g.ref)) || goneIn(tree, ours, incoming, g, (k) => sources.get(k) ?? k) !== false) continue;
      close(x);
    }
  };

  /**
   * A source the person's word took off a name or a couple (its question answered for the app), cited there again by the
   * window that took it off: back where it was, though an event of theirs cites it too — so it is no news to citesDiff
   * (1223 F1). After the names: the one that cited it may come back with this very send.
   */
  const citesBack = () => {
    const taken = tree.list<Conflict>("conflict").filter((x) => x.state === "resolved" && !x.retracted && x.gone?.what === "cite" && x.gone.back && x.gone.text && sideTaken(x) !== "research");
    const held = taken.length && incoming.standsOn && incoming.standsOn !== "unsure" ? stated() : undefined;
    if (!held) return;
    // (a couple's own the app gives under its marriage)
    const cited = (snap: Snapshot, owner: string): SCite[] | undefined => {
      const own = ownerIn(tree, snap, owner);
      return own && [...(own.cites ?? []), ...("names" in own ? [] : own.facts.filter((f) => f.kind === "MARR").flatMap((f) => f.cites ?? []))];
    };
    const idOfSource = (c: SCite) => sources.get(c.source) ?? c.source;
    const done = new Set<string>();
    for (const x of taken) {
      const { ref, text } = x.gone!;
      const rec: Person | Family | undefined = ref.startsWith("F") ? tree.get<Family>(ref) : resolve(tree, ref);
      if (!rec || rec.retracted || done.has(`${rec.id}|${text}`) || ownCites(rec).some((c) => c.source === text)) continue;
      const again = cited(incoming, rec.id)?.find((c) => idOfSource(c) === text);
      if (!again || cited(held, rec.id)?.some((c) => idOfSource(c) === text) !== false) continue;
      done.add(`${rec.id}|${text}`);
      // (one change of it, not also as a new one)
      for (const c of [...changes])
        if ((c.person ?? c.family) === rec.id && c.action === "add" && (c.kind === "person.cite" || c.kind === "family.cite" || (c.kind === "fact.cite" && c.fact?.kind === "MARR"))) {
          const cites = (c.kind === "fact.cite" ? c.fact!.cites : c.cites) ?? [];
          const left = cites.filter((y) => idOfSource(y) !== text);
          if (left.length === cites.length) continue;
          if (!left.length) changes.splice(changes.indexOf(c), 1);
          else if (c.kind === "fact.cite") c.fact = { ...c.fact!, cites: left };
          else c.cites = left;
        }
      push({ kind: rec.type === "person" ? "person.cite" : "family.cite", action: "add", ...(rec.type === "person" ? { person: rec.id, name: ours.persons.get(rec.id)?.names[0] ?? rec.id } : { family: rec.id, partners: rec.partners }), cites: [again], question: x.id });
    }
    changes.forEach((c, i) => (c.n = i + 1));
  };

  // witnesses of a couple the research has no marriage of: said — a marriage is never made of them
  for (const { family, part } of noMarriage) {
    const id = ours.families.find((f) => famKey(f.partners) === famKey(family.partners))?.xref;
    push({ kind: "fact.part", action: "report", code: "witness.noMarriage", ...(id ? { family: id } : {}), partners: family.partners, name: family.partners.map((k) => incoming.persons.get(k)?.names[0] ?? k).join(" & ").replace(/\//g, ""), was: { kind: "MARR" }, part });
  }

  // families: by their partners — a family of one parent by its children too (the Strom app's beta.39 sends them: one
  // father of two families, each with the children of another mother); one the app gave the other parent since, or
  // took one from, is the same family (its partners one more or one fewer, a child shared): never a second one
  const ourFamilies = new Map(tree.list<Family>("family").filter((f) => !f.retracted).map((f) => [f.id, f]));
  const ourFams = ours.families.filter((o) => o.xref && ourFamilies.has(o.xref));
  // the family as the app was given it: by its ID (the research's export), else — the app's own send (_STROM_SINCE) —
  // by its partners and children
  const givenOf = (id: string, o: SFamily) =>
    base?.families.find((b) => b.xref === id) ??
    base?.families.find((b) => famKey(b.partners) === famKey(o.partners) && (shares(b.children, o.children) || !o.children.length || !b.children.length));
  // (a couple put back: with the facts that come back with it, as they were when they went)
  // (made anew by hand, no fact of it with the research's number: its note and story were never there to be taken off)
  const baseOf = (id: string, o: SFamily, f?: SFamily): SFamily | undefined => {
    const b = givenOf(id, o);
    const restored = opts.restored?.get(id);
    if (!restored) return b;
    const { noCouple: _n, ...was } = b ?? { ...o, facts: [] };
    if (f && !f.facts.some((x) => (x.eid ?? x.id ?? "") in restored)) {
      if (!f.notes?.length) delete was.notes;
      if (!f.story) delete was.story;
    }
    return { ...was, facts: [...was.facts, ...o.facts.filter((f) => f.id && f.id in restored)] };
  };
  const taken = new Set<string>();
  const shares = (a: string[], b: string[]) => a.some((c) => b.includes(c));
  const sameKey = (k: string) => incoming.families.filter((f) => famKey(f.partners.map(idOf)) === k).length;
  const fileKids = new Set(incoming.families.flatMap((f) => f.children.map(idOf)));
  // a child of a parent alone here whom the file gives that parent and a partner: moved to them (the other parent
  // added in the app to this child only), never a conflict of parents
  const moved = new Set<string>();
  const movable = (child: string, family: string | undefined, relation: string | undefined, partners: string[]) => {
    const x = bornElsewhere(child, family, relation);
    return x && ((x.partners.length === 1 && partners.length === 2 && partners.includes(x.partners[0]!)) || givenBack(child, family, x, partners) || otherParents(child, x, partners)) ? x : undefined;
  };
  /**
   * Whether the person gave the child these parents in the app in place of the research's, having seen them there (B091):
   * the file has the child with the research's parents no more, the app was given them so. The child goes to the family
   * given, the family they leave stays with its people and its records.
   */
  const otherParents = (child: string, now: Family, partners: string[]): boolean => {
    if (!partners.length || kidsOfParents.get(famKey(now.partners))?.has(child) || onlyGone(child, partners) || waitsFor(child, "FAMC", (v) => v === parentsText(tree, incoming, partners))) return false;
    const had = (s: Snapshot) => s.families.some((f) => famKey(f.partners.map(idOf)) === famKey(now.partners) && f.children.some((c) => idOf(c) === child && !f.relations?.[c] && !f.relationsBy?.[c]));
    if (!had(base ?? incoming) || !saw(had, () => ownSends().size > 0 && tree.list<SyncInput>("input").some((i) => ownSends().has(i.id) && !i.sync?.undone && !!i.sync?.applied.some((a) => a.id === now.id && (a.do === "family.add" || a.do === "child.add" || a.do === "child.move"))))) return false;
    return !closesCircle(tree, partners.filter((p) => !p.startsWith("x:")), child);
  };
  /**
   * Whether the child went from this family to where it is by the user's word (their parents taken in the question), and
   * the window that knows them so gives the child the parents from before again: the way back, never a question the other
   * way round (1223 D4).
   */
  const givenBack = (child: string, family: string | undefined, now: Family, partners: string[]): boolean => {
    if (!family || !tree.list<Conflict>("conflict").some((q) => !q.retracted && q.parents?.at !== undefined && q.parents.child === child && q.parents.from === family && famKey(q.parents.partners) === famKey(now.partners) && sideTaken(q) === "user")) return false;
    const held = stated();
    return !!held && held.persons.has(child) && !held.families.some((f) => famKey(f.partners.map(idOf)) === famKey(partners) && f.children.some((c) => idOf(c) === child));
  };
  /** Whether the file has this couple just as the window's data had it before: nothing of it the user's edit since. */
  const stale = (partners: string[], f: SFamily): boolean => {
    if (incoming.again || partners.length !== 2) return false;
    const was = opts.held?.()?.families.find((x) => !x.noCouple && famKey(x.partners.map(idOf)) === famKey(partners));
    if (!was) return false;
    const said = (x: SFamily) => new Set([...x.children.map(idOf), ...x.facts.map(factSaid), ...(x.notes ?? []).flatMap((n) => n.split("\n")).map(noteLine), noteLine(x.story?.text ?? "")]);
    const then = said(was);
    return [...said(f)].every((x) => then.has(x));
  };
  /** Whether the research had these two as a couple withdrawn since — not one a send brought and its undo took off. */
  const deletedCouple = (partners: string[]): boolean => {
    const all = tree.list<Family>("family").filter((x) => !!x.retracted && !x.mergedInto && famKey(x.partners) === famKey(partners));
    if (!all.length) return false;
    const undone = new Set(tree.list<SyncInput>("input").filter((i) => i.sync?.undone).flatMap((i) => i.sync!.applied.filter((a) => a.do === "family.add").map((a) => a.id)));
    return all.some((x) => !undone.has(x.id));
  };
  const matchOf = (partners: string[], kids: string[], union?: Union): SFamily | undefined => {
    const free = ourFams.filter((o) => !taken.has(o.xref!));
    const k = famKey(partners);
    const same = free.filter((o) => famKey(o.partners) === k);
    if (partners.length === 2 && same.length) return same.find((o) => shares(o.children, kids)) ?? same[0];
    // one partner married to somebody unknown: the family of that partner with no child, the same union first
    if (partners.length === 1 && !kids.length) {
      const empty = same.filter((o) => !o.children.length);
      return empty.find((o) => (o.union ?? "") === (union ?? "")) ?? empty[0];
    }
    if (same.length) {
      const by = same.find((o) => shares(o.children, kids));
      if (by) return by;
      // one family of this parent here and one in the file: the same, its children added in the app
      if (same.length === 1 && sameKey(k) === 1) return same[0];
    }
    // the other parent added in the app, or taken from the family: one partner more or fewer, a child shared — never one
    // whose other children the file gives elsewhere (found on Mac: a father added to one child of a mother alone, her
    // other child given him too)
    // the unknown one named in the app: a family of one of them alone with no child, none in the file either
    if (partners.length === 2 && !kids.length) {
      // never while the file still has that one alone (a second marriage beside the first)
      const stillAlone = (k: string) => incoming.families.some((x) => x.partners.length === 1 && !x.children.length && idOf(x.partners[0]!) === k);
      const was = free.filter((o) => o.partners.length === 1 && partners.includes(o.partners[0]!) && !o.children.length && !stillAlone(o.partners[0]!));
      if (was.length === 1) return was[0];
    }
    const by = free.find((o) => shares(o.children, kids) && !o.children.some((c) => !kids.includes(c) && fileKids.has(c)) && Math.abs(o.partners.length - partners.length) === 1 && (o.partners.every((p) => partners.includes(p)) || partners.every((p) => o.partners.includes(p))) && (o.partners.length || partners.length < 2));
    if (by || partners.length !== 2) return by;
    // the couple as it was before one of them was taken from it, the children gone from it too: the same family again (1223 A2)
    const left = free.filter((o) => o.partners.length === 1 && !o.children.some((c) => fileKids.has(c)) && partners.includes(o.partners[0]!) && partnerPlace(tree, o.xref!, partners.find((p) => p !== o.partners[0])!));
    return left.length === 1 ? left[0] : undefined;
  };
  // a child the research knows as born to other parents: whose parents they are is the user's to decide against the
  // research's, never a second birth family (the parents written so far stay)
  const bornElsewhere = (child: string, family: string | undefined, relation: string | undefined) => {
    if (relation || child.startsWith("x:")) return undefined;
    return [...ourFamilies.values()].find((x) => x.id !== family && x.children.some((c) => c.person === child && c.relation === "birth" && !c.relations));
  };
  // the parents the file gives such a child are the research's but for one it has nowhere: the child was taken from
  // nobody, the person is gone from the file — asked about as a person, never a question about the parents of each child
  // (a file missing people: 17 questions of parents beside those of the people)
  const inTheFile = new Set([...incoming.persons.keys()].map(idOf));
  const onlyGone = (child: string, partners: string[]) =>
    [...ourFamilies.values()].some(
      (x) => x.partners.length > partners.length && x.children.some((c) => c.person === child && c.relation === "birth") && partners.every((p) => x.partners.includes(p)) && x.partners.every((p) => partners.includes(p) || !inTheFile.has(p)),
    );
  const parentsConflict = (child: string, partners: string[], family: string | undefined) => {
    if (onlyGone(child, partners)) return;
    // asked once: the same parents in a conflict still open are nothing new
    const theirs = parentsText(tree, incoming, partners);
    if (tree.list<Conflict>("conflict").some((x) => x.state === "open" && x.fact === "FAMC" && x.subject[0] === child && x.claims[1]?.value === theirs)) return;
    push({ kind: "child.parents", action: "conflict", person: child, name: incoming.persons.get(child)?.names[0] ?? child, partners, ...(family ? { family } : {}), child });
  };
  // the children the file gives the same parents, in however many families (the Strom app draws a "?" per child of one
  // parent and sends a family each — found on Mac: "Marta × Marta" conflicts, her other children said to be gone)
  const kidsOfParents = new Map<string, Set<string>>();
  for (const f of incoming.families) {
    const k = famKey(f.partners.map(idOf));
    const set = kidsOfParents.get(k) ?? kidsOfParents.set(k, new Set()).get(k)!;
    for (const c of f.children) set.add(idOf(c));
  }
  /** The research's birth family of a child whose parents are these: the same family, split in the file. */
  const sameParents = (child: string, partners: string[]) =>
    partners.length > 0 && [...ourFamilies.values()].some((x) => famKey(x.partners) === famKey(partners) && x.children.some((c) => c.person === child && c.relation === "birth"));
  const familiesDone = timed.open("families");
  for (const f of incoming.families) {
    const partners = f.partners.map(idOf);
    const kids = f.children.map(idOf);
    const fileKey = (c: string) => f.children[kids.indexOf(c)] ?? c;
    // a child tied otherwise to each parent: "split" where one word for both is wanted, each parent's tie beside it
    const rel = (c: string) => f.relations?.[fileKey(c)] ?? (f.relationsBy?.[fileKey(c)] ? "split" : undefined);
    const tiesOf = (cs: string[]) => {
      const out: Record<string, Record<string, string>> = {};
      for (const c of cs) {
        const by = f.relationsBy?.[fileKey(c)];
        if (by) out[c] = Object.fromEntries(Object.entries(by).map(([p, r]) => [idOf(p), r]));
      }
      return Object.keys(out).length ? { ties: out } : {};
    };
    const o = matchOf(partners, kids, f.union);
    const fam = o ? ourFamilies.get(o.xref!) : undefined;
    if (!o || !fam) {
      if (!partners.length && !kids.length) continue;
      // a child already the research's with these very parents: nothing new of them, nothing to decide
      const home = kids.filter((c) => !rel(c) && sameParents(c, partners));
      const moves = kids.filter((c) => !home.includes(c)).map((c) => [c, movable(c, undefined, rel(c), partners)] as const).filter((m): m is readonly [string, Family] => !!m[1]);
      const elsewhere = kids.filter((c) => !home.includes(c) && bornElsewhere(c, undefined, rel(c)) && !moves.some(([m]) => m === c));
      for (const c of elsewhere) parentsConflict(c, partners, undefined);
      const rest = kids.filter((c) => !home.includes(c) && !elsewhere.includes(c) && !moves.some(([m]) => m === c));
      // (these very parents' family of the research, split in the file: the children moved to it, never to one made anew)
      const split = partners.length === 2 ? [...ourFamilies.values()].find((x) => famKey(x.partners) === famKey(partners)) : undefined;
      const move = () => {
        for (const [c, x] of moves) {
          moved.add(`${x.id}|${c}`);
          push({ kind: "child.moved", action: "add", family: x.id, partners, child: c, person: c, name: incoming.persons.get(fileKey(c))?.names[0] ?? c, ...(split ? { text: split.id } : {}) });
        }
      };
      // one parent and none of their children left: nothing of a family to write — unless it is one partner married to
      // somebody unknown (the Strom app's beta.55: a "?" with no child), something of a couple said of it
      const alone = partners.length === 1 && !kids.length && !!(f.union || f.facts.length || f.cites?.length || f.notes?.length);
      if ((partners.length < 2 || home.length || split) && !rest.length && !alone) {
        if (split) move();
        if (split || !moves.length) continue;
      }
      // a couple deleted in the research or in another window, this one only having it from before: the deletion stands
      if (!mirror && !moves.length && stale(partners, f) && deletedCouple(partners)) {
        push({ kind: "family.new", action: "report", kept: true, partners, text: "" });
        continue;
      }
      // the family made first, the children moved to it after
      // a new family with its facts, their sources and the people they name
      push({ kind: "family.new", action: "add", partners, text: rest.map((c) => (rel(c) && rel(c) !== "split" ? `${c}:${rel(c)}` : c)).join(" "), ...tiesOf(rest), ...(f.noCouple ? { noCouple: true as const } : {}), ...(f.union ? { union: f.union } : {}) });
      if (partners.length) {
        for (const x of f.facts) push({ kind: "fact.new", action: "add", partners, fact: x, ...((x.cites ?? []).some((c) => reads(c.source)) ? { reads: true } : {}) });
        citesDiff({ partners }, f.cites, undefined, undefined);
        for (const t of f.notes ?? []) push({ kind: "note.new", action: "add", partners, text: t });
        storyDiff({ partners }, f.story, undefined, undefined);
      }
      move();
      continue;
    }
    taken.add(fam.id);
    const b = baseOf(fam.id, o, f);
    // a partner taken from it in another window, this one only having them from before: they and what went with them
    // stay away
    const away = mirror ? [] : partners.filter((p) => !o.partners.includes(p) && !p.startsWith("x:") && !!partnerPlace(tree, fam.id, p));
    const before = away.length > 0 && stale(partners, f);
    if (before) for (const p of away) push({ kind: "partner.new", action: "report", kept: true, family: fam.id, partners: o.partners, person: p, name: incoming.persons.get(p)?.names[0] ?? p });
    // its partners as the research has them, the one the app added next to them
    for (const p of partners) if (!o.partners.includes(p) && !(before && away.includes(p))) push({ kind: "partner.new", action: "add", family: fam.id, partners: o.partners, person: p, name: incoming.persons.get(p)?.names[0] ?? p, ...(f.noCouple ? { noCouple: true as const } : {}) });
    for (const p of o.partners)
      if (!partners.includes(p) && b?.partners.includes(p) && !partial && incoming.persons.has(p)) push({ kind: "partner.gone", ...gone(had("persons", p) || again.has(`${fam.id}|${p}`)), family: fam.id, partners, person: p, name: ours.persons.get(p)?.names[0] ?? p });
    const known = new Set([...o.children, ...(b?.children ?? [])]);
    for (const c of kids)
      if (!known.has(c)) {
        const x = movable(c, fam.id, rel(c), partners);
        if (x) {
          moved.add(`${x.id}|${c}`);
          push({ kind: "child.moved", action: "add", family: x.id, partners, child: c, person: c, name: incoming.persons.get(fileKey(c))?.names[0] ?? c, text: fam.id });
        } else if (bornElsewhere(c, fam.id, rel(c))) parentsConflict(c, partners, fam.id);
        else push({ kind: "child.new", action: "add", family: fam.id, partners, child: c, ...(rel(c) && rel(c) !== "split" ? { text: rel(c) } : {}), ...tiesOf([c]) });
      }
    // how a child the research has here is tied to each parent (the app's step-, adoptive or foster child): the file's
    // word added where the research says birth, the user's edit since it was given taken — else only said; a word the
    // research has none for, said (found on Mac: a stepchild lost both ways, nothing said)
    for (const c of kids) {
      if (!o.children.includes(c) || c.startsWith("x:")) continue;
      for (const said of f.relationsUnknown?.[fileKey(c)] ?? []) push({ kind: "child.relation", action: "report", code: "relation.unknown", family: fam.id, partners, child: c, person: c, name: incoming.persons.get(fileKey(c))?.names[0] ?? c, text: said });
      const shared = o.partners.filter((p) => partners.includes(p));
      if (!shared.length) continue;
      const theirs = Object.fromEntries(shared.map((p) => [p, tieOf(f, fileKey(c), f.partners[partners.indexOf(p)] ?? p)]));
      const mine = Object.fromEntries(shared.map((p) => [p, tieOf(o, c, p)]));
      const given = b?.children.includes(c) ? Object.fromEntries(shared.map((p) => [p, tieOf(b, c, p)])) : undefined;
      // the app has no word for unknown: its birth (Natural, or nothing said) is the research's unknown given back, never
      // a change (K1215: _MREL Unknown came back Natural, said not written at every send)
      const tie = (t: string, x: string) => t === x || (t === "birth" && x === "unknown");
      const same = (x: Record<string, string>, y: Record<string, string>) => shared.every((p) => tie(x[p]!, y[p]!));
      if (same(theirs, mine) || (given && same(theirs, given))) continue;
      // only more said where the research says birth or unknown: the file's word; the user's edit of what was given:
      // theirs; a tie the file no longer names (a copy of the app from an export that did not give it: PEDI step it never
      // read) only said
      const open = (x: string) => x === "birth" || x === "unknown";
      const less = shared.some((p) => theirs[p] === "birth" && !open(mine[p]!));
      const adds = shared.every((p) => tie(theirs[p]!, mine[p]!) || open(mine[p]!));
      // a tie the app was given and no longer says: the child's own now — of a copy that sent the tie itself; else (the
      // first send of a tree of the app that names itself), the research not knowing whether it read it, asked
      const own = !mirror && less && !partial && !!incoming.appTree && !!given && same(given, mine) && shared.every((p) => theirs[p] === mine[p] || theirs[p] === "birth" || (mine[p] === "unknown"));
      const action = own && since ? "correct" : less ? "report" : adds ? "add" : given && same(given, mine) ? "correct" : "report";
      // what is written: the file's word, the research's unknown kept where the app could only say birth
      const word = Object.fromEntries(shared.map((p) => [p, tie(theirs[p]!, mine[p]!) ? mine[p]! : theirs[p]!]));
      push({ kind: "child.relation", action, family: fam.id, partners, child: c, person: c, name: incoming.persons.get(fileKey(c))?.names[0] ?? c, ties: { [c]: word }, text: shared.map((p) => `${p}:${word[p]}`).join(" "), ...(own ? { gone: true as const } : {}) });
    }
    // the couple deleted in the app, their children with them still (its _STROM_NO_COUPLE): its facts go with it
    if (!mirror && f.noCouple && partners.length === 2 && o.partners.length === 2 && b?.partners.length === 2 && !b.noCouple && !fam.noCouple && !partial)
      push({ kind: "couple.gone", action: "report", family: fam.id, partners });
    const both = [...new Set([...o.partners, ...partners])];
    if (before) continue;
    factsDiff({ family: fam.id, partners: both }, f.facts, o.facts, b?.facts, true, f.cites, f.said ?? "");
    citesDiff({ family: fam.id, partners: both }, f.cites, fam, b?.cites, f.facts);
    // (no such couple in it at all: put back, or made here, nothing the window has from before)
    // (someone of it put back: the state its window had has the family of the other alone, by a child of theirs)
    const loadedFams = base && b ? loaded()?.families : undefined;
    const hadIt = loadedFams?.find((x) => x.xref === fam.id || (x.partners.length > 0 && famKey(x.partners) === famKey(o.partners))) ?? loadedFams?.find((x) => shares(x.children, o.children) && x.partners.every((p) => o.partners.includes(p))) ?? (loadedFams ? { notes: [] } : undefined);
    notesDiff({ family: fam.id, partners: both }, f.notes, [o.said ?? "", b?.said ?? "", ...(base && !b ? [] : stillThere(earlierNoteTexts(fam), b, hadIt))], o.facts, fam.notes, base ? (b?.notes ?? []) : undefined, f.said ?? "", b?.facts);
    storyDiff({ family: fam.id, partners: both }, f.story, o.story, base ? (b?.story ?? null) : undefined);
    // how the couple is bound (no record proves it): the user's word where it changed since given, or where the research
    // has none; another word with nothing to stand on only said; none in the file takes nothing away (an older app)
    // (the one partner's married or divorced is the couple's facts' to say once the unknown one is named)
    const said = (u: Union | undefined) => (partners.length === 2 && (u === "married" || u === "divorced") ? "" : (u ?? ""));
    // a "?" of one child: the Strom app never writes its union (married is its every family's, "to itself"; it has no
    // "none" to set) — nothing in the file is nothing taken away (found on Mac: F0001 lost married at each send)
    const mute = partners.length === 1 && kids.length === 1 && !f.union;
    // a parent taken from the two in the app: the one left "married" by the couple's own facts is no edit of the union
    const left = !mirror && partners.length === 1 && o.partners.length === 2 && (f.union === "married" || f.union === "divorced");
    if (!mute && !left && (f.union ?? "") !== said(o.union) && (!b || said(b.union) !== (f.union ?? "")) && (f.union || b)) {
      const action = mirror || b || !o.union ? "correct" : "report";
      push({ kind: "family.union", action, family: fam.id, partners: both, ...(f.union ? { union: f.union } : {}), wasUnion: o.union ?? "" });
    }
    if (b && !partial) {
      const now = new Set([...kids, ...(kidsOfParents.get(famKey(partners)) ?? [])]);
      for (const c of b.children) if (!now.has(c) && o.children.includes(c) && incoming.persons.has(c)) push({ kind: "child.gone", ...gone(had("children", `${famKey(f.partners)}|${c}`) || again.has(`${fam.id}|${c}`)), family: fam.id, partners, child: c, person: c, name: ours.persons.get(c)?.names[0] ?? incoming.persons.get(c)?.names[0] ?? c });
    }
  }
  familiesDone();

  // a family of the research the file has no more at all: its couple, or the only child of a parent, deleted in the app
  if (!mirror && base && !partial)
    for (const o of ourFams) {
      if (taken.has(o.xref!)) continue;
      const b = baseOf(o.xref!, o);
      const here = o.partners.filter((p) => incoming.persons.has(p));
      if (!b || !here.length) continue;
      const k = famKey(o.partners);
      for (const c of b.children)
        if (o.children.includes(c) && incoming.persons.has(c) && !kidsOfParents.get(k)?.has(c)) push({ kind: "child.gone", action: "report", family: o.xref!, partners: o.partners, child: c, person: c, name: ours.persons.get(c)?.names[0] ?? c });
      if (o.partners.length === 2 && here.length === 2 && b.partners.length === 2 && !sameKey(k)) push({ kind: "couple.gone", action: "report", family: o.xref!, partners: o.partners });
    }

  // a child moved to the other parent added in the app: no longer in the family of the one, nothing gone
  if (moved.size) {
    for (let i = changes.length - 1; i >= 0; i--) if (changes[i]!.kind === "child.gone" && moved.has(`${changes[i]!.family}|${changes[i]!.child}`)) changes.splice(i, 1);
    changes.forEach((c, i) => (c.n = i + 1));
  }

  if (base) (mirror ? mirroredGone : deletedHere)();

  // places on the map: no record proves a position, so the user's is taken — set where the research has none,
  // or changed in the app since it was given (the research's as it was given); anything else only when picked
  const ourPlaces = researchPlaces(tree);
  for (const [k, p] of incoming.places ?? []) {
    const mine = ourPlaces.get(k);
    const here = mine?.coords;
    if (here && samePoint(here, p)) continue;
    const given = base?.places?.get(k);
    if (given && samePoint(given, p)) continue; // as it was given: the research moved it since
    const action = !here || (given && samePoint(given, here)) || mirror ? "set" : "pick";
    push({ kind: "place.coords", action, place: { ...p, ...(mine ? { id: mine.id } : {}), ...(here ? { was: here } : {}) } });
  }
  // what the person said of a house in the app (its _HOUSE or JSON houses, core/housesync.ts): their name, a number the
  // research lacks, two houses joined or told apart, their point, its marks — never anything taken away; a house of a
  // municipality the research has no place of and nobody of the tree lived in, a house it does not know: only said
  // against what the copy stands on and, when other sends of its tree of the app wrote since (another window), what it
  // was given at its _STROM_HEAD too: a house it has as it was given is no edit, what those sends wrote of it stands
  const housesGiven = incoming.houses?.size ? [base?.houses, ...(base && incoming.head && after && !since ? [snapshotAt(tree, incoming.head)?.houses] : [])] : [];
  for (const h of planHouses(tree, incoming.houses, housesGiven)) {
    const said = h.what === "town" || h.what === "unknown";
    push({
      kind: `house.${h.what}`,
      action: said ? "report" : h.what === "name" || h.what === "location" ? "user" : "add",
      ...(said ? { code: h.what === "town" ? ("house.town" as const) : ("house.unknown" as const) } : {}),
      text: h.name ?? h.number?.number ?? h.same?.key ?? (h.location ? `${h.location.lat} ${h.location.lon}` : undefined) ?? h.reveal?.join(", ") ?? (h.key || h.town),
      house: h,
    });
  }
  // the bounds of a lineage the user set in the app: where the file says them (_STROM_LINES), against what the research
  // gave the app at _STROM_HEAD when it gave them (an app that keeps them: APP_READS_LINES) — else the file's are the truth
  // (a copy that stands on a send, _STROM_SINCE: against what that send said — one set and sent, then taken off, is taken off)
  const lineIds = (snap: Snapshot) => [...snap.persons].flatMap(([key, p]) => ((id) => (id ? [{ key, id, p }] : []))(key.startsWith("x:") ? key : resolve(tree, key)?.id));
  if (incoming.lines) {
    const saidIn = (snap: Snapshot) => {
      const out = new Map<string, LineMark>();
      for (const { id, p } of lineIds(snap)) if (p.line && out.get(id) !== "FOUNDER") out.set(id, p.line);
      return out;
    };
    const present = new Set(lineIds(incoming).map((x) => x.id));
    const given = !since?.lines && incoming.head && appReadsLines(new Settings(tree.env, {}), incoming.appVersion) ? lineagesAt(tree, incoming.head) : undefined;
    for (const c of planLines(lineMarks(tree), saidIn(incoming), (id) => !partial && present.has(id), since?.lines ? saidIn(since) : given ? lineMarks(tree, given) : undefined)) {
      const p = incoming.persons.get(c.person);
      push({ kind: "lineage.mark", action: "set", person: c.person, ...(p?.names[0] ? { name: p.names[0] } : {}), text: c.mark ?? "", line: c });
    }
  }
  // the names of lineages the user gave by hand (spec 207), by the same rule: where the file says them (_STROM_LINE_NAMES)
  if (incoming.lineNames) {
    const saidIn = (snap: Snapshot) => {
      const out = new Map<string, string>();
      const all = lineIds(snap);
      // of two the research has as one since: the name of the one it kept
      for (const { key, id, p } of [...all.filter((x) => x.key === x.id), ...all.filter((x) => x.key !== x.id)]) if (p.lineName && !out.has(id)) out.set(id, p.lineName);
      return out;
    };
    const present = new Set(lineIds(incoming).map((x) => x.id));
    // a send before this one without the mark was of an app that had not seen a name: none it could take off
    const given = !since && incoming.head && appReadsLineNames(new Settings(tree.env, {}), incoming.appVersion) ? lineNamesAt(tree, incoming.head) : undefined;
    for (const c of planLineNames(lineNames(tree), saidIn(incoming), (id) => !partial && present.has(id), since ? saidIn(since) : given ? lineNames(tree, given) : undefined)) {
      const p = incoming.persons.get(c.person);
      push({ kind: "lineage.name", action: c.damaged ? "report" : "set", ...(c.damaged ? { code: "lineage.damaged" as const } : {}), person: c.person, ...(p?.names[0] ? { name: p.names[0] } : {}), text: c.name ?? "", lineName: c });
    }
  }
  // the order of a person's marriages the user set by hand in the app (spec 152), the user's data as their contact: an
  // order by hand the file has otherwise than the research written (after the families this send makes, whose IDs it
  // names); without the copy given, only where the research has none by hand (else picked). The file's order without
  // the mark is the user's "by the dates" only where the copy given had it by hand and the app keeps the mark (an older
  // one never writes it) — the families' order kept, only the mark taken off.
  {
    const knows = incoming.format === "strom-json" ? (incoming.dataVersion ?? 0) >= APP_DATA_FAMS_ORDER : appKnowsFamsOrder(new Settings(tree.env, {}), incoming.appVersion, false);
    const ordered = (l: string[] | undefined) => (l ?? []).map((k) => famKey(k.split("+").map(idOf))).join("\n");
    for (const [key, p] of incoming.persons) {
      if (removed.has(key)) continue;
      const id = key.startsWith("x:") ? undefined : resolve(tree, key)?.id;
      const o = id ? ours.persons.get(id) : undefined;
      if (!key.startsWith("x:") && !o) continue;
      const b = base?.persons.get(key);
      const name = p.names[0] ?? "?";
      if (p.famsManual && p.fams) {
        if (o?.famsManual && ordered(o.fams) === ordered(p.fams)) continue;
        // as the app was given it: the research's since (a family merged, taken off) stands
        if (b?.famsManual && ordered(b.fams) === ordered(p.fams)) continue;
        // the spouses in that order, as the file names them ("?" a family of one partner)
        const text = p.fams.map((k, i) => `${i + 1}. ${k.split("+").filter((x) => x !== key).map((x) => incoming.persons.get(x)?.names[0]?.replace(/\//g, "").replace(/\s+/g, " ").trim() || "?").join(", ") || "?"}`).join(" · ");
        push({ kind: "marriage.order", action: !b && o?.famsManual ? "pick" : "user", person: id ?? key, name, text, order: p.fams });
      } else if (knows && !partial && b?.famsManual && o?.famsManual) push({ kind: "marriage.order", action: "remove", person: id!, name });
    }
  }
  // the IDs a person or a family of the research had in a family tree the app imported (its blocks, spec 066 K3.2) that
  // the research does not keep yet: a change of its own — a send that brings nothing else is written too; a new person
  // or family gets its IDs with it (no change of its own); IDs the research has all already are no change
  for (const c of idsToAdd(tree, incoming)) push(c);
  // the files of the app's tree: only added (a record, a place, a portrait's new version), never conflicts, in every state
  const mediaCarried = timed("files", () => planMedia(tree, incoming, ours, sources, { based: !!base, whole: !!opts.mediaApp && !partial, ...(incoming.fields ? { dates: says("media.date"), asks: !!base && !mirror && !partial } : {}) }, changes, push));
  if (base && !partial) fieldsGone();
  if (base && !mirror) putBackAgain();
  if (base && !mirror) citesBack();
  if (incoming.head && opts.takenBack !== false && !sentAgain) takenBack(tree, incoming, edits, changes);
  // a send of the app (`sent`: it came through the bridge) with nothing to stand on (no _STROM_HEAD, no _STROM_SINCE the research still has —
  // found on Mac after the app set itself back to its state before a load): nobody picks from a send the bridge wrote,
  // so nothing waits "to pick" with nothing to pick — a value it has otherwise than the research is the user's to decide
  // (a conflict; the user's word in an archive or with sync.edits user), the one other value of a kind there may be
  // more of (an occupation) that value edited, never a second fact beside it; anything else only said
  if (!base && opts.sent) {
    const decide = edits === "user" || mirror ? "user" : "conflict";
    const fresh = new Map<string, Change[]>();
    for (const c of changes)
      if (c.kind === "fact.new" && c.person && c.fact && !c.person.startsWith("x:") && !ONE.has(kindOf(c.fact.kind)))
        (fresh.get(`${c.person}|${kindOf(c.fact.kind)}`) ?? fresh.set(`${c.person}|${kindOf(c.fact.kind)}`, []).get(`${c.person}|${kindOf(c.fact.kind)}`)!).push(c);
    for (const [k, news] of fresh) {
      const [person, kind] = k.split("|") as [string, string];
      const theirs = new Set((incoming.persons.get(person)?.facts ?? []).map(factKey));
      const gone = (ours.persons.get(person)?.facts ?? []).filter((o) => kindOf(o.kind) === kind && o.id && !theirs.has(factKey(o)));
      if (news.length !== 1 || gone.length !== 1) continue;
      const c = news[0]!;
      if (openConflict(tree, person, c.fact!)) Object.assign(c, { action: "report" as const, code: "conflict.open" as const });
      else Object.assign(c, { kind: "fact.changed" as const, action: decide, was: gone[0] });
    }
    for (const c of changes) {
      if (c.action !== "pick") continue;
      if ((c.kind === "fact.differs" || c.kind === "fact.detail") && c.was?.id && c.fact)
        Object.assign(c, openConflict(tree, c.person ?? c.family, c.fact) ? { action: "report" as const, code: "conflict.open" as const } : { action: decide });
      else Object.assign(c, { action: "report" as const });
    }
  }
  // a change not written leaves out the sources the user gave its fact too: said with it, never lost in silence
  for (const c of changes) {
    if ((c.action !== "report" && c.action !== "pick") || !c.fact?.cites?.length || c.kind === "fact.main" || c.kind === "fact.uncite") continue;
    const mine = c.was?.id ? eventById(tree, c.was.id, c.family ?? c.person) : undefined;
    const has = new Set(mine?.citations.map((x) => x.source) ?? []);
    const left = c.fact.cites.filter((x) => !has.has(sources.get(x.source) ?? x.source)).map((x) => x.source);
    if (left.length) c.uncited = [...new Set(left)];
  }
  // the groups of a surname's forms and the rejections the user decided in the app: three states as the rest — against
  // what the research gave the app at _STROM_HEAD, only when it gave them (an app that reads them: APP_READS_SURNAME_GROUPS)
  if (incoming.surnames) {
    const given = incoming.head && appReadsSurnameGroups(new Settings(tree.env, {}), incoming.appVersion) ? surnamesAt(tree, incoming.head) : undefined;
    for (const c of planSurnames(readSurnames(tree), incoming.surnames, given))
      push({
        kind: c.how === "warning" ? "surname.warning" : c.list === "groups" ? "surname.group" : "surname.reject",
        action: c.how === "kept" || c.how === "warning" ? "report" : c.how,
        ...(c.how === "kept" ? { code: "surname.kept" as const } : c.how === "warning" ? { code: "surname.warning" as const } : {}),
        text: formsSaid(c.forms),
        surname: c,
      });
  }
  return { changes, sources, readings, base: !!base, ...(incoming.head ? { head: incoming.head } : {}), partial, identity, ...(mended ? { mended } : {}), ...(waiting.size ? { waiting: [...waiting].sort() } : {}), ...(decided.size ? { decided: [...decided].sort() } : {}), ...(mediaCarried ? { mediaCarried } : {}), ...(missingNow ? { missing: missingNow } : {}) };
}

/** The day a file was written (its HEAD's DATE, "28 OCT 2026" → 2026-10-28). */
function headDay(head: GedNode): string | undefined {
  const m = /^(\d{1,2}) ([A-Z]{3}) (\d{4})$/u.exec((val(head, "DATE") ?? "").trim().toUpperCase());
  const month = m ? ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].indexOf(m[2]!) + 1 : 0;
  return m && month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[1]!.padStart(2, "0")}` : undefined;
}

/** The header's notes of a surname's forms (each its marker on its first line, a group a line after it). */
function surnameMarksOf(head: GedNode): SurnameMarks | undefined {
  let marks: SurnameMarks | undefined;
  for (const n of children(head, "NOTE")) {
    const [first, ...rest] = n.value.replace(/\r\n?/g, "\n").split("\n");
    const list = first?.trim() === SURNAME_GROUPS_MARK ? "groups" : first?.trim() === SURNAME_REJECTIONS_MARK ? "rejected" : undefined;
    if (!list) continue;
    marks ??= { warnings: [] };
    readMarkLines(list, rest, marks);
  }
  const day = marks ? headDay(head) : undefined;
  return marks && day ? { ...marks, day } : marks;
}

/** The input of a send the research has: written, taken back since, or one that brought nothing new (none then); undefined: it never took it. */
function takenIn(tree: Tree, r: Received): { input?: SyncInput } | undefined {
  // a send written, taken back — or one that brought nothing new (its copy is what the app had then all the same)
  if (!TAKEN.has(r.state)) {
    // written, and its writer ended before it said so (the computer went off, 28 Dec 2026): its input tells
    const input = tree.list<SyncInput>("input").find((i) => i.sync && i.name === r.file);
    return input ? { input } : undefined;
  }
  if (r.state !== "nothing" && !r.input) return undefined;
  const input = r.input ? tree.get<SyncInput>(r.input) : undefined;
  return r.input && !input?.sync ? undefined : input ? { input } : {};
}

/** The HEAD of a send's file, whole (the first record after it is there); the file is mostly images, its rest is not read. */
function headText(file: string): string {
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.alloc(262_144);
    const text = buf.toString("utf8", 0, fs.readSync(fd, buf, 0, buf.length, 0));
    return /[\r\n]0 @/u.test(text) ? text : fs.readFileSync(file, "utf8");
  } finally {
    fs.closeSync(fd);
  }
}

/** The copy a send stands on, as it says it; of one an older strom took, from its file (waiting, or kept). */
function standsOf(root: string, r: Received): { since?: string; base?: string } | undefined {
  if (r.stands) return r.stands;
  for (const f of [r.file, r.keptAs])
    try {
      if (f) return sendMarks(headText(path.join(root, SYNC_INBOX, f))).stands;
    } catch {
      // the other place
    }
  return undefined;
}

/**
 * The send the research took last of those a send of the app stands on — itself where it was written. The app names the
 * one before (_STROM_SINCE) as soon as it was answered, 202 as well: one that waited, was replaced by a newer one, thrown
 * away or failed the research never had, and nothing can be counted against it (found 28 Dec 2026: an occupation added,
 * sent, taken off and sent again while the research was busy stayed in it — taken for another window's). What such a send
 * changed is in the ones after it, all of it against the last one written. `held`: what its window's data hold — by its
 * _STROM_BASE where it says one. "none": none of them written, up to the state the app loaded; undefined: not known
 * (its record gone, another tree's). One the research wrote whose answer never reached the app is named by none of them:
 * `unanswered`.
 */
function writtenBefore(tree: Tree, all: Map<string, Received>, intake: string, appTree: string | undefined, held: boolean): string | undefined {
  const seen = new Set<string>();
  for (let on: string | undefined = intake; ; ) {
    if (on === undefined) return "none";
    if (on === "unsure") return on;
    const r: Received | undefined = all.get(on);
    if (!r || seen.has(on) || (appTree && r.tree && r.tree !== appTree)) return undefined;
    if (takenIn(tree, r)) return on;
    seen.add(on);
    const lost = unanswered(tree, all, r);
    if (lost) return lost;
    const stands = standsOf(tree.root, r);
    if (!stands) return undefined;
    on = (held ? stands.base : undefined) ?? stands.since;
  }
}

/**
 * A send the research wrote though its answer never reached the app (28 Dec 2026: an occupation added, sent, the
 * connection lost; sent again, then taken off — it stayed): the app sent the same once more (`r`, never written itself),
 * standing on what it stood on before, and names that one alone. Only where it is sure that `r` is that very copy, edited
 * further or not: of the same tree and device, standing on the same send, with all the first one brought in it and
 * nothing the first one took off. Else undefined, and what it wrote stays.
 */
function unanswered(tree: Tree, all: Map<string, Received>, r: Received): string | undefined {
  const on = standsOf(tree.root, r);
  if (!on || !r.tree) return undefined;
  const before = [...all.values()]
    .filter((w) => {
      if (w.intake === r.intake || w.tree !== r.tree || w.client?.id !== r.client?.id || Date.parse(w.at) > Date.parse(r.at)) return false;
      const its = w.state === "written" || w.state === "pending" ? standsOf(tree.root, w) : undefined;
      return !!its && its.since === on.since && its.base === on.base && !!takenIn(tree, w)?.input;
    })
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  for (const w of before) {
    const first = sentCopy(tree, w);
    let again: Snapshot | undefined;
    try {
      again = first && copyOfSend(tree, r, takenIn(tree, w)?.input);
    } catch {
      // a file nobody can read any more: nothing sure
    }
    if (!first || !again || first.head !== again.head) continue;
    const from = (first.since ? sinceBase(tree, first) : undefined) ?? (first.head ? snapshotAt(tree, first.head) : undefined);
    if (!from) continue;
    const [had, has, says] = [saidIn(from), saidIn(first), saidIn(again)];
    const [brought, took] = [[...has].filter((k) => !had.has(k)), [...had].filter((k) => !has.has(k))];
    if (brought.length + took.length && brought.every((k) => says.has(k)) && !took.some((k) => says.has(k))) return w.intake;
  }
  return undefined;
}

/** A send the research took as it came, its people and sources under the research's IDs, while its file is kept. */
export function sentCopy(tree: Tree, r: Received): Snapshot | undefined {
  return sinceBase(tree, { ...readGedcom("0 HEAD\n0 TRLR\n"), ...(r.tree ? { appTree: r.tree } : {}), since: r.intake });
}

/** A send an older strom took across sends never written (`acrossUnwritten`). */
export interface AcrossUnwritten {
  /** What the window that sent it had sent and the research written before, and what it sent now: both under the research's IDs. */
  was: Snapshot;
  now: Snapshot;
  /** The state of the research the app had loaded (_STROM_HEAD). */
  head: string;
  /** The sends written since that state up to `was`, the oldest first, each with its commit. */
  sends: { commit: string; input: string }[];
}

/**
 * A send a strom before 1.47 took (it says no `stands`) though the one it names before it was never written: that strom
 * had nothing to count it against, and what the user had taken back in the app meanwhile stayed in the research (e0450c50).
 * Undefined where nothing is sure: the send before was written, a record or a file of the chain is gone, the window does
 * not say what its data hold (_STROM_BASE) and is not on the device of the send before, the state the app had loaded is
 * not in the history, only a part of the tree was sent or many people were missing in it (asked already).
 */
export function acrossUnwritten(tree: Tree, r: Received, all: Map<string, Received>): AcrossUnwritten | undefined {
  if (r.stands || !r.tree || r.missing || (r.state !== "written" && r.state !== "nothing")) return undefined;
  const on = standsOf(tree.root, r);
  const before = on?.since ? all.get(on.since) : undefined;
  if (!on?.since || !before || takenIn(tree, before)) return undefined;
  const last = writtenBefore(tree, all, on.since, r.tree, false);
  const held = on.base ? writtenBefore(tree, all, on.base, r.tree, true) : last;
  const from = last && held ? all.get(held) : undefined;
  if (!from || (!on.base && (!r.client || from.client?.id !== r.client.id))) return undefined;
  const now = sentCopy(tree, r);
  const was = now?.head ? sentCopy(tree, from) : undefined;
  if (!now?.head || !was || now.persons.size < was.persons.size / 2) return undefined;
  const sends = sendsWritten(tree, now.head, (x) => x.tree === r.tree && Date.parse(x.at) <= Date.parse(from.at), RECEIVED_KEEP);
  return sends?.length ? { was, now, head: now.head, sends } : undefined;
}

/** A copy of the app that stands on sends the research never took: on the last one before them it did (`writtenBefore`). */
function standsOnWritten(tree: Tree, snap: Snapshot): Snapshot {
  if (!snap.since) return snap;
  const all = new Map(receivedAll(tree.root).map((r) => [r.intake, r]));
  const since = writtenBefore(tree, all, snap.since, snap.appTree, false);
  // not known: as it says, the rules of such a copy hold (sinceBase finds none)
  if (!since || since === "unsure") return snap;
  if (since === "none") {
    // it stands on what the app loaded (_STROM_HEAD), its edits since
    delete snap.since;
    delete snap.standsOn;
    return snap;
  }
  if (snap.standsOn && snap.standsOn !== "unsure") {
    const held = writtenBefore(tree, all, snap.standsOn, snap.appTree, true);
    // (a window whose data hold no send written: older than the one named, as one that does not know)
    if (held) snap.standsOn = held === "none" ? "unsure" : held;
  }
  snap.since = since;
  return snap;
}

/**
 * The send a copy of the app says it is a copy of (_STROM_SINCE R…, the app's beta.34): that send as it came, kept, its
 * new people and sources under the IDs the research gave them — the user's edits since are what differs from it (what
 * the research wrote after _STROM_HEAD the app lacks: never taken for removed). Its copy gone (tidied): undefined, the
 * rule before it holds.
 */
function sinceBase(tree: Tree, incoming: Snapshot): Snapshot | undefined {
  if (!incoming.since) return undefined;
  const r = receivedAll(tree.root).find((x) => x.intake === incoming.since);
  const taken = r && takenIn(tree, r);
  if (!r || !taken) return undefined;
  if (incoming.appTree && r.tree && r.tree !== incoming.appTree) return undefined;
  try {
    const read = copyOfSend(tree, r, taken.input);
    if (!read) return undefined;
    const copy = standsOnWritten(tree, read);
    if (hasWords(tree, copy)) wordsFound(tree, copy, (copy.since !== incoming.since && sinceBase(tree, copy)) || (copy.head ? snapshotAt(tree, copy.head) : undefined));
    return copy;
  } catch {
    return undefined;
  }
}

/** The file of a send as it is kept, the people and sources `input` brought from it under the IDs the research gave them; none kept: undefined. */
function copyOfSend(tree: Tree, r: Received, input: SyncInput | undefined): Snapshot | undefined {
  const file = path.join(tree.root, SYNC_INBOX, r.keptAs ?? r.file);
  if (!fs.existsSync(file)) return undefined;
  // the people and sources it brought, as the research named them: what the app's copy now calls them
  const named = new Map<string, string>();
  for (const a of input?.sync?.applied ?? []) if ((a.do === "person.add" || a.do === "source.add") && typeof a.before === "string" && a.before.startsWith("x:")) named.set(`@${a.before.slice(2)}@`, a.id);
  // without the files it carried (a send of the app is mostly its images: 100 MB of 108): the copy stands on its
  // people, families, places and sources — a send's files are planned against the research and the media base
  // (planMedia, mediaBase), never against this copy, and nothing else of a snapshot reads a FILE
  const key = input ? `${r.intake} ${input.id}` : r.intake;
  let text = texts?.sends.get(key);
  if (text === undefined) {
    text = withoutImages(fs.readFileSync(file, "utf8").replace(/\r\n?/g, "\n")).replace(/^0 (@[^@\s]+@) (INDI|SOUR)[^\n]*$/gm, (line, xref: string, tag: string) => {
      const id = named.get(xref);
      return !id ? line : tag === "INDI" ? `${line}\n1 REFN ${id}\n2 TYPE ${REFN_TYPE}` : `${line}\n1 REFN ${id}`;
    });
    texts?.sends.set(key, text);
  }
  return inPlace(tree, emptiedOff(tree, notesHome(tree, readGedcom(text, "en", { media: false }))));
}

/**
 * Someone as the last send before this copy (`from`) that had them said them; none: undefined. What the sends without
 * them cited at a fact goes to `cited` ("E… S…").
 */
function lastWith(tree: Tree, from: Snapshot, id: string, cited: Set<string>): SPerson | undefined {
  const sends = receivedAll(tree.root);
  const seen = new Set<string>();
  for (let s: Snapshot | undefined = from; s?.since && !seen.has(s.since); ) {
    seen.add(s.since);
    const input = sends.find((r) => r.intake === s!.since)?.input;
    s = sinceBase(tree, s);
    const p = s?.persons.get(id);
    if (p) return p;
    for (const a of (input && tree.get<SyncInput>(input)?.sync?.applied) || [])
      if (a.do === "event.cite" && typeof a.before === "string") for (const x of (JSON.parse(a.before) as { sources?: string[] }).sources ?? []) cited.add(`${a.id} ${x}`);
  }
  return undefined;
}

/**
 * The notes of a birth, a death, a wedding and a divorce back at their facts: the Strom app keeps them in the person's or
 * the couple's own note ("Death: he died at home.", its first line alone named; a wedding's not at all), so a send says
 * none at the fact — one deleted there was never seen gone, and one put back came as a new note of the person (1223 N2).
 * A line so named goes to the research's fact of that kind that has a note (or had one: taken off, its history), any
 * other only where that fact says or said it, word for word. A line the owner's own notes have stays theirs.
 */
export function notesHome(tree: Tree, snap: Snapshot): Snapshot {
  const home = (owner: Person | Family | undefined, notes: string[] | undefined, facts: SFact[]): string[] | undefined => {
    if (!owner || !notes?.length || !facts.length) return notes;
    const lines = (t: string | undefined) => (t ?? "").split(/\r?\n/u).map(noteLine).filter((l) => l && !STROM_NOTE_LINE.test(l) && !exportSays(l));
    const all = owner.events
      .filter((e) => APP_FACT_NOTES[kindOf(e.kind)])
      .map((e) => ({ e, kind: kindOf(e.kind), said: new Set([...lines(e.note), ...(e.noteEdits ?? []).flatMap((x) => lines(x.text))]) }))
      .filter((x) => x.said.size)
      .sort((a, b) => Number(!!a.e.retracted) - Number(!!b.e.retracted));
    if (!all.length) return notes;
    const own = new Set((owner.notes ?? []).flatMap((n) => [n.text, ...(n.edits ?? []).map((x) => x.text)]).flatMap(lines));
    // the file's fact it is: by its ID, else the only one of the kind
    const factOf = (x: (typeof all)[number]) => {
      const kind = facts.filter((f) => kindOf(f.kind) === x.kind);
      return kind.find((f) => f.id === x.e.id || f.eid === x.e.id) ?? (kind.length === 1 && !kind[0]!.id && !kind[0]!.eid ? kind[0] : undefined);
    };
    const put = (l: string, x: (typeof all)[number]) => {
      const f = factOf(x);
      if (!f) return false;
      if (!lines(f.note).includes(l)) f.note = f.note ? `${f.note}\n${l}` : l;
      return true;
    };
    return notes.flatMap((n) => {
      const kept = n.split("\n").filter((line) => {
        const l = noteLine(line);
        if (!l || own.has(l)) return true;
        const m = /^([^:]{1,30}): ?(.+)$/u.exec(l);
        const kind = m ? Object.keys(APP_FACT_NOTES).find((k) => APP_FACT_NOTES[k]!.some((w) => fold(w) === fold(m[1]!))) : undefined;
        const named = kind ? all.filter((x) => x.kind === kind) : [];
        const at = named.find((x) => x.said.has(noteLine(m![2]!)) && factOf(x)) ?? named.find((x) => factOf(x));
        // (a detail the app has no field for, "Birth: Cause: typhus", edited or written behind: no line of the fact's note,
        // where a detail is left out — the person's, compared there as of a fact with no note)
        if (at && !at.said.has(noteLine(m![2]!)) && detailLine(noteLine(m![2]!))) return true;
        if (at) return !put(noteLine(m![2]!), at);
        const said = all.find((x) => x.said.has(l) && factOf(x));
        return !said || !put(l, said);
      });
      const text = kept.join("\n").trim();
      return text ? [text] : [];
    });
  };
  for (const [key, p] of snap.persons) if (!key.startsWith("x:")) p.notes = home(tree.get<Person>(resolve(tree, key)?.id ?? key), p.notes, p.facts) ?? [];
  if (snap.families.some((f) => f.notes?.length && f.facts.length)) {
    const couples = new Map(tree.list<Family>("family").filter((f) => !f.mergedInto && f.partners.length === 2).sort((a, b) => Number(!!b.retracted) - Number(!!a.retracted)).map((f) => [famKey(f.partners), f]));
    for (const f of snap.families) {
      if (!f.notes?.length) continue;
      const notes = home(couples.get(famKey(f.partners.map((k) => resolve(tree, k)?.id ?? k))), f.notes, f.facts);
      if (notes?.length) f.notes = notes;
      else delete f.notes;
    }
  }
  return snap;
}
/**
 * A birth, a death or a wedding a record gives, deleted in the Strom app: it has no such deletion, only every field of it
 * emptied, and sends what is left — the kind, its sources and witnesses. Left out as the deletion it is: written as an
 * edit it left a fact of nothing in the research, and the original put back stood beside it (1223 N5).
 */
function emptiedOff(tree: Tree, snap: Snapshot): Snapshot {
  if (!snap.appTree || actsAsArchive(tree)) return snap;
  const said = (f: { date?: string | undefined; place?: string | undefined; value?: string | undefined; cause?: string | undefined; age?: string | undefined; house?: string | undefined; ages?: Record<string, string> | undefined }) => !!(f.date || f.place || f.value || Object.keys(detailsOf(f)).length);
  const left = (facts: SFact[]) =>
    facts.filter((f) => {
      const id = f.eid ?? f.id;
      if (!id || said(f) || f.label || ownWords(f) || !(kindOf(f.kind) in APP_FACT_NOTES)) return true;
      const e = eventById(tree, id);
      return !e || !said(heldByApp(e) ?? {}) || kindOf(e.kind) !== kindOf(f.kind) || (f.cites ?? []).some((c) => !e.citations.some((x) => x.source === c.source)) || (f.parts?.length ?? 0) > (e.participants?.length ?? 0);
    });
  for (const p of snap.persons.values()) p.facts = left(p.facts);
  for (const f of snap.families) f.facts = left(f.facts);
  return snap;
}
/** The facts whose note the Strom app keeps with the person's or the couple's, and its words before one (its gedcomNotes: en, cs, de, pl). */
const APP_FACT_NOTES: Record<string, readonly string[]> = {
  BIRT: ["Birth", "Narození", "Geburt", "Urodzenie"],
  DEAT: ["Death", "Úmrtí", "Tod", "Zgon"],
  MARR: [],
  DIV: ["Divorce", "Rozvod", "Scheidung", "Rozwód"],
};

/**
 * The state a copy without _STROM_SINCE stands on: the research after the last send of its tree of the app written since
 * its _STROM_HEAD whose values it carries — it is the copy that sent them (or one that had them). A copy that carries
 * the values of an earlier one only (a copy kept from before: another device, a file taken in again) stands there,
 * never on the later ones (found on Mac: a place set back by such a copy, the user's newer word gone). A copy that
 * carries none of them, moved on from all of them where they wrote: the copy that sent them, edited further. Else
 * another copy of the same tree (another window, another device: found on Mac, ten newer occupations set back in
 * silence by one edit) — or the user set every one of them back: its _STROM_HEAD, and each fact those sends wrote that
 * the copy has otherwise is kept, said (`sentSince`: the owner's ID | the fact's key) — never written back in silence.
 * A value an earlier send wrote that a later one changed (`sentBefore`): a copy kept from before, or the user set it
 * back — the same file either way: the user decides.
 */
function afterSends(tree: Tree, incoming: Snapshot): { base: Snapshot | undefined; sentSince?: Set<string>; sentBefore?: Set<string> } {
  const head = incoming.head!;
  const commits = sendsSince(tree, incoming, 30);
  if (!commits.length) return { base: snapshotAt(tree, head) };
  const last = commits.length - 1;
  // the people each send wrote of (its own commit) that the copy has: only theirs are compared send by send — a state of
  // the whole research is rebuilt once or twice (a tree of 2 200 people: more than a second each)
  const of = commits.map((c) => {
    const r = git.runGit(tree.root, ["diff-tree", "--no-commit-id", "--name-only", "-r", `${c}^`, c, "--", "data/persons"]);
    return (r.status === 0 ? r.stdout.split("\n") : []).map((f) => /^data\/persons\/(.+)\.json$/.exec(f.trim())?.[1]).filter((id): id is string => !!id && incoming.persons.has(id));
  });
  const only = new Set(of.flat());
  const couples = commits.map((c) => {
    const r = git.runGit(tree.root, ["diff-tree", "--no-commit-id", "--name-only", "-r", `${c}^`, c, "--", "data/families"]);
    return (r.status === 0 ? r.stdout.split("\n") : []).map((f) => /^data\/families\/(.+)\.json$/.exec(f.trim())?.[1]).filter((id): id is string => !!id);
  });
  const part = new Map<string, Snapshot | undefined>();
  const partAt = (rev: string) => {
    if (!part.has(rev)) {
      const made = rebuiltAt(tree, rev, only);
      part.set(rev, made && renumberedSnapshot(tree, made, "id"));
    }
    return part.get(rev);
  };
  const keysOf = (facts: SFact[] | undefined, kind: string) => (facts ?? []).filter((f) => kindOf(f.kind) === kind).map(factKey).sort().join("\n");
  /** What a state has of a person's facts that the one before lacks (the owner's ID | the fact's key), and where (ID | kind). */
  const wrote = (before: Snapshot, after: Snapshot) => {
    const out: { id: string; kind: string; key?: string; family?: true; fact?: SFact }[] = [];
    for (const [id, p] of after.persons) {
      const was = before.persons.get(id);
      if (!was) {
        out.push({ id, kind: "" });
        continue;
      }
      const known = new Set(was.facts.map(factKey));
      for (const f of p.facts) if (!known.has(factKey(f))) out.push({ id, kind: kindOf(f.kind), key: factKey(f) });
    }
    for (const f of after.families) {
      const was = before.families.find((x) => x.xref === f.xref);
      if (!was || !f.xref) continue;
      const known = new Set(was.facts.map(factKey));
      for (const x of f.facts) if (!known.has(factKey(x))) out.push({ id: f.xref, kind: kindOf(x.kind), key: factKey(x), family: true, fact: x });
    }
    return out;
  };
  // between two sends the research works on: what it wrote is no send's, and nothing of the user's is left unwritten by
  // it (found on Mac: twelve facts of the agents said as "sent since from another window")
  const couplesAt = (rev: string, ids: string[]) => {
    const out = new Map<string, Event[]>();
    for (const [file, text] of git.showFiles(tree.root, rev, ids.map((id) => `data/families/${id}.json`))) if (text) out.set(/([^/]+)\.json$/.exec(file)![1]!, (JSON.parse(text) as Family).events ?? []);
    return out;
  };
  const says = (e: Pick<Event, "kind" | "date" | "place" | "value"> | undefined) => (e ? [kindOf(e.kind), e.date ?? "", e.place ?? "", e.value ?? ""].join("|") : "");
  /** The facts of these the sends after the `from`-th wrote themselves (the owner's ID | the fact's key). */
  const keys = (ws: ReturnType<typeof wrote>, from = 0) => {
    const own = new Set<string>();
    const ofCouples = new Set<string>();
    for (let i = from; i <= last; i++) {
      const c = commits[i]!;
      if (of[i]!.length) {
        const [before, after] = [partAt(`${c}^`), partAt(c)];
        if (before && after) for (const w of wrote(before, after)) if (w.key) own.add(`${w.id}|${w.key}`);
      }
      if (couples[i]!.length) {
        const [before, after] = [couplesAt(`${c}^`, couples[i]!), couplesAt(c, couples[i]!)];
        for (const [id, events] of after) for (const e of events) {
          // as the last send left it still: changed by the research in between, it is the research's
          if (says(e) !== says(before.get(id)?.find((x) => x.id === e.id)) && says(e) === says(couplesAt(commits[last]!, [id]).get(id)?.find((x) => x.id === e.id))) ofCouples.add(`${id}|${e.id}`);
        }
      }
    }
    return new Set(ws.filter((w) => w.key && (w.family ? ofCouples.has(`${w.id}|${w.fact!.id ?? w.fact!.eid}`) : own.has(`${w.id}|${w.key}`))).map((w) => `${w.id}|${w.key}`));
  };
  // from the newest send back: the last one whose values the copy has where it wrote (a person it brought, by its ID) —
  // a value it was given as well is no sign (a send that set one back: found on Mac, an occupation)
  const start = partAt(head);
  for (let i = last; i >= 0; i--) {
    if (!of[i]!.length) continue;
    const [before, after] = [partAt(`${commits[i]}^`), partAt(commits[i]!)];
    if (!before || !after || !start) break;
    const carries = wrote(before, after).some((w) => {
      if (!w.kind) return incoming.persons.has(w.id);
      const theirs = keysOf(incoming.persons.get(w.id)?.facts, w.kind);
      return theirs === keysOf(after.persons.get(w.id)?.facts, w.kind) && theirs !== keysOf(start.persons.get(w.id)?.facts, w.kind);
    });
    if (!carries) continue;
    const base = snapshotAt(tree, commits[i]!);
    if (i === last || !base) return { base };
    const [given, now] = [snapshotAt(tree, head), snapshotAt(tree, commits[last]!)];
    return { base, ...(now ? { sentSince: keys(wrote(base, now), i + 1) } : {}), ...(given ? { sentBefore: keys(wrote(given, base)) } : {}) };
  }
  const [given, sent] = [snapshotAt(tree, head), snapshotAt(tree, commits[last]!)];
  if (!given || !sent) return { base: sent ?? given };
  const brought = wrote(given, sent).filter((w) => w.key);
  // none of their values, nor what it was given, where they wrote: the copy that sent them, its edits since
  const states = [head, ...commits].map(partAt);
  const moved = brought.some((w) => {
    if (w.family || !only.has(w.id)) return false;
    const theirs = keysOf(incoming.persons.get(w.id)?.facts, w.kind);
    return states.every((s) => !s?.persons.has(w.id) || keysOf(s.persons.get(w.id)!.facts, w.kind) !== theirs);
  });
  if (moved || !brought.length) return { base: sent };
  return { base: given, sentSince: keys(brought) };
}

/**
 * The commits of the newest sends of this tree of the app the research wrote since its copy's _STROM_HEAD, the oldest
 * first (an app that does not load the research after a send: what it sent is what it has — found on Mac: a value set
 * back to what the app was given counted as "no edit", the research's own kept, and an edit of a value written by an
 * earlier send added as a fact beside it).
 */
function sendsSince(tree: Tree, incoming: Snapshot, max: number): string[] {
  return sendsAfter(tree, incoming, max).map((x) => x.commit);
}

/** The same sends, each with the input it is (I…). */
function sendsAfter(tree: Tree, incoming: Snapshot, max: number): { commit: string; input: string }[] {
  if (!incoming.appTree) return [];
  return sendsWritten(tree, incoming.head!, (r) => r.tree === incoming.appTree, max) ?? [];
}

/** These sends the research wrote since a commit of it, the oldest first; none where it does not know the commit. */
function sendsWritten(tree: Tree, head: string, of: (r: Received) => boolean, max: number): { commit: string; input: string }[] | undefined {
  const written = new Set(receivedAll(tree.root).filter((r) => r.state === "written" && r.input && of(r)).map((r) => r.input!));
  if (!written.size) return [];
  // the commits since it that brought each input (one send, one commit), the newest first
  const r = git.runGit(tree.root, ["log", "--diff-filter=A", "--name-only", "--format=%x1e%H", `${head}..HEAD`, "--", "data/inputs"]);
  if (r.status !== 0) return undefined;
  const out: { commit: string; input: string }[] = [];
  for (const entry of r.stdout.split("\x1e").slice(1)) {
    const [commit, ...files] = entry.trim().split("\n");
    const input = files.map((f) => /^data\/inputs\/(I\d+)\.json$/.exec(f.trim())?.[1] ?? "").find((id) => written.has(id));
    if (input && commit) out.unshift({ commit, input });
    if (out.length >= max) break;
  }
  return out;
}

/**
 * The state a window's data surely hold where that is not the send its copy names (_STROM_SINCE is the tree's, whichever
 * of its windows sent last): an earlier send (R…), or "head", the research as the app loaded it. The window says it
 * itself (_STROM_BASE); of an app that does not, the newest send since _STROM_HEAD whose values its file carries (what
 * a send brought and no state before had). None: the window has the newest send, or nothing tells otherwise — as ever.
 */
function windowOf(tree: Tree, incoming: Snapshot): string | undefined {
  const { since, standsOn } = incoming;
  if (!since || incoming.again || !incoming.head || !incoming.appTree || standsOn === since) return undefined;
  const all = receivedAll(tree.root);
  const last = all.find((r) => r.intake === since);
  if (!last || !["written", "nothing"].includes(last.state)) return undefined;
  // the sends since the state it loaded, up to the one it names (the oldest first): none — it has them all
  const sends = sendsAfter(tree, incoming, 30)
    .map((x) => all.find((r) => r.input === x.input))
    .filter((r): r is Received => !!r && Date.parse(r.at) <= Date.parse(last.at));
  if (!sends.length) return undefined;
  const copyOf = (intake: string) => sinceBase(tree, { ...incoming, since: intake });
  if (standsOn) return all.some((r) => r.intake === standsOn && r.tree === incoming.appTree) && copyOf(standsOn) ? standsOn : "head";
  const given = snapshotAt(tree, incoming.head);
  if (!given) return undefined;
  const theirs = saidIn(incoming);
  // each send with what it brought first, and what it took off: the state before it is the one sent before
  const known = saidIn(given);
  let before = known;
  const steps = sends.map((r) => {
    const copy = copyOf(r.intake);
    if (!copy) return { intake: r.intake, brought: [] as string[], took: [] as string[] };
    const now = saidIn(copy);
    const brought = [...now].filter((k) => !known.has(k));
    const took = before === known ? [] : [...before].filter((k) => !now.has(k));
    for (const k of now) known.add(k);
    before = now;
    return { intake: r.intake, brought, took };
  });
  for (let i = steps.length - 1; i >= 0; i--) {
    const { intake, brought, took } = steps[i]!;
    if (brought.length ? !brought.some((k) => theirs.has(k)) : !took.some((k) => !theirs.has(k))) continue;
    return i === steps.length - 1 ? undefined : intake;
  }
  return "head";
}

/** The state a window's data hold, as well as it can be told (`windowOf`); none: not known. */
function heldBy(tree: Tree, incoming: Snapshot, window: string | undefined): Snapshot | undefined {
  if (!incoming.since) return incoming.head ? snapshotAt(tree, incoming.head) : undefined;
  const on = window ?? incoming.since;
  return on === "head" ? (incoming.head ? snapshotAt(tree, incoming.head) : undefined) : sinceBase(tree, { ...incoming, since: on });
}

/** A value worked out once, when first asked for. */
function once<T>(f: () => T): () => T {
  let got: { v: T } | undefined;
  return () => (got ??= { v: f() }).v;
}

/** What a state says of its people and families, each a word of its own: facts with their details, names, sexes, titles, notes, stories, ties. */
export function saidIn(s: Snapshot): Set<string> {
  const out = new Set<string>();
  const add = (...x: (string | undefined)[]) => out.add(JSON.stringify(x));
  // ("Occupation — miller: Lead — …", the status of a fact whose value takes its line, is strom's: the app sends none back)
  const note = (id: string, line: string) => noteLine(line) && !exportSays(noteLine(line).split(": ").at(-1)!) && add(id, "note", noteLine(line));
  const facts = (id: string, list: SFact[]) => {
    for (const f of list) {
      const k = factKey(f);
      add(id, "fact", k);
      for (const [d, v] of Object.entries(detailsOf(f))) if (v) add(id, "detail", k, d, exact(v));
      if (ownWords(f)) add(id, "fact.note", k, ownWords(f));
    }
  };
  for (const [id, p] of s.persons) {
    for (const n of p.names) add(id, "name", nameKey(n));
    if (p.sex) add(id, "sex", p.sex);
    for (const [k, v] of Object.entries(p.titles ?? {})) if (v) add(id, "title", k, exact(v));
    facts(id, p.facts);
    for (const n of p.notes) for (const l of n.split("\n")) note(id, l);
    if (p.story) add(id, "story", noteLine(p.story.text));
  }
  for (const f of s.families) {
    const id = famKey(f.partners);
    if (f.partners.length === 2 && !f.noCouple) add(id, "couple");
    facts(id, f.facts);
    for (const c of f.children) add(id, "child", c);
    for (const n of f.notes ?? []) for (const l of n.split("\n")) note(id, l);
    if (f.story) add(id, "story", noteLine(f.story.text));
  }
  return out;
}

/**
 * What the user took off a record's notes and put back in the app (1222 A1): the whole note back among the notes, or its
 * lines back in their places in the note they came from (a text it had holds them and what it says now, in that order).
 * None of either: undefined — a new note.
 */
function noteBack(tree: Tree, id: string, text: string, reason: string): Applied | undefined {
  const rec = tree.get<Person | Family | Source>(id);
  if (!rec) return undefined;
  const linesOf = (t: string) => t.split(/\n+/).filter((l) => noteLine(l));
  const keyOf = (l: string[]) => l.map(noteLine).join("\n");
  const key = keyOf(linesOf(text));
  const gone = rec.retractedNotes ?? [];
  const n = gone.findLastIndex((x) => keyOf(linesOf(noteWhole(x))) === key);
  if (n >= 0) {
    restoreNote(tree, id, n + 1, reason);
    return { do: "note.back", id, before: JSON.stringify({ was: gone[n], now: noteWhole(gone[n]!) }) };
  }
  const back = new Set(linesOf(text).map(noteLine));
  for (const [i, note] of rec.notes.entries()) {
    const now = linesOf(noteWhole(note)).map(noteLine);
    for (const e of [...(note.edits ?? [])].reverse()) {
      const had = linesOf(e.text);
      const keys = new Set(had.map(noteLine));
      const here = new Set(now);
      if (![...back].every((l) => keys.has(l) && !here.has(l)) || had.map(noteLine).filter((l) => here.has(l)).join("\n") !== now.join("\n")) continue;
      const next = had.filter((l) => here.has(noteLine(l)) || back.has(noteLine(l))).join("\n");
      const edited = editNote(tree, id, i + 1, next, reason);
      return { do: "note.back", id, before: JSON.stringify({ was: note, now: noteWhole(edited) }) };
    }
  }
  return undefined;
}

/** An edit whatever strom does with it: the same one planned against two states is one. */
const editKey = (c: Change) => {
  const { deleted: _d, older: _o, cites: _c, ...x } = c;
  return changeKey({ ...x, kind: c.kind === "fact.new" || c.kind === "fact.differs" ? "fact.changed" : c.kind === "source.reading" ? "source.changed" : c.kind });
};

/** The changes no older window sets back: IDs only added, somebody or something new, what the app said of an import, files (planned against their own base). */
const NEVER_OLDER = new Set<ChangeKind>(["person.new", "source.new", "source.retract", "ids.add", "origin.import", "person.gone", "person.removed", "person.back", "couple.back", "deletion.back", "people.missing", "surname.warning"]);

/**
 * A plan of a window that never loaded what another one sent since (`windowOf`): planned once more against what it did
 * load. A change that is none there is no edit of the user's — the window only still has the old value: it becomes the
 * person's question, both values said (Change.older), never written over in silence; one asked already, or decided so,
 * is not asked again. An edit of the user's own goes on as ever, unless it carries a part of the fact from before.
 */
function olderWindow(tree: Tree, plan: Plan, incoming: Snapshot, window: Snapshot, stands: string, edits: "conflict" | "user", opts: Parameters<typeof planSync>[3]): Plan {
  const writes = (c: Change) => c.action !== "report" && c.action !== "pick" && !c.media && !c.kept && !c.takenBack && !c.asked && !NEVER_OLDER.has(c.kind) && !(c.deleted && c.action === "conflict") && !c.person?.startsWith("x:");
  if (!plan.changes.some(writes)) return plan;
  const { standsOn: _b, ...rest } = window;
  const base = stands === "head" ? snapshotAt(tree, incoming.head!) : sinceBase(tree, { ...rest, since: stands });
  if (!base) return plan;
  wordsRaised(incoming, base)(base);
  const against = planned(tree, stands === "head" ? rest : { ...rest, since: stands }, edits, { ...opts, force: true, atHead: stands === "head" }, UNTIMED);
  const own = new Map(against.changes.filter((c) => c.action !== "report" || c.asked).map((c) => [editKey(c), c]));
  // the app does not say what the window holds, and it has no edit of its own there: a window sends for an edit, so
  // the setting back is the edit (a value changed, sent, taken back in the same window)
  if (!incoming.standsOn && !own.size) return plan;
  const factsAt = (c: Change) => (c.family || c.partners ? base.families.find((f) => (c.family && f.xref === c.family) || famKey(f.partners) === famKey(c.partners ?? [])) : base.persons.get(c.person ?? ""))?.facts ?? [];
  /** The user's own edit of a thing another window changed too: a part of it still the one from before. */
  const mixed = (c: Change, there: Change): boolean => {
    if (c.fields?.some((f) => !there.fields?.includes(f))) return true;
    if (c.kind === "name.changed" && c.text && c.wasName && c.person) {
      const [f, now, was] = [nameOf(c.text), nameOf(c.wasName), nameOf(base.persons.get(c.person)?.names[0] ?? "")];
      return (["given", "surname"] as const).some((k) => exact(f[k]) === exact(was[k]) && exact(f[k]) !== exact(now[k]));
    }
    if (!c.fact || !c.was) return false;
    const id = c.was.id ?? c.fact.eid;
    const was = (id && factsAt(c).find((x) => x.id === id || x.eid === id)) || there.was;
    if (!was) return false;
    const parts = (f: SFact): Record<string, string | undefined> => ({ date: f.date, place: f.place, value: f.value, ...detailsOf(f) });
    const [f, now, then] = [parts(c.fact), parts(c.was), parts(was)];
    return Object.keys({ ...f, ...now, ...then }).some((k) => exact(f[k]) === exact(then[k]) && exact(f[k]) !== exact(now[k]));
  };
  const questions = tree.list<Conflict>("conflict").filter((x) => !x.retracted && x.older);
  const waiting = new Set(plan.waiting ?? []);
  const decided = new Set(plan.decided ?? []);
  const drop = new Set<Change>();
  for (const c of plan.changes) {
    if (!writes(c)) continue;
    const there = own.get(editKey(c));
    if (there && !mixed(c, there)) continue;
    // something deleted: asked about as any deletion no window surely meant
    if (c.deleted) {
      c.action = "conflict";
      continue;
    }
    const older = olderSaid(tree, incoming, c);
    if (!older) continue;
    const same = questions.filter((x) => x.older!.slot === older.slot);
    const said = (x: Conflict, side: "user" | "research") => x.claims[side === "research" ? 0 : 1]?.value ?? "";
    const open = same.find((x) => x.state === "open" && said(x, "user") === older.user.value && said(x, "research") === older.research.value);
    // decided between these two values, the one taken still the research's: the other window's is no news
    const kept = open ? undefined : same.find((x) => {
      const side = x.state === "resolved" ? sideTaken(x) : undefined;
      return !!side && said(x, side) === older.research.value && said(x, side === "user" ? "research" : "user") === older.user.value;
    });
    if (open) waiting.add(open.id);
    if (kept) decided.add(kept.id);
    if (open || kept) {
      drop.add(c);
      continue;
    }
    c.older = older;
    c.asked = "setBack";
    c.action = "conflict";
  }
  const changes = plan.changes.filter((c) => !drop.has(c));
  changes.forEach((c, i) => (c.n = i + 1));
  return { ...plan, changes, ...(waiting.size ? { waiting: [...waiting].sort(idOrder) } : {}), ...(decided.size ? { decided: [...decided].sort(idOrder) } : {}) };
}

/** The open questions of an older window whose value the file still has: they wait, said on every send of it. */
function olderWaiting(tree: Tree, incoming: Snapshot, plan: Plan): void {
  const asked = tree.list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted && x.older);
  if (!asked.length) return;
  const said = saidIn(incoming);
  const found = asked.filter((x) => {
    const c = JSON.parse(x.older!.change) as Change;
    const id = c.family || c.partners ? famKey(c.partners ?? tree.get<Family>(c.family!)?.partners ?? []) : (c.person ?? "");
    const has = (...k: (string | undefined)[]) => said.has(JSON.stringify([id, ...k]));
    const facts = (c.family || c.partners ? incoming.families.find((f) => famKey(f.partners) === id) : incoming.persons.get(id))?.facts ?? [];
    switch (c.kind) {
      case "fact.new":
      case "fact.changed":
      case "fact.differs":
        return has("fact", factKey(c.fact!));
      case "fact.gone":
        return !facts.some((f) => f.eid === c.was?.id || factKey(f) === factKey(c.was!));
      case "name.changed":
      case "name.new":
        return has("name", nameKey(c.text ?? ""));
      case "name.gone":
        return !has("name", nameKey(c.text ?? ""));
      case "sex.changed":
        return has("sex", c.text);
      case "child.new":
        return has("child", c.child);
      case "child.gone":
        return !has("child", c.child);
      case "story.new":
      case "story.changed":
        return has("story", noteLine(c.story?.text ?? ""));
      default:
        return false;
    }
  });
  if (found.length) plan.waiting = [...new Set([...(plan.waiting ?? []), ...found.map((x) => x.id)])].sort(idOrder);
}

/** What an older window's change would set back, as its question says it: whose, what, the window's value and the research's. */
function olderSaid(tree: Tree, incoming: Snapshot, c: Change): OlderEdit | undefined {
  const lang = tree.lang;
  const plain = (n: string | undefined) => (n ?? "").replace(/\//g, "").replace(/\s+/g, " ").trim();
  const quoted = (t: string | undefined) => (t?.trim() ? `„${truncateText(t.replace(/\s*\n\s*/gu, " / ").trim(), 120)}“` : "");
  const nameIn = (k: string | undefined) => {
    const p = k && !k.startsWith("x:") ? tree.get<Person>(k) : undefined;
    return p?.names?.[0] ? plain(gedcomName(primaryName(p))) : plain((k && incoming.persons.get(k)?.names[0]) || k);
  };
  const value = (v: string | undefined, text?: string) => ({ value: exact(v), text: text ?? (v ?? "").trim() });
  const family = c.family ? tree.get<Family>(c.family) : undefined;
  const partners = family?.partners ?? c.partners?.filter((k) => !k.startsWith("x:")) ?? [];
  const source = c.sourceId ?? undefined;
  const place = c.place?.id ?? c.house?.id;
  const cited = source ? [...tree.list<Person>("person"), ...tree.list<Family>("family")].find((x) => !x.retracted && x.events.some((e) => !e.retracted && e.citations.some((y) => y.source === source)))?.id : undefined;
  const owner = c.child && (c.kind.startsWith("child.")) ? c.child : (c.person ?? c.line?.person ?? c.family ?? partners[0] ?? cited ?? source ?? place);
  if (!owner || owner.startsWith("x:") || !tree.get(owner)) return undefined;
  const who = owner.startsWith("P") && !c.family && !c.partners ? nameIn(owner) : partners.length && !c.kind.startsWith("child.") ? partners.map(nameIn).join(" & ") : owner.startsWith("P") ? nameIn(owner) : source ? quoted(tree.get<Source>(source)?.title) : (c.place?.name ?? c.house?.town ?? owner);
  const label = (k: UIKey) => ui(lang, k);
  const kind = (f: SFact | undefined) => (f ? eventName(f.kind, lang, f.label) : "");
  const words = (f: SFact | undefined) => {
    const t = f ? factWords(tree, incoming, f) : "";
    return t === "—" ? "" : t;
  };
  const factSide = (f: SFact | undefined) => ({ value: f ? claimValue(f) || kindOf(f.kind) : "", text: words(f) || kind(f) });
  const made = (fact: string, what: string, user: OlderEdit["user"], research: OlderEdit["research"], ...of: (string | undefined)[]): OlderEdit => ({
    slot: JSON.stringify([c.kind === "fact.new" || c.kind === "fact.differs" || c.kind === "fact.detail" ? "fact.changed" : c.kind, owner, c.family ?? "", c.child ?? "", source ?? "", place ?? "", ...of.map((x) => x ?? "")]),
    action: c.action,
    owner,
    fact,
    who,
    what,
    user,
    research,
  });
  const f = c.fact ?? c.was;
  switch (c.kind) {
    case "fact.new":
    case "fact.changed":
    case "fact.differs":
    case "fact.detail":
      return made(f!.kind, kind(f), factSide(c.fact), factSide(c.was), c.was?.id ?? factKey(c.fact!));
    case "fact.gone":
      return made(f!.kind, kind(f), value(""), factSide(c.was), c.was?.id);
    case "fact.note":
      return made(f!.kind, `${kind(f)}, ${label("ui.conflict.gone.note")}`, value(c.text, quoted(c.text)), value(c.noteWas, quoted(c.noteWas)), f?.id ?? f?.eid);
    case "fact.part":
    case "fact.part.note": {
      const say = (p: SPart | undefined) => (!p ? value("") : c.kind === "fact.part" ? value(partText(p, incoming), partWords(p, incoming, lang)) : value(p.note, quoted(p.note)));
      const p = c.part ?? c.wasPart;
      return made(f!.kind, c.kind === "fact.part" ? kind(f) : `${kind(f)}, ${p ? partWords(p, incoming, lang) : ""}, ${label("ui.conflict.gone.note")}`, say(c.part), say(c.wasPart), c.was?.id, p?.person ?? fold(p?.name));
    }
    case "name.changed":
      return made("NAME", label("ui.conflict.name"), value(c.text, plain(c.text)), value(c.wasName, plain(c.wasName)));
    case "name.new":
      return made("NAME", label("ui.conflict.gone.name"), value(c.text, plain(c.text)), value(""), nameKey(c.text ?? ""));
    case "name.gone":
      return made("NAME", label("ui.conflict.gone.name"), value(""), value(c.text, plain(c.text)), nameKey(c.text ?? ""));
    case "name.title":
      return made(c.title!.part === "before" ? "NPFX" : "NSFX", label(c.title!.part === "before" ? "ui.conflict.titleBefore" : "ui.conflict.titleAfter"), value(c.text), value(c.title!.was));
    case "lineage.name":
      return made("EVEN", label("ui.conflict.older.lineageName"), value(c.text), value(c.lineName!.was ?? undefined));
    case "sex.changed": {
      const now = tree.get<Person>(owner)?.sex ?? "U";
      return made("SEX", label("ui.conflict.sex"), { value: c.text ?? "U", text: sexWord(c.text ?? "U", lang) }, { value: now, text: sexWord(now, lang) });
    }
    case "note.new":
      return made("NOTE", label("ui.conflict.gone.note"), value(c.text, quoted(c.text)), value(""), noteLine(c.text ?? ""));
    case "note.changed":
      return made("NOTE", label("ui.conflict.gone.note"), value(c.text, quoted(c.text)), value(c.note?.was, quoted(c.note?.was)), c.note?.at);
    case "note.gone":
      return made("NOTE", label("ui.conflict.gone.note"), value(""), value(c.text, quoted(c.text)), c.note?.at);
    case "story.new":
    case "story.changed":
    case "story.gone": {
      const one = (x: { title?: string; text?: string } | undefined) => value([x?.title, x?.text].filter(Boolean).join("\n"), quoted([x?.title, x?.text].filter(Boolean).join(": ")));
      return made("_STORY", label("ui.conflict.gone.story"), c.kind === "story.gone" ? value("") : one(c.story), one(c.story?.was));
    }
    case "child.new":
    case "child.gone": {
      const parents = partners.map(nameIn).join(" & ");
      return made("CHIL", label("ui.conflict.gone.child"), c.kind === "child.new" ? value(famKey(partners), parents) : value(""), c.kind === "child.new" ? value("") : value(famKey(partners), parents), famKey(partners));
    }
    case "place.coords":
      return made("PLAC", label("ui.conflict.gone.place"), value(`${c.place!.lat}, ${c.place!.lon}`), value(c.place!.was ? `${c.place!.was.lat}, ${c.place!.was.lon}` : ""), c.place!.name);
    case "source.title":
    case "source.author":
    case "source.archive":
      return made("SOUR", label("ui.conflict.older.source"), value(c.text), value(c.wasTitle));
    case "source.note":
      return made("SOUR", label("ui.conflict.gone.note"), c.gone ? value("") : value(c.text, quoted(c.text)), value(c.note?.was, quoted(c.note?.was)), c.note?.at ?? noteLine(c.text ?? ""));
    default: {
      // anything else of the app's: what it is, and the words the change has of it
      const what = c.kind.startsWith("source.") ? "source" : c.kind.startsWith("house.") ? "house" : c.kind.startsWith("surname.") ? "surname" : c.kind === "marriage.order" ? "order" : c.kind === "lineage.mark" ? "lineage" : c.kind.endsWith(".cite") ? "cite" : c.kind.startsWith("family.") || c.kind.startsWith("partner.") || c.kind.startsWith("child.") ? "family" : c.kind.startsWith("contact.") ? "contact" : "other";
      const text = [kind(c.fact ?? c.was), c.house?.name ?? c.house?.house, c.surname?.forms.join(", "), c.kind.startsWith("source.") || c.kind.endsWith(".cite") || c.kind === "marriage.order" ? "" : c.text].filter(Boolean).join(" ");
      return made("EVEN", label(`ui.conflict.older.${what}` as UIKey), value(text || c.kind, text || label("ui.conflict.older.window")), value(c.house?.was, c.house?.was || label("ui.conflict.older.now")), text, c.fact ? factKey(c.fact) : "");
    }
  }
}

/** A state of nobody: what a change kept with a question is written against (it names only the research's own). */
const NOBODY = (): Snapshot => ({ format: "gedcom", persons: new Map(), families: [] }) as unknown as Snapshot;

/** The user's side of a question of an older window (Conflict.older) written as its send would have: what was written, to put it back. */
function writeOlder(tree: Tree, x: Conflict, reason: string): Applied[] {
  const c = JSON.parse(x.older!.change) as Change;
  const from = x.claims[1]?.source ? tree.get<Source>(x.claims[1].source) : undefined;
  if (!from) throw new UsageError(`the source of ${x.id} is no longer in the research`, { hint: `strom conflict show ${x.id}` });
  const plan: Plan = { changes: [{ ...c, n: 1 }], sources: new Map(), base: true, partial: false, identity: { matched: 0, strangers: [] } };
  const r = applySync(tree, plan, NOBODY(), { ...from, title: `${from.title}; ${x.id}: ${reason}` }, undefined, { decidePerson: false });
  if (!r.applied.length)
    throw new UsageError(`what ${x.id} asks about changed since: nothing written${r.skipped[0] ? ` — ${r.skipped[0].why}` : ""}`, { hint: `strom conflict show ${x.id}`, code: "older.changed", params: { id: x.id } });
  return r.applied;
}

/** What a change brings, whatever the research does with it: the same edit sent twice is one. */
/** The kinds of facts every Strom app that names its tree keeps: one gone, the only one of its kind in the file, is deleted there. */
export const APP_KEEPS = new Set(["BIRT", "CHR", "BAPM", "DEAT", "BURI", "MARR", "OCCU", "RESI"]);

/** Why a change is not written that is no reason to try it again: the person's word on it stands or waits, or nothing of the user's is lost. */
const SETTLED_CODES = new Set<string>(["takenBack", "kept", "person.removed", "conflict.open", "cite.notCarried", "fact.noMatch", "witness.noMarriage", "source.retracted"]);

/** The changes of a send the research does not have after it (Received.unwritten): left out, or not written — by their keys. */
export function unwrittenOf(changes: readonly Change[], skipped: readonly Pick<Skipped, "n">[], applied: readonly Applied[]): string[] {
  const left = new Set(skipped.map((x) => x.n));
  // the people and sources it brought go by the IDs the research gave them from now on
  const named = applied.filter((a) => (a.do === "person.add" || a.do === "source.add") && typeof a.before === "string" && a.before.startsWith("x:"));
  const key = (c: Change) => named.reduce((k, a) => k.replaceAll(JSON.stringify(a.before), JSON.stringify(a.id)), changeKey(c));
  return changes
    .filter((c) => !c.media && !c.takenBack && !c.kept && (left.has(c.n) || ((c.action === "report" || c.action === "pick") && !SETTLED_CODES.has(notWrittenCode(c)))))
    .map((c) => keyHash(key(c)));
}

/**
 * Whether a send left this change unwritten (`left`: Received.unwritten). A child it could not move to a family it made
 * itself was named by that family's people alone, the new one still by the app's marks: known by them, in any order, now
 * that the family has its ID.
 */
function leftUnwritten(left: ReadonlySet<string>, c: Change): boolean {
  if (left.has(keyHash(changeKey(c)))) return true;
  if (c.kind !== "child.moved") return false;
  const { text: _t, ...bare } = c;
  const key = changeKey(bare);
  const [a, b] = [...(c.partners ?? [])].sort();
  return left.has(keyHash(key)) || (!!b && left.has(keyHash(key.replace(JSON.stringify([a, b]), JSON.stringify([b, a])))));
}

/**
 * The last send of this tree of the app with a change the research could not write (Received.skipped) that the app no
 * longer has: it loaded the research since — as it was without that change — so no copy of it brings the change again.
 * That send as it came, its people under the IDs the research gave them; none, or what it left was tried since: undefined.
 */
function loadedOver(tree: Tree, incoming: Snapshot): { intake: string; left: Set<string>; copy: Snapshot } | undefined {
  if (!incoming.head || !incoming.appTree || incoming.again) return undefined;
  const r = receivedAll(tree.root)
    .filter((x) => x.tree === incoming.appTree && x.intake !== incoming.since && x.state === "written" && !!x.keptAs && !!x.input && !!x.skipped?.length && !!x.unwritten?.length && !x.retried)
    .reduce<Received | undefined>((a, x) => (!a || x.at > a.at ? x : a), undefined);
  // (a send undone: nothing of it is wanted)
  if (!r || tree.get<SyncInput>(r.input!)?.sync?.undone) return undefined;
  const wrote = git.runGit(tree.root, ["log", "--diff-filter=A", "-1", "--format=%H", "--", `data/inputs/${r.input}.json`]).stdout?.trim();
  if (!wrote || git.runGit(tree.root, ["merge-base", "--is-ancestor", wrote, incoming.head]).status !== 0) return undefined;
  const copy = sinceBase(tree, { ...incoming, since: r.intake });
  return copy?.head ? { intake: r.intake, left: new Set(r.unwritten), copy } : undefined;
}

const keyHash = (key: string) => crypto.createHash("sha256").update(key).digest("hex").slice(0, 16);

const changeKey = (c: Change) =>
  JSON.stringify([
    c.kind,
    c.person?.startsWith("x:") ? c.name : c.person,
    c.family,
    [...(c.partners ?? [])].sort(),
    c.child,
    c.text,
    c.fact ? factKey(c.fact) : "",
    c.fact ? detailsOf(c.fact) : "",
    c.part ? [c.part.role, c.part.person, c.part.name] : "",
    ...(c.deleted ? [[c.deleted.what, c.deleted.ref, ...(c.deleted.what === "person" ? [] : [c.deleted.role ?? "", c.deleted.person ?? "", c.deleted.name ?? "", ...(c.deleted.details ?? [])])]] : []),
    c.source,
    ...(c.kind === "source.note" ? [[c.note?.at ?? "", !!c.gone || c.code === "gone"]] : []),
    c.place ? [c.place.name, c.place.lat, c.place.lon] : "",
    (c.cites ?? []).map((x) => [x.source, x.page]),
    c.media ? [c.media.file, c.media.link?.type ?? "", c.media.link?.source ?? "", c.media.fields ?? []] : "",
    ...(c.kind === "people.missing" ? [c.missing!.people.map((x) => x.id)] : []),
    c.house ? [c.house.key, c.house.name ?? "", c.house.number ? [c.house.number.number, c.house.number.from ?? "", c.house.number.to ?? ""] : "", c.house.same?.key ?? "", c.house.location ? [c.house.location.lat, c.house.location.lon, c.house.location.how] : "", c.house.reveal ?? ""] : "",
  ]);

/**
 * The sends of this tree of the app taken back (strom sync undo) after the state its copy was made from: the copy still
 * carries what they brought — left out, said (`takenBack`), never written again silently (found on Windows: the app
 * that does not load the research after a send brought an undone birth back with its next edit). Sent again by the
 * user (POST /sync/<R…>/again): theirs.
 */
function takenBack(tree: Tree, incoming: Snapshot, edits: "conflict" | "user", changes: Change[]): void {
  const all = receivedAll(tree.root).filter((r) => r.state === "undone" && !r.again && r.keptAs && r.decided && (!incoming.appTree || !r.tree || r.tree === incoming.appTree));
  if (!all.length) return;
  const at = Date.parse(git.runGit(tree.root, ["show", "-s", "--format=%cI", incoming.head!]).stdout?.trim() ?? "");
  if (!Number.isFinite(at)) return;
  // the commit's time is in whole seconds, an undo's to the millisecond: one in the same second as it is not after it
  const undone = all.filter((r) => Date.parse(r.decided!) >= at + 1000);
  for (const r of undone) {
    const file = path.join(tree.root, SYNC_INBOX, r.keptAs!);
    let theirs: Change[];
    try {
      theirs = planSync(tree, readTreeFile(file, tree.config.lang), edits, { force: true, takenBack: false }).changes;
    } catch {
      continue;
    }
    const keys = new Set(theirs.map(changeKey));
    // what it took away and the undo put back, too: taken back, not kept for a window that never had it (found on Mac)
    for (const c of changes)
      if (!c.takenBack && (c.action !== "report" || c.kept) && keys.has(changeKey(c))) {
        delete c.kept;
        Object.assign(c, { action: "report", takenBack: r.intake });
      }
  }
}

/** The words of an entry for a comparison: the marks of a text (<u>…</u>) the Strom app leaves out, spaces and case aside. */
const entryWords = (s: string | undefined) => exact(s?.replace(/<\/?[a-z][^<>]*>/gi, ""));

/** Every source a record cites anywhere in it (its own citations, its facts', its children's). */
/** The citations of a person or a family themselves: a person's names', a family's own — none of a fact's. */
const ownCites = (rec: Person | Family): Citation[] => (rec.type === "person" ? rec.names.flatMap((n) => n.citations ?? []) : (rec.citations ?? []));

function citedIn(rec: unknown): Set<string> {
  const out = new Set<string>();
  const walk = (x: unknown) => {
    if (Array.isArray(x)) for (const y of x) walk(y);
    else if (x && typeof x === "object") {
      const o = x as Record<string, unknown>;
      if (typeof o.source === "string" && /^S\d+$/.test(o.source)) out.add(o.source);
      for (const v of Object.values(o)) walk(v);
    }
  };
  walk(rec);
  return out;
}

/** A source's title for a comparison: spaces as one, NFC — its case and accents count (a title corrected so is renamed). */
const sourceTitle = (s: string | undefined) => (s ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
/** Whether a source's title of the app is kept beside the research's: in one of its notes, or across the parts of a long one ("(1/3) …"). */
const titleBeside = (notes: Note[], title: string): boolean => {
  if (notes.some((n) => sourceTitle(n.text).includes(title))) return true;
  // (the parts were cut at a space or within a long word: compared without spaces)
  const bare = (x: string) => sourceTitle(x).replace(/\s+/g, "");
  const parts = notes.filter((n) => /^\(\d+\/\d+\) /.test(n.text)).map((n) => bare(n.text.replace(/^\(\d+\/\d+\) /, "")));
  return parts.join("").includes(bare(title));
};

const withAuthor = (author: string | undefined): { author?: string } => (author ? { author } : {});

/** The labels the Strom app gives the line of a source's note it makes of its author (its strings: Author; Autor in cs, de, pl). */
const AUTHOR_LABELS = new Set(["author", "autor"]);

/** The values of the lines of a note that say a source's author as the Strom app writes them ("Author: …"). */
function authorLines(note: string | undefined): string[] {
  return (note ?? "").split("\n").flatMap((l) => {
    const at = l.indexOf(": ");
    if (at <= 0 || !AUTHOR_LABELS.has(fold(l.slice(0, at)).trim())) return [];
    const v = sourceTitle(l.slice(at + 2));
    return v ? [v] : [];
  });
}

/**
 * The author of a source of the app's JSON (spec 195 K5.2): its own field, else the author it took from the file while
 * the line of its note made of it stands (as the app gives AUTH back: any label, the first line of it whole, the rest
 * after it) — an edited line is read from the note by the sync (sourceAuthorIn).
 */
function jsonAuthor(author: string | undefined, gedcomAuthor: string | undefined, note: string | undefined): string | undefined {
  if (author) return author.normalize("NFC");
  if (!gedcomAuthor || !note) return undefined;
  const lines = note.split("\n");
  const [first, ...rest] = gedcomAuthor.split("\n");
  const stands = lines.some((l, at) => {
    const colon = l.indexOf(": ");
    return colon > 0 && !l.slice(0, colon).includes("@") && l.slice(colon + 2) === first && rest.every((r, k) => lines[at + 1 + k] === r);
  });
  return stands ? gedcomAuthor.normalize("NFC") : undefined;
}

/**
 * The author a file gives a source (spec 195 K5.2): its AUTH, else the line of its note the Strom app made of it — as it
 * was (an app that gives no AUTH back), else the one line the user wrote over (a line the research's note has itself is
 * none); several such lines: not known (`unknown`, nothing done).
 */
function sourceAuthorIn(inc: SSource, was: string | undefined, notes: (string | undefined)[]): { value?: string; unknown?: true } {
  if (inc.author) return { value: inc.author };
  const own = new Set(notes.flatMap((n) => authorLines(n)));
  const lines = authorLines(inc.note);
  const first = sourceTitle(was?.split("\n")[0]);
  if (first && lines.includes(first)) return { value: was };
  const edited = lines.filter((l) => !own.has(l));
  // no author given, a line of the research's own note that reads so written over: the note's edit (source.note)
  if (!first && [...own].some((l) => !lines.includes(l))) return {};
  return edited.length > 1 ? { unknown: true } : edited.length ? { value: edited[0] } : {};
}

/**
 * The author and the archive of a source as the user edited them in the app since it was given (spec 195 K5.2), each
 * against what the app was given (`b`), what the research gives it now (`o`) and has: set in the research where it has
 * not changed it since (its value before in the history, sync undo), changed there too or no state under the send: the
 * user's to pick (their word wins with sync.edits user); taken off in the app as given: taken off the research (an
 * archive only its own, its book giving none), else said (code gone) with what to run.
 */
function sourceAuthorArchive(tree: Tree, key: string, inc: SSource, b: SSource | undefined, o: SSource | undefined, mine: Source, push: (c: Omit<Change, "n">) => void, edits: "conflict" | "user"): void {
  const set = mine.recordset ? tree.get<RecordSet>(mine.recordset) : undefined;
  const repo = mine.repository ?? set?.repository;
  const fields: { kind: "source.author" | "source.archive"; inc: { value?: string; unknown?: true }; was?: string; given?: string; ours?: string; own: boolean }[] = [
    { kind: "source.author" as const, inc: sourceAuthorIn(inc, b?.author ?? o?.author, [b?.note, o?.note]), was: b?.author, given: o?.author, ours: mine.author, own: true },
    { kind: "source.archive" as const, inc: { value: inc.repo }, was: b?.repo, given: o?.repo, ours: repo ? tree.get<Repository>(repo)?.name : undefined, own: !!mine.repository && !set?.repository },
  ];
  for (const f of fields) {
    if (f.inc.unknown) continue;
    const now = sourceTitle(f.inc.value);
    const was = sourceTitle(f.was);
    const ours = sourceTitle(f.ours);
    if (now) {
      if (now === was || now === sourceTitle(f.given) || now === ours) continue;
      const since = !b || ours !== was;
      push({ kind: f.kind, action: !since ? "correct" : edits === "user" ? "user" : "pick", source: key, sourceId: mine.id, text: now, wasTitle: f.ours ?? "" });
    } else if (ours && (b ? was : sourceTitle(f.given))) {
      // taken off in the app: as given and the research's own, taken off; else (changed since, its book's archive, no
      // state under the send) said
      const off = !!b && was === ours && f.own;
      push({ kind: f.kind, action: off ? "remove" : "report", ...(off ? { gone: true as const } : { code: "gone" }), source: key, sourceId: mine.id, text: "", wasTitle: f.ours ?? "" });
    }
  }
}

/**
 * The research's notes of a source as the user edited them in the app since it was given (core/sourcenote.ts tells its
 * own lines and the app's from theirs): written over or added — corrected in the research where it has not changed the
 * note since (the text before in its history, sync undo), changed there too or no state under the send: the user's to
 * pick (their word wins with sync.edits user); taken off as given: taken back, else said (code gone) with what to run.
 */
function sourceNotes(tree: Tree, key: string, inc: SSource, b: SSource | undefined, o: SSource | undefined, mine: Source, push: (c: Omit<Change, "n">) => void, edits: "conflict" | "user", noNotes: boolean): void {
  const set = mine.recordset ? tree.get<RecordSet>(mine.recordset) : undefined;
  const sides = [b, o, inc];
  const found = sourceNoteEdits(inc.note, b ? b.note : o?.note, !!b, mine.notes, mine.retractedNotes ?? [], {
    values: [...sides.flatMap((x) => [x?.callNumber, x?.url, x?.page, x?.pageLine, x?.folio, x?.image, x?.repo]), mine.date, mine.language, mine.url, mine.locator, mine.callNumber, set?.title, set?.url, set?.callNumber],
    texts: [...sides.map((x) => x?.text), mine.transcript, mine.translation],
    pages: sides.flatMap((x) => [x?.page, x?.pageLine]),
    authors: [...sides.map((x) => x?.author), mine.author, sourceAuthorIn(inc, b?.author ?? o?.author, [b?.note, o?.note]).value],
  });
  for (const e of found) {
    const note = e.note ? { note: { at: e.note.at, was: noteWhole(e.note) }, noteN: e.n! } : {};
    const own = { kind: "source.note" as const, source: key, sourceId: mine.id, text: e.text, ...note };
    if (e.what !== "gone") push({ ...own, action: b && !e.since ? (e.what === "new" ? "add" : "correct") : edits === "user" ? "user" : "pick" });
    else if (!noNotes) push({ ...own, ...(b && !e.since ? { action: "remove", gone: true as const } : { action: "report", code: "gone" }) });
  }
}

/** Folded for matching an entry: no accents, case, stops or doubled spaces. */
const entryKey = (s: string | undefined) => fold((s ?? "").replace(/[.,;:]/g, " "));

/**
 * The research's source of the same entry as the file's: the same title, page and archive, and the same words (or one
 * has none). The page: the rest of the location as either has it, or the PAGE line composed of the fields (spec 075).
 */
function sameEntry(tree: Tree, ours: Source, page: string | undefined, theirs: SSource): boolean {
  const repoOf = (s: Source) => {
    const id = s.repository ?? (s.recordset ? tree.get<RecordSet>(s.recordset)?.repository : undefined);
    return id ? tree.get<Repository>(id)?.name : undefined;
  };
  // a whole book (no page, no words): its exact title and archive
  if (!page && !ours.transcript && !theirs.page && !theirs.text) return exact(ours.title) === exact(theirs.title) && exact(repoOf(ours)) === exact(theirs.repo);
  const samePage = entryKey(page) === entryKey(theirs.page) || (!!theirs.pageLine && entryKey(composedPage(ours, tree.lang)) === entryKey(theirs.pageLine));
  if (entryKey(ours.title) !== entryKey(theirs.title) || !samePage || entryKey(repoOf(ours)) !== entryKey(theirs.repo)) return false;
  return !ours.transcript || !theirs.text || exact(ours.transcript) === exact(theirs.text);
}

/** Whether the research itself read the source: its own (not the app's), or an agent edited the app's. */
export function researchRead(tree: Tree, s: Source, read: Set<string> = readByResearch(tree)): boolean {
  return !s.app || read.has(s.id);
}

/**
 * The sources an agent's session edited — read once for a whole sync (found with a tree of 2 200 people: every fact's
 * sources asked of every operation, 60 % of an adoption's time).
 */
export function readByResearch(tree: Tree): Set<string> {
  const sessions = new Set(tree.list<Session>("session").map((x) => x.id));
  const out = new Set<string>();
  // (the writes of the sources from their own file, as core/review.ts: a long research's history is hundreds of MB)
  for (const op of sourceWrites(tree)) if (op.op === "source.edit" && sessions.has(op.by)) for (const t of op.targets ?? []) out.add(t);
  return out;
}

/** What of a source the user may edit in the app: its words, the rest of its location, folio, image, call number. */
const SOURCE_EDITS = ["text", "page", "folio", "image", "callNumber"] as const;
type SourceEdit = (typeof SOURCE_EDITS)[number];
/** The location's fields the user may remove in the app (spec 075, B). */
const SOURCE_FIELDS = ["folio", "image", "callNumber"] as const;
/** What the user may take off a source in the app, as a question names it: its location's fields, its transcript, its page. */
const GONE_FIELDS = [...SOURCE_FIELDS, "transcript", "locator"] as const;
const GONE_FIELD_NAME: Record<(typeof GONE_FIELDS)[number], string> = { folio: "folio", image: "image", callNumber: "callNumber", transcript: "text", locator: "page" };
type SourceField = (typeof SOURCE_FIELDS)[number];

/**
 * The location's fields the user removed in the app since it was given (spec 075, B): only from a file of an app that
 * keeps them (`fieldsKept`; an older app never sends them, which removes nothing), each a value of the research's own
 * (not its images' numbers, not its book's call number) that the app was given as it is now, and that the file does not
 * name elsewhere: a folio or image the location names (an app given the PAGE alone has it there), a call number the
 * whole location is, or a line of the source's note gives under its label (an app before 3.27.0-beta.5 read CALN into
 * its note as "Call number: …" and keeps it there once it keeps the fields, until the research's file is loaded again —
 * the field it never had); a short call number ("2") inside a PAGE ("no. 2") or the note's own words is no such line.
 * `since`: those the research changed since instead. A field the file still names is no field the user removed; an empty field the app was not given removes nothing.
 */
function removedFields(incoming: Snapshot, inc: SSource, b: SSource, mine: Source, since = false): { field: SourceField; was: string }[] {
  if (!incoming.fieldsKept) return [];
  const location = inc.pageLine ?? inc.page;
  return SOURCE_FIELDS.flatMap((field) => {
    const own = mine[field]?.trim();
    if (!own || inc[field]?.trim() || !b[field]?.trim() || (entryWords(b[field]) !== entryWords(own)) !== since) return [];
    if (field !== "callNumber" && location && locatorOverlap({ locator: location, [field]: own })?.[field]) return [];
    if (field === "callNumber" && ([inc.pageLine, inc.page].some((t) => isValue(t, own)) || noteCallNumbers(inc.note).some((t) => isValue(t, own)))) return [];
    return [{ field, was: own }];
  });
}

/** A text's words (any script, any accent, NFD or not). */
const valueWords = (s: string | undefined) => (s ? foldText(s).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [] : []);

/** Whether a text is a value as a whole: the same words, in their order (a short call number inside a PAGE is not). */
function isValue(text: string | undefined, value: string): boolean {
  const want = valueWords(value);
  const have = valueWords(text);
  return want.length > 0 && want.length === have.length && want.every((w, i) => have[i] === w);
}

/** The labels of a call number an app before 3.27.0-beta.5 wrote into a source's note, in each of its languages. */
const CALL_NUMBER_LABELS = new Set(["signatura", "call number", "signatur", "sygnatura"]);

/** The call numbers a source's note names on a line of its own ("Signatura: Lhota 12", "Call number: …"). */
function noteCallNumbers(note: string | undefined): string[] {
  const out: string[] = [];
  for (const line of (note ?? "").split(/\r?\n/u)) {
    const m = line.match(/^\s*([^:]+?)\s*:\s*(.+?)\s*$/u);
    if (m && CALL_NUMBER_LABELS.has(valueWords(m[1]).join(" "))) out.push(m[2]!);
  }
  return out;
}

/** A note's line of a field the user removed in the app ("folio: removed in the app (fol. 12v)"). */
const removedLine = (lang: string, r: { field: SourceField; was: string }) => `${phrase(lang, `sync.reading.${r.field}`)}: ${phrase(lang, "sync.reading.removed", { was: r.was })}`;

/** The location's fields of a new source as the app gives them (spec 075). */
function sourceFieldsOf(inc: Pick<SSource, "folio" | "image" | "callNumber">): Pick<Source, "folio" | "image" | "callNumber"> {
  return { ...(inc.folio ? { folio: inc.folio } : {}), ...(inc.image ? { image: inc.image } : {}), ...(inc.callNumber ? { callNumber: inc.callNumber } : {}) };
}

/** The locators the research's facts and names cite a source at. */
function citedLocators(tree: Tree, source: string): string[] {
  const out = new Set<string>();
  const add = (cs: readonly { source: string; locator?: string | undefined }[] | undefined) => {
    for (const c of cs ?? []) if (c.source === source && c.locator) out.add(c.locator);
  };
  for (const o of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
    for (const e of o.events) add(e.citations);
    if (o.type === "person") for (const n of o.names) add(n.citations);
    else add(o.citations);
  }
  return [...out];
}

/**
 * The file's sources against the research's: each of the research (its REFN, or the same entry a sync took in
 * before), or new. Of the research's, what the user changed in the app since it was given — the app's own source
 * corrected, a record the research read a second reading beside it — and "transcript verified" ticked.
 */
/** Whether the file still has the research's source: a record of it, or anything citing it (spec 117 R4 stillCited). */
function citedInFile(incoming: Snapshot, sources: Map<string, string>, id: string): boolean {
  const is = (key: string) => (sources.get(key) ?? key) === id;
  if ([...(incoming.sources?.keys() ?? [])].some(is)) return true;
  const cites = (xs: SCite[] | undefined) => !!xs?.some((c) => is(c.source));
  const facts = (fs: SFact[]) => fs.some((f) => cites(f.cites));
  return [...incoming.persons.values()].some((p) => cites(p.cites) || facts(p.facts)) || incoming.families.some((f) => cites(f.cites) || facts(f.facts));
}

/** What a file brings of a source the person deleted: worked out once for a file (it is planned again under the lock). */
const WITHHELD = new WeakMap<Snapshot, Omit<Change, "n">[]>();

/**
 * A source the person deleted (core/sourceretract.ts) never comes back with a file (spec 117 J6): the file's source of
 * its ID (REFN), and each citation of it, are taken out of the file before it is planned — each said, code
 * source.retracted. Any other source retracted (merged, a sync undone) as before.
 */
function withholdDeleted(tree: Tree, incoming: Snapshot): Omit<Change, "n">[] {
  const done = WITHHELD.get(incoming);
  if (done) return done;
  const out: Omit<Change, "n">[] = [];
  const keys = new Map<string, string>();
  for (const [key, inc] of incoming.sources ?? []) {
    if (key.startsWith("x:")) continue;
    let s = tree.get<Source>(key);
    for (let hops = 0; s?.mergedInto && hops < 10; hops++) s = tree.get<Source>(s.mergedInto);
    if (!s || !deletedSource(s)) continue;
    keys.set(key, s.id);
    out.push({ kind: "source.new", action: "report", code: "source.retracted", source: key, sourceId: s.id, text: inc.title || s.title });
  }
  // an import the file names whose source the person deleted: its values come with their origin, never citing it
  for (const imp of incoming.imports?.values() ?? []) {
    const s = deletedImportSource(tree, imp);
    if (s) out.push({ kind: "source.new", action: "report", code: "source.retracted", sourceId: s.id, text: s.title });
  }
  if (keys.size) {
    for (const key of keys.keys()) incoming.sources!.delete(key);
    const left = (xs: SCite[] | undefined) => xs?.filter((c) => !keys.has(c.source));
    const gone = (xs: SCite[] | undefined) => xs?.filter((c) => keys.has(c.source)) ?? [];
    const facts = (fs: SFact[], owner: Pick<Change, "person" | "family" | "partners">) => {
      for (const f of fs) {
        const off = gone(f.cites);
        if (!off.length) continue;
        for (const c of off) out.push({ kind: "fact.cite", action: "report", code: "source.retracted", ...owner, fact: { ...f, cites: [c] }, sourceId: keys.get(c.source)! });
        f.cites = left(f.cites);
      }
    };
    for (const p of incoming.persons.values()) {
      const off = gone(p.cites);
      for (const c of off) out.push({ kind: "person.cite", action: "report", code: "source.retracted", person: p.key, cites: [c], sourceId: keys.get(c.source)! });
      if (off.length) p.cites = left(p.cites);
      facts(p.facts, { person: p.key });
    }
    for (const fam of incoming.families) {
      const owner = { ...(fam.id ? { family: fam.id } : {}), partners: fam.partners };
      const off = gone(fam.cites);
      for (const c of off) out.push({ kind: "family.cite", action: "report", code: "source.retracted", ...owner, cites: [c], sourceId: keys.get(c.source)! });
      if (off.length) fam.cites = left(fam.cites);
      facts(fam.facts, owner);
    }
  }
  WITHHELD.set(incoming, out);
  return out;
}

function planSources(tree: Tree, incoming: Snapshot, ours: Snapshot, base: Snapshot | undefined, push: (c: Omit<Change, "n">) => void, readings: Map<string, ReadingCheck>, edits: "conflict" | "user"): Map<string, string> {
  const map = new Map<string, string>();
  let readSet: Set<string> | undefined;
  const mirror = actsAsArchive(tree);
  if (!incoming.sources?.size) return map;
  const live = tree.list<Source>("source").filter((s) => !s.retracted);
  // where in the book the research gives the app a source: its locator, else its first citation's page (a source given
  // field by field with none of its own: an app before 3.27.0-beta.5 gave it that one, its own split of a source by it)
  // a file of an app told to leave the notes out has none at any source: nobody took them off
  const noted = [...incoming.sources.keys()].filter((k) => (base ?? ours).sources?.get(k)?.note);
  const noNotes = noted.length > 1 && ![...incoming.sources.values()].some((x) => x.note);
  const pageOf = (s: Source) => s.locator ?? ours.sources?.get(s.id)?.page ?? ours.sources?.get(s.id)?.citedPage;
  for (const [key, inc] of incoming.sources) {
    let mine = key.startsWith("x:") ? undefined : tree.get<Source>(key);
    for (let hops = 0; mine?.mergedInto && hops < 10; hops++) mine = tree.get<Source>(mine.mergedInto);
    if (mine && (mine.type !== "source" || mine.retracted)) mine = undefined;
    // an entry of a reading of a document the person confirmed in the app: the research's reading, when it is one
    // (it exists and is read, the original is its page, the words its entry's) — else the app's own source as any
    const check = !mine && inc.reading ? checkReading(tree, inc.reading, inc.text) : undefined;
    // one the research has: the source it made of that entry before (a send the app has not had back yet), the same entry
    if (check?.ok) mine ??= live.find((s) => s.reading === check.id && s.readingEntry === check.entry!.id);
    mine ??= live.find((s) => sameEntry(tree, s, pageOf(s), inc));
    if (!mine) {
      if (check?.ok) readings.set(key, check);
      const reading = check ? { reading: { id: check.id, ok: check.ok, ...(check.entry ? { entry: check.entry.id } : {}), ...(check.code ? { code: check.code } : {}), ...(check.edited ? { edited: true as const } : {}) } } : {};
      if (inc.title || inc.text) push({ kind: "source.new", action: "add", source: key, text: inc.title || inc.text!.slice(0, 60), ...reading });
      continue;
    }
    map.set(key, mine.id);
    if (key.startsWith("x:")) continue;
    // what the user changed in the app since it was given: a word or page they wrote (none taken away)
    const b = base?.sources?.get(key);
    const o = ours.sources?.get(mine.id);
    if (b) {
      // an imported family tree: a line of it a fact cites is no page the user wrote (an older strom gave the app the
      // first of them as the tree's PAGE)
      const cited = inc.page && mine.kind === "family-tree" && !mine.locator ? citedLocators(tree, mine.id) : [];
      // the location field by field (spec 075): each against what the app was given, what the research gives now and
      // has (its own, else its book's call number and its images' numbers); the page also against the PAGE composed
      // of them (an older app sends PAGE whole: a page it did not edit is the composed one)
      const set = mine.recordset ? tree.get<RecordSet>(mine.recordset) : undefined;
      const was = {
        text: [b.text, o?.text, mine.transcript],
        page: [b.page, b.pageLine, b.citedPage, b.firstPage, o?.page, o?.pageLine, o?.citedPage, o?.firstPage, mine.locator, composedPage(mine, tree.lang), ...cited],
        folio: [b.folio, o?.folio, mine.folio],
        image: [b.image, o?.image, sourceImage(mine, (id) => tree.get<Media>(id))?.value],
        callNumber: [b.callNumber, o?.callNumber, sourceCallNumber(mine, set)],
      };
      const edited = SOURCE_EDITS.filter((f) => inc[f] && was[f].every((x) => entryWords(inc[f]) !== entryWords(x)));
      const removed = removedFields(incoming, inc, b, mine);
      // …and one the research changed since it was given: the person's question, where the send says it carries them
      const changed = incoming.fields?.has("source.fields") && !mirror ? removedFields(incoming, inc, b, mine, true) : [];
      if (changed.length) push({ kind: "field.gone", action: "conflict", sourceId: mine.id, text: changed.map((x) => x.was).join(", "), deleted: { what: "source", ref: mine.id, details: changed.map((x) => x.field).sort() } });
      // (asked only of a source the user changed: who read it is in the research's whole history)
      const read = edited.length || removed.length ? !mine.app || researchRead(tree, mine, (readSet ??= readByResearch(tree))) : false;
      // a reading of the user's kept beside the research's already (an earlier send of the same): nothing again
      const kept = read && mine.notes.some((n) => edited.every((f) => exact(n.text).includes(entryWords(inc[f]))) && removed.every((r) => exact(n.text).includes(entryWords(removedLine(tree.lang, r)))));
      if ((edited.length || removed.length) && !kept) {
        push({ kind: read ? "source.reading" : "source.changed", action: read ? "add" : "correct", source: key, sourceId: mine.id, text: mine.title, fields: [...edited, ...removed.map((r) => r.field)], ...(removed.length ? { removed } : {}), ...(!read && (incoming.transcripts === "evidence" || mine.app?.read) ? { reads: true } : {}) });
      }
      // the transcript or the page as the app was given it, the file without it (an app that keeps a source's fields):
      // taken off in the app (spec 195 K4.1) — a record's words stay, said with what to look at
      if (incoming.fieldsKept) {
        const off = [
          ...(!inc.text?.trim() && b.text?.trim() && entryWords(b.text) === entryWords(mine.transcript) ? ["text" as const] : []),
          ...(!inc.page?.trim() && !inc.pageLine?.trim() && b.page?.trim() && entryWords(b.page) === entryWords(mine.locator) ? ["page" as const] : []),
        ];
        // …the person's question, where the send says it carries a source's fields: never taken off by itself
        const asked = !mirror && incoming.fields?.has("source.fields");
        if (asked) {
          if (!inc.text?.trim() && b.text?.trim() && mine.transcript?.trim()) push({ kind: "field.gone", action: "conflict", sourceId: mine.id, text: mine.transcript, deleted: { what: "source", ref: mine.id, details: ["text"] } });
          if (!inc.page?.trim() && (inc.structured || !inc.pageLine?.trim()) && b.page?.trim() && mine.locator?.trim() && entryWords(inc.citedPage) !== entryWords(mine.locator)) push({ kind: "field.gone", action: "conflict", sourceId: mine.id, text: mine.locator, deleted: { what: "source", ref: mine.id, details: ["page"] } });
        } else if (off.length) push({ kind: "source.changed", action: "report", code: "gone", source: key, sourceId: mine.id, text: mine.title, fields: off });
      }
      // renamed in the app since it was given (an empty title takes nothing away): the research's title corrected —
      // renamed by the research too since then, the user's title kept beside it, unless the user's word wins
      const title = sourceTitle(inc.title);
      if (title && [b.title, o?.title, mine.title].every((x) => sourceTitle(x) !== title)) {
        const since = sourceTitle(mine.title) !== sourceTitle(b.title);
        const beside = since && titleBeside(mine.notes, title);
        if (!beside) push({ kind: "source.title", action: !since ? "correct" : edits === "user" ? "user" : "add", source: key, sourceId: mine.id, text: inc.title, wasTitle: mine.title });
      }
    }
    sourceAuthorArchive(tree, key, inc, b, o, mine, push, edits);
    sourceNotes(tree, key, inc, b, o, mine, push, edits, noNotes);
    if (inc.verified && mine.app && !mine.app.verified) push({ kind: "source.verified", action: "add", source: key, sourceId: mine.id, text: mine.title });
  }
  return map;
}

/**
 * Whether a fact citing the file's source will stand on the user's reading of a record: a record (not a family tree,
 * not authored) whose transcript counts — the app's own source when the send says evidence, or verified (now or
 * before); the research's own one cited by the user when the send says evidence.
 */
function readsFor(tree: Tree, incoming: Snapshot, sources: Map<string, string>, changes: Change[], readings: Map<string, ReadingCheck>): (key: string) => boolean {
  const evidence = incoming.transcripts === "evidence";
  return (key: string) => {
    const inc = incoming.sources?.get(key);
    const id = sources.get(key);
    // a reading of the research: its readers read it, not the user (the facts' status is by what they read)
    if (!id && readings.has(key)) return false;
    if (!id) {
      // new: the app's quality 0 is someone's word, no record
      return !!inc && inc.quay !== 0 && (evidence || !!inc.verified);
    }
    const s = tree.get<Source>(id)!;
    if (isCompiled(s)) return false;
    if (!s.app) return evidence;
    const now = changes.some((c) => c.sourceId === id && (c.kind === "source.verified" || (c.kind === "source.changed" && evidence)));
    return s.app.read || now;
  };
}

/** The sources a fact of the file cites that the research's fact does not, nor did it when given. */
/**
 * The places in a source a fact cited it at in the research at a commit (what the app was given: `""` for a citation of
 * no place); undefined: the record or the fact not there, or not readable.
 */
function locatorsAt(tree: Tree, head: string, owner: string | undefined, eventId: string, source: string): string[] | undefined {
  if (!owner || owner.startsWith("x:")) return undefined;
  const text = git.showFile(tree.root, head, tree.relative(tree.recordPath(owner.startsWith("F") ? "family" : "person", owner)));
  if (!text) return undefined;
  try {
    const rec = JSON.parse(text) as { events?: { id?: string; citations?: { source?: string; locator?: string }[] }[] };
    const e = rec.events?.find((x) => x.id === eventId);
    return e ? (e.citations ?? []).filter((c) => c.source === source).map((c) => c.locator ?? "") : undefined;
  } catch {
    return undefined;
  }
}

function newCites(tree: Tree, f: SFact, ours: SFact[], given: SFact[], sources: Map<string, string>, owner: { person?: string; family?: string }): SCite[] {
  const { family } = owner;
  const events = ours.map((o) => (o.id ? eventById(tree, o.id, owner.person ?? owner.family) : undefined)).filter((e): e is Event => !!e);
  if (!events.length) return [];
  const has = new Set([...events.flatMap((e) => e.citations.map((c) => c.source)), ...given.flatMap((g) => (g.cites ?? []).map((c) => c.source))]);
  // the records of the fact the user's went in the place of (the copy gives them with it still, by its number or, of an
  // app without numbers, by what it says): they stay with it (B091)
  if ((f.cites ?? []).some((c) => !has.has(sources.get(c.source) ?? c.source))) {
    const gone = (tree.get<Person | Family>(owner.person ?? owner.family ?? "")?.events ?? []).filter((e) => e.retracted && e.citations.length);
    const places = gone.length ? placesTaken(tree) : undefined;
    for (const e of gone) if (e.id === f.under || events.some((x) => x.id === places!.get(e.id))) for (const c of e.citations) has.add(c.source);
  }
  // a couple: the Strom app keeps one list of the union's sources and gives them back under its marriage (its 3.9) —
  // what the family itself cites (the couple, a child's parents) is no news there
  // (a source the user took off a fact of it is cited there no more: cited again, it is news — 1223 N6)
  const couple = family ? tree.get<Family>(family) : undefined;
  if (couple) for (const id of citedIn({ ...couple, events: couple.events.map(({ uncited: _u, ...e }) => e) })) has.add(id);
  return (f.cites ?? []).filter((c) => !has.has(sources.get(c.source) ?? c.source));
}

/**
 * A position from the app is the person's (the app's synchronization, a place new or not): by person, now — the research's
 * own reasons, check and question of the position go with what it said; a question of the facts' writing stays.
 */
function byPerson(locating: Place["locating"]): NonNullable<Place["locating"]> {
  const q = locating?.question;
  return { by: "person", at: now(), ...(q?.kind === "form" ? { question: q } : {}) };
}

/** A position a sync not the person's set: the research's, from the file (a question of the facts' writing stays). */
function byResearch(locating: Place["locating"], reason: string): NonNullable<Place["locating"]> {
  const q = locating?.question;
  return { by: "research", at: now(), why: `the position from ${reason}`.slice(0, 300), ...(q?.kind === "form" ? { question: q } : {}) };
}

/** The research's places by placeKey of each of their names — one with coordinates first, as the export gives them. */
function researchPlaces(tree: Tree): Map<string, Place> {
  const out = new Map<string, Place>();
  for (const p of tree.list<Place>("place"))
    if (!p.retracted) for (const n of p.names) if (!out.has(placeKey(n.name)) || (p.coords && !out.get(placeKey(n.name))!.coords)) out.set(placeKey(n.name), p);
  return out;
}

/** Does the research's fact say all the file's fact says, and more: the same kind, and each of its date, place, value the same or missing in the file. */
/**
 * The Strom app keeps a couple's marriages and divorces as the course of one union: two marriages with no divorce
 * between are one marriage to it, the first (found live, 2026-09-27: a marriage from the register and a later
 * record's other date). A further one of these missing while the file has one of that kind is its shape, not an edit.
 */
const UNION_KINDS = new Set(["MARR", "DIV"]);

/**
 * …so is one missing beside the one the app did have (`given`: the couple's facts as it was given them): of several the
 * app takes the first with a day or a place, else the first (its parser's isFactUnionRecord). Only that one can be
 * deleted there — the wedding taken off asks about it alone, never about one the app never showed (1223 E2). An app that
 * does not say what its file carries: none given, each missing is said.
 */
export function keptOnce(owner: { family?: string }, gone: SFact, file: SFact[], given: SFact[]): boolean {
  const kind = kindOf(gone.kind);
  if (!owner.family || !UNION_KINDS.has(kind)) return false;
  if (file.some((f) => kindOf(f.kind) === kind)) return true;
  const all = given.filter((f) => kindOf(f.kind) === kind);
  return all.length > 1 && (all.find((f) => f.date || f.place) ?? all[0]) !== gone;
}

/**
 * The fact a file's new fact of a kind there may be more of was, edited in the app (the occupation "seamstress" now
 * "washerwoman"): of the facts of that kind the research gave, one the file no longer has — the only one gone where
 * only this one is new, else the one that shares its day, place or value with it (just one such). None: an addition.
 */
function editOf(f: SFact, given: SFact[], inc: SFact[], our: SFact[]): SFact | undefined {
  const kind = kindOf(f.kind);
  const incKeys = new Set(inc.map(factKey));
  const gone = given.filter((b) => kindOf(b.kind) === kind && !incKeys.has(factKey(b)) && our.some((o) => factKey(o) === factKey(b)));
  if (!gone.length) return undefined;
  const known = new Set([...given, ...our].map(factKey));
  const fresh = inc.filter((x) => kindOf(x.kind) === kind && !known.has(factKey(x)) && !our.some((o) => knowsMore(o, x)));
  if (gone.length === 1 && fresh.length === 1) return gone[0];
  const shares = (a: SFact, b: SFact) => (["date", "place", "value"] as const).filter((k) => a[k] && b[k] && exact(a[k]) === exact(b[k])).length;
  const best = Math.max(...gone.map((b) => shares(f, b)));
  const alike = gone.filter((b) => shares(f, b) === best);
  return best > 0 && alike.length === 1 ? alike[0] : undefined;
}

function knowsMore(ours: SFact, file: SFact): boolean {
  if (kindOf(ours.kind) !== kindOf(file.kind)) return false;
  const same = (a: string | undefined, b: string | undefined) => !b || exact(a) === exact(b);
  return same(ours.date, file.date) && same(ours.place, file.place) && same(ours.value, file.value) && (!file.date || !!ours.date) && !(file.kind === "EVEN" && file.label && ours.label && !file.date && !file.place && fold(ours.label) !== fold(file.label));
}

/** A date of a day, a month or a year, with nothing about it (no ABT, BEF, BET…). */
const PLAIN_DATE = /^(?:(?:\d{1,2} )?(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) )?\d{3,4}$/;

/** Does a plain date of the file lie in the research's date: the same, a day of its month or year, or in its range. */
function dateWithin(ours: string, file: string): boolean {
  if (ours === file) return true;
  if (!PLAIN_DATE.test(file)) return false;
  if (PLAIN_DATE.test(ours)) return file.endsWith(` ${ours}`);
  const year = Number(/\d{3,4}$/.exec(file)![0]);
  const q = /^(ABT|CAL|EST) (.+)$/.exec(ours);
  if (q && PLAIN_DATE.test(q[2]!)) return dateWithin(q[2]!, file);
  const bet = /^BET (.+) AND (.+)$/.exec(ours);
  if (bet && PLAIN_DATE.test(bet[1]!) && PLAIN_DATE.test(bet[2]!)) return year >= dateYears(bet[1]!)[0]! && year <= dateYears(bet[2]!)[0]!;
  const side = /^(BEF|AFT) (\d{3,4})$/.exec(ours);
  if (side) return side[1] === "BEF" ? year < Number(side[2]) : year > Number(side[2]);
  return false;
}

/**
 * Does the file's fact only add to the research's: the same kind, each of its date, place, value either the
 * research's, or where the research has none, or more exact within it (a day of its year, the place with more after
 * a comma) — and something more. Nothing of it disagrees with what a record says.
 */
function addsTo(ours: SFact, file: SFact): boolean {
  if (kindOf(ours.kind) !== kindOf(file.kind)) return false;
  if (file.kind === "EVEN" && ours.label && file.label && fold(ours.label) !== fold(file.label)) return false;
  const date = !ours.date || (!!file.date && dateWithin(ours.date, file.date));
  const [op, fp] = [exact(ours.place), exact(file.place)];
  const place = !op || fp === op || fp.startsWith(`${op},`);
  const value = !exact(ours.value) || exact(file.value) === exact(ours.value);
  return date && place && value && factKey(ours) !== factKey(file);
}

/**
 * An open conflict whose claims hold this value for the person or family already — of a fact of this kind: a birth left
 * with no day and no place says nothing ("") as every question of a deletion does, and none of those is about it (1222 A5).
 * `event`: the fact of the research it is of — the same word of another fact of theirs asked about is no answer to it (1223 G1).
 * `written`: the person's change is written, not asked about: an agent's proposal of that very value is no question of it
 * (28 Dec 2026: the value proposed typed in the app was taken as nothing new and lost).
 */
function openConflict(tree: Tree, owner: string | undefined, f: SFact, event?: string, written?: boolean): boolean {
  const value = claimValue(f);
  const another = (x: Conflict) => !!event && !!x.edit?.event && x.edit.event !== event;
  return !!owner && tree.list<Conflict>("conflict").some((x) => x.state === "open" && !x.gone && !(written && x.proposal) && !another(x) && x.subject.includes(owner) && (value && !x.fact ? true : kindOf(x.fact ?? "") === kindOf(f.kind)) && x.claims.some((c) => c.value === value));
}

function openClaim(tree: Tree, owner: string | undefined, value: string): boolean {
  if (!owner) return false;
  return tree.list<Conflict>("conflict").some((x) => x.state === "open" && x.subject.includes(owner) && x.claims.some((c) => c.value === value));
}

/** A participant's name as a snapshot has it: theirs, or the name of the person of it. */
function partName(p: SPart, snap: Snapshot): string {
  return (p.name ?? (p.person ? snap.persons.get(p.person)?.names[0] : undefined) ?? p.person ?? "?").replace(/\//g, "").replace(/\s+/g, " ").trim();
}

/** A participant for a conflict's claim: their role and name ("godparent Jan Novák"). */
function partText(p: SPart, snap: Snapshot): string {
  return `${p.role} ${partName(p, snap)}`;
}

/**
 * People the file brings without our ID whom the research has already — a sync took them in before the app got
 * them back with their ID: the same name and the same birth, or the same name and the same parents (or partner, neither
 * born when). They are ours.
 */
function knownNewcomers(incoming: Snapshot, ours: Snapshot): void {
  const birth = (p: SPerson) => p.facts.find((f) => kindOf(f.kind) === "BIRT" || kindOf(f.kind) === "BAPM");
  // who is in which family, and ours by their names: looked up, never every family and person for each of the file's
  // (a large tree sent again: 28 000 people × 9 000 families)
  const [families, oursFamilies] = [familiesOf(incoming.families), familiesOf(ours.families)];
  const parents = (of: Map<string, SFamily[]>, key: string) => new Set((of.get(key) ?? []).filter((f) => f.children.includes(key)).flatMap((f) => f.partners));
  const partners = (of: Map<string, SFamily[]>, key: string) => new Set((of.get(key) ?? []).filter((f) => f.partners.includes(key)).flatMap((f) => f.partners.filter((x) => x !== key)));
  const named = new Map<string, { at: number; o: SPerson }[]>();
  let at = 0;
  for (const o of ours.persons.values()) {
    for (const n of new Set(o.names.map(nameKey))) {
      const same = named.get(n);
      if (same) same.push({ at, o });
      else named.set(n, [{ at, o }]);
    }
    at++;
  }
  for (const [key, p] of [...incoming.persons]) {
    if (!key.startsWith("x:")) continue;
    const names = new Set(p.names.map(nameKey));
    const alike = [...names].flatMap((n) => named.get(n) ?? []);
    if (!alike.length) continue;
    // of more names of theirs: in the research's order, as it lists its people
    if (names.size > 1) alike.sort((a, b) => a.at - b.at);
    const b = birth(p);
    const theirParents = parents(families, key);
    const theirPartners = [...partners(families, key)].filter((x) => !x.startsWith("x:"));
    const hit = alike.find(({ o }) => {
      const ob = birth(o);
      if (b && ob) return factKey(b) === factKey(ob);
      const op = parents(oursFamilies, o.key);
      if (theirParents.size > 0 && [...theirParents].every((x) => op.has(x))) return true;
      // or the wife or husband of the same one of ours (a spouse the user added, sent again before the app had them back)
      const os = partners(oursFamilies, o.key);
      return !b && !ob && theirPartners.length > 0 && theirPartners.every((x) => os.has(x));
    })?.o;
    if (!hit || incoming.persons.has(hit.key)) continue;
    incoming.persons.delete(key);
    incoming.persons.set(hit.key, { ...p, key: hit.key });
    const theirs = families.get(key) ?? [];
    for (const f of theirs) {
      f.partners = f.partners.map((k) => (k === key ? hit.key : k));
      f.children = f.children.map((k) => (k === key ? hit.key : k));
    }
    families.delete(key);
    families.set(hit.key, [...new Set([...(families.get(hit.key) ?? []), ...theirs])]);
  }
}

/** The families each person is in, as a partner or a child. */
function familiesOf(families: readonly SFamily[]): Map<string, SFamily[]> {
  const of = new Map<string, SFamily[]>();
  for (const f of families)
    for (const k of new Set([...f.partners, ...f.children])) {
      const had = of.get(k);
      if (had) had.push(f);
      else of.set(k, [f]);
    }
  return of;
}

/** The kind a fact is of: its tag, or for an event of its own (EVEN) the kind its label names, if it names one. */
const namedKind = (f: SFact): string | undefined => (f.kind === "EVEN" ? kindOfLabel(f.label) : kindOf(f.kind));

/**
 * A fact the file sends in another shape than the research gave it — `1 CENS` as `1 EVEN` + `2 TYPE Census`, or the
 * other way round (1114 E13: taken as a new fact beside it, the old one gone) — known by the ID the app keeps
 * (`2 _STROM_EID`): written in the research's shape, so that it pairs as that fact and only what it says is compared.
 * Only a shape that names the same kind: another kind under the same ID is the user's edit. The christening of an adult
 * (CHRA) the app has as a baptism, the one kind it knows of the two (1223 D1).
 * An event of its own whose words are its name (`1 EVEN words`, no TYPE) comes back as `1 EVEN` + `2 TYPE words`: the
 * same words in the same place of the research (B091: read as its words taken off, every such event of the tree put
 * aside by a send of anything). Without the ID, by its words among its owner's own.
 */
function sameFactShapes(incoming: Snapshot, known: (Snapshot | undefined)[]): void {
  const factsOf = (s: Snapshot) => [...[...s.persons.values()].map((p) => p.facts), ...s.families.map((f) => f.facts)];
  const byId = new Map<string, SFact>();
  for (const s of known) if (s) for (const facts of factsOf(s)) for (const f of facts) if (f.id && !byId.has(f.id.toUpperCase())) byId.set(f.id.toUpperCase(), f);
  const couple = (f: SFamily) => famKey(f.partners);
  const theirs = (s: Snapshot | undefined, facts: SFact[]): SFact[] => {
    if (!s) return [];
    for (const [key, p] of incoming.persons) if (p.facts === facts) return s.persons.get(key)?.facts ?? [];
    const fam = incoming.families.find((f) => f.facts === facts);
    return (fam && s.families.find((f) => couple(f) === couple(fam))?.facts) ?? [];
  };
  for (const facts of factsOf(incoming)) {
    const taken = new Set<SFact>();
    for (const f of facts) {
      const o = f.eid ? byId.get(f.eid) : undefined;
      if (o?.kind === "EVEN" && f.kind === "EVEN" && (wordsAreName(o) || wordsAreName(f) || fold(o.label) === fold(f.label))) {
        wordsInPlace(f, o);
        continue;
      }
      if (f.kind === "EVEN" && f.value === undefined && !o) {
        const alike = known.map((s) => theirs(s, facts).filter((x) => x.kind === "EVEN" && fold(x.label) === fold(f.label) && !taken.has(x))).find((x) => x.length);
        const pick = alike?.find((x) => (x.date ?? "") === (f.date ?? "") && exact(x.place) === exact(f.place)) ?? alike?.[0];
        if (pick) {
          taken.add(pick);
          wordsInPlace(f, pick);
        }
        continue;
      }
      if (!o || (o.kind === f.kind && f.kind !== "EVEN")) continue;
      const kind = namedKind(f);
      if (!kind || (kind !== namedKind(o) && !(o.kind === "CHRA" && kind === "BAPM"))) continue;
      // the value an event of its own carries only as its name (1 EVEN Census, no TYPE) goes with its shape
      if (f.kind === "EVEN" && f.value !== undefined && fold(f.value) === fold(f.label)) delete f.value;
      f.kind = o.kind;
      if (o.kind === "EVEN") {
        f.label = o.label;
        if (f.value === undefined && wordsAreName(o)) f.value = o.value!;
      } else delete f.label;
    }
  }
}

/** The kinds whose words the app has in the event's note though the research keeps them as the event's own. */
const NOTED_WORDS = new Set(["EVEN", "MILI"]);
/** An event whose words the file for the app says in its note: a military service, an event of its own with another name. */
const wordsNoted = (e: Pick<SFact, "kind" | "value" | "label">): boolean => !!e.value && (kindOf(e.kind) === "MILI" || (e.kind === "EVEN" && !!e.label && fold(e.label) !== fold(e.value)));

const noteLinesOf = (t: string | undefined): string[] => (t ? (factNote(t)?.split("\n") ?? []) : []);

/** Where the words stand in the lines of a note, one after the other; -1: nowhere. */
const wordsAt = (lines: string[], words: string[]): number => (words.length ? lines.findIndex((_, i) => words.every((w, j) => lines[i + j] === w)) : -1);

/** A note without these words, as compared; undefined: they are not in it. */
function withoutWords(note: string | undefined, words: string): string | undefined {
  const [lines, w] = [noteLinesOf(note), noteLinesOf(words)];
  const at = wordsAt(lines, w);
  return at < 0 ? undefined : lines.filter((_, i) => i < at || i >= at + w.length).join("\n");
}

/** Whether a file of the app has an event (by its number) that may have words in its note: the research's, as it is or was. */
function hasWords(tree: Tree, snap: Snapshot): boolean {
  for (const { facts } of [...snap.persons.values(), ...snap.families]) for (const f of facts) if ((f.eid ?? f.id) && NOTED_WORDS.has(kindOf(eventById(tree, f.eid ?? f.id!)?.kind ?? ""))) return true;
  return false;
}

/**
 * The words of the file's events (SFact.words), found in their notes by what the file stands on (`base`): there as they
 * were given, else what stands in their place — a line changed is the words changed, nothing there is the words taken
 * off; every other line is the event's note, one the user wrote beside them too. Not without a proof that the app had
 * them (core/eventwords.ts eventWordsGiven: an older strom gave its files without them): then they are as they were and
 * all the note says is the note.
 */
function wordsFound(tree: Tree, file: Snapshot, base: Snapshot | undefined): void {
  if (!base) return;
  const given = givenWords(base);
  // an event the base has not (deleted in the send before this one, set back here): its words as the app had them last
  const back = [...file.persons.values(), ...file.families].flatMap((x) => x.facts).flatMap((f) => (f.eid && NOTED_WORDS.has(kindOf(f.kind)) && !given.has(f.eid) ? [f.eid] : []));
  if (back.length) {
    const known = factIds(base);
    const missing = new Set(back.filter((id) => !known.has(id) && NOTED_WORDS.has(kindOf(eventById(tree, id)?.kind ?? ""))));
    for (const s of missing.size ? statesBefore(tree, file) : []) {
      const had = givenWords(s);
      const there = factIds(s);
      for (const id of missing) {
        if (!there.has(id)) continue;
        missing.delete(id);
        if (had.has(id)) given.set(id, had.get(id)!);
      }
      if (!missing.size) break;
    }
  }
  if (!given.size) return;
  // (a copy set back to before a load names no state: the one of the send it stands on; asked once, where words are missing)
  file.wordsHead = file.head ?? base.wordsHead;
  let proof: boolean | undefined;
  const had = () => (proof ??= eventWordsGiven(tree.root, file.wordsHead));
  for (const { facts } of [...file.persons.values(), ...file.families])
    for (const f of facts) {
      const g = f.eid ? given.get(f.eid) : undefined;
      // (an event made another kind there, or with a value of its own: nothing of its note is told)
      if (!g || kindOf(g.kind) !== kindOf(f.kind) || f.value !== undefined) continue;
      const [was, words, now] = [noteLinesOf(g.note), noteLinesOf(g.words), noteLinesOf(f.note)];
      const rest = withoutWords(f.note, g.words!);
      let found = { words: g.words!, rest: rest ?? (now.join("\n") || undefined) };
      // (words the app sends none of back, like strom's own lines there: as they were)
      if (rest === undefined && wordsAt(was, words) >= 0 && !words.every((l) => exportSays(l) || STROM_NOTE_LINE.test(l)) && had()) found = wordsMoved(was, words, now);
      // (taken off in the copy it stands on, there again now: set back)
      const were = !g.words && g.wordsWere ? withoutWords(f.note, g.wordsWere) : undefined;
      if (were !== undefined) found = { words: g.wordsWere!, rest: were || undefined };
      f.words = found.words;
      if (!f.words) f.wordsWere = g.words || g.wordsWere!;
      if (found.rest) f.rest = found.rest;
      else delete f.rest;
    }
}

/** The events of a state with their words known, by their number. */
function givenWords(s: Snapshot): Map<string, SFact> {
  const out = new Map<string, SFact>();
  for (const { facts } of [...s.persons.values(), ...s.families]) for (const f of facts) if (f.words !== undefined && (f.eid ?? f.id)) out.set((f.eid ?? f.id)!, f);
  return out;
}

const factIds = (s: Snapshot): Set<string> => new Set([...s.persons.values(), ...s.families].flatMap((x) => x.facts).flatMap((f) => f.eid ?? f.id ?? []));

/** The states a copy of the app went through before the send it stands on, the newest first, then what the app loaded. */
function* statesBefore(tree: Tree, file: Snapshot): Generator<Snapshot> {
  const seen = new Set<string>();
  for (let s: Snapshot | undefined = file; s?.since && !seen.has(s.since); ) {
    seen.add(s.since);
    s = sinceBase(tree, s);
    if (s) yield s;
  }
  const loaded = file.head ? snapshotAt(tree, file.head) : undefined;
  if (loaded) yield loaded;
}

/** What stands in a note (`now`) in the place of words that were lines of it (`was`), and the rest of it. */
function wordsMoved(was: string[], words: string[], now: string[]): { words: string; rest: string | undefined } {
  const start = wordsAt(was, words);
  // the lines both have, the words' own out: between them stands what the user made of the words
  const ofWords = (i: number) => i >= start && i < start + words.length;
  const kept = bothLines(was, now);
  const before = Math.max(-1, ...kept.filter(([i]) => i < start).map(([, j]) => j));
  const after = Math.min(now.length, ...kept.filter(([i]) => i >= start + words.length).map(([, j]) => j));
  const place = now.map((line, j) => ({ line, j })).filter(({ j }) => j > before && j < after);
  // the note's own lines gone from the same place: what came may be an edit of one of them
  const [low, high] = [Math.max(-1, ...kept.filter(([i]) => i < start).map(([i]) => i)), Math.min(was.length, ...kept.filter(([i]) => i >= start + words.length).map(([i]) => i))];
  const notes = was.map((line, i) => ({ line, i })).filter(({ i, line }) => i > low && i < high && !ofWords(i) && !exportSays(line) && !STROM_NOTE_LINE.test(line));
  const mine = place.filter(({ line }) => !closest(notes, line, 0.5) || !!closest(words.map((w) => ({ line: w })), line, 0.5));
  // as many lines as the words were, the most alike first; one more in their place is a note beside them
  const alike = mine.filter(({ line }) => closest(words.map((w) => ({ line: w })), line, 0.5));
  const taken = new Set([...alike, ...mine.filter((x) => !alike.includes(x))].slice(0, words.length).map((x) => x.j));
  return { words: now.filter((_, j) => taken.has(j)).join("\n"), rest: now.filter((_, j) => !taken.has(j)).join("\n") || undefined };
}

/**
 * The words of the events as their value and their note without them, in each state of the research given: of the events
 * whose words the file says (SFact.words), or that are in it no more — any other stays as the export has it, its words
 * lines of its note on both sides.
 */
function wordsRaised(incoming: Snapshot, ...known: (Snapshot | undefined)[]): (s: Snapshot) => Snapshot {
  const all = (s: Snapshot) => [...[...s.persons.values()].map((p) => p.facts), ...s.families.map((f) => f.facts)].flat();
  const file = all(incoming);
  const found = new Set(file.filter((f) => f.words !== undefined && f.eid).map((f) => f.eid!));
  const there = new Set(file.map((f) => f.eid).filter(Boolean));
  // (one the file has without its number may be the one deleted: found by what both say, as ever)
  const unnumbered = file.some((f) => !f.eid && NOTED_WORDS.has(kindOf(f.kind)));
  if (there.size && !unnumbered) for (const s of known) for (const f of s ? all(s) : []) if (f.words !== undefined && !there.has(f.eid ?? f.id)) found.add((f.eid ?? f.id)!);
  const raise = (s: Snapshot): Snapshot => {
    for (const f of all(s)) {
      if (f.words === undefined) continue;
      if (found.has((f.eid ?? f.id)!)) {
        if (f.words) f.value = f.words;
        if (f.rest) f.note = f.rest;
        else delete f.note;
      }
      delete f.words;
      delete f.rest;
      delete f.wordsWere;
    }
    return s;
  };
  raise(incoming);
  return raise;
}

/** What the Strom app names an event of its own that has no name (its strings: genericEvent), and none at all. */
const NAMELESS = new Set(["", "EVEN", "Event", "Událost", "Ereignis", "Zdarzenie"].map(fold));

/** An event of its own whose words are its name: `1 EVEN words`, no TYPE. */
const wordsAreName = (f: SFact): boolean => f.kind === "EVEN" && f.value !== undefined && fold(f.value) === fold(f.label);

/**
 * The words of the file's event of its own where the research has them (`o`): its value and name in one, or the name
 * alone. Words longer than a name of the app's holds come back in two, the rest of them the first of its note.
 */
function wordsInPlace(f: SFact, o: SFact): void {
  if (wordsAreName(o) && f.value === undefined && !NAMELESS.has(fold(f.label))) {
    const [whole, name] = [noteLine(o.value!), noteLine(f.label ?? "")];
    if (name.length < whole.length && whole.startsWith(name) && f.note) {
      const [first = "", ...more] = f.note.split("\n");
      if (noteLine(whole.slice(name.length)) === noteLine(first)) {
        f.label = o.label!;
        const rest = more.join("\n").trim();
        if (rest) f.note = rest;
        else delete f.note;
      }
    }
    f.value = fold(f.label) === fold(o.label) ? o.value! : f.label!;
  } else if (wordsAreName(f) && o.value === undefined) delete f.value;
}

/**
 * The file's facts in the research's form where they say what it says as the Strom app sends it back (core/appshapes.ts):
 * a period as a range, an age without its units of nothing. Each fact against the same owner's facts of its kind in what
 * the app was given and in the research now — one of the same place and value first; a date the research has as the file
 * says it is left as it is.
 */
function appShapesKept(incoming: Snapshot, known: (Snapshot | undefined)[], idOf: (key: string) => string): void {
  const align = (facts: SFact[], others: SFact[]) => {
    for (const f of facts) {
      const kind = others.filter((o) => kindOf(o.kind) === kindOf(f.kind));
      const rest = (o: SFact) => exact(o.place) === exact(f.place) && exact(o.value) === exact(f.value) && (f.kind !== "EVEN" || fold(o.label) === fold(f.label));
      if (f.date) {
        const like = kind.filter((o) => o.date && appDate(o.date) === f.date);
        const pick = like.find(rest) ?? (like.some((o) => o.date === f.date) ? undefined : like[0]);
        if (pick?.date) f.date = pick.date;
      }
      const at = kind.filter((o) => (o.date ?? "") === (f.date ?? ""));
      const age = (mine: string | undefined, theirs: (o: SFact) => string | undefined): string | undefined => {
        if (!mine) return mine;
        for (const list of [at.filter(rest), at, kind]) {
          if (list.some((o) => theirs(o) === mine)) return mine;
          const o = list.find((x) => theirs(x) && appAge(theirs(x)!) === appAge(mine));
          if (o) return theirs(o);
        }
        return mine;
      };
      if (f.age) f.age = age(f.age, (o) => o.age);
      if (f.ages) f.ages = Object.fromEntries(Object.entries(f.ages).map(([k, a]) => [k, age(a, (o) => o.ages?.[k]) ?? a]));
    }
  };
  for (const [key, p] of incoming.persons) {
    if (key.startsWith("x:")) continue;
    align(p.facts, known.flatMap((s) => s?.persons.get(key)?.facts ?? s?.persons.get(idOf(key))?.facts ?? []));
  }
  for (const f of incoming.families) {
    if (f.partners.some((k) => k.startsWith("x:"))) continue;
    const k = famKey(f.partners.map(idOf));
    align(f.facts, known.flatMap((s) => s?.families.find((o) => famKey(o.partners.map(idOf)) === k)?.facts ?? []));
  }
}

/**
 * People the file brings without our ID and no name of ours — renamed in the app before it had them back with their ID
 * (found on Windows: the app keeps its own copy of the tree it handed over, without the research's IDs; a person renamed
 * there came as a new one, with a "new family" of a child that has its parents): the one of ours whose place they take.
 * In a family of the file whose other partner (or whose parents) are ours in a family of ours, the one of ours there the
 * file no longer names — of the same sex, born the same year when both say; only one such. They are ours.
 */
function renamedInPlace(incoming: Snapshot, ours: Snapshot): void {
  const year = (p: SPerson) => /\b(\d{4})\b/.exec(p.facts.find((f) => kindOf(f.kind) === "BIRT" || kindOf(f.kind) === "BAPM")?.date ?? "")?.[1];
  const fits = (x: SPerson, o: SPerson) => (!x.sex || !o.sex || x.sex === "U" || o.sex === "U" || x.sex === o.sex) && (!year(x) || !year(o) || year(x) === year(o));
  for (const [key, p] of [...incoming.persons]) {
    if (!key.startsWith("x:")) continue;
    const found = new Set<string>();
    for (const f of incoming.families) {
      const gone = (k: string) => !incoming.persons.has(k) && ours.persons.has(k);
      if (f.partners.includes(key)) {
        const others = f.partners.filter((k) => k !== key);
        if (!others.length || others.some((k) => k.startsWith("x:"))) continue;
        for (const o of ours.families) {
          if (o.partners.length !== f.partners.length || !others.every((k) => o.partners.includes(k))) continue;
          const shared = f.children.some((c) => o.children.includes(c));
          if (f.children.length && o.children.length && !shared) continue;
          for (const c of o.partners.filter((k) => !others.includes(k) && gone(k))) found.add(c);
        }
      }
      if (f.children.includes(key) && f.partners.length && f.partners.every((k) => !k.startsWith("x:"))) {
        const o = ours.families.find((x) => famKey(x.partners) === famKey(f.partners));
        for (const c of o?.children.filter((k) => !f.children.includes(k) && gone(k)) ?? []) found.add(c);
      }
    }
    const hits = [...found].filter((k) => fits(p, ours.persons.get(k)!));
    if (hits.length !== 1) continue;
    const hit = hits[0]!;
    incoming.persons.delete(key);
    incoming.persons.set(hit, { ...p, key: hit });
    for (const f of incoming.families) {
      f.partners = f.partners.map((k) => (k === key ? hit : k));
      f.children = f.children.map((k) => (k === key ? hit : k));
    }
  }
}

/**
 * People the file brings without our ID whom the research has by an ID of a family tree it imported (spec 066 K3.2:
 * the app's `_STROM_IMPORT` blocks, a strong ID — a UUID, FamilySearch's, an AFN, an EXID): ours when exactly one of
 * ours has it, the names are alike, the sexes and birth years agree, no other ID of the kind differs — and the one of
 * ours is not in the file already (then the file's stays a new person, never two of the file one of ours).
 */
function knownByIds(tree: Tree, incoming: Snapshot): void {
  const strangers = [...incoming.persons].filter(([key, p]) => key.startsWith("x:") && p.ids?.some((b) => !b.xid && b.ids.length));
  if (!strangers.length) return;
  const index = personIndex(tree);
  const taken = new Set([...incoming.persons.keys()].filter((k) => !k.startsWith("x:")).map((k) => livePerson(tree, tree.get<Person>(k))?.id ?? k));
  for (const [key, p] of strangers) {
    const born = p.facts.find((f) => kindOf(f.kind) === "BIRT" || kindOf(f.kind) === "BAPM");
    const years = dateYears(born?.date ?? "");
    const hit = matchByIds(tree, index, { names: p.names, sex: p.sex, year: years.length ? Math.min(...years) : undefined, ids: p.ids!.flatMap((b) => (b.xid ? [] : b.ids)) }, taken).same;
    if (!hit || incoming.persons.has(hit)) continue;
    taken.add(hit);
    incoming.persons.delete(key);
    incoming.persons.set(hit, { ...p, key: hit });
    const re = (k: string) => (k === key ? hit : k);
    const rekey = <T>(m: Record<string, T> | undefined) => (m && key in m ? Object.fromEntries(Object.entries(m).map(([k, v]) => [re(k), v])) : m);
    for (const f of incoming.families) {
      f.partners = f.partners.map(re);
      f.children = f.children.map(re);
      if (f.relations) f.relations = rekey(f.relations)!;
      if (f.relationsUnknown) f.relationsUnknown = rekey(f.relationsUnknown)!;
      if (f.relationsBy) f.relationsBy = Object.fromEntries(Object.entries(rekey(f.relationsBy)!).map(([k, v]) => [k, rekey(v)!]));
    }
    for (const x of [...incoming.persons.values()].flatMap((q) => q.facts).concat(incoming.families.flatMap((f) => f.facts)))
      for (const part of x.parts ?? []) if (part.person === key) part.person = hit;
  }
}

/**
 * The IDs of a family tree the app imported that people and families of the research do not keep yet (spec 066 K3.2):
 * one change for each (a person of the research the file names by our ID; a family whose partners are all ours, the
 * research having it). An import the research has no source of yet: all its IDs new.
 */
function idsToAdd(tree: Tree, incoming: Snapshot): Omit<Change, "n">[] {
  if (!incoming.imports?.size) return [];
  const out: Omit<Change, "n">[] = [];
  const sources = new Map<string, string>();
  const sourceOf = (key: string) => {
    if (!sources.has(key)) {
      const imp = incoming.imports!.get(key);
      sources.set(key, (imp && knownImportSource(tree, imp)?.id) ?? `?${key}`);
    }
    return sources.get(key)!;
  };
  const adds = (have: readonly OriginalIds[] | undefined, blocks: IdBlock[]) => joinIds(have, blocks.map((b) => entryOf(b, sourceOf(b.key!)))).changed;
  const keysOf = (blocks: IdBlock[]) => [...new Set(blocks.map((b) => b.key!))].join(", ");
  for (const [key, p] of incoming.persons) {
    if (!p.ids?.length || key.startsWith("x:")) continue;
    const ours = resolve(tree, key);
    if (!ours || !adds(ours.originalIds, p.ids)) continue;
    out.push({ kind: "ids.add", action: "add", person: ours.id, ...(p.names[0] ? { name: p.names[0] } : {}), text: keysOf(p.ids), ids: p.ids });
  }
  for (const f of incoming.families) {
    if (!f.ids?.length || !f.partners.length || f.partners.some((k) => k.startsWith("x:"))) continue;
    const fam = familyOfPartners(tree, f.partners);
    if (!fam || !adds(fam.originalIds, f.ids)) continue;
    out.push({ kind: "ids.add", action: "add", family: fam.id, partners: f.partners, text: keysOf(f.ids), ids: f.ids });
  }
  return out;
}

// ── the files of the app's tree (spec 108) ─────────────────────────────────

/** What the app's user gives a file: the record's fields they are. */
const MEDIA_FIELDS = ["title", "kind", "date", "note"] as const;
type MediaField = (typeof MEDIA_FIELDS)[number];
/** What a send carried of a file, by its record: each field it gave (one it did not give left out). */
export type MediaCarried = Record<string, Partial<Record<MediaField, string>>>;

/** What the app's portrait of a person never carries (the file, its name and date alone): never read as taken off. */
const PORTRAIT_LACKS: ReadonlySet<MediaField> = new Set(["title", "kind", "note"]);

/** A record's fields a send of the app may change: kept before it does, put back by its undo. */
const MEDIA_KEPT = ["name", "sha", "file", "size", "mime", "origin", "working", "orient", "title", "titled", "materialKind", "date", "notes", "links"] as const;

/**
 * What of a record a send may change, as kept for its undo: the fields of MEDIA_KEPT, and the notes taken back (always
 * there, [] for none — an undo of a send before them, with no such key, leaves those the person took back since).
 */
function mediaKeptOf(r: Input): string {
  return JSON.stringify({ ...Object.fromEntries(MEDIA_KEPT.flatMap((k) => (r[k] !== undefined ? [[k, r[k]]] : []))), retractedNotes: r.retractedNotes ?? [] });
}

/** A record's value of a field the app gives a file (its note: the user's last). */
function mediaValue(rec: Input, field: MediaField): string | undefined {
  if (field === "title") return rec.title;
  if (field === "kind") return rec.materialKind;
  if (field === "date") return rec.date;
  return [...(rec.notes ?? [])].reverse().find((n) => n.by === "user")?.text;
}
const fileValue = (f: SMediaFile, field: MediaField) => (field === "title" ? f.title : field === "kind" ? f.kind : field === "date" ? f.date : f.note);

/**
 * What of a record a file of the app changes: a value it lacks; one the app changed since the research gave it (the
 * record at _STROM_HEAD) where the research did not. Never a value taken away (only additions, spec 108 P4) — unless
 * the send carries all its files and the app was given them (`given`, the media base): then what it has otherwise
 * than it was given is its user's (the last word wins, V3), and a value it was given and no longer has is taken off
 * where the research still has that value.
 */
function mediaFields(rec: Input, f: SMediaFile, was: Input | undefined, given?: (k: MediaField) => string | undefined, portraitOnly = false): MediaField[] {
  return MEDIA_FIELDS.filter((k) => {
    const theirs = fileValue(f, k);
    const mine = mediaValue(rec, k);
    if (theirs === mine) return false;
    if (given) {
      const base = given(k);
      // a file the app has only as a person's portrait keeps its file and date alone (no TYPE, title or note — the
      // app writes its portrait so): one it lacks is none the app took off (found 2. 12.: every portrait's kind gone)
      if (theirs === undefined && portraitOnly && PORTRAIT_LACKS.has(k)) return false;
      if (theirs === undefined) return base !== undefined && mine === base;
      if (k === "note" && (rec.notes ?? []).some((n) => n.text === theirs)) return false;
      return mine === undefined || theirs !== base;
    }
    if (theirs === undefined) return false;
    if (k === "note" && (rec.notes ?? []).some((n) => n.text === theirs)) return false;
    if (mine === undefined) return true;
    return !!was && theirs !== mediaValue(was, k) && mine === mediaValue(was, k);
  });
}

/**
 * The values of a record the app was given (`given`, the media base; else the record at _STROM_HEAD) that the file no
 * longer has and that a send does not take off: the research changed the value since it was given, or the send stands
 * on no media base (it only adds). Never a value a portrait never carries, never one the app was not given, never one
 * the research no longer has.
 */
function mediaGone(rec: Input, f: SMediaFile, was: Input | undefined, given: ((k: MediaField) => string | undefined) | undefined, portraitOnly: boolean, dated: boolean): MediaField[] {
  return MEDIA_FIELDS.filter((k) => {
    if (fileValue(f, k) !== undefined || (portraitOnly && PORTRAIT_LACKS.has(k)) || (k === "date" && !dated)) return false;
    const mine = mediaValue(rec, k);
    if (mine === undefined) return false;
    if (given) {
      const base = given(k);
      return base !== undefined && mine !== base;
    }
    // no base: what the record had at the head, the record in the tree then and now (the app had it with the tree)
    return !!was && mediaValue(was, k) !== undefined && (rec.links ?? []).some((l) => !l.retracted) && (was.links ?? []).some((l) => !l.retracted);
  });
}

/**
 * What the app that sends was given of the files of its tree (spec 108 P4, the research's answer "Zápis"): the places
 * of the records at its _STROM_HEAD — only when the bridge gave that head with the files (media=app,
 * .strom/sync/media-heads.json) — and those the sends of the same tree of the app (_STROM_APP_TREE) wrote since; a
 * record's title, kind, date and note as they stood then (each as the last of those sends wrote it, else at the head).
 * Never _STROM_SINCE's state nor one rebuilt: a window that never had a place cannot take it off. Undefined: only
 * additions.
 */
interface MediaBase {
  /** "<record>|<type>|<ref>|<event>" of each place given. */
  links: Set<string>;
  /** A record's value of a field as the app was given it (none: the record was not given). */
  field: (id: string, k: MediaField) => string | undefined;
  /** The same as the window that sends holds it (_STROM_BASE): without what a later send of its tree changed. */
  held: (id: string, k: MediaField) => string | undefined;
  /** The records the app was given. */
  records: Set<string>;
  /** The records that had a place in the tree at the head (given with it). */
  given: Set<string>;
}

const linkKey = (id: string, l: Pick<MediaLink, "type" | "ref" | "event">) => `${id}|${l.type}|${l.ref}|${l.event ?? ""}`;

function mediaBase(tree: Tree, incoming: Snapshot): MediaBase | undefined {
  const head = incoming.head;
  if (!head || !/^[0-9a-f]{7,64}$/i.test(head)) return undefined;
  // (a tree given without its files: of the files the app had only what its own sends since brought — 1223, section H)
  const served = servedWithMedia(tree.root, head);
  if (!git.hasCommit(tree.root, head)) return undefined;
  const parse = (text: string | undefined): Input | undefined => {
    try {
      return text ? (JSON.parse(text) as Input) : undefined;
    } catch {
      return undefined;
    }
  };
  const idOf = (file: string) => /^data\/inputs\/(I\d+)\.json$/u.exec(file)?.[1];
  const atHead = new Map<string, Input>();
  for (const [file, text] of git.showFiles(tree.root, head, git.listFiles(tree.root, head, "data/inputs").filter((f) => !!idOf(f)))) {
    const rec = parse(text);
    if (rec) atHead.set(idOf(file)!, rec);
  }
  const links = new Set<string>();
  if (served) for (const [id, rec] of atHead) if (!rec.retracted) for (const l of rec.links ?? []) if (!l.retracted) links.add(linkKey(id, l));
  // the sends of this tree of the app written since its head: the commits that brought their inputs, the oldest first
  const sends = incoming.appTree ? receivedAll(tree.root).filter((r) => r.tree === incoming.appTree && r.state === "written" && r.input && !atHead.has(r.input)) : [];
  const own = new Set(sends.map((r) => r.input!));
  const commits: { commit: string; records: string[]; input?: string }[] = [];
  if (own.size) {
    const r = git.runGit(tree.root, ["log", "--name-only", "--format=%x1e%H", `${head}..HEAD`, "--", "data/inputs"]);
    if (r.status === 0)
      for (const entry of r.stdout.split("\x1e").slice(1)) {
        const [commit, ...files] = entry.trim().split("\n");
        const ids = files.map((f) => idOf(f.trim())).filter((x): x is string => !!x);
        const input = ids.find((x) => own.has(x));
        if (commit && input) commits.unshift({ commit, records: ids.filter((x) => !own.has(x)), input });
      }
    for (const rec of tree.list<Input>("input")) for (const l of rec.links ?? []) if (l.input && own.has(l.input)) links.add(linkKey(rec.id, l));
  }
  if (!served && !links.size) return undefined;
  // what each own send carried of the files its head gave no place in the tree (kept with it, by its input)
  const sentOf = new Map(sends.filter((r) => r.mediaSent).map((r) => [r.input!, r.mediaSent!] as const));
  // the records the app was given: those in its tree at the head (a place there), and those its own sends wrote since —
  // never a record of the material that had no place in the tree (found: the note of a file the app first got in that
  // very send taken as removed by its user, its commit refused, the research stuck for every write after it)
  const given = new Set([...(served ? atHead : [])].filter(([, r]) => !r.retracted && (r.links ?? []).some((l) => !l.retracted)).map(([id]) => id));
  // a record's fields: one given at the head as the head had them, each as the last own send that changed it left it;
  // one the head gave no place in the tree only what the own sends carried — the head's value of it the app was never
  // given (found: a title and kind given in the material, the app's portrait of the file without them, its second send
  // took them as removed by the user and the commit took them off)
  const intakeOf = new Map(sends.map((r) => [r.input!, r.intake] as const));
  const known = commits.filter((c) => !incoming.standsOn || (incoming.standsOn !== "unsure" && !!c.input && intakeOf.get(c.input)! <= incoming.standsOn));
  const cache = new Map<string, Partial<Record<MediaField, string>>>();
  const heldCache: typeof cache = new Map();
  const fieldsOf = (id: string, of = commits, cache_ = cache): Partial<Record<MediaField, string>> | undefined => {
    if (cache_.has(id)) return cache_.get(id);
    const at = given.has(id) ? atHead.get(id) : undefined;
    let got: Partial<Record<MediaField, string>> | undefined = at ? Object.fromEntries(MEDIA_FIELDS.map((k) => [k, mediaValue(at, k)])) : undefined;
    for (const c of of) {
      if (!c.records.includes(id)) continue;
      // what the send carried, where it is kept (a strom before keeps none): the whole of what the app had of the file
      const sent = !at && c.input ? sentOf.get(c.input)?.[id] : undefined;
      if (sent) {
        got = { ...sent };
        continue;
      }
      const [after, before] = [parse(git.showFile(tree.root, c.commit, `data/inputs/${id}.json`)), parse(git.showFile(tree.root, `${c.commit}^`, `data/inputs/${id}.json`))];
      if (!after) continue;
      got ??= {};
      for (const k of MEDIA_FIELDS) if (!before || mediaValue(after, k) !== mediaValue(before, k)) got[k] = mediaValue(after, k);
    }
    cache_.set(id, got!);
    return got;
  };
  const records = new Set([...given, ...commits.flatMap((c) => c.records)]);
  return { links, records, given, field: (id, k) => (records.has(id) ? fieldsOf(id)?.[k] : undefined), held: (id, k) => (records.has(id) ? fieldsOf(id, known, heldCache)?.[k] : undefined) };
}

/** What of a record only follows the file (no change of the user's): the original come, a working copy, its orientation. */
function mediaKept(rec: Input, f: SMediaFile): string[] {
  const out: string[] = [];
  if (f.original && rec.sha !== f.original) out.push("original");
  if (f.working && rec.working?.sha !== f.working.sha && rec.sha !== f.working.sha) out.push("working");
  if (f.orient !== undefined && rec.orient === undefined) out.push("orient");
  return out;
}

/** The research's event of a fact a file is at: by the ID the app was given, else as the facts pair (kind, date, place). */
function mediaEvent(tree: Tree, snap: Snapshot, owner: string, fact: MediaFact): string | undefined {
  const own = owner.startsWith("F") ? tree.get<Family>(owner) : resolve(tree, owner);
  if (!own || own.retracted) return undefined;
  const live = own.events.filter((e) => !e.retracted);
  if (fact.eid && live.some((e) => e.id === fact.eid)) return fact.eid;
  const facts = own.type === "family" ? snap.families.find((x) => famKey(x.partners) === famKey(own.partners))?.facts : snap.persons.get(own.id)?.facts;
  const key = factKey(fact as SFact);
  return facts?.find((x) => x.id && factKey(x) === key && live.some((e) => e.id === x.id))?.id;
}

/**
 * The files of the app's tree a send carries, as changes (spec 108, only additions — P4 without the app saying it
 * carries all): a record new, a place new (a person's, a family's, an event's, a source's), a portrait's or a couple's
 * photo's new version (its place taken from the record before, `replaced`), a title, kind, date or note the record
 * lacks or the user changed since. No conflict, no task, in every state (P5, P6). An event the research does not have:
 * the file at its person or family, said (media.eventMissing, V8); a file that cannot be read: said (media.unreadable).
 */
function planMedia(tree: Tree, incoming: Snapshot, ours: Snapshot, sources: Map<string, string>, o: { based: boolean; whole: boolean; dates?: boolean; asks?: boolean }, changes: Change[], push: (c: Omit<Change, "n">) => void): MediaCarried | undefined {
  const files = incoming.media;
  const based = o.based;
  // a send that carries all its files (media=app) against what its app was given of them: what it no longer has goes
  const base = o.whole ? mediaBase(tree, incoming) : undefined;
  if (!files?.size && !incoming.mediaUnreadable?.length && !base?.links.size) return;
  const inputs = tree.list<Input>("input");
  // the places the send has of the research's records ("<record>|<type>|<ref>|<event>"), the places of one image it
  // fills, a record at a fact the research's event of which it does not find ("<record>|<owner>")
  const present = new Set<string>();
  const filled = new Set<string>();
  const vague = new Set<string>();
  const here = (rec: Input | undefined, type: MediaLink["type"], ref: string | undefined, event?: string) => {
    if (rec && ref) present.add(linkKey(rec.id, { type, ref, ...(event ? { event } : {}) }));
  };
  const has = (rec: Input | undefined, type: MediaLink["type"], ref: string | undefined, event?: string) =>
    !!rec && !!ref && !!rec.links?.some((l) => !l.retracted && l.type === type && l.ref === ref && (type !== "event" || l.event === event));
  const holder = (type: MediaLink["type"], ref: string) => inputs.find((i) => !i.retracted && i.links?.some((l) => !l.retracted && l.type === type && l.ref === ref));
  const planned = new Set<string>();
  const once = (k: string) => !planned.has(k) && !!planned.add(k);
  const touched = new Set<string>();
  const first = new Map<string, Pick<Change, "person" | "name" | "family" | "partners" | "source" | "sourceId">>();
  const add = (c: Omit<Change, "n">) => {
    push(c);
    if (c.media) touched.add(c.media.file);
  };
  const known = (f: SMediaFile) => recordOfFile(inputs, f);
  // (the records of the send's files all at once: a git for each of them took longer than the whole comparison)
  let was0: Map<string, string | undefined> | undefined;
  const wasOf = (id: string): Input | undefined => {
    if (!based || !incoming.head) return undefined;
    const at = (x: string) => `data/inputs/${x}.json`;
    was0 ??= git.showFiles(tree.root, incoming.head, [...new Set([...(files?.values() ?? [])].flatMap((f) => known(f)?.id ?? []))].map(at));
    const text = was0.has(at(id)) ? was0.get(at(id)) : git.showFile(tree.root, incoming.head, at(id));
    try {
      return text ? (JSON.parse(text) as Input) : undefined;
    } catch {
      return undefined;
    }
  };
  // the sends of this tree of the app, by their input; the records out of the material, for a file deleted there
  let sends: Map<string, Received> | undefined;
  let gone: Input[] | undefined;
  /**
   * A place the send still has of a file only because its window was given it: the research has it no more, taken off
   * since by another window, by the user in the research (deleted, another portrait in its place) — no change of this
   * window's, never put back (1222 N3: a file taken off in one browser came back from the other). Taken off by a send of
   * the same tree of the app: the window that sent it (or loaded it since) puts it back on purpose, one that stands on
   * an earlier send (_STROM_BASE) only still has it; an app that does not say what its window holds puts it back.
   */
  const takenSince = (f: SMediaFile, rec: Input | undefined, type: MediaLink["type"], ref: string | undefined, event?: string): boolean => {
    if (!based || !ref) return false;
    const r = rec ?? recordOfFile((gone ??= inputs.filter((i) => i.retracted).map(({ retracted: _r, ...i }) => i as Input)), f);
    const at = (l: MediaLink) => l.type === type && (l.ref.startsWith("P") ? resolve(tree, l.ref)?.id : l.ref) === ref && (type !== "event" || l.event === event);
    const off = r?.links?.filter((l) => l.retracted && at(l)).at(-1)?.retracted;
    if (!r || !off) return false;
    sends ??= new Map(incoming.appTree ? receivedAll(tree.root).flatMap((x) => (x.tree === incoming.appTree && x.input ? [[x.input, x] as const] : [])) : []);
    const holds = (x: Received) => !incoming.standsOn || (incoming.standsOn !== "unsure" && x.intake <= incoming.standsOn);
    const was = wasOf(r.id);
    const sentIt = (l: MediaLink) => {
      const x = l.input ? sends!.get(l.input) : undefined;
      return !!x && x.state === "written" && holds(x);
    };
    if (!(was && !was.retracted && was.links?.some((l) => !l.retracted && at(l))) && !r.links!.some((l) => at(l) && sentIt(l))) return false;
    const by = off.input ? sends.get(off.input) : undefined;
    return !by || (!!incoming.standsOn && !holds(by));
  };
  const recOf = (rec: Input | undefined) => (rec ? { record: rec.id } : {});
  // the files the send has somewhere else than as a person's portrait (an attachment, a couple's, an event's, a source's)
  const notPortrait = new Set<string>();
  // a fact of the file the research gets with this send (new, changed): its event found once written
  const comes = (owner: string, fact: MediaFact) =>
    changes.some((c) => (c.kind === "fact.new" || c.kind === "fact.changed" || c.kind === "fact.differs") && c.fact && factKey(c.fact) === factKey(fact as SFact) && (c.person === owner || (!!c.partners && famKey(c.partners) === owner) || c.family === owner));
  const sourceLink = (sk: string, file: string, rec: Input | undefined) => {
    const sid = sources.get(sk) ?? (sk.startsWith("x:") ? undefined : tree.get<Source>(sk)?.id);
    here(rec, "source", sid);
    if (has(rec, "source", sid) || takenSince(files!.get(file)!, rec, "source", sid) || !once(`${file}|source|${sid ?? sk}`)) return;
    add({ kind: "media.link", action: "add", source: sk, ...(sid ? { sourceId: sid } : {}), media: { file, link: { type: "source", order: 0, source: sk }, ...recOf(rec) } });
  };
  /** A file at a fact: its event's place, or — the event not the research's — its owner's, said. */
  const atFact = (at: Pick<Change, "person" | "name" | "family" | "partners">, owner: string, id: string | undefined, pl: SMediaPlace, f: SMediaFile, rec: Input | undefined) => {
    const fact = pl.fact!;
    const type = at.partners ? "family" : "person";
    const event = id ? mediaEvent(tree, ours, id, fact) : undefined;
    here(rec, "event", id, event);
    if (rec && id && !event) vague.add(`${rec.id}|${id}`);
    if (event) {
      if (!has(rec, "event", id, event) && !takenSince(f, rec, "event", id, event) && once(`${pl.file}|event|${id}|${event}`))
        add({ kind: "media.link", action: "add", ...at, fact: fact as SFact, media: { file: pl.file, link: { type: "event", order: pl.order, fact }, event, ...recOf(rec) } });
      return;
    }
    if (!id || comes(owner, fact)) {
      if (once(`${pl.file}|event|${owner}|${factKey(fact as SFact)}`)) add({ kind: "media.link", action: "add", ...at, fact: fact as SFact, media: { file: pl.file, link: { type: "event", order: pl.order, fact }, ...recOf(rec) } });
      return;
    }
    if (!has(rec, type, id) && !takenSince(f, rec, type, id) && once(`${pl.file}|${type}|${owner}`))
      add({ kind: "media.attachment", action: "add", ...at, ...(f.title ? { text: f.title } : {}), media: { file: pl.file, link: { type, order: pl.order }, ...recOf(rec) } });
    push({ kind: "media.link", action: "report", code: "media.eventMissing", ...at, fact: fact as SFact, media: { file: pl.file, ...recOf(rec) } });
  };
  for (const [key, p] of incoming.persons) {
    if (!p.media?.length) continue;
    const id = key.startsWith("x:") ? undefined : resolve(tree, key)?.id;
    // a person the research does not have (removed, never ours): none of their files
    if (!key.startsWith("x:") && !id) continue;
    const owner = id ?? key;
    const at = { person: owner, ...(p.names[0] ? { name: p.names[0] } : {}) };
    for (const pl of p.media) {
      const f = files?.get(pl.file);
      if (!f) continue;
      if (!first.has(pl.file)) first.set(pl.file, at);
      if (pl.fact || !pl.portrait) notPortrait.add(pl.file);
      const rec = known(f);
      if (pl.fact) atFact(at, owner, id, pl, f, rec);
      else if (pl.portrait) {
        here(rec, "personPortrait", id);
        filled.add(`personPortrait|${owner}`);
        if (!has(rec, "personPortrait", id) && !takenSince(f, rec, "personPortrait", id) && once(`${pl.file}|personPortrait|${owner}`)) {
          const was = id ? holder("personPortrait", id) : undefined;
          add({ kind: "media.photo", action: "add", ...at, media: { file: pl.file, link: { type: "personPortrait", order: 0 }, ...recOf(rec), ...(was && was.id !== rec?.id ? { replaces: was.id } : {}) } });
        }
      } else {
        here(rec, "person", id);
        if (!has(rec, "person", id) && !takenSince(f, rec, "person", id) && once(`${pl.file}|person|${owner}`))
          add({ kind: "media.attachment", action: "add", ...at, ...(f.title ? { text: f.title } : {}), media: { file: pl.file, link: { type: "person", order: pl.order }, ...recOf(rec) } });
      }
      for (const sk of pl.sources ?? []) sourceLink(sk, pl.file, rec);
    }
  }
  for (const fam of incoming.families) {
    if (!fam.media?.length || !fam.partners.length) continue;
    const id = fam.partners.every((k) => !k.startsWith("x:")) ? (familyOfPartners(tree, fam.partners)?.id ?? fam.of) : undefined;
    const owner = id ?? famKey(fam.partners);
    const at = { partners: fam.partners, ...(id ? { family: id } : {}) };
    for (const pl of fam.media) {
      const f = files?.get(pl.file);
      if (!f) continue;
      if (!first.has(pl.file)) first.set(pl.file, at);
      notPortrait.add(pl.file);
      const rec = known(f);
      if (pl.fact) atFact(at, owner, id, pl, f, rec);
      else if (pl.photo) {
        here(rec, "familyPhoto", id);
        filled.add(`familyPhoto|${owner}`);
        if (!has(rec, "familyPhoto", id) && !takenSince(f, rec, "familyPhoto", id) && once(`${pl.file}|familyPhoto|${owner}`)) {
          const was = id ? holder("familyPhoto", id) : undefined;
          add({ kind: "media.couplePhoto", action: "add", ...at, media: { file: pl.file, link: { type: "familyPhoto", order: 0 }, ...recOf(rec), ...(was && was.id !== rec?.id ? { replaces: was.id } : {}) } });
        }
      } else {
        here(rec, "family", id);
        if (!has(rec, "family", id) && !takenSince(f, rec, "family", id) && once(`${pl.file}|family|${owner}`))
          add({ kind: "media.attachment", action: "add", ...at, ...(f.title ? { text: f.title } : {}), media: { file: pl.file, link: { type: "family", order: pl.order }, ...recOf(rec) } });
      }
    }
  }
  for (const [key, src] of incoming.sources ?? []) {
    for (const pl of src.media ?? []) {
      const f = files?.get(pl.file);
      if (!f) continue;
      if (!first.has(pl.file)) first.set(pl.file, { source: key, ...(sources.get(key) ? { sourceId: sources.get(key)! } : {}) });
      notPortrait.add(pl.file);
      sourceLink(key, pl.file, known(f));
    }
  }
  // what the user gave a file the research has: its title, kind, date, note — against the record as the app was given it
  const carried: MediaCarried = {};
  // a file of the app sent by hand with no file's date at all (an app writes them only to a research's bridge with its
  // files, spec 108 §3) takes none off: found on a real research's unedited send, every date said gone
  // (a send that says which fields it carries, _STROM_FIELDS, says it of the dates)
  const dated = o.dates ?? (o.whole || [...(files?.values() ?? [])].some((f) => fileValue(f, "date") !== undefined));
  for (const [key, f] of files ?? []) {
    const rec = known(f);
    // a character of its name, title or note that could not be read: kept as it came, said (never renamed quietly)
    if (f.garbled && first.has(key)) push({ kind: "media.edit", action: "report", code: "media.unreadable", ...first.get(key)!, text: f.title ?? f.name ?? key.slice(0, 12), media: { file: key, ...recOf(rec) } });
    if (!rec || !first.has(key)) continue;
    // a file whose record had no place in the tree at the head (the app was never given it with the tree): what the
    // send carries of it is kept with the send — the base of its fields for the next sends (mediaBase), never the head's
    if (incoming.appTree && !(base ? base.given.has(rec.id) : rec.links?.some((l) => !l.retracted)))
      carried[rec.id] = Object.fromEntries(MEDIA_FIELDS.flatMap((k) => (fileValue(f, k) === undefined ? [] : [[k, fileValue(f, k)!]])));
    const was = wasOf(rec.id);
    const given = base?.records.has(rec.id) ? (k: MediaField) => base.field(rec.id, k) : undefined;
    const fields: string[] = mediaFields(rec, f, was, given, !notPortrait.has(key)).filter((k) => k !== "date" || f.date !== undefined || dated)
      // a value it only still has, taken off since by the research or a send it does not know of: never set back
      .filter((k) => !given || fileValue(f, k) === undefined || mediaValue(rec, k) !== undefined || base!.held(rec.id, k) !== fileValue(f, k));
    // a value the app was given that the file no longer has, not taken off (spec 195 K4.1): the research changed it
    // since, or the send stands on no base of its files (only additions) — said, never "nothing new"
    let off = mediaGone(rec, f, was, given, !notPortrait.has(key), dated);
    // a date taken off that is not surely this window's to take: the person's question
    if (o.dates && o.asks && f.date === undefined && rec.date && (off.includes("date") || (fields.includes("date") && was?.date !== rec.date))) {
      off = off.filter((k) => k !== "date");
      if (fields.includes("date")) fields.splice(fields.indexOf("date"), 1);
      push({ kind: "field.gone", action: "conflict", ...first.get(key)!, text: rec.date, deleted: { what: "mediaDate", ref: rec.id, text: rec.date } });
    }
    if (off.length) {
      // the note by its number among the record's (strom note retract I… n): the user's last
      const n = off.includes("note") ? rec.notes.findLastIndex((x) => x.by === "user") + 1 : 0;
      push({ kind: "media.edit", action: "report", code: "gone", ...first.get(key)!, ...(rec.title ? { text: rec.title } : {}), ...(n ? { noteN: n } : {}), media: { file: key, record: rec.id, fields: off } });
    }
    const kept = mediaKept(rec, f);
    if (!fields.length && (!kept.length || touched.has(key))) continue;
    add({ kind: "media.edit", action: "add", ...first.get(key)!, ...(f.title && fields.includes("title") ? { text: f.title } : {}), media: { file: key, record: rec.id, fields: fields.length ? fields : kept } });
  }
  if (base) planMediaGone(tree, incoming, sources, base, { present, filled, vague }, push);
  for (const u of incoming.mediaUnreadable ?? []) {
    const person = u.person ? (u.person.startsWith("x:") ? u.person : (resolve(tree, u.person)?.id ?? u.person)) : undefined;
    const family = u.family?.every((k) => !k.startsWith("x:")) ? familyOfPartners(tree, u.family)?.id : undefined;
    push({
      kind: "media.attachment",
      action: "report",
      code: "media.unreadable",
      ...(person ? { person } : {}),
      ...(u.family ? { partners: u.family, ...(family ? { family } : {}) } : {}),
      ...(u.source ? { source: u.source, ...(sources.get(u.source) ? { sourceId: sources.get(u.source)! } : {}) } : {}),
      text: u.name,
    });
  }
  return Object.keys(carried).length ? carried : undefined;
}

/**
 * The places of files the app was given (the media base) that a send carrying all its files no longer has: taken off
 * (spec 108 P3) — a portrait, a couple's photo, an attachment of a person or a couple, a file of an event or a source.
 * Only of a person, a couple or a source the file has (one it does not have is not the user's removal of a file), never
 * where a file of it could not be read, never a place of one image the send fills with another (that one's new version
 * takes it, `replaced`), never an event's file the send has at a fact the research's event of which is not found.
 * A record left with no place is out of the tree; its file stays. Every state alike, no conflict (P5, V7).
 */
function planMediaGone(
  tree: Tree,
  incoming: Snapshot,
  sources: Map<string, string>,
  base: MediaBase,
  sent: { present: Set<string>; filled: Set<string>; vague: Set<string> },
  push: (c: Omit<Change, "n">) => void,
): void {
  const persons = new Set<string>();
  for (const k of incoming.persons.keys()) if (!k.startsWith("x:")) persons.add(resolve(tree, k)?.id ?? k);
  const families = new Set(incoming.families.map((f) => familyOfPartners(tree, f.partners)?.id).filter((x): x is string => !!x));
  const srcs = new Set([...(incoming.sources?.keys() ?? [])].map((k) => sources.get(k) ?? (k.startsWith("x:") ? undefined : tree.get<Source>(k)?.id)).filter((x): x is string => !!x));
  // a file that could not be read: its person's, couple's or source's places stay as they are
  const blocked = new Set<string>();
  for (const u of incoming.mediaUnreadable ?? []) {
    if (u.person && !u.person.startsWith("x:")) blocked.add(resolve(tree, u.person)?.id ?? u.person);
    const fam = u.family ? familyOfPartners(tree, u.family)?.id : undefined;
    if (fam) blocked.add(fam);
    const sid = u.source ? (sources.get(u.source) ?? tree.get<Source>(u.source)?.id) : undefined;
    if (sid) blocked.add(sid);
  }
  const ownerOf = (ref: string) => (ref.startsWith("P") ? resolve(tree, ref)?.id : ref);
  const inFile = (ref: string) => (ref.startsWith("F") ? families.has(ref) : ref.startsWith("S") ? srcs.has(ref) : persons.has(ref));
  for (const rec of tree.list<Input>("input")) {
    if (rec.retracted || !rec.links?.length) continue;
    for (const l of rec.links) {
      if (l.retracted || !base.links.has(linkKey(rec.id, l))) continue;
      const owner = ownerOf(l.ref);
      if (!owner || !inFile(owner) || blocked.has(owner)) continue;
      if (sent.present.has(linkKey(rec.id, { ...l, ref: owner }))) continue;
      if ((l.type === "personPortrait" || l.type === "familyPhoto") && sent.filled.has(`${l.type}|${owner}`)) continue;
      if (l.type === "event" && sent.vague.has(`${rec.id}|${owner}`)) continue;
      const kind: ChangeKind =
        l.type === "personPortrait" ? "media.photo.removed" : l.type === "familyPhoto" ? "media.couplePhoto.removed" : l.type === "person" || l.type === "family" ? "media.attachment.removed" : "media.unlink";
      const fam = owner.startsWith("F") ? tree.get<Family>(owner) : undefined;
      const name = owner.startsWith("P") ? incoming.persons.get(owner)?.names[0] : undefined;
      const at = owner.startsWith("S") ? { source: owner, sourceId: owner } : fam ? { family: owner, partners: fam.partners } : { person: owner, ...(name ? { name } : {}) };
      const ev = l.event ? (fam ?? resolve(tree, owner))?.events.find((e) => e.id === l.event) : undefined;
      push({
        kind,
        action: "remove",
        ...at,
        ...(ev ? { fact: { kind: ev.kind, ...(ev.label ? { label: ev.label } : {}) } as SFact } : {}),
        media: { file: `record:${rec.id}`, link: { type: l.type, order: l.order }, record: rec.id, ref: owner, ...(l.event ? { event: l.event } : {}), retract: true },
      });
    }
  }
}

/** A record of the material a file of the app becomes: of which kind of input (a photo, a document …). */
function inputKindOf(mime: string | undefined, f: SMediaFile, origin: Input["origin"]): Input["kind"] {
  if (f.kind === "photo" || ((origin === "portrait" || origin === "couple") && mime?.startsWith("image/"))) return "photo";
  if (mime?.startsWith("image/") || mime === "application/pdf") return "document";
  return "other";
}

/** Where the research keeps an original by its hash already (a record of the material, a scan of a source): its file. */
function originalFile(tree: Tree, sha: string): { file: string; size?: number; mime?: string } | undefined {
  const i = recordsBySha<Input>(tree, "input", sha).find((x) => !x.retracted && x.file?.startsWith("media:"));
  if (i) return { file: i.file!, ...(i.size !== undefined ? { size: i.size } : {}), ...(i.mime ? { mime: i.mime } : {}) };
  const m = recordsBySha<Media>(tree, "media", sha).find((x) => !x.retracted);
  return m ? { file: `media:${m.file}`, size: m.size, mime: m.mime } : undefined;
}

/** The origin of a record by the place it first gets. */
const originOfLink = (type: MediaLink["type"]): NonNullable<Input["origin"]> => (type === "personPortrait" ? "portrait" : type === "familyPhoto" ? "couple" : "attachment");

/**
 * The changes of the app's files written (applySync): records made or completed, places added, a portrait's or a couple
 * photo's place taken from the version before (`replaced`), the user's title, kind, date, note. Each record written once
 * (one operation), kept as it was for the undo; an event not found once written: its owner's place, said (V8).
 */
function applyMedia(
  tree: Tree,
  plan: Plan,
  incoming: Snapshot,
  changes: Change[],
  by: { person: (key: string | undefined) => string | undefined; family: (c: Change) => string | undefined; source: (key: string) => string | undefined; input?: string | undefined; applied: Applied[]; skipped: Skipped[]; reason?: string },
): void {
  const at = now();
  // a note of a file taken off or written over in the app (spec 195 K4.1): why, in its history
  const why = `${phrase(tree.lang, "archive.removed")}${by.reason ? `: ${by.reason}` : ""}`;
  const files = incoming.media ?? new Map<string, SMediaFile>();
  const recs = new Map<string, Input>(); // a record as it becomes (a new one: by "+<file>")
  const was = new Map<string, string>(); // a record of the research as it was
  const fresh = new Map<string, string>(); // a file → its record (an ID, or "+<file>" of one made at the end)
  const all = tree.list<Input>("input");
  let snap: Snapshot | undefined;
  const touch = (id: string): Input => {
    if (!recs.has(id)) {
      const r = structuredClone(tree.get<Input>(id)!);
      was.set(id, mediaKeptOf(r));
      recs.set(id, r);
    }
    return recs.get(id)!;
  };
  const workingOf = (f: SMediaFile): Input["working"] | undefined => (f.working ? { sha: f.working.sha, mime: f.working.mime, bytes: f.working.bytes, ...(f.working.width ? { width: f.working.width, height: f.working.height! } : {}) } : undefined);
  /** The record of a file: the research's (completed by what only follows the file), or one to make. */
  const recordFor = (key: string, first: MediaLink["type"]): Input | undefined => {
    const f = files.get(key);
    if (!f) return undefined;
    const id = fresh.get(key);
    if (id) return recs.get(id);
    const known = recordOfFile(all, f);
    if (known) {
      const r = touch(known.id);
      if (f.original && r.sha !== f.original) {
        // the original comes to a record known by its working copy (V1): the file is the original where the research has it
        const orig = originalFile(tree, f.original);
        if (!r.working && r.sha) r.working = { sha: r.sha, mime: r.mime ?? "application/octet-stream", bytes: r.size ?? 0 };
        r.sha = f.original;
        if (orig) Object.assign(r, { file: orig.file, ...(orig.size !== undefined ? { size: orig.size } : {}), ...(orig.mime ? { mime: orig.mime } : {}) });
        else delete r.file;
      }
      if (f.working && r.working?.sha !== f.working.sha && r.sha !== f.working.sha) {
        r.working = workingOf(f);
        // another picture (the app cropped or turned it): the frames on it may stand elsewhere now — said, never moved
        // or dropped (spec 188); the person confirms or moves them again
        if (r.regions?.length) r.regions = r.regions.map((x) => ({ ...x, stale: true as const }));
        if (r.regionsProposed?.length) r.regionsProposed = r.regionsProposed.map((x) => ({ ...x, stale: true as const }));
        // nor was anybody looked for on it yet (spec 199)
        noteReplacedPhoto(tree, r, at);
      }
      if (f.orient !== undefined && r.orient === undefined) r.orient = f.orient;
      // the research's own file (strom intake, a connector) keeps none: material of the research (spec 102 M4)
      if (sentByApp(r)) r.origin ??= originOfLink(first);
      fresh.set(key, r.id);
      return r;
    }
    const orig = f.original ? originalFile(tree, f.original) : undefined;
    const own = !f.original || f.original === f.working?.sha;
    const mime = orig?.mime ?? (own ? f.working?.mime : mimeOfForm(f.form)) ?? f.working?.mime;
    const origin = originOfLink(first);
    const r = {
      id: `+${key}`,
      type: "input",
      name: (f.name ?? key.slice(0, 12)).slice(0, 200),
      ...(orig ? { file: orig.file } : own && f.working ? { file: `media:${storeRel(f.working.sha, f.working.ext)}` } : {}),
      sha: f.original ?? f.working!.sha,
      ...(orig?.size !== undefined ? { size: orig.size } : own && f.working ? { size: f.working.bytes } : {}),
      ...(mime ? { mime } : {}),
      from: APP_FROM,
      kind: inputKindOf(mime, f, origin),
      // nothing to take in (spec 108 P6): a file of the app's tree is no task
      state: "processed",
      origin,
      ...(!own && f.working ? { working: workingOf(f) } : {}),
      ...(f.orient !== undefined ? { orient: f.orient } : {}),
      ...(f.title ? { title: f.title, titled: { by: "user", at } } : {}),
      ...(f.kind ? { materialKind: f.kind } : {}),
      ...(f.date ? { date: f.date } : {}),
      notes: f.note ? [{ text: f.note, at, by: "user" }] : [],
      links: [],
    } as unknown as Input;
    recs.set(r.id, r);
    fresh.set(key, r.id);
    return r;
  };
  const sameLink = (l: MediaLink, x: Pick<MediaLink, "type" | "ref" | "event">) => !l.retracted && l.type === x.type && l.ref === x.ref && (l.event ?? "") === (x.event ?? "");
  for (const c of changes) {
    const m = c.media!;
    if (m.retract) {
      // a place the app no longer has (spec 108 P3): taken off with the reason, the send that took it — sync undo puts it back
      const r = m.record && !m.record.startsWith("+") && tree.get<Input>(m.record) ? touch(m.record) : undefined;
      const type = m.link?.type;
      const hit = r?.links?.find((l) => !l.retracted && l.type === type && (l.ref.startsWith("P") ? resolve(tree, l.ref)?.id : l.ref) === m.ref && (l.event ?? "") === (m.event ?? ""));
      if (!r || !hit) {
        by.skipped.push({ n: c.n, kind: c.kind, why: "the place is not the research's any more", code: "media.place", params: { ...(m.record ? { record: m.record } : {}) } });
        continue;
      }
      r.links = r.links!.map((l) => (l === hit ? { ...l, retracted: { at, reason: "app" as const, ...(by.input ? { input: by.input } : {}) } } : l));
      continue;
    }
    const rec = recordFor(m.file, m.link?.type ?? "person");
    if (!rec) {
      by.skipped.push({ n: c.n, kind: c.kind, why: "the file is not in the send", code: "media.file", params: {} });
      continue;
    }
    if (c.kind === "media.edit") {
      // the user's value; none: the one the app was given taken off (a send carrying all its files, mediaFields)
      for (const field of m.fields ?? []) {
        const f = files.get(m.file)!;
        if (field === "title") {
          if (f.title) Object.assign(rec, { title: f.title, titled: { by: "user", at } });
          else {
            delete rec.title;
            delete rec.titled;
          }
        } else if (field === "kind") {
          if (f.kind) rec.materialKind = f.kind;
          else delete rec.materialKind;
        } else if (field === "date") {
          if (f.date) rec.date = f.date;
          else delete rec.date;
        } else if (field === "note") {
          // the user's last note: written over, its text before in its history (never a second note); taken off, taken
          // back with its history (strom note restore puts it back) — spec 195 K4.1
          const last = [...rec.notes].reverse().find((n) => n.by === "user");
          if (last && f.note) rec.notes = rec.notes.map((n) => (n === last ? { ...n, text: f.note!, edits: [...(n.edits ?? []), { text: n.text, at, by: tree.actor, reason: why }] } : n));
          else if (last) {
            rec.notes = rec.notes.filter((n) => n !== last);
            rec.retractedNotes = [...(rec.retractedNotes ?? []), { ...last, retracted: { at, by: tree.actor, reason: why } }];
          } else if (f.note) rec.notes = [...rec.notes, { text: f.note, at, by: "user" as const }];
        }
      }
      const ref = c.source ? by.source(c.source) : c.partners ? by.family(c) : by.person(c.person);
      if (ref) m.ref = ref;
      continue;
    }
    const link = m.link!;
    const owner = link.type === "source" ? by.source(link.source!) : c.partners ? by.family(c) : by.person(c.person);
    if (!owner) {
      by.skipped.push({ n: c.n, kind: c.kind, why: `${c.person ?? c.family ?? link.source ?? "?"} is not in the research`, code: "media.place", params: { ...(c.person ? { person: c.person } : {}), ...(link.source ? { source: link.source } : {}) } });
      continue;
    }
    let type = link.type;
    let event = m.event;
    if (type === "event" && !event) {
      snap ??= snapshotOfTree(tree);
      event = mediaEvent(tree, snap, owner, link.fact!);
      if (!event) {
        // the event not written (a fact the sync did not take): the file at its owner, said (V8)
        type = c.partners ? "family" : "person";
        Object.assign(c, { kind: "media.attachment" as const });
        plan.changes.push({ n: plan.changes.length + 1, kind: "media.link", action: "report", code: "media.eventMissing", ...(c.person ? { person: owner } : { family: owner, partners: c.partners }), ...(c.fact ? { fact: c.fact } : {}), media: { file: m.file } });
      }
    }
    if (type !== "event") event = undefined;
    // a place of one image (a portrait, a couple's photo): the version before gives it up
    if (type === "personPortrait" || type === "familyPhoto")
      for (const other of tree.list<Input>("input").filter((i) => !i.retracted && i.id !== rec.id && i.links?.some((l) => sameLink(l, { type, ref: owner }))).concat([...recs.values()].filter((r) => r.id !== rec.id && r.links?.some((l) => sameLink(l, { type, ref: owner }))))) {
        const o = other.id.startsWith("+") ? other : touch(other.id);
        o.links = o.links!.map((l) => (sameLink(l, { type, ref: owner }) ? { ...l, retracted: { at, reason: "replaced" as const, ...(by.input ? { input: by.input } : {}) } } : l));
        m.replaces = o.id;
      }
    if (!(rec.links ?? []).some((l) => sameLink(l, { type, ref: owner, ...(event ? { event } : {}) })))
      rec.links = [...(rec.links ?? []), { type, ref: owner, ...(event ? { event } : {}), order: link.order, at, ...(by.input ? { input: by.input } : {}) }];
    if (event) m.event = event;
    m.link = { ...link, type };
    m.ref = owner;
  }
  // written: each record once — a new one made, the research's with what it was kept for the undo
  const made = new Map<string, string>();
  for (const [id, r] of recs) {
    if (id.startsWith("+")) {
      const { id: _id, type: _t, notes, ...fields } = r as Input & Record<string, unknown>;
      const rec = create<Input>(tree, "input", fields as never, (iid) => `+${iid} input ${r.kind} "${r.name.slice(0, 50)}" (a file of the Strom app's tree)`);
      if (notes.length) update<Input>(tree, rec.id, "input", (x) => ({ ...x, notes }), { op: "input.note", summary: `${rec.id} the user's note of the file (the Strom app)` });
      made.set(id, rec.id);
      by.applied.push({ do: "input.media", id: rec.id });
    } else {
      const before = was.get(id)!;
      const now = mediaKeptOf(r);
      if (now === before) continue;
      // a note its user took off or wrote over in the app: said why (the history keeps every note: one gone without a
      // reason blocks the commit)
      const prior = tree.get<Input>(id)?.notes ?? [];
      const noteOff = prior.some((n) => !(r.notes ?? []).some((x) => x.text === n.text && x.at === n.at));
      update<Input>(tree, id, "input", () => r, { op: "input.media", summary: `${id} its places in the Strom app's tree, as the app gave them`, ...(noteOff ? { reason: "its note taken off or written over in the Strom app" } : {}) });
      by.applied.push({ do: "input.media.edit", id, before });
    }
  }
  // the records the changes are of (the answer to the app: "record")
  const idOf = (x: string | undefined) => (x ? (made.get(x) ?? x) : undefined);
  for (const c of plan.changes) {
    if (!c.media) continue;
    const r = idOf(fresh.get(c.media.file) ?? c.media.record);
    if (r) c.media.record = r;
    if (c.media.replaces) c.media.replaces = idOf(c.media.replaces)!;
  }
}

/**
 * A record of the app's tree a send took off it (no place left, spec 108 K2.2), or the user in the family's material
 * (its people taken off, strom input assign): the places the last write that took any of them took, given back (102
 * M3, V5 "Vrátit"). Undefined: the record is in the tree, or no write took a place of it (a version replaced stays so).
 * Written under the tree's lock (one already held is kept).
 */
export function restoreTakenOff(tree: Tree, id: string, reason: string): MediaLink[] | undefined {
  const rec = tree.get<Input>(id);
  if (!rec || rec.retracted || inTree(rec)) return undefined;
  const by = (l: MediaLink) => (l.retracted?.reason === "app" || l.retracted?.reason === "removed" ? (l.retracted.input ?? l.retracted.at) : undefined);
  const off = (rec.links ?? []).filter((l) => by(l) !== undefined);
  if (!off.length) return undefined;
  const last = off.reduce((a, l) => (l.retracted!.at > a.retracted!.at ? l : a));
  const back = new Set(off.filter((l) => by(l) === by(last)));
  const links = rec.links!.map((l) => {
    if (!back.has(l)) return l;
    const { retracted: _r, ...was } = l;
    return was;
  });
  update<Input>(tree, id, "input", (x) => ({ ...x, links }), { op: "input.media", summary: `${id} back in the Strom app's tree: the ${back.size} place(s) ${last.retracted!.input ?? (last.retracted!.reason === "removed" ? "the user" : "a send")} took off`, reason });
  return links.filter((l, i) => back.has(rec.links![i]!));
}

/** The research's family of these partners (our IDs, through merges): none where one is not ours. */
/**
 * How the references of the app's lists and views and its portraits' crops are taken (spec 168, core/apprecords.ts),
 * once the send is written: the file's person (its xref) → the research's person now (the one it was matched with, a
 * new one by the ID the send gave them), its family → the family of the same partners; one the research has not: null.
 */
export function appRefsOf(tree: Tree, incoming: Snapshot, applied: readonly Applied[] = []): AppRefs {
  const added = new Map(applied.filter((a) => a.do === "person.add" && typeof a.before === "string").map((a) => [a.before as string, a.id]));
  const idOf = (k: string | undefined): string | null => {
    if (!k) return null;
    if (k.startsWith("x:")) return added.get(k) ?? null;
    return resolve(tree, k)?.id ?? null;
  };
  const xrefs = incoming.appRecords?.persons ?? new Map<string, string>();
  const families = new Map(incoming.families.filter((f) => f.xref).map((f) => [f.xref!, f]));
  return {
    person: (x) => (xrefs.has(x) ? idOf(appKeyNow(incoming, x)) : undefined),
    family: (x) => {
      const f = families.get(x);
      if (!f) return undefined;
      const partners = f.partners.map((k) => idOf(k));
      if (!partners.length || partners.some((p) => !p)) return null;
      return familyOfPartners(tree, partners as string[])?.id ?? null;
    },
  };
}

/**
 * The key a person of the file (its xref) has in the send now: the one it was read under — or, taken for a stranger
 * (checkIdentity: an ID of the research with another's name), the file's own mark of them, else "x:" before that ID.
 */
function appKeyNow(incoming: Snapshot, xref: string): string | undefined {
  const k = incoming.appRecords?.persons.get(xref);
  if (!k) return undefined;
  return [k, `x:${xref}`, `x:${k}`].find((x) => incoming.persons.has(x));
}

/** The people's portraits a send of the app carries, with the crop of each (spec 168): who by the research's ID now. */
export function appPortraitsOf(incoming: Snapshot, refs: AppRefs): PortraitIn[] {
  const out: PortraitIn[] = [];
  for (const xref of incoming.appRecords?.persons.keys() ?? []) {
    const key = appKeyNow(incoming, xref);
    const p = key ? incoming.persons.get(key) : undefined;
    const place = p?.media?.find((m) => m.portrait);
    const person = refs.person(xref);
    if (!place || !person) continue;
    out.push({ person, file: place.file, ...(place.crop ? { crop: place.crop } : {}) });
  }
  return out;
}

/**
 * The lists and views the window's data held after its last send, each with its time: what the app undid since is told
 * by them. With no send of its own since it loaded the research (the app loads it again after each send of its), those
 * of the research it loaded (_STROM_HEAD): a list deleted, sent, loaded back and then undone comes with its old time.
 */
export function appItemsHeld(tree: Tree, snap: Snapshot): Map<string, string> | undefined {
  if (!snap.since) return snap.head && !snap.standsOn ? appItemsAt(tree, snap.head) : undefined;
  if (!snap.standsOn || snap.standsOn === "unsure") return undefined;
  const items = sinceBase(tree, { ...snap, since: snap.standsOn })?.appRecords?.items;
  return items ? new Map(items.map((x) => [`${x.kind}:${x.id}`, x.upd])) : undefined;
}

/**
 * Whether nothing the app sent could know what is on its automatic lists better than this file (spec 202: such a list
 * comes with the time it had, whatever is on it now): not a send that came again, nor one of a window that stands on an
 * earlier send, nor one a later send came after; and since the research it was given (_STROM_HEAD) no other device's
 * send was written — for a file given by hand, no send at all. In doubt no: what is kept stays until the app's next send.
 */
export function appSendNewest(tree: Tree, snap: Snapshot, file: string): boolean {
  if (snap.again || !snap.head || !/^[0-9a-f]{7,64}$/iu.test(snap.head)) return false;
  if (snap.standsOn && snap.standsOn !== snap.since) return false;
  const own = receivedOf(tree.root, file);
  if (own && receivedAll(tree.root).some((r) => r.intake > own.intake && (r.state === "written" || r.state === "nothing"))) return false;
  return sendsWritten(tree, snap.head, (r) => !own || r.tree !== snap.appTree, 1)?.length === 0;
}

/**
 * Whether the app that sends could hold the research's crop of a person's portrait, so that its portrait coming without
 * one is the person's removal (spec 168; found 15. 12.: a crop whose original the research gave by its name alone — its
 * working copy not on this computer — the app cannot tie to its source and drops it, and its send took every crop off):
 * the crop was the research's at the send's `_STROM_HEAD` (of the same file — one written since by another window or
 * device the app was never given; no head: none), and its source is in the app's tree — the original or working copy
 * (`_STROM_SHA`, `_STROM_DATA`) a record at the person the research gives as a file, or (`_FAM`) the couple's photo of a
 * family of the person the research gives so. Anything else: the crop stays.
 */
export function appCropsGiven(tree: Tree, incoming: Snapshot, shared: string | undefined): (person: string, kept: AppCropKept) => boolean {
  const head = incoming.head;
  if (!head || !/^[0-9a-f]{7,64}$/iu.test(head)) return () => false;
  let atHead: Record<string, AppCropKept> | null | undefined;
  const cropAtHead = (person: string): AppCropKept | undefined => {
    if (atHead === undefined) {
      atHead = null;
      try {
        const text = git.showFile(tree.root, head, APP_CROPS_FILE);
        const got = text ? (JSON.parse(text) as { crops?: Record<string, AppCropKept> }) : undefined;
        if (got?.crops && typeof got.crops === "object") atHead = got.crops;
      } catch {
        atHead = null;
      }
    }
    return atHead?.[person];
  };
  let records: Input[] | undefined;
  const served = new Map<string, boolean>();
  const given = (rec: Input) => {
    if (!served.has(rec.id)) served.set(rec.id, !!servedCopy(tree.root, shared, rec));
    return served.get(rec.id)!;
  };
  const at = (rec: Input, ref: string, types?: readonly string[]) => !rec.retracted && (rec.links ?? []).some((l) => !l.retracted && l.ref === ref && (!types || types.includes(l.type)));
  return (person, kept) => {
    const was = cropAtHead(person);
    if (!was || was.file !== kept.file) return false;
    records ??= tree.list<Input>("input");
    for (const [tag, value] of kept.lines) {
      const v = value.trim();
      if (tag === "_STROM_SHA" || tag === "_STROM_DATA") {
        const sha = v.toLowerCase();
        if (records.some((r) => (r.sha?.toLowerCase() === sha || r.working?.sha.toLowerCase() === sha) && at(r, person) && given(r))) return true;
      } else if (tag === "_FAM") {
        const id = /^@(F\d+)@$/u.exec(v)?.[1];
        const fam = id ? tree.get<Family>(id) : undefined;
        if (!fam || fam.retracted || fam.mergedInto || !(fam.partners ?? []).includes(person)) continue;
        if (records.some((r) => at(r, fam.id, ["familyPhoto"]) && given(r))) return true;
      }
    }
    return false;
  };
}

/**
 * The kind of a portrait a send of the app took off before 1.43 (found 2. 12.: the app keeps none of a portrait, its
 * send without `3 TYPE` was read as the user's removal): put back as the send's undo keeps it — only of a record that is
 * a person's portrait alone and has no kind now. One logged operation; the IDs of the records put back.
 */
export function mendPortraitKinds(tree: Tree): string[] {
  const was = new Map<string, Input["materialKind"]>();
  for (const s of tree.list<SyncInput>("input"))
    for (const a of s.sync?.applied ?? []) {
      if (a.do !== "input.media.edit" || !a.before || s.sync?.undone) continue;
      let kind: unknown;
      try {
        kind = (JSON.parse(String(a.before)) as { materialKind?: unknown }).materialKind;
      } catch {
        continue;
      }
      if (typeof kind === "string" && (MATERIAL_KINDS as readonly string[]).includes(kind)) was.set(a.id, kind as Input["materialKind"]);
    }
  const back: string[] = [];
  for (const [id, kind] of was) {
    const rec = tree.get<Input>(id);
    if (!rec || rec.retracted || rec.materialKind) continue;
    const places = (rec.links ?? []).filter((l) => !l.retracted);
    if (!places.length || places.some((l) => l.type !== "personPortrait")) continue;
    back.push(id);
    update<Input>(tree, id, "input", (x) => ({ ...x, materialKind: kind }), { op: "input.media", summary: `${id} the kind of the portrait put back (a send of the Strom app took it off: the app keeps none)` });
  }
  return back;
}

/** What of the app's lists and views was not written (spec 168 V2, V8), as the app's answer says each change not written. */
export function appNotWritten(left: readonly AppItemLeft[]): NotWritten[] {
  return left.map((l) => ({ kind: "app.record" as const, why: "report", code: l.code, params: { kind: l.kind, ...(l.id ? { id: l.id } : {}) } }));
}

function familyOfPartners(tree: Tree, keys: readonly string[]): Family | undefined {
  const partners = keys.map((k) => (k.startsWith("x:") ? undefined : (resolve(tree, k)?.id ?? k)));
  if (!partners.length || partners.some((x) => !x)) return undefined;
  return tree.list<Family>("family").find((x) => !x.retracted && !x.mergedInto && x.partners.length === partners.length && partners.every((q) => x.partners.includes(q!)));
}

// ── applying and undoing ─────────────────────────────────────────────────────

/** What one sync wrote, to undo it: kept on its input. */
export interface Applied {
  do:
    | "event.add"
    | "event.edit"
    | "event.detail"
    | "event.retract"
    | "event.cite"
    | "event.status"
    | "conflict.add"
    | "conflict.edit"
    | "name.add"
    | "name.edit"
    | "name.title"
    | "name.primary"
    | "name.mark"
    | "name.now"
    | "name.drop"
    | "note.add"
    | "note.edit"
    | "note.gone"
    // someone removed before and put back in the app; a question of a deletion put back there, closed
    | "person.back"
    // a couple deleted before and put back in the app, with the facts that went with it; a fact so
    | "couple.back"
    | "event.back"
    | "conflict.close"
    // a note, a line of one, a name taken off before and put back in the app (1222)
    | "note.back"
    | "name.back"
    | "story.edit"
    | "name.retract"
    | "person.add"
    | "family.add"
    | "family.union"
    | "family.couple"
    | "child.add"
    | "child.relation"
    | "child.move"
    | "partner.add"
    | "partner.remove"
    | "event.uncite"
    | "event.note"
    | "event.main"
    | "sex.edit"
    | "family.sides"
    | "place.add"
    | "place.edit"
    | "source.add"
    | "source.edit"
    | "repo.add"
    | "task.add"
    | "person.retract"
    | "child.remove"
    | "event.parts"
    | "name.cite"
    | "family.cite"
    | "media.add"
    | "input.media"
    | "input.media.edit"
    | "input.sort"
    | "surname.set"
    | "lineage.set"
    | "lineage.name"
    | "ids.add"
    | "event.confirm"
    | "name.confirm"
    | "origin.import"
    | "event.share"
    | "source.retract"
    | "contact.edit"
    | "own.uncite"
    | "source.takeoff"
    | "person.order"
    | "house.add"
    | "house.edit";
  id: string;
  /**
   * event.edit: the fact before; event.detail: its cause, age and house before (JSON); event.retract, event.status:
   * its status; event.cite: its status and the sources it was given (JSON); sex.edit: the sex before; family.sides: the
   * partner the family kept as HUSB before a sex of its partners changed ("" none); partner.remove: the partner, their
   * place and the partner kept as HUSB (JSON); note.add: the
   * note's time; note.edit: the note's time, its line as the file has it and as it was (JSON); child.add: the child; place.edit: its position before (JSON); source.edit: its words, page, title and the
   * app's mark before (JSON); event.parts: its participants before (JSON); name.cite, family.cite: the sources it was
   * given (JSON); name.edit: the name the person was shown by and the corrected one's spelling (JSON); name.primary:
   * the name added in front and the one shown before (JSON); family.couple: whether they were no couple (JSON); couple.back: the family's mark and
   * withdrawal and those of the facts put back with it (JSON {noCouple, retracted, events}); name.mark: the name the person was shown by before the
   * user's choice ("Given /Surname/", "" none); name.drop: the user's name an edit of theirs replaced, and
   * where it stood (JSON); child.relation: the child's link before (JSON); child.move: the child, the family it left,
   * its link and place there, whether that family was retracted (JSON); surname.set (its id the list, groups or
   * rejected): the entry it added and those it replaced or removed (JSON); lineage.set (its id the person): the
   * person's mark before and the one set (JSON {was, mark}, null none); lineage.name: the same of its name (JSON {was, name}); ids.add (its id the person or family): the
   * entries and ID lines of a family tree it added (JSON OriginalIds[]); event.confirm: the person's confirmation
   * against the scan before (null none) and the tasks of verification as they were before it (JSON {confirmed, tasks});
   * origin.import (its id the fact, or the person of a name or the sex): what the value was, its key and where it came
   * from and what it cited before (JSON {what, ref, origin, citations}).
   */
  before?: SFact | string;
  /**
   * event.edit: the fact's date, place and value as the sync wrote them; event.detail: the details it wrote (JSON, the
   * keys of `before`); origin.import: the origin and citations it wrote (JSON {origin, citations}). An undo takes back only what it changed and what nobody changed since (another device's send, the
   * research) — a sync before spec 094 kept none: the fact as it was before, whole.
   */
  after?: SFact | string;
  /** sex.edit: where the sex came from before (spec 066; an undo puts it back — a sync before it kept none: as it is). */
  prior?: { sexOrigin?: Person["sexOrigin"]; sexWas?: Person["sexWas"] };
}

/** How a sync not the person's guards the values of the user's and of an import (spec 066): the setting it reads. */
export interface SyncGuard {
  /** hypotheses.decide person: every change of an import's value is a proposal. */
  decidePerson: boolean;
  /**
   * This sync's own input (I…): what its marks name. Never the day's source's input — the app's sends of one day share
   * one source, whose input is the day's first send (an undo of a later one would leave its marks behind).
   */
  input?: string;
  /** Called with each change as it is written (a taking in of the app's tree says how far it is). */
  tick?: () => void;
}

/** A change of a sync not the person's that became a proposal (a conflict the user decides): its number, the conflict, what an agent is told. */
export interface SyncProposal {
  n: number;
  conflict: string;
  line: string;
  /** The same proposal was open already. */
  again?: true;
}

export interface SyncInput extends Input {
  /** `asked`: the conflicts open already that the send asked again (the same question): told the app as its own. */
  /** `client`: the device of the Strom app that sent it (spec 094), none of an older app or a file. */
  sync?: { head?: string; edits: "conflict" | "user"; applied: Applied[]; undone?: string; asked?: string[]; client?: AppClient; missing?: MissingAsked };
}

/**
 * Many people the send lacked, asked about at once (core/missing.ts): the person's answer with the questions it wrote,
 * or the later send (I…) whose question took its place.
 */
export interface MissingAsked extends MissingPeople {
  answer?: { do: "keep" | "each"; at: string; conflicts: string[] };
  closed?: string;
}

/**
 * A change of a send the research could not write: its number in the plan, its kind, why — in English (`why`), and as
 * a program reads it (`code`, `params` with IDs, `names` of those people and families as the research has them): the
 * Strom app says it in its own language.
 */
export interface Skipped {
  n: number;
  kind: string;
  why: string;
  code?: string;
  params?: Record<string, string>;
  names?: Record<string, string>;
}

/** The research's names of the people and families an error names (P… → "Marie Dvořáková", F… → "Karel Dvořák & Marie Dvořáková"). */
export function namesOf(tree: Tree, params: Record<string, string>): Record<string, string> {
  const person = (id: string) => {
    const p = resolve(tree, id);
    return p ? `${p.names[0]?.given ?? ""} ${p.names[0]?.surname ?? ""}`.trim() || p.id : undefined;
  };
  const out: Record<string, string> = {};
  for (const id of Object.values(params)) {
    if (/^P\d+$/.test(id)) {
      const n = person(id);
      if (n) out[id] = n;
    } else if (/^F\d+$/.test(id)) {
      const f = tree.get<Family>(id);
      if (f) out[id] = f.partners.map((x) => person(x) ?? x).join(" & ") || id;
    }
  }
  return out;
}

/**
 * A child taken out of a family: what an undo puts back. The last of siblings of no known parents leaves nobody in it:
 * the family retracted, its record keeping that child (as moveChild does).
 */
function removeChild(tree: Tree, fam: Family, link: ChildLink, why: string): Applied {
  const nobody = fam.children.length === 1 && !fam.partners.length;
  update<Family>(tree, fam.id, "family", (f) => (nobody ? { ...f, retracted: { at: now(), reason: why } } : { ...f, children: f.children.filter((x) => x.person !== link.person) }), {
    op: "family.edit",
    summary: `${fam.id} child ${link.person} removed${nobody ? ", the family left with nobody retracted" : ""}: ${phrase(tree.lang, "archive.removed")}`,
    reason: why,
  });
  return { do: "child.remove", id: fam.id, before: JSON.stringify({ ...link, at: fam.children.indexOf(link), ...(nobody ? { retracted: true } : {}) }) };
}

/**
 * A child moved from a family of the research to another one (the other parent added in the app to this child only;
 * the user's parents taken in a conflict): its link with it; the family it leaves, one parent alone with nothing more of
 * its own, retracted with the reason — what an undo puts back. Siblings of no known parents: the last one leaves nobody
 * in the family, so it is retracted whatever it has, and its record keeps that child (as any family retracted keeps its
 * people: one with no member at all is no valid record, for an older strom either).
 */
function moveChild(tree: Tree, child: string, from: string, to: string, reason: string): { link: ChildLink; at: number; retracted: boolean } | undefined {
  const [old, fam] = [tree.get<Family>(from), tree.get<Family>(to)];
  const at = old?.children.findIndex((c) => c.person === child) ?? -1;
  if (!old || !fam || old.retracted || fam.retracted || at < 0 || fam.children.some((c) => c.person === child) || fam.partners.includes(child)) return undefined;
  const link = old.children[at]!;
  const nobody = old.children.length === 1 && !old.partners.length;
  const empty = nobody || (old.children.length === 1 && old.partners.length === 1 && !old.events.some((e) => !e.retracted) && !old.notes.length && !old.story);
  update<Family>(tree, from, "family", (f) => ({ ...f, children: nobody ? f.children : f.children.filter((c) => c.person !== child), ...(empty ? { retracted: { at: now(), reason: `its child moved to ${to}: ${reason}` } } : {}) }), {
    op: "family.edit",
    summary: `${from} child ${child} moved to ${to}${nobody ? ", the family left with nobody retracted" : empty ? ", the family of one parent left with nothing retracted" : ""}: ${reason}`,
    reason,
  });
  // (theirs before: to where they stood)
  const place = childPlace(tree, to, child)?.at ?? fam.children.length;
  update<Family>(tree, to, "family", (f) => ({ ...f, children: f.children.toSpliced(place, 0, link) }), { op: "family.child", summary: `${to} +child ${child} (from ${from})` });
  return { link, at, retracted: empty };
}

/**
 * A child's link tied to each parent as the file gives it (a parent's ID → tie; one not given keeps theirs): one tie for
 * both where they agree, else birth (or the first) for both and the other one's own beside it.
 */
function tiedLink(partners: string[], link: ChildLink, by: Record<string, string>): ChildLink {
  const tie = (p: string): ChildRelation => {
    const r = by[p] as ChildRelation | undefined;
    const had = link.relations?.[p] ?? link.relation;
    // the app's birth is all it can say of the research's unknown (it has no word for it): unknown kept (K1215)
    if (r === "birth" && had === "unknown") return had;
    return r && CHILD_RELATIONS.includes(r) ? r : had;
  };
  const each = partners.map(tie);
  if (!each.length) return link;
  const relation = each.includes("birth") ? "birth" : each[0]!;
  const relations = Object.fromEntries(partners.filter((p, i) => each[i] !== relation).map((p) => [p, tie(p)]));
  return { person: link.person, relation, ...(Object.keys(relations).length ? { relations } : {}) };
}

/**
 * Write the changes (all but those only reported; with `only`, those numbers — differences only when picked).
 * Returns what was written. The caller holds the tree lock and commits.
 */
export function applySync(
  tree: Tree,
  plan: Plan,
  incoming: Snapshot,
  source: Source,
  only?: Set<number>,
  guard: SyncGuard = { decidePerson: false },
): { applied: Applied[]; changes: number; skipped: Skipped[]; again?: number; asked?: string[]; proposed?: SyncProposal[]; retracted?: string[] } {
  const applied: Applied[] = [];
  const knowsSaid = saidBefore(tree, incoming);
  if (knowsSaid) SAID_BEFORE.set(applied, knowsSaid);
  const skipped: Skipped[] = [];
  // what an older window of the app only sets back (Change.older): asked about at the end, nothing of it written
  const olderOnes = plan.changes.filter((c) => c.older && (!only || only.has(c.n)));
  if (olderOnes.length) plan = { ...plan, changes: plan.changes.filter((c) => !c.older) };
  // the person's sync (their terminal, the Strom app's bridge) writes as theirs; anybody else's — an agent's, a script's
  // — never changes a value of the user's or an import's (spec 066, core/origin.ts): it proposes, the user decides
  const person = tree.personWrites;
  const proposed: SyncProposal[] = [];
  // the conflicts open already that this send asks again (whether a removed person comes back): the app is told of them too
  const asked: string[] = [];
  const cite = (locator: string) => ({ source: source.id, locator });
  // where what the user sent comes from (spec 066): a value the app marks of an import its file names — that import's
  // source (one for each import, the same on every later send); any other the user's own, citing the day's source
  const importSources = new Map<string, string>();
  // an import's source the person deleted (spec 117 J6): its values keep their origin, cite it never
  const importsDeleted = new Set<string>();
  const importSource = (key: string): string | undefined => {
    const known = importSources.get(key);
    if (known) return known;
    const imp = incoming.imports?.get(key);
    if (!imp) return undefined;
    const { source: s, created, deleted } = importSourceFor(tree, imp, guard.input ?? source.input);
    importSources.set(key, s.id);
    if (created) applied.push({ do: "source.add", id: s.id });
    if (deleted) importsDeleted.add(s.id);
    return s.id;
  };
  /**
   * The origin of a value the user sent: of the import the app marks it with, else theirs. Not the person's sync: never
   * the user's — the research's own (none), or the import's whole where the file marks it (its parts would make the
   * others the user's).
   */
  const originFrom = <P extends string>(mark: ImportMark | undefined, of: "fact" | "name" | "sex"): ValueOrigin<P> | undefined => {
    const s = mark ? importSource(mark.key) : undefined;
    if (s) return originOfMark<P>(person ? mark! : { key: mark!.key }, s, of);
    return person ? { by: "user" } : undefined;
  };
  /** What a value the user sent cites: the import's source where the app marks it (and the day's for the parts the user changed), else the day's. */
  const citeFrom = (mark: ImportMark | undefined, locator: string): Citation[] => {
    const s = mark ? importSource(mark.key) : undefined;
    return s && !importsDeleted.has(s) ? [{ source: s, locator }, ...(mark!.parts?.length ? [cite(locator)] : [])] : [cite(locator)];
  };
  /** A fact the user changed: theirs, or the import's where the app marks it so (an import's value they changed kept to put back). */
  const markFact = (f: SFact) => (before: Event, next: Event): Event => {
    const origin = originFrom<FactPart>(f.mark, "fact");
    // not the person's: changed as the research changes a fact (an import's value on a record kept to put back)
    const out = person ? personChangedFact(tree, before, next) : researchChangedFact(tree, before, next, undefined);
    return origin ? { ...out, origin } : out;
  };
  const reason = `${source.title} (${source.id})`;
  /** Whether a change of these parts of a value is only a proposal: not the person's sync, a value of the user's or an import's not on a record. */
  const verdict = <P extends string>(origin: ValueOrigin<P> | undefined, parts: readonly (P | undefined)[], citations: readonly Citation[] | undefined) => {
    if (person || !parts.length) return undefined;
    const v = verdictOf(tree, origin, parts, citations, { decidePerson: guard.decidePerson });
    return v.kind === "propose" ? v : undefined;
  };
  // who made a fact or a name with no origin (spec 195): read once, when an agent's sync asks
  let makers: Makers | undefined;
  /** A fact's origin for the guard: one with none the user's, unless the research made it (an agent's sync only). */
  const factOrigin = (e: Event): ValueOrigin<FactPart> | undefined =>
    e.origin ?? (person || madeByResearch((makers ??= makersOf(tree)), { fact: e.id }) ? undefined : { by: "user" });
  /** A name's origin for the guard: as a fact's. */
  const nameOrigin = (owner: string, n: Name): Name["origin"] =>
    n.origin ?? (person || madeByResearch((makers ??= makersOf(tree)), { person: owner, name: n }) ? undefined : { by: "user" });
  /** A proposal a change became: opened by this sync (its undo withdraws it), or the same one open already; said to the agent. */
  const proposal = (c: Change, what: string, why: "user" | "record" | "decide", x: { conflict: Conflict; again: boolean }) => {
    if (!x.again) applied.push({ do: "conflict.add", id: x.conflict.id });
    proposed.push({ n: c.n, conflict: x.conflict.id, line: proposedLine(what, x.conflict, why, x.again), ...(x.again ? { again: true as const } : {}) });
  };
  /** A change of a value of the user's or an import's that has no proposal to become: left out, said why. */
  const kept = (c: Change, why: string, params: Record<string, string>) => skipped.push({ n: c.n, kind: c.kind, why, code: "sync.origin", params, names: namesOf(tree, params) });
  /**
   * A new fact's citations with the main citation the file marks (spec 095 K2.2): the user's choice, written by the
   * person's sync alone — the first citation of that source.
   */
  const mainFrom = (citations: Citation[], f: SFact): Citation[] => {
    const m = person ? f.cites?.find((x) => x.main) : undefined;
    const id = m ? srcId(m.source) : undefined;
    const at = id ? citations.findIndex((x) => x.source === id) : -1;
    return at < 0 ? citations : citations.map((x, i) => (i === at ? { ...x, main: { by: "user" as const, at: now() } } : x));
  };
  /**
   * The person's confirmation of a fact against the scan given (on the day the app says) or taken back (spec 065), as
   * `strom verify confirm` does it: the tasks of verification it changes kept as they were, for an undo.
   */
  const confirmFact = (id: string, on: boolean, day: string): void => {
    const was = eventById(tree, id)?.confirmed;
    const tasks = tree.list<Task>("task").filter((t) => !t.retracted && t.where?.includes(id));
    const r = verifyConfirm(tree, id, on, { day, reason: `from ${reason}` });
    if (r.same) return;
    const touched = new Set([...r.left, ...r.dropped]);
    applied.push({ do: "event.confirm", id, before: JSON.stringify({ confirmed: was ?? null, tasks: tasks.filter((t) => touched.has(t.id)) }) });
  };
  /** The reason a proposal of this sync gives. */
  const proposedWhy = `from ${reason}`;
  /** A fact's date, place and value as the file corrects them ("" takes one off; a value the user took off goes). */
  const correction = (f: SFact, off?: Change["off"]): Partial<Record<FactPart, string>> => ({
    date: f.date ?? "",
    place: f.place ?? "",
    ...(f.value !== undefined ? { value: f.value } : off?.includes("value") ? { value: "" } : {}),
  });
  /**
   * A change of a fact of the user's or an import's, not the person's sync: proposed (a retraction, or the values
   * changed), nothing written — true when it was. `whole`: the fact is replaced, so a change of no value is one of the
   * whole fact too (left out: details have no proposal).
   */
  const proposedFact = (c: Change, mine: Event, change: Partial<Record<FactPart, string>>, retract = false, whole = false): boolean => {
    if (person) return false;
    const parts = retract ? [...FACT_PARTS] : factChanges(mine, change);
    const v = verdict(mine.origin, parts.length || !whole ? parts : [...FACT_PARTS], mine.citations);
    if (!v) return false;
    if (!retract && !parts.length) {
      kept(c, `${mine.id} is the ${v.as === "user" ? "user's" : "imported family tree's"} fact: what of it the file changes besides its date, place and value is not written by anyone but the user`, { event: mine.id });
      return true;
    }
    const x = retract ? proposeRetract(tree, mine.id, v.as, proposedWhy) : proposeFact(tree, mine.id, change, v.as, { reason: proposedWhy });
    proposal(c, mine.id, v.why, x);
    // what the proposal cannot carry — the details the file changes with the value, who it names where the fact is
    // replaced: left out, said (found by the verification of 066 U3: a cause changed with the date gone in silence)
    const left = retract ? [] : beyondProposal(c, mine);
    if (left.length)
      kept(c, `${mine.id} is the ${v.as === "user" ? "user's" : "imported family tree's"} fact: its ${left.join(", ")} the file changes too ${left.length > 1 ? "are" : "is"} no part of the proposal ${x.conflict.id} — not written; tell the user`, { event: mine.id, conflict: x.conflict.id });
    return true;
  };
  /** A fact's details the file gives other values (cause, age, house, a partner's age): each key (detailsOf). */
  const detailChanges = (f: SFact, mine: Event): string[] => {
    const [fd, md] = [detailsOf(f), detailsOf(mine)];
    return Object.keys(fd).filter((d) => fd[d] !== md[d] && (!d.startsWith("ages:") || !!who(d.slice(5))));
  };
  /** The details changed, written with the value (as the research's commands write them): what was before kept for the undo. */
  const writeDetails = (c: Change, f: SFact, mine: Event, why: string): void => {
    const changed = detailChanges(f, mine);
    if (!changed.length) return;
    const fd = detailsOf(f);
    const md = detailsOf(mine);
    // what a fact of the user's or an import's says already stays at a sync not the person's (as fact.detail)
    const whose = changed.some((d) => !!md[d]) ? verdict(mine.origin, FACT_PARTS, mine.citations) : undefined;
    if (whose) {
      kept(c, `${mine.id} is the ${whose.as === "user" ? "user's" : "imported family tree's"} fact: its ${[...new Set(changed.map((d) => (d.startsWith("ages:") ? "age" : d)))].join(", ")} changed by anyone but the user is not written — tell the user`, { event: mine.id });
      return;
    }
    editEvent(tree, mine.id, detailEdit(Object.fromEntries(changed.map((d) => [d.startsWith("ages:") ? `ages:${who(d.slice(5))}` : d, fd[d]!]))), why);
    applied.push({ do: "event.detail", id: mine.id, before: JSON.stringify(Object.fromEntries(changed.map((d) => [d.startsWith("ages:") ? `ages:${who(d.slice(5))}` : d, md[d] ?? ""]))), after: detailsNow(tree, mine.id, changed.map((d) => (d.startsWith("ages:") ? `ages:${who(d.slice(5))}` : d))) });
  };
  /** What a change of a fact carries that a proposal of it does not: its details changed, and — the fact replaced — who it names. */
  const beyondProposal = (c: Change, mine: Event): string[] => {
    if (!c.fact) return [];
    const out = [...new Set(detailChanges(c.fact, mine).map((d) => (d.startsWith("ages:") ? "age" : d)))];
    if (c.action === "user") {
      const key = (x: Participant) => `${x.role}|${x.person ?? fold(x.name)}`;
      const [theirs, ours] = [new Set(participants(c.fact).map(key)), new Set((mine.participants ?? []).map(key))];
      if (theirs.size !== ours.size || [...theirs].some((k) => !ours.has(k))) out.push("people it names");
    }
    return out;
  };
  const taken = (c: Change) => (only ? only.has(c.n) : c.action !== "pick") && (c.action !== "report" || asksPerson(c));
  const changes = plan.changes.filter(taken).length + olderOnes.length;
  const ids = new Map<string, string>(); // a new person's key → their ID
  const who = (key: string | undefined) => (key ? (ids.get(key) ?? (key.startsWith("x:") ? undefined : key)) : undefined);
  const families = new Map<string, string>(); // a new family's partners (famKey) → its ID
  /** A child's link tied to each parent as the file gives it (the parents by the file's keys): whether it changed. */
  const tieChild = (family: string, child: string | undefined, by: Record<string, string>): boolean => {
    const fam = tree.get<Family>(family);
    const link = fam?.children.find((x) => x.person === child);
    if (!fam || !link || !child) return false;
    const next = tiedLink(fam.partners, link, Object.fromEntries(Object.entries(by).flatMap(([k, r]) => (who(k) ? [[who(k)!, r]] : []))));
    if (JSON.stringify(next) === JSON.stringify(link)) return false;
    const said = fam.partners.map((p) => `${(next.relations?.[p] ?? next.relation)} of ${p}`).join(", ");
    update<Family>(tree, fam.id, "family", (f) => ({ ...f, children: f.children.map((x) => (x.person === child ? next : x)) }), {
      op: "family.edit",
      summary: `${fam.id} ${child} ${said} (${reason})`,
    });
    return true;
  };
  /** Someone the file names at a fact, as the research keeps them: a person of the tree, else the name as written. */
  const participant = (p: SPart): Participant | undefined => {
    const person = p.person ? (p.person.startsWith("x:") ? ids.get(p.person) : resolve(tree, p.person)?.id) : undefined;
    const name = person ? undefined : p.person ? partName(p, incoming) : p.name;
    if (!person && !name) return undefined;
    return { role: p.role, ...(person ? { person } : { name: name! }), ...(p.note ? { note: p.note } : {}) };
  };
  const participants = (f: SFact) => (f.parts ?? []).map(participant).filter((x): x is Participant => !!x);
  /**
   * Whose a role was (spec 085), as the research keeps it: a person's ID, a family's — one made by this sync too, else
   * the research's of exactly those partners; one it does not have: none.
   */
  const atOf = (at: string | undefined): string | undefined => {
    if (!at) return undefined;
    if (!at.startsWith("fam:")) {
      const id = who(at);
      return id ? resolve(tree, id)?.id : undefined;
    }
    const partners = at.slice(4).split("+").map((k) => who(k));
    if (partners.some((x) => !x)) return undefined;
    const k = famKey(partners.map((x) => resolve(tree, x!)?.id ?? x!));
    return families.get(k) ?? tree.list<Family>("family").find((f) => !f.retracted && f.partners.length && famKey(f.partners) === k)?.id;
  };
  const roleAtOf = (r: SRoleAt): NonNullable<Event["roleAt"]> => {
    const at = atOf(r.at);
    return { role: r.role, ...(at ? { at } : {}), ...(at && r.kind ? { kind: r.kind } : {}) };
  };
  /**
   * A new fact's note: the user's, as the file has it (a burial's, an exhumation's, the second line of an occupation),
   * without the words strom itself says there, then what the grade of their reading says (1222: it was read and lost).
   */
  const newNote = (f: SFact, grade: string | undefined): string | undefined =>
    [...(f.note ?? f.remark ?? "").split("\n").filter((l) => l && !exportSays(l)), ...(grade ? [grade] : [])].join("\n").normalize("NFC") || undefined;
  /** A new fact's role at a family this sync made after it (spec 085): whose said once all is written. */
  const roleLater: { event: string; roleAt: SRoleAt }[] = [];
  const fields = (f: SFact) => ({
    kind: f.kind,
    date: f.date,
    place: f.place,
    value: f.value,
    label: f.label,
    cause: f.cause,
    age: f.age,
    house: f.house,
    participants: participants(f),
    ...(f.share ? { share: f.share } : {}),
    ...(f.roleAt ? { roleAt: roleAtOf(f.roleAt) } : {}),
  });
  /**
   * What a record's fact says that the file has no way to say of it (`was`: the fact as the app was given it) — an
   * education's value is a line of its note there, a birth's cause and a wedding's note are kept elsewhere: the user's
   * fact in its place has it still, never lost with an edit of something else (B091).
   */
  const unsaid = (f: SFact, mine: Event, was: SFact | undefined, note: string | undefined) => {
    const held: Partial<SFact> = heldByApp({ ...(was ?? f) }) ?? {};
    const out: Partial<Pick<Event, "value" | "label" | "cause" | "age" | "house">> = {};
    for (const k of ["label", "cause", "age", "house"] as const) if (mine[k] && !held[k] && !f[k]) out[k] = mine[k];
    // …and words the app was never given
    if (mine.value && !f.value && was && !was.value && !stillSaid(noteLine(was.note ?? ""), noteLine(mine.value))) out.value = mine.value;
    let words = note;
    // the words of an event with a name, of a military service, in a file that does not say what it stands on (else they
    // are the fact's value there, wordsFound: none is the person's word): they stay, and are never the note's a second time
    if (mine.value && !f.value && !was?.value && wordsNoted(mine)) {
      out.value = mine.value;
      const said = mine.value.split(/\r?\n/).map(noteLine).filter(Boolean);
      const lines = (note ?? "").split("\n");
      const at = lines.findIndex((_, i) => said.every((l, j) => noteLine(lines[i + j] ?? "") === l));
      if (at >= 0) words = lines.filter((_, i) => i < at || i >= at + said.length).join("\n") || undefined;
    }
    // the value the app has as a line of the note: taken off there, it is taken off; still there, it is the value again
    if (mine.value && !f.value && !out.value && !VALUE_KINDS.has(kindOf(mine.kind)) && kindOf(mine.kind) !== "EVEN") {
      const lines = (note ?? "").split("\n");
      const at = lines.findIndex((l) => noteLine(l) === noteLine(mine.value!));
      if (at >= 0) words = lines.filter((_, i) => i !== at).join("\n") || undefined;
      if (at >= 0 || !heldByApp({ kind: mine.kind, note: "-" })?.note) out.value = mine.value;
    }
    if (mine.note && !heldByApp({ kind: mine.kind, note: "-" })?.note && !(words ?? "").includes(mine.note)) words = [words, mine.note].filter(Boolean).join("\n");
    // the partners' ages: as the file has them; whose it has no place for (a divorce's), as they were
    const ages: Record<string, string> = heldByApp({ kind: mine.kind, ages: "-" })?.ages ? {} : { ...mine.ages };
    for (const [key, age] of Object.entries(f.ages ?? {})) if (age && who(key)) ages[who(key)!] = age;
    const people = !heldByApp({ kind: mine.kind, parts: "-" })?.parts && !f.parts?.length ? mine.participants : undefined;
    return { ...out, ...(Object.keys(ages).length ? { ages } : {}), ...(people?.length ? { participants: people } : {}), ...(words ? { note: words } : {}) };
  };
  const evidence = incoming.transcripts === "evidence";

  // the app's sources first: the facts cite them
  const made = new Map<string, string>(); // a new source's key → its ID
  const srcId = (key: string) => plan.sources.get(key) ?? made.get(key);
  // the sources that are an entry of a reading of the research: its ID → the reading as checked
  const checks = new Map<string, ReadingCheck>();
  for (const c of plan.changes.filter((x) => x.kind === "source.new" && taken(x))) {
    guard.tick?.();
    const inc = incoming.sources?.get(c.source!);
    if (!inc) continue;
    const repository = inc.repo ? repositoryFor(tree, inc.repo, applied) : undefined;
    const [form, information] = QUAY_EVIDENCE[inc.quay ?? -1] ?? (["original", "unknown"] as const);
    const title = inc.title || inc.text!.slice(0, 60);
    const check = plan.readings?.get(c.source!);
    if (check) {
      // the research's reading of the record: its transcript, translation, language, input and images; the person's
      // words where they changed them (the reading's kept beside them, theirs not yet a reading that counts)
      const read = readingSource(check, inc.text);
      const notes = [inc.note, check.edited ? phrase(tree.lang, "read.note.source.edited", { read: check.id, text: check.entry!.transcript }) : undefined].filter(Boolean).join("\n\n");
      const made1 = create<Source>(
        tree,
        "source",
        {
          ...read,
          kind: read.kind ?? sourceKind(incoming, c.source!),
          title,
          ...(inc.author ? { author: inc.author } : {}),
          ...(repository ? { repository } : {}),
          ...(inc.page ? { locator: inc.page } : {}),
          ...sourceFieldsOf(inc),
          ...(inc.date ? { date: inc.date } : {}),
          ...(inc.url ? { url: inc.url } : {}),
          ...(check.edited ? { app: { read: false } } : {}),
          ...(notes ? { note: notes } : {}),
        } as never,
        (id) => `+${id} source "${truncateText(title, 50)}" (read ${check.id} ${check.entry!.id}, confirmed in the Strom app, ${source.id})`,
        read.input ? [read.input] : [],
      );
      made.set(c.source!, made1.id);
      applied.push({ do: "source.add", id: made1.id, before: c.source! });
      const took = takeReadingImages(tree, made1, check, `the Strom app, ${source.id}`);
      if (took.added) applied.push({ do: "media.add", id: took.added });
      if (took.input) applied.push({ do: "input.sort", id: took.input.id, before: JSON.stringify(took.input.before) });
      checks.set(made1.id, check);
      continue;
    }
    const made1 = create<Source>(
      tree,
      "source",
      {
        kind: sourceKind(incoming, c.source!),
        title,
        ...(inc.author ? { author: inc.author } : {}),
        ...(repository ? { repository } : {}),
        ...(inc.page ? { locator: inc.page } : {}),
        ...sourceFieldsOf(inc),
        ...(inc.date ? { date: inc.date } : {}),
        ...(inc.text ? { transcript: inc.text } : {}),
        ...(inc.url ? { url: inc.url } : {}),
        information,
        form,
        // the user's transcript: their reading of the record when the app says so (or they ticked it verified)
        // (an agent's sync: no reading of the user's — nobody but the user says what they read)
        app: { read: tree.personWrites && form !== "authored" && (evidence || !!inc.verified), ...(tree.personWrites && inc.verified ? { verified: true } : {}) },
        ...(inc.note ? { note: inc.note } : {}),
      } as never,
      (id) => `+${id} source "${truncateText(title, 50)}" (the Strom app, ${source.id})`,
    );
    made.set(c.source!, made1.id);
    applied.push({ do: "source.add", id: made1.id, before: c.source! });
  }
  /** Whether a citation of this source stands on a reading of a record: the user's, when it counts. */
  const reading = (id: string) => {
    const s = tree.get<Source>(id);
    // a reading of the research's readers: its facts by what they read (graded), unless the person's words changed
    // there count now (verified)
    return !!s && !isCompiled(s) && (s.app ? s.app.read : !s.reading && evidence);
  };
  /** A source that is an entry of a reading of the research (made now, or by a sync before): the reading as checked. */
  const checkOf = (id: string): ReadingCheck | undefined => {
    if (checks.has(id)) return checks.get(id);
    const s = tree.get<Source>(id);
    const result = s?.reading && !s.retracted ? readingResult(tree, s.reading) : undefined;
    const entry = result?.entries.find((e) => e.id === s!.readingEntry);
    const k = result && entry ? { id: s!.reading!, ok: true, entry, page: result.pages.find((p) => p.n === entry.page)!, result, ...(s!.app ? { edited: true } : {}) } : undefined;
    if (k) checks.set(id, k);
    return k;
  };
  /** How sure a fact is by the readings it cites (decision of 19 Oct 2026; none cited: undefined), and which they are. */
  const graded = (cits: Citation[], f: ReadFact | undefined): { grade: ReadGrade; reads: string[]; sources: string[] } | undefined => {
    if (!f) return undefined;
    const each = cits.flatMap((c) => {
      const k = checkOf(c.source);
      return k && !tree.get<Source>(c.source)?.app?.read ? [{ g: readingGrade(tree, k, f), read: k.id, source: c.source }] : [];
    });
    const grade = bestGrade(each.map((x) => x.g));
    return grade ? { grade, reads: [...new Set(each.map((x) => x.read))], sources: [...new Set(each.map((x) => x.source))] } : undefined;
  };
  /** Why a fact of a reading is not probable, beside it (both readings where they differ). */
  const gradeNote = (gr: { grade: ReadGrade; reads: string[] }): string | undefined => {
    const read = gr.reads.join(", ");
    switch (gr.grade.why) {
      case "two":
        return undefined;
      case "differ":
        return phrase(tree.lang, "read.note.differ", { read, list: (gr.grade.variants ?? []).map((v) => `"${v.at}" / "${v.other}"`).join("; ") });
      default:
        return phrase(tree.lang, `read.note.${gr.grade.why}`, { read });
    }
  };
  // the people whose facts stand on a reading not yet sure (one reader, readers apart, the words changed): one task each
  const readVerify = new Map<string, Set<string>>();
  const toCheck = (owner: string, gr: { grade: ReadGrade; sources: string[] } | undefined) => {
    if (!gr || gr.grade.status === "probable") return;
    const people = owner.startsWith("F") ? (tree.get<Family>(owner)?.partners ?? []) : [owner];
    for (const p of people) for (const s1 of gr.sources) (readVerify.get(p) ?? readVerify.set(p, new Set()).get(p)!).add(s1);
  };
  /** A fact of the research a reading now makes surer (never less sure): its status raised. */
  const lift = (owner: string, e: Event, gr: { grade: ReadGrade; reads: string[] } | undefined) => {
    if (!gr || !surer(gr.grade.status, e.status)) return;
    update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({ ...o, events: o.events.map((x) => (x.id === e.id ? { ...x, status: gr.grade.status } : x)) }), {
      op: "event.status",
      summary: `${e.id} ${gr.grade.status}: read ${gr.reads.join(", ")} (${reason})`,
    });
    applied.push({ do: "event.status", id: e.id, before: e.status });
  };
  /** The citations of a fact from the file: its sources (where in them), else the sync. */
  const citesOf = (f: SFact | undefined): Citation[] => {
    const out: Citation[] = [];
    for (const c of f?.cites ?? []) {
      const id = srcId(c.source);
      if (id && !out.some((x) => x.source === id)) out.push({ source: id, ...(c.page ? { locator: c.page } : {}) });
    }
    return out;
  };
  /** …of a fact of the person's in the place of a record's: never that one's records, which the app still has at it (B091). */
  const personCites = (f: SFact | undefined, owner: string | undefined): Citation[] => {
    const before = f?.under && owner ? eventById(tree, f.under, owner) : undefined;
    return before?.retracted ? citesOf(f).filter((c) => !before.citations.some((x) => x.source === c.source)) : citesOf(f);
  };
  // the people whose facts now stand on a transcript the research has not read: one task to read them, per person
  const verify = new Map<string, Set<string>>();
  // what the research's sessions read: the same all through the sync (it writes none of it)
  let read: Set<string> | undefined;
  const toVerify = (owner: string, cits: Citation[]) => {
    const unread = cits.filter((c) => {
      const s = tree.get<Source>(c.source);
      // a reading of the user's that counts is the first reading: read again only by the usual rules
      return !!s?.app && !s.app.read && !s.reading && !isCompiled(s) && !researchRead(tree, s, (read ??= readByResearch(tree)));
    });
    if (!unread.length) return;
    const people = owner.startsWith("F") ? (tree.get<Family>(owner)?.partners ?? []) : [owner];
    for (const p of people) for (const c of unread) (verify.get(p) ?? verify.set(p, new Set()).get(p)!).add(c.source);
  };
  /** The leads that cite a source the user's reading of which now counts: probable on it. */
  const raise = (id: string) => {
    if (!reading(id)) return;
    for (const o of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
      const up = o.events.filter((e) => !e.retracted && e.status === "lead" && e.citations.some((c) => c.source === id));
      if (!up.length) continue;
      update<Person | Family>(tree, o.id, o.type, (x) => ({ ...x, events: x.events.map((e) => (up.some((u) => u.id === e.id) ? { ...e, status: "probable" } : e)) }), {
        op: "event.status",
        summary: `${up.map((e) => e.id).join(", ")} probable: the user's reading of ${id} counts (${reason})`,
      });
      for (const e of up) applied.push({ do: "event.status", id: e.id, before: "lead" });
    }
  };

  // new people first: facts and families point at them
  for (const c of plan.changes.filter((x) => x.kind === "person.new" && taken(x))) {
    guard.tick?.();
    const p = incoming.persons.get(c.person!)!;
    const primary = p.names[0] && p.names[0].replace(/\//g, "").trim() ? p.names[0] : "? /?/";
    // their name and sex the user's — or of an import the app marks them with (its source cited)
    const nameMark = p.names[0] === primary ? p.nameMarks?.[primary] : undefined;
    const sex = (p.sex as Person["sex"]) ?? "U";
    const nameOrigin = originFrom(nameMark, "name");
    const sexOrigin = sex !== "U" ? originFrom(p.sexMark, "sex") : undefined;
    const newcomer = create<Person>(
      tree,
      "person",
      {
        names: [{ ...nameOf(primary), ...(p.titles?.before ? { prefix: p.titles.before } : {}), ...(p.titles?.after ? { suffix: p.titles.after } : {}), citations: citeFrom(nameMark, "name"), ...(nameOrigin ? { origin: nameOrigin } : {}) }],
        sex,
        ...(sexOrigin ? { sexOrigin } : {}),
        events: [],
        notes: [],
      } as never,
      (id) => `+${id} person "${primary.replace(/\//g, "").trim()}" (from ${source.id})`,
    );
    ids.set(c.person!, newcomer.id);
    // the file's key of them: what the app had is known by it after (an archive's next send of that window)
    applied.push({ do: "person.add", id: newcomer.id, before: c.person! });
  }
  for (const c of plan.changes) {
    if (!taken(c) || c.kind === "person.new") continue;
    if (c.kind !== "source.new") guard.tick?.();
    // a new family's facts: of the family made of those partners
    const owner = c.family ?? who(c.person) ?? (c.partners && c.kind !== "family.new" ? families.get(famKey(c.partners.map((k) => who(k) ?? k))) : undefined);
    // one change the research cannot write (found on Windows: a child given parents it has) is left out, said — the
    // rest of the send is written
    try {
      // a fact whose number another one has too: never the first of the two (K079), left out and said
      refuseShared(tree, c.was?.id);
      // something the user deleted in the app (planSync's `deletedHere`): their question, or taken away with its history
      if (c.deleted && c.deleted.what !== "person" && c.action === "conflict") {
        const x = goneQuestion(tree, c, c.deleted, incoming);
        if (!x) continue;
        const { open } = conflictOfEdit(tree, applied, x.owner, x.fact, editTitle(tree.lang, x.who, x.what, x.text, x.removed), [
          { ...(x.source ? { source: x.source } : {}), value: truncateText(x.text, 400), note: `the research: ${c.deleted.ref}`, text: truncateText(x.text, 400) },
          { source: source.id, value: "", note: "the user's edit", text: x.removed },
        ], undefined, undefined, undefined, c.deleted);
        askAlong(tree, applied, c.along);
        if (open) asked.push(open);
        // an edit of the fact sent before and waiting still: the last the person meant is that it goes — one question of
        // it, never two whose answers undo each other (1223 I4)
        if (c.kind === "fact.gone" && c.deleted.ref)
          for (const y of tree.list<Conflict>("conflict"))
            if (y.state === "open" && !y.retracted && !y.gone && y.edit?.event === c.deleted.ref) {
              update<Conflict>(tree, y.id, "conflict", (o) => ({ ...o, state: "resolved", resolution: ui(tree.lang, "ui.conflict.deletedSince") }), { op: "conflict.resolve", summary: `${y.id} resolved: the fact deleted in the Strom app since`, reason });
              applied.push({ do: "conflict.close", id: y.id });
            }
        continue;
      }
      if (c.deleted && c.deleted.what !== "person" && c.kind !== "fact.gone" && (c.action === "remove" || c.action === "correct")) {
        // (with someone who stayed after all — the focus of a research, another's value of them — their marriage stays)
        if (c.goneWith && !tree.get<Person>(c.goneWith)?.retracted) continue;
        applied.push(...takeAway(tree, c.deleted, `${phrase(tree.lang, "archive.removed")}: ${reason}`));
        continue;
      }
      switch (c.kind) {
        case "fact.new":
        case "fact.differs":
        case "fact.changed": {
          if (!owner || !c.fact) break;
          // a fact deleted before and put back in the app: the research's own again
          if (c.restores) {
            for (const [id, status] of Object.entries(c.restores)) {
              const e = eventById(tree, id);
              if (!e?.retracted) continue;
              applied.push({ do: "event.back", id, before: JSON.stringify({ status: e.status, retracted: e.retracted }) });
              restoreEvent(tree, id, status, reason);
            }
            const e = c.replaces ? eventById(tree, c.replaces) : undefined;
            if (e && !e.retracted) {
              retractEvent(tree, e.id, `${Object.keys(c.restores).join(", ")} back: ${reason}`);
              applied.push({ do: "event.retract", id: e.id, before: e.status });
            }
            break;
          }
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          const theirs = personCites(c.fact, owner);
          if (c.kind === "fact.new" || !mine || (c.action === "add" && !mine)) {
            // a fact the app marks of an import cites that import's source, any other the day's (or the sources the user gave)
            const citations = c.fact.mark ? [...citeFrom(c.fact.mark, c.fact.kind), ...theirs] : theirs.length ? theirs : [cite(c.fact.kind)];
            const gr = graded(citations, c.fact);
            const note = newNote(c.fact, gr ? gradeNote(gr) : undefined);
            const { event } = addEvent(tree, owner, { ...fields(c.fact), status: gr ? gr.grade.status : citations.some((x) => reading(x.source)) ? "probable" : "lead", ...(note ? { note } : {}), citations: mainFrom(citations, c.fact), origin: originFrom(c.fact.mark, "fact") });
            applied.push({ do: "event.add", id: event.id });
            if (c.fact.roleAt?.at && !event.roleAt?.at) roleLater.push({ event: event.id, roleAt: c.fact.roleAt });
            // confirmed against the scan in the app (spec 065): the person's word, with its day — an agent's sync never says it
            if (c.fact.confirmed !== undefined && person) confirmFact(event.id, true, c.fact.confirmed);
            toVerify(owner, citations);
            toCheck(owner, gr);
          } else if (c.cased?.length && (c.action === "correct" || c.action === "user")) {
            // the case alone of its place or value the user changed (K1215): only the text — its ID, citations, status and
            // origin kept; not the person's sync: proposed as another change of a value of the user's or an import's
            const change = Object.fromEntries(c.cased.map((k) => [k, c.fact![k] ?? ""])) as Partial<Record<FactPart, string>>;
            if (!factChanges(mine, change).length || proposedFact(c, mine, change)) break;
            editEvent(tree, mine.id, change, `corrected in ${reason}`);
            applied.push({ do: "event.edit", id: mine.id, before: { kind: mine.kind, ...(mine.date ? { date: mine.date } : {}), ...(mine.place ? { place: mine.place } : {}), ...(mine.value ? { value: mine.value } : {}), prior: { ...(mine.origin ? { origin: mine.origin } : {}), ...(mine.was ? { was: mine.was } : {}) } }, after: factNow(tree, mine) });
          } else if (c.action === "refine") {
            // the record's fact stays as it is proven; what the user added to it cites their tree (or the sources they gave)
            const parts = [c.fact.date !== mine.date ? "DATE" : "", exact(c.fact.place) !== exact(mine.place) ? "PLAC" : "", exact(c.fact.value) !== exact(mine.value) ? "value" : ""].filter(Boolean);
            const change = { date: c.fact.date ?? mine.date ?? "", place: c.fact.place ?? mine.place ?? "", ...(c.fact.value ? { value: c.fact.value } : {}) };
            if (proposedFact(c, mine, change)) break;
            editEvent(tree, mine.id, { ...change, ...(person ? {} : { mark: (b: Event, n: Event) => researchChangedFact(tree, b, n, undefined) }) }, `added from ${reason}`);
            applied.push({ do: "event.edit", id: mine.id, before: { kind: mine.kind, ...(mine.date ? { date: mine.date } : {}), ...(mine.place ? { place: mine.place } : {}), ...(mine.value ? { value: mine.value } : {}), prior: { ...(mine.origin ? { origin: mine.origin } : {}), ...(mine.was ? { was: mine.was } : {}) } }, after: factNow(tree, mine) });
            // its details the file changes with it: written too, after it (an undo puts them back first)
            writeDetails(c, c.fact, mine, `added from ${reason}`);
            // the research's own citations come back with it: only a source the user gave it more speaks for the addition
            const given = theirs.filter((x) => !mine.citations.some((y) => y.source === x.source));
            const more = given.length ? given : [cite(`${c.fact.kind} ${parts.join(" ")}`)];
            if (!mine.citations.some((y) => more.some((x) => x.source === y.source && x.locator === y.locator))) {
              update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...e, citations: [...e.citations, ...more] } : e)) }), {
                op: "event.cite",
                summary: `${mine.id} cites ${more.map((x) => x.source).join(", ")}`,
              });
              applied.push({ do: "event.cite", id: mine.id, before: JSON.stringify({ sources: more.map((x) => x.source) }) });
            }
            toVerify(owner, given);
          } else if (c.action === "correct" || (c.kind === "fact.differs" && c.action === "pick" && !recordBacked(tree, mine))) {
            // a value the user took off goes (B-1); a fact that is its value (an occupation) goes with it
            if (bare(c.fact) ? proposedFact(c, mine, {}, true) : proposedFact(c, mine, correction(c.fact, c.off))) break;
            if (bare(c.fact)) {
              retractEvent(tree, mine.id, `corrected in ${reason}`);
              applied.push({ do: "event.retract", id: mine.id, before: mine.status });
              break;
            }
            editEvent(tree, mine.id, { date: c.fact.date ?? "", place: c.fact.place ?? "", ...(c.fact.value !== undefined ? { value: c.fact.value } : c.off?.includes("value") ? { value: "" } : {}), mark: markFact(c.fact) }, `corrected in ${reason}`);
            // cited: the sources the user gave it in the app, else the sync — a family tree that gave the old value (a file
            // taken in, an earlier send) says it no more: its citation goes, kept for an undo (found on Mac: "S0001:
            // kovář" in a conflict, the file saying mlynář)
            const said = c.fact.mark ? [...citeFrom(c.fact.mark, c.fact.kind), ...theirs] : theirs;
            const more = (said.length ? said : c.added ? [] : [cite(c.fact.kind)]).filter((x) => !mine.citations.some((y) => y.source === x.source));
            const ofSend = (id: string) => {
              const input = tree.get<Source>(id)?.input;
              return !!input && !!tree.get<SyncInput>(input)?.sync;
            };
            const stale = c.added ? mine.citations.filter((x) => ofSend(x.source)) : mine.citations.filter((x) => x.source !== source.id && !said.some((y) => y.source === x.source) && tree.get<Source>(x.source)?.kind === "family-tree");
            update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...e, citations: [...e.citations.filter((x) => !stale.some((y) => y.source === x.source && y.locator === x.locator)), ...more] } : e)) }), {
              op: "event.cite",
              summary: `${mine.id} cites ${more.map((x) => x.source).join(", ") || source.id}${stale.length ? `, no more ${stale.map((x) => x.source).join(", ")} (it gave the value before)` : ""}`,
            });
            if (stale.length) applied.push({ do: "event.uncite", id: mine.id, before: JSON.stringify(stale) });
            // (what it cites by this send goes with an undo of it)
            if (more.length) applied.push({ do: "event.cite", id: mine.id, before: JSON.stringify({ sources: more.map((x) => x.source) }) });
            toVerify(owner, theirs);
            const gr = graded(theirs, c.fact);
            lift(owner, eventById(tree, mine.id) ?? mine, gr);
            toCheck(owner, gr);
            applied.push({ do: "event.edit", id: mine.id, before: { kind: mine.kind, ...(mine.date ? { date: mine.date } : {}), ...(mine.place ? { place: mine.place } : {}), ...(mine.value ? { value: mine.value } : {}), prior: { ...(mine.origin ? { origin: mine.origin } : {}), ...(mine.was ? { was: mine.was } : {}) } }, after: factNow(tree, mine) });
            // its cause, age or house the file changes with it: written too, after it — an undo puts them back first
            // (found by the verification of 066 U3: the date written, the cause changed with it lost, at the person's own
            // sync too)
            writeDetails(c, c.fact, mine, `corrected in ${reason}`);
          } else if (c.action === "user") {
            // the record's fact withdrawn and the user's added: a change of it — not the person's sync: proposed
            if (bare(c.fact) ? proposedFact(c, mine, {}, true) : proposedFact(c, mine, correction(c.fact), false, true)) break;
            retractEvent(tree, mine.id, `the user's edit wins: ${reason}`);
            applied.push({ do: "event.retract", id: mine.id, before: mine.status });
            if (bare(c.fact)) break;
            // the user's word: no record makes it probable — unless it is their reading of one, which counts. The records
            // of the fact it replaces say that one's value, not theirs: they stay with it (B091); a source the user gave
            // it themselves goes with it
            const given = theirs.filter((x) => !mine.citations.some((y) => y.source === x.source));
            const citations = c.fact.mark ? [...citeFrom(c.fact.mark, c.fact.kind), ...given] : given.length ? given : [cite(c.fact.kind)];
            const gr = graded(citations, c.fact);
            const note = newNote(c.fact, gr ? gradeNote(gr) : undefined);
            // (a kind the app has as an event of its own of that name — a military service — is that kind still; an event of words and no name has them once)
            const kind = c.fact.kind === "EVEN" && mine.kind !== "EVEN" && namedKind(c.fact) === kindOf(mine.kind) ? { kind: mine.kind, label: mine.label } : !mine.label && wordsAreName(c.fact) ? { label: undefined } : {};
            const { event } = addEvent(tree, owner, { ...fields(c.fact), ...kind, ...unsaid(c.fact, mine, c.was, note), status: gr ? gr.grade.status : citations.some((x) => reading(x.source)) ? "probable" : "possible", citations: mainFrom(citations, c.fact), origin: originFrom(c.fact.mark, "fact") });
            // (in the place of which: put back in the app, that one is there again)
            applied.push({ do: "event.add", id: event.id, before: mine.id });
            if (shownFact(tree, incoming, owner, c.fact)) countsFirst(tree, owner, event.id);
            if (c.fact.roleAt?.at && !event.roleAt?.at) roleLater.push({ event: event.id, roleAt: c.fact.roleAt });
            toVerify(owner, citations);
            toCheck(owner, gr);
          } else {
            const title = editTitle(tree.lang, c.name ?? owner, eventName(c.fact.kind, tree.lang, c.fact.label), factWords(tree, incoming, mine), factWords(tree, incoming, c.fact));
            conflictOfEdit(tree, applied, owner, c.fact.kind, title, [
              { ...(mine.citations[0] ? { source: mine.citations[0].source } : {}), value: describe(mine), note: `the research: ${mine.id}`, text: factWords(tree, incoming, mine) },
              { source: source.id, value: claimValue(c.fact), note: "the user's edit", text: factWords(tree, incoming, c.fact) },
            ], { event: mine.id, ...(shownFact(tree, incoming, owner, c.fact) ? {} : { alt: true as const }), ...(c.fact.date ? { date: c.fact.date } : {}), ...(c.fact.place ? { place: c.fact.place } : {}), ...(c.fact.value ? { value: c.fact.value } : wordsNoted(mine) && c.off?.includes("value") ? { value: "" } : {}), ...(theirs.length ? { cites: theirs } : {}) });
          }
          break;
        }
        case "fact.detail": {
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !c.fact || !mine) break;
          // picked without the state it was given: a record's fact is not overwritten
          if (c.action === "conflict" || (c.action === "pick" && recordBacked(tree, mine))) {
            const title = editTitle(tree.lang, c.name ?? owner, eventName(c.fact.kind, tree.lang, c.fact.label), factWords(tree, incoming, mine), factWords(tree, incoming, c.fact));
            conflictOfEdit(tree, applied, owner, c.fact.kind, title, [
              { ...(mine.citations[0] ? { source: mine.citations[0].source } : {}), value: describe(mine), note: `the research: ${mine.id}`, text: factWords(tree, incoming, mine) },
              { source: source.id, value: describe(c.fact), note: "the user's edit", text: factWords(tree, incoming, c.fact) },
            ]);
            break;
          }
          const [fd, md] = [detailsOf(c.fact), detailsOf(mine)];
          const changed = Object.keys(fd).filter((d) => fd[d] !== md[d] && (!d.startsWith("ages:") || !!who(d.slice(5))));
          if (!changed.length) break;
          // not the person's sync: what a fact of the user's or an import's says already stays (nothing to propose it by)
          const overwrites = changed.some((d) => !!md[d]);
          const whose = overwrites ? verdict(mine.origin, FACT_PARTS, mine.citations) : undefined;
          if (whose) {
            kept(c, `${mine.id} is the ${whose.as === "user" ? "user's" : "imported family tree's"} fact: its ${changed.map((d) => (d.startsWith("ages:") ? "age" : d)).join(", ")} changed by anyone but the user is not written — tell the user`, { event: mine.id });
            break;
          }
          editEvent(tree, mine.id, detailEdit(Object.fromEntries(changed.map((d) => [d.startsWith("ages:") ? `ages:${who(d.slice(5))}` : d, fd[d]!]))), `${c.action === "add" ? "added from" : "corrected in"} ${reason}`);
          const set = Object.fromEntries(changed.map((d) => [d, fd[d]]));
          const cited = mine.citations.some((x) => x.source === source.id);
          update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id && !e.citations.some((x) => x.source === source.id) ? { ...e, citations: [...e.citations, cite(`${c.fact!.kind} ${Object.keys(set).join(" ")}`)] } : e)) }), {
            op: "event.cite",
            summary: `${mine.id} cites ${source.id}`,
          });
          if (!cited) applied.push({ do: "event.cite", id: mine.id, before: JSON.stringify({ sources: [source.id] }) });
          applied.push({ do: "event.detail", id: mine.id, before: JSON.stringify(Object.fromEntries(changed.map((d) => [d.startsWith("ages:") ? `ages:${who(d.slice(5))}` : d, md[d] ?? ""]))), after: detailsNow(tree, mine.id, changed.map((d) => (d.startsWith("ages:") ? `ages:${who(d.slice(5))}` : d))) });
          break;
        }
        case "fact.cite": {
          // the research's fact cites the sources the user gave it in the app; their reading of a record makes a lead probable
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !mine || mine.retracted) break;
          const add = citesOf(c.fact).filter((x) => !mine.citations.some((y) => y.source === x.source));
          if (!add.length) break;
          const up = (mine.status === "lead" || mine.status === "possible") && add.some((x) => reading(x.source));
          // a reading the person gave it: the research's fact as the readers read it (surer only, never less)
          const gr = graded(add, mine);
          const to = gr && surer(gr.grade.status, up ? "probable" : mine.status) ? gr.grade.status : up ? "probable" : undefined;
          // a source the user removed from it before, cited again in the app: the removal closed (spec 095 K3.2)
          const again = (e: Event): Event => add.reduce((x, a) => clearRemoved(x, a.source, `cited again by the user in the Strom app (${reason})`, now(), a.locator ?? ""), e);
          update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...again(e), citations: [...e.citations, ...add], ...(to ? { status: to } : {}) } : e)) }), {
            op: "event.cite",
            summary: `${mine.id} cites ${add.map((x) => x.source).join(", ")}${to && !up ? ` — ${to}: read ${gr!.reads.join(", ")}` : up ? " — probable on the user's reading" : ""} (${reason})`,
          });
          applied.push({ do: "event.cite", id: mine.id, before: JSON.stringify({ status: mine.status, sources: add.map((x) => x.source), ...(mine.uncited?.length ? { uncited: mine.uncited } : {}) }) });
          toVerify(owner, add);
          toCheck(owner, gr);
          break;
        }
        case "fact.main": {
          // the user's main citation of the research's fact chosen in the app, or cancelled (spec 095 K2.2): the person's
          // alone — the first citation of that source is the main one, every other is not
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !mine || mine.retracted || c.action === "report") break;
          if (!person) {
            kept(c, `${mine.id}: its main citation ${c.mainOff ? "cancelled" : "chosen"} by nobody but the user — tell the user`, { fact: mine.id });
            break;
          }
          const id = c.mainOff ? c.sourceId : c.source ? srcId(c.source) : c.sourceId;
          const at = id ? mine.citations.findIndex((x) => x.source === id) : -1;
          if (at < 0) {
            if (!c.mainOff) skipped.push({ n: c.n, kind: c.kind, why: `${mine.id} does not cite ${id ?? c.source}: its main citation is not written`, code: "main.notCarried", params: { fact: mine.id, source: id ?? appSource(c.source ?? "") } });
            break;
          }
          const was = mine.citations.filter((x) => x.main);
          if (c.mainOff ? !mine.citations[at]!.main : was.length === 1 && mine.citations[at]!.main) break;
          const next = mine.citations.map(({ main: _m, ...x }, i) => (!c.mainOff && i === at ? { ...x, main: { by: "user" as const, at: now() } } : x));
          update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...e, citations: next } : e)) }), {
            op: "event.main",
            summary: c.mainOff ? `${mine.id} has no main citation (${reason})` : `${mine.id} main citation ${id} (${reason})`,
          });
          applied.push({ do: "event.main", id: mine.id, before: JSON.stringify(was.map((x) => ({ source: x.source, locator: x.locator ?? null, main: x.main }))) });
          break;
        }
        case "fact.uncite": {
          // the citations of a source the user removed from the research's fact in the app (spec 095 K3.1): the person's
          // alone — those the fact had when the app was given it (a citation of it the research added since stays);
          // kept on the fact as removed by the user, so that no agent cites it there again on its own (K3.2, K3.3)
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !mine || mine.retracted || c.action === "report" || !c.sourceId) break;
          if (!person) {
            kept(c, `${mine.id}: ${c.sourceId} removed from it by nobody but the user — tell the user`, { fact: mine.id, source: c.sourceId });
            break;
          }
          const gone = mine.citations.filter((x) => x.source === c.sourceId && (!c.locators || c.locators.includes(x.locator ?? "")));
          if (!gone.length) break;
          const rest = mine.citations.filter((x) => !gone.includes(x));
          // a status the citations left no longer carry: as sure as they are
          let status = mine.status;
          for (const s of [mine.status, "probable", "lead"] as const) {
            try {
              checkStatus(tree, s, rest);
              status = s;
              break;
            } catch {
              // less sure
            }
          }
          const when = now();
          // marked with this sync's input, so that its undo takes the removal back (not the day's first send's)
          const sync = guard.input ?? source.input;
          const marks: UncitedEntry[] = gone.map((x) => ({ source: x.source, ...(x.locator ? { locator: x.locator } : {}), at: when, by: "user" as const, ...(sync ? { sync } : {}) }));
          update<Person | Family>(
            tree,
            owner,
            owner.startsWith("F") ? "family" : "person",
            (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...e, citations: rest, status, uncited: [...(e.uncited ?? []), ...marks] } : e)) }),
            { op: "event.cite", summary: `${mine.id} cites no more ${c.sourceId}: removed by the user in the Strom app${status !== mine.status ? ` — ${status}` : ""} (${reason})` },
          );
          applied.push({ do: "event.uncite", id: mine.id, before: JSON.stringify({ citations: gone, status: mine.status, removed: true }) });
          break;
        }
        case "fact.note": {
          // the user's note of the research's fact: added, or the note corrected — the earlier one kept in its history
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !mine || mine.retracted || (!c.text && !c.gone) || (mine.note ?? "") !== (c.noteWas ?? "")) break;
          // not the person's sync: the note of a fact of the user's or an import's is changed by nobody but the user
          const whose = mine.note ? verdict(factOrigin(mine), FACT_PARTS, mine.citations) : undefined;
          if (whose) {
            kept(c, `${mine.id} is the ${whose.as === "user" ? "user's" : "imported family tree's"} fact: its note is changed by nobody but the user — tell the user`, { event: mine.id });
            break;
          }
          const text = (c.text ?? "").normalize("NFC");
          const at = now();
          // taken off in the app (spec 195 K4.1): its text before kept in its history all the same
          const why = c.gone ? `${phrase(tree.lang, "archive.removed")}: ${reason}` : `the user's edit in the Strom app: ${reason}`;
          const edits = mine.note ? [...(mine.noteEdits ?? []), { text: mine.note, at, by: tree.actor, reason: why }] : mine.noteEdits;
          update<Person | Family>(
            tree,
            owner,
            owner.startsWith("F") ? "family" : "person",
            (o) => ({
              ...o,
              events: o.events.map((e) => {
                if (e.id !== mine.id) return e;
                const { note: _n, ...rest } = e;
                return { ...rest, ...(text ? { note: text } : {}), ...(edits?.length ? { noteEdits: edits } : {}) } as Event;
              }),
            }),
            { op: mine.note ? "note.edit" : "note.add", summary: `${mine.id} note ${!text ? "taken off" : mine.note ? "corrected" : "added"}: the user's edit (${reason})`, reason: c.gone ? why : reason },
          );
          applied.push({ do: "event.note", id: mine.id, before: JSON.stringify({ note: mine.note ?? null, now: text, edits: mine.noteEdits?.length ?? 0 }) });
          break;
        }
        case "fact.part.note": {
          // only the beginning of the research's note: the person asked whether it is taken, nothing written
          if (asksPerson(c)) {
            const ask = shorterOf(c);
            const t = ask ? askShorterNote(tree, ask, guard.input ?? source.input ?? source.id) : undefined;
            if (t) applied.push({ do: "task.add", id: t.id });
            break;
          }
          // the note of someone the record names at the research's fact, as the user wrote it in the app
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !mine || mine.retracted || !c.part || (!c.part.note && !c.gone) || !c.wasPart) break;
          const before = mine.participants ?? [];
          const w = c.wasPart;
          const at = before.findIndex((x) => x.role === w.role && (w.person ? x.person === w.person : !x.person && nameKey(x.name ?? "") === nameKey(w.name ?? "")) && noteLine(x.note ?? "") === noteLine(w.note ?? ""));
          if (at < 0) break;
          const whose = w.note ? verdict(factOrigin(mine), FACT_PARTS, mine.citations) : undefined;
          if (whose) {
            kept(c, `${mine.id} is the ${whose.as === "user" ? "user's" : "imported family tree's"} fact: who it names is changed by nobody but the user — tell the user`, { event: mine.id });
            break;
          }
          const note = c.part.note?.normalize("NFC");
          // taken off in the app (spec 195 K4.1): the note as it was in the operation's summary (strom history)
          const off = (x: Participant): Participant => {
            const { note: _n, ...rest } = x;
            return note ? { ...rest, note } : rest;
          };
          update<Person | Family>(
            tree,
            owner,
            owner.startsWith("F") ? "family" : "person",
            (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? ({ ...e, participants: before.map((x, i) => (i === at ? off(x) : x)) } as Event) : e)) }),
            note
              ? { op: "event.edit", summary: `${mine.id} ${mine.kind} participants: ~${partText(c.part, incoming)} (${w.note ? "the note corrected" : "a note added"})`, reason: `${w.note ? "corrected in" : "added from"} ${reason}` }
              : { op: "event.edit", summary: `${mine.id} ${mine.kind} participants: ~${partText(c.part, incoming)} (the note "${truncateText(w.note ?? "", 80)}" taken off)`, reason: `${phrase(tree.lang, "archive.removed")}: ${reason}` },
          );
          applied.push({ do: "event.parts", id: mine.id, before: JSON.stringify(before) });
          break;
        }
        case "fact.part": {
          // who the record names at the research's fact: one more added, a role corrected, a record's word a conflict
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!owner || !mine || mine.retracted) break;
          const before = mine.participants ?? [];
          const at = c.wasPart ? before.findIndex((x) => x.role === c.wasPart!.role && (c.wasPart!.person ? x.person === c.wasPart!.person : !x.person && nameKey(x.name ?? "") === nameKey(c.wasPart!.name ?? ""))) : -1;
          const kindOfRec = owner.startsWith("F") ? "family" : "person";
          if (c.action === "conflict") {
            const title = editTitle(tree.lang, c.name ?? owner, eventName(mine.kind, tree.lang, mine.label), partWords(c.wasPart!, incoming, tree.lang), partWords(c.part!, incoming, tree.lang));
            conflictOfEdit(tree, applied, owner, mine.kind, title, [
              { ...(mine.citations[0] ? { source: mine.citations[0].source } : {}), value: `${c.wasPart!.role} ${c.wasPart!.name ?? c.wasPart!.person ?? "?"}`, note: `the research: ${mine.id}`, text: partWords(c.wasPart!, incoming, tree.lang) },
              { source: source.id, value: partText(c.part!, incoming), note: "the user's edit", text: partWords(c.part!, incoming, tree.lang) },
            ]);
            break;
          }
          // not the person's sync: who a fact of the user's or an import's names stays (one more is added)
          const whose = c.action !== "add" && at >= 0 ? verdict(mine.origin, FACT_PARTS, mine.citations) : undefined;
          if (whose) {
            kept(c, `${mine.id} is the ${whose.as === "user" ? "user's" : "imported family tree's"} fact: who it names is taken off or changed by nobody but the user — tell the user`, { event: mine.id });
            break;
          }
          let next: Participant[];
          if (c.action === "remove") next = at < 0 ? before : before.filter((_, i) => i !== at);
          else if (c.action === "add") {
            const p = c.part ? participant(c.part) : undefined;
            if (!p) break;
            // a name the user linked to a person of the tree: that participant is the person now
            if (at >= 0 && p.person) next = before.map((x, i) => (i === at ? { ...x, person: p.person! } : x));
            else if (before.some((x) => x.role === p.role && (p.person ? x.person === p.person : !x.person && nameKey(x.name ?? "") === nameKey(p.name ?? "")))) break;
            else next = [...before, p];
          } else next = at < 0 ? before : before.map((x, i) => (i === at ? { ...x, role: c.part!.role, ...(c.part!.note ? { note: c.part!.note } : {}) } : x));
          if (JSON.stringify(next) === JSON.stringify(before)) break;
          const why = c.action === "remove" ? `${phrase(tree.lang, "archive.removed")}: ${reason}` : `${c.action === "add" ? "added from" : "corrected in"} ${reason}`;
          // where it came from: the sync, cited at the fact (a removal cites nothing)
          const cites = c.action !== "remove" && !mine.citations.some((x) => x.source === source.id);
          update<Person | Family>(
            tree,
            owner,
            kindOfRec,
            (o) => ({
              ...o,
              events: o.events.map((e) => {
                if (e.id !== mine.id) return e;
                const { participants: _p, ...rest } = e;
                return { ...rest, ...(next.length ? { participants: next } : {}), ...(cites ? { citations: [...e.citations, cite(`${mine.kind} ${(c.part ?? c.wasPart)!.role}`)] } : {}) } as Event;
              }),
            }),
            { op: "event.edit", summary: `${mine.id} ${mine.kind} participants: ${c.action === "remove" ? "−" : c.action === "add" ? "+" : "~"}${partText((c.part ?? c.wasPart)!, incoming)}`, reason: why },
          );
          applied.push({ do: "event.parts", id: mine.id, before: JSON.stringify(before) });
          if (cites) applied.push({ do: "event.cite", id: mine.id, before: JSON.stringify({ sources: [source.id] }) });
          break;
        }
        case "person.cite":
        case "family.cite": {
          // the sources of a person (their names cite them) or of a family (its marriage, else the family itself)
          if (!owner || !c.cites?.length) break;
          // one the person's word took off, put back in the app: as it was, where it was (a name gone meanwhile: as a new one)
          const was = c.question ? tree.get<Conflict>(c.question)?.gone : undefined;
          if (was?.back) {
            undoSteps(tree, (JSON.parse(was.back) as Applied[]).filter((a) => a.do === "own.uncite"), reason);
            const now = tree.get<Person | Family>(owner);
            if (now && ownCites(now).some((x) => x.source === was.text)) {
              applied.push({ do: c.kind === "person.cite" ? "name.cite" : "family.cite", id: owner, before: JSON.stringify({ sources: [was.text] }) });
              break;
            }
          }
          const add = citesOf({ kind: "", cites: c.cites });
          if (!add.length) break;
          if (c.kind === "person.cite") {
            update<Person>(tree, owner, "person", (p) => ({ ...p, names: p.names.map((n, i) => (i === 0 ? { ...n, citations: [...(n.citations ?? []), ...add.filter((x) => !(n.citations ?? []).some((y) => y.source === x.source))] } : n)) }), {
              op: "name.cite",
              summary: `${owner} cites ${add.map((x) => x.source).join(", ")} (${reason})`,
            });
            applied.push({ do: "name.cite", id: owner, before: JSON.stringify({ sources: add.map((x) => x.source) }) });
          } else {
            const fam = tree.get<Family>(owner);
            if (!fam) break;
            const marr = fam.events.find((e) => !e.retracted && e.kind === "MARR");
            if (marr) {
              const more = add.filter((x) => !marr.citations.some((y) => y.source === x.source));
              if (!more.length) break;
              const up = (marr.status === "lead" || marr.status === "possible") && more.some((x) => reading(x.source));
              update<Family>(tree, fam.id, "family", (f) => ({ ...f, events: f.events.map((e) => (e.id === marr.id ? { ...e, citations: [...e.citations, ...more], ...(up ? { status: "probable" as const } : {}) } : e)) }), {
                op: "event.cite",
                summary: `${marr.id} cites ${more.map((x) => x.source).join(", ")}${up ? " — probable on the user's reading" : ""} (${reason})`,
              });
              applied.push({ do: "event.cite", id: marr.id, before: JSON.stringify({ status: marr.status, sources: more.map((x) => x.source) }) });
            } else {
              update<Family>(tree, fam.id, "family", (f) => ({ ...f, citations: [...(f.citations ?? []), ...add.filter((x) => !(f.citations ?? []).some((y) => y.source === x.source))] }), {
                op: "family.cite",
                summary: `${fam.id} cites ${add.map((x) => x.source).join(", ")} (${reason})`,
              });
              applied.push({ do: "family.cite", id: fam.id, before: JSON.stringify({ sources: add.map((x) => x.source) }) });
            }
          }
          toVerify(owner, add);
          break;
        }
        case "fact.share": {
          // the Strom app's mark of the research's fact (spec 085): one it lacks added; changed or taken off in the app
          // (an app that decides who shares an event) the person's word alone
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          const which = c.shared;
          if (!mine || mine.retracted || !which || !c.fact) break;
          const owns = ownerOf(tree, mine.id);
          if (!owns || (which === "share" && owns.type !== "person")) break;
          if (c.action !== "add" && !person) {
            kept(c, `${mine.id}: ${which === "share" ? "the event it shares with others" : "its role at another's event"} changed in the Strom app by nobody but the user — tell the user`, { event: mine.id });
            break;
          }
          const value = which === "share" ? c.fact.share : c.fact.roleAt ? roleAtOf(c.fact.roleAt) : undefined;
          if (JSON.stringify(value ?? null) === JSON.stringify(mine[which] ?? null)) break;
          update<Person | Family>(
            tree,
            owns.id,
            owns.type,
            (o) => ({
              ...o,
              events: o.events.map((e) => {
                if (e.id !== mine.id) return e;
                const { [which]: _w, ...rest } = e;
                return { ...rest, ...(value ? { [which]: value } : {}) } as Event;
              }),
            }),
            {
              op: "event.edit",
              summary: `${mine.id} ${mine.kind} ${which === "share" ? "shared event" : "role at"}: ${value ? (which === "share" ? (value as EventShare).id : (value as NonNullable<Event["roleAt"]>).role) : "−"} (${reason})`,
              reason: `${c.action === "add" ? "added from" : "the user's edit:"} ${reason}`,
            },
          );
          applied.push({ do: "event.share", id: mine.id, before: JSON.stringify({ mark: which, was: mine[which] ?? null }) });
          break;
        }
        case "name.confirm": {
          // the user's confirmation of the name of their identity given or taken back in the app (spec 066 P5): the person's alone
          const mine = c.person ? tree.get<Person>(c.person) : undefined;
          if (!mine || mine.type !== "person" || mine.retracted || mine.mergedInto || !c.confirm) break;
          if (!person) {
            kept(c, `the name of ${mine.id} ${c.confirm.on ? "confirmed" : "its confirmation taken back"} against the scan by nobody but the user — tell the user`, { person: mine.id });
            break;
          }
          // as strom verify confirm P….N: the tasks of verification it leaves kept as they were, for an undo
          const was = primaryName(mine).confirmed;
          const eid = nameEid(mine);
          const tasks = tree.list<Task>("task").filter((t) => !t.retracted && t.where?.includes(eid));
          const r = verifyConfirm(tree, eid, c.confirm.on, { day: c.confirm.day, reason: `from ${reason}` });
          if (r.same) break;
          const touched = new Set([...r.left, ...r.dropped]);
          applied.push({ do: "name.confirm", id: mine.id, before: JSON.stringify({ confirmed: was ?? null, tasks: tasks.filter((t) => touched.has(t.id)) }) });
          break;
        }
        case "fact.confirm": {
          // the user's confirmation against the scan given or taken back in the app (spec 065): the person's alone
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (!mine || mine.retracted || !c.confirm) break;
          if (!person) {
            kept(c, `${mine.id} ${c.confirm.on ? "confirmed" : "its confirmation taken back"} against the scan by nobody but the user — tell the user`, { fact: mine.id });
            break;
          }
          confirmFact(mine.id, c.confirm.on, c.confirm.day);
          break;
        }
        case "origin.import": {
          // a value an earlier send wrote as the person's own, the import's as this send marks it (1127): its origin
          // the import's (the parts the mark names; the rest the user's), the import's source cited first where it is
          // not yet (the send's citation stays) — the value and its status as they are. The person's sync alone; where
          // the value is no longer as planned (the person's own, nothing kept, unconfirmed), nothing
          const imp = c.imported;
          if (!person || !imp) break;
          const plain = (o: ValueOrigin<string> | undefined) => !!o && o.by === "user" && Object.keys(o).length === 1;
          const done = (id: string, what: "fact" | "name" | "sex", ref: string, before: { origin: unknown; citations: unknown }, after: { origin: unknown; citations: unknown }) =>
            applied.push({ do: "origin.import", id, before: JSON.stringify({ what, ref, ...before }), after: JSON.stringify(after) });
          if (imp.what === "fact") {
            const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
            const owns = mine ? ownerOf(tree, mine.id) : undefined;
            if (!mine || !owns || mine.retracted || mine.confirmed || mine.was || !plain(mine.origin)) break;
            const s = importSource(imp.mark.key);
            if (!s) break;
            const origin = originOfMark<FactPart>(imp.mark, s, "fact");
            const citations = !importsDeleted.has(s) && !mine.citations.some((x) => x.source === s) ? [{ source: s, locator: c.fact?.kind ?? mine.kind }, ...mine.citations] : mine.citations;
            update<Person | Family>(tree, owns.id, owns.type, (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...e, origin, citations } : e)) }) as Person | Family, {
              op: "event.edit",
              summary: `${mine.id} ${mine.kind} of the family tree ${s}, not the user's edit (${reason})`,
              reason: `marked of import ${imp.mark.key} in ${reason}`,
            });
            done(mine.id, "fact", factRef(mine), { origin: mine.origin, citations: mine.citations }, { origin, citations });
            break;
          }
          const p = c.person ? tree.get<Person>(c.person) : undefined;
          if (!p || p.type !== "person" || p.retracted || p.mergedInto || !c.text) break;
          if (imp.what === "name") {
            const at = p.names.findIndex((m) => nameKey(gedcomName(m)) === nameKey(c.text!));
            const n = p.names[at];
            if (!n || n.confirmed || n.was || !plain(n.origin)) break;
            const s = importSource(imp.mark.key);
            if (!s) break;
            const origin = originOfMark<"given" | "surname">(imp.mark, s, "name");
            const had = n.citations ?? [];
            const citations = !importsDeleted.has(s) && !had.some((x) => x.source === s) ? [{ source: s, locator: "name" }, ...had] : had;
            update<Person>(tree, p.id, "person", (x) => ({ ...x, names: x.names.map((m, i) => (i === at ? { ...m, origin, ...(citations.length ? { citations } : {}) } : m)) }), {
              op: "person.edit",
              summary: `${p.id} name ${gedcomName(n)} of the family tree ${s}, not the user's edit (${reason})`,
              reason: `marked of import ${imp.mark.key} in ${reason}`,
            });
            done(p.id, "name", nameRef(p, at), { origin: n.origin, citations: n.citations ?? null }, { origin, citations });
            break;
          }
          if (p.sex !== c.text || p.sexWas || !plain(p.sexOrigin)) break;
          const s = importSource(imp.mark.key);
          if (!s) break;
          const origin = originOfMark<never>(imp.mark, s, "sex");
          update<Person>(tree, p.id, "person", (x) => ({ ...x, sexOrigin: origin }), { op: "person.edit", summary: `${p.id} sex of the family tree ${s}, not the user's edit (${reason})`, reason: `marked of import ${imp.mark.key} in ${reason}` });
          done(p.id, "sex", sexRef(p), { origin: p.sexOrigin, citations: null }, { origin, citations: null });
          break;
        }
        case "source.changed":
        case "source.verified": {
          // the app's own source: the user corrects their reading, or says it is verified — a reading that counts
          const s = c.sourceId ? tree.get<Source>(c.sourceId) : undefined;
          const inc = c.source ? incoming.sources?.get(c.source) : undefined;
          if (!s || !inc) break;
          // a sync no person runs (an agent's) neither changes the user's reading nor makes one: what the app says the
          // user read or verified is theirs to say (spec 066 N1); the research's own words of a source it may correct
          if (!tree.personWrites && (c.kind === "source.verified" || s.app?.read || userReading(s))) {
            kept(c, `${s.id} is the user's reading: ${c.kind === "source.verified" ? "verified" : "changed"} by nobody but the user — tell the user`, { source: s.id });
            break;
          }
          const before = JSON.stringify({ transcript: s.transcript ?? null, locator: s.locator ?? null, app: s.app ?? null, folio: s.folio ?? null, image: s.image ?? null, callNumber: s.callNumber ?? null });
          const read = tree.personWrites && (c.kind === "source.verified" || evidence || !!s.app?.read);
          // what the user edited (a change of before 1.31 names none: its words and page); an app that sends the PAGE
          // whole (no fields of its own) gives the whole location in it: its folio and image are in the new locator
          const edits = (f: SourceEdit) => c.kind === "source.changed" && !!inc[f] && (!c.fields || c.fields.includes(f));
          const whole = edits("page") && !inc.structured;
          // a field the user removed in the app (spec 075, B): gone here too, its value in the history (undone with the sync)
          const removed = new Set(c.kind === "source.changed" ? (c.removed ?? []).filter((r) => s[r.field]?.trim() === r.was).map((r) => r.field) : []);
          update<Source>(
            tree,
            s.id,
            "source",
            ({ folio, image, ...x }) => {
              const y: Source = {
                ...x,
                ...(!whole && folio ? { folio } : {}),
                ...(!whole && image ? { image } : {}),
                ...(edits("text") ? { transcript: inc.text } : {}),
                ...(edits("page") ? { locator: inc.page } : {}),
                ...(edits("folio") ? { folio: inc.folio } : {}),
                ...(edits("image") ? { image: inc.image } : {}),
                ...(edits("callNumber") ? { callNumber: inc.callNumber } : {}),
                app: { ...x.app, read, ...((tree.personWrites && c.kind === "source.verified") || x.app?.verified ? { verified: true } : {}) },
              };
              for (const f of removed) delete y[f];
              return y;
            },
            { op: "source.sync", summary: `${s.id} ${c.kind === "source.verified" ? "transcript verified by the user" : "the user's reading corrected"}${removed.size ? ` (removed: ${[...removed].join(", ")})` : ""} (${reason})` },
          );
          applied.push({ do: "source.edit", id: s.id, before });
          raise(s.id);
          break;
        }
        case "source.title": {
          // renamed in the app: the research's title corrected (the user's word wins), else kept beside it
          const s = c.sourceId ? tree.get<Source>(c.sourceId) : undefined;
          const title = c.text?.replace(/\s+/g, " ").trim();
          if (!s || !title) break;
          if (c.action === "add") {
            // (whole: a title longer than one note is kept as several, never refused for its length)
            for (const part of noteParts(`${phrase(tree.lang, "sync.title.note", { source: source.id })} ${title}`)) applied.push({ do: "note.add", id: s.id, before: addNote(tree, s.id, part).at });
            break;
          }
          const before = JSON.stringify({ transcript: s.transcript ?? null, locator: s.locator ?? null, app: s.app ?? null, title: s.title });
          update<Source>(tree, s.id, "source", (x) => ({ ...x, title }), {
            op: "source.sync",
            summary: `${s.id} renamed "${s.title}" → "${title}" (${c.action === "user" ? "the user's edit wins: " : ""}${reason})`,
          });
          applied.push({ do: "source.edit", id: s.id, before });
          break;
        }
        case "source.author":
        case "source.archive": {
          // the author or the archive the user edited or took off in the app (spec 195 K5.2): the research's value
          // before in its history (sync undo puts it back)
          const s = c.sourceId ? tree.get<Source>(c.sourceId) : undefined;
          const value = c.text?.replace(/\s+/g, " ").trim();
          if (!s || (!value && !c.gone)) break;
          const author = c.kind === "source.author";
          const before = JSON.stringify({ transcript: s.transcript ?? null, locator: s.locator ?? null, app: s.app ?? null, title: s.title, ...(author ? { author: s.author ?? null } : { repository: s.repository ?? null }) });
          const field = author ? "author" : "archive";
          const repository = !author && value ? repositoryFor(tree, value, applied) : undefined;
          update<Source>(
            tree,
            s.id,
            "source",
            ({ author: a, repository: r, ...x }) =>
              ({ ...x, ...(author ? (value ? { author: value } : {}) : a ? { author: a } : {}), ...(!author ? (repository ? { repository } : {}) : r ? { repository: r } : {}) }) as Source,
            {
              op: "source.sync",
              summary: `${s.id} ${field} ${c.gone ? `"${c.wasTitle ?? ""}" taken off (${phrase(tree.lang, "archive.removed")})` : `"${c.wasTitle ?? ""}" → "${value}"`} (${c.action === "user" ? "the user's edit wins: " : ""}${reason})`,
            },
          );
          applied.push({ do: "source.edit", id: s.id, before });
          break;
        }
        case "source.note": {
          // a note of the source the user wrote, wrote over or took off in the app: the research's before in its
          // history (sync undo puts it back) — only while it is still the one the plan saw
          const s = c.sourceId ? tree.get<Source>(c.sourceId) : undefined;
          if (!s || !c.text) break;
          if (!c.note) {
            const back = noteBack(tree, s.id, c.text, reason);
            applied.push(back ?? { do: "note.add", id: s.id, before: addNote(tree, s.id, c.text, { tree: true }).at });
            break;
          }
          const i = s.notes.findIndex((n) => n.at === c.note!.at && noteWhole(n) === c.note!.was);
          if (i < 0) break;
          const note = s.notes[i]!;
          if (c.gone) {
            retractNote(tree, s.id, i + 1, `${phrase(tree.lang, "archive.removed")}: ${reason}`);
            applied.push({ do: "note.gone", id: s.id, before: JSON.stringify(note) });
            break;
          }
          const { whole: _whole, ...kept } = note;
          const next: Note = { ...kept, ...treeNoteText(c.text), edits: [...(note.edits ?? []), { text: noteWhole(note), at: now(), by: "user", reason }] };
          update<Source>(tree, s.id, "source", (x) => ({ ...x, notes: x.notes.map((n, k) => (k === i ? next : n)) }), {
            op: "note.edit",
            summary: `${s.id} note "${truncateText(noteWhole(note), 50)}" → "${truncateText(noteWhole(next), 50)}": the user's edit${c.action === "user" ? " wins" : ""} (${reason})`,
            reason,
          });
          applied.push({ do: "note.back", id: s.id, before: JSON.stringify({ was: note, now: noteWhole(next) }) });
          break;
        }
        case "source.reading": {
          // a record the research read: the user's reading is kept beside it, the research reads it again
          const s = c.sourceId ? tree.get<Source>(c.sourceId) : undefined;
          const inc = c.source ? incoming.sources?.get(c.source) : undefined;
          if (!s || !inc) break;
          const lang = tree.lang;
          // (whole: a transcript longer than one note is kept as several, never left out for its length)
          const said = noteParts(
            [
              phrase(lang, "sync.reading.note", { source: source.id }),
              inc.page ? `${phrase(lang, "sync.reading.page")}: ${inc.page}` : "",
              ...(["folio", "image", "callNumber"] as const).map((f) => (inc[f] && (!c.fields || c.fields.includes(f)) ? `${phrase(lang, `sync.reading.${f}`)}: ${inc[f]}` : "")),
              ...(c.removed ?? []).map((r) => removedLine(lang, r)),
              inc.text ? `${phrase(lang, "sync.reading.text")}:\n${inc.text}` : "",
            ]
              .filter(Boolean)
              .join("\n"),
          );
          for (const part of said) applied.push({ do: "note.add", id: s.id, before: addNote(tree, s.id, part).at });
          for (const o of [...tree.list<Person>("person"), ...tree.list<Family>("family")])
            if (!o.retracted && (o.events.some((e) => !e.retracted && e.citations.some((x) => x.source === s.id)) || (o.type === "person" && o.names.some((m) => m.citations?.some((x) => x.source === s.id)))))
              for (const p of o.type === "family" ? o.partners : [o.id]) (verify.get(p) ?? verify.set(p, new Set()).get(p)!).add(s.id);
          break;
        }
        case "fact.gone": {
          // an archive: the fact the app no longer has is withdrawn with the reason
          const mine = c.was?.id ? eventById(tree, c.was.id) : undefined;
          if (c.action !== "remove" || !mine || mine.retracted) break;
          if (proposedFact(c, mine, {}, true)) break;
          retractEvent(tree, mine.id, `${phrase(tree.lang, "archive.removed")}: ${reason}`);
          applied.push({ do: "event.retract", id: mine.id, before: mine.status });
          break;
        }
        case "person.back": {
          // put back in the app by the window that knows of the removal: as they were, their family links with them
          const p = c.person ? removedOf(tree, c.person) : undefined;
          if (!p) break;
          update<Person>(tree, p.id, "person", ({ retracted: _r, ...x }) => x as Person, { op: "person.restore", summary: `${p.id} restored: ${reason}`, reason });
          applied.push({ do: "person.back", id: p.id, before: JSON.stringify(p.retracted) });
          break;
        }
        case "couple.back": {
          // put back in the app by the window that knows the couple was deleted: a couple again, the facts that went with
          // it the same ones as before
          const f = c.family ? tree.get<Family>(c.family) : undefined;
          if (!f || (!f.noCouple && !f.retracted && !Object.keys(c.restores ?? {}).length)) break;
          const before = {
            ...(f.noCouple ? { noCouple: true } : {}),
            ...(f.retracted ? { retracted: f.retracted } : {}),
            events: f.events.filter((e) => e.retracted && c.restores && e.id in c.restores).map((e) => ({ id: e.id, status: e.status, retracted: e.retracted })),
          };
          if (f.noCouple || f.retracted) update<Family>(tree, f.id, "family", (x) => coupledAgain(x, {}), { op: "family.edit", summary: `${f.id} the couple back: ${reason}`, reason });
          for (const e of before.events) restoreEvent(tree, e.id, c.restores![e.id]!, reason);
          applied.push({ do: "couple.back", id: f.id, before: JSON.stringify(before) });
          break;
        }
        // many people missing at once: kept with the send (SyncInput.sync.missing), answered by the person (core/missing.ts)
        case "people.missing":
          break;
        case "deletion.back": {
          // what the question asks about is in the app again: nothing to decide
          const x = c.question ? tree.get<Conflict>(c.question) : undefined;
          if (!x || x.state !== "open") break;
          update<Conflict>(tree, x.id, "conflict", (o) => ({ ...o, state: "resolved", resolution: ui(tree.lang, "ui.conflict.putBack") }), { op: "conflict.resolve", summary: `${x.id} resolved: put back in the Strom app`, reason });
          applied.push({ do: "conflict.close", id: x.id });
          break;
        }
        case "person.removed": {
          // removed (by an earlier send) and edited in this copy since: the edits are the removed person's now, whether
          // they come back the person's to decide (conflict resolve --take user puts them back)
          const p = c.person ? removedOf(tree, c.person) : undefined;
          if (!p) break;
          const name = gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim();
          const day = humanDay(p.retracted!.at, tree.lang);
          const ours = ui(tree.lang, "ui.conflict.removed.ours", { day, sync: c.removedBy ?? "—" });
          const theirs = ui(tree.lang, "ui.conflict.removed.theirs");
          const { open } = conflictOfEdit(tree, applied, p.id, "PERSON", editTitle(tree.lang, name, ui(tree.lang, "ui.conflict.removed"), ours, theirs), [
            { value: `removed${c.removedBy ? ` ${c.removedBy}` : ""}`, note: "the research: removed by an earlier send", text: ours },
            { source: source.id, value: "edited", note: "the user's edit", text: theirs },
          ]);
          if (open) asked.push(open);
          break;
        }
        case "person.gone": {
          if (c.action === "conflict") {
            // removed in an older copy, edited since in another: whether they go, the person's to decide (--take user removes them)
            const open = c.person ? askRemoval(tree, applied, { id: c.person, by: c.editedBy ?? "app", ...(c.along ? { along: c.along } : {}) }, source.id) : undefined;
            if (open) asked.push(open);
            break;
          }
          const p = c.action === "remove" && c.person ? resolve(tree, c.person) : undefined;
          if (!p) break;
          // not the person's sync: someone with a value of the user's or an import's stays (no proposal removes a person)
          if (!person && (p.names.some((n) => verdict(n.origin, NAME_PARTS, n.citations)) || (p.sex !== "U" && verdict(p.sexOrigin, [undefined], undefined)) || p.events.some((e) => !e.retracted && verdict(e.origin, FACT_PARTS, e.citations)))) {
            kept(c, `${p.id} has values of the user's or of an imported family tree: removed by nobody but the user — tell the user`, { person: p.id });
            break;
          }
          try {
            retractPerson(tree, p.id, `${phrase(tree.lang, "archive.removed")}: ${reason}`);
            applied.push({ do: "person.retract", id: p.id });
          } catch {
            // the focus of a research stays (it is reported)
          }
          break;
        }
        case "child.gone": {
          const fam = c.action === "remove" && c.family ? tree.get<Family>(c.family) : undefined;
          const link = fam?.children.find((x) => x.person === c.child);
          if (!fam || !link) break;
          applied.push(removeChild(tree, fam, link, `${phrase(tree.lang, "archive.removed")}: ${reason}`));
          break;
        }
        case "name.new": {
          if (!owner || !c.text) break;
          // a name of the research the file says is one after a marriage: of that kind now, citing the sync (undo: as it was)
          const had = c.married ? tree.get<Person>(owner)?.names.find((n) => sameWords(n, parseName(c.text!))) : undefined;
          // beside the name the person is shown by, always last: what the app shows does not move
          const mark = c.person ? incoming.persons.get(c.person)?.nameMarks?.[c.text] : undefined;
          // one the user took off before and put back: that very name again, no second one of it
          const again = had ? undefined : tree.get<Person>(owner)?.retractedNames?.find((n) => nameKey(gedcomName(n)) === nameKey(c.text!));
          if (again) {
            restoreName(tree, owner, gedcomName(again), reason, true);
            applied.push({ do: "name.back", id: owner, before: gedcomName(again) });
            break;
          }
          const { name } = addName(tree, owner, { name: c.text, citation: citeFrom(mark, "name")[0]!, other: true, origin: originFrom(mark, "name"), ...(c.married ? { kind: "married" } : {}) });
          if (had) applied.push({ do: "name.edit", id: owner, before: JSON.stringify({ name: had, now: exact(`${name.given}|${name.surname}`) }) });
          else applied.push({ do: "name.add", id: owner, before: exact(`${name.given}|${name.surname}`) });
          break;
        }
        case "name.now": {
          // the name after a marriage the user chose in the app as the one now (spec 010 K4.2): marked, the mark taken off
          // the one before; one the research lacks added of the married kind (citing the sync, as any name of the app)
          if (!owner || !c.text) break;
          const wanted = parseName(c.text);
          const find = (x: Person) => x.names.find((n) => sameWords(n, wanted)) ?? x.names.find((n) => n.kind === "married" && n !== primaryName(x) && exact(n.surname) === exact(wanted.surname));
          const p = tree.get<Person>(owner);
          if (!p) break;
          let target = find(p);
          if (target && (target === primaryName(p) || target.marriedNow)) break;
          if (!target) {
            const mark = c.person ? incoming.persons.get(c.person)?.nameMarks?.[c.text] : undefined;
            const { name } = addName(tree, owner, { name: c.text, citation: citeFrom(mark, "name")[0]!, other: true, origin: originFrom(mark, "name"), kind: "married" });
            applied.push({ do: "name.add", id: owner, before: exact(`${name.given}|${name.surname}`) });
            target = find(tree.get<Person>(owner)!);
            if (!target) break;
          }
          const key = (n: Name) => exact(`${n.given}|${n.surname}`);
          const [now, was] = [key(target), p.names.find((n) => n.marriedNow)];
          update<Person>(tree, owner, "person", (x) => ({ ...x, names: x.names.map((n) => (key(n) === now ? { ...n, kind: "married" as const, marriedNow: true as const } : n.marriedNow ? withoutNow(n) : n)) }), {
            op: "name.now",
            summary: `${owner} name after the marriage now ${gedcomName(target)}${was ? ` (was ${gedcomName(was)})` : ""}`,
            reason: `the user's edit: ${reason}`,
          });
          applied.push({ do: "name.now", id: owner, before: JSON.stringify({ now, ...(was ? { was: key(was) } : {}), ...(target.kind !== "married" ? { kind: target.kind ?? null } : {}) }) });
          break;
        }
        case "contact.email": {
          // the person's contact (spec 134 U11): the user's — an e-mail added, or one taken off in the app (by the
          // person's sync alone: never by anyone else's)
          const p = owner ? tree.get<Person>(owner) : undefined;
          const e = emailOf(c.text);
          if (!p || !e) break;
          const before = p.contact?.emails ?? [];
          if (c.action === "remove" && !person) {
            kept(c, `the e-mail ${e} of ${p.id} is the user's: taken off by nobody but the user — tell the user`, { person: p.id });
            break;
          }
          const next = c.action === "remove" ? before.filter((x) => x.toLowerCase() !== e.toLowerCase()) : joinEmails(before, [e]);
          if (sameEmails(next, before)) break;
          update<Person>(tree, p.id, "person", (x) => withEmails(x, next), {
            op: "person.edit",
            summary: `${p.id} e-mail ${e} ${c.action === "remove" ? "removed" : "added"}`,
            reason,
          });
          applied.push({ do: "contact.edit", id: p.id, before: JSON.stringify(before) });
          break;
        }
        case "marriage.order": {
          // the order of the person's marriages by hand (spec 152), the user's: set from the app's order (each family
          // by its partners — one this send made too —, each once), or the mark alone taken off ("by the dates": by
          // the person's sync alone, as an e-mail taken off)
          const p = owner ? tree.get<Person>(owner) : undefined;
          if (!p) break;
          const before = p.marriageOrder;
          let next: Person["marriageOrder"];
          if (c.action === "remove") {
            if (!before?.manual) break;
            if (!person) {
              kept(c, `the order of the marriages of ${p.id} is the user's: set back to the dates by nobody but the user — tell the user`, { person: p.id });
              break;
            }
            next = { families: before.families };
          } else {
            const mine = tree.list<Family>("family").filter((f) => !f.retracted && !f.mergedInto && f.partners.includes(p.id));
            const used = new Set<string>();
            for (const k of c.order ?? []) {
              const partners = k.split("+").map((x) => resolve(tree, who(x) ?? x)?.id ?? who(x) ?? x);
              const made = families.get(famKey(partners));
              const f = made && !used.has(made) ? made : mine.find((x) => !used.has(x.id) && famKey(x.partners) === famKey(partners))?.id;
              if (f) used.add(f);
            }
            if (used.size < 2) break;
            next = { families: [...used], manual: true };
          }
          if (JSON.stringify(next) === JSON.stringify(before)) break;
          update<Person>(tree, p.id, "person", (x) => ({ ...x, marriageOrder: next }), {
            op: "person.edit",
            summary: `${p.id} marriages ${next.manual ? `in the user's order ${next.families.join(", ")}` : "by the dates"}`,
            reason,
          });
          applied.push({ do: "person.order", id: p.id, before: JSON.stringify(before ?? null) });
          break;
        }
        case "name.gone": {
          // a name after a marriage taken off in the app that only the user's edits or other family trees gave: off,
          // where it stood kept for an undo (a record's stays: only said)
          const p = owner && c.action === "remove" && c.text ? tree.get<Person>(owner) : undefined;
          if (p && c.gone) {
            // another name taken off in the app (spec 195 K4.1): taken back with its history, a record's stays
            const n = p.names.find((x) => x.kind !== "married" && x !== primaryName(p) && nameKey(gedcomName(x)) === nameKey(c.text!) && !nameBacked(tree, x));
            if (!n) break;
            if (verdict(nameOrigin(p.id, n), NAME_PARTS, n.citations)) {
              kept(c, `the name ${gedcomName(n)} of ${p.id} is the user's or an imported family tree's: taken off by nobody but the user — tell the user`, { person: p.id });
              break;
            }
            retractName(tree, p.id, gedcomName(n), `${phrase(tree.lang, "archive.removed")}: ${reason}`);
            applied.push({ do: "name.retract", id: p.id, before: gedcomName(n) });
            break;
          }
          const at = p ? p.names.findIndex((n) => n.kind === "married" && n !== primaryName(p) && nameKey(gedcomName(n)) === nameKey(c.text!) && !nameBacked(tree, n)) : -1;
          if (!p || at < 0) break;
          const gone = p.names[at]!;
          // not the person's sync: a name of the user's or an import's stays (no proposal takes a name off)
          if (verdict(nameOrigin(p.id, gone), NAME_PARTS, gone.citations)) {
            kept(c, `the name ${gedcomName(gone)} of ${p.id} is the user's or an imported family tree's: taken off by nobody but the user — tell the user`, { person: p.id });
            break;
          }
          update<Person>(tree, p.id, "person", (x) => ({ ...x, names: x.names.filter((_, i) => i !== at) }), {
            op: "name.remove",
            summary: `${p.id} name ${gedcomName(gone)} removed: ${phrase(tree.lang, "archive.removed")}`,
            reason: `${phrase(tree.lang, "archive.removed")}: ${reason}`,
          });
          applied.push({ do: "name.drop", id: p.id, before: JSON.stringify({ name: gone, at }) });
          break;
        }
        case "name.changed": {
          if (!owner || !c.text) break;
          const p = tree.get<Person>(owner)!;
          const shown = primaryName(p);
          // the user's name — or the import's the app marks it with
          const mark = c.person ? incoming.persons.get(c.person)?.nameMarks?.[c.text] : undefined;
          // not the person's sync: the name the person is shown by, of the user's or an import's, changed only by a proposal
          if (c.action === "correct" || c.action === "user") {
            const wanted = parseName(c.text);
            const v = verdict(shown.origin, NAME_PARTS.filter((k) => shown[k] !== wanted[k]), shown.citations);
            if (v) {
              proposal(c, `the name of ${owner}`, v.why, proposeName(tree, p, { given: wanted.given, surname: wanted.surname }, v.as, { reason: proposedWhy }));
              break;
            }
          }
          const named = citeFrom(mark, "name")[0]!;
          if (c.action === "correct") {
            // no record gives it: corrected in place, citing the sync (undo puts the name back as it was)
            editPerson(tree, owner, {
              name: c.text,
              mark: (before, next) => {
                const out = changedPerson(tree, before, next, person ? "person" : "research");
                const i = before.names.indexOf(primaryName(before));
                const origin = originFrom<"given" | "surname">(mark, "name");
                return i >= 0 && out.names[i] && origin ? { ...out, names: out.names.map((n, j) => (j === i ? { ...n, origin } : n)) } : out;
              },
            }, `corrected in ${reason}`);
            const now1 = primaryName(tree.get<Person>(owner)!);
            applied.push({ do: "name.edit", id: owner, before: JSON.stringify({ name: shown, now: exact(`${now1.given}|${now1.surname}`) }) });
            // corrected again the same day: it cites the day's source already (found on Windows: written, said to be
            // left out, and an undo that did not put it back)
            if (!now1.citations?.some((x) => x.source === named.source && x.locator === "name")) addName(tree, owner, { name: c.text, citation: named });
          } else if (c.action === "user") {
            // the user's word wins: shown by the new name, the record's kept beside it
            const { name } = addName(tree, owner, { name: c.text, citation: named, first: true, origin: originFrom(mark, "name") });
            applied.push({ do: "name.primary", id: owner, before: JSON.stringify({ added: exact(`${name.given}|${name.surname}`), shown: exact(`${shown.given}|${shown.surname}`) }) });
          } else {
            // a record gives the name: the user decides; their name kept as another form meanwhile (sent again, it
            // asks nothing new)
            const title = editTitle(tree.lang, c.wasName ?? owner, ui(tree.lang, "ui.conflict.name"), (c.wasName ?? "").replace(/\//g, "").replace(/\s+/g, " ").trim() || "—", c.text.replace(/\//g, "").replace(/\s+/g, " ").trim());
            const { was } = conflictOfEdit(tree, applied, owner, "NAME", title, [
              { ...(shown.citations?.[0] ? { source: shown.citations[0].source } : {}), value: c.wasName ?? "", note: "the research: the name the person is shown by", text: (c.wasName ?? "").replace(/\//g, "").replace(/\s+/g, " ").trim() || "—" },
              { source: source.id, value: c.text, note: "the user's edit", text: c.text.replace(/\//g, "").replace(/\s+/g, " ").trim() },
            ]);
            // the user's name of the earlier send it replaces goes (found on Mac: "Anna Marie" stayed beside "Anna Marta")
            if (was) dropUsersName(tree, applied, owner, was, reason);
            const { name } = addName(tree, owner, { name: c.text, citation: named, other: true, origin: originFrom(mark, "name") });
            applied.push({ do: "name.add", id: owner, before: exact(`${name.given}|${name.surname}`) });
          }
          break;
        }
        case "name.shown": {
          // the name the user chose to show the person by (spec 024): marked, or the mark taken off
          if (!owner || !c.shown) break;
          const p = tree.get<Person>(owner)!;
          const target = nameOfView(p, c.shown.theirs);
          // both surnames (spec 192): of a name after a marriage beside a birth surname alone
          const both = !!target && c.shown.theirs.startsWith("both|");
          if (both && (target.kind !== "married" || !primaryName(p).surname.trim())) break;
          const was = p.names.find((n) => n.primary);
          const wasBoth = !!was?.both && was.kind === "married";
          if (target === undefined || (target === null ? !was : target.primary && !!target.both === both)) break;
          if (c.action === "conflict") {
            const who = gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim();
            const said = (n: Name | null | undefined, two: boolean) => (n ? formatName(shownWith(p, n, two)) : ui(tree.lang, "ui.conflict.primary.none"));
            conflictOfEdit(
              tree,
              applied,
              owner,
              "NAME",
              editTitle(tree.lang, who, ui(tree.lang, "ui.conflict.primary"), said(was, wasBoth), said(target, both)),
              [
                { value: markValue(was, wasBoth), note: "the research: the name it shows the person by", text: said(was, wasBoth) },
                { source: source.id, value: markValue(target, both), note: "the user's edit", text: said(target, both) },
              ],
              undefined,
              undefined,
              true,
            );
            break;
          }
          // not the person's sync: the person's choice of a name of the user's or an import's only proposed (as name primary)
          const as = person ? undefined : primaryVerdict(p, target ? p.names.indexOf(target) : undefined);
          if (as) {
            const x = proposePrimary(tree, p, target ? p.names.indexOf(target) : undefined, as, proposedWhy, both);
            if (!x.again) applied.push({ do: "conflict.add", id: x.conflict.id });
            proposed.push({ n: c.n, conflict: x.conflict.id, line: `the name ${owner} is shown by is the user's choice (${as === "user" ? "the user's name" : "a name of an imported family tree"}): proposed (${x.conflict.id}${x.again ? ", proposed already" : ""}), not changed — the user decides`, ...(x.again ? { again: true as const } : {}) });
            break;
          }
          markPrimaryName(tree, owner, target ? gedcomName(target) : undefined, `the user's edit: ${reason}`, undefined, both);
          applied.push({ do: "name.mark", id: owner, before: markValue(was, wasBoth) });
          break;
        }
        case "name.title": {
          if (!owner || !c.title) break;
          const shown = primaryName(tree.get<Person>(owner)!);
          const now = c.text ?? "";
          if (c.action === "conflict" || (c.action === "pick" && nameBacked(tree, shown))) {
            // a record gives the name: the user decides (strom conflict resolve --take user|research)
            const said = (v: string) => v || "—";
            const what = ui(tree.lang, c.title.part === "before" ? "ui.conflict.titleBefore" : "ui.conflict.titleAfter");
            conflictOfEdit(tree, applied, owner, titleTag(c.title.part), editTitle(tree.lang, formatName(shown), what, said(c.title.was), said(now)), [
              { ...(shown.citations?.[0] ? { source: shown.citations[0].source } : {}), value: c.title.was, note: "the research: the title of the name the person is shown by", text: said(c.title.was) },
              { source: source.id, value: now, note: "the user's edit", text: said(now) },
            ]);
            break;
          }
          // not the person's sync: a title the name of the user's or an import's has stays (nothing to propose it by)
          const whose = c.title.was ? verdict(shown.origin, NAME_PARTS, shown.citations) : undefined;
          if (whose) {
            kept(c, `the name ${owner} is shown by is the ${whose.as === "user" ? "user's" : "imported family tree's"}: its title changed by nobody but the user — tell the user`, { person: owner });
            break;
          }
          applied.push(setTitle(tree, owner, c.title.part, now, cite("title"), `${c.action === "user" ? "the user's edit wins" : "corrected in"}: ${reason}`));
          break;
        }
        case "note.new": {
          if (!owner || !c.text) break;
          // one taken off before, put back in the app: in its place, with its history
          const back = noteBack(tree, owner, c.text, reason);
          if (back) {
            applied.push(back);
            break;
          }
          // the user's own note, whole however long (its beginning and the whole: treeNote)
          const n = addNote(tree, owner, c.text, { tree: true });
          applied.push({ do: "note.add", id: owner, before: n.at });
          break;
        }
        case "note.gone": {
          // a note taken off in the app (spec 195 K2.1): taken back with its history (strom note restore puts it back),
          // or the lines taken off it, the text it had in its history
          if (c.action !== "remove" || !owner || !c.note) break;
          const rec = tree.get<Person | Family>(owner);
          const i = rec ? rec.notes.findIndex((n) => n.at === c.note!.at && noteWhole(n) === c.note!.was) : -1;
          if (!rec || i < 0) break;
          const note = rec.notes[i]!;
          const off = new Set((c.text ?? "").split("\n").map(noteLine));
          const left = noteWhole(note).split("\n").filter((l) => noteLine(l) && !off.has(noteLine(l)));
          const why = `${phrase(tree.lang, "archive.removed")}: ${reason}`;
          if (left.length) editNote(tree, owner, i + 1, left.join("\n"), why);
          else retractNote(tree, owner, i + 1, why);
          applied.push({ do: "note.gone", id: owner, before: JSON.stringify(note) });
          break;
        }
        case "story.new":
        case "story.changed":
        case "story.gone": {
          // the story the user wrote, changed or took off in the app (spec 195 K5.1): the title and text the user's, what
          // the research keeps beside them (its facts, sources, status, a new version waiting) as it was; the story
          // written over or taken off kept apart (strom story restore puts it back) — only if the research's is still
          // the one the plan saw
          const rec = owner ? tree.get<Person | Family>(owner) : undefined;
          if (!rec || !c.story) break;
          const shown = (x: { title?: string; text: string } | undefined) => (x ? `${x.title ?? ""}\n\u0000${x.text}` : "");
          const mine = rec.story ? { ...(rec.story.title ? { title: storyText(rec.story.title) } : {}), text: storyText(rec.story.text) } : undefined;
          if (shown(mine) !== shown(c.story.was)) break;
          if (c.kind === "story.gone" && c.action !== "remove") break;
          const at = now();
          const why = c.kind === "story.new" ? `added from ${reason}` : `${phrase(tree.lang, c.kind === "story.gone" ? "archive.removed" : "archive.rewritten")}: ${reason}`;
          const kept = rec.story ? [{ ...rec.story, retracted: { at, by: tree.actor, reason: why } }] : [];
          let story: Story | undefined;
          if (c.kind !== "story.gone") {
            const text = c.story.text ?? "";
            // a file an agent syncs carries no approval in (a story marked done in it is no story approved): the user's
            // text a draft, the user approves it (strom story approve, the Strom app)
            const approves = !isAgent(tree.env);
            if (rec.story) {
              const { title: _t, ...rest } = rec.story;
              story = { ...rest, ...(c.story.title ? { title: c.story.title } : {}), text, ...(approves ? {} : { status: "draft" as const }), at, by: "user" };
            } else story = { ...(c.story.title ? { title: c.story.title } : {}), status: approves ? (c.story.status ?? "final") : "draft", text, facts: [], at, by: "user" };
          }
          const before = JSON.stringify({ story: rec.story ?? null, retractedStories: rec.retractedStories ?? [] });
          update<Person | Family>(tree, owner!, typeOfId(owner!) === "family" ? "family" : "person", (o) => {
            const { story: _s, retractedStories: _r, ...rest } = o;
            const off = [...(o.retractedStories ?? []), ...kept];
            return { ...rest, ...(story ? { story } : {}), ...(off.length ? { retractedStories: off } : {}) } as Person | Family;
          }, {
            op: c.kind === "story.gone" ? "story.retract" : "story.set",
            summary: `${owner} story ${c.kind === "story.new" ? "written" : c.kind === "story.gone" ? "taken off" : "written over"} (${[...(story?.text ?? rec.story?.text ?? "")].length} characters): ${why}`,
            reason: why,
          });
          applied.push({ do: "story.edit", id: owner!, before, after: JSON.stringify(story ?? null) });
          break;
        }
        case "note.changed": {
          // the user's edit of a line of the research's note: that line of it corrected, the rest of the note as it was
          if (!owner || !c.text || !c.note) break;
          const { at, was } = c.note;
          if (c.note.whole) {
            // the note an older strom cut, whole again (its beginning and the whole: treeNoteText)
            const rec = tree.get<Person | Family>(owner);
            if (!rec?.notes.some((n) => n.at === at && n.whole === undefined && n.text === was)) break;
            update<Person | Family>(tree, owner, typeOfId(owner) === "family" ? "family" : "person", (o) => ({ ...o, notes: o.notes.map((n) => (n.at === at && n.whole === undefined && n.text === was ? { ...n, ...treeNoteText(c.text!) } : n)) }), {
              op: "note.edit",
              summary: `${owner} note "${truncateText(was, 50)}" given whole again (${[...c.text].length} characters): ${reason}`,
              reason,
            });
            applied.push({ do: "note.edit", id: owner, before: JSON.stringify({ at, was, whole: true }) });
            break;
          }
          const edited = noteLine(c.text);
          const rec = tree.get<Person | Family>(owner);
          if (!rec?.notes.some((n) => n.at === at && noteWhole(n).split("\n").some((l) => noteLine(l) === was))) break;
          // the text it had kept in its history (spec 195 K3.1)
          const history = (n: Note): Note => ({ ...swapNoteLine(n, was, edited), edits: [...(n.edits ?? []), { text: noteWhole(n), at: now(), by: "user", reason }] });
          update<Person | Family>(tree, owner, typeOfId(owner) === "family" ? "family" : "person", (o) => ({ ...o, notes: o.notes.map((n) => (n.at === at ? history(n) : n)) }), {
            op: "note.edit",
            summary: `${owner} note "${truncateText(was, 50)}" → "${truncateText(edited, 50)}": the user's edit (${reason})`,
            reason,
          });
          applied.push({ do: "note.edit", id: owner, before: JSON.stringify({ at, now: edited, was }) });
          break;
        }
        case "sex.changed": {
          if (!owner || !c.text) break;
          const p = tree.get<Person>(owner)!;
          if (c.action === "conflict") {
            const who = gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim();
            conflictOfEdit(tree, applied, owner, "SEX", editTitle(tree.lang, who, ui(tree.lang, "ui.conflict.sex"), sexWord(p.sex, tree.lang), sexWord(c.text, tree.lang)), [
              { value: p.sex, note: "the research: the sex its records give", text: sexWord(p.sex, tree.lang) },
              { source: source.id, value: c.text, note: "the user's edit", text: sexWord(c.text, tree.lang) },
            ]);
            break;
          }
          // not the person's sync: a known sex of the user's or an import's changed only by a proposal (an unknown one filled in)
          const v = p.sex !== "U" && c.text !== p.sex ? verdict(p.sexOrigin, [undefined], undefined) : undefined;
          if (v) {
            proposal(c, `the sex of ${owner}`, v.why, proposeSex(tree, p, c.text as Sex, v.as, { reason: proposedWhy }));
            break;
          }
          // the sides its couples kept before (Family.husb) — where the edit changes them, put back by an undo after the
          // sexes, so the files after it are those before the sync (B5-b): recorded once per family, ahead of its sexes
          const at = applied.length;
          const sides = familiesAsPartner(tree, owner).map((f) => [f.id, f.husb ?? ""] as const);
          // the user's sex — or the import's when the app marks its SEX line so (the person's own mark says only where the
          // person came from: a sex changed since is the user's)
          const marked = c.person ? incoming.persons.get(c.person) : undefined;
          const sexMark = marked?.sexMarkOwn ? marked.sexMark : undefined;
          const sexOrigin = originFrom<never>(sexMark, "sex");
          editPerson(tree, owner, { sex: c.text, mark: (before, next) => ({ ...changedPerson(tree, before, next, person ? "person" : "research"), ...(sexOrigin ? { sexOrigin } : {}) }) }, `the user's edit: ${reason}`);
          applied.push({ do: "sex.edit", id: owner, before: p.sex, prior: { ...(p.sexOrigin ? { sexOrigin: p.sexOrigin } : {}), ...(p.sexWas ? { sexWas: p.sexWas } : {}) } });
          const moved = sides.filter(([id, was]) => (tree.get<Family>(id)?.husb ?? "") !== was && !applied.some((a) => a.do === "family.sides" && a.id === id));
          applied.splice(at, 0, ...moved.map(([id, was]) => ({ do: "family.sides" as const, id, before: was })));
          break;
        }
        case "family.new": {
          const partners = (c.partners ?? []).map(who).filter((x): x is string => !!x);
          // its children, each "key" or "key:relation" (adopted, foster, step: the child's PEDI)
          const kids = (c.text ?? "")
            .split(" ")
            .filter(Boolean)
            .map((t) => /^(.+):(adopted|foster|step)$/.exec(t) ?? [t, t, undefined])
            .map(([, k, relation]) => ({ person: who(k!), relation }))
            .filter((k): k is { person: string; relation: string | undefined } => !!k.person);
          const born = kids.filter((k) => !k.relation).map((k) => k.person);
          if (!partners.length && !kids.length) break;
          // its facts come after it, each with its own sources
          const first = born.length || partners.length ? undefined : kids[0]!;
          const f = addFamily(tree, { partners, children: first ? [first.person] : born, ...(first ? { relation: first.relation } : {}), citation: cite("family"), noCouple: !!c.noCouple, ...(c.union ? { union: c.union } : {}) });
          for (const k of kids) if (k.relation && k !== first) addChild(tree, f.id, k.person, k.relation, cite("child"));
          families.set(famKey(partners), f.id);
          applied.push({ do: "family.add", id: f.id });
          // a child tied otherwise to each parent (a stepchild of one, the other's own)
          for (const [k, by] of Object.entries(c.ties ?? {})) tieChild(f.id, who(k), by);
          break;
        }
        case "family.union": {
          const fam = c.family ? tree.get<Family>(c.family) : undefined;
          if (!fam || fam.retracted || (fam.union ?? "") === (c.union ?? "")) break;
          update<Family>(tree, fam.id, "family", ({ union: _u, ...f }) => ({ ...f, ...(c.union ? { union: c.union } : {}) }) as Family, {
            op: "family.edit",
            summary: `${fam.id} union ${c.union ?? "none"}: ${reason}`,
            reason,
          });
          applied.push({ do: "family.union", id: fam.id, before: fam.union ?? "" });
          break;
        }
        case "child.new": {
          const child = who(c.child);
          if (!c.family || !child) break;
          const split = c.child ? c.ties?.[c.child] : undefined;
          // (one the app took off before and put back: the family's own child again, in their place, nothing new to cite)
          const put = childPlace(tree, c.family, child);
          addChild(tree, c.family, child, split ? Object.values(split).includes("birth") ? "birth" : Object.values(split)[0] : c.text, put ? undefined : cite("child"));
          if (put?.at !== undefined) update<Family>(tree, c.family, "family", (f) => ({ ...f, children: f.children.filter((x) => x.person !== child).toSpliced(put.at!, 0, f.children.find((x) => x.person === child)!) }), { op: "family.edit", summary: `${c.family} child ${child} in their place: ${reason}`, reason });
          applied.push({ do: "child.add", id: c.family, before: child });
          if (split) tieChild(c.family, child, split);
          break;
        }
        case "child.moved": {
          // to the family of the parent and the partner the app added: made by this send, or the research's
          const child = who(c.child);
          const to = c.text ?? families.get(famKey((c.partners ?? []).map((k) => who(k) ?? k)));
          const done = c.family && child && to ? moveChild(tree, child, c.family, to, reason) : undefined;
          if (done) applied.push({ do: "child.move", id: to!, before: JSON.stringify({ child, from: c.family, ...done }) });
          break;
        }
        case "child.relation": {
          // the file's tie of a child the research has here to each parent: the link set so, kept for an undo
          const child = who(c.child);
          const by = c.child ? c.ties?.[c.child] : undefined;
          const before = c.family && child ? tree.get<Family>(c.family)?.children.find((x) => x.person === child) : undefined;
          if (!c.family || !child || !by || !before) break;
          if (tieChild(c.family, child, by)) applied.push({ do: "child.relation", id: c.family, before: JSON.stringify(before) });
          break;
        }
        case "partner.new": {
          const partner = who(c.person);
          const fam = c.family ? tree.get<Family>(c.family) : undefined;
          if (!fam || !partner) break;
          if (fam.partners.length >= 2 || fam.partners.includes(partner) || fam.children.some((x) => x.person === partner))
            throw new UsageError(`${partner} cannot join ${fam.id} (${fam.partners.join(" & ") || "no partner"})`, { code: "family.partner", params: { person: partner, family: fam.id } });
          // (one left alone of two who were no couple: with a partner the file gives as one, a couple — said by an app that
          // knows parents who are none)
          const place = partnerPlace(tree, fam.id, partner);
          // (one the app took off before and put back: the couple the research has, nothing new to cite)
          const citation = place ? undefined : cite("family");
          const none = fam.noCouple && !(incoming.format === "gedcom" && appKnowsNoCouple(new Settings(tree.env, {}), incoming.appVersion ?? "0"));
          update<Family>(tree, fam.id, "family", ({ noCouple: _n, ...f }) => ({ ...f, partners: f.partners.toSpliced(place?.at ?? f.partners.length, 0, partner), ...(place?.husb && !f.husb ? { husb: place.husb } : {}), ...(none ? { noCouple: true as const } : {}), ...(c.noCouple && !f.events.some((e) => !e.retracted) ? { noCouple: true as const } : {}), ...(citation && !(f.citations ?? []).some((x) => x.source === citation.source && x.locator === citation.locator) ? { citations: [...(f.citations ?? []), citation] } : {}) }), {
            op: "family.edit",
            summary: `${fam.id} +partner ${partner}${citation ? ` ← ${citation.source}` : ""}`,
          });
          applied.push({ do: "partner.add", id: fam.id, before: partner });
          break;
        }
        case "partner.gone": {
          const fam = c.action === "remove" && c.family ? tree.get<Family>(c.family) : undefined;
          const partner = c.person;
          if (!fam || !partner || !fam.partners.includes(partner)) break;
          update<Family>(tree, fam.id, "family", (f) => ({ ...f, partners: f.partners.filter((x) => x !== partner) }), {
            op: "family.edit",
            summary: `${fam.id} partner ${partner} removed: ${phrase(tree.lang, "archive.removed")}`,
            reason: `${phrase(tree.lang, "archive.removed")}: ${reason}`,
          });
          applied.push({ do: "partner.remove", id: fam.id, before: JSON.stringify({ partner, at: fam.partners.indexOf(partner), ...(fam.husb ? { husb: fam.husb } : {}) }) });
          break;
        }
        case "child.parents": {
          const child = who(c.child);
          const p = child ? tree.get<Person>(child) : undefined;
          if (!child || !p) break;
          const born = tree.list<Family>("family").find((f) => !f.retracted && f.children.some((x) => x.person === child && x.relation === "birth" && !x.relations));
          if (!born) {
            // the research has no parents for them any longer: the app's are written as any family
            break;
          }
          const theirs = parentsText(tree, incoming, (c.partners ?? []).map((k) => who(k) ?? k));
          const ours = parentsText(tree, incoming, born.partners);
          const name = gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim();
          const partners = (c.partners ?? []).map((k) => who(k)).filter((k): k is string => !!k);
          // the family of the user's parents: the research's the file named, or the one this send made — else made when taken
          const to = c.family ?? families.get(famKey(partners));
          conflictOfEdit(tree, applied, child, "FAMC", editTitle(tree.lang, name, ui(tree.lang, "ui.conflict.parents"), ours, theirs), [
            { value: `${born.id}: ${ours}`, note: "the research: the parents it gives", text: ours },
            { source: source.id, value: theirs, note: "the user's edit", text: theirs },
          ], undefined, partners.length ? { child, from: born.id, partners, ...(to ? { to } : {}) } : undefined);
          break;
        }
        case "place.coords": {
          const p = c.place;
          if (!p) break;
          const coords = { lat: p.lat, lon: p.lon };
          const mine = p.id ? tree.get<Place>(p.id) : undefined;
          if (mine && !mine.retracted) {
            // not the person's sync: a position the person gave stays, any other is the research's (never the person's hand)
            if (!person && mine.locating?.by === "person") {
              kept(c, `the position of ${mine.id} is the user's: changed by nobody but the user — tell the user`, { place: mine.id });
              break;
            }
            // the person's hand (spec 034, K2.5): never changed by the research again — its question of the position is
            // answered by it, one of the facts' writing still waits
            update<Place>(tree, mine.id, "place", ({ unlocated: _found, locating, ...rest }) => ({ ...rest, coords, locating: person ? byPerson(locating) : byResearch(locating, reason) }), {
              op: "place.edit",
              summary: `${mine.id} at ${p.lat}, ${p.lon}: ${reason}`,
            });
            applied.push({ do: "place.edit", id: mine.id, before: JSON.stringify({ coords: mine.coords, unlocated: mine.unlocated, locating: mine.locating ?? null }) });
          } else {
            const made = create<Place>(tree, "place", { names: [{ name: p.name }], coords, locating: person ? byPerson(undefined) : byResearch(undefined, reason), jurisdictions: [], note: `the position from ${reason}` } as never, (id) => `+${id} place "${p.name}" (from ${source.id})`);
            applied.push({ do: "place.add", id: made.id });
          }
          break;
        }
        default:
          break;
      }
    } catch (e) {
      if (!(e instanceof UsageError)) throw e;
      skipped.push({ n: c.n, kind: c.kind, why: e.message, ...(e.code ? { code: e.code } : {}), ...(e.params ? { params: e.params, names: namesOf(tree, e.params) } : {}) });
    }
  }
  // a new fact's role at a family made after it (spec 085): whose said now, the fact's own write undone with the sync
  for (const l of roleLater) {
    const mine = eventById(tree, l.event);
    const owns = mine ? ownerOf(tree, mine.id) : undefined;
    const value = roleAtOf(l.roleAt);
    if (!mine || !owns || !value.at || JSON.stringify(value) === JSON.stringify(mine.roleAt ?? null)) continue;
    update<Person | Family>(tree, owns.id, owns.type, (o) => ({ ...o, events: o.events.map((e) => (e.id === mine.id ? { ...e, roleAt: value } : e)) }), {
      op: "event.edit",
      summary: `${mine.id} ${mine.kind} role at ${value.at} (${reason})`,
    });
    applied.push({ do: "event.share", id: mine.id, before: JSON.stringify({ mark: "roleAt", was: mine.roleAt ?? null }) });
  }
  // one task per person to read for themselves what the user transcribed or read again — none in an archive: nobody
  // reads there (switched to research, its reviews propose what to read)
  const open = tree.list<Task>("task").filter((t) => t.origin === VERIFY_ORIGIN && ["open", "doing", "parked", "waiting"].includes(t.state));
  for (const [person, srcs] of actsAsArchive(tree) ? [] : verify) {
    const p = tree.get<Person>(person);
    if (!p || p.retracted || open.some((t) => t.subject.includes(person))) continue;
    // the person and the records by their IDs: shown, they are named (twice found on Windows: "Karel Dvořák [Karel Dvořák
    // [P0001]] … Křestní matrika Týnec Křestní matrika Týnec"); a task's what is at most 200 characters
    const what = truncateText(phrase(tree.lang, "sync.verify.what", { name: person, list: [...srcs].join(", ") }), 200);
    const t = create<Task>(
      tree,
      "task",
      {
        level: "verify",
        priority: 3,
        what,
        where: [...srcs],
        why: phrase(tree.lang, "sync.verify.why", { source: source.id }),
        doneWhen: phrase(tree.lang, "sync.verify.done"),
        subject: [person, ...srcs],
        state: "open",
        origin: VERIFY_ORIGIN,
      } as never,
      (id) => `+${id} task "read for itself what the user wrote of ${person}"`,
    );
    applied.push({ do: "task.add", id: t.id });
  }
  // one task per person to check what one reader read, or readers read apart, or the person changed (the readings
  // are the research's own: a second, blind reading and its own look prove them or show a mistake)
  const openRead = tree.list<Task>("task").filter((t) => t.origin === READ_VERIFY_ORIGIN && ["open", "doing", "parked", "waiting"].includes(t.state));
  for (const [person, srcs] of actsAsArchive(tree) ? [] : readVerify) {
    const p = tree.get<Person>(person);
    if (!p || p.retracted || openRead.some((t) => t.subject.includes(person) && [...srcs].every((x) => t.subject.includes(x)))) continue;
    const reads = [...new Set([...srcs].map((x) => tree.get<Source>(x)?.reading).filter((x): x is string => !!x))];
    const images = [...new Set([...srcs].flatMap((x) => tree.get<Source>(x)?.clips?.map((k) => k.media) ?? []))];
    const t = create<Task>(
      tree,
      "task",
      {
        level: "verify",
        priority: 3,
        what: truncateText(phrase(tree.lang, "read.verify.what", { name: person, list: [...srcs].join(", ") }), 200),
        where: [...srcs, ...images],
        why: phrase(tree.lang, "read.verify.why", { read: reads.join(", "), source: source.id }),
        doneWhen: phrase(tree.lang, "read.verify.done", { read: reads[0] ?? "D…", source: [...srcs][0]! }),
        subject: [person, ...srcs],
        state: "open",
        origin: READ_VERIFY_ORIGIN,
      } as never,
      (id) => `+${id} task "check the reading ${reads.join(", ")} of ${person}"`,
    );
    applied.push({ do: "task.add", id: t.id });
  }
  // a question of the user's edit from before, of what they have changed again and is written now: what they meant last
  // answers it (B091) — never one of a window that did not know it, nor of an agent's proposal
  if (person) {
    // what it asked was in the state the window loaded, or in what it stands on
    const told = (x: Conflict): boolean => {
      if (!knowsSaid || knowsSaid(x)) return true;
      const then = incoming.head ? git.showFile(tree.root, incoming.head, `data/conflicts/${x.id}.json`) : undefined;
      if (!then) return false;
      const was = JSON.parse(then) as Conflict;
      return was.state === "open" && was.claims[1]?.value === x.claims[1]?.value;
    };
    const wrote = (id: string | undefined, ...does: Applied["do"][]) => !!id && applied.some((a) => a.id === id && does.includes(a.do));
    const answered = (x: Conflict): boolean =>
      plan.changes.some((c) => {
        if (!taken(c) || c.action === "conflict" || c.action === "report") return false;
        if (c.kind === "fact.changed" || c.kind === "fact.differs") return !!x.edit && x.edit.event === c.was?.id && wrote(c.was?.id, "event.edit", "event.retract");
        const p = who(c.child ?? c.person);
        if (!p || x.subject[0] !== p) return false;
        if (c.kind === "name.changed") return x.fact === "NAME" && !x.primary && wrote(p, "name.edit", "name.add");
        if (c.kind === "name.title") return x.fact === titleTag(c.title!.part);
        if (c.kind === "sex.changed") return x.fact === "SEX" && wrote(p, "sex.edit");
        return c.kind === "child.moved" && x.fact === "FAMC" && !!x.parents && applied.some((a) => a.do === "child.move" && a.before?.toString().includes(`"child":"${p}"`));
      });
    for (const x of tree.list<Conflict>("conflict")) {
      if (x.state !== "open" || x.retracted || x.gone || x.older || x.proposal || x.claims[1]?.note !== "the user's edit") continue;
      if (applied.some((a) => a.id === x.id) || !answered(x) || !told(x)) continue;
      update<Conflict>(tree, x.id, "conflict", (o) => ({ ...o, state: "resolved", resolution: ui(tree.lang, "ui.conflict.changedAgain") }), { op: "conflict.resolve", summary: `${x.id} resolved: changed again in the Strom app since`, reason });
      applied.push({ do: "conflict.close", id: x.id });
    }
  }
  // the groups of a surname's forms and the rejections the user decided in the app (quality/surnames.json)
  for (const c of plan.changes.filter((x) => x.surname && taken(x))) {
    const r = applySurnameChange(tree, c.surname!, reason);
    if (r) applied.push({ do: "surname.set", id: r.list, before: JSON.stringify({ added: r.added ?? null, removed: r.removed }) });
  }
  // the bounds of a lineage the user set in the app (quality/lineages.json): a new person's by the ID they got
  for (const c of plan.changes.filter((x) => x.line && taken(x))) {
    const id = who(c.line!.person);
    const p = id ? resolve(tree, id) : undefined;
    if (!p) {
      skipped.push({ n: c.n, kind: c.kind, why: `${c.line!.person} is not in the research`, code: "person.no-match", params: { person: c.line!.person } });
      continue;
    }
    const r = setLineMark(tree, p.id, c.line!.mark, reason);
    if (r) applied.push({ do: "lineage.set", id: p.id, before: JSON.stringify({ was: r.was, mark: c.line!.mark }) });
  }
  // the names of lineages they gave by hand (quality/lineage-names.json), alike
  for (const c of plan.changes.filter((x) => x.lineName && !x.lineName.damaged && taken(x))) {
    const id = who(c.lineName!.person);
    const p = id ? resolve(tree, id) : undefined;
    if (!p) {
      skipped.push({ n: c.n, kind: c.kind, why: `${c.lineName!.person} is not in the research`, code: "person.no-match", params: { person: c.lineName!.person } });
      continue;
    }
    const r = setLineName(tree, p.id, c.lineName!.name, reason);
    if (r) applied.push({ do: "lineage.name", id: p.id, before: JSON.stringify({ was: r.was, name: c.lineName!.name }) });
  }
  // what the person said of a house in the app (core/housesync.ts): the person's sync writes it as theirs, any other as
  // the research's — never over a name the person gave
  for (const c of plan.changes.filter((x) => x.house && !x.deleted && x.action !== "report" && taken(x))) {
    try {
      const r = applyHouseChange(tree, c.house!, person ? "user" : "research", reason);
      for (const id of r.places) applied.push({ do: "place.add", id });
      for (const id of r.made) applied.push({ do: "house.add", id });
      for (const e of r.edits) applied.push({ do: "house.edit", id: e.id, before: e.before });
      if (r.kept)
        kept(c, `the ${c.house!.what === "location" ? "point" : "name"} of ${c.house!.id ?? c.house!.key} is the user's: changed by nobody but the user — tell the user`, {
          house: c.house!.id ?? c.house!.key,
        });
    } catch (e) {
      if (!(e instanceof UsageError)) throw e;
      skipped.push({ n: c.n, kind: c.kind, why: e.message, ...(e.code ? { code: e.code } : {}), ...(e.params ? { params: e.params } : {}) });
    }
  }
  // the IDs of a family tree the app imported (its blocks, spec 066 K3.2): added to the people and families they are of
  // — each change of them taken, and the people and families this sync made — never one taken off; an agent's sync
  // too (they are no value of anybody's)
  const addIds = <T extends Person | Family>(id: string | undefined, type: "person" | "family", blocks: IdBlock[] | undefined): boolean => {
    if (!id || !blocks?.length) return false;
    const rec = tree.get<T>(id);
    if (!rec || rec.retracted || rec.mergedInto) return false;
    const entries = blocks.flatMap((b) => {
      const s = importSource(b.key!);
      return s ? [entryOf(b, s)] : [];
    });
    const joined = joinIds(rec.originalIds, entries);
    if (!joined.changed) return false;
    const added = idsAdded(rec.originalIds, joined.list);
    update<T>(tree, id, type, (x) => ({ ...x, originalIds: joinIds(x.originalIds, entries).list }), {
      op: `${type}.edit`,
      summary: `${id} IDs of an imported family tree: ${[...new Set(added.map((e) => e.source))].join(", ")} (${reason})`,
      reason,
    });
    applied.push({ do: "ids.add", id, before: JSON.stringify(added) });
    return true;
  };
  for (const c of plan.changes.filter((x) => x.kind === "ids.add" && taken(x))) {
    const id = c.person ? resolve(tree, c.person)?.id : c.family;
    if (!addIds<Person | Family>(id, c.person ? "person" : "family", c.ids) && !id)
      skipped.push({ n: c.n, kind: c.kind, why: `${c.person ?? c.family} is not in the research`, code: "person.no-match", params: { person: c.person ?? c.family ?? "" } });
  }
  // the people and families this sync made: their IDs with them
  const asChange = new Set(plan.changes.filter((x) => x.kind === "ids.add" && x.family).map((x) => x.family!));
  for (const [key, p] of incoming.persons) if (p.ids && key.startsWith("x:")) addIds<Person>(who(key), "person", p.ids);
  for (const f of incoming.families) {
    if (!f.ids) continue;
    const fam = familyOfPartners(tree, f.partners.map((k) => who(k) ?? k));
    // a family the research had: only by its change (above); one made now, or with all its IDs kept already (nothing to add)
    if (fam && !asChange.has(fam.id)) addIds<Family>(fam.id, "family", f.ids);
  }
  // the files of the app's tree (spec 108): each one record of the material, its places links of it — written last,
  // when the people, families, sources and events this sync makes are there
  const mediaChanges = plan.changes.filter((x) => x.media && x.action !== "report" && taken(x));
  if (mediaChanges.length) applyMedia(tree, plan, incoming, mediaChanges, {
    person: (key) => {
      const id = who(key);
      return id ? resolve(tree, id)?.id : undefined;
    },
    family: (c) => c.family ?? (c.partners ? (families.get(famKey(c.partners.map((k) => who(k) ?? k))) ?? familyOfPartners(tree, c.partners.map((k) => who(k) ?? k))?.id) : undefined),
    // never a source the person deleted (spec 117 J6)
    source: (key) => srcId(key) ?? (key.startsWith("x:") || deletedSource(tree.get<Source>(key)) ? undefined : tree.get<Source>(key)?.id),
    input: guard.input,
    applied,
    skipped,
    reason,
  });
  for (const c of olderOnes) {
    const { older, asked: _a, media: _m, ...change } = c;
    const o = older!;
    // with the research's own sources only, as this send has named them
    const cites = <T extends { source: string }>(list: T[] | undefined) => list?.flatMap((x) => (srcId(x.source) ?? (x.source.startsWith("x:") ? undefined : x.source) ? [{ ...x, source: srcId(x.source) ?? x.source }] : []));
    const kept: Change = { ...change, action: o.action === "conflict" ? "user" : o.action, ...(change.fact?.cites ? { fact: { ...change.fact, cites: cites(change.fact.cites)! } } : {}), ...(change.cites ? { cites: cites(change.cites)! } : {}) };
    const claims: Conflict["claims"] = [
      { value: o.research.value, note: `the research: ${c.was?.id ?? "a newer window's"}`, text: o.research.text },
      { source: source.id, value: o.user.value, note: "the user's edit", text: o.user.text },
    ];
    const { open } = conflictOfEdit(tree, applied, o.owner, o.fact, editTitle(tree.lang, o.who, o.what, o.research.text || "—", o.user.text || "—"), claims, undefined, undefined, undefined, undefined, { slot: o.slot, change: JSON.stringify(kept) });
    if (open) asked.push(open);
  }
  // the sources the person deleted in the app (spec 117 K1.4): deleted in the research too, last — what the send wrote
  // first, then the citations kept in each source (Source.deleted) — in the same write; the person's sync alone
  const retracted: string[] = [];
  const deleting = plan.changes.filter((x) => x.kind === "source.retract" && x.action === "user" && x.sourceId && taken(x));
  if (deleting.length && person) {
    const ok = deleting.filter((x) => {
      const s = tree.get<Source>(x.sourceId!);
      if (s && s.type === "source" && !s.retracted) return true;
      skipped.push({ n: x.n, kind: x.kind, why: `${x.sourceId} is ${s ? "retracted already" : "not in the research"}`, code: "source.retract-skipped", params: { source: x.sourceId!, why: s ? "retracted" : "unknown" } });
      return false;
    });
    if (ok.length) {
      const r = retractSources(tree, ok.map((x) => x.sourceId!), { via: tree.env.STROM_FOR_APP === "1" ? "bridge" : "terminal" });
      addAll(retracted, r.retracted);
      for (const id of r.retracted) applied.push({ do: "source.retract", id });
    }
  }
  // what became a proposal is no change written
  const again = ASKED_AGAIN.get(applied)?.size ?? 0;
  return { applied, changes: Math.max(0, changes - skipped.length - new Set(proposed.map((x) => x.n)).size - again), ...(again ? { again } : {}), skipped, ...(asked.length ? { asked } : {}), ...(proposed.length ? { proposed } : {}), ...(retracted.length ? { retracted } : {}) };
}

/** Where a task to check a reading of a document confirmed in the app comes from (one per person and its sources). */
export const READ_VERIFY_ORIGIN = "read:verify";

/** Where a task to read the user's transcripts again comes from (one per person at a time). */
export const VERIFY_ORIGIN = "sync:verify";

/** The Strom app's quality of a citation (GEDCOM QUAY) → what kind of record it is and its information. */
const QUAY_EVIDENCE: Record<number, readonly [Source["form"], Source["information"]]> = {
  3: ["original", "primary"],
  2: ["original", "secondary"],
  1: ["derivative", "unknown"],
  0: ["authored", "unknown"],
};

/** What kind of record a source of the app is, by the first fact citing it: a baptism, marriage or death entry, else other. */
function sourceKind(incoming: Snapshot, key: string): Source["kind"] {
  const facts = [...incoming.persons.values()].flatMap((p) => p.facts).concat(incoming.families.flatMap((f) => f.facts));
  const first = facts.find((f) => f.cites?.some((c) => c.source === key));
  const k = first ? kindOf(first.kind) : "";
  if (k === "BIRT" || k === "BAPM") return "baptism";
  if (["MARR", "MARB", "MARC", "MARL", "MARS", "ENGA"].includes(k)) return "marriage";
  if (k === "DEAT" || k === "BURI" || k === "CREM") return "death";
  return "other";
}

/** The archive of that name the research has, else a new one (whether tools may download from it: unknown). */
function repositoryFor(tree: Tree, name: string, applied: Applied[]): string {
  const known = tree.list<Repository>("repository").find((r) => !r.retracted && entryKey(r.name) === entryKey(name));
  if (known) return known.id;
  const r = create<Repository>(tree, "repository", { name: name.trim(), automation: "unknown", notes: [] } as never, (id) => `+${id} repository "${truncateText(name, 50)}" (the Strom app)`);
  applied.push({ do: "repo.add", id: r.id });
  return r.id;
}

const truncateText = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

function nameOf(gedName: string): { given: string; surname: string } {
  const m = /^(.*?)\/(.*?)\/(.*)$/.exec(gedName);
  if (!m) return { given: gedName.trim(), surname: "" };
  return { given: `${m[1]!.trim()} ${m[3]!.trim()}`.trim(), surname: m[2]!.trim() };
}

/** Details ("ages:P0001" among them) as an edit of the fact; an empty one takes it away. */
function detailEdit(d: Record<string, string>): { cause?: string; age?: string; house?: string; ages?: Record<string, string> } {
  const out: { cause?: string; age?: string; house?: string; ages?: Record<string, string> } = {};
  for (const [k, v] of Object.entries(d)) {
    if (k.startsWith("ages:")) out.ages = { ...out.ages, [k.slice(5)]: v };
    else if (k === "cause" || k === "age" || k === "house") out[k] = v;
  }
  return out;
}

export function describe(f: { date?: string | undefined; place?: string | undefined; value?: string | undefined; cause?: string | undefined; age?: string | undefined; house?: string | undefined; ages?: Record<string, string> | undefined }): string {
  const ages = Object.entries(f.ages ?? {}).map(([who, a]) => `${who} aged ${a}`);
  return [f.value, f.date, f.place, f.house && `house ${f.house}`, f.age && `aged ${f.age}`, ...ages, f.cause && `cause ${f.cause}`].filter(Boolean).join(", ") || "—";
}

/** A fact as a claim of a conflict of the user's edit holds it: nothing left of it (B-1: its date and place taken off) empty. */
function claimValue(f: Parameters<typeof describe>[0]): string {
  const said = describe(f);
  return said === "—" ? "" : said;
}

/**
 * The title of a conflict of the user's edit, in the research's language — the Strom app shows it in what the research
 * knows (found on Mac: "Petr Svoboda: SEX — U × F" in a Czech research): "Petr Svoboda: Pohlaví — neznámé × žena".
 */
/**
 * The research's name of a person the app's view of the name they are shown by names (SPerson.primary): "birth" the
 * name of their identity, "married|<key>" their name of that key (not the identity's), "none" null; undefined where the
 * research has no such name.
 */
function nameOfView(p: Person, view: string): Name | null | undefined {
  if (view === "none") return null;
  const first = primaryName(p);
  if (view === "birth") return first;
  // both surnames (spec 192): its name after the marriage
  const key = view.startsWith("married|") ? view.slice("married|".length) : view.startsWith("both|") ? view.slice("both|".length) : undefined;
  return key === undefined ? undefined : p.names.find((n) => n !== first && nameKey(gedcomName(n)) === key);
}

function editTitle(lang: string, who: string, what: string, ours: string, theirs: string): string {
  return ui(lang, "ui.conflict.title", { who: who.replace(/\//g, "").replace(/\s+/g, " ").trim(), what: `${what.charAt(0).toUpperCase()}${what.slice(1)}`, ours, theirs });
}

/**
 * A fact's house as a person reads it, in the research's language: "čp. 12" of "12" — a house that says it is one
 * already ("nr domu 12", "Nr. 3") as it is, never "nr domu nr domu 12".
 */
export function houseWords(lang: string, house: string): string {
  const prefix = foldText(ui(lang, "ui.sync.house", { x: "" }).trim());
  if (hasHouseMark(house) || (prefix && foldText(house).startsWith(prefix))) return house;
  return ui(lang, "ui.sync.house", { x: house });
}

/** A fact as a conflict's title says it, in the research's language: "1904, Praha, čp. 12, věk 45 let". */
function factWords(tree: Tree, incoming: Snapshot, f: Parameters<typeof describe>[0]): string {
  const lang = tree.lang;
  const given = (k: string) => (k.startsWith("x:") ? undefined : tree.get<Person>(k)?.names[0]?.given) ?? (incoming.persons.get(k)?.names[0]?.split("/")[0]?.trim() || k);
  const ages = Object.entries(f.ages ?? {}).map(([who, a]) => `${given(who)} ${humanAge(a, lang)}`);
  return [f.value, humanDate(f.date, lang), f.place, f.house && houseWords(lang, f.house), f.age && humanAge(f.age, lang), ...ages, f.cause && ui(lang, "ui.sync.cause", { x: f.cause })].filter(Boolean).join(", ") || "—";
}

/** Who the record names, as a conflict's title says it: "kmotr Jan Novák". */
function partWords(p: SPart, snap: Snapshot, lang: string): string {
  return `${labels(lang)(p.role as LabelKey)} ${partName(p, snap)}`;
}

/** A sex as a conflict's title says it: "muž", "žena", "neznámé". */
function sexWord(sex: string, lang: string): string {
  return ui(lang, sex === "M" ? "ui.show.sex.M" : sex === "F" ? "ui.show.sex.F" : "ui.conflict.sex.U");
}

/** Undo one sync: what it added withdrawn, what it corrected put back, its conflicts closed — each with the reason. */
/**
 * A conflict of the user's edit with what the research holds — or, one of the same fact still open (a sync made it:
 * the research's claim the same), the user's newer word in it (found on Windows: each rename again a conflict of its
 * own, X0003, X0004, X0005). Undo puts the conflict back as it was.
 */
/** The user's edit in a conflict: a new conflict, or the open one of an earlier send updated (its value before said). */
/**
 * The side taken in a conflict of the user's edit in the Strom app (`strom conflict resolve --take`): the user's — a
 * lead corrected in place, citing what the user's edit came from (the family tree that gave the old value no more); a
 * record's fact withdrawn with the reason and the user's a possible fact beside it (as sync.edits user) — or the
 * research's, the fact as it is. What it did, for the person; undefined: nothing to write (no edit kept).
 */
export function takeSide(tree: Tree, x: Conflict, side: "user" | "research", reason: string): string | undefined {
  const did = tookSide(tree, x, side, reason);
  // what of their couple went from the app with a parent asked about: with them, and back with them
  const leaves = x.fact === "PERSON" && x.claims.find((c) => c.note === "the user's edit")?.value === "removed" ? x.subject[0] : undefined;
  if (side === "user" && (x.along?.length || leaves)) {
    const why = `${phrase(tree.lang, "archive.removed")} (${x.id}): ${reason}`;
    const done = (x.along ?? []).flatMap((g) => {
      try {
        return takeAway(tree, g, why);
      } catch (e) {
        // changed since it was asked about: it stays
        if (e instanceof UsageError) return [];
        throw e;
      }
    });
    // (and their marriages without children)
    if (leaves) done.push(...takeCouplesOf(tree, leaves, why));
    if (done.length) update<Conflict>(tree, x.id, "conflict", (c) => ({ ...c, alongBack: remembered(c.alongBack, done) }), { op: "conflict.edit", summary: `${x.id} what went with them taken away` });
  } else if (side === "research" && x.alongBack) {
    undoSteps(tree, JSON.parse(x.alongBack) as Applied[], `decided again (${x.id}): ${reason}`);
    update<Conflict>(tree, x.id, "conflict", ({ alongBack: _b, ...c }) => c as Conflict, { op: "conflict.edit", summary: `${x.id} what went with them back` });
  }
  return did;
}

/**
 * What a question's decision took away, to be put back by the research's side: what was taken away now, and of the times
 * before what this one did not take again — nothing taken now (it was away: decided so again) leaves it as it was.
 */
function remembered(before: string | undefined, done: Applied[]): string {
  const had = before ? (JSON.parse(before) as Applied[]) : [];
  return JSON.stringify([...had.filter((a) => !done.some((b) => b.do === a.do && b.id === a.id)), ...done]);
}

function tookSide(tree: Tree, x: Conflict, side: "user" | "research", reason: string): string | undefined {
  // something deleted in the Strom app: taken away on the person's word — and back when they decide it again
  if (x.gone) {
    const { gone } = x;
    const what = `${gone.ref}${gone.person ? ` ${gone.person}` : ""}`;
    if (side === "user") {
      const done = takeAway(tree, gone, `${phrase(tree.lang, "archive.removed")} (${x.id}): ${reason}`);
      update<Conflict>(tree, x.id, "conflict", (c) => ({ ...c, gone: { ...c.gone!, back: remembered(c.gone!.back, done) } }), { op: "conflict.edit", summary: `${x.id} ${gone.what} of ${what} taken away` });
      return done.length ? `${gone.what} of ${what} taken away` : `${gone.what} of ${what} not in the research any more`;
    }
    if (!gone.back) return undefined;
    undoSteps(tree, JSON.parse(gone.back) as Applied[], `decided again (${x.id}): ${reason}`);
    update<Conflict>(tree, x.id, "conflict", (c) => {
      const { back: _b, ...left } = c.gone!;
      return { ...c, gone: left };
    }, { op: "conflict.edit", summary: `${x.id} ${gone.what} of ${what} back` });
    return `${gone.what} of ${what} back`;
  }
  // a value an older window of the app would set back: written on the person's word — and back when they decide it again
  if (x.older) {
    const keep = (back: Applied[] | undefined, what: string) =>
      update<Conflict>(tree, x.id, "conflict", (c) => {
        const { back: _b, ...left } = c.older!;
        return { ...c, older: { ...left, ...(back ? { back: JSON.stringify(back) } : {}) } };
      }, { op: "conflict.edit", summary: `${x.id} ${what}` });
    if (side === "user") {
      try {
        // (written again after a decision in words: after what was written before, both taken back by the research's side)
        keep([...(x.older.back ? (JSON.parse(x.older.back) as Applied[]) : []), ...writeOlder(tree, x, reason)], "the older window's value written");
      } catch (e) {
        // (taken before, decided in words since: written still)
        if (!(e instanceof UsageError) || e.code !== "older.changed" || sideTaken(x) !== "user" || !x.older.back) throw e;
      }
      return "the older window's value written";
    }
    if (!x.older.back) return undefined;
    undoSteps(tree, JSON.parse(x.older.back) as Applied[], `decided again (${x.id}): ${reason}`);
    keep(undefined, "the newer value back");
    return "the newer value back";
  }
  // an agent's proposal (core/origin.ts): the research's side writes it as the person's act, the user's keeps the value
  if (x.proposal) return side === "research" ? applyProposal(tree, x, reason) || undefined : undefined;
  if (side === "user" && x.parents) {
    // the user's parents: the child moved to their family (made when the research has none of them)
    const { child, from, partners } = x.parents;
    const named = x.parents.to ? tree.get<Family>(x.parents.to) : undefined;
    // (not named: this couple's family all the same — the one the send itself made after it asked, never a second one)
    const target = named && named.type === "family" && !named.retracted ? named : partners.length === 2 ? tree.list<Family>("family").find((f) => !f.retracted && famKey(f.partners) === famKey(partners)) : undefined;
    // refused before anything is written (spec 174 U3 V3), each with its code for the Strom app: the child or a parent no
    // longer in the research, a parent who is the child's descendant, the child moved meanwhile
    const params = (family?: string, person?: string) => ({ id: x.id, child, ...(family ? { family } : {}), ...(person ? { person } : {}) });
    const gone = [child, ...partners].find((id) => {
      const p = tree.get<Person>(id);
      return !p || p.type !== "person" || !!p.retracted || !!p.mergedInto;
    });
    if (gone) throw new UsageError(`${gone === child ? "the child" : "a parent"} of ${x.id} (${gone}) is no longer in the research`, { hint: `strom conflict show ${x.id}`, code: "parents.person-gone", params: params(target?.id, gone) });
    const circle = closesCircle(tree, target?.partners ?? partners, child);
    if (circle) throw new UsageError(`${circle} is a descendant of ${child}: as a parent of ${child} they would be their own ancestor`, { hint: `strom pedigree ${child}`, code: "family.own-ancestor", params: params(target?.id, circle) });
    const old = tree.get<Family>(from);
    // (theirs by the decision before, decided in words since: nothing to move)
    if (sideTaken(x) === "user" && target?.children.some((c) => c.person === child) && !old?.children.some((c) => c.person === child)) return `${child} a child of ${target.id} already`;
    const moved = !old || old.type !== "family" || !!old.retracted || !old.children.some((c) => c.person === child) || !!target?.children.some((c) => c.person === child) || !!target?.partners.includes(child);
    if (moved) throw new UsageError(`${child} is no longer a child of ${from}, or already of ${target?.id ?? "the user's parents"}`, { hint: `strom family show ${from}`, code: "parents.moved", params: params(from) });
    const to = target ?? addFamily(tree, { partners, children: [] });
    const done = moveChild(tree, child, from, to.id, `the user's parents (${x.id}): ${reason}`);
    if (!done) throw new UsageError(`${child} is no longer a child of ${from}, or already of ${to.id}`, { hint: `strom family show ${from}`, code: "parents.moved", params: params(from) });
    update<Conflict>(tree, x.id, "conflict", (c) => ({ ...c, parents: { ...c.parents!, to: to.id, at: done.at } }), { op: "conflict.edit", summary: `${x.id} where ${child} stood in ${from}` });
    return `${child} a child of ${to.id} (${partners.join(" & ")}), no longer of ${from}${done.retracted ? ` — ${from} retracted, nothing left in it` : ""}`;
  }
  if (side === "research" && x.fact === "PERSON" && sideTaken(x) === "user") {
    // decided again: the user's side taken before is taken back — the person as the research had them
    const p = x.subject[0] ? tree.get<Person>(x.subject[0]) : undefined;
    if (!p || p.mergedInto) throw new UsageError(`the person of ${x.id} is no longer in the research`, { hint: `strom conflict show ${x.id}` });
    if (x.claims.find((c) => c.note === "the user's edit")?.value === "removed") {
      if (!p.retracted) return `${p.id} in the tree already`;
      update<Person>(tree, p.id, "person", ({ retracted: _r, ...q }) => q as Person, { op: "person.restore", summary: `${p.id} restored: decided again (${x.id}): ${reason}`, reason });
      return `${p.id} back in the tree`;
    }
    if (p.retracted) return `${p.id} removed already`;
    retractPerson(tree, p.id, `decided again (${x.id}): ${reason}`);
    return `${p.id} removed`;
  }
  if (side === "research" && x.edit?.became) {
    // decided again: the research's fact as it was, the user's no more
    const { became } = x.edit;
    if (!eventById(tree, x.edit.event)?.retracted) return undefined;
    const why = `decided again (${x.id}): ${reason}`;
    restoreEvent(tree, x.edit.event, became.was, why);
    if (eventById(tree, became.id) && !eventById(tree, became.id)!.retracted) retractEvent(tree, became.id, why);
    update<Conflict>(tree, x.id, "conflict", (c) => {
      const { became: _b, ...left } = c.edit!;
      return { ...c, edit: left };
    }, { op: "conflict.edit", summary: `${x.id} ${x.edit.event} back` });
    return `${x.edit.event} back, ${became.id} withdrawn`;
  }
  if (side === "research") return undefined;
  // a person removed by an earlier send whom another copy edited: back in the tree, with those edits and their family
  // links (kept in the record all along)
  if (x.fact === "PERSON") {
    const p = x.subject[0] ? tree.get<Person>(x.subject[0]) : undefined;
    if (!p || p.mergedInto) throw new UsageError(`the person of ${x.id} is no longer in the research`, { hint: `strom conflict show ${x.id}` });
    // removed in an older copy of the app, edited since in another: removed on the person's word
    if (x.claims.find((c) => c.note === "the user's edit")?.value === "removed") {
      if (p.retracted) return `${p.id} removed already`;
      retractPerson(tree, p.id, `the user's edit (${x.id}): ${reason}`);
      return `${p.id} removed`;
    }
    if (!p.retracted) return `${p.id} in the tree already`;
    update<Person>(tree, p.id, "person", ({ retracted: _r, ...q }) => q as Person, { op: "person.restore", summary: `${p.id} restored: the user's edit (${x.id}): ${reason}`, reason });
    return `${p.id} back in the tree`;
  }
  // a title of the name the user gave in the Strom app ("" taken off): on the name the person is shown by
  if (!x.edit && (x.fact === "NPFX" || x.fact === "NSFX")) {
    const user = x.claims.find((c) => c.note === "the user's edit");
    const p = x.subject[0] ? tree.get<Person>(x.subject[0]) : undefined;
    if (!p || p.retracted || !user) throw new UsageError(`the person of ${x.id} is no longer in the research`, { hint: `strom conflict show ${x.id}` });
    const part = x.fact === "NPFX" ? "before" : "after";
    const from = user.source && tree.get(user.source)?.type === "source" ? { source: user.source, locator: "title" } : undefined;
    setTitle(tree, p.id, part, user.value, from, `the user's edit (${x.id}): ${reason}`);
    return `${p.id}: ${titledName(primaryName(tree.get<Person>(p.id)!))}`;
  }
  // the name the user chose in the Strom app to show the person by (spec 024): marked, or none marked
  if (x.primary) {
    const user = x.claims.find((c) => c.note === "the user's edit");
    const p = x.subject[0] ? tree.get<Person>(x.subject[0]) : undefined;
    if (!p || p.retracted || !user) throw new UsageError(`the person of ${x.id} is no longer in the research`, { hint: `strom conflict show ${x.id}` });
    // (both surnames, spec 192: "both:Given /Surname/")
    const wanted = readMarkValue(user.value);
    const target = wanted.text ? p.names.find((n) => sameWords(n, parseName(wanted.text))) : null;
    if (target === undefined) throw new UsageError(`${p.id} has no name ${wanted.text} any more`, { hint: `strom person show ${p.id}` });
    const both = wanted.both && !!target;
    if (target ? !target.primary || !!target.both !== both : p.names.some((n) => n.primary)) markPrimaryName(tree, p.id, target ? gedcomName(target) : undefined, `the user's edit (${x.id}): ${reason}`, undefined, both);
    return `${p.id} shown as ${gedcomName(shownName(tree.get<Person>(p.id)!))}`;
  }
  // a name or a sex the user gave in the Strom app (found on Mac: --take refused for them, only for facts and parents)
  if (!x.edit && (x.fact === "NAME" || x.fact === "SEX")) {
    const owner = x.subject[0];
    const user = x.claims.find((c) => c.note === "the user's edit");
    const p = owner ? tree.get<Person>(owner) : undefined;
    if (!p || p.retracted || !user?.value) throw new UsageError(`the person of ${x.id} is no longer in the research`, { hint: `strom conflict show ${x.id}` });
    if (x.fact === "SEX") {
      editPerson(tree, p.id, { sex: user.value }, `the user's edit (${x.id}): ${reason}`);
      return `${p.id}: ${user.value}`;
    }
    // shown by the user's name from now on, the record's kept beside it (the user's was kept as another form meanwhile)
    const words = (v: string) => foldText(v.replace(/\//g, " ")).replace(/\s+/g, " ").trim();
    const kept = p.names.find((n) => words(`${n.given} ${n.surname}`) === words(user.value));
    const from = user.source && tree.get(user.source)?.type === "source" && !kept?.citations?.some((c) => c.source === user.source) ? { source: user.source, locator: "name" } : undefined;
    const { name } = addName(tree, p.id, { name: user.value, first: true, ...(from ? { citation: from } : {}) });
    return `${p.id} shown as ${gedcomName(name)}`;
  }
  if (!x.edit) return undefined;
  refuseShared(tree, x.edit.event);
  const mine = eventById(tree, x.edit.event);
  const owner = x.subject[0];
  // (withdrawn by the decision before, decided in words since: the user's stands in its place)
  const became = x.edit.became ? eventById(tree, x.edit.became.id) : undefined;
  if (mine?.retracted && became && !became.retracted) return `${mine.id} withdrawn already, ${became.id} the user's: ${describe(became)}`;
  if (!mine || mine.retracted || !owner) throw new UsageError(`the fact of ${x.id} (${x.edit.event}) is no longer in the research`, { hint: `strom conflict show ${x.id}` });
  const user = x.claims.find((c) => c.note === "the user's edit");
  // where the user's value came from: the sources they gave it in the app (where in them), and their edits' source
  // (never the records of the fact it goes in the place of: they say that one's value and stay with it, B091)
  const own = recordBacked(tree, mine) ? new Set(mine.citations.map((c) => c.source)) : new Set<string>();
  const cited = [...(x.edit.cites ?? []).filter((c) => !own.has(c.source)), ...(user?.source && tree.get(user.source)?.type === "source" ? [{ source: user.source, locator: mine.kind }] : [])].filter((c, i, all) => !!tree.get<Source>(c.source) && all.findIndex((y) => y.source === c.source) === i);
  // a fact that is its value (an occupation) with the value taken off is no fact: withdrawn, nothing in its place (B-1)
  if (bare({ kind: mine.kind, ...(x.edit.value ? { value: x.edit.value } : {}) })) {
    retractEvent(tree, mine.id, `the user's edit wins (${x.id}): ${reason}`);
    return `${mine.id} withdrawn`;
  }
  if (recordBacked(tree, mine)) {
    retractEvent(tree, mine.id, `the user's edit wins (${x.id}): ${reason}`);
    // (what the edit is not about stays with it: the app has it still, or never had it — a value it has no field for)
    const value = x.edit.value ?? (VALUE_KINDS.has(kindOf(mine.kind)) || (kindOf(mine.kind) === "EVEN" && !wordsNoted(mine)) ? undefined : mine.value);
    const rest = { ...(mine.cause ? { cause: mine.cause } : {}), ...(mine.age ? { age: mine.age } : {}), ...(mine.ages ? { ages: mine.ages } : {}), ...(mine.house ? { house: mine.house } : {}), ...(mine.note ? { note: mine.note } : {}), ...(mine.participants?.length ? { participants: mine.participants } : {}) };
    const { event } = addEvent(tree, owner, { ...rest, kind: mine.kind, ...(x.edit.date ? { date: x.edit.date } : {}), ...(x.edit.place ? { place: x.edit.place } : {}), ...(value ? { value } : {}), ...(mine.label ? { label: mine.label } : {}), status: "possible", citations: cited });
    if (!x.edit.alt) countsFirst(tree, owner, event.id);
    update<Conflict>(tree, x.id, "conflict", (c) => ({ ...c, edit: { ...c.edit!, became: { id: event.id, was: mine.status } } }), { op: "conflict.edit", summary: `${x.id} ${event.id} instead of ${mine.id}` });
    return `${mine.id} withdrawn, ${event.id} the user's: ${describe(event)}`;
  }
  editEvent(tree, mine.id, { date: x.edit.date ?? "", place: x.edit.place ?? "", ...(x.edit.value !== undefined ? { value: x.edit.value } : {}) }, `the user's edit (${x.id}): ${reason}`);
  update<Person | Family>(tree, owner, owner.startsWith("F") ? "family" : "person", (o) => ({
    ...o,
    events: o.events.map((e) => (e.id === mine.id ? { ...e, citations: [...e.citations.filter((c) => !cited.length || tree.get<Source>(c.source)?.kind !== "family-tree" || cited.some((y) => y.source === c.source)), ...cited.filter((y) => !e.citations.some((c) => c.source === y.source))] } : e)),
  }), { op: "event.cite", summary: `${mine.id} cites what the user's edit came from (${x.id})` });
  if (!x.edit.alt) countsFirst(tree, owner, mine.id);
  return `${mine.id}: ${describe({ ...mine, ...x.edit })}`;
}

/** Whether a fact of the file is the one the app shows of its kind: the first one (its alternative births come after). */
function shownFact(tree: Tree, incoming: Snapshot, owner: string, f: SFact): boolean {
  const first = ownerIn(tree, incoming, owner)?.facts.find((o) => kindOf(o.kind) === kindOf(f.kind));
  return !first || factKey(first) === factKey(f);
}

/**
 * What the person said of a fact there is one of (a birth, a death, a wedding) counts before the others of its kind the
 * research has: else a better-supported one was the one the app showed after a load, not the one chosen (N6).
 */
function countsFirst(tree: Tree, owner: string, event: string): void {
  const of = tree.get<Person | Family>(owner);
  const mine = of?.events.find((e) => e.id === event);
  if (!of || !mine || !ONE.has(kindOf(mine.kind)) || !of.events.some((e) => e.id !== event && e.kind === mine.kind && !e.retracted)) return;
  update<Person | Family>(tree, of.id, of.type, (o) => ({
    ...o,
    events: o.events.map((e) => (e.id === event ? { ...e, chosen: now() } : e)),
  }), { op: "event.edit", summary: `${event} the person's choice: before the other ${mine.kind} of ${of.id}` });
}

/** The index of someone a fact names: a person by their ID, else by the name, in that role. */
const participantAt = (list: Participant[], w: { role?: string | undefined; person?: string | undefined; name?: string | undefined }) =>
  list.findIndex((x) => x.role === w.role && (w.person ? x.person === w.person : !x.person && nameKey(x.name ?? "") === nameKey(w.name ?? "")));

/**
 * What the user deleted in the Strom app taken away from the research, each with its history: what was written, as a send
 * writes it (`undoSteps` puts it back). Nothing where the research has it no more; refused (UsageError) where it was
 * changed since it was asked about.
 */
export function takeAway(tree: Tree, g: ConflictGone, why: string): Applied[] {
  const out: Applied[] = [];
  const type = g.ref.startsWith("F") ? "family" : "person";
  const changed = () => new UsageError(`the ${g.what} of ${g.ref} changed since it was asked about: nothing taken away`, { hint: g.ref.startsWith("E") ? "strom event show" : `strom ${type} show ${g.ref}`, code: "gone.changed", params: { id: g.ref } });
  if (g.what === "contact") {
    const p = tree.get<Person>(g.ref);
    const had = p?.contact?.emails ?? [];
    const left = had.filter((x) => x.toLowerCase() !== (g.text ?? "").toLowerCase());
    if (!p || p.retracted || left.length === had.length) return out;
    update<Person>(tree, p.id, "person", (x) => withEmails(x, left), { op: "person.edit", summary: `${p.id} contact: an e-mail taken off`, reason: why });
    return [{ do: "contact.edit", id: p.id, before: JSON.stringify(had) }];
  }
  if (g.what === "main") {
    refuseShared(tree, g.ref);
    const e = eventById(tree, g.ref);
    const owner = ownerOf(tree, g.ref);
    if (!e || e.retracted || !owner) return out;
    const mains = e.citations.filter((c) => c.main);
    if (!mains.some((c) => c.source === g.text)) return out;
    update<Person | Family>(tree, owner.id, owner.type, (o) => ({ ...o, events: o.events.map((x) => (x.id === e.id ? { ...x, citations: x.citations.map(({ main: _m, ...c }) => c) } : x)) }), { op: "event.main", summary: `${e.id} main citation ${g.text} taken off`, reason: why });
    return [{ do: "event.main", id: e.id, before: JSON.stringify(mains.map((c) => ({ source: c.source, locator: c.locator ?? null, main: c.main }))) }];
  }
  if (g.what === "cite") {
    const rec = tree.get<Person | Family>(g.ref);
    if (!rec || rec.retracted || !ownCites(rec).some((c) => c.source === g.text)) return out;
    const off = <T extends { citations?: Citation[] }>(x: T): T => {
      if (!x.citations?.some((c) => c.source === g.text)) return x;
      const { citations, ...rest } = x;
      const left = citations.filter((c) => c.source !== g.text);
      return { ...rest, ...(left.length ? { citations: left } : {}) } as T;
    };
    const before = rec.type === "person" ? rec.names.map((n) => ({ name: `${n.given}|${n.surname}`, citations: n.citations ?? [] })) : [{ citations: rec.citations ?? [] }];
    const why1 = { op: rec.type === "person" ? "name.cite" : "family.cite", summary: `${rec.id} cites no more ${g.text}`, reason: why };
    if (rec.type === "person") update<Person>(tree, rec.id, "person", (p) => ({ ...p, names: p.names.map(off) }), why1);
    else update<Family>(tree, rec.id, "family", off, why1);
    return [{ do: "own.uncite", id: rec.id, before: JSON.stringify({ source: g.text, was: before }) }];
  }
  if (g.what === "source") {
    const s = tree.get<Source>(g.ref);
    const off = GONE_FIELDS.filter((f) => g.details?.includes(GONE_FIELD_NAME[f]) && !!s?.[f]);
    if (!s || s.retracted || !off.length) return out;
    // only what is taken off: two such of one source are put back each on its own
    const before = JSON.stringify(Object.fromEntries(off.map((f) => [f, s[f]])));
    update<Source>(
      tree,
      s.id,
      "source",
      (x) => {
        const y = { ...x };
        for (const f of off) delete y[f];
        return y;
      },
      { op: "source.sync", summary: `${s.id} (removed: ${off.join(", ")}) (${why})` },
    );
    return [{ do: "source.takeoff", id: s.id, before }];
  }
  if (g.what === "mediaDate") {
    const rec = tree.get<Input>(g.ref);
    if (!rec || rec.retracted || !rec.date) return out;
    if (g.text && rec.date !== g.text) throw changed();
    const before = mediaKeptOf(rec);
    update<Input>(tree, rec.id, "input", ({ date: _d, ...x }) => x as Input, { op: "input.media", summary: `${rec.id} date ${rec.date} taken off`, reason: why });
    return [{ do: "input.media.edit", id: rec.id, before }];
  }
  if (g.what === "place") {
    const p = tree.get<Place>(g.ref);
    if (!p || p.retracted || !p.coords) return out;
    if (g.text && `${p.coords.lat} ${p.coords.lon}` !== g.text) throw changed();
    // not located by the person's word: the research does not put it back on the map by itself (core/placeid.ts)
    update<Place>(tree, p.id, "place", ({ coords: _c, locating, ...x }) => ({ ...x, unlocated: "its position taken off by the person", locating: { ...byPerson(locating), at: now() } }), { op: "place.edit", summary: `${p.id} position ${p.coords.lat}, ${p.coords.lon} taken off`, reason: why });
    return [{ do: "place.edit", id: p.id, before: JSON.stringify({ coords: p.coords, unlocated: p.unlocated, locating: p.locating ?? null }) }];
  }
  if (g.what === "house") return takeHouseWord(tree, g.ref, g.details ?? [], g.text, why, changed).map((e) => ({ do: "house.edit" as const, id: e.id, before: e.before }));
  if (g.what === "fact" || g.what === "detail" || g.what === "part") {
    refuseShared(tree, g.ref);
    const e = eventById(tree, g.ref);
    if (!e || e.retracted) return out;
    if (g.what === "fact") {
      retractEvent(tree, e.id, why);
      return [{ do: "event.retract", id: e.id, before: e.status }];
    }
    if (g.what === "detail") {
      const had = detailsOf(e);
      const keys = (g.details ?? []).filter((d) => !!had[d]);
      if (!keys.length) return out;
      editEvent(tree, e.id, detailEdit(Object.fromEntries(keys.map((d) => [d, ""]))), why);
      return [{ do: "event.detail", id: e.id, before: JSON.stringify(Object.fromEntries(keys.map((d) => [d, had[d]!]))), after: detailsNow(tree, e.id, keys) }];
    }
    const before = e.participants ?? [];
    const at = participantAt(before, g);
    const owner = ownerOf(tree, e.id);
    if (at < 0 || !owner) return out;
    update<Person | Family>(tree, owner.id, owner.type, (o) => ({ ...o, events: o.events.map((x) => (x.id === e.id ? ({ ...x, participants: before.filter((_, i) => i !== at) } as Event) : x)) }), {
      op: "event.edit",
      summary: `${e.id} ${e.kind} participants: -${g.role} ${g.name ?? g.person ?? "?"}`,
      reason: why,
    });
    return [{ do: "event.parts", id: e.id, before: JSON.stringify(before) }];
  }
  if (g.ref.startsWith("E")) {
    // the note of a fact, or of someone it names
    refuseShared(tree, g.ref);
    const e = eventById(tree, g.ref);
    const owner = ownerOf(tree, g.ref);
    if (!e || e.retracted || !owner) return out;
    if (g.role) {
      const before = e.participants ?? [];
      const at = participantAt(before, g);
      if (at < 0 || !before[at]!.note) return out;
      update<Person | Family>(tree, owner.id, owner.type, (o) => ({ ...o, events: o.events.map((x) => (x.id === e.id ? ({ ...x, participants: before.map(({ note, ...y }, i) => (i === at || !note ? y : { ...y, note })) } as Event) : x)) }), { op: "event.edit", summary: `${e.id} ${e.kind} participants: ~${g.role} ${g.name ?? g.person ?? "?"} (the note "${truncateText(before[at]!.note ?? "", 80)}" taken off)`, reason: why });
      return [{ do: "event.parts", id: e.id, before: JSON.stringify(before) }];
    }
    if (!e.note) return out;
    const edits = [...(e.noteEdits ?? []), { text: e.note, at: now(), by: tree.actor, reason: why }];
    update<Person | Family>(tree, owner.id, owner.type, (o) => ({
      ...o,
      events: o.events.map((x) => {
        if (x.id !== e.id) return x;
        const { note: _n, ...rest } = x;
        return { ...rest, noteEdits: edits } as Event;
      }),
    }), { op: "note.edit", summary: `${e.id} note taken off`, reason: why });
    return [{ do: "event.note", id: e.id, before: JSON.stringify({ note: e.note, now: "", edits: e.noteEdits?.length ?? 0 }) }];
  }
  const rec = tree.get<Person | Family>(g.ref);
  if (!rec || rec.retracted) return out;
  if (rec.type === "family") {
    if (g.what === "relation") {
      const link = rec.children.find((x) => x.person === g.person);
      if (!link || (link.relation === "birth" && !link.relations)) return out;
      update<Family>(tree, rec.id, "family", (f) => ({ ...f, children: f.children.map((x) => (x.person === link.person ? { person: x.person, relation: "birth" as const } : x)) }), { op: "family.edit", summary: `${rec.id} ${link.person} the couple's own child`, reason: why });
      return [{ do: "child.relation", id: rec.id, before: JSON.stringify(link) }];
    }
    if (g.what === "child") {
      const link = rec.children.find((x) => x.person === g.person);
      if (!link) return out;
      return [removeChild(tree, rec, link, why)];
    }
    if (g.what === "partner") {
      const at = rec.partners.indexOf(g.person ?? "");
      if (at < 0) return out;
      update<Family>(tree, rec.id, "family", (f) => ({ ...f, partners: f.partners.filter((x) => x !== g.person) }), { op: "family.edit", summary: `${rec.id} partner ${g.person} removed: ${phrase(tree.lang, "archive.removed")}`, reason: why });
      return [{ do: "partner.remove", id: rec.id, before: JSON.stringify({ partner: g.person, at, ...(rec.husb ? { husb: rec.husb } : {}) }) }];
    }
    if (g.what === "couple") {
      // the couple, not the parents of their children: no couple any more — with no child, nothing is left of the family
      for (const e of rec.events.filter((x) => !x.retracted)) {
        retractEvent(tree, e.id, why);
        out.push({ do: "event.retract", id: e.id, before: e.status });
      }
      // (one of them removed, and every child: nothing left either)
      const alone = !rec.children.length || (rec.partners.some((p) => !!tree.get<Person>(p)?.retracted) && !rec.children.some((c) => !!resolve(tree, c.person)));
      if (!alone && rec.noCouple) return out;
      update<Family>(tree, rec.id, "family", (f) => ({ ...f, ...(alone ? { retracted: { at: now(), reason: why } } : { noCouple: true as const }) }), { op: alone ? "family.retract" : "family.edit", summary: `${rec.id} ${alone ? "retracted" : "no couple"}: ${phrase(tree.lang, "archive.removed")}`, reason: why });
      out.push({ do: "family.couple", id: rec.id, before: JSON.stringify(rec.noCouple ? { noCouple: true } : {}) });
      return out;
    }
  }
  if (g.what === "name" && rec.type === "person") {
    const at = rec.names.findIndex((n) => n !== primaryName(rec) && nameKey(gedcomName(n)) === nameKey(g.text ?? ""));
    if (at < 0) return out;
    const name = rec.names[at]!;
    if (name.kind !== "married") {
      retractName(tree, rec.id, gedcomName(name), why);
      return [{ do: "name.retract", id: rec.id, before: gedcomName(name) }];
    }
    update<Person>(tree, rec.id, "person", (x) => ({ ...x, names: x.names.filter((_, i) => i !== at) }), { op: "name.remove", summary: `${rec.id} name ${gedcomName(name)} removed: ${phrase(tree.lang, "archive.removed")}`, reason: why });
    return [{ do: "name.drop", id: rec.id, before: JSON.stringify({ name, at }) }];
  }
  if (g.what === "note") {
    const i = rec.notes.findIndex((n) => n.at === g.at);
    if (i < 0) return out;
    const note = rec.notes[i]!;
    const off = new Set((g.text ?? "").split("\n").map(noteLine));
    const lines = noteWhole(note).split("\n").filter((l) => noteLine(l));
    const left = lines.filter((l) => !off.has(noteLine(l)));
    if (left.length === lines.length) throw changed();
    if (left.length) editNote(tree, rec.id, i + 1, left.join("\n"), why);
    else retractNote(tree, rec.id, i + 1, why);
    return [{ do: "note.gone", id: rec.id, before: JSON.stringify(note) }];
  }
  if (g.what === "story") {
    if (!rec.story) return out;
    if (storyText(rec.story.text) !== g.text) throw changed();
    const { story } = rec;
    const before = JSON.stringify({ story, retractedStories: rec.retractedStories ?? [] });
    update<Person | Family>(tree, rec.id, type, (o) => {
      const { story: _s, ...rest } = o;
      return { ...rest, retractedStories: [...(o.retractedStories ?? []), { ...story, retracted: { at: now(), by: tree.actor, reason: why } }] } as Person | Family;
    }, { op: "story.retract", summary: `${rec.id} story taken off (${[...story.text].length} characters): ${why}`, reason: why });
    return [{ do: "story.edit", id: rec.id, before, after: JSON.stringify(null) }];
  }
  return out;
}

/** What was deleted in the app as its question says it: whose, what, and how the research has it. None: the research has it no more. */
export function goneQuestion(tree: Tree, c: Change, g: ConflictGone, incoming: Snapshot): { owner: string; fact: string; who: string; what: string; text: string; removed: string; source?: string } | undefined {
  const lang = tree.lang;
  const plain = (n: string) => n.replace(/\//g, "").replace(/\s+/g, " ").trim();
  const nameIn = (id: string) => {
    const p = tree.get<Person>(id);
    return p?.names[0] ? plain(gedcomName(primaryName(p))) : id;
  };
  const couple = (id: string) => (tree.get<Family>(id)?.partners ?? []).map(nameIn).join(" & ") || id;
  const removed = phrase(lang, "archive.removed");
  const say = (k: "child" | "relation" | "partner" | "couple" | "name" | "note" | "story" | "contact" | "main" | "source" | "mediaDate" | "place" | "cite") => ui(lang, `ui.conflict.gone.${k}`);
  const oneLine = (t: string) => t.replace(/\s*\n\s*/gu, " / ").trim();
  if (g.ref.startsWith("E")) {
    const e = eventById(tree, g.ref);
    const o = ownerOf(tree, g.ref);
    if (!e || e.retracted || !o) return undefined;
    const kind = eventName(e.kind, lang, e.label);
    const base = { owner: o.id, fact: e.kind, who: o.type === "family" ? couple(o.id) : nameIn(o.id), removed, ...(e.citations[0]?.source ? { source: e.citations[0].source } : {}) };
    if (g.what === "fact") return { ...base, what: kind, text: factWords(tree, incoming, e) };
    if (g.what === "main") return e.citations.some((x) => x.main && x.source === g.text) ? { ...base, what: `${kind}, ${say("main")}`, text: tree.get<Source>(g.text!)?.title ?? g.text!, source: g.text! } : undefined;
    if (g.what === "detail") {
      const d = detailsOf(e);
      const only = Object.fromEntries((g.details ?? []).filter((k) => !!d[k]).map((k) => [k, d[k]!]));
      const ages = Object.fromEntries(Object.entries(only).filter(([k]) => k.startsWith("ages:")).map(([k, v]) => [k.slice(5), v]));
      return { ...base, what: kind, text: factWords(tree, incoming, { ...(only.house ? { house: only.house } : {}), ...(only.age ? { age: only.age } : {}), ...(only.cause ? { cause: only.cause } : {}), ...(Object.keys(ages).length ? { ages } : {}) }) };
    }
    const at = participantAt(e.participants ?? [], g);
    if (g.role && at < 0) return undefined;
    const x = g.role ? e.participants![at]! : undefined;
    const named = x ? `${labels(lang)(x.role as LabelKey)} ${x.person ? nameIn(x.person) : (x.name ?? "?")}` : "";
    if (g.what === "part") return { ...base, what: kind, text: named };
    const note = oneLine((x ? x.note : e.note) ?? "");
    return note ? { ...base, what: [kind, named, say("note")].filter(Boolean).join(", "), text: `„${truncateText(note, 120)}“` } : undefined;
  }
  if (g.what === "cite") {
    const rec = tree.get<Person | Family>(g.ref);
    if (!rec || rec.retracted || !ownCites(rec).some((x) => x.source === g.text)) return undefined;
    return { owner: rec.id, fact: "SOUR", who: rec.type === "family" ? couple(rec.id) : nameIn(rec.id), what: say("cite"), text: tree.get<Source>(g.text!)?.title ?? g.text!, removed, source: g.text! };
  }
  if (g.what === "source" || g.what === "mediaDate" || g.what === "place" || g.what === "house") return fieldQuestion(tree, g, removed);
  const rec = tree.get<Person | Family>(g.ref);
  if (!rec || rec.retracted) return undefined;
  if (rec.type === "family") {
    const source = rec.citations?.[0]?.source;
    const src = source ? { source } : {};
    if (g.what === "child" || g.what === "relation") {
      const link = rec.children.find((x) => x.person === g.person);
      if (!link) return undefined;
      const ties = [...new Set([link.relation, ...Object.values(link.relations ?? {})])].filter((x) => x !== "birth");
      return { owner: g.person!, fact: "CHIL", who: nameIn(g.person!), what: say(g.what), text: g.what === "child" ? couple(rec.id) : `${ties.map((x) => labels(lang)((x === "unknown" ? "unknownRelation" : x) as LabelKey)).join(", ")} (${couple(rec.id)})`, removed, ...src };
    }
    if (g.what === "partner") {
      const others = rec.partners.filter((x) => x !== g.person);
      return rec.partners.includes(g.person ?? "") ? { owner: g.person!, fact: "FAMS", who: nameIn(g.person!), what: say("partner"), text: [...others, ...(others.length ? [] : rec.children.map((x) => x.person))].map(nameIn).join(", ") || rec.id, removed, ...src } : undefined;
    }
    if (g.what === "couple") {
      const facts = rec.events.filter((e) => !e.retracted).map((e) => `${eventName(e.kind, lang, e.label)} ${factWords(tree, incoming, e)}`.replace(/ —$/u, ""));
      return { owner: rec.partners[0] ?? rec.id, fact: "FAMS", who: couple(rec.id), what: say("couple"), text: facts.join("; ") || couple(rec.id), removed, ...src };
    }
  }
  const base = { owner: rec.id, who: rec.type === "family" ? couple(rec.id) : nameIn(rec.id), removed };
  if (g.what === "contact") return rec.type === "person" && rec.contact?.emails?.some((x) => x.toLowerCase() === g.text?.toLowerCase()) ? { ...base, fact: "EMAIL", what: say("contact"), text: g.text! } : undefined;
  if (g.what === "name") return { ...base, fact: "NAME", what: say("name"), text: plain(g.text ?? "") };
  if (g.what === "note") {
    const n = rec.notes.find((x) => x.at === g.at);
    return n ? { ...base, fact: "NOTE", what: say("note"), text: `„${truncateText(oneLine(noteWhole(n)), 120)}“` } : undefined;
  }
  if (g.what === "story") return rec.story ? { ...base, fact: "_STORY", what: say("story"), text: `„${truncateText(oneLine(rec.story.text), 120)}“` } : undefined;
  return undefined;
}

/**
 * The question of what of a source, a file, a place or a house the user took off in the app: asked at the first person
 * it concerns (a conflict is always of somebody, for the app to show it at), else at the record itself.
 */
function fieldQuestion(tree: Tree, g: ConflictGone, removed: string): { owner: string; fact: string; who: string; what: string; text: string; removed: string; source?: string } | undefined {
  const lang = tree.lang;
  const rec = tree.get<Source | Input | Place | House>(g.ref);
  if (!rec || rec.retracted) return undefined;
  const owners = (): (Person | Family)[] => [...tree.list<Person>("person"), ...tree.list<Family>("family")].filter((x) => !x.retracted);
  const withFact = (fn: (e: Event) => boolean) => owners().find((x) => x.events.some((e) => !e.retracted && fn(e)))?.id ?? rec.id;
  if (rec.type === "source") {
    const had = GONE_FIELDS.filter((f) => g.details?.includes(GONE_FIELD_NAME[f]) && rec[f]?.trim());
    if (!had.length) return undefined;
    const owner = owners().find((x) => [...(x.type === "family" ? (x.citations ?? []) : []), ...x.events.flatMap((e) => (e.retracted ? [] : e.citations))].some((c) => c.source === rec.id))?.id ?? rec.id;
    return { owner, fact: "SOUR", who: `„${truncateText(rec.title, 60)}“`, what: ui(lang, had.includes("transcript") ? "ui.conflict.gone.source.text" : "ui.conflict.gone.source"), text: truncateText(had.map((f) => rec[f]!.replace(/\s*\n\s*/gu, " / ")).join(", "), 120), removed, source: rec.id };
  }
  if (rec.type === "input") {
    if (!rec.date) return undefined;
    const owner = rec.links?.find((l) => !l.retracted && /^[PF]/u.test(l.ref))?.ref ?? rec.id;
    return { owner, fact: "_DATE", who: `„${truncateText(rec.title || rec.name, 60)}“`, what: ui(lang, "ui.conflict.gone.mediaDate"), text: humanDate(rec.date, lang), removed };
  }
  if (rec.type === "place") {
    if (!rec.coords) return undefined;
    const names = new Set(rec.names.map((n) => placeKey(n.name)));
    return { owner: withFact((e) => !!e.place && names.has(placeKey(e.place))), fact: "PLAC", who: rec.names[0]?.name ?? rec.id, what: ui(lang, "ui.conflict.gone.place"), text: `${rec.coords.lat}, ${rec.coords.lon}`, removed };
  }
  const item = g.details?.[0] ?? "";
  const what = item.split(":")[0] as "name" | "same" | "notSame" | "location" | "hideLocation" | "reveal";
  const ref = item.slice(item.indexOf(":") + 1);
  const other = what === "same" || what === "notSame" ? tree.get<House>(ref) : undefined;
  const has = what === "name" ? rec.name : what === "same" ? rec.same?.includes(ref) || other?.same?.includes(rec.id) : what === "notSame" ? rec.notSameAs?.includes(ref) || other?.notSameAs?.includes(rec.id) : what === "location" ? rec.location : what === "hideLocation" ? rec.hideLocation : rec.reveal?.includes(ref);
  if (!has) return undefined;
  const town = tree.get<Place>(rec.place);
  const names = new Set((town?.names ?? []).map((n) => placeKey(n.name)));
  const text = what === "name" ? rec.name! : what === "location" ? `${rec.location!.lat}, ${rec.location!.lon}` : other ? houseWords(lang, other.house) : what === "reveal" ? ref : ui(lang, "ui.conflict.gone.house.hidden");
  return { owner: withFact((e) => !!e.place && names.has(placeKey(e.place)) && e.house === rec.house), fact: "_HOUSE", who: `${town?.names[0]?.name ?? ""} ${houseWords(lang, rec.house)}`.trim(), what: ui(lang, `ui.conflict.gone.house.${what}`), text, removed };
}

/** What the user took off in the app of a field (a change `field.gone`), as its question says it — for the plan (strom sync). */
export const goneWords = (tree: Tree, c: Change, incoming: Snapshot) => (c.deleted && c.deleted.what !== "person" ? goneQuestion(tree, c, c.deleted, incoming) : undefined);

/** A child's parents as a conflict names them: "Jan Novák & Marie Nováková" (one unknown: the one known). */
function parentsText(tree: Tree, incoming: Snapshot, keys: string[]): string {
  const shown = (k: string) => {
    const x = k.startsWith("x:") ? undefined : tree.get<Person>(k);
    return (x ? gedcomName(primaryName(x)) : (incoming.persons.get(k)?.names[0] ?? k)).replace(/\//g, "").replace(/\s+/g, " ").trim();
  };
  return keys.map(shown).join(" & ") || "?";
}

/**
 * The earlier send of the Strom app whose edit a fact of the research is now (spec 094 K2.2): the newest send not taken
 * back that wrote it, its value still as that send left it — its input and device. None when someone changed it since
 * (an agent, the person by hand) or the value is not the user's (an agent's, a record's).
 */
export function sentBefore(tree: Tree, event: string): { input: string; client?: AppClient } | undefined {
  const now = tree.factOwners(event).length === 1 ? eventById(tree, event) : undefined;
  if (!now) return undefined;
  const sends = tree
    .list<SyncInput>("input")
    .filter((i) => i.sync && !i.sync.undone)
    .sort((a, b) => b.created.localeCompare(a.created) || idOrder(b.id, a.id));
  for (const i of sends) {
    const wrote = i.sync!.applied.filter((a) => a.id === event && (a.do === "event.edit" || a.do === "event.add" || a.do === "event.detail"));
    if (!wrote.length) continue;
    const edit = wrote.find((a) => a.do === "event.edit");
    const after = edit && typeof edit.after === "object" ? edit.after : undefined;
    // changed since that send (by the research, by hand): the research's value, not the send's; a send that kept no
    // value it wrote (one that added the fact, one before spec 094): the send's while the value is the user's
    if (after ? (["date", "place", "value"] as const).some((f) => (now[f] ?? "") !== (after[f] ?? "")) : now.origin?.by !== "user") return undefined;
    return { input: i.id, ...(i.sync!.client ? { client: i.sync!.client } : {}) };
  }
  return undefined;
}

/** The same thing deleted in the app (or neither anything deleted): which, whatever it says now. */
export const sameGone = (a: ConflictGone | undefined, b: ConflictGone | undefined): boolean =>
  a && b ? a.what === b.what && a.ref === b.ref && (a.person ?? "") === (b.person ?? "") && (a.role ?? "") === (b.role ?? "") && nameKey(a.name ?? "") === nameKey(b.name ?? "") && (a.at ?? "") === (b.at ?? "") && (!["name", "contact", "cite"].includes(a.what) || nameKey(a.text ?? "") === nameKey(b.text ?? "")) && (a.details ?? []).join() === (b.details ?? []).join() : !a && !b;

/** The send (its mark, R…) whose sync asked a question. */
function askedBySend(tree: Tree, x: Conflict): string | undefined {
  const input = tree.list<SyncInput>("input").find((i) => i.sync?.applied.some((a) => a.do === "conflict.add" && a.id === x.id))?.id;
  return input ? receivedAll(tree.root).find((r) => r.input === input)?.intake : undefined;
}

/** The questions a sync would have asked again, open with the very same value already: nothing written by it. */
const ASKED_AGAIN = new WeakMap<Applied[], Set<string>>();
/** Whether the window a sync comes from knows what the user said in an open question (applySync): by the sync's list of what it wrote. */
const SAID_BEFORE = new WeakMap<Applied[], (open: Conflict) => boolean>();
/**
 * Of a send of the app: the state its window stands on (_STROM_BASE; an app that does not say: _STROM_SINCE) has that
 * value — the window said it itself. A file that names no tree of the app: undefined — its one question is edited, as ever.
 */
function saidBefore(tree: Tree, incoming: Snapshot): ((open: Conflict) => boolean) | undefined {
  if (!incoming.appTree) return undefined;
  const on = incoming.standsOn ?? incoming.since;
  let held: Snapshot | null | undefined;
  return (x) => {
    if (held === undefined) held = (on && on !== "unsure" ? sinceBase(tree, { ...incoming, since: on }) : undefined) ?? null;
    return !!held && ((ownerSays(tree, held, x) ?? true) || goneSince(tree, held, x, on!));
  };
}

/** The fact an open question of an edit is about was deleted in the app since it was asked: the state the window stands on lacks its number. */
function goneSince(tree: Tree, held: Snapshot, x: Conflict, on: string): boolean {
  const event = x.edit?.event;
  const facts = event ? ownerIn(tree, held, x.subject[0]!)?.facts : undefined;
  if (!facts || ![...held.persons.values(), ...held.families].some((o) => o.facts.some((f) => f.eid)) || facts.some((f) => (f.eid ?? f.id) === event)) return false;
  const asked = askedBySend(tree, x);
  return !!asked && asked <= on;
}

/** The person or the couple a conflict is of, as a state of the app has them. */
function ownerIn(tree: Tree, snap: Snapshot, owner: string): SPerson | SFamily | undefined {
  const who = (k: string) => (k.startsWith("x:") ? k : (resolve(tree, k)?.id ?? k));
  if (!owner.startsWith("F")) return snap.persons.get(owner) ?? [...snap.persons].find(([k]) => who(k) === owner)?.[1];
  const f = tree.get<Family>(owner);
  return f && snap.families.find((x) => famKey(x.partners.map(who)) === famKey(f.partners));
}

/** The research's event a question of the user's edit is of: a detail's (its house, its age) names it in its claim alone. */
const askedEvent = (x: Conflict): string | undefined => x.edit?.event ?? /^the research: (E\d+)$/u.exec(x.claims[0]?.note ?? "")?.[1];

/** Whether a state of the app says the user's value of a conflict (a fact's, a name, the sex); undefined: not a value it can be asked for. */
function ownerSays(tree: Tree, snap: Snapshot, x: Conflict): boolean | undefined {
  if (x.older || x.parents || x.gone || !x.fact || ["PERSON", "NPFX", "NSFX", "FAMC"].includes(x.fact)) return undefined;
  const own = ownerIn(tree, snap, x.subject[0]!);
  if (!own) return false;
  const value = x.claims[1]!.value;
  if (x.fact === "NAME") return "names" in own && own.names.some((n) => nameKey(n) === nameKey(value));
  if (x.fact === "SEX") return "sex" in own && own.sex === value;
  // the very fact asked about, where the file numbers it: another of the kind may say the same (1223 E1)
  const event = askedEvent(x);
  const numbered = event ? own.facts.filter((f) => (f.eid ?? f.id) === event) : [];
  return (numbered.length ? numbered : own.facts).some((f) => (!!numbered.length || kindOf(f.kind) === kindOf(x.fact!)) && (claimValue(f) === value || !!f.parts?.some((p) => partText(p, snap) === value)));
}

function conflictOfEdit(tree: Tree, applied: Applied[], owner: string, fact: string, title: string, claims: Conflict["claims"], edit?: Conflict["edit"], parents?: Conflict["parents"], primary?: true, gone?: ConflictGone, older?: Conflict["older"]): { was?: string; open?: string } {
  // the research's value an earlier send of the user's wrote (spec 094 K2.2): both sides named by the devices they came from
  const event = edit?.event ?? /^the research: (E\d+)$/.exec(claims[0]?.note ?? "")?.[1];
  const before = event && claims[1]?.note === "the user's edit" ? sentBefore(tree, event) : undefined;
  if (before) claims = [{ ...claims[0]!, sent: before }, { ...claims[1]!, sent: tree.via ? { client: tree.via } : {} }, ...claims.slice(2)];
  const [ours, theirs] = claims;
  const all = tree
    .list<Conflict>("conflict")
    .filter((x) => x.state === "open" && x.fact === fact && !!x.primary === !!primary && (x.older?.slot ?? "") === (older?.slot ?? "") && sameGone(x.gone, gone) && x.subject[0] === owner && x.claims.length === 2 && x.claims[0]!.note === ours!.note && x.claims[0]!.value === ours!.value && x.claims[1]!.note === theirs!.note);
  const same = all.find((x) => x.claims[1]!.value === theirs!.value);
  if (same) {
    ASKED_AGAIN.set(applied, (ASKED_AGAIN.get(applied) ?? new Set<string>()).add(same.id));
    return { open: same.id };
  }
  // another value of the user's: the edit of the window that said the one waiting goes in its place; of a window that
  // never had that one, a question of its own beside it — no value of the user's is ever written over unseen (1222 A7)
  const knows = SAID_BEFORE.get(applied);
  const open = knows ? all.findLast(knows) : all[0];
  if (open) {
    update<Conflict>(tree, open.id, "conflict", (x) => ({ ...x, title: title.slice(0, 200), claims: [ours!.sent ? { ...x.claims[0]!, sent: ours!.sent } : x.claims[0]!, theirs!], ...(edit ? { edit } : {}), ...(parents ? { parents } : {}), ...(older ? { older } : {}) }), {
      op: "conflict.edit",
      summary: `${open.id} the user's edit now: ${theirs!.value.slice(0, 80)}`,
    });
    applied.push({ do: "conflict.edit", id: open.id, before: JSON.stringify({ title: open.title, claims: open.claims }) });
    return { was: open.claims[1]!.value };
  }
  const x = create<Conflict>(tree, "conflict", { title: title.slice(0, 200), fact, subject: [owner], claims, ...(edit ? { edit } : {}), ...(parents ? { parents } : {}), ...(primary ? { primary } : {}), ...(gone ? { gone } : {}), ...(older ? { older } : {}), state: "open" } as never, (id) => `+${id} conflict "${title.slice(0, 60)}"`, [owner]);
  applied.push({ do: "conflict.add", id: x.id });
  return {};
}

/**
 * Whether someone the app has no more goes from the research too, asked of the person (`--take user` removes them):
 * their question (none when it is new: the last of `applied`), the one open already as its ID.
 */
export function askRemoval(tree: Tree, applied: Applied[], who: MissingPerson, source: string | undefined): string | undefined {
  const p = resolve(tree, who.id);
  if (!p) return undefined;
  const { by } = who;
  const name = gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim();
  const ours = ui(tree.lang, by === "app" ? "ui.conflict.removing.ours" : `ui.conflict.removing.${by}`);
  const plainly = by === "record" || by === "unseen";
  const theirs = plainly ? phrase(tree.lang, "archive.removed") : ui(tree.lang, "ui.conflict.removing.theirs");
  const where = by === "app" ? "in another copy" : by === "research" ? "in the research" : "in another copy and in the research";
  const { open } = conflictOfEdit(tree, applied, p.id, "PERSON", editTitle(tree.lang, name, ui(tree.lang, "ui.conflict.removed"), ours, theirs), [
    { value: plainly ? "kept" : "edited", note: by === "record" ? "the research: a record gives them" : by === "unseen" ? "the research: not known the copy ever had them" : `the research: edited since ${where}`, text: ours },
    { ...(source ? { source } : {}), value: "removed", note: "the user's edit", text: theirs },
  ]);
  askAlong(tree, applied, who.along);
  return open;
}

/** The question of a parent just asked keeps what of their couple went from the app with them (Conflict.along). */
function askAlong(tree: Tree, applied: Applied[], along: ConflictGone[] | undefined): void {
  const last = applied.at(-1);
  if (!along?.length || last?.do !== "conflict.add") return;
  update<Conflict>(tree, last.id, "conflict", (x) => ({ ...x, along }), { op: "conflict.edit", summary: `${last.id} what went with them waits too` });
}

/**
 * What the sync of a send (its mark, R…) took away: the people, facts (their IDs), and a family's partners and children
 * (`F…|P…`) — sent again, it takes them away again.
 */
function removalsOf(tree: Tree, intake: string): Set<string> {
  const input = receivedAll(tree.root).find((r) => r.intake === intake)?.input;
  const out = new Set<string>();
  for (const a of (input ? tree.get<SyncInput>(input)?.sync?.applied : undefined) ?? []) {
    if (a.do === "person.retract" || a.do === "event.retract") out.add(a.id);
    else if (a.do === "child.remove" || a.do === "partner.remove") {
      try {
        const b = JSON.parse(String(a.before ?? "{}")) as { person?: string; partner?: string };
        const who = b.person ?? b.partner;
        if (who) out.add(`${a.id}|${who}`);
      } catch {
        // an older record: nothing more
      }
    }
  }
  return out;
}

/**
 * The sync (I…) that removed a person — the person the Strom app no longer has, retracted by it and not undone since:
 * the newest one, so `strom sync undo <it>` puts them back. None when they were retracted another way.
 */
export function removedBySync(tree: Tree, person: string): SyncInput | undefined {
  return tree
    .list<SyncInput>("input")
    .filter((i) => i.sync && !i.sync.undone && i.sync.applied.some((a) => a.do === "person.retract" && a.id === person))
    .sort((a, b) => b.created.localeCompare(a.created) || idOrder(b.id, a.id))[0];
}

/**
 * The conflict of an older copy's removal of a person edited since in another (PERSON, the user's side "removed") that the
 * person decided — taken `side`.
 */
function removalDecided(tree: Tree, person: string, side: "user" | "research"): Conflict | undefined {
  return tree
    .list<Conflict>("conflict")
    .filter((x) => x.state === "resolved" && x.fact === "PERSON" && x.subject[0] === person && sideTaken(x) === side && x.claims.find((c) => c.note === "the user's edit")?.value === "removed")
    .sort((a, b) => b.updated.localeCompare(a.updated))[0];
}

/** A person the person removed in such a conflict (and not back since): removed by the app as one removed by a send. */
function removedByDecision(tree: Tree, person: string): Conflict | undefined {
  return removalDecided(tree, person, "user");
}

/** A person the person kept in such a conflict: an older copy without them asks no more. */
function keptByDecision(tree: Tree, person: string): boolean {
  return !!removalDecided(tree, person, "research");
}

/**
 * The people (and what else the user deleted in the app) a send's removal took away on the person's word (its conflict
 * decided "remove") and still away: its undo does not put them back — the decision stands until decided again.
 */
export function removedByItsDecision(tree: Tree, input: SyncInput): { person: string; name: string; conflict: string }[] {
  const out: { person: string; name: string; conflict: string }[] = [];
  for (const a of input.sync?.applied ?? []) {
    if (a.do !== "conflict.add") continue;
    const x = tree.get<Conflict>(a.id);
    const person = x?.subject[0];
    // something else deleted in the app, asked about and taken away on the person's word (spec 1222)
    if (x?.gone && x.state === "resolved" && sideTaken(x) === "user" && person) {
      out.push({ person, name: x.title, conflict: x.id });
      continue;
    }
    if (!x || x.fact !== "PERSON" || sideTaken(x) !== "user" || x.claims.find((c) => c.note === "the user's edit")?.value !== "removed" || !person) continue;
    const p = removedOf(tree, person);
    if (!p) continue;
    out.push({ person: p.id, name: gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim(), conflict: x.id });
  }
  return out;
}

/** A person kept in such a conflict that a send of this tree of the app opened (its removal). */
function keptFrom(tree: Tree, person: string, appTree: string | undefined): boolean {
  const x = removalDecided(tree, person, "research");
  if (!x || !appTree) return false;
  const input = tree.list<SyncInput>("input").find((i) => i.sync?.applied.some((a) => a.do === "conflict.add" && a.id === x.id));
  return !!input && receivedAll(tree.root).some((r) => r.input === input.id && r.tree === appTree);
}

/** The sync (I…) that removed a person: the send that removed them, else the one whose removal the person took in a conflict. */
function removedByInput(tree: Tree, person: string): string | undefined {
  const sync = removedBySync(tree, person);
  if (sync) return sync.id;
  const x = removedByDecision(tree, person);
  return x ? tree.list<SyncInput>("input").find((i) => i.sync?.applied.some((a) => a.do === "conflict.add" && a.id === x.id))?.id : undefined;
}

/**
 * The people whose records changed since the state the copy stands on (_STROM_HEAD) otherwise than by the sends of its
 * own tree of the app — and by whom: another window's send ("app"), the person's or an agent's edit here ("research").
 * A send taken back (strom sync undo) and its undo count for nothing: the person is as the copy had them again.
 */
function editedSince(tree: Tree, incoming: Snapshot): Map<string, Set<"app" | "research">> {
  const out = new Map<string, Set<"app" | "research">>();
  if (!incoming.head || !/^[0-9a-f]{7,64}$/i.test(incoming.head)) return out;
  const r = git.runGit(tree.root, ["log", "--name-status", "--no-renames", "--format=%x1e%H", `${incoming.head}..HEAD`, "--", "data/persons", "data/inputs"]);
  if (r.status !== 0) return out;
  const own = new Set(sendsSince(tree, incoming, 1000));
  const undone = new Set(tree.list<SyncInput>("input").filter((i) => i.sync?.undone).map((i) => i.id));
  for (const entry of r.stdout.split("\x1e").slice(1)) {
    const [commit, ...lines] = entry.trim().split("\n");
    if (!commit || own.has(commit.trim())) continue;
    const files = lines.map((l) => /^([A-Z])\d*\t(.+)$/.exec(l.trim())).filter((m) => !!m);
    const inputs = files.map((m) => ({ status: m[1]!, id: /^data\/inputs\/(I\d+)\.json$/.exec(m[2]!)?.[1] })).filter((x) => !!x.id);
    // a send, or the undo of one, that is taken back now
    if (inputs.some((x) => undone.has(x.id!))) continue;
    const by = inputs.some((x) => x.status === "A" && tree.get<SyncInput>(x.id!)?.sync) ? "app" : "research";
    for (const m of files) {
      const id = /^data\/persons\/(.+)\.json$/.exec(m[2]!)?.[1];
      if (id) (out.get(id) ?? out.set(id, new Set()).get(id)!).add(by);
    }
  }
  return out;
}

/**
 * A name only the user's edits in the Strom app gave (every citation an app's edits source), never the one shown: taken
 * off with the reason, where it stood kept for an undo.
 */
function dropUsersName(tree: Tree, applied: Applied[], owner: string, value: string, reason: string): void {
  const p = tree.get<Person>(owner);
  if (!p) return;
  const fromApp = (n: Name) => !!n.citations?.length && n.citations.every((c) => tree.get<Source>(c.source)?.kind === "family-tree");
  const at = p.names.findIndex((n, i) => i > 0 && fromApp(n) && nameKey(gedcomName(n)) === nameKey(value));
  if (at < 0) return;
  const gone = p.names[at]!;
  update<Person>(tree, owner, "person", (x) => ({ ...x, names: x.names.filter((_, i) => i !== at) }), {
    op: "name.remove",
    summary: `${owner} name ${gedcomName(gone)} removed: the user's edit is another now (${reason})`,
    reason: `the user's edit is another now: ${reason}`,
  });
  applied.push({ do: "name.drop", id: owner, before: JSON.stringify({ name: gone, at }) });
}

/** Whether a fact or a name not taken back cites a source. */
function citedStill(tree: Tree, id: string): boolean {
  const cites = (x: { citations?: Citation[] | undefined }) => !!x.citations?.some((c) => c.source === id);
  return [...tree.list<Person>("person"), ...tree.list<Family>("family")].some((o) => !o.retracted && (o.events.some((e) => !e.retracted && cites(e)) || (o.type === "person" && o.names.some(cites))));
}

/** A fact's date, place and value as they are now (after a sync wrote them): what its undo compares with. */
function factNow(tree: Tree, was: Event): SFact {
  const e = eventById(tree, was.id) ?? was;
  return { kind: e.kind, ...(e.date ? { date: e.date } : {}), ...(e.place ? { place: e.place } : {}), ...(e.value ? { value: e.value } : {}) };
}

/** A fact's details (those named) as they are now (after a sync wrote them), JSON: what its undo compares with. */
function detailsNow(tree: Tree, id: string, keys: string[]): string {
  const e = eventById(tree, id);
  const now = e ? detailsOf(e) : {};
  return JSON.stringify(Object.fromEntries(keys.map((k) => [k, now[k] ?? ""])));
}

/** What an undo left as it is: a fact's parts changed since the send (by another device's send, by the research). */
export interface UndoKept {
  event: string;
  fields: string[];
}

/**
 * What an undo left as it is, in the research's language: "Narození – Jan Lhoták (E0001): místo ponecháno, od poslání se
 * změnilo (Dolní Lhota)".
 */
export function keptLines(tree: Tree, kept: readonly UndoKept[]): string[] {
  return kept.map((k) => {
    let what = k.event;
    let now: string[] = [];
    try {
      const { owner, event } = findEventOwner(tree, k.event);
      what = factLabel(tree, owner, event);
      const d = detailsOf(event);
      now = k.fields.map((f) => (f === "date" ? (event.date ? humanDate(event.date, tree.lang) : "") : f === "place" ? (event.place ?? "") : f === "value" ? (event.value ?? "") : (d[f] ?? ""))).filter(Boolean);
    } catch {
      // the fact is gone since: its ID alone
    }
    const parts = k.fields.map((f) => ui(tree.lang, `ui.sync.undone.part.${f}` as UIKey)).join(", ");
    return ui(tree.lang, now.length ? "ui.sync.undone.kept" : "ui.sync.undone.kept.bare", { what, parts, now: now.join(", ") });
  });
}

/** Whose a person or a couple is, as a person reads it: "Jan Lhoták", "Jan Lhoták & Anna Lhotová". */
function ownerLabel(tree: Tree, owner: Person | Family): string {
  const one = (p: Person) => gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim();
  return owner.type === "person" ? one(owner) : owner.partners.map((x) => { const q = tree.get<Person>(x); return q ? one(q) : x; }).join(" & ");
}

/** A fact as a person reads it, in the research's language: "Narození – Jan Lhoták (E0001)". */
function factLabel(tree: Tree, owner: Person | Family, event: Event): string {
  const kind = eventName(event.kind, tree.lang, event.label);
  return `${kind.charAt(0).toUpperCase()}${kind.slice(1)} – ${ownerLabel(tree, owner)} (${event.id})`;
}

/** A part of a fact as a person reads it: its date in words, its place, its value, a detail. */
function factPart(tree: Tree, e: Event, part: string): string {
  if (part === "date") return e.date ? humanDate(e.date, tree.lang) : "";
  if (part === "place") return e.place ?? "";
  if (part === "value") return e.value ?? "";
  return detailsOf(e)[part] ?? "";
}

/** A fact said whole: its date, place and value, else its kind. */
function factText(tree: Tree, e: Event): string {
  return ["date", "place", "value"].map((p) => factPart(tree, e, p)).filter(Boolean).join(", ") || eventName(e.kind, tree.lang, e.label);
}

/**
 * What an undo changes, part by part (spec 094: its preview — `strom sync undo I… --dry-run`): each fact's date, place,
 * value or detail from what it is now to what it is put back to, a fact taken off or back, a name taken off or back, a
 * person taken off or back. `what` in the research's language (the fact, the person); `from`/`to` as a person reads
 * them ("" — none).
 */
export interface UndoField {
  what: string;
  /** date, place, value, cause, age, house, a partner's age (ages:<who>); fact, name, person — the whole of it. */
  field: string;
  from: string;
  to: string;
  event?: string;
  person?: string;
  family?: string;
}

/** The people and couples a sync changed, as they are now (taken before its undo: compared after it, undoFields). */
export function syncOwners(tree: Tree, input: SyncInput): Map<string, Person | Family> {
  const out = new Map<string, Person | Family>();
  for (const a of input.sync?.applied ?? []) {
    let owner: Person | Family | undefined;
    if (/^[PF]\d+$/u.test(a.id)) owner = tree.get<Person | Family>(a.id) ?? undefined;
    else if (/^E\d+$/u.test(a.id)) {
      try {
        owner = findEventOwner(tree, a.id).owner;
      } catch {
        owner = undefined;
      }
    }
    if (owner && (owner.type === "person" || owner.type === "family") && !out.has(owner.id)) out.set(owner.id, structuredClone(owner));
  }
  return out;
}

/** What changed of the people and couples taken before (syncOwners) — an undo's preview, part by part. */
export function undoFields(tree: Tree, before: Map<string, Person | Family>): UndoField[] {
  const out: UndoField[] = [];
  const live = (e: Event | undefined): e is Event => !!e && !e.retracted;
  for (const [id, was] of before) {
    const now = tree.get<Person | Family>(id);
    if (!now) continue;
    const at = now.type === "person" ? { person: id } : { family: id };
    if (now.type === "person" && was.type === "person") {
      if (!!was.retracted !== !!now.retracted) out.push({ what: ownerLabel(tree, now), field: "person", from: was.retracted ? "" : ownerLabel(tree, was), to: now.retracted ? "" : ownerLabel(tree, now), ...at });
      const said = (p: Person) => p.names.map((n) => gedcomName(n).replace(/\//g, "").replace(/\s+/g, " ").trim());
      const a = said(was);
      const b = said(now);
      for (const n of a.filter((x) => !b.includes(x))) out.push({ what: ownerLabel(tree, now), field: "name", from: n, to: "", ...at });
      for (const n of b.filter((x) => !a.includes(x))) out.push({ what: ownerLabel(tree, now), field: "name", from: "", to: n, ...at });
    }
    const events = new Map<string, [Event | undefined, Event | undefined]>();
    for (const e of was.events) events.set(e.id, [e, undefined]);
    for (const e of now.events) events.set(e.id, [events.get(e.id)?.[0], e]);
    for (const [eid, [e0, e1]] of events) {
      const what = factLabel(tree, now, (e1 ?? e0)!);
      if (live(e0) && !live(e1)) out.push({ what, field: "fact", from: factText(tree, e0), to: "", event: eid, ...at });
      else if (!live(e0) && live(e1)) out.push({ what, field: "fact", from: "", to: factText(tree, e1), event: eid, ...at });
      else if (live(e0) && live(e1)) {
        const parts = [...new Set(["date", "place", "value", ...Object.keys(detailsOf(e0)), ...Object.keys(detailsOf(e1))])];
        for (const part of parts) {
          const from = factPart(tree, e0, part);
          const to = factPart(tree, e1, part);
          // (compared as stored: a date said the same in words may differ in its form)
          const same = part === "date" ? (e0.date ?? "") === (e1.date ?? "") : from === to;
          if (!same) out.push({ what, field: part, from, to, event: eid, ...at });
        }
      }
    }
  }
  return out;
}

/**
 * Who changed a part an undo left as it is (spec 094: its preview): the last operation on that fact — a send of the
 * app (its device, when it named one), the person at a terminal, else the research (an agent, a session).
 */
export function keptBy(tree: Tree, kept: readonly UndoKept[]): { what: string; by: "send" | "user" | "research"; client?: AppClient }[] {
  if (!kept.length) return [];
  // (the undo's own operations are no change it left)
  const own = new Set(tree.written.map((o) => o.sig));
  const ops = tree.readOps().filter((o) => !own.has(o.sig));
  const sends = new Set(tree.list<SyncInput>("input").flatMap((i) => (i.sync && i.source ? [i.source] : [])));
  return kept.map((k) => {
    let what = k.event;
    try {
      const { owner, event } = findEventOwner(tree, k.event);
      what = factLabel(tree, owner, event);
    } catch {
      // the fact is gone since: its ID alone
    }
    // (the part's change, not a citation the same send moved after it: a send cites its own source with no reason)
    const of = (o: Op) => o.targets.includes(k.event) || o.summary.startsWith(`${k.event} `);
    const last = ops.findLast((o) => of(o) && o.op !== "event.cite") ?? ops.findLast(of);
    // a send writes with the reason of its source (the day's sync source): a send, whether it named its device or not
    const ofSend = !!last && (!!last.via || sends.has(/\((S\d+)\)$/u.exec(last.reason ?? "")?.[1] ?? ""));
    const by = ofSend ? "send" : last?.by === "user" ? "user" : "research";
    return { what, by, ...(last?.via ? { client: last.via } : {}) };
  });
}

export function undoSync(tree: Tree, input: SyncInput, kept?: UndoKept[]): number {
  return undoSteps(tree, input.sync?.applied ?? [], `sync ${input.id} undone`, kept, input.id);
}

/** What was written (`done`: a send's, or the taking away of something deleted in the app) put back, the last first. */
export function undoSteps(tree: Tree, done: Applied[], reason: string, kept?: UndoKept[], sync?: string): number {
  let n = 0;
  // which of two facts of one number the send wrote is not known: nothing of it taken back before they are told apart
  for (const a of done) if (/^E\d+$/u.test(a.id)) refuseShared(tree, a.id);
  for (const a of [...done].reverse()) {
    switch (a.do) {
      case "event.add":
        if (!eventById(tree, a.id)?.retracted) retractEvent(tree, a.id, reason);
        break;
      case "event.edit": {
        const b = a.before as SFact;
        // where its values came from, as before (a sync before spec 066 kept none: as it is)
        const back = b.prior
          ? ({ origin: _o, was: _w, ...e }: Event): Event => ({ ...e, ...(b.prior!.origin ? { origin: b.prior!.origin } : {}), ...(b.prior!.was ? { was: b.prior!.was } : {}) })
          : undefined;
        const after = a.after && typeof a.after === "object" ? a.after : undefined;
        const e = after ? eventById(tree, a.id) : undefined;
        if (after && e) {
          // spec 094 K2.3: only the parts the send changed, and only those nobody changed since (another device's send,
          // the research) — a part changed since stays, said; the fact as the send left it: whole, as before
          const parts = (["date", "place", "value"] as const).filter((f) => (b[f] ?? "") !== (after[f] ?? ""));
          const since = (["date", "place", "value"] as const).filter((f) => (e[f] ?? "") !== (after[f] ?? ""));
          const takenBack = parts.filter((f) => !since.includes(f));
          const left = parts.filter((f) => since.includes(f));
          if (left.length) kept?.push({ event: a.id, fields: [...left] });
          if (!takenBack.length) break;
          const whole = !since.length;
          editEvent(tree, a.id, { ...Object.fromEntries(takenBack.map((f) => [f, b[f] ?? ""])), ...(whole && back ? { mark: (_before: Event, next: Event) => back(next) } : {}) }, reason);
          break;
        }
        editEvent(tree, a.id, { date: b.date ?? "", place: b.place ?? "", ...(b.value !== undefined ? { value: b.value } : {}), ...(back ? { mark: (_before: Event, next: Event) => back(next) } : {}) }, reason);
        break;
      }
      case "event.detail": {
        // what it was put back: a detail it had, and none where it had none
        const e = eventById(tree, a.id);
        const before = JSON.parse(String(a.before ?? "{}")) as Record<string, string>;
        const now = e ? detailsOf(e) : {};
        // spec 094 K2.3: a detail changed since the send (another device's, the research) stays as it is now, said
        const after = typeof a.after === "string" ? (JSON.parse(a.after) as Record<string, string>) : undefined;
        const since = after ? Object.keys(before).filter((d) => (now[d] ?? "") !== (after[d] ?? "")) : [];
        if (since.length) kept?.push({ event: a.id, fields: [...new Set(since.map((d) => (d.startsWith("ages:") ? "age" : d)))] });
        const back = Object.fromEntries(Object.entries(before).filter(([d, v]) => v !== (now[d] ?? "") && !since.includes(d)));
        if (e && Object.keys(back).length) editEvent(tree, a.id, detailEdit(back), reason);
        break;
      }
      case "event.retract":
        restoreEvent(tree, a.id, String(a.before ?? "lead"), reason);
        break;
      case "conflict.add":
        update<Conflict>(tree, a.id, "conflict", (x) => ({ ...x, state: "resolved", resolution: reason }), { op: "conflict.resolve", summary: `${a.id} resolved: ${reason}` });
        break;
      case "conflict.edit": {
        // the user's edit it brought taken out: the conflict as the send before left it
        const before = JSON.parse(String(a.before)) as Pick<Conflict, "title" | "claims">;
        update<Conflict>(tree, a.id, "conflict", (x) => ({ ...x, title: before.title, claims: before.claims }), { op: "conflict.edit", summary: `${a.id} the user's edit as before: ${reason}`, reason });
        break;
      }
      case "name.add": {
        // the name it added: the last of that spelling — the one shown too (an older strom put a name with a surname
        // in front of one without: found on Windows, the undo said it took it off and kept it); never a person's only name
        const p = tree.get<Person>(a.id);
        const at = p ? p.names.map((m) => exact(`${m.given}|${m.surname}`)).lastIndexOf(String(a.before)) : -1;
        if (p && at >= 0 && p.names.length > 1)
          update<Person>(tree, a.id, "person", (x) => ({ ...x, names: x.names.filter((_, i) => i !== at) }), { op: "name.remove", summary: `${a.id} name ${gedcomName(p.names[at]!)} removed: ${reason}`, reason });
        break;
      }
      case "person.order": {
        // the order of the person's marriages as it was before the sync (spec 152)
        const b = JSON.parse(String(a.before ?? "null")) as Person["marriageOrder"] | null;
        const p = tree.get<Person>(a.id);
        if (p && JSON.stringify(p.marriageOrder ?? null) !== JSON.stringify(b))
          update<Person>(tree, a.id, "person", (x) => {
            const { marriageOrder: _o, ...rest } = x;
            return (b ? { ...rest, marriageOrder: b } : rest) as Person;
          }, { op: "person.edit", summary: `${a.id} marriages in order as before`, reason });
        break;
      }
      case "source.takeoff": {
        // what the user took off a source: back where nothing was written in its place since
        const b = JSON.parse(String(a.before ?? "{}")) as Partial<Record<(typeof GONE_FIELDS)[number], string>>;
        const lost = GONE_FIELDS.filter((f) => b[f] && !tree.get<Source>(a.id)?.[f]);
        if (lost.length) update<Source>(tree, a.id, "source", (x) => ({ ...x, ...Object.fromEntries(lost.map((f) => [f, b[f]])) }), { op: "source.sync", summary: `${a.id} (back: ${lost.join(", ")}): ${reason}` });
        break;
      }
      case "own.uncite": {
        // a source the user took off a person or a family themselves: cited again where it was
        const b = JSON.parse(String(a.before ?? "{}")) as { source?: string; was?: { name?: string; citations: Citation[] }[] };
        const rec = tree.get<Person | Family>(a.id);
        if (!rec || !b.source || !b.was) break;
        const back = <T extends { citations?: Citation[] }>(x: T, was: Citation[] | undefined): T => {
          const lost = (was ?? []).filter((c) => c.source === b.source);
          return !lost.length || x.citations?.some((c) => c.source === b.source) ? x : { ...x, citations: [...(x.citations ?? []), ...lost] };
        };
        const said = { op: rec.type === "person" ? "name.cite" : "family.cite", summary: `${a.id} cites ${b.source} again`, reason };
        if (rec.type === "person") update<Person>(tree, a.id, "person", (p) => ({ ...p, names: p.names.map((n) => back(n, b.was!.find((w) => w.name === `${n.given}|${n.surname}`)?.citations)) }), said);
        else update<Family>(tree, a.id, "family", (f) => back(f, b.was![0]?.citations), said);
        break;
      }
      case "contact.edit": {
        // the person's contact as it was before the sync
        const b = JSON.parse(String(a.before ?? "[]")) as string[];
        const p = tree.get<Person>(a.id);
        if (p && Array.isArray(b) && !sameEmails(p.contact?.emails, b))
          update<Person>(tree, a.id, "person", (x) => withEmails(x, b), { op: "person.edit", summary: `${a.id} contact as before`, reason });
        break;
      }
      case "name.drop": {
        // the user's name an edit replaced: back where it stood
        const b = JSON.parse(String(a.before ?? "{}")) as { name?: Name; at?: number };
        const p = tree.get<Person>(a.id);
        if (b.name && p && !p.names.some((n) => exact(`${n.given}|${n.surname}`) === exact(`${b.name!.given}|${b.name!.surname}`)))
          update<Person>(tree, a.id, "person", (x) => ({ ...x, names: [...x.names.slice(0, b.at ?? x.names.length), b.name!, ...x.names.slice(b.at ?? x.names.length)] }), {
            op: "person.name",
            summary: `${a.id} name ${gedcomName(b.name)}`,
            reason,
          });
        break;
      }
      case "name.edit": {
        // the corrected name as it was, citations and all
        const b = JSON.parse(String(a.before ?? "{}")) as { name?: Name; now?: string };
        if (b.name)
          update<Person>(tree, a.id, "person", (p) => ({ ...p, names: p.names.map((n) => (exact(`${n.given}|${n.surname}`) === b.now ? b.name! : n)) }), {
            op: "person.edit",
            summary: `${a.id} name ${b.name.given} /${b.name.surname}/ again: ${reason}`,
            reason,
          });
        break;
      }
      case "name.now": {
        // the name after a marriage that was the one now before the user's choice (none: no mark), the chosen one's kind
        const b = JSON.parse(String(a.before ?? "{}")) as { now?: string; was?: string; kind?: Name["kind"] | null };
        const key = (n: Name) => exact(`${n.given}|${n.surname}`);
        const p = tree.get<Person>(a.id);
        if (!p || !b.now) break;
        update<Person>(
          tree,
          a.id,
          "person",
          (x) => ({
            ...x,
            names: x.names.map((n) => {
              if (key(n) === b.now) {
                const back = withoutNow(n);
                if (b.kind === undefined) return back;
                const { kind: _k, ...rest } = back;
                return b.kind === null ? rest : { ...rest, kind: b.kind };
              }
              return b.was && key(n) === b.was && n.kind === "married" ? { ...n, marriedNow: true as const } : n;
            }),
          }),
          { op: "name.now", summary: `${a.id} name after the marriage now as before: ${reason}`, reason },
        );
        break;
      }
      case "name.mark": {
        // the name the person was shown by before the user's choice (none: no mark)
        const p = tree.get<Person>(a.id);
        // (both surnames, spec 192: "both:Given /Surname/")
        const was = readMarkValue(String(a.before ?? ""));
        const back = was.text ? p?.names.find((n) => sameWords(n, parseName(was.text))) : null;
        const both = was.both && !!back;
        if (!p || back === undefined || (back === null ? !p.names.some((n) => n.primary) : back.primary && !!back.both === both)) break;
        markPrimaryName(tree, a.id, back ? gedcomName(back) : undefined, reason, undefined, both);
        break;
      }
      case "name.title": {
        // the title as it was, and the citation of the sync it added taken off
        const b = JSON.parse(String(a.before ?? "{}")) as { part?: "before" | "after"; was?: string; cited?: Citation };
        const p = tree.get<Person>(a.id);
        if (!p || (b.part !== "before" && b.part !== "after")) break;
        const key = b.part === "before" ? "prefix" : "suffix";
        update<Person>(
          tree,
          a.id,
          "person",
          (x) => {
            const at = x.names.indexOf(primaryName(x));
            const drop = (n: Name): Name => {
              if (!b.cited) return n;
              const left = (n.citations ?? []).filter((c) => !(c.source === b.cited!.source && c.locator === b.cited!.locator));
              const { citations: _c, ...rest } = n;
              return left.length ? { ...rest, citations: left } : rest;
            };
            return { ...x, names: x.names.map((n, i) => (i !== at ? n : titled(drop(n), key, b.was ?? ""))) };
          },
          { op: "person.edit", summary: `${a.id} title ${b.part} the name ${b.was ? `"${b.was}"` : "taken off"} again: ${reason}`, reason },
        );
        break;
      }
      case "name.primary": {
        // the name added taken off, the one shown before in front again
        const b = JSON.parse(String(a.before ?? "{}")) as { added?: string; shown?: string };
        const keyOf = (n: Name) => exact(`${n.given}|${n.surname}`);
        const p0 = tree.get<Person>(a.id);
        if (!p0) break;
        const gone = p0.names.findLast((n) => keyOf(n) === b.added && keyOf(n) !== b.shown);
        const at = gone ? p0.names.lastIndexOf(gone) : -1;
        const left = at >= 0 ? p0.names.filter((_, i) => i !== at) : p0.names;
        const shown = left.find((n) => keyOf(n) === b.shown);
        const names = shown ? [shown, ...left.filter((n) => n !== shown)] : left;
        // the name it added changed since (found on Windows: "Removed name: ?"): only the one shown before in front again
        if (names.length === p0.names.length && names.every((n, i) => n === p0.names[i])) break;
        update<Person>(
          tree,
          a.id,
          "person",
          (p) => ({ ...p, names }),
          gone
            ? { op: "name.remove", summary: `${a.id} name ${gedcomName(gone)} removed, shown by its name before again: ${reason}`, reason }
            : { op: "person.edit", summary: `${a.id} shown by its name before again: ${reason}`, reason },
        );
        break;
      }
      case "note.edit": {
        // the line as it was, back in its note (the note as it is now otherwise)
        const b = JSON.parse(String(a.before ?? "{}")) as { at?: string; now?: string; was?: string; whole?: true };
        const rec = tree.get<Person | Family>(a.id);
        if (b.whole) {
          // the note given whole again: cut as it was
          if (!b.at || !b.was || !rec?.notes.some((n) => n.at === b.at && n.whole !== undefined)) break;
          update<Person | Family>(tree, a.id, typeOfId(a.id) === "family" ? "family" : "person", (o) => ({ ...o, notes: o.notes.map((n) => {
            if (n.at !== b.at || n.whole === undefined) return n;
            const { whole: _whole, ...rest } = n;
            return { ...rest, text: b.was! };
          }) }), { op: "note.edit", summary: `${a.id} note "${truncateText(b.was, 50)}" cut again: ${reason}`, reason });
          break;
        }
        if (!b.at || !b.now || !b.was || !rec?.notes.some((n) => n.at === b.at && noteWhole(n).split("\n").some((l) => noteLine(l) === b.now))) break;
        update<Person | Family>(tree, a.id, typeOfId(a.id) === "family" ? "family" : "person", (o) => ({ ...o, notes: o.notes.map((n) => {
          if (n.at !== b.at) return n;
          // the history the edit left in it (spec 195 K3.1) gone with the edit
          const back = swapNoteLine(n, b.now!, b.was!);
          const last = back.edits?.at(-1);
          if (!last || last.text !== noteWhole(back)) return back;
          const { edits: _edits, ...rest } = back;
          return back.edits!.length > 1 ? { ...rest, edits: back.edits!.slice(0, -1) } : rest;
        }) }), {
          op: "note.edit",
          summary: `${a.id} note "${truncateText(b.now, 50)}" → "${truncateText(b.was, 50)}" again: ${reason}`,
          reason,
        });
        break;
      }
      case "name.back": {
        // a name put back in the app: taken off again, as it was before the send
        const p = tree.get<Person>(a.id);
        const text = String(a.before ?? "");
        if (p && p.names.length > 1 && p.names.some((n) => nameKey(gedcomName(n)) === nameKey(text))) retractName(tree, a.id, text, reason);
        break;
      }
      case "note.back": {
        // a note put back in the app, or a line of one: as it was before the send — only while nobody changed it since
        const { was, now } = JSON.parse(String(a.before ?? "{}")) as { was?: Note | RetractedNote; now?: string };
        const rec = tree.get<Person | Family | Source>(a.id);
        const mine = rec?.notes.find((n) => n.at === was?.at);
        if (!rec || !was || !mine || noteWhole(mine) !== now) break;
        const off = "retracted" in was;
        update<Person | Family | Source>(tree, a.id, typeOfId(a.id) ?? "person", (o) => ({
          ...o,
          notes: off ? o.notes.filter((n) => n.at !== was.at) : o.notes.map((n) => (n.at === was.at ? was : n)),
          ...(off ? { retractedNotes: [...(o.retractedNotes ?? []), was] } : {}),
        }) as Person | Family | Source, { op: off ? "note.retract" : "note.edit", summary: `${a.id} note "${truncateText(now, 50)}" as it was before the send: ${reason}`, reason });
        break;
      }
      case "name.retract": {
        // another name taken off in the app: back among the names
        const p = tree.get<Person>(a.id);
        const text = String(a.before ?? "");
        if (!p || !text || !(p.retractedNames ?? []).some((n) => nameKey(gedcomName(n)) === nameKey(text))) break;
        restoreName(tree, a.id, text, reason, true);
        break;
      }
      case "note.gone": {
        // the note as it was before the app's removal, back among the notes (taken back, or its lines put back)
        const was = JSON.parse(String(a.before ?? "{}")) as Note;
        const rec = tree.get<Person | Family | Source>(a.id);
        if (!rec || !was.at) break;
        const here = rec.notes.some((n) => n.at === was.at);
        const gone = (rec.retractedNotes ?? []).findLastIndex((n) => n.at === was.at && noteWhole(n) === noteWhole(was));
        if (!here && gone < 0) break;
        update<Person | Family | Source>(tree, a.id, typeOfId(a.id) ?? "person", (o) => {
          const kept = (o.retractedNotes ?? []).filter((_, k) => here || k !== gone);
          const notes = here ? o.notes.map((n) => (n.at === was.at ? was : n)) : [...o.notes, was].sort((x, y) => x.at.localeCompare(y.at));
          const { retractedNotes: _all, ...rest } = o;
          return { ...rest, notes, ...(kept.length ? { retractedNotes: kept } : {}) } as Person | Family | Source;
        }, { op: "note.restore", summary: `${a.id} note "${truncateText(noteWhole(was), 50)}" back: ${reason}`, reason });
        break;
      }
      case "story.edit": {
        // the story and the one kept apart as they were before the send — only while nobody changed the story since
        const b = JSON.parse(String(a.before ?? "{}")) as { story: Story | null; retractedStories: NonNullable<Person["retractedStories"]> };
        const rec = tree.get<Person | Family>(a.id);
        if (!rec) break;
        const wrote = JSON.parse(String(a.after ?? "null")) as Story | null;
        if ((rec.story?.text ?? null) !== (wrote?.text ?? null) || (rec.story?.at ?? null) !== (wrote?.at ?? null)) break;
        update<Person | Family>(tree, a.id, typeOfId(a.id) === "family" ? "family" : "person", (o) => {
          const { story: _s, retractedStories: _r, ...rest } = o;
          // the stories taken off since the send (another one's, strom story retract) stay taken off
          const since = (o.retractedStories ?? []).slice((b.retractedStories?.length ?? 0) + (b.story ? 1 : 0));
          const off = [...(b.retractedStories ?? []), ...since];
          return { ...rest, ...(b.story ? { story: b.story } : {}), ...(off.length ? { retractedStories: off } : {}) } as Person | Family;
        }, { op: "story.set", summary: `${a.id} story as it was before the send: ${reason}`, reason });
        break;
      }
      case "note.add":
        update<Person | Family | Source>(tree, a.id, typeOfId(a.id) ?? "person", (o) => ({ ...o, notes: o.notes.filter((x) => x.at !== a.before) }), { op: "note.remove", summary: `${a.id} note "${noteText(tree, a.id, a.before)}" removed: ${reason}`, reason });
        break;
      case "event.uncite": {
        // the citations of the family tree that gave the value before, back with it — or the ones the user removed in
        // the app (spec 095 K3.1), with the status they carried and their removal taken back with the sync
        const b = JSON.parse(String(a.before ?? "[]")) as Citation[] | { citations: Citation[]; status?: Event["status"]; removed?: true };
        const back = Array.isArray(b) ? b : b.citations;
        const owner = ownerOf(tree, a.id);
        const after = (e: Event): Event => {
          if (Array.isArray(b)) return e;
          const left = (e.uncited ?? []).filter((u) => !(u.sync === sync && !u.cleared && back.some((c) => c.source === u.source)));
          const { uncited: _u, ...rest } = e;
          return { ...rest, ...(left.length ? { uncited: left } : {}), ...(b.status ? { status: b.status } : {}) };
        };
        if (owner && back.length)
          update<Person | Family>(tree, owner.id, owner.type, (o) => ({ ...o, events: o.events.map((e) => (e.id === a.id ? { ...after(e), citations: [...back.filter((c) => !e.citations.some((x) => x.source === c.source && x.locator === c.locator)), ...e.citations] } : e)) }), {
            op: "event.cite",
            summary: `${a.id} cites ${back.map((c) => c.source).join(", ")} again: ${reason}`,
            reason,
          });
        break;
      }
      case "event.main": {
        // the main citation as it was before the user's choice in the app (none: none)
        const b = JSON.parse(String(a.before ?? "[]")) as { source: string; locator: string | null; main: NonNullable<Citation["main"]> }[];
        const owner = ownerOf(tree, a.id);
        if (owner)
          update<Person | Family>(
            tree,
            owner.id,
            owner.type,
            (o) => ({
              ...o,
              events: o.events.map((e) => {
                if (e.id !== a.id) return e;
                const at = e.citations.findIndex((c) => b.some((x) => x.source === c.source && (x.locator ?? undefined) === c.locator));
                return { ...e, citations: e.citations.map(({ main: _m, ...c }, i) => (i === at ? { ...c, main: b.find((x) => x.source === c.source)!.main } : c)) };
              }),
            }),
            { op: "event.main", summary: `${a.id} main citation ${b[0]?.source ?? "none"} again: ${reason}`, reason },
          );
        break;
      }
      case "event.cite": {
        const b = JSON.parse(String(a.before ?? "{}")) as { status?: Event["status"]; sources?: string[]; uncited?: Event["uncited"] };
        const owner = ownerOf(tree, a.id);
        // (the removals it closed stand again)
        if (owner)
          update<Person | Family>(tree, owner.id, owner.type, (o) => ({ ...o, events: o.events.map((e) => (e.id === a.id ? { ...e, citations: e.citations.filter((c) => !b.sources?.includes(c.source)), ...(b.uncited ? { uncited: b.uncited } : {}), ...(b.status ? { status: b.status } : {}) } : e)) }), {
            op: "event.cite",
            summary: `${a.id} cites no more ${(b.sources ?? []).join(", ")}: ${reason}`,
            reason,
          });
        break;
      }
      case "event.note": {
        // the fact's note as it was (none: none), its history as it was — only while it says what the sync wrote
        const b = JSON.parse(String(a.before ?? "{}")) as { note?: string | null; now?: string; edits?: number };
        const owner = ownerOf(tree, a.id);
        const e = eventById(tree, a.id);
        if (!owner || !e || (e.note ?? "") !== (b.now ?? "")) break;
        update<Person | Family>(
          tree,
          owner.id,
          owner.type,
          (o) => ({
            ...o,
            events: o.events.map((x) => {
              if (x.id !== a.id) return x;
              const { note: _n, noteEdits: _e, ...rest } = x;
              const edits = (x.noteEdits ?? []).slice(0, b.edits ?? 0);
              return { ...rest, ...(b.note ? { note: b.note } : {}), ...(edits.length ? { noteEdits: edits } : {}) } as Event;
            }),
          }),
          { op: "note.edit", summary: `${a.id} note as it was: ${reason}`, reason },
        );
        break;
      }
      case "event.parts": {
        const before = JSON.parse(String(a.before ?? "[]")) as Participant[];
        const owner = ownerOf(tree, a.id);
        if (owner)
          update<Person | Family>(
            tree,
            owner.id,
            owner.type,
            (o) => ({
              ...o,
              events: o.events.map((e) => {
                if (e.id !== a.id) return e;
                const { participants: _p, ...rest } = e;
                return { ...rest, ...(before.length ? { participants: before } : {}) } as Event;
              }),
            }),
            { op: "event.edit", summary: `${a.id} participants as they were: ${reason}`, reason },
          );
        break;
      }
      case "name.cite": {
        const b = JSON.parse(String(a.before ?? "{}")) as { sources?: string[] };
        update<Person>(tree, a.id, "person", (p) => ({ ...p, names: p.names.map((n) => (n.citations ? { ...n, citations: n.citations.filter((c) => !b.sources?.includes(c.source)) } : n)) }), {
          op: "name.cite",
          summary: `${a.id} cites no more ${(b.sources ?? []).join(", ")}: ${reason}`,
          reason,
        });
        break;
      }
      case "family.cite": {
        const b = JSON.parse(String(a.before ?? "{}")) as { sources?: string[] };
        update<Family>(
          tree,
          a.id,
          "family",
          ({ citations, ...f }) => {
            const left = (citations ?? []).filter((c) => !b.sources?.includes(c.source));
            return { ...f, ...(left.length ? { citations: left } : {}) } as Family;
          },
          { op: "family.cite", summary: `${a.id} cites no more ${(b.sources ?? []).join(", ")}: ${reason}`, reason },
        );
        break;
      }
      case "event.share": {
        // the Strom app's mark of the fact as it was (spec 085)
        const b = JSON.parse(String(a.before ?? "{}")) as { mark?: "share" | "roleAt"; was?: Event["share"] | Event["roleAt"] | null };
        const owner = ownerOf(tree, a.id);
        const which = b.mark;
        if (!owner || (which !== "share" && which !== "roleAt")) break;
        update<Person | Family>(
          tree,
          owner.id,
          owner.type,
          (o) => ({
            ...o,
            events: o.events.map((e) => {
              if (e.id !== a.id) return e;
              const { [which]: _w, ...rest } = e;
              return { ...rest, ...(b.was ? { [which]: b.was } : {}) } as Event;
            }),
          }),
          { op: "event.edit", summary: `${a.id} ${which === "share" ? "shared event" : "role at"} as it was: ${reason}`, reason },
        );
        break;
      }
      case "name.confirm": {
        // the confirmation of the name of their identity as it was before the sync (one taken or given since: left)
        const p = tree.get<Person>(a.id);
        const b = JSON.parse(String(a.before ?? "{}")) as { confirmed?: Name["confirmed"] | null; tasks?: Task[] };
        if (!p || p.type !== "person") break;
        const n = primaryName(p);
        const i = p.names.indexOf(n);
        if (i < 0 || !!n.confirmed === !!b.confirmed) break;
        // the tasks of verification it left, the name still out of them (nobody gave it back to them since)
        const eid = nameEid(p);
        const back = (b.tasks ?? []).filter((t) => {
          const cur = tree.get<Task>(t.id);
          return !!cur && !cur.where.includes(eid) && (cur.state === "dropped" || cur.state === t.state);
        });
        const at = now();
        const { confirmed: _c, ...rest } = n;
        tree.putMany([{ ...p, names: p.names.map((x, j) => (j === i ? (b.confirmed ? { ...rest, confirmed: b.confirmed } : rest) : x)), updated: at }, ...back.map((t) => ({ ...t, updated: at }))], [], {
          op: b.confirmed ? "name.confirm" : "name.unconfirm",
          targets: [p.id, ...back.map((t) => t.id)],
          summary: `${p.id} the person's confirmation of the name of their identity as it was${back.length ? ` · ${back.map((t) => t.id).join(", ")} as before` : ""}: ${reason}`,
          reason,
        });
        break;
      }
      case "event.confirm": {
        // the person's confirmation against the scan as it was, and the tasks of verification it changed — those the
        // fact is still out of (nobody gave it back to them since)
        const b = JSON.parse(String(a.before ?? "{}")) as { confirmed?: Event["confirmed"] | null; tasks?: Task[] };
        const owner = ownerOf(tree, a.id);
        if (!owner) break;
        const back = (b.tasks ?? []).filter((t) => {
          const cur = tree.get<Task>(t.id);
          return !!cur && !cur.where.includes(a.id) && (cur.state === "dropped" || cur.state === t.state);
        });
        const o = tree.get<Person | Family>(owner.id)!;
        const at = now();
        const next = {
          ...o,
          events: o.events.map((e) => {
            if (e.id !== a.id) return e;
            const { confirmed: _c, ...rest } = e;
            return b.confirmed ? { ...rest, confirmed: b.confirmed } : rest;
          }),
          updated: at,
        } as Person | Family;
        tree.putMany([next, ...back.map((t) => ({ ...t, updated: at }))], [], {
          op: b.confirmed ? "fact.confirm" : "fact.unconfirm",
          targets: [owner.id, a.id, ...back.map((t) => t.id)],
          summary: `${a.id} the person's confirmation against the scan as it was${back.length ? ` · ${back.map((t) => t.id).join(", ")} as before` : ""}: ${reason}`,
          reason,
        });
        break;
      }
      case "origin.import": {
        // where the value came from and what it cited, as before the send marked it of an import (1127) — only while
        // they are as the sync wrote them (another send, the person, the research changed them since: left)
        const b = JSON.parse(String(a.before ?? "{}")) as { what?: "fact" | "name" | "sex"; ref?: string; origin?: ValueOrigin<string> | null; citations?: Citation[] | null };
        const w = JSON.parse(String(a.after ?? "{}")) as { origin?: ValueOrigin<string> | null; citations?: Citation[] | null };
        const same = (x: unknown, y: unknown) => JSON.stringify(canonicalize(x ?? null)) === JSON.stringify(canonicalize(y ?? null));
        if (b.what === "fact") {
          const owner = ownerOf(tree, a.id);
          const e = eventById(tree, a.id);
          if (!owner || !e || !same(e.origin, w.origin) || !same(e.citations, w.citations)) break;
          update<Person | Family>(
            tree,
            owner.id,
            owner.type,
            (o) => ({
              ...o,
              events: o.events.map((x) => {
                if (x.id !== a.id) return x;
                const { origin: _o, ...rest } = x;
                return { ...rest, ...(b.origin ? { origin: b.origin } : {}), citations: b.citations ?? x.citations } as Event;
              }),
            }) as Person | Family,
            { op: "event.edit", summary: `${a.id} origin as it was: ${reason}`, reason },
          );
          break;
        }
        const p = tree.get<Person>(a.id);
        if (!p || p.type !== "person") break;
        if (b.what === "name") {
          // the name by its place (N:P…:<n>), else the one that carries what the sync wrote
          const i = Number(/:(\d+)$/u.exec(b.ref ?? "")?.[1] ?? 0) - 1;
          const wrote = (n: Name | undefined) => !!n && same(n.origin, w.origin) && same(n.citations ?? [], w.citations ?? []);
          const at = wrote(p.names[i]) ? i : p.names.findIndex(wrote);
          if (at < 0) break;
          update<Person>(
            tree,
            p.id,
            "person",
            (x) => ({
              ...x,
              names: x.names.map((n, j) => {
                if (j !== at) return n;
                const { origin: _o, citations: _c, ...rest } = n;
                return { ...rest, ...(b.origin ? { origin: b.origin as Name["origin"] } : {}), ...(b.citations ? { citations: b.citations } : {}) };
              }),
            }),
            { op: "person.edit", summary: `${a.id} name ${gedcomName(p.names[at]!)} origin as it was: ${reason}`, reason },
          );
          break;
        }
        if (b.what === "sex" && same(p.sexOrigin, w.origin))
          update<Person>(tree, p.id, "person", ({ sexOrigin: _o, ...x }) => ({ ...x, ...(b.origin ? { sexOrigin: b.origin as Person["sexOrigin"] } : {}) }) as Person, { op: "person.edit", summary: `${a.id} sex origin as it was: ${reason}`, reason });
        break;
      }
      case "event.status": {
        const owner = ownerOf(tree, a.id);
        if (owner)
          update<Person | Family>(tree, owner.id, owner.type, (o) => ({ ...o, events: o.events.map((e) => (e.id === a.id && !e.retracted ? { ...e, status: String(a.before ?? "lead") as Event["status"] } : e)) }), {
            op: "event.status",
            summary: `${a.id} ${String(a.before ?? "lead")} again: ${reason}`,
            reason,
          });
        break;
      }
      case "source.edit": {
        const b = JSON.parse(String(a.before ?? "{}")) as { transcript?: string | null; locator?: string | null; app?: Source["app"] | null; title?: string; folio?: string | null; image?: string | null; callNumber?: string | null; author?: string | null; repository?: string | null };
        // the location's fields as they were (a change of before 1.31 kept none: they stay as they are), the author and
        // the archive as they were where the app changed them (spec 195 K5.2)
        const fields = (["folio", "image", "callNumber", "author", "repository"] as const).filter((f) => f in b);
        update<Source>(
          tree,
          a.id,
          "source",
          // its title too, when a rename in the app changed it
          ({ transcript: _t, locator: _l, app: _a, ...x }) => {
            const y: Source = { ...x, ...(b.title ? { title: b.title } : {}), ...(b.transcript ? { transcript: b.transcript } : {}), ...(b.locator ? { locator: b.locator } : {}), ...(b.app ? { app: b.app } : {}) } as Source;
            for (const f of fields) {
              if (b[f]) y[f] = b[f]!;
              else delete y[f];
            }
            return y;
          },
          { op: "source.sync", summary: `${a.id} as it was: ${reason}` },
        );
        break;
      }
      case "person.back": {
        // put back by the send: removed again, as they were
        const retracted = JSON.parse(String(a.before ?? "null")) as Person["retracted"] | null;
        if (retracted && tree.get<Person>(a.id) && !tree.get<Person>(a.id)!.retracted) update<Person>(tree, a.id, "person", (p) => ({ ...p, retracted }), { op: "person.retract", summary: `${a.id} removed again: ${reason}`, reason });
        break;
      }
      case "couple.back": {
        // put back by the send: no couple again (or the family withdrawn), what came back with it as it was
        const b = JSON.parse(String(a.before ?? "{}")) as { noCouple?: true; retracted?: NonNullable<Family["retracted"]>; events?: Pick<Event, "id" | "status" | "retracted">[] };
        const was = new Map((b.events ?? []).map((e) => [e.id, e]));
        const f = tree.get<Family>(a.id);
        if (!f || f.retracted) break;
        update<Family>(tree, a.id, "family", (x) => ({ ...x, ...(b.noCouple ? { noCouple: true as const } : {}), ...(b.retracted ? { retracted: b.retracted } : {}), events: x.events.map((e) => (e.retracted || !was.has(e.id) ? e : { ...e, ...was.get(e.id)! })) }) as Family, {
          op: b.retracted ? "family.retract" : "family.edit",
          summary: `${a.id} ${b.retracted ? "retracted" : "no couple"} again: ${reason}`,
          reason,
        });
        break;
      }
      case "event.back": {
        // put back by the send: withdrawn again, as it was
        const b = JSON.parse(String(a.before ?? "{}")) as Pick<Event, "status" | "retracted">;
        const o = ownerOf(tree, a.id);
        if (o && b.retracted) update<Person | Family>(tree, o.id, o.type, (x) => ({ ...x, events: x.events.map((e) => (e.id === a.id && !e.retracted ? ({ ...e, ...b } as Event) : e)) }) as Person | Family, { op: "event.retract", summary: `${a.id} withdrawn again: ${reason}`, reason });
        break;
      }
      case "conflict.close":
        // the question the send closed: open again
        if (tree.get<Conflict>(a.id)?.state === "resolved") update<Conflict>(tree, a.id, "conflict", ({ resolution: _r, ...x }) => ({ ...x, state: "open" }) as Conflict, { op: "conflict.edit", summary: `${a.id} open again: ${reason}`, reason });
        break;
      case "person.retract":
        update<Person>(tree, a.id, "person", ({ retracted: _r, ...p }) => p as Person, { op: "person.restore", summary: `${a.id} restored: ${reason}`, reason });
        break;
      case "child.remove": {
        const { at, retracted, ...link } = JSON.parse(String(a.before ?? "{}")) as Family["children"][number] & { at?: number; retracted?: boolean };
        if (link.person)
          update<Family>(tree, a.id, "family", ({ retracted: was, ...f }) => ({ ...f, ...(was && !retracted ? { retracted: was } : {}), children: f.children.some((x) => x.person === link.person) ? f.children : f.children.toSpliced(at ?? f.children.length, 0, link) }), { op: "family.edit", summary: `${a.id} child ${link.person} back${retracted ? ", the family back" : ""}: ${reason}`, reason });
        break;
      }
      case "source.retract":
        // a source the person deleted in the app with the send (spec 117 K1.4): back, as strom source restore puts it
        if (deletedSource(tree.get<Source>(a.id))) restoreSources(tree, [a.id]);
        break;
      case "source.add":
        // an import's source a later send cites too stays (spec 066: one for each import)
        if (tree.get<Source>(a.id)?.imported && citedStill(tree, a.id)) break;
        update<Source>(tree, a.id, "source", (x) => ({ ...x, retracted: { at: now(), reason } }), { op: "source.retract", summary: `${a.id} retracted: ${reason}` });
        break;
      case "media.add":
        update<Media>(tree, a.id, "media", (x) => ({ ...x, retracted: { at: now(), reason } }), { op: "media.retract", summary: `${a.id} retracted: ${reason}`, reason });
        break;
      case "input.media":
        // a record of a file of the app's tree the sync made: withdrawn (its bytes stay in the shared store)
        update<Input>(tree, a.id, "input", (x) => ({ ...x, retracted: { at: now(), reason } }), { op: "input.retract", summary: `${a.id} retracted: ${reason}`, reason });
        break;
      case "input.media.edit": {
        // the record as it stood before: its places, its versions' places, its file, the user's title, kind, date, note
        const b = JSON.parse(String(a.before ?? "{}")) as Record<string, unknown>;
        update<Input>(
          tree,
          a.id,
          "input",
          (x) => {
            const y = { ...x } as unknown as Record<string, unknown>;
            for (const k of MEDIA_KEPT)
              if (b[k] !== undefined) y[k] = b[k];
              else if (k !== "notes" && k !== "name") delete y[k];
            // the notes taken back as they were (spec 195): a send kept before them keeps none — those stay
            if (Array.isArray(b.retractedNotes))
              if (b.retractedNotes.length) y.retractedNotes = b.retractedNotes;
              else delete y.retractedNotes;
            return y as unknown as Input;
          },
          { op: "input.media", summary: `${a.id} its places in the Strom app's tree as before: ${reason}`, reason },
        );
        break;
      }
      case "input.sort": {
        // the material as it stood before the reading's source was made of it
        const b = JSON.parse(String(a.before ?? "{}")) as Pick<Input, "state" | "sorted">;
        update<Input>(tree, a.id, "input", ({ sorted: _s, ...x }) => ({ ...x, state: b.state ?? "new", ...(b.sorted ? { sorted: b.sorted } : {}) }) as Input, { op: "input.sort", summary: `${a.id} ${b.state ?? "new"} again: ${reason}`, reason });
        break;
      }
      case "repo.add":
        update<Repository>(tree, a.id, "repository", (x) => ({ ...x, retracted: { at: now(), reason } }), { op: "repo.retract", summary: `${a.id} retracted: ${reason}`, reason });
        break;
      case "task.add":
        // …and the person's question of a note sent shorter, while it waits for them
        update<Task>(tree, a.id, "task", (t) => (t.state === "open" || t.state === "parked" || (t.state === "waiting" && t.origin === SHORTER_ORIGIN) ? { ...t, state: "dropped", result: reason } : t), { op: "task.drop", summary: `${a.id} dropped: ${reason}` });
        break;
      case "sex.edit": {
        // where the sex came from, as before (a sync before spec 066 kept none: as it is)
        const prior = a.prior;
        const back = prior ? ({ sexOrigin: _o, sexWas: _w, ...q }: Person): Person => ({ ...q, ...(prior.sexOrigin ? { sexOrigin: prior.sexOrigin } : {}), ...(prior.sexWas ? { sexWas: prior.sexWas } : {}) }) : undefined;
        editPerson(tree, a.id, { sex: String(a.before ?? "U"), ...(back ? { mark: (_before: Person, next: Person) => back(next) } : {}) }, reason);
        break;
      }
      case "family.sides": {
        // the side the couple kept before the sync, after its sexes are back (B5-b)
        const was = String(a.before ?? "");
        const f = tree.get<Family>(a.id);
        if (f && (f.husb ?? "") !== was)
          update<Family>(tree, a.id, "family", ({ husb: _h, ...x }) => ({ ...x, ...(was ? { husb: was } : {}) }) as Family, {
            op: "family.edit",
            summary: was ? `${a.id} ${was} kept as HUSB again: ${reason}` : `${a.id} sides by sex again: ${reason}`,
            reason,
          });
        break;
      }
      case "child.add":
        update<Family>(tree, a.id, "family", (f) => ({ ...f, children: f.children.filter((c) => c.person !== a.before) }), { op: "family.edit", summary: `${a.id} child ${String(a.before)} removed: ${reason}`, reason });
        break;
      case "child.move": {
        const b = JSON.parse(String(a.before ?? "{}")) as { child?: string; from?: string; link?: ChildLink; at?: number; retracted?: boolean };
        if (!b.child || !b.from || !b.link) break;
        update<Family>(tree, a.id, "family", (f) => ({ ...f, children: f.children.filter((c) => c.person !== b.child) }), { op: "family.edit", summary: `${a.id} child ${b.child} back to ${b.from}: ${reason}`, reason });
        update<Family>(tree, b.from, "family", ({ retracted: _r, ...f }) => ({ ...f, ...(b.retracted ? {} : _r ? { retracted: _r } : {}), children: f.children.some((c) => c.person === b.child) ? f.children : f.children.toSpliced(b.at ?? f.children.length, 0, b.link!) }), { op: "family.edit", summary: `${b.from} child ${b.child} back${b.retracted ? ", the family back" : ""}: ${reason}`, reason });
        break;
      }
      case "family.couple": {
        // the couple deleted in the app: the partners a couple again, the family back
        const b = JSON.parse(String(a.before ?? "{}")) as { noCouple?: true };
        update<Family>(tree, a.id, "family", ({ noCouple: _n, retracted: _r, ...f }) => ({ ...f, ...(b.noCouple ? { noCouple: true as const } : {}) }) as Family, { op: "family.restore", summary: `${a.id} the couple back: ${reason}`, reason });
        break;
      }
      case "child.relation": {
        const was = JSON.parse(String(a.before ?? "{}")) as ChildLink;
        if (was.person)
          update<Family>(tree, a.id, "family", (f) => ({ ...f, children: f.children.map((x) => (x.person === was.person ? was : x)) }), { op: "family.edit", summary: `${a.id} ${was.person} tied as before: ${reason}`, reason });
        break;
      }
      case "partner.add":
        update<Family>(tree, a.id, "family", ({ noCouple: _n, ...f }) => ({ ...f, partners: f.partners.filter((p) => p !== a.before) }), { op: "family.edit", summary: `${a.id} partner ${String(a.before)} removed: ${reason}`, reason });
        break;
      case "partner.remove": {
        const b = JSON.parse(String(a.before ?? "{}")) as { partner?: string; at?: number; husb?: string };
        // the partner back, and the side the couple kept with them (B5-b)
        if (b.partner)
          update<Family>(tree, a.id, "family", (f) => (f.partners.includes(b.partner!) || f.partners.length >= 2 ? f : { ...f, partners: f.partners.toSpliced(b.at ?? f.partners.length, 0, b.partner!), ...(b.husb ? { husb: b.husb } : {}) }), { op: "family.edit", summary: `${a.id} partner ${b.partner} back: ${reason}`, reason });
        break;
      }
      case "family.add":
        update<Family>(tree, a.id, "family", (f) => ({ ...f, retracted: { at: now(), reason } }), { op: "family.retract", summary: `${a.id} retracted: ${reason}` });
        break;
      case "family.union": {
        const was = UNIONS.includes(a.before as Union) ? (a.before as Union) : undefined;
        update<Family>(tree, a.id, "family", ({ union: _u, ...f }) => ({ ...f, ...(was ? { union: was } : {}) }) as Family, { op: "family.edit", summary: `${a.id} union ${was ?? "none"} again: ${reason}`, reason });
        break;
      }
      case "person.add":
        if (!tree.get<Person>(a.id)?.retracted) retractPerson(tree, a.id, reason);
        break;
      case "place.edit": {
        const b = JSON.parse(String(a.before ?? "{}")) as Pick<Place, "coords" | "unlocated"> & { locating?: Place["locating"] | null };
        // who put it on the map as it was (a sync before it was kept: as it is now)
        update<Place>(tree, a.id, "place", ({ coords: _now, unlocated: _u, locating, ...p }) => {
          const was = "locating" in b ? (b.locating ?? undefined) : locating;
          return { ...p, ...(b.coords ? { coords: b.coords } : {}), ...(b.unlocated ? { unlocated: b.unlocated } : {}), ...(was ? { locating: was } : {}) };
        }, {
          op: "place.edit",
          summary: `${a.id} position back: ${reason}`,
          reason,
        });
        break;
      }
      case "place.add":
        update<Place>(tree, a.id, "place", (p) => ({ ...p, retracted: { at: now(), reason } }), { op: "place.retract", summary: `${a.id} retracted: ${reason}`, reason });
        break;
      case "surname.set": {
        const b = JSON.parse(String(a.before ?? "{}")) as { added?: string | null; removed?: SurnameEntry[] };
        undoSurnameChange(tree, a.id === "rejected" ? "rejected" : "groups", b.added ?? undefined, b.removed ?? [], reason);
        break;
      }
      case "house.edit":
        undoHouseEdit(tree, a.id, String(a.before ?? "{}"), reason);
        break;
      case "house.add":
        undoHouseAdd(tree, a.id, reason);
        break;
      case "lineage.set": {
        const b = JSON.parse(String(a.before ?? "{}")) as { was?: LineMark | null; mark?: LineMark | null };
        undoLineMark(tree, a.id, b.mark ?? null, b.was ?? null, reason);
        break;
      }
      case "lineage.name": {
        const b = JSON.parse(String(a.before ?? "{}")) as { was?: string | null; name?: string | null };
        undoLineName(tree, a.id, b.name ?? null, b.was ?? null, reason);
        break;
      }
      case "ids.add": {
        // the IDs it added taken off (those added since stay)
        const added = JSON.parse(String(a.before ?? "[]")) as AddedIds[];
        const type = typeOfId(a.id) === "family" ? "family" : "person";
        const rec = tree.get<Person | Family>(a.id);
        if (!rec?.originalIds?.length) break;
        const left = withoutIds(rec.originalIds, added);
        if (JSON.stringify(canonicalize(left)) === JSON.stringify(canonicalize(rec.originalIds))) break;
        update<Person | Family>(tree, a.id, type, ({ originalIds: _o, ...x }) => ({ ...x, ...(left.length ? { originalIds: left } : {}) }) as Person | Family, {
          op: `${type}.edit`,
          summary: `${a.id} IDs of an imported family tree taken off: ${reason}`,
          reason,
        });
        break;
      }
    }
    n++;
  }
  return n;
}

/** The person or family a fact is of. */
export function ownerOf(tree: Tree, eventId: string): Person | Family | undefined {
  return [...tree.list<Person>("person"), ...tree.list<Family>("family")].find((o) => o.events.some((e) => e.id === eventId));
}

/** A fact withdrawn by a sync, back as it was. */
function restoreEvent(tree: Tree, id: string, status: string, reason: string): void {
  for (const o of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
    const e = o.events.find((x) => x.id === id);
    if (!e?.retracted) continue;
    const { retracted: _gone, ...rest } = e;
    update<Person | Family>(tree, o.id, o.type, (x) => ({ ...x, events: x.events.map((y) => (y.id === id ? ({ ...rest, status } as Event) : y)) }), { op: "event.restore", summary: `${id} restored: ${reason}` });
    return;
  }
}
