<a id="A7"></a>
# A7 Book, pages and export

What the Strom app puts out of the tree (the family book, pages, files for the family and for other programs). The
protection of living people in all outputs is described in [S11](S11-protecting-living-people.md). Describes the
app 3.21.2; changes from a newer version carry its number.

| Output | What it is |
|---|---|
| **Family book** | a book to read from the start, to print on A4 or save as HTML ([A7.4](#A7.4)) |
| **Family pages**, **Tree pages** | a linked set of pages of family lines, families and people ([A7.5](#A7.5)) |
| **Person page** | the whole life of one person, to view, print and save as HTML ([A7.6](#A7.6)) |
| **App with data (HTML)** | a standalone file with the app and the tree ([A7.7](#A7.7)) |
| **Send to a relative** | one file by e-mail to open, complete and send back ([A7.10](#A7.10), protection [S11.4](S11-protecting-living-people.md#S11.4)) |
| **Poster** | the current view as SVG, PNG or a multi-page PDF ([S11.4](S11-protecting-living-people.md#S11.4)) |
| **Give a family tree** | a ZIP package with the family tree of one person or a couple: cover letter, app, pages, book, fan, GEDCOM ([A7.9](#A7.9)) |
| **Data backup (JSON)**, **GEDCOM**, **Person table (CSV)** | data for restoring and for other programs ([A2](A2-loading-a-family-tree.md)); the backup is an output for oneself ([S11.5](S11-protecting-living-people.md#S11.5)); custom columns, filter and sort: the export from the Table view ([A6.7.9](A6-views.md#A6.7.9)) |

- The backup and the app with data can be encrypted with a password (**Encrypt with a password**); GEDCOM cannot.
  Encryption works only at a secure address: over https, on `localhost` or `127.0.0.1` and in a file opened from the
  disk; not at an `http://` address in a network, and the password dialog says so ([A1.1](A1-the-app-in-brief.md#A1.1)).

<!-- zdroj: app:strings.ts importExport.app, importExport.share, importExport.poster, importExport.book, importExport.backup, importExport.gedcom, importExport.csv · src/ui/import-export.ts (exportTargetTreeJSON, exportTargetTreeApp s heslem; GEDCOM bez hesla) · šifrování jen na zabezpečené adrese: src/crypto.ts isCryptoAvailable, src/crypto-errors.ts resetPasswordError, strings.ts encryptToggle, insecureContext, commit 266d6a76, dirigent:prace/1110-app-github-11-13 -->

<a id="A7.1"></a>
## A7.1 Who is a living person

No longer valid from app 3.33.0, replaced by [S11.1](S11-protecting-living-people.md#S11.1): one rule for all
outputs of the app and the research.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson · dirigent:spec/151 K1.1 -->

<a id="A7.2"></a>
## A7.2 Privacy of living people

No longer valid from app 3.33.0, replaced by [S11.2](S11-protecting-living-people.md#S11.2) (protection modes)
and [S11.4](S11-protecting-living-people.md#S11.4) (outputs going out).

<!-- zdroj: app:61f9b492, fe52bfb2 src/privacy.ts PRIVACY_ORDER, applyOutputPrivacy · dirigent:spec/151 K1.2, K1.4 -->

<a id="A7.2.1"></a>
### A7.2.1 Default privacy by output

No longer valid from app 3.33.0, replaced by [S11.3](S11-protecting-living-people.md#S11.3): one default mode from
Settings for all outputs going out.

<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy · dirigent:spec/151 K1.3 -->

<a id="A7.3"></a>
## A7.3 Content of the file

In the export, next to privacy, the **Content** is chosen: what is saved into the file.

| Preset | Photos | Attachments and source clippings | Notes | Sources and citations |
|---|---|---|---|---|
| **Complete archive** | yes | yes | yes | yes |
| **Small file to send** | no | no | yes | yes |
| **Bare skeleton** | no | no | no | no |

- **Limits:** the structure of the tree and the names always stay. The research's workshop (queue, tasks, drafts of
  stories) never goes into an export. The privacy option can leave out sources and attachments even with Complete
  archive ([S11.2](S11-protecting-living-people.md#S11.2)).
- **From app 3.30.0:** the choice **What to export** has besides **Whole tree** and **Current view only** also
  **List of people**: the JSON backup and GEDCOM with only the people of the list ([A11.9](A11-lists-of-people.md#A11.9)).
- **From app 3.33.0:** **What to export** also has **Person’s family tree…** ([A7.9.6](#A7.9.6)). **Current view
  only** and Person’s family tree work in all export formats: **Send to a relative**, **App with data (HTML)**,
  **Data backup (JSON)**, **Poster**, **Family book**, **Linked pages**, **GEDCOM** and **Person table (CSV)**;
  before only the JSON backup and the poster. The output of the view opens on the person in focus. Only **Link to a
  file…** stays with the whole tree.
- **From app 3.30.0:** **Photos** also include the originals of portraits and the couples' photos. Without photos
  these disappear too, also when attachments are exported; without attachments, portraits stay without the link to
  the original ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **From app 3.33.0:** the protection leaves out only sources cited only by living people and the attachments of
  living people and their unions; the sources, citations and attachments of the deceased stay in all formats
  ([S11.2](S11-protecting-living-people.md#S11.2)). The block **Protecting living people** starts with the default
  mode from Settings, the JSON backup with Full details ([S11.3](S11-protecting-living-people.md#S11.3),
  [S11.5](S11-protecting-living-people.md#S11.5)).
- **An app newer than 3.41.0:** the file carries also the source images that are only in the research, when the research
  is running; so do the book ([A7.4](#A7.4)), the family pages ([A7.5](#A7.5)), a person's saved page ([A7.6](#A7.6))
  and the saved HTML ([A7.7](#A7.7)). How many are missing is told by the window
  ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **From app 3.36.0:** **List of people** in **What to export** also goes to **Send to a relative**, **App with data
  (HTML)**, **Poster**, **Family book**, **Linked pages** and **Person table (CSV)**, as **Current view only**: the
  output has the people of the list and protects the living the same way
  ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Since:** app 2.4.0

<!-- zdroj: app:src/privacy.ts CONTENT_PRESETS, stripResearchWork · strings.ts privacy.contentLabel, privacy.presetComplete, privacy.presetSmall, privacy.presetSkeleton, privacy.dropsSourcesContent · 3.30.0: app:33fa6cd4 src/ui/import-export.ts scope 'list', strings.ts exportMenu.scopeLabel, scopeWhole, scopeView, scopeList · 3.33.0: app:index.html data-view-ok, data-person-ok (všechny volby kromě Propojit se souborem), src/ui/import-export.ts exportScoped (pohled: defaultPersonId = fokus), commit 6408f8f9, strings.ts exportMenu.scopePerson, familyPages.exportPages · 3.33.0: app:fe52bfb2 src/privacy.ts applyOutputPrivacy (keepDeceasedSources), src/ui/encryption-ui.ts exportPresetPrivacy -->
<!-- zdroj 3.36.0: app:8b732804 src/ui/encryption-ui.ts (rozsah list pro send, app, poster, book, pages, csv) · strings.ts export scope list · dirigent:spec/166 N10 -->

<a id="A7.4"></a>
## A7.4 Family book

The family book is a book to read from the start: a family tree, families by generations, stories and sources.

- **What goes in the book:** **Whole tree** · **Family lines** (one or more) · **Ancestors of a person** ·
  **Descendants of a person** (the choice of people [A7.4.1](#A7.4.1)).
- **Parts of the book** in this order: **Contents**, **Family line tree**, **Families** (always), **Stories**, **Life
  chart and timeline**, **The times (history)**, **Sources**, **Record clippings and photos**, **Other families**,
  **Person index**.
- A part without content is left out and the dialog says why: Stories needs stories, the chart a level of detail
  other than brief, The times history, Sources cited sources, Clippings a photo or a clipping. Other families are only
  in the book of the whole tree.
- **Preset:** **For the family** (all parts, the usual level of detail, without notes and data for researchers) ·
  **For researchers** (full detail, notes, data for researchers: state of evidence and conflicts,
  [R3.8](R3-verification-and-citation.md#R3.8)) · **Custom**. The default is Whole tree, For the family, the
  protection from Settings ([S11.3](S11-protecting-living-people.md#S11.3)) and the language of the app.
- The **Title** is made from the choice (the tree's name, the family line, Ancestors: name, Descendants: name) and can
  be rewritten.
- **Book language** changes headings and labels; data from the tree are not translated.
- The options are remembered for each tree.
- **Controls:** export **Family book**; the book window: printing on A4 and **Save as HTML**.
- **Since:** app 3.19.0; the preset Custom app 3.21.0
- **From app 3.30.0:** the part **Record clippings and photos** also puts the couple's photo into the family's chapter,
  above the couple's events; a tree whose only pictures are couples' photos offers that part
  ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **From app 3.33.0:** the choice **House** (a book about one house), the part **Houses** and the **Index of houses**
  ([S10.10](S10-houses.md#S10.10)); in the part **Houses** the story of the house (a draft too, without the tag),
  the pictures of the house and the town and, with the switch **House locations and maps**, a cut of the map
  ([S10.14.2](S10-houses.md#S10.14.2), [S10.7.1](S10-houses.md#S10.7.1), [S10.3.4](S10-houses.md#S10.3.4)). In
  **Parts of the book** the part **Houses** has the switch **Stories of houses with living people** (on by default);
  off, it leaves out a story in which a living person appears. It is offered only when the book has such a story.
- **From app 3.33.0:** the protection of living people is the block **Protecting living people**
  ([S11.2](S11-protecting-living-people.md#S11.2)). A tree without a remembered choice starts with the default mode
  from Settings, otherwise "last used for this tree"; the book shares the choice with the linked pages
  ([S11.3](S11-protecting-living-people.md#S11.3)). The living are counted in the whole tree; the cover of a
  protected book says "Details of living people are shortened." The switch **House locations and maps** is prefilled
  from Settings ([S10.3.4](S10-houses.md#S10.3.4)).
- **From app 3.36.0:**
  - **What goes in the book** also offers **Family of a person** and **List of people** ([A7.4.1](#A7.4.1));
  - after **Record clippings and photos** there is the part **Materials**, switched on by default: the person's own
    images in a grid of three (kind, caption, year; a tile is never split over two pages) and PDF documents by name,
    in the person's chapter at every detail. They are the same files as in the person page's gallery; a protected
    living person has none. Without images and documents the part is not offered: "The selection’s people have no
    images or documents.";
  - a person in the book has the history during the life ([A6.3.8](A6-views.md#A6.3.8)) and the same facts as on the
    person page ([A7.4.2](#A7.4.2)).
- **From app 3.37.0:** the switch **Fact reliability** (“A mark at each fact saying who stands behind it; the key in
  the introduction. Default from Settings.”) stands with **Notes on people** and **Researcher data** in the row
  **Reliability, notes and research data**. **For family** takes it from Settings, **For researchers** switches it
  on; the backing state at a fact is now a mark. **Researcher data** are the conflicts and the section **For
  researchers** of the person page. A book with reliability has the sheet **How to read this book** after the
  **Contents** ([S7.11](S7-reliability-and-verification.md#S7.11),
  [S7.11.1](S7-reliability-and-verification.md#S7.11.1)).
- **From app 3.37.0:** the part **Ancestor fan** right after the **Family line tree**: a page with a half fan of one
  person's ancestors, off by default ([A7.4.3](#A7.4.3)).

<!-- zdroj 3.37.0: app:141fe900 src/book-options.ts reliability, applyBookPreset, bookPresetOf, src/book-memory.ts, src/ui/book-ui.ts · strings.ts book.dlg.reliability, reliabilityHint, research, researchHint, notesRow, notesSummary · dirigent:spec/167 §3 -->

<!-- zdroj 3.36.0: app:5e23f5d3 src/book-options.ts (část materials, výchozí zapnutá), src/book-blocks.ts (mřížka po třech, PDF jménem, každá podrobnost, ne chráněná žijící) · strings.ts book.parts.materials, book.unavailable.materials · app:59891c98 · dirigent:spec/166 C33 -->
<!-- zdroj: app:src/book-options.ts (části, předvolby, výchozí :55) · strings.ts book.dlg.kind, book.dlg.parts, book.dlg.preset, book.dlg.lang, book.parts, book.unavailable · CHANGELOG.cs.md 3.19.0, 3.21.0 · 3.33.0 vyprávění o domě: app:28099151 src/book.ts houseStoryForOutput, src/book-houses.ts (bez štítku), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving, src/ui/book-ui.ts book-house-stories, strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · ochrana: app:355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), strings.ts book.coverProtected · přepínač: app:51223455 src/ui/book-ui.ts:485, :1264 houseMaps, strings.ts outputHouseLocation.housesSwitch -->

<a id="A7.4.1"></a>
### A7.4.1 Choice of people for the book and the pages

| Choice | People | Order |
|---|---|---|
| Whole tree | all people | by birth |
| Family lines | members of the family lines with their families, and the members' wives and husbands | a chapter for each family line |
| Ancestors of a person | ancestors up to the chosen number of generations and the unions the members come from | generation by generation, father before mother |
| Descendants of a person | descendants up to the chosen number of generations through sons and daughters, with partners and all unions | by birth |
| Selected people (pages only) | only the selected people; a family only when both partners are selected | – |
| Family of a person (from app 3.36.0) | the person and the relatives of the person's circle of kinship | families by marriages, the others in **Other people** |
| List of people (from app 3.36.0) | the people of a saved list | families by marriages, the others in **Other people** |

- **Limits:** the line of ancestors and descendants is carried by biological and adoptive parents. A step-parent and
  a foster parent do not carry the line. The father means the male parent, biological before adoptive.
- **Since:** app 3.19.0; Selected people app 3.21.0
- **From app 3.33.0:** the choice **Person’s family tree** (ancestors and their families) in the book and the pages:
  the people of the chosen person's gift cut with the choice **Families of the ancestors up to** ([A7.9.1](#A7.9.1));
  the family chapters run by generation from the oldest ancestors. The book's title is “Family tree of name”. A child
  outside the cut may also be named in a chapter's family.
- **From app 3.36.0:** the choice **Family of a person** (the closest relatives, circle by circle) and **List of
  people** (the people of a saved list) in the book and in the pages:
  - **Family of a person** has the person and the circle − / + as the window's selection
    ([A6.6.5](A6-views.md#A6.6.5)); own axes from the window's selection step to the nearest circle. The book's title
    is "Family of name";
  - **List of people** offers the tree's lists that have someone, with the number of people; only in a tree with a
    list of people. A deleted or emptied list returns the choice to the whole tree. The book's title is the list's
    name;
  - the title does not name a person the book protects;
  - in a book of a list, of a person's family or of selected people every selected person has a place: whoever no
    family chapter describes (neither as a partner nor as a child) is in the chapter **Other people** after the
    chapters (contents, side contents, index, estimate and pages). The title page and the estimate count the selected
    people, as the dialog does;
  - pages from a list, a selection or a person's family give no page to a protected living person and the
    introduction says so ([S11.2](S11-protecting-living-people.md#S11.2)).

<!-- zdroj: app:src/lineage.ts selection, :279 isDescentLink · strings.ts book.dlg.kind, book.dlg.kindHint · 3.33.0: app:src/book-model.ts kind 'gift' (giftCutIds, giftLevels: generace od nejstarších), src/book-options.ts titleGift, src/ui/book-ui.ts giftDepth, commity 6408f8f9, 040aaaaf · dirigent:prace/1126-app-093-darovat-rodokmen (B5: kniha jmenuje i dítě mimo výřez) -->
<!-- zdroj 3.36.0: app:59891c98 src/book-options.ts KINDS (family, list), src/book-model.ts, src/ui/book-ui.ts (kruh − / +, vlastní osy → nejbližší kruh, seznamy s osobami, prázdný seznam → celý strom, název), src/family-pages.ts · app:3a173213 src/book.ts (Další osoby, počty) · app:dd03f315 src/family-pages.ts (selLivingNote) · strings.ts book.dlg.kind.family, book.dlg.kind.list, book.dlg.kindHint, book.titleFamily, book.otherPersons, familyPages.selLivingNote · dirigent:spec/166 O7, C29, A1 -->

<a id="A7.4.2"></a>
### A7.4.2 The person and the family in the book, the pages and the gift

The family book, the family pages and the gift's pages and book say about a person and a family the same as the
person page ([A7.6](#A7.6)). A family on the pages is like the family's chapter in the book.

- **Other forms of the name** (another spelling, a nickname, the name after the farm) stand under the name:
  "also Jan, Johann".
- **History during the life** of the person ([A6.3.8](A6-views.md#A6.3.8)): in the book the part **The times
  (history)**, on every person page of the family pages and in the gift the group **History**; a person whose parents
  have no place with a year either has only the sentence under the timeline.
- **The person's timeline** in the book also has the taking part in another's event (godparent, witness,
  [A10.5](A10-shared-events.md#A10.5)), as the person page, also among the main rows. At the detail **Normal** censuses,
  military service, naturalization and every event shared with others stay; the census, the service and the
  naturalization are also among the person's facts as a residence (place and year), except what the line **Family
  together** says.
- **Family:**
  - a child that is not the couple's own child says how: "adopted", "stepchild of Jan Horák", "foster child";
  - the marriage shows the union's note, a partner's death its cause;
  - the couple's photo stands under the partners with its kind and date;
  - the line **Family together** carries the event's note. A household's census is under **Family together** in the
    family that makes up most of the household, even when not everyone is in it; a person outside the family is
    named in full. The partners' timelines do not have it;
  - the families of a line, a selection and a member and the partners go in the order of the marriages
    ([A6.1.7](A6-views.md#A6.1.7));
  - a union without a marriage is a relationship: the book's marriages and **Other families** have ⚯ for it, not
    rings. From app 3.37.0 a relationship on the family pages and in the book begins in words ("relationship began
    1852"), not with the sign ⚯, which in small print read as "oo".
- **Sources:** a fact's main citation has ★ and the reliability as on the person page
  ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)); the family pages and the gift's pages take the ★ over.
- **Dates:** a year that is not certain stays written with its uncertainty: "~1798", "<1798", ">1919", a range
  "1850–1855" (years of life, marriages, occupations, residences, the tree's header, a line's generations "born
  ~1798", the charts' bars, the rows of a family line's timeline, **Other families**, the index and the map of places,
  the gift's cover). A whole date is in words in the output's language ("12 March 1860", "about 1880"). The age at a
  death with an uncertain date is "about 62", or none.
- **From app 3.37.0:** a person's occupations and residences in the book go by date, not by the order of entry:
  "farmhand (1778), weaver (1790), cottager (1797)"; those without a date at the end.
- **Names** by **Surname display** and **Show titles** ([A4.6](A4-surnames-and-families.md#A4.6)).
- **Limits:** a protected living person has none of this (forms of the name, the child's relation, notes, the couple's
  photo, materials, history) ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Controls:** the book dialog (**Parts of the book**, detail **Brief** · **Normal** · **All**); the pages dialog,
  row **Person pages**; the gift's **Book settings…** and **Pages settings…** ([A7.9.3](#A7.9.3)).
- **Since:** app 3.36.0

<!-- zdroj: app:cc5dbd22 src/book-blocks.ts:608–611 (book-aka), src/family-pages-html.ts:1100, src/person-page.ts:1500 · strings.ts personPage.alsoKnown · app:3b9f2791, d45046d1 (dějiny, historyNoPlace) · app:4bc0a758 src/book-blocks.ts (kmotr, svědek v ose osoby) · app:592ef990 (Běžně: sčítání, vojsko, naturalizace, sdílené) · app:fe968c07 (vztah dítěte, poznámka sňatku, příčina úmrtí, fotka svazku, Rodina spolu s poznámkou) · app:ceab1338 (sčítání pod Rodina spolu v rodině většiny) · app:f08db634 · app:ca7b442f (⚯ ve sňatcích a Další rodiny) · 3.37.0: app:8ce89328 strings.ts unionStart „začátek vztahu“ · app:57f056f5, 9d1067f8 (★ hlavní citace) · app:94e9ca05, b69a0ca9, c638b6a2 src/dates.ts shownYear, lifeYears, formatFlexDate · strings.ts familyPages.familyTogether, card.ageAbout · dirigent:spec/166 C19, C21, C25, C26, B-N1–B-N5, N1, O3, X2 -->
<!-- zdroj 3.37.0 (pořadí): app:e1f7574b src/book-blocks.ts (povolání a bydliště podle data, bez data na konci), src/person-page.ts (povolání) · src/__tests__/book-occupations-order.test.ts, person-page.test.ts · dirigent:tiket K068 (b), spec/176 -->

<a id="A7.4.3"></a>
### A7.4.3 The ancestor fan in the book and on the family pages

The family book can have a page with a half fan of one person's ancestors. The family pages have the fan above the
table of the page **Ancestors of a person**.

- **The book:**
  - the part **Ancestor fan** is in the **Parts of the book** right after the **Family line tree**; it is off by
    default and the presets do not change it. **Generations:** 4–6, 5 by default ("Half fan on an A4 landscape
    page."); with 6 the outer ring has names only;
  - the person in the centre: the book's main person (**Ancestors of a person**, **Descendants of a person**,
    **Person’s family tree**, **Family of a person**); the other books have the choice **Person in the centre:**, by
    default the person in focus. A house book has no fan ("A house book has no fan: a house has no one person in the
    centre."). A person without known parents: "… has no known parents; the fan is not printed.";
  - the page **Ancestor fan – name** stands after the **Contents** and the sheet **How to read this book**, before the
    first chapter, with its own entry in the contents; it is printed on its own A4 landscape page, the type at least
    6 points. The page estimate counts it;
  - colours always by family line with the legend of the lines, the style and the ancestor numbers from the fan's
    default look in Settings ([A6.4.3](A6-views.md#A6.4.3)); name and years, without portraits;
  - the fan shows all known ancestors of the tree, also those without a chapter in the book. In the book window
    a sector with a chapter opens the chapter ("Tapping an ancestor opens their chapter."), the frame has the zoom
    ＋ − ⛶; the print has no links.
- **The family pages:** the page **Ancestors of a person** has the fan above the table from 3 generations. There are
  as many rings as the page's generations and known ancestors, at most 10; with the choice of all generations in
  a tree deeper than 10 the sentence "The fan shows at most 10 generations; the rest are in the table below." (also
  in print). A sector leads to the ancestor's page; the zoom ＋ − ⛶.
- **Limits:** the protection of the living as in the rest of the output
  ([S11.2](S11-protecting-living-people.md#S11.2)): a protected living person has the same name in the sector as in
  the text (**Initials + birth year** initials, **Surname only** and **Hide names** "Living person"); **Leave out the
  living** leaves their sectors empty (a living person in the centre without a name in the title); the row with the
  counts counts only what is seen.
- **Controls:** the book dialog: **Parts of the book** → **Ancestor fan**, **Generations:**, **Person in the
  centre:**; the gift: **Book settings…** ([A7.9.3](#A7.9.3)); the family pages: the page **Ancestors of a person**
- **Since:** app 3.37.0

<!-- zdroj: app:45b976a7, 3a879886, 10a33a96, ce887c72, 567256c0, 27fa5d5c, 009b2ab8, c126625a src/book-options.ts:36 BOOK_PART_KEYS (fan za tree), :45 OPTIONAL_PARTS, :51 fan vždy vypnutý, :54 generace 4–6 výchozí 5, :304 bookFanCenter (hlavní osoba, fanCenter, focusId), :332 dům bez vějíře · src/book.ts (stránka za Obsahem a Jak číst knihu, #book-fan, @page fan, písmo ≥ 6 pt, odhad +1) · src/family-pages-html.ts:558–640 ancestorsFanFor (FAN_MIN_GENERATIONS 3, FAN_MAX_GENERATIONS 10, rings = min(hloubka, 10, nejhlubší), capped, omitFanData, Žijící osoba), src/fan-chart.ts:54–55 · strings.ts book.parts.fan, book.fanTitle, fanTap, fanNoParents, fanNoParentsTree, book.unavailable.fanHouse, book.dlg.fanCenter, fanGens, fanHint, fanHint6, familyPages.ancFanCap · CHANGELOG.cs.md 3.37.0 „Vějíř předků v rodinné knize“ · dirigent:spec/169 §1–§7, ZADANI_DEV_vejir-v-knize -->

<a id="A7.5"></a>
## A7.5 Family pages and tree pages

The pages are a linked set of pages: the family line, families and people with links between them and with indexes
of people, families, surnames and towns.

- **Family pages:** one or more family lines ([A4](A4-surnames-and-families.md)).
- **Tree pages:** **Pages for the whole tree** (all family lines and Other families), **Selected people**, the
  ancestors of a person with a chosen number of generations.
- Privacy of living people and sources as in [S11.2](S11-protecting-living-people.md#S11.2); default from Settings
  ([S11.3](S11-protecting-living-people.md#S11.3)).
- A protected living person has no page of their own and no link; in the index they are under the protected name.
- **Since:** Family pages app 3.20.0; Tree pages app 3.21.0
- **From app 3.33.0:** the option **Houses**: houses with history, the index of houses and a page for each house
  ([S10.10](S10-houses.md#S10.10)), at a house also the story (a draft too, without the tag), the pictures of the
  house and the town and a cut of the map with its location ([S10.14.2](S10-houses.md#S10.14.2),
  [S10.7.1](S10-houses.md#S10.7.1), [S10.3.4](S10-houses.md#S10.3.4)). At the option **Houses** there is the switch
  **Stories of houses with living people** (on by default); off, it leaves out a story in which a living person
  appears. It is offered only when the house pages have such a story. A draft story of a person or a couple is in the
  pages without the tag **Draft** ([A7.8](#A7.8)).
- **From app 3.33.0:** the protection of living people as in the book ([A7.4](#A7.4)): the block **Protecting living
  people**, the choice shared with the book, otherwise the default from Settings; with Full details the dialog warns
  that the pages will carry details of living people. The **Family pages** window in the app has the choice in the
  bar **Protection: {mode} ▾**; the window and its print follow it and it is not written back
  ([S11.4](S11-protecting-living-people.md#S11.4)). The switch **House locations and maps** is prefilled from
  Settings ([S10.3.4](S10-houses.md#S10.3.4)).
- **From app 3.36.0:** pages can also be made from **Family of a person** and from **List of people**
  ([A7.4.1](#A7.4.1)). Every person page has the history during the life ([A6.3.8](A6-views.md#A6.3.8)) when the group
  **History** is switched on in the row **Person pages**; before, it belonged to the researchers' section. The person
  and the family have the same facts as in the book ([A7.4.2](#A7.4.2)).
- **From app 3.37.0:** **Person pages** have the group **Fact reliability** (remembered, default from Settings): a mark
  at the facts on the person pages, the legend **What the marks mean** on the introduction (“A mark stands at the
  facts on the person pages. It says who stands behind the value.”) and a link to it in the footer of the person
  pages. The window **Family pages** in the app follows the person card setting
  ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **From app 3.37.0:** the page **Ancestors of a person** has the ancestor fan above the table ([A7.4.3](#A7.4.3)).

- **An app newer than 3.41.0:** the choice **Also private pictures** is remembered for the tree.

<!-- zdroj 3.36.0: app:3b9f2791 src/family-pages.ts (výzkumné dějiny ke každé stránce osoby, skupina history, ne vázané na research) · app:59891c98 src/ui/family-pages-ui.ts · strings.ts familyPages.groupsRow, familyPages.groups.history · dirigent:spec/166 N1, O7 -->
<!-- zdroj: app:src/family-pages.ts · strings.ts familyPages.menuItem, familyPages.treePages, familyPages.treePagesAction, familyPages.indexTitle · spec 026 · CHANGELOG.cs.md 3.20.0, 3.21.0 · 3.33.0 vyprávění: app:28099151 src/family-pages.ts houseStoriesLiving, src/family-pages-html.ts setStoryHouses, coupleChapterHtml bez draftTag, src/house-page.ts storyLiving, src/ui/book-ui.ts syncPages book-house-stories, src/book-memory.ts PagesChoices.houseStoriesLiving · chráněná osoba bez stránky: src/family-pages.ts isProtectedPerson · 3.33.0 ochrana: app:355a550d src/ui/book-ui.ts, src/ui/family-pages-ui.ts windowPagesPrivacyPreset, setWindowPagesMode, strings.ts familyPages.privacyWarn, privacy.compactPrefix · 0ad8f5e9 windowPrintFooterCss · přepínač: app:51223455 -->

<a id="A7.5.1"></a>
### A7.5.1 History on the timeline of a line

The timeline of a line (**Timeline of the line →** on a line's page) shows the history in the line's places with the
symbol of its kind.

- **History of a country or region** is vertical bands across the chart. Their symbols have a row of their own at the top,
  **History**.
- **Symbols close to each other** are joined into one round mark with their number; pointing at it lists the events.
- **Local history** (**Local history**, **From research sources**) of a place that has its own row in the chart is a
  symbol on the place's row in the colour of its origin. A place without a row has a vertical band like the history of
  a country.
- **The list:** a history row has the kind's symbol in the colour of its origin. After the text comes the place; for
  the history of a country or region its name, only when the line's history comes from at least two countries or
  regions.
- **Kinds of history:** a second row of chips under **Kinds of events**: **All** and the kinds of history on the page,
  each with its symbol. The chosen kinds keep only their rows, bands and symbols. The row is there only with at least
  two kinds and only with the page's script; with the chip **History** off it is gone.
- The chip **History** in **Kinds of events** has the symbol of the kind "other".
- **Controls:** family pages: **Timeline of the line →**, the chips **Kinds of events** and **Kinds of history**
- **Since:** app 3.31.0
- **From app 3.36.0:** the history is from the places and years where the line's members and their wives and husbands
  lived, by the rule of a person's history ([A6.3.8](A6-views.md#A6.3.8)), without the parents' places; each event
  once. Before, the history of every place of the line over the line's whole period. A protected person does not
  count. An event of a country or a region of the kind "other" is not on the line's timeline.

<!-- zdroj 3.36.0: app:1a84d85b src/rod-timeline.ts buildRodTimeline (členové a manželé bez ochrany přes computeTimelineHistory, livedSpan; region kind other vynechán) · dirigent:spec/166 N8 -->
<!-- zdroj: app:6caa471e src/family-pages-html.ts tlSymHtml, tlScopeClass, onRow (scope ≠ region a obec s řádkem → symbol na řádku, jinak pruh se symbolem sp-tl-bandsym), histChips (rodTimelineHistKinds > 1, js-only, Vše + druhy), řádek seznamu (symbol, place ?? region), čip hist se symbolem other, skript data-hk-off · src/rod-timeline.ts RodTimelineHistory scope, region (jen při ≥ 2 regionech), rodTimelineHistKinds · src/family-pages-css.ts (skrytí s vypnutými Dějinami) · strings.ts familyPages.tlLink, tlKindsLabel, tlKinds.hist, tlHistNote, tlHistKindsLabel, history.filterAll · dirigent:spec/121 „Časová osa rodu stejně jako hlavní osa“, Rozhodnutí 20. 11. (místní na řádku obce) -->

<a id="A7.6"></a>
## A7.6 Person page

The **Person page** shows the whole life of one person: dates in words, the family as a small family tree, stories,
the places of the life on a map, a life axis with history, clippings from registers and sources, and the section
**For researchers**.

- **Save as HTML** creates one self-contained file that opens offline in any browser. Groups of content and the
  privacy of living people can be chosen ([S11.3](S11-protecting-living-people.md#S11.3)); the choice is remembered.
- **From app 3.28.0:** in the app's window **◎ Ancestors' path on the map ›** leads to the person's ancestors' path
  in Migration over time ([A6.5.4](A6-views.md#A6.5.4)). A saved page does not have it. It stands in the section
  **Places of life**; a person with at most one place of their own who has ancestors on the map has it on its own row
  where the section would be.
- **From app 3.30.0:** the gallery **Images and documents** starts with the photo of each of the person's unions
  (“{A} and {B} · couple’s photo”). The enlarged portrait with an original has the switch **Portrait** | **Whole
  photo**, a saved page the link **Whole photo** when the file carries that photo. ⋯ **More actions** offers **Edit
  portrait crop** ([A12.3](A12-portrait-and-couple-photo.md#A12.3), [A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **From app 3.33.0:** a story from the research not yet approved has the tag **Draft** only in the person page in the
  app's window. A saved page gives it the same way as an approved story, without the tag; so too a couple's story and
  its link ([A7.8](#A7.8)).
- **From app 3.33.0:** the person page's window has in the bar before **Print** the choice **Protection: {mode} ▾**
  (on a phone the first item of **⋯**), only when there are living people on the page. It starts with the choice of
  saving the person page, otherwise with the default from Settings; the window and the print follow it. The print of
  a protected page has "protected: {mode}" in the footer. **Save as HTML** has the block **Protecting living people**
  after the file name and the line "Applies to living people only: …"; without living people it starts with Full
  details ([S11.4](S11-protecting-living-people.md#S11.4)).
- **From app 3.36.0:** the tree remembers the person page's protection only when the page had living people; the
  window and the saving start with this choice next time. The mode from Settings is not remembered, and a stricter
  mode set in Settings after the choice wins; Initials app 3.35.0 wrote without a choice do not override stricter
  Settings ([S11.3](S11-protecting-living-people.md#S11.3)). The texts of the research's hypotheses on the page
  (title, note) name the living as the page does, except Full details.
- **From app 3.33.0:** in view mode the page opens by the button **Person page** in the reading detail of the person
  and has no editing, research actions or person check; saving and printing stay
  ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **From app 3.35.0:** a person with children has on the person page a two-way fan with at most 3 generations of
  descendants, the section **Ancestors and descendants** ("5 generations of ancestors · 3 generations of descendants ·
  63 people"). The default colours are by lines when the fan shows at least two lines, otherwise by sex; the legend of
  the lines stands under it. The switches **Fan shape** (**Ancestors** · **Two-way**) and of the colours (**Family
  lines**, only with at least two family lines · **Sex** · **Lines**) are remembered by the device; the saved page and
  the print draw the chosen fan without the switches. The saved page and the fan in the gift have the same default
  colours. Tapping a person in the fan shows a menu with their page ([A6.4](A6-views.md#A6.4)).
- **From app 3.36.0:** rows of the section **Life timeline** about other people say their relation to the person ("Son
  … born", "Married — wife …") and same names are told apart by the year of birth; the same in the saved page, family
  pages and the book ([A6.3.7](A6-views.md#A6.3.7)). In the app's window the **⋯** has **Family** at the top: the page
  closes and the person's family is selected in the view under it ([A6.6.5](A6-views.md#A6.6.5)).
- **From app 3.36.0:**
  - **Sources:** at a source that supports facts, a fact's main citation has ★ and the citation's reliability
    (**Original**, **Copy / index**, **Uncertain**), also in view mode and in the saved file
    ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)). In the app's window a fact with 2 or more citations has the button
    **☆ Mark as main** after **Open source ›**; marking is one **Undo** step with a message as in the source viewer.
    The family pages take the ★ over;
  - **History during the life** is the person's history ([A6.3.8](A6-views.md#A6.3.8)): history by the parents'
    places has "by the parents' places", a person whose parents have no place with a year either has only a sentence
    under the timeline; the history switch hides it too;
  - dates in words in the page's language ("12 March 1860", "about 1880"), as the family pages; years with
    uncertainty "~1880";
  - names by **Surname display** ([A4.6](A4-surnames-and-families.md#A4.6)), also the portrait's initials and the
    names on the map;
  - a union that never was a marriage is a relationship: the life chart has the mark "⚯ relationship began with Anna
    Vlková", in the legend "partnership" and "partners", the map says the relationship began, the chronology's
    segments are "Before the relationship" and "Since the relationship began";
  - the life chart has "after the separation" after the end of a union without a marriage, "after divorce" after a
    divorce; both without hatching. The hatching and "widowhood" in the legend are for widowhood only.
- **From app 3.37.0:**
  - the cards, labels and union captions of the family tree on the person page and the ancestor fan write the year
    as the other outputs do ("~1775–1840", "1802–1804 – <1850", "⚭ ~1888"), not in words ("about 1775 – 1840"); the
    fan in the app keeps the words;
  - widowhood is only after a marriage: after the death of a partner the person was not married to, the life chart
    has "after the partner’s death", without hatching;
  - occupations go by date, not by the order of entry; those without a date at the end. The book does the same, also
    for residences ([A7.4.2](#A7.4.2)).
- **From app 3.37.0:** a reliability mark stands at the name, birth, death, marriage and the events of the timeline,
  with the person's origin row and the legend **What the marks mean**; the window follows **Settings → Person card →
  Reliability at facts in the person card**. **Save as HTML** has the row **Fact reliability** (remembered for the
  tree, otherwise from Settings). The section **For researchers** has the group **How the facts are backed** instead
  of the certainty of the facts (“Backed by sources: 12 of 20 facts”)
  ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **From app 3.38.0:** the map of the **Places of life** groups nearby places into clusters by the fields of a grid:
  a cluster is a pill with a count, labelled by its biggest place and “area” (on a computer with the years); a long
  name is shortened at the end of a word and the labels fit inside the map's frame. A click on a marker or a cluster
  lists its places in a panel under the map (**Clear selection**, **Show in the list**), a second click clears the
  selection. For print and without JavaScript **Groups on the map** stands under the map (“Dolní Lhota area (3): 1, 2,
  5”). The same in the family pages and in saved files.
- **Controls:** the menu of a person's card, **Person page**; also from the fan; from app 3.35.0 also from the person
  editor, the first item of the ⋯ menu at the row **Family line** ([A4.2](A4-surnames-and-families.md#A4.2)).
- **Since:** app 3.18.0

<!-- zdroj: app:0984be37 src/person-page-map.ts (shluky po polích mřížky, pilulka s počtem, areaMore, panel výběru pickClear/pickShow, klíč keyTitle/keyItem), src/map-label-fit.ts, src/family-pages-html.ts · strings.ts personPage.map.* -->
<!-- zdroj 3.37.0: app:59769ebc, ffcd00aa src/person-page.ts (karty, čipy a štítky svazků, vějíř předků: krátký tvar roku), d28f9c9d (bereaved „po smrti partnera“, bez šrafy) · strings.ts personPage.chart.bereaved · CHANGELOG.cs.md 3.37.0 „Jednotné výstupy“ -->
<!-- zdroj 3.37.0: app:df3582fe src/person-page.ts (značky, řádek původu, legenda, research.certainty), src/ui/person-page-ui.ts:1541 reliability (getPersonPageExport, isOutputReliability) · strings.ts personPage.research.certainty, sourced, reliability.help · dirigent:spec/167 §2 -->

<!-- zdroj: app:5cdc90b1, d57576c1 src/person-page.ts (vějíř: linie při ≥ 2 liniích, jinak pohlaví; oboustranný s ≤ 3 generacemi potomků u osoby s dětmi; přepínač tvaru a barev pamatovaný zařízením, uložená stránka bez přepínače) · strings.ts personPage.ancestors.titleTwo, metaTwo, shapeLabel, tapHintTwo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: 3.36.0: app:61e88f95 src/ui/person-page-ui.ts:1658 (rememberOutputPrivacy jen s living), :1552 defaultOutputPrivacy('personPage') · src/output-privacy.ts rememberedOutputPrivacy (IMPLICIT_DEFAULT, chosen) · 8073b997 src/output-privacy-default.ts · 4f704057 src/person-page.ts (protectResearchRefs hypotéz) · dirigent:spec/151 N11, C2; spec/166 K1.4 -->
<!-- zdroj 3.36.0 B: app:57f056f5 src/person-page.ts (pp-src-main ★, qualityTag i v režimu prohlížení, cite-main jen v okně s ≥ 2 citacemi faktu), src/ui/person-page-ui.ts (cite-main, citeMainToast, jeden krok) · app:d45046d1 historyNoPlace · app:c638b6a2 formatFlexDate · app:8acad4e9 shownInitials, shownNameOrEmpty · app:ca7b442f src/person-page.ts (mk.partnership, legend.partnership, partners, segRel), src/person-page-map.ts · app:b0c1f4db (chart.separated, šrafa jen vdovství) · strings.ts sources.setMain, personPage.sources.open, personPage.chart.*, personPage.segRel, history.byParents · dirigent:spec/166 B-N5, C11, D7, C18, C20, X2 -->
<!-- zdroj 3.36.0: app:bec70eaa, 043aa3cf src/chronology-kin.ts (stránka osoby, rodinné stránky, kniha) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote) · dirigent:spec/164 §8, §12 -->
<!-- zdroj: app:src/person-page.ts · strings.ts personPage.save, fan.personPage · CHANGELOG.cs.md 3.18.0 · 3.28.0: app:src/person-page-map.ts pp-map-path (jen mode app), src/ui/person-page-ui.ts personPageMapPath, commit 34e82d43 · mapPathRowHtml (bez oddílu Místa života), commit caea192a · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged (c.app a links app), draftTag, coupleChapterHtml draftTag, coupleChapterLinkTip · app:43794e42 src/__tests__/couple-story-chapter.test.ts · app:d3e9cdfd e2e/person-page.spec.ts · ochrana: app:355a550d src/ui/person-page-ui.ts:718 (getPersonPageExport, jinak Nastavení), pv-compact, src/person-page.ts personPageExportPrivacy, strings.ts privacy.windowLine, personPage.privacyWho · 0ad8f5e9 windowPrintFooterCss · režim prohlížení: app:73ab67d1 src/person-page.ts ctx.browse, src/ui/person-read-ui.ts (Stránka osoby) -->

<a id="A7.7"></a>
## A7.7 Saved HTML (a standalone file)

**App with data (HTML)** saves the app and the tree into one file that opens in any browser without installation.
**Export as app** in **Export all trees** puts all trees into one file.

- Such a file has its own storage in the browser. It does **not synchronize** with the app on stromapp.info; changes
  are kept by **Save file** (downloads a copy) and are moved into the web app by an import (**From HTML file**).
- **Limits:** by default the file protects living people (Initials, [S11.3](S11-protecting-living-people.md#S11.3)).
- **Since:** app 1.0.0
- **From app 3.33.0:** the default mode comes from Settings, also for **Export as app** for all trees (before Full
  details). A protected file carries the mark ([S11.6](S11-protecting-living-people.md#S11.6)). A tree with a house
  with a location has the switch **House locations and maps**, prefilled from Settings
  ([S10.3.4](S10-houses.md#S10.3.4)).
- **From app 3.33.0:** the switch **Open in view mode** (“The file opens without editing and checks; editing can be
  turned on with Edit.”), for the tree, the view, the person and all trees. The default is off and it is not
  remembered. On: the file opens in view mode ([A9.9.3](A9-using-the-app.md#A9.9.3)); off: as before, read-only with
  the bar **File read-only for now**.
- **From app 3.36.0:** the file carries the author's **Surname display** and **Show titles**
  ([A4.6](A4-surnames-and-families.md#A4.6)), for a tree, a view, a branch and the gift's app. The opened file shows
  the names as the author saw them; a tree saved from the file (a new tree, a copy, every tree of **Export as app**)
  keeps it. Settings show the values in effect. Any choice of **Surname display** or **Show titles** in Settings drops
  the author's display in all trees and in the open file: the reader's choice applies. Own trees follow Settings.
  Older files follow Settings.
- **From app 3.37.0:** the checkbox **Fact reliability** after **Sources & citations** (HTML only, not the quick save;
  always from Settings). On: the file carries the marks and shows them by itself, not by the Settings of whoever opens
  it. Off: the states, origin, confirmations, verifications and imports of facts do not go into the file; the values
  and citations stay ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **An app newer than 3.41.0:** the option **Open in view mode** is on each time the dialog opens. Off: the file opens
  ready for editing, without the bar **File read-only for now** ([A9.9.3](A9-using-the-app.md#A9.9.3)).

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts setupExportViewMode, strings.ts exportSwitch, exportHint -->
<!-- zdroj 3.37.0: app:3ccfe6ca src/ui/encryption-ui.ts exportReliabilityOn, setupExportReliability, index.html export-content-reliability-row, src/privacy.ts applyReliability, obálka reliability {researchTree}, DataManager.fileReliability · dirigent:spec/167 §4 -->

<!-- zdroj 3.36.0: app:c8d05006 obálka HTML names { surnameDisplay, titlesShown }, TreeMetadata.authorNames, src/person-name.ts setTreeNameDisplaySource · strings.ts settings.surnameDisplay, titles.settingLabel · dirigent:spec/166 C23 -->
<!-- zdroj: app:strings.ts importExport.app, importExport.appDesc, importExport.exportAllApp, importExport.fromHtml, embeddedMode.* · src/ui/import-export.ts · 3.33.0: app:11d35186 src/ui/encryption-ui.ts exportPresetPrivacy (html: Nastavení), src/export.ts exportAllAsApp · 47500acc privacy · 51223455 src/ui/encryption-ui.ts setupExportHouseLocation, index.html export-house-location · 539a937f src/ui/encryption-ui.ts setupExportViewMode, readExportViewMode, src/export.ts exportApp, exportFocusAsApp, exportAllAsApp viewMode, strings.ts viewMode.exportSwitch, exportHint, banner -->

<a id="A7.8"></a>
## A7.8 Stories

A story is continuous prose about a person or a marriage, written on top of the tree's facts. It is not a source:
sources document the facts, a story only retells them ([A3.6](A3-evidence-in-the-app.md#A3.6)).

- **Where it shows:** the **Story** window (from the person card menu), the person page ([A7.6](#A7.6)) and, in the
  family book, the **Stories** part after **Families** ([A7.4](#A7.4)). A couple's story, one per marriage, comes
  under the person's own; in the book it has its own subchapter.
- **Text format:** a blank line separates paragraphs; a line `## …` is a subheading; lines `- …` are bullets;
  `**bold**` and `*italic*`. Other marks stay plain text. Neither `* 1831` (birth) nor `1. ledna` at the start of a
  line starts a bullet. An opening `# …` that only repeats the chapter subheading is left out. A bare source code in
  the text reads as the source's title.
- **Limits:**
  - the person's own story can be written and edited when editing a person, section **Story**: **Chapter
    subheading** and **The story**. The section shows when **Settings → Person card → Advanced fields** is on or some
    text already exists. A couple's story and **Built on** (the facts and the author's caveat) come with the file and
    are read-only;
  - a draft from the research, not yet approved, carries the tag **Draft** and the link **Approve in the research**.
    A new version from the research waits beside the approved one (“New version waiting”, **Compare**); editing in
    the app does not discard it, the decision is made in the research
    ([R3.9.1](R3-verification-and-citation.md#R3.9.1));
  - in the book and in print there are no sources under the text; the story's sources are numbered in the book's
    list of sources;
  - in a GEDCOM file a story is in its own tag `_STORY`, not in a note.
- **Controls:** person card menu → **Story**; editing a person → section **Story**.
- **Since:** app 2.8.0; couple's stories and the person page 3.18.0; in the family book 3.19.0
- **From app 3.33.0:** the tag **Draft** is in the app only. The saved person page ([A7.6](#A7.6)) and the family
  pages ([A7.5](#A7.5)) give a draft the same way as an approved story, without the tag. The book does not mark a
  draft; **Approve in the research** is only in the book's window, not in the saved file. For the story of a house
  see [S10.14.2](S10-houses.md#S10.14.2).

<!-- zdroj: app:src/story-text.ts:1 storyProseHtml (odstavce, ##, -, **, *) · src/ui/person-modal.ts:662 fillStoryFields · index.html pm-story-section · src/book-blocks.ts:594 storyBlock · src/book.ts proseHtml · src/person-page.ts · src/ged-exporter.ts:449 pushStory _STORY · strings.ts story.* · commit 52000825 (aplikace 2.8.0) · CHANGELOG.cs.md 3.18.0, 3.22.0 · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged, draftTag, coupleChapterHtml draftTag · src/book-blocks.ts storyBlock (bez štítku, approve z extras), src/book.ts extras („on the screen only, never in a saved file“) -->

<a id="A7.9"></a>
## A7.9 Give a family tree

**Give a family tree…** prepares for one person (the recipient) or a couple one ZIP file with their piece of the
family tree: the ancestors, the families around them and their own household, not the owner's whole tree. The guide
has six steps: **For whom**, **Who is in it** ([A7.9.1](#A7.9.1)), **Living people** ([A7.9.2](#A7.9.2)), **What
the package holds** ([A7.9.3](#A7.9.3)), **Cover letter** ([A7.9.4](#A7.9.4)) and **Preview and create**.

- The default person of the cut is the recipient; the app in the package opens on them, in view mode
  ([A9.9.3](A9-using-the-app.md#A9.9.3)). The tree's data do not change; the cut is only the scope of the output, not
  a new tree.
- **For whom:** **One person**, **A couple** (one package for two; the second person is suggested as a partner from
  the tree) or **A list of people or a selection** ([A7.9.5](#A7.9.5)). The action is offered only for a person who
  has at least parents, a partner or a child in the tree.
- **Straight to preview ›** jumps to step 6 with the default settings or the settings from last time; every step can
  still be changed afterwards.
- The whole package is made in the browser; nothing is sent anywhere. On a computer the ZIP downloads as soon as it
  is made; on a phone it does not download by itself and offers **Share…** and **Save to Files**. When the browser
  does not allow the download, **Download again** works without making it again while the window is open.
- Before making it, the app checks whether the browser has enough memory ([A9.7.1](A9-using-the-app.md#A9.7.1)).
  When memory runs out, nothing is made and the guide offers **Try without photos** or **Without the app**.
- The settings (cut, living people, contents, letter) are saved with the person or the couple on this device, not in
  the tree's data nor in an export. The next package for them starts from them (**Settings from last time**; **Start
  over with defaults**) and says how many people have joined or left the cut since then. The person's menu shows the
  date of the last package next to the action.
- **Controls:** the menu of a person's card (right button, long press on a phone) and ⋯ on the person page: **Give
  a family tree…**; **Actions › For the family › Give a family tree…**; in the window **Split into families** at
  **One person's view**, “Only for one person, without splitting the tree: **Give a family tree…**”
  ([A14.4](A14-trees-and-structure.md#A14.4)); the menu of a list of people and of a selection: **Give a family tree
  to each person…**; Export, scope **Person’s family tree…**, link **Whole gift package…** ([A7.9.6](#A7.9.6)).
  The action is not offered in saved HTML and in a gift. In view mode of one's own app it stays in **Actions › For
  the family**, in ⋯ on the person page and on a phone in **More**, not in the reading detail of the person
  ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- A tree with a house with a location has in the step **What the package holds** the switch **House locations and
  maps**, prefilled from Settings ([S10.3.4](S10-houses.md#S10.3.4)).
- **Since:** app 3.33.0

<!-- zdroj: app:src/ui/gift-tree-ui.ts (canGiftTree, giftMenuMeta, giftDownload jen na počítači, Sdílet/Uložit do Souborů na telefonu, confirmMemoryForOutput, GiftOutOfMemory → Zkusit bez fotek / Bez aplikace) · src/gift-guide.ts giftHasFamily, giftGuideStart, giftSuggestedPartner · src/gift-memory.ts (localStorage strom.gift.{treeId}, nikdy v datech) · src/gift-tree.ts giftCutData (defaultPersonId = obdarovaný) · src/ui/context-menu.ts gift-tree, src/ui/person-page-ui.ts, index.html Pro rodinu, src/ui/split-families-ui.ts splitfam-gift, src/ui/selection-picker-ui.ts, src/ui/person-list-hooks.ts · strings.ts giftTree.menu, title, stepNames, fast, menuList, splitLead, guide.mode, guide.lastH, restart, guide.cutChanged, make.share, make.saveFiles, make.downloadAgain, make.withoutApp, make.tryWithoutPhotos, review.local · dirigent:spec/093 K1.1, K2.4, K5.1, K5.4, K5.5 · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí B3) · přepínač: app:51223455, 6ec8204e src/ui/gift-tree-ui.ts:752, :1362 (outputHouseLocation.housesSwitch, dataSwitchHint) · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, index.html body.view-mode #actions-gift-row, src/ui/person-page-ui.ts isBrowseOwn, bottom-sheet.ts sheet-gift !viewMode, context-menu.ts větev isBrowse bez gift -->

<a id="A7.9.1"></a>
### A7.9.1 Who is in it (the cut)

The cut is a piece of the tree from the recipient's point of view.

| Always in the cut | Not in the cut |
|---|---|
| the recipient, their partners and all their descendants with partners | the partners' ancestors (of the recipient's partners and of the ancestors' partners) |
| their siblings with all descendants and their partners | people linked to the recipient only through partners |
| all available direct ancestors and their partners | people with no link to the recipient (separate parts of the tree) |
| the siblings of every ancestor with partners (without a family when the depth does not take it) | placeholder people |
| the recipient's stepchildren (their partners' children) with their families | |

- **Families of the ancestors up to** (depth): **No one** · **First cousins** (the parents’ siblings with their
  families) · **Second cousins** (the grandparents’ siblings with their families too) · **Everyone** (all blood
  relatives of the ancestors). The default is Second cousins. The family of an ancestor's sibling is all their
  descendants and the partners of all of them.
- **Families of the ancestors’ siblings:** the family of each ancestor's sibling can be checked or unchecked
  separately, also beyond the depth; an unchecked sibling stays in the cut alone with partners. The same in the
  preview from the card's menu (**Remove family…**, **Add family…**). For an ancestor's half-sibling the row names
  their other parent.
- The line of ancestors and descendants runs through birth and adoptive parents, not through a step-parent or a foster
  parent ([A7.4.1](#A7.4.1)).
- A couple: the cut is the union of the cuts of both.
- **Limits:** a person with no ancestors in the tree has a cut of only themselves, partners and descendants; the
  guide says so and the depth is not used. The guide announces a cut of 600 people or more with an estimate of the
  package size.
- **Controls:** the step **Who is in it**: the preview with the number of people and generations, **Families of the
  ancestors up to**, **Families of the ancestors’ siblings**.
- **Since:** app 3.33.0
- **From app 3.36.0:** families outside the tree that the research joins by a hypothesis are added to the cut by
  the choice **Extended – also people outside the tree for further research** ([A7.9.7](#A7.9.7)).

<!-- zdroj: app:src/gift-tree.ts recipientCut (familySet up all, down all, width cousins, cousins = hloubka, spouses 'spouses', siblingFamilies = výjimky), stepchildrenOf (D5), giftCutIds (pár = sjednocení), giftBranchCandidates (half, otherParentId), GIFT_DEFAULT_DEPTH = 2 · src/lineage.ts familySet (sourozenci linie vždy, potomci předků do degree + 1, partneři krve), addDescendants, descentParents · src/__tests__/gift-tree.test.ts (hloubky, předci partnerů, ostrov) · strings.ts giftTree.cut.depthH, depth, depthDesc, branchesH, branchesNote, menuRemove, menuAdd, noAncestors, outLine, otherParent, largeLead · src/ui/gift-tree-ui.ts (≥ 600 osob) · dirigent:spec/093 K1.2, K1.3, K1.4 -->

<a id="A7.9.2"></a>
### A7.9.2 Living people in the gift

The privacy of living people ([S11.1](S11-protecting-living-people.md#S11.1),
[S11.2](S11-protecting-living-people.md#S11.2)) is applied once over the cut and all parts of the package (the app, the
pages, the book, the fan, GEDCOM and the cover letter) get the same protected data. What is hidden in one part is not in
any other.

- **The recipient's household is always in full:** the recipient, their partners except divorced and separated ones,
  and their children. For a couple both of them and the children of each. Stepchildren go in full only as an
  exception.
- **Exceptions:** a person checked in the list **Living people in the tree** is in full (checked = in full).
- **Other living people:** the protection modes with the same names and in the same order as everywhere
  ([S11.2](S11-protecting-living-people.md#S11.2)). They start from the default in **Settings › Data and privacy ›
  Protecting living people in outputs** ([S11.3](S11-protecting-living-people.md#S11.3)) with "default from
  Settings" and a link to Settings. A remembered choice for these recipients has "last used for this tree"; the
  first time it is not there.
- **For the living shown in full** each kind can be turned off:

| Kind | Default | What turning it off removes |
|---|---|---|
| **Birth dates** | yes | the date of birth and baptism; the year stays |
| **Addresses and residences** | yes | the addresses of birth, death and events, the couple's address, residence and census events |
| **Contacts (e-mail, phone)** | no | the person's e-mails ([S6.9](S6-tree-from-another-program.md#S6.9)), note lines with an e-mail, another program's own lines (phones among them) |
| **Photos** | yes | the person's portrait and attachments |
| **Notes and stories** | no | notes, stories, the open question |
| **Religion** | yes | the religion fact ([R3.11](R3-verification-and-citation.md#R3.11)) and rites: baptism, confirmation, first communion, bar and bat mitzvah, ordination |
| **Sources with personal details** | yes | the citations of the person and of their events |

- **For the deceased:** **Causes of death**, **Notes and stories**, **Sources and their scans**; by default all kept.
  The sources of the deceased stay even with the privacy of living people.
- By default the recipient's household therefore carries addresses but not e-mails, phones and notes; other living
  people as in Settings (without a change in Settings initials and the birth year). When the privacy shortens something for living people, the cover letter
  says so in its footer.
- Without photos (step 4), photos, attachments and source clippings disappear for all people. The research workshop
  never goes into the gift ([A7.3](#A7.3)).
- **Controls:** the step **Living people**: **Living people in the tree**, **Other living people**, **For the living
  shown in full**, **For the deceased**.
- **Since:** app 3.33.0

<!-- zdroj: app:src/gift-tree.ts defaultGiftPrivacy (others initials; sensitive contacts:false, notes:false, ostatní true; dead vše true), giftHouseholdIds (bez rozvedených a odloučených; pár jen oba; děti každého), giftProtectedData (jednou před výstupy, keepDeceasedSources, stripResearchWork, stripMedia bez fotek), giftShortensLiving · src/privacy.ts LivingSensitive (komentář druhů), maskSensitive, maskSensitiveCouple, maskEvent, keepsEvent RELIGION_EVENTS, RESIDENCE_EVENTS, BIRTH_DATE_EVENTS, maskDeceased · strings.ts giftTree.guide.livingH, checkedFull, othersH, sensitiveH, sensitive, deadH, dead, giftTree.cover.shortened · test/vysledek-1126-app-093.md (Soukromí K6.2, K6.4) · dirigent:spec/093 K6.1–K6.4 · 3.33.0 názvy a pořadí: app:bda4fd2c src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel, originTree) · dirigent:spec/151 Okrajové případy (dárek jen názvy a pořadí) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, Nastavení → settings) -->

<a id="A7.9.3"></a>
### A7.9.3 What the package holds

The ZIP `Family tree – <name> – <year>.zip` holds the folder `Family tree – <name>`:

| File | What it is |
|---|---|
| `Start here.html` | the cover letter with links to the rest ([A7.9.4](#A7.9.4)); always included |
| `Family tree (app).html` | the Strom app with the cut in one file ([A7.7](#A7.7)); opens offline on the recipient in view mode with a welcome and the message. **Edit** turns on editing; changes stay only in that browser ([A9.9.3](A9-using-the-app.md#A9.9.3)) |
| `Family pages/` | the pages of the cut ([A7.5](#A7.5)) |
| `Family book.html` | the book of the cut to print ([A7.4](#A7.4)); PDF through the browser's print |
| `Ancestor fan.svg`, `.png` | the recipient's direct ancestors in one picture, 3 to 10 generations (an app newer than 3.41.0: all known generations, at least 3); for a couple one fan for each. Every ancestor has a name, in the outer rings in small type read by zooming in ([A6.4.3](A6-views.md#A6.4.3)) |
| `For other programs/Family tree.ged` | the cut in the GEDCOM format |

- Every part except the cover letter can be turned off; by default all are on, with photos. The guide shows an
  estimate of the compressed size, also without photos and without the app.
- The book has the book settings ([A7.4](#A7.4), **Book settings…**), the fan its look (**Fan look…**).
- **An app newer than 3.41.0:** the switch **Include source images from the research (N)** is on beforehand for a
  package with photos. Images the app does not have are loaded while the package is made; when the research is not
  running, the step tells how many will not be in the package, and the end tells how many could not be loaded
  ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- The file names are in the language of the cover letter; the ZIP's name can be changed in step 6.
- **Limits:** on a Mac the ZIP is unpacked correctly by the Finder; the `unzip` tool in the terminal cannot handle
  names with diacritics.
- **Controls:** the step **What the package holds**: **Parts of the package**, **Photos** (**With photos** /
  **Without photos**), **Contents of the ZIP file**.
- **Since:** app 3.33.0
- **From app 3.35.0 (houses, [S10](S10-houses.md)):**
  - a tree with a house with a number has, with the pages or the book, the switch **Stories of houses with living
    people** (off by default, remembered): "On: every story of a house goes in. Off: a story in which a living person
    appears is left out." ([S10.14.2](S10-houses.md#S10.14.2));
  - the pages have beside them **Pages settings…**, like the book **Book settings…**;
  - the chapter **Houses** and the **Index of houses** in the book: the remembered choice of the book, otherwise as
    in the book's dialog (on when the research has finished the history of some house of the package);
  - **Without photos** also leaves out the pictures of houses and towns and the map cuts; a house's location stays
    only as coordinates, without an empty space.
- **From app 3.36.0:** with the extended cut ([A7.9.7](#A7.9.7)) only the app and GEDCOM have the families outside
  the tree; GEDCOM also carries the research's trace. The pages, the book, the fan and the cover letter have the cut
  without them.
- **From app 3.36.0:**
  - a package with photos waits for the tree's photos that have not arrived yet, as the book and the files do:
    "Waiting for photos" with **Cancel**; a package without photos does not wait;
  - the size estimate also counts the couples' photos as the pages show them; a couple's photo with a protected
    living partner does not count;
  - the gift's pages and book have the history during the life ([A6.3.8](A6-views.md#A6.3.8)) and the pages the ★ of
    the main citation ([A7.4.2](#A7.4.2)); a living person the package protects has no history. With photos the
    gift's book also has the part **Materials** ([A7.4](#A7.4)).
- **From app 3.37.0:** the switch **Fact reliability** (“The app, pages and book show who stands behind each fact; the
  cover sheet explains the marks. Default from Settings.”) holds for the whole package; it is remembered for the
  recipient, a batch has one value. On: the app, the pages and the book have marks. Off: no part has marks and the
  app's data carry no states, origin, confirmations, verifications or imports. Whoever is protected or whose sources
  the package took away has no mark ([S7.11.2](S7-reliability-and-verification.md#S7.11.2)). GEDCOM and the fan do
  not change.
- **From app 3.37.0:** the gift's book can have the part **Ancestor fan** with the recipient in the centre
  ([A7.4.3](#A7.4.3)); it is off until the giver turns it on in **Book settings…**.
- **From app 3.39.0:** the step has the section **Highlights** with the lists of people with highlights
  ([A11.11](A11-lists-of-people.md#A11.11)): **For recipients** (preselected) and **For work**, at each the number
  of people in the family tree (“3 of 4 people in the tree”) and how many protected living people are left out; an
  automatic list is “saved as it is when made”.
  - The chosen lists give marks, notes and **Recommended to look at** in the app
    ([A11.11.5](A11-lists-of-people.md#A11.11.5)), and the section **Worth a look** on the cover letter
    ([A7.9.4](#A7.9.4)).
  - Lists without highlights and lists not chosen do not go into the gift; the chosen ones go as fixed lists, without
    the brief and the agent's proposals ([A11.12.2](A11-lists-of-people.md#A11.12.2)).
  - The choice is not remembered: each time the lists for recipients are chosen. Without a list with highlights the
    section links to **Lists ›**.
  - Step 6 sums up “N people in k lists: …” and “Left out: N people – protected living (…).” (a person in several
    lists once), with **Fix in the list ›**.
  - A protected living person is in no list of the gift. A list note or a note on a person that names a protected
    living person of the tree (by name or number P…) is left out, and step 6 says so (“Note of list … hidden – it
    names a protected living person.”).
- **From app 3.40.0:**
  - the chosen lists in the section **Highlights** can be ordered with the buttons **Up** and **Down** (a newly
    ticked list goes to the end; on a phone the buttons are under the list's detail): “The app and the cover page
    show the lists in this order.” The package and the summary in step 6 carry them in this order, and the app in
    the package shows them so ([A11.11.5](A11-lists-of-people.md#A11.11.5));
  - **Card detail** for the app in the package: **Compact**, **Normal**, **Detailed**, **Register**, **As in the tree**
    and **Custom…** (“A card type already chosen in the recipient’s browser stays.”). **Custom…** opens in the step a
    screen of its own, **Cards in the app**, with the same settings as **Settings** → **Person card**: card types, the
    photo on the card (display, size, shape, position), the preview, the fields of the custom card, the length of dates
    and the look of the card, and with them the **Spacing** of the diagram (**Normal**, **Dense**; “The app in the
    package opens with it; a spacing already chosen in the recipient’s browser stays.”). It starts from the gift's last
    custom setting for this tree, otherwise from the app's settings. **Done**, ‹ in the header, **Back** in the footer
    or Esc return to the step; **Card settings…** opens the screen again;
  - the giver's app card settings do not change (“Only for this package: the app’s own card settings stay as they
    are.”). The app in the package opens the cards with their own setting; the recipient can switch them. The choice is
    remembered for the person and the tree; the gift for the next recipient of the same tree starts on **Custom…** with
    the last setting when the last package had it, otherwise on **Detailed**; a recipient of a gift in bulk
    ([A7.9.5](#A7.9.5)) can have their own;
  - the cut and the protection of the living hold regardless of the cards: a protected living person shows only what
    the protection from step 3 leaves ([A7.9.2](#A7.9.2)).

- **An app newer than 3.41.0:** the choice **Also private pictures** and the pictures of sources from the research are
  remembered for the recipient. A new recipient starts with the last choice in the same tree; the first gift of a tree
  has it off.
- **An app newer than 3.41.0:** the switch **Allow for additions from relatives** (only when the package contains the
  app):
  - on (default): a copy of the tree from the moment of the gift stays in the browser. What relatives add is compared
    with it ([A8.5.2](A8-merging-trees.md#A8.5.2));
  - off: no copy is kept and a reply can only be merged, without the comparison. Copies from earlier gifts stay; they
    can be deleted in the window **Backup history** ([S6.5](S6-tree-from-another-program.md#S6.5));
  - the choice is remembered for the recipient; a new recipient starts with the last choice in the same tree. A gift
    in bulk has one choice for all.
- **An app newer than 3.41.0:** the section **Highlights** offers, together with the lists of people, also lists of
  houses and materials with highlights on ([A11.13](A11-lists-of-people.md#A11.13)); those **For recipients** are
  preselected.
  - at the list stands how much of it the gift will carry (“2 of 4 houses in the family tree”);
  - it goes into the gift as a fixed list and only with the houses and files that really are in the gift. No file is
    added because of a list; without photos in the package a list of materials has nothing to carry;
  - a list with nothing in the gift is left out, and when it was chosen, step 6 says so (“List … left out – none of
    its houses is in the gift.”);
  - a note on a list, a house or a file that names a protected living person is left out, and step 6 says so.

<!-- zdroj seznamy domů a materiálů: app:f4c77953, 49f1d534 src/gift-alerts.ts planGiftItemLists (z chráněných dat Dárku), orderedGiftPlans, giftAlertSummary (empty, itemNotesHidden), src/ui/gift-tree-ui.ts (bez fotek media {}) · strings.ts giftTree.alert.countItems, emptyList, itemNotesHidden · dirigent:spec/203 K2.1–K2.3, K4.1 -->
<!-- zdroj: app:79039ce6 src/ui/gift-tree-ui.ts (gift-replies, keepBaseline), src/gift-memory.ts (replies, LAST_REPLIES_KEY) · strings.ts giftTree.pkg.replies, repliesHint -->
<!-- zdroj rozestupy a předvolba: app:b7fdb71e src/ui/gift-tree-ui.ts giftCardSpacingRow, gift-prev (Zpět zavře vlastní obrazovku), src/gift-memory.ts loadGiftLastCustom (@lastCards), src/gift-tree.ts view.treeSpacing · strings.ts spacing.*, giftTree.pkg.customSpacingScope -->
<!-- zdroj 3.40.0: app:dfa25986 src/ui/gift-tree-ui.ts (Výš/Níž v kroku 4, nově zaškrtnutý na konec, telefon pod detailem), src/gift-alerts.ts (pořadí výběru do balíčku a souhrnu), src/person-list-alerts.ts (prohlížení drží pořadí dat) · strings.ts giftTree.alert.moveUp, moveDown, orderNote · app:4832e491 src/gift-tree.ts GIFT_CARDS (compact, normal, detailed, register, tree, custom), src/ui/gift-tree-ui.ts giftCardsSub, giftCardsScreen, src/gift-memory.ts @cardLook (staré a vadné → Podrobná), giftCardView · test gift-package.test.ts (chráněný žijící s Vlastní… = Podrobná) · strings.ts giftTree.pkg.cardsH, cardsNote, asTree, custom, customEdit, customH, customNote, customDone, cardDensity.* · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/_drobnosti/app.md ř. 551 -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-alerts.ts (výběr: gift předvybrané, nepamatuje se; packageLists jen vybrané jako pevné, automatický ve stavu při vytvoření; bez chráněných; poznámka jmenující chráněnou jménem nebo P-číslem vynechána; souhrn osoba jednou), src/ui/gift-tree-ui.ts (oddíl Upozornění v kroku 4, souhrn v kroku 6, Opravit v seznamu) · src/person-lists-data.ts withoutAgentWork · strings.ts giftTree.alert.head, kindGift, kindWork, count, omitted, autoSaved, note, none, noneLink, review, leftOut, noteHidden, personNotesHidden, fix · ZADANI_DEV_seznam-upozornit.md §13, §16 · dirigent:spec/189 K1.6, K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/ui/gift-tree-ui.ts (krok 4 reliability), src/gift-memory.ts reliability, src/gift-package.ts · app:c87c1c87, b13eda85 src/gift-tree.ts giftSourcesTakenIds · strings.ts giftTree.pkg.reliability, reliabilityHint · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-package.ts giftFileNames (složka, Začít zde, aplikace, stránky, kniha, vějíř na osobu u páru, Pro jiné programy/Rodokmen.ged), buildGiftPackage, estimateGiftSize · src/gift-tree.ts defaultGiftParts · src/filenames.ts unicodeFileName · strings.ts giftTree.files, giftTree.pkg.part, partsH, photosH, bookSettings, fanLook, zipH, zipNote, review.fileName · test/vysledek-1126-app-093.md (ZIP rozbalený ditto, macOS unzip) · dirigent:spec/093 K5.2, K5.3 · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, src/ui/gift-tree-ui.ts review.appBrowse, dirigent:spec/153 K2.1 · 3.35.0: app:d51df223 src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book; book.dlg.houseStoriesLiving, houseStoriesLivingHint), pagesSettings → showBookDialog(pages), src/gift-package.ts (settings.photos: bez webových obrázků domů a obcí a bez houseShots; bookHouseDefaults finishedHouses), src/gift-memory.ts houseStoriesLiving · strings.ts gift.pagesSettings · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->
<!-- zdroj 3.36.0: app:5d6819d1 (čekání na fotky, waiting, Zrušit, bez fotek nečeká) · app:c3ba656e src/family-pages.ts (fotky svazků v odhadu, ne s chráněným žijícím partnerem) · app:3b9f2791, 9d1067f8, 5e23f5d3 · strings.ts photos.waiting · dirigent:spec/166 B-N11, D-a, N1, O3, B-N5, C33 · app:270291a6 -->

<a id="A7.9.4"></a>
### A7.9.4 Cover letter (Start here)

`Start here.html` is the first page of the package: the message, figures from the family tree and links to the
rest.

- **Message:** a template by language and motif, freely editable (**Insert the template again**). The salutation
  placeholder in the message (cs `[oslovení]`, en `[name]`, de `[Name]`, pl `[imię]`) is replaced by the
  **Salutation**; the default is the first name, both for a couple. Further **Signature** (shown in the letter and
  when the app opens) and **Date** (today by default).
- **Letter language:** Czech, English, German, Polish; the app's language by default. **Motif:** **No motif**
  (default) or **Christmas**.
- **The family tree in numbers** are figures from the cut, not from the whole tree: the number of people and
  generations, the oldest ancestor, family lines, places and the family's path, the oldest record, people by
  generation.
- **What the package holds:** links to the parts; whoever opens them without unpacking the ZIP gets instructions
  for unpacking.
- The letter can be printed on A4.
- **Controls:** the step **Cover letter** with a preview of the opening page; in step 6 **Open in a window**.
- **Since:** app 3.33.0
- **From app 3.36.0:** with the extended cut and with the app or GEDCOM in the package, the footer has the sentence
  "the families outside the tree are only in the app and the GEDCOM, for further research"; **The family tree in
  numbers** counts without them ([A7.9.7](#A7.9.7)).
- **From app 3.37.0:** with **Fact reliability** switched on the sheet has a section about the marks (“A small mark
  stands at the facts in the app, the pages and the book: it says who stands behind the value.”) with the legend of
  the marks the package has ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **From app 3.39.0:** with a chosen list with highlights ([A7.9.3](#A7.9.3)) the letter has the section **Worth a
  look**: for each list the symbol, name and note, then at most 5 people with years, the relationship to the
  recipient and the note on the person, the name linked to the person's page. Further people as “and N more in the
  app”, at the end **Look in the app ›**. Without a chosen list there is no such section.
- **From app 3.40.0:**
  - the lists stand in the order the giver chose ([A7.9.3](#A7.9.3)). With the app in the package each list has the
    link **Tour of this list in the app ›**: it opens the app straight in the tour of that list, without the
    introduction ([A11.11.6](A11-lists-of-people.md#A11.11.6));
  - beside the app's card and in the printed part stands the section **In the app**: a person opens with a tap or
    a click, the map, the timeline, the fan (and houses, when the cut has numbered houses), the recommended lists
    under ⭐ in the bar, and that nothing changes there by mistake; the introduction
    ([A9.9.4](A9-using-the-app.md#A9.9.4)) opens again from the **Actions** menu, on a phone from the **More** sheet.
- **An app newer than 3.41.0:** the section also has the chosen lists of houses (at most 5 houses with their notes)
  and of materials (only the count). With the app in the package each list has the link **Slideshow in the app ›**,
  which opens the app straight in the slideshow of the list ([A6.9](A6-views.md#A6.9)); a list of materials only when
  it has at least one picture.

<!-- zdroj seznamy domů a materiálů: app:a870f20d src/gift-cover.ts coverLists (plays: aspoň jeden obrázek), recommendSectionHtml, #play= · strings.ts giftTree.cover.recommendPlayGo · dirigent:spec/203 K3.3 -->
<!-- zdroj 3.40.0: app:dfa25986 src/gift-cover.ts (odkaz #tour=<seznam> jen s aplikací, pořadí dárce) · test gift-alerts-189.test.ts · app:06caefdd, 679f9aac src/gift-cover.ts inAppHtml (inApp1–inApp4, domy jen s domem s číslem, ⭐ jen se seznamem) · strings.ts giftTree.cover.recommendListGo, inAppH, inApp1, inApp2, inApp3, inApp4, browseStart.menuIntro -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-cover.ts recommendSectionHtml (COVER_LIST_PEOPLE 5, cardYears, alertRelations, alertPages, recommendMore jen s aplikací, recommendGo), src/gift-package.ts alertPages · strings.ts giftTree.cover.recommendH, recommendMore, recommendGo · ZADANI_DEV_seznam-upozornit.md §15 · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/gift-cover.ts (oddíl #znacky, outputLegendHtml) · strings.ts giftCover.marksLead · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-cover.ts buildGiftCover, giftFacts, giftLetterTemplate, giftDefaultSalutation, giftMessage (všechny čtyři tokeny) · strings.ts giftTree.salutationToken, template.none, template.xmas, cover.*, letter.langH, langName, motif, salutationH, messageH, reinsert, dateH, numbersH, guide.signature · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí A3, B3b tisk A4) · dirigent:spec/093 K7.1–K7.4 -->

<a id="A7.9.5"></a>
### A7.9.5 In bulk for a list of people or a selection

From a list of people ([A11](A11-lists-of-people.md)) or a selection a package is made for each person separately.

- The table **Recipients** shows each with the salutation and the number of people and of living people. **Spouses
  and partners as one package** joins couples. A person with no parents, partner or child in the tree gets no
  package.
- Steps 2–5 set everyone at once; **Edit…** gives one person settings of their own, **Back to common** cancels them.
  `[name]` in the message is filled with each recipient's salutation.
- The result is one ZIP `Family trees <year>.zip` with a finished ZIP for each person or couple, or single ZIPs in
  a chosen folder (**Save to folder…**). The packages are made person by person so that memory is enough; **Cancel
  all** also deletes what has already been made. A package that cannot be made shows as a warning row; the others
  are made.
- The settings are saved with each person.
- **Limits:** making packages in bulk runs only on a computer; a phone makes a package for one person or a couple.
- **Controls:** the menu of a list of people and of a selection: **Give a family tree to each person…**; in the
  guide the step **For whom**, **A list of people or a selection**.
- **Since:** app 3.33.0
- **From app 3.36.0:** the choice of the extended cut ([A7.9.7](#A7.9.7)) is in the common settings; **Edit…**
  changes it for one person.

<!-- zdroj: app:src/gift-batch.ts · src/gift-package.ts buildGiftBatch, giftBatchFileName · src/ui/gift-tree-ui.ts (mode list jen mimo telefon, showDirectoryPicker, Zrušit vše maže zapsané) · src/ui/selection-picker-ui.ts (ne na telefonní liště), src/ui/person-list-hooks.ts · strings.ts giftTree.batch.*, guide.mode.list, guide.listPhoneWhy, guide.listPhoneNote, menuList · dirigent:prace/1126-app-093-darovat-rodokmen (B4: zrušení u složky smaže zapsané ZIPy) · dirigent:spec/093 K8.1–K8.3 -->

<a id="A7.9.6"></a>
### A7.9.6 The export scope Person’s family tree

In Export, **What to export** has the choice **Person’s family tree…**: the cut of one person ([A7.9.1](#A7.9.1)) in
any format, without the guide.

- The person is the one in focus; another can be chosen. The depth **Families of the ancestors up to** is taken
  from that person's last gift, otherwise Second cousins; the manual exceptions for the ancestors' siblings are not
  used by Export.
- Formats: **Send to a relative**, **App with data (HTML)**, **Data backup (JSON)**, **Poster**, **Family book**,
  **Linked pages**, **GEDCOM**, **Person table (CSV)**. The output opens on the chosen person and counts
  relationships and generations from them.
- The book and the pages get the choice **Person’s family tree** ([A7.4.1](#A7.4.1)). The poster switches the view to
  the chosen person and makes a poster of the view.
- The privacy of living people is the export's choice ([S11.3](S11-protecting-living-people.md#S11.3)) and applies to
  all living people, also to the chosen person's household. The gift's choices ([A7.9.2](#A7.9.2)) are only in **Whole
  gift package…**, which opens the guide with the same person and depth.
- **Limits:** only for the open tree.
- **Controls:** Export › **What to export** › **Person’s family tree…**: **Person’s family tree** (choice of the
  person), **Families of the ancestors up to**, **Whole gift package…**
- **Since:** app 3.33.0
- **From app 3.36.0:** under **Families of the ancestors up to** there is the choice **Extended – also people
  outside the tree for further research** ([A7.9.7](#A7.9.7)). The families outside the tree then go into **Send to a
  relative**, **App with data (HTML)**, **Data backup (JSON)** and **GEDCOM** (with the research's trace); **Poster**,
  **Family book**, **Linked pages** and **Person table (CSV)** have the cut without them.

<!-- zdroj: app:src/ui/import-export.ts showExportDialog (fokus), setExportPerson (hloubka z paměti daru), exportPersonCutIds (branches {}), renderExportScope (scope person jen aktivní strom), exportScoped, shareFromExportDialog, posterFromExportDialog, bookFromExportDialog (selection gift), exportPersonTreeJSON, exportTargetTreeApp (scopedExportData, defaultPersonId), openGiftFromExport · index.html data-person-ok · src/subtree.ts scopedExportData · strings.ts exportMenu.scopePerson, personPick, personFrom, personFull, *PersonDesc, familyPages.exportPages · dirigent:spec/093 K2.1–K2.4 -->

<a id="A7.9.7"></a>
### A7.9.7 Extended cut (people outside the tree)

The choice **Extended – also people outside the tree for further research** adds to the cut ([A7.9.1](#A7.9.1)) the
families the research has found and not yet joined ([R10.4](R10-people-and-hypotheses.md#R10.4)), with the hypothesis
of how they join. It is for whoever will carry on the research. It is off by default; without it the cut is the same
as before.

| People outside the cut | With the choice |
|---|---|
| a family outside the tree named by a joining hypothesis of a person of the cut, or whose hypothesis names a person of the cut | in the cut, whole |
| such a family shown in the tree as joined ([S3.5.1](S3-what-the-research-knows.md#S3.5.1)) | in the cut; the research's trace names the version shown |
| a family outside the tree that no hypothesis links to the cut | no |
| the partners' ancestors and people linked only through partners | no, as without the choice |
| other people with no link to the cut | no |

- **A family outside the tree** is the people the research keeps as a family outside the tree, linked by the links of
  parents, children and partners, not through people of the cut. A hypothesis names a person by their research number
  (P…); a number two people have is not used. A person already in the cut counts once.
- **Offer:** the choice shows only when it adds at least one person, with the number ("+ 12 people outside the
  tree"). A tree without a research does not have it.
- **Families outside the tree:** with the choice on, the step **Who is in it** has the list **Families outside the
  tree**. Each family shows the people the hypothesis names and "outside the tree – possible join to Josef Horák"; a
  family named by several hypotheses gives all the people of the cut. Checked = the family goes with the family tree.
  In the preview the people outside the tree have a dashed card with the tag "outside the tree"; the card's menu has
  **Remove the family outside the tree (N people)**. A family unchecked stays unchecked also after the choice is
  turned off and on. The cut's summary in the first step adds "(+ 12 outside the tree)".
- **The research's trace** (GEDCOM only):
  - a person of the cut whose hypothesis joins the family gets a note (NOTE): "Research hypothesis H… (open) –
    title", the hypothesis' note, "Versions: A – …; B – …", "Possible join: Josef Horák" and for the version shown
    "Shown as joined: version B"; the state is *open*, *decided* or *abandoned*;
  - a person of the family outside the tree whose hypothesis names a person of the cut gets "Family outside the tree
    (research): possible join to Josef Horák, hypothesis H…";
  - beside the notes there are the research's marks `_STROM_EDGE` and `_STROM_ISLAND`, only with the hypotheses and
    the joins. The research's tasks, waits, searches and working notes do not go into the file.
- **The privacy of living people** applies to the added people as to the other living people of the cut (in the gift
  **Other living people** [A7.9.2](#A7.9.2), in Export the export's choice). It comes before the trace: a join to a
  protected living person stays only in the note, with the name as the file writes it (initials, "Living person"
  with or without the surname), under **Leave out the living** "living person (left out)". The research's marks name
  only people who have their number in the file. The texts of hypotheses are protected by
  [S11.2](S11-protecting-living-people.md#S11.2).
- **Which outputs:** an unconfirmed join must not look like a certain family in the book, the pages, the fan or the
  poster.

| Output | Families outside the tree |
|---|---|
| gift: app, GEDCOM | yes |
| gift: pages, book, fan, cover letter | no |
| Export: **Send to a relative**, **App with data (HTML)**, **Data backup (JSON)**, **GEDCOM** | yes |
| Export: **Poster**, **Family book**, **Linked pages**, **Person table (CSV)** | no |

- **The cover letter** of a package with the app or GEDCOM says so in its footer: "the families outside the tree are
  only in the app and the GEDCOM, for further research". **The family tree in numbers** counts without them
  ([A7.9.4](#A7.9.4)).
- **Memory:** the choice and the families unchecked are kept with the gift settings of the person or couple
  ([A7.9](#A7.9)). Export starts with the choice of that person's last gift, otherwise off, and does not write a
  change to the gift's memory. In Export all the families outside the tree go; they can be removed family by family
  only in the guide. In bulk ([A7.9.5](#A7.9.5)) the choice is in the common settings and **Edit…** changes it for one
  person.
- **Limits:** the app reads the research's marks only from files the research wrote; from the gift's GEDCOM it does not
  take them over on import. From research 1.41.0 the research takes the hypotheses over from such a file
  (`strom intake`, [R11.3.1](R11-material-from-the-user.md#R11.3.1)) and writes a file extended the same way itself
  ([S11.8.1](S11-protecting-living-people.md#S11.8.1)).
- **Controls:** the guide **Give a family tree…**, the step **Who is in it**: **Extended – also people outside the tree
  for further research** under **Families of the ancestors up to**, **Families outside the tree**, the card's menu in
  the preview; Export › **What to export** › **Person’s family tree…**: the same choice under **Families of the
  ancestors up to**.
- **Since:** app 3.36.0

<!-- zdroj: app:93007c71 src/gift-tree.ts GiftCut.extended, islandsOff, giftCutIds (bloodCutIds + islandFamiliesOf, jen included), islandFamiliesOf (edge.hypos joins/join přes refnIndex bez dvojích čísel; island.hypos join → osoba výřezu; rodina = ostrovní osoby přes rodiče, děti, partnery mimo výřez), giftTreeCut (kniha, stránky, vějíř, plakát), giftIslandCount, giftIslandsIn · src/privacy.ts stripResearchWork (hypotézy a ostrov zůstanou, úkoly, hledání, čekání pryč) · src/gift-research-trace.ts giftResearchTrace (NOTE head/variants/join/shown/island, _STROM_EDGE/_STROM_ISLAND jen s číslem v souboru, omitted) · src/gift-package.ts:499 (withRefs = rozšířený pro aplikaci a GEDCOM, treeRefs = giftTreeCut pro stránky, knihu, vějíř, list), :689 outsideTree (app || gedcom) · src/gift-cover.ts:524 C.outsideTree, giftFacts z data · src/ui/gift-tree-ui.ts giftExtendedChoice (jen islandAll > 0), giftIslandList, giftSetExtended (islandsOff zůstanou), menu O.menuRemove, previewModel offTree, giftSettingsRows outside.summary, shownJoinsOf · src/gift-memory.ts parseCut extended, islandsOff · src/gift-batch.ts giftOwnDiff · src/ui/import-export.ts exportPersonExtended (z paměti daru, setExportPersonExtended neukládá), exportPersonCut (bez islandsOff), exportScoped byBlood (CSV), bookFromExportDialog (selection gift), posterFromExportDialog, exportTargetTreeGedcom researchTrace · index.html export-person-ext (hidden bez výzkumu) · src/ged-parser.ts:4559 (_STROM_* jen se SOUR STROM_RESEARCH) · strings.ts giftTree.outside.*, giftTree.trace.*, giftTree.cover.outsideTree · dirigent:spec/163 K1.1–K1.6, K2.1, K2.2 · dirigent:prace/1202-app-163-rozsireny-vyrez, 1203-app-163-vyrez-opravy -->

<a id="A7.10"></a>
## A7.10 Send to a relative

**Send to a relative** saves the tree (whole, a branch, a person's family tree or a list of people) as one HTML file
with the app, which a relative opens in a browser, completes and sends back. The protection of the living in the file
is described in [S11.4](S11-protecting-living-people.md#S11.4), merging the reply in [A8.5.2](A8-merging-trees.md#A8.5.2).

| Who | What can be sent | Description |
|---|---|---|
| the tree's owner | the whole tree, a branch, a person's family tree, a list of people; **Only the changes** for an earlier share | [A7.10.1](#A7.10.1) |
| the owner and the relative | photos smaller, full size or none; the file's size in advance | [A7.10.2](#A7.10.2) |
| the relative who got the file | **Only the changes** or **The whole tree** back | [A7.10.3](#A7.10.3) |

- **Controls:** app: **Export…** › **Send to a relative**; at the relative the bar above the tree › **Send the file
  back**.
- **Since:** app 1.6.0 (the change packet 1.8.0); shares under a name, photos and **Send back** app 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870, 37685130, f3ed60e3 src/ui/share-ui.ts showShareDialog, renderShareChoices, renderShareBack · index.html share-modal · strings.ts share.dialogTitle, scopeLabel, collabSend, backTitle · CHANGELOG.cs.md 3.38.0 „Poslat rodině a zpět“ · dirigent:spec/179 K1.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2 -->

<a id="A7.10.1"></a>
### A7.10.1 Shared with, and only the changes

The tree remembers every share. Sharing the whole tree then need not go whole again next time: a file with the changes
since the last file the relative got is enough.

- **Shared with** (optional): the share is kept under this name (“The share is kept under this name; next time only
  the changes can be sent.”). Without a name it is called by the date (“Share of Dec 3”). The tree remembers at most
  50 shares, the oldest leaves first.
- **What to send** has, under the choices of the whole tree, a branch and a person, the group **Only the changes since
  an earlier share**: for each share a row “Only the changes for Marie · Dec 3 · whole tree”. A share that can only
  get the whole file is inactive there (“Marie · Dec 3 · whole file only”).
- **When only the changes go:** a share of the whole tree whose state (the data as they left) is kept on the device
  and whose protection of the living is known. A share of a branch, a person's family tree or a list goes only whole.
  The kept state is held by the tree for the last 5 saved files; a share with an older state goes only whole (“Only the
  changes cannot go to …: that share’s state is no longer kept. The whole file goes.”). With encryption switched on
  and the session locked the state is not kept.
- **The sentence under the choice:** “Changed since the share of Dec 3: … (0.4 MB). The file is added to the tree from
  the share of Dec 3.”; when nothing has changed (“Nothing has changed since the share of Dec 3.”), the save button
  stays inactive. The changes are counted against the last file of the same share (the first share or the last change
  file).
- **Protection:** the change file goes with the same protection as the share (“The same protection as the share of
  Dec 3: {mode}. Not chosen again.”). People added since the share go protected the same way, never in full.
- **The offer:** when the whole tree is chosen and the field **Shared with** holds the name of a share that can get
  only the changes, the dialog offers “Only the changes since Dec 3 can go to Marie (0.4 MB).” with the button **Send
  only the changes**.
- **Earlier shares (N):** the list of shares with date, scope, protection and whether changes can go. **Rename**
  changes the name in place (Enter or leaving the field saves the name, Esc restores it). **Delete record** asks: “The
  share “Marie” leaves the list with its kept state; only the whole file can go after that. A reply to its file is
  still recognised.”
- **The file** is called `{tree}-{shared with}.strom-changes.json` (**Save the change file**) and has no password; the
  field **Shared with** is not there for it. After saving, the share's next state is the tree as it left in the file.
- **At the relative:** a change file is added only to the tree that came from this share, and only once; opened again
  it says “These changes are already in the tree — nothing to apply.” A file of another share from the same sender
  opens the window **These changes belong to another share** (“The change file from Marie follows the share of Dec 3,
  which this tree does not come from. …”) with only a close button. A person the relative added themselves and that
  comes back to them protected (initials, year) fills in only what their tree lacks; it does not overwrite their facts.
- **Controls:** **Send to a relative**: **Shared with**, **What to send**, **Earlier shares (N)** › **Rename**,
  **Delete record**.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870 src/ui/share-ui.ts renderShareChoices (optgroup changesGroup, changesFor, wholeOnly), renderShareEarlier, startShareRename (Enter/Escape/blur), deleteShareRecord, renderShareScopeSum (changesSince, changesNone → btn.disabled, noBaseline, suggestChanges), submitShareDialog recordShare (každé sdílení; bez jména unnamedShare) · src/tree-manager.ts recordShare (SHARED_EXPORT_IDS_KEPT 50), renameShare, deleteShare (sharedExportIds zůstává) · src/share-owner.ts listShareChoices (scope ≠ whole → jen celý; noBaseline; privacyUnknown), ownerChangePreview (buildProtectedChangePacket addedWhole: false; empty bez heldBack), ownerChangeFileName, advanceShareBaseline, findPacketTarget (otherShare), ownerPacketTaken · src/share-baselines.ts MAX_BASELINES_PER_TREE 5, enforceRetention, pruneShareBaselines, saveBaselineJson (šifrování zamčené → neuloží) · 12bbe53a src/share-diff.ts applyThreeWay mergeObject fill · strings.ts share.recipientLabel, recipientHint, unnamedShare, changesGroup, changesFor, wholeOnly, changesSince, changesNone, samePrivacyAs, suggestChanges, suggestChangesBtn, noBaseline, earlier, rename, deleteRecord, deleteRecordConfirm, recordMeta, saveChanges, shareDiff.alreadyApplied, otherShareTitle, otherShare · dirigent:spec/179 K3.1 -->

<a id="A7.10.2"></a>
### A7.10.2 Photos and the file's size

Photos are the heaviest part of the file. The dialog tells the file's size before it creates it.

- **Photos:** **Smaller** (default), **Full size**, **No photos**. Smaller: a picture whose longer side is over 1600 px
  goes into the file as a JPEG with the longer side 1600 px; PDF and other documents go as they are. The owner's tree
  does not change, only the copy in the file is made smaller. A portrait's crop fits the smaller photo too. The dialog
  remembers the last choice.
- **Size:** “The file will be about 12 MB (app …, data and 85 photos …).”; for a branch, a person and a list only the
  photos of the cut's people (“… Only photos of the people in this cut.”). While counting “Working out the size…”.
- **Over 20 MB:** “The file is about 27 MB; e-mail may not carry it.” with the buttons **Make photos smaller** (at full
  size photos) and **No photos**, for a share that can get only the changes also **Send only the changes**. The file
  can be saved anyway.
- **A change file** carries only new and changed photos (“Only new and changed photos: 3 photos, smaller.”), with **No
  photos** none (“New and changed photos stay out of the file.”). A smaller copy of a photo that did not change in the
  tree is not a change.
- **Source images** that are only in the research are not in the file ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Controls:** **Send to a relative** › **Photos**; at the relative **Send back** the same.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:37685130, 12bbe53a src/share-photos.ts shrinkMediaForShare (ATTACHMENT_MAX_SIDE 1600, JPEG, shrunkFrom, PDF beze změny, strom beze změny), sharePacketMedia (jen nové a změněné; zmenšená kopie není změna), estimateShareData, SHARE_SIZE_WARN_BYTES 20 MB, shareSizeText · src/attachments.ts ATTACHMENT_MAX_SIDE · src/settings.ts getSharePhotos (výchozí small, poslední volba) · src/ui/share-ui.ts renderSharePhotos, onSharePhotosChange, showSharePacketPhotos, size line (sizeWarn + shrinkPhotos jen u full, noPhotos ne u none) · strings.ts share.photosLabel, photosSmall, photosFull, photosNone, sizeSummary, sizeScoped, sizeCounting, sizeWarn, shrinkPhotos, noPhotos, packetPhotos, packetPhotosNone, packetPhotosOff · dirigent:spec/179 K4.1 -->

<a id="A7.10.3"></a>
### A7.10.3 Send back

The relative who got the file returns it with the button **Send the file back** in the bar above the tree. The window
**Send back: {sender}** has two choices and does not ask about protection.

| Choice | What goes |
|---|---|
| **Only the changes** (default) | a file with the changes since it arrived; the row “Since it arrived: 0.4 MB” |
| **The whole tree (about 12 MB)** | the whole tree as one file; “Only when the changes cannot be sent, e.g. for an older app on the other side.” |

- **The sentence at the top** says what goes: “Sends 2 new people, 1 changed person and 3 photos (0.4 MB). The file is
  added to the tree the share came from.”; for the whole tree “Sends the whole tree as one file, about 12 MB. It opens
  in an older app too; the returned file is added to the tree through the merge guide.” Without changes: “Nothing has
  changed since it arrived.” and the button stays inactive.
- **Protection:** it is not chosen and the default from Settings is not used. The living people the share protected
  stay protected as in the file that arrived; people added by the relative go in full. When the share protected the
  living, the window says so: “Protected living people stay protected as in the file that arrived; people added here go
  in full.” This holds for both kinds of file ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Photos** as in [A7.10.2](#A7.10.2). A password can be given only for the whole tree; a change file has no password.
- **Without the state it arrived in** (a tree from an older version, a deleted state): “The state the tree arrived in
  was not found; the whole tree goes.”
- **Controls:** the bar above the tree › **Send the file back** › **Only the changes** (**Save the file with the
  changes**) / **The whole tree**.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:f3ed60e3, 12bbe53a src/ui/share-ui.ts renderShareBack (backTitle, dlaždice changes/whole, fotky pod rozsahem), renderShareBackTexts (backSummary, backWholeSummary, backNothing → btn.disabled, backCounting), refreshShareScopeOption (bez baseline jen whole, backNoBaseline), submitShareDialog (keepFull addedSinceShare, heldBack) · src/share-owner.ts relativeBackPacket (ochrana sdílení, ne Nastavení; neznámá → data jak přišla, přidaní celí) · strings.ts share.collabSend, backTitle, backChanges, backChangesSize, backWhole, backWholeWhy, backSummary, backWholeSummary, backKeep, backNoBaseline, backNothing, backSave · dirigent:spec/179 K1.1–K1.3 -->
