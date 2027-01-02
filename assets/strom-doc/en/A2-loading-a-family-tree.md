<a id="A2"></a>
# A2 Loading a family tree (GEDCOM)

The chapter says what the app takes over from a GEDCOM file from another program, what it skips and how it admits
this in the import summary. Describes the Strom app 3.21.2 (and the research 1.25.2); changes from a later version carry its number. Opening the research's file and linking a tree to the research belong to chapter S1. The whole path of a family tree
from another program (reliability marks, protection of the family tree's facts, the card **What next**, export back) is
described in [S6](S6-tree-from-another-program.md).

<a id="A2.1"></a>
## A2.1 What is loaded and what is not

The app takes over the people, families, sources, notes, events and media it knows. What it does not know it does not
carry over, but it admits it: each tag not carried over is counted in the tile **Unsupported** and named in the row
**Skipped records**. Nothing is lost silently at the level of a record or of a direct fact of a person, family and
source.

- **Limits:** unknown records (level 0) and unknown direct facts of a person, family and source (level 1) are
  counted. Unknown details deeper in a record (level 2 and below) are skipped without counting. Bookkeeping tags of
  other programs (`_UPD`, `RIN`, `_UID`, `CHAN`, `_PROJECT_GUID`, `_EXPORTED_FROM_SITE_ID`) are skipped silently; they
  say nothing about the family. The tags `ANCI`, `DESI`, `RFN`, `AFN` and `RESN` are counted. A number of facts
  without a place of their own in the app are not thrown away but written into the person's note as a labelled line:
  blessing, retirement, social standing, description, identification number, number of children, number of
  marriages, property, insurance number, a general fact and "Also known as". Strom's research blocks are not read from
  an ordinary file and are counted (see [A2.7](#A2.7)).
- **Controls:** **Import → Import GEDCOM** (a `.ged` file). In a new tree also the button on the empty tree. The
  summary see [A2.1.1](#A2.1.1).
- **Since:** app 1.9.0 (summary of tags not carried over); note lines from app 3.0.0.
- **From app 3.26.0:**
  - `_UID`, `RIN`, `AFN` and other program IDs (`UID`, `EXID`, `_FSFTID`) are not skipped: they are kept with the
    person and the family together with the original record identifier (`@I12@`) as program IDs
    ([S6.1](S6-tree-from-another-program.md#S6.1));
  - the program's own tags (`_XXX`) directly on a person, family and source are kept for the export **Back to
    {program}** ([S6.6](S6-tree-from-another-program.md#S6.6)); deeper own tags are counted;
  - MyHeritage photo cutouts (`_POSITION`, `_CUTOUT`) are bookkeeping and are not counted;
  - a divorce written before the marriage (PAF) is not lost and does not overwrite the marriage; an empty marriage or
    divorce written before another one with a date (MyHeritage) keeps the date and place of the dated one;
  - a name written as a description (`Son`, `Unknown`) comes back as it was written, with no note made of it; text on
    the line of a fact (education, burial, a custom event), an address in parts (`ADR1`, `CITY`…) and a web link in
    the text of a source stay and come back as the file had them.
- **From app 3.28.0:**
  - `CENS` at a person is the person's event **Census** with a date, place, the age as recorded, the house or
    address, a note and sources; among a person's events it comes right after **Residence**. The import reads it so
    (also from the research's file) and the export writes it as `1 CENS` at the person. Up to app 3.27.0, `CENS` at
    a person was read as a custom event named “Census”. `CENS` at a family stays an event of the couple. Custom
    events “Census” in trees saved earlier become a census in the data update for the new version, with a backup
    ([A10.7](A10-shared-events.md#A10.7));
  - `2 TYPE` under `CENS` (the kind of census) becomes the first line of the note. The export gives it back as
    `2 TYPE` as long as the note starts with it;
  - a shared event from another program: RootsMagic, Legacy and Family Historian write the event once and the other
    people under it (`2 _SHAR @I…@` with a role `ROLE`, `_ROLE` or `RELA` and with a note; Family Historian also
    `2 _SHAN` with the name of a person without a record). A household member (role empty, “Household”,
    “Principal”, “Head”…) gets a copy of the shared event ([A10.1](A10-shared-events.md#A10.1)); their own same
    event is joined, not doubled. A role other than a plain household member stays as the copy's role. A census,
    residence or custom event of a couple with household members becomes a shared event of the partners and the
    named people. A witness, godparent and another role are participants of the event; at an event for one person
    only (baptism…) the people are participants **Present** with the role in the note;
  - GEDCOM 7: `ASSO` with `3 ROLE GODP`, `WITN`, `CLERGY` or `OFFICIATOR` is a godparent, witness or officiant;
    another role is **Present** with the word of the role in the note (`OTHER` with `PHRASE`, `NGHBR` neighbour,
    `FRIEND` friend …). `ASSO @VOID@` with `PHRASE` is a participant recorded by name;
  - Strom's tags for a shared event and roles are read by the import as in [A2.7](#A2.7).

<!-- zdroj: app:src/ged-parser.ts:1450 KNOWN_INDI_TAGS, :1453 KNOWN_FAM_TAGS, :1464 KNOWN_RECORD_TYPES, :1478 IGNORED_BOOKKEEPING_TAGS, :636 NOTED_INDI_TAGS, :2094 drop, :2410, :2486, :2194 · strings.ts gedcom.unsupported, gedcom.skippedTags, gedcomNotes.factLabels · 3.28.0: app:34b2174c src/ged-parser.ts EVENT_TAG_TO_TYPE CENS → census (dřív CENS u INDI vlastní událost s gedcomNotes.census), src/ged-exporter.ts EVENT_TAG_TO_TYPE census → CENS, src/events.ts SELECTABLE_EVENT_TYPES (census za residence), src/ui/event-details-ui.ts offeredDetails census (age, address), strings.ts events.census, strings-pl part1 · CENS u FAM coupleEventTypeOfTag · dirigent:prace/1113-app-scitani-u-osoby Výsledek · spec 053 U2 K1.1 · 3.28.0 sdílení: app:80c2ffb9 src/ged-shares.ts (_SHAR, _SHAN, isHouseholdShareRole, convertGedShares, sharRoleWord), src/ged-parser.ts (ASSO ROLE GODP/WITN/CLERGY/OFFICIATOR, OTHER PHRASE, @VOID@ PHRASE; CENS 2 TYPE → první řádek poznámky + gedcomType), src/ged-exporter.ts (2 TYPE zpět), migrace vlastní „Census“ (A10.7) · dirigent:prace/1113-app-sdilena-udalost, 1113-app-085-nalezy Výsledek · spec 085 §7 -->

<a id="A2.1.1"></a>
### A2.1.1 Import summary

After the conversion the window **GEDCOM conversion** opens. The tiles **People**, **Partnerships**, **Placeholders**
and **Unsupported** are always there; **Photos**, **Documents**, **Excerpts**, **Sources** and **Events** only with a
count above zero. The row **Skipped records** lists the tags from the most frequent ("`OBJE` ×12"). Further rows
report people with unknown sex and children recorded in more than one family. "Everything in the file was imported."
is shown only when nothing was skipped. Sex is not guessed from the role in the family; a value other than `M` or `F`
is unknown sex.

Options: **Import as a new tree** (the current tree stays), **Merge with existing** (see [A2.8](#A2.8)), **Save as
JSON**; from an empty tree also **Insert into tree**. The checkbox **Import images (excerpts, attachments, photos)**
shows an estimate of the size. Its default comes from **Settings → Load images when importing** and holds only for
this import. Without images, transcriptions, archives and page references stay. Paths and addresses of files are
offered for linking.

- **From app 3.22.0:** above the list of skipped tags there is a sentence saying what the tile **Unsupported**
  counts: parts of the file that Strom does not know and did not carry over, not people and relationships.
- **From app 3.26.0:**
  - the line “Kept for the export “Back to {program}”: N tags (…)” when the file has the program's own tags;
  - the row **Text encoding** for a file with a guessed or single-byte encoding ([A2.2](#A2.2));
  - after the import of another program's file, the card **What next** ([S6.4](S6-tree-from-another-program.md#S6.4));
    it replaces the earlier questions after an import;
  - **Insert into tree** first saves a backup of the tree ([S6.5](S6-tree-from-another-program.md#S6.5)).
- **From app 3.28.0:** the line “Shared events from {program}: n converted (m people)” when the file of another
  program had shared events (`_SHAR`, [A2.1](#A2.1)).
- **From app 3.30.0:** the sentence about media files that the file only references splits them into people and
  couples (“The file references 3 external media files: 2 on people, 1 on couples …”). A linked picture of a family
  becomes the couple's photo ([A12.7](A12-portrait-and-couple-photo.md#A12.7)), only a picture and only for a union
  that has no photo yet. The result of the linking counts it: “Attached 3 of 3 referenced files: 1 portrait,
  1 attachment, 1 couple photo.”
- **From app 3.33.0:** a file with living people protected has under the tiles the line “The file is protected
  ({mode}): the details of N living people are missing from it.” The import guide starts with the choice **New
  tree** and the tree is named “{file} (protected copy)” ([S11.6](S11-protecting-living-people.md#S11.6)).
- **From app 3.44.0:**
  - **Attach media files…** also offers the images at citations; an attached image is a document of the source.
    **Choose folder…** goes through the whole folder with its subfolders and finds the files by name;
  - when several files fit a link equally well, none is attached and the result names them ("Not attached, because
    several files fit: …"). Files from internet addresses are not downloaded;
  - the summary counts what is not shown or not carried over: "Transcripts at citations: N. They are not shown in
    Strom…" and "Notes at citations that Strom does not read (for example under a place): N. They were not carried
    over."

<!-- zdroj 3.44.0: app:fc9a1655 src/ged-media-attach.ts, src/ui/import-export.ts · strings.ts attachFolder, mediaAmbiguous, citationTexts, citationNotes · docs/GEDCOM-IMPORT.md · dirigent:spec/214 K3.1–K3.4 -->
<!-- zdroj 3.33.0: app:47500acc src/ui/import-export.ts:977 gedcom-protected, :818 openGedcomGuide protectedImport, :1500 protectedCopyName, :1930 import-tree-protected · src/ui/privacy-block.ts protectedImportLineHtml · strings.ts privacy.importProtected, protectedCopyName -->

<!-- zdroj: app:src/ui/import-export.ts:374 handleGedcomFile, :410 showGedcomResultDialog · app:src/ged-parser.ts:3880 statistiky convertToStrom, :3186 pohlaví · strings.ts gedcom.*, importImages.* · 3.28.0: app:80c2ffb9 strings.ts gedcom.sharedConverted · 3.30.0: app:68c232ad ExternalMediaRef.partnershipId, src/ged-media-attach.ts attachGedcomMediaFile, strings.ts gedcom.externalMediaSplit, mediaAttachedParts -->

<a id="A2.2"></a>
## A2.2 Encoding and GEDCOM version

The app reads GEDCOM 5.5.1 and GEDCOM 7 and recognizes the encoding by itself. It always exports GEDCOM 5.5.1 in
UTF-8.

- **Limits:** the encoding is set first by a BOM mark (UTF-8, UTF-16 LE and BE). Without one the line `1 CHAR` in the
  header decides: `ANSEL` has its own conversion (an unknown byte shows as "�"), `UNICODE` is UTF-16, `ANSI` is
  Windows-1252, anything else UTF-8. Line ends CR, LF and CRLF are equal. The continuations `CONC` and `CONT` are
  joined; for places, names, pages, addresses and notes a space at the start of a continuation is kept too. From
  GEDCOM 7, `SNOTE` is read as a shared note, and records without an identifier are read. Standalone media records
  `0 @O1@ OBJE` are not read and are counted in **Unsupported**; an image referenced only by a pointer therefore does
  not arrive. A GEDZIP package is not loaded; the window accepts only `.ged`.
- **Controls:** none; the encoding is not chosen.
- **Since:** app 1.16.0 (ANSEL conversion and encoding by the header).
- **From app 3.22.0:** the GEDCOM 7 tags `UID`, `CREA` and `EXID` are skipped silently as bookkeeping data; in
  3.21.2 they are counted in **Unsupported**.
- **From app 3.26.0:**
  - `CHAR CP1250` or `WINDOWS-1250` is Windows-1250. `ANSI` means the code page of the computer that wrote the file:
    valid UTF-8 stays UTF-8, otherwise the words of the file decide between Windows-1250 (Central Europe: č ř ě ł ż)
    and Windows-1252 (Western Europe). A file without `CHAR` and a file with `CHAR UTF-8` that is not valid UTF-8 are
    guessed the same way;
  - when the encoding was guessed or is single-byte and the file has text with diacritics, the import summary shows
    the row **Text encoding** with **Names:** and a choice of another encoding (**UTF-8**, **Windows-1250 (Central
    Europe)**, **Windows-1252 (Western Europe)**, **ISO-8859-2 (Latin-2)**, **ANSEL (older GEDCOM)**). Garbled
    letters in the names (è instead of č, ø instead of ř) mean that another encoding fits. **Controls:** the choice
    in the row **Text encoding**;
  - standalone media records `0 @O1@ OBJE` are read through the references to them; a family photo referenced this
    way is only counted.
- **From app 3.27.0:** a family's photo (`1 OBJE` at a family, written in place or as a reference `@O1@`) is not
  shown in the app, but is kept as the file wrote it for the export **Back to {program}**
  ([S6.6](S6-tree-from-another-program.md#S6.6)). A media record the family refers to goes back as a photo written
  directly at the family. The import summary lists it in the row “Kept for the export “Back to {program}”…”, not in
  **Unsupported**. Not for a research file.
- **From app 3.30.0:** the first picture of a family that is contained directly in the file is the **couple's photo**
  in the tree ([A12.7](A12-portrait-and-couple-photo.md#A12.7)); a picture marked `_PRIM` comes first. The other
  pictures of the family are kept for **Back to {program}** as in 3.27.0, and the picture that became the couple's
  photo is not written there a second time. A family photo referenced by a path to a file is offered for linking
  ([A2.1.1](#A2.1.1)).

<!-- zdroj: app:src/ged-parser.ts:1262 decodeGedcomFile, :1236 decodeAnsel, :1290–1380 předzpracování CONC/CONT, :1683 parseGedcom · app:src/ged-exporter.ts:508 exportToGedcom · index.html input accept=".ged" · 3.27.0: app:a5fc9656 src/ged-parser.ts fam.mediaLinks, keptMedia (řádky záznamu média pod rodinu o úroveň níž), extraBlock OBJE na místě, keepsExtra (ne soubor výzkumu), convertToStrom usedMedia · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1109-app-drobnosti-ged Výsledek bod 5 · 3.30.0: app:68c232ad src/ged-parser.ts první obrázek rodiny (_PRIM/_PRIMARY/_PERSONALPHOTO Y první) → Partnership.photo, ostatní v extras, vložený se nezapíše dvakrát -->

<a id="A2.3"></a>
## A2.3 Given names and surnames

The given name and surname are taken from the subtags `GIVN` and `SURN`, otherwise from the line `NAME` by the
slashes. Titles from `NPFX` and `NSFX` are kept separately and removed from the line; without these tags a title is
not guessed. The rules are the same as in the research.

- **Limits:** without slashes the line is split at the first space. Text after the closing slash belongs to the
  surname. Entries such as "N.N.", "neznámý", "unknown", "nieznany" give the name "?". Descriptions instead of a name
  ("syn", "dcera", "mrtvě narozený", "totgeboren", "filius", text in brackets) give "?" and the words go into the
  person's note. Further `NAME` lines are variants. A name with `TYPE married` or `_MARNM` is the married surname, not
  a variant; the last such one wins. When the married name comes first and the birth name only later, they are
  swapped. `2 _STROM_PRIMARY Y` marks the name the person goes by. A person without a given name and surname is a
  placeholder person (tile **Placeholders**). Groups of surname variants and family lines are covered by
  [A4](A4-surnames-and-families.md).
- **Controls:** none; the result is edited in the person's card.
- **Since:** app 3.10.0 (titles), 3.13.0 (married surname), 3.18.0 (`_STROM_PRIMARY`).
- **From app 3.33.0:** a description in brackets is only a name that is wholly one group in brackets ("(dítě)",
  "[syn]", "(mrtvě narozený)"). Brackets between words are part of the name: "(Jan) Josef (Karel) /Horák/" stays as
  written, without a note, and the export gives it back the same. The research reads it the same way
  ([R10.5](R10-people-and-hypotheses.md#R10.5)).

<!-- zdroj: app:src/gedcom-names.ts:197 readGedcomName, :114 splitNameLine, :85 noName, :96 notAName, :260 stripTitles · app:src/ged-parser.ts:1404 readMarriedSurname, :2250 varianty, :2955 prohození TYPE · 3.33.0: app:810bc323 src/gedcom-names.ts noName /^[(\[{][^()\[\]{}]*[)\]}]$/u (K055) -->

<a id="A2.4"></a>
## A2.4 Dates and their forms

GEDCOM dates are converted to the app's form: `3 JUN 1900` to a day, `JUN 1900` to a month, `1900` to a year. An
estimate (`ABT`, `EST`, `CAL`, `INT`) is "about", `BEF` "before", `AFT` "after", `BET … AND` and `FROM … TO` a range.
What does not fit the form stays in the person's note; nothing is thrown away.

- **Limits:** a double year (1699/00) keeps the first year. A calendar other than the Gregorian is removed and the
  note says "Date in the Julian calendar: …" (also Hebrew, French revolutionary, Roman). Text in brackets is kept as
  "Date as written: …". An unknown month leaves only the year, with a note. Words in Czech, Slovak, Polish, German,
  Russian and Ukrainian ("po", "před", "kolem", "mezi … a", "nach", "około") are read as tags only when a valid date
  follows them; "po válce" stays text. The age at an event (`AGE`) is written as "61 years", `INFANT` as "infant". A
  form of date that the app would write differently (e.g. `EST` or `CAL`) is remembered at the person and the
  relationship. The export returns it in its original form as long as the date does not change.
- **Controls:** none.
- **Since:** app 3.0.0 (notes on dates), 3.7.0 (words of languages), 3.17.0 (kept forms).
- **From app 3.27.0:** a month and year in figures (`07/1987`, `7/1987`, `07.1987`, `7.1987`) are read as that
  month, also with a mark or a word before them (`ABT`, “cca”, “kolem”, “před”, “po”). Only a month 1–12 counts:
  `13/1987` is not read as a month. A double year (1699/00) and a date with a day (12.03.1919) are not read this way.
  Dates written the way people write them (`cca 1850`, `14/6/1850`, `mezi 1850-1852`) are read as in [A2.4.1](#A2.4.1).

<!-- zdroj: app:src/gedcom-date-read.ts:22 parseGedcomDate, :33 gedcomDatePhrase, :55 readGedcomDate · app:src/date-words.ts · app:src/ged-parser.ts:702 kalendář, :1157 gedcomDates · app:src/gedcom-date-form.ts · strings.ts gedcomNotes.datePhrase · 3.27.0: app:655212fd src/gedcom-date-read.ts readGedcomDate numericMonth (/^(\d{1,2})[./](\d{3,4})$/, měsíc 1–12), bareDate · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1109-app-tester-vlna1 (T42) -->

<a id="A2.4.1"></a>
### A2.4.1 Dates written the way people write them

A date written the way people write it, and not in GEDCOM words, is read as a date. This holds alike for the date
fields (person, event, union), for the GEDCOM import and for text that is already in the tree's data (e.g. from a JSON
edited by hand).

| Written (example) | Read as |
|---|---|
| `cca 1850`, `asi 1850`, `okolo 1850`, `kolem 1850`, `ca 1850`; also with a month or a day | about (`ABT`) |
| `před 1850`, `před 14.6.1850` | before (`BEF`) |
| `po 1850`, `po roce 1850`, `po 6/1850` | after (`AFT`) |
| `14/6/1850`, `cca 14/6/1850` | day, month and year |
| `1850-1852`, `mezi 1850-1852`, `mezi 1850 - 1852` | a range (`BET … AND`) |
| `mezi 1850-11/1851` | a range from 1850 to November 1851 (`BET 1850 AND NOV 1851`) |
| `1850-11/1851`; in the date field also `1850/1851` | a period from–to (`FROM … TO`): from November 1850 to 1851, from 1850 to 1851 |
| `5-7/1850`, `14-15/6/1850` | a range within a year (May to July 1850) or within a month (14 to 15 June 1850) |
| `cca 1850-1852`, `asi 1850-1852` | a range; the range itself says “some time between”, “cca” is left out |

- The words are read in Czech and also in English, German and Polish (“about”, “um”, “około”, “zwischen”,
  “między” …).
- **A day and month that can be swapped** (`7/8/1850`: both up to 12 and different) are read by the language of the
  app: in Czech, German and Polish the day first, in English the month first. The same GEDCOM file loaded in another
  language of the app thus gives a different date. An unambiguous date (`25/3/1919`, `3/3/1919`) is read the same
  everywhere.
- **The GEDCOM import**, for a day and month that can be swapped and for “cca” before a range, leaves a note next to
  the date with the original notation (“Date as written: Cca 1850-1852”). `Mezi 1850 - 1852` is read as the range
  1850–1852.
- **Text in the data** is shown, sorted, ages are counted from it and it goes to GEDCOM as a date (`ABT`, `BEF`,
  `AFT`, `BET … AND`). The text itself does not change; saving the form of the person, event or union writes it in the
  app's notation.
- **Limits:**
  - a slash between two years (`1850/1851`) is read by the date field as a period from 1850 to 1851; the GEDCOM
    import leaves it as text (two years as an alternative);
  - text remains: a question mark (`1850?`; in the date field from app 3.38.0 about 1850), unknown digits (`18XX`), a quarter (`Q4/1850`), a season, “nebo”,
    “cca po” and “cca před” and values in words. The date field refuses them as an invalid date; the import leaves them in the note “Date as written: …” (it reads `Cca po 1850`
    and `Cca podzim 1850` as “about 1850” with a note);
  - a date that does not exist (`31/4/1850`), a year with five digits and a range whose start is after its end also
    remain text;
  - trees imported earlier are not corrected by themselves; a new GEDCOM import corrects them.
- **Controls:** the date field in the form; the GEDCOM import ([A2.1](#A2.1)).
- **Since:** app 3.27.0
- **From app 3.38.0:** the date field reads a plain date with a question mark (“1926?”) as “about” that
  date and says under the field “will be saved as about 1926”. A question mark at a date with another word
  (`Cca 1850?`) stays unread. The GEDCOM import leaves the question mark as text with a note as before
  ([A9.11](A9-using-the-app.md#A9.11)).

<!-- zdroj 3.38.0: app:edc722e4 src/dates.ts normalizeDateInput → questionMarkDate (jen prosté datum, ~datum; „Cca 1850?“ null), src/ui/date-field-check.ts, strings.ts dates.savedAsAbout · GEDCOM import beze změny (commit edc722e4) · dirigent:spec/178 §11 -->
<!-- zdroj: app:src/dates.ts normalizeDateInput → normalizeDateForm ?? readWrittenForms (readDateWords, readHyphenRange: slovo „mezi“, „cca“ před rozsahem → rozmezí, začátek po konci → null), readWrittenDate (lomítkové datum, zaměnitelné ≤ 12 a různé → assumed), parseFlexDate → parseCanonical ?? readStoredText (text v datech čten v jazyce UI, nemění se), canonicalDate · src/date-words.ts isAboutWord, isBetweenWord · src/gedcom-date-read.ts readGedcomDate (readWrittenDate, lossy → poznámka gedcomDatePhrase) · src/ged-exporter.ts canonicalDate · strings.ts gedcomNotes.datePhrase · commit 7ed8123c · ověřeno voláním normalizeDateInput a parseGedcomDate v cs a en (10. 11.); lomítko: normalizeDateInput('1850/1851') · dirigent:prace/1110-app-tabulka-opravy/t42-tabulka.md (Pravidla opravy, Bez opravy, Rizika); vzory smyšlené -->

<a id="A2.5"></a>
## A2.5 Relationships and the status of a couple

A family (`FAM`) gives the relationship of two partners and their children. The status of the couple is set by
marriages and divorces in the order of the file; dated events are compared by date. The tag `_STAT` takes precedence
over events.

- **Limits:** `_STAT` knows the values married, divorced, separated and unmarried partners (in English `married`,
  `divorced`, `separated`, `partners`, `unmarried`, `cohabiting` etc.). A divorce and a new marriage of the same
  couple give a note "Divorce …, new marriage …". The same couple in two families is joined. A third partner in one
  family is not carried over and is counted. A family with one parent gets a placeholder second parent "?". A family
  without children and without a parent stays only when it says something (a marriage, a date, a source, a note). A
  child recorded in more than one family is shown in the birth family; the others are written into a note ("Also
  recorded as an adopted child of …"). Adoption and fostering are read from `PEDI` and more precisely from `_FREL` and
  `_MREL`. The export writes `_STAT` only for unmarried and separated couples.
- **Controls:** none; the status is edited in the relationship in the person's card.
- **Since:** app 3.0.0 (`_STAT`), 1.16.0 (a child in more than one family), 3.8.0 (further events of a couple).
- **From app 3.22.0:** `_RELATIONSHIP_STATUS` is read too; in 3.21.2 it is counted in **Unsupported**. The values of
  both tags are recognized in Czech, Polish and German too ("manželé", "rozvedeni", "druh a družka", "rozwiedzeni",
  "Lebensgemeinschaft"). An unknown value is counted in **Unsupported**. When a family has both tags, `_STAT` wins.

<!-- zdroj: app:src/ged-parser.ts:1496 resolveUnionStatus, :1545 statusFromStat, :1563 přednost _STAT, :3453 dítě ve více rodinách, :2684 PEDI · app:src/ged-exporter.ts:70 GEDCOM_STAT · strings.ts gedcom.otherFamilyLinks -->

<a id="A2.6"></a>
## A2.6 Sources, citations and QUAY

A source record (`SOUR`) gives a source of the app: title, archive, call number, transcription (`TEXT`), link and
excerpts. A citation at a birth and a death proves the person's birth and death, a citation at a person the person, a
citation at a family the couple. The rating `QUAY` is shown as **Source reliability**: 3 is **Original**, 2 **Copy /
index**, 1 and 0 **Uncertain**.

- **Limits:** without `TITL` the abbreviation `ABBR` is taken, otherwise "?". Publisher, author and the call number in
  the archive go into the source's note. A citation with a page (`PAGE`) other than the source's creates a derived
  source for that page with the same title and archive; transcription and excerpts do not pass to it. From app 3.26.0 a citation of the same page with another record date (`DATA` › `DATE`) does the same. The
  reliability belongs to the citation ([A2.6.1](#A2.6.1)). `DATA` and `TEXT`
  inside a citation are not read. Every image at a source is an excerpt. The app does not change certainty from
  another program. How the research takes `QUAY` over as the form and information of a source is said by
  [R3.2.1](R3-verification-and-citation.md#R3.2.1); when a fact is proven, by
  [R3.8](R3-verification-and-citation.md#R3.8). Sources in the app are described in [A3](A3-evidence-in-the-app.md).
- **Controls:** **Source reliability** in the source's detail (**Original**, **Copy / index**, **Uncertain**).
- **Since:** app 1.9.4 (`QUAY`), 3.9.0 (derived source for a page).
- **From app 3.22.0:** the person's story (`_STORY`) also reads and exports references to sources.
- **From app 3.27.0:** the call number from `REPO` › `CALN` goes into the field **Call number** (the first `CALN`), not into
  the note; the publisher and the author stay in the note. The export writes the book as
  `1 REPO` with `2 CALN` and one readable `PAGE` composed of the fields: folio, other location, image ("fol. 12v,
  no. 5, image 34"; the word for the image in the app's language). A number the other location already names is not
  repeated. A source without a folio and an image is exported exactly as before. The source's fields are described in
  [A3.9](A3-evidence-in-the-app.md#A3.9).
- **From app 3.29.0:**
  - `1 DATA` › `2 EVEN` at a source record (the events the entry records, e.g. `2 EVEN BIRT, CHR`) is read and serves
    the order of citations ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)); the import summary no longer shows it as not
    read. `DATE` and `AGNC` under `DATA` are not read, and the summary lists them once as `DATA`;
  - `3 _STROM_MAIN Y` under a citation of a fact (`2 SOUR`) marks the fact's main citation; under a citation of a
    person or a family (`1 SOUR`) it is not read. It is not reported as a skipped tag;
  - citations are saved in the order of the file; they are shown in the order of
    [A3.2.2](A3-evidence-in-the-app.md#A3.2.2).
- **From app 3.31.0:** an image the research found from its registered scans (`2 _STROM_DERIVED Y` under
  `1 _STROM_IMAGE`) cuts nothing out of the other location. Another image the location names on purpose (e.g. a page
  of an index) stays in `PAGE`. "image N" is added only when the location does not name it; a range ("54–55") counts
  as named when the location names each of its numbers. Without the mark, another image number in the location still
  gives way to the field. An image changed by hand loses the mark.

<!-- zdroj: app:src/ged-parser.ts:2140–2230 záznam SOUR, :1700 noteQuay, :3010–3055 citace a odvozené prameny, :3099–3140 převod pramenů · app:src/ui/sources.ts:75 qualityLabel · app:src/ged-exporter.ts pushCitation · strings.ts gedcom.quality1–3, gedcom.reliabilityLabel · research:src/sync.ts:4660 QUAY_EVIDENCE · 3.27.0: app:c3278633 src/ged-parser.ts (REPO jen první, CALN → callNumber), src/ged-exporter.ts (1 REPO / 2 CALN, composePage), src/source-location.ts composePage, imageWord · datum zápisu: app:fcfc71d2 (v3.26.0) pageSources klíč s datem, spec 066 K3.1 · 3.29.0: app:e361220d src/ged-parser.ts:3952 (DATA › EVEN → Source.events, ostatní count('DATA')), :3410 _STROM_MAIN pod 2 SOUR · spec 095 · 3.31.0: app:2e68d373 src/source-location.ts composePage (imageDerived: nic nevystřihne, namesImage, rozsah), src/data.ts:3602 (ruční změna snímku značku zruší), src/types.ts Source.imageDerived · research:519951b3 src/gedcom/export.ts _STROM_DERIVED -->

<a id="A2.6.1"></a>
### A2.6.1 Reliability at the citation

The same entry is often an original for one fact and secondary information for another: a census gives the
occupation first hand, the age second hand. So `QUAY` belongs to the citation, not to the source. A source has a
default reliability, and a citation with another value keeps its own.

- **Enforced by the code:**
  - citations of the same entry with the same page, the same record date and the same other lines of the citation
    that differ only in `QUAY` are citations of one source. The source is in **Sources** once, with its images
    (`OBJE`);
  - another page or another record date still makes a source of its own for that entry ([A2.6](#A2.6));
  - the source's default reliability is the `QUAY` of its first citation (a citation without `QUAY` takes the
    record's `QUAY` when it has one); a citation with another `QUAY` keeps it, a citation without `QUAY` at a source
    with a default reliability stays without one;
  - the export (to the research, **Back to {program}** and **To share with others**) writes each citation's `QUAY`:
    its own, otherwise the source's default. A tree without citations with their own reliability is exported exactly
    as before. Loading and exporting again therefore changes the `QUAY` of no citation.
- **A tree saved by an older version:** on opening, the sources that loading in app 3.26.0 made only for another
  `QUAY` of the same page are joined back into their source. Their citations are moved to that source and the
  reliability passes to the citation. Before that the app saves the backup **Before the data update of a new
  version** ([S6.5](S6-tree-from-another-program.md#S6.5)). Only a source that differs from its own only in
  reliability is joined; a source with its own note, transcript, excerpt or other text stays. The research the tree
  is connected to gets no change from this (the source and the page are the same), and the tag **Image only in the
  research** at the joined source disappears ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Limits:** the reliability of a single citation is only shown in the app ([A3.6](A3-evidence-in-the-app.md#A3.6),
  [S7.1](S7-reliability-and-verification.md#S7.1)); only the default **Source reliability** can be changed, in the
  source editor ([A3.1](A3-evidence-in-the-app.md#A3.1)).
- **Since:** app 3.27.0 (in 3.26.0 a citation with another `QUAY` made a second source without images)

<!-- zdroj: dirigent:spec/077-spolehlivost-u-citace/spec.md K1.1–K1.7 · app:5721b016 src/ged-parser.ts pageSources (klíč bez quay), citedQuay, citationQuay (null = citace bez QUAY), src/citation-quality.ts citationQuality, setCitationQuality, qualityOnlySources (DERIVED_FIELDS, entryKey), joinQualityOnlySources, src/ged-exporter.ts pushCitation(cited), src/data.ts v19, src/tree-manager.ts joinQualityOnlySourcesOf (createSnapshot pre-migration, fingerprint, rebaseResearchCopies), strings.ts snapshots pre-migration · app:dde0151a src/research-changes.ts citedKey · dirigent:test/vysledek-1111-app-spolehlivost-citace.md (import 1 pramen s obrázkem, round trip QUAY 2/3, migrace v18) -->

<a id="A2.7"></a>
## A2.7 Strom's own tags and what comes back

The app's export writes its own tags with the prefix `_STROM`, so that what GEDCOM 5.5.1 cannot hold comes back on a
new load. The header `1 SOUR STROM` says that Strom wrote the file.

- **Limits:** on export and a new load these come back: the married surname (as a second `NAME` with `TYPE
  married`), the name the person goes by, family lines, groups of surname variants, the person's questions and
  stories, the state of facts, the kind and fingerprint of images, the verification of a transcription
  (`_STROM_VERIFIED`), the reading of a record, excerpts with cropping, families without a couple
  (`_STROM_NO_COUPLE`), a child's relationship to the parents, and witnesses. These do not come back from an export:
  who read a transcription (`_STROM_READ`), an image left out because of its size, and place records. Research blocks
  (conflicts, hypotheses, searches, links, islands, drafts) are read only from the research's file, and the app's
  export does not write them. A file without Strom's header is read without its conventions: descriptions instead of
  a name go into the note ([A2.3](#A2.3)). The lines in the header that link to the research (`_STROM_TREE` etc.) are
  covered by S1 and S2.
- **Controls:** **Export → Export GEDCOM**.
- **Since:** app 3.9.0 or earlier (single tags were added up to 3.19.0).
- **From app 3.26.0:** program IDs come back under `_STROM_IMPORT` and `_STROM_XID`; on a new load the file is paired
  by them ([S6.7](S6-tree-from-another-program.md#S6.7)). A file with Strom's header is not a family tree from another
  program: it has no mark **From family tree** and no card **What next**.
- **From app 3.27.0:** a source's folio, image and other location come back under `_STROM_FOLIO`, `_STROM_IMAGE`
  and `_STROM_LOCATOR` beside the composed `PAGE`; with the tags the fields hold, not `PAGE`. The export **Back to
  {program}** ([S6.6](S6-tree-from-another-program.md#S6.6)) for the program the tree came from does not write them.
  The app sends them to the research only when the research says it reads them.
- **From app 3.28.0:** every GEDCOM export (also **Back to {program}**) writes:
  - a shared event ([A10.1](A10-shared-events.md#A10.1)) at each person separately, with its source, so that other
    programs read it, and under it `2 _STROM_SHARE` with the mark of the event and `3 _ROLE` with the person's role.
    Only when the file holds at least 2 copies (an export of a part of the tree or the protection of the living may
    leave the others out); on a new load the copies are joined again. The export's help: “A shared event is written
    for each person separately, with its source, so other programs can read it. Strom joins it again on the next
    import.”;
  - **Godparent** and **Wedding witness** ([A10.5.1](A10-shared-events.md#A10.5.1)) as `1 EVEN` with `2 TYPE` and
    `2 _STROM_ROLE` (`godparent`, `witness`); when the file also holds the person or family of that event, under it
    `3 _STROM_AT` with a reference to it and `4 TYPE` with the tag of that event (`BAPM`, `MARR` …);
  - a rejected link of a godparent or witness ([A10.5.2](A10-shared-events.md#A10.5.2)) as
    `3 _STROM_NOT_LINK @I…@` under the participant (`_WITN`, `ASSO`). A reference to a person who is not in the file
    is dropped on load.
- **From app 3.29.0:** every GEDCOM export writes the citations of facts in the order of
  [A3.2.2](A3-evidence-in-the-app.md#A3.2.2) and, at a source, `1 DATA` › `2 EVEN` when it is known which events the
  source records. It writes the main citation as `3 _STROM_MAIN Y` under its citation, only at a fact with 2 or more
  citations; never in **Back to {program}** (there only the first one stands), and for the research only when the
  research says it holds the main citation. At citations of a divorce, which go under `1 MARR`, `_STROM_MAIN` is not
  written (it would come back as the main citation of the marriage). A page of an entry given by the research goes
  back to the research as a citation of its source with its own `PAGE`, not as a second source.
- **From app 3.31.0:** under `_STROM_IMAGE` also `2 _STROM_DERIVED Y` comes back, the mark of an image the research
  found from its registered scans ([A2.6](#A2.6)).
- **From app 3.33.0:** every GEDCOM export writes a person's families (`FAMS`) in the order of the person's marriages
  ([A6.1.7](A6-views.md#A6.1.7)), stand-in families at the end. A person with an order set by hand and at least two
  marriages in the file has the line `1 _STROM_FAMS_ORDER MANUAL` under `INDI`; it is written into **Back to
  {program}** too. On loading, a person's marriages go in the order of the person's `FAMS` lines (families that are
  not there come after them). The app reads the mark of the order set by hand only from a Strom file (of the app or
  of the research); in a file of another program the person is in the order by the dates and the order of `FAMS`
  decides only between marriages with the same date key.
- **From app 3.40.0:** the event **Exhumation** has no tag of its own in GEDCOM: the export writes it as `1 EVEN`
  with `2 TYPE` and its name in the app's language. On loading, an exhumation is a `1 EVEN` whose `2 TYPE` is the name
  of Exhumation in any language of the app (regardless of upper and lower case and diacritics) or the word
  `exhumation`. A `1 EVEN Exhumation` without `2 TYPE` is an exhumation too; other text at `1 EVEN` stays the name of
  a custom event. An older app keeps the exhumation in the tree, only without the name of the type, and writes it to
  GEDCOM as `1 EVEN` without `2 TYPE` (the date and place stay).
- **From app 3.44.0:** the export for other programs writes a death also for a person with only a burial or cremation
  recorded (`1 DEAT Y`), unless the person is recorded as living. A date in words only goes, at a birth, death,
  marriage, divorce and event, into `2 DATE` in brackets, for example `2 DATE (at harvest time)`. When loaded again,
  Strom returns both as they were (`_STROM_DEATH`, `_STROM_DATE`). The file for a research is not affected.

<!-- zdroj 3.44.0: app:204586cc0, 70c327033 _STROM_DEATH BURIAL|TEXT, _STROM_DATE TEXT -->
<!-- zdroj 3.40.0: app:ed9c045b src/ged-parser.ts TYPED_EVEN_TYPES (military, exhumation), typedEvenLabel (labelKey NFD bez diakritiky, en/cs/de/pl nebo id typu), src/ged-exporter.ts (EVEN + TYPE), src/version.ts (v32 bez zvýšení verze dat) · app:7fa27502 src/ged-parser.ts bareExhumation (customLabel === tagValue) · src/__tests__/exhumation.test.ts · CHANGELOG.cs.md 3.40.0 „Exhumace“ · dirigent:spec/196 K5.1, prace/1220-app-196-opravy -->
<!-- zdroj: 3.33.0: app:35ac39dd src/ged-exporter.ts FAMS v marriageOrder (standIns last, bez podmínky backTo), STROM_FAMS_ORDER_TAG (manual a 2+ sňatky v souboru) · src/ged-parser.ts řazení svazků podle FAMS (bez FAMS za nimi), značka jen stromResearch || stromApp · spec 152 -->
<!-- zdroj: app:src/ged-exporter.ts:506 STROM_SEX_U_LINE, :508 exportToGedcom, :680 TYPE married · app:src/ged-parser.ts:2174 _STROM_VERIFIED/_STROM_READ, :2324 výzkumné bloky, :2574 _DRAFT, :2654 _STROM_STATUS, :1914 _STROM_PLACE · app:src/research-link.ts:2936 researchHeaderLines · 3.27.0: app:c3278633 src/ged-exporter.ts sourceFields (false pro výzkum bez sources.fields, nikdy u backTo), src/ged-parser.ts placeFields (s _STROM_* platí pole) · 3.28.0: app:80c2ffb9 src/ged-shares.ts (_STROM_SHARE + _ROLE/ROLE, _STROM_ROLE + _STROM_AT + 4 TYPE, LINK_REJECTED_TAG _STROM_NOT_LINK), src/ged-exporter.ts (_STROM_SHARE jen s ≥ 2 kopiemi v souboru), strings.ts exportHelp sharedEvents · 3.29.0: app:e361220d, d32eedf1 src/ged-exporter.ts citationMain, citationFileOrder, pushCitations (markMain, ≥ 2 citace, level ≥ 2), 1 DATA / 2 EVEN · ZADANI_VYZKUM_hlavni-citace.md Implementace aplikace (V8) · 3.31.0: app:2e68d373 src/ged-parser.ts _STROM_DERIVED pod _STROM_IMAGE, src/ged-exporter.ts 2 _STROM_DERIVED Y -->

<a id="A2.8"></a>
## A2.8 Repeated import and merging

Each import as a new tree creates a new tree; the old trees do not change. **Merge with existing** pairs the people
from the file with the people of the current tree and saves the result as yet another new tree
([A8](A8-merging-trees.md)).

- **Limits:** a repeated import of the research's file into the research's tree is covered by
  [S1](S1-connecting-app-and-research.md).
- **Controls:** **Import → Import GEDCOM → Import as a new tree** or **Merge with existing**.
- **Since:** app 1.0.0
- **From app 3.26.0:** a family tree of the same program loaded again is also paired by program ID (reason **Same ID
  in the file**); a match of 50–79 is only offered ([S6.7](S6-tree-from-another-program.md#S6.7)).

<!-- zdroj: app:src/merge/ui.ts:1447 TreeManager.createTree · strings.ts treeManager.importAsNewTree, importDialog.mergeExisting -->
