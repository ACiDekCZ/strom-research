<a id="S11"></a>
# S11 Protecting living people

Details of living people leave the tree into files, onto paper and into shares. The app and the research tell two
kinds of outputs apart. An output **going out** (a file or paper that leaves one's hands, goes to another person or to
another program) always passes through one protection of living people: the same rule of who is living, the same
modes in the same order and the same default mode from Settings. An output **for oneself** (a backup, a transfer,
one's own genealogy program) carries full details on purpose and says so in a sentence. The chapter describes the
Strom app 3.36.0 and the research 1.41.0.

| Output | Kind | Where |
|---|---|---|
| **App with data (HTML)**, **GEDCOM › To share with others**, **Person table (CSV)** | going out | [S11.4](#S11.4), [A7.7](A7-book-pages-and-export.md#A7.7), [S6.6](S6-tree-from-another-program.md#S6.6) |
| **Send to a relative** and the change packet | going out | [S11.4](#S11.4) |
| **Poster** | going out | [S11.4](#S11.4) |
| printing a view (Ctrl+P, the browser's print) | going out | [S11.4](#S11.4) |
| **Family book**, **Linked pages** | going out | [A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5) |
| the **Family pages** window and its print | going out | [S11.4](#S11.4) |
| **Person page**: window, print, **Save as HTML** | going out | [S11.4](#S11.4), [A7.6](A7-book-pages-and-export.md#A7.6) |
| **Save house page** | going out | [S10.3.2](S10-houses.md#S10.3.2) |
| **Tree check**: **Print**, **Save HTML** | going out | [S11.4](#S11.4), [A5.1.5](A5-tree-check.md#A5.1.5) |
| **Statistics**: **Export CSV** | going out | [S11.4](#S11.4), [A13.5](A13-tree-statistics.md#A13.5) |
| the Table's export (CSV, XLSX), the list CSV | going out | [A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9) |
| **Give a family tree** | going out | [A7.9.2](A7-book-pages-and-export.md#A7.9.2) |
| research: `strom export gedcom --living` | going out | [S11.7](#S11.7) |
| research: `strom export gedcom --person` | going out | [S11.8](#S11.8), [S11.8.1](#S11.8.1) |
| **Data backup (JSON)**, **Save to file**, **Backups** | for oneself | [S11.5](#S11.5), [S6.5](S6-tree-from-another-program.md#S6.5) |
| **GEDCOM › Back to {program}**, GEDCOM for the research | for oneself | [S11.5](#S11.5), [S6.6](S6-tree-from-another-program.md#S6.6) |
| research: `output/tree.ged`, `strom pack` | for oneself | [S11.5](#S11.5) |

- **Limits:** channels inside are not outputs and the protection does not concern them: the bridge between the app
  and the research, the phone in the network and the research's agents.
- **From app 3.36.0** all outputs going out pass through one protection with the same steps, printing a view, the
  print of the Tree check and the CSV of Statistics too. With **Leave out the living** a file leaves them out, a
  drawing leaves an empty card, a text names them as **Hide names** and then leaves them out, and a list of names
  (the house page, the CSV of Statistics) names them as **Hide names**.

<!-- zdroj: dirigent:spec/151-soukromi-zijicich-ve-vystupech (Princip 1–4, Kde se to ukáže) · app:61f9b492, 11d35186, 47500acc, fe52bfb2, bda4fd2c, fbc447a0, 355a550d, 51223455, 0ad8f5e9 (ověřeno na 988b0f86) · src/privacy.ts applyOutputPrivacy · src/ui/privacy-block.ts privacyBlockHtml · strings.ts privacy.label · CHANGELOG.md aplikace 3.33.0 · research:ccfe4110, 8a0fed12 src/gedcom/privacy.ts, src/commands/output.ts · CHANGELOG.md výzkumu 1.38.0 -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts OutputKind (print, treeHealth, statsCsv, sharePacket), OUTPUT_STEPS omit file/blank/textNames/names · 8a478dca src/ui/view-print-ui.ts · de24f68d src/ui/tree-health-dialog-ui.ts · d484e066 src/ui/tree-stats-ui.ts · dirigent:spec/166 K1.5 -->

<a id="S11.1"></a>
## S11.1 Who is a living person

One rule applies to all outputs of the app and the research. It decides in this order:

1. A person marked by hand as deceased (**Deceased**) is deceased. A person whose **Deceased** was unticked by hand is
   living.
2. A person with a record of death is deceased: a date, place, address, cause or age at death, or a burial or
   cremation. A burial or cremation without a date of death thus means a deceased person.
3. A person without any clue to the year of birth is living (the safe choice).
4. Otherwise the person is living when fewer than 110 years have passed since their latest possible year of birth.

- **The latest possible year of birth:**
  - each date counts by the latest year it can mean: a range by its end, "after the year X" gives no bound;
  - the person's own dates and events;
  - the start of a union and its events (banns, a household census): at least 14 years before them. The end of a
    union (a divorce filed, an annulment) does not count;
  - children: a parent is at least 12 years older than a child, across all generations.
- **The research** judges the same from the full GEDCOM file of the whole tree: a death is any line `DEAT`, `BURI` or
  `CREM`; the clues are the person's dated facts (except `CHAN` and own tags `_`), the family's facts `FAM` (except
  `DIV`, `DIVF`, `ANUL`) and children. A manual **Deceased** without a date and place of death is written by the app's
  GEDCOM file as `1 DEAT Y`; a **Deceased** unticked by hand is not in the file. The app and the research share a
  table of cases in their tests; it also goes through the app's GEDCOM file and back with the same result.
- **Import of a GEDCOM file:** a bare `DEAT`, a bare `BURI` and `BURI Y` mean a deceased person, even without a
  date.
- **Limits:**
  - the mark † at a person in the tree was a different rule up to app 3.35.0 (presumed deceased after 120 years) and
    did not control the protection. **From app 3.36.0** the cards and the Timeline draw † by this rule (110 years):
    whoever is not living has †; a placeholder does not. A descendant's death alone does not mark an ancestor as
    deceased;
  - the research has its own rule of 100 years for steering its own work (living people are not researched); it
    does not apply to outputs;
  - a placeholder person does not count among the living.
- **Controls:** the checkbox **Deceased** when editing a person; when a relative is added it is ticked by itself once
  a date or place of death is filled in. The help of the protection block sums the rule up and leads here.
- **Since:** app 1.2.0 (before as [A7.1](A7-book-pages-and-export.md#A7.1)); burial and cremation as death, date
  ranges by their end and the research: app 3.33.0, research 1.38.0; † by this rule app 3.36.0
- **From app 3.40.0:** the output of a cut (one family line, **Person’s family tree**, a branch) judges who is living
  by the whole tree it comes from, the same as the research's export: descendants outside the cut also give the latest
  possible year of birth. The protection mark in a GEDCOM file counts the same living people.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson (isDeceased true/false, hasDeathRecord, bez meze = žijící, ASSUMED_MAX_AGE 110), inferBirthUpperBounds (latestYearOf, UNION_END_EVENTS, MIN_MARRIAGE_AGE 14, MIN_PARENT_AGE 12, fixpoint), countLivingPersons (bez isPlaceholder), presumedDeceasedSet · src/ui/person-modal.ts:2118 (deceasedToggled → isDeceased) · src/ged-exporter.ts:1892 (isDeceased true) · app:f7c4aabd src/__tests__/living-rule-cases.test.ts (ruční Zemřel/a → DEAT Y a zpět; holé DEAT, holé BURI, BURI Y → zemřelá) · src/ged-exporter.ts writePerson (1 DEAT Y), src/ged-parser.ts case 'DEAT' (deceased) na app:c10e7295 · strings.ts privacy.who, person.deceased · research:ccfe4110 src/gedcom/privacy.ts ASSUMED_MAX_AGE, MIN_PARENT_AGE, MIN_MARRIAGE_AGE, latestYear, OWN_FACT, ENDS, livingOf · src/core/review.ts livingBorn, DEATH_AFTER_YEARS (beze změny) · test/fixtures/living-rule-cases.json (obě repa) -->
<!-- zdroj: 3.36.0: app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let s mezemi narození stromu; ne zástupné; T35 úmrtí potomka předka neoznačí), src/timeline.ts · dirigent:spec/166 K2.8, C10 -->

<a id="S11.2"></a>
## S11.2 Protection modes

Every output going out offers the same modes in the same order.

| Mode | The name of a living person | What stays |
|---|---|---|
| **Full details** | unchanged | everything |
| **Initials + birth year** | initials of the given name and surname; the married surname only an initial | year of birth |
| **Surname only** | "Living person" and the surname | – |
| **Hide names** | "Living person" without a surname | – |
| **Leave out the living** | the living are not in the output | – |

- **What a mode other than Full details removes from living people:** dates, places, addresses, ages and the cause;
  notes, stories, the photo and the original of the portrait; events, citations, name variants, titles, married
  surnames, the open question, e-mails, REFN, the research's data and the record of adding and changing.
- **Couples:** a union in which at least one partner is living loses its dates, place, address, ages, note,
  witnesses, stories, citations, events and the couple's photo. Initials keep the year the union began.
  - **From app 3.36.0:** a union of two protected living partners has no year, not even under Initials. With a
    deceased or fully shown partner the year stays. This holds in all outputs; the research does the same from 1.41.0
    ([S11.7](#S11.7)).
- **From app 3.36.0 – godparents and witnesses:** a godparent or witness of an event who refers to a protected living
  person keeps the role and the reference in the output, but not the name and note written from the register (JSON,
  HTML, **Send to a relative**, the gift, GEDCOM). With **Leave out the living** they disappear from the event
  entirely, and GEDCOM does not name them even as a witness.
- **From app 3.39.0 – lists of people:** the note on a protected living person in a list with a highlight
  ([A11.11.1](A11-lists-of-people.md#A11.11.1)) is left out of an output like the person's own notes (HTML, **Send
  to a relative**, family pages, export, the gift). A list note names a protected living person (by name and number
  P…) only as the output shows them. An output without notes also leaves out the notes of lists. The gift leaves
  protected living people out of the lists entirely and hides a note that names one of them
  ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
- **The deceased:** stay complete in all outputs and under every mode, sources, citations and attachments included.
  A source cited only by a living person drops out; attachments of living people and of their unions drop out.
- **The living in the texts of the deceased (an app newer than 3.41.0):** the full name of a protected living person
  (inflected too), their nickname and their number in the research are written in the notes, stories, events,
  witnesses and sources of the deceased the way the protection writes them (“J. H.”). A first name or a surname alone
  and the name of a deceased namesake stay. The tree in the app and Full details do not change; when a shared file
  comes back into the tree, the shortened text does not overwrite the original.
- **Further:** the history of merges does not go into a protected output; a house where people of the last ~100
  years lived loses its name ([S10.3.2](S10-houses.md#S10.3.2)).
- **Limits:** under the first four modes the structure always stays: people, relationships and sex. The text of
  stories is not rewritten up to app 3.41.0, in a newer one only the names of protected living people (above): a
  living person's story drops out with their details, a house's story is governed by the output's switch
  ([S10.14.2](S10-houses.md#S10.14.2)).
- **Leave out the living** (from app 3.35.0) removes the living entirely, from the structure too. The mode's
  sentence: "Living people are not in the output: a file leaves them out, a drawing keeps an empty card without text,
  a text does not mention them."
  - **A file** (GEDCOM, JSON, HTML, **Send to a relative**): a living person is not in it and nothing points to
    them. A couple of two deceased stays whole. When children stayed in the union of a living partner, a placeholder
    person "?" stands in place of the partner; a placeholder person who no longer stands at anyone drops out;
  - **a drawing** (the poster, the fan and the other views on the poster): a living person stays as an empty card
    without text, so that the drawing keeps its shape. The poster's footer does not name the central person when
    they are living;
  - **a text** (the family book, the linked pages and the Family pages window, the person page, the house page):
    nothing is written about the living; they drop out also as godparents and witnesses;
  - **a table** (the Table's export and the list CSV): a living person has no row.
- **The count under the choices** (from app 3.35.0): the line "The output includes 3 living people: Initials + birth
  year", under Leave out the living "3 living people left out". It changes with the choice.
- **Controls:** the block **Protecting living people** in the output's dialog: the heading, where the mode comes from
  ([S11.3](#S11.3)), the help **?** (it leads to this chapter S11, as does the help of the row in Settings), the
  choices and the mode's sentence with "The deceased stay complete, sources
  included." On a phone the choices have short names (**Full**, **Initials**, **Surname**, **No names**,
  **No living**).
- **Since:** app 1.2.0 (before as [A7.2](A7-book-pages-and-export.md#A7.2)); uniform names, order and the sources of
  the deceased in all outputs app 3.33.0; **Leave out the living** and the count under the choices app 3.35.0
- **From app 3.36.0 – the research's texts:** a protected file (**App with data (HTML)**, the JSON of a scope,
  **Send to a relative**, the gift, the research's trace in GEDCOM [A7.9.7](A7-book-pages-and-export.md#A7.9.7))
  carries the research's hypotheses of the deceased. Their texts (title, note, versions, decision) say no more of a
  protected living person than the rest of the file:
  - the whole name (in any order and form, also without diacritics) has the form from the file: initials, "Living
    person" with or without the surname; a person the file does not have, "living person (left out)";
  - the research number (P…) of a person who has none in the file disappears from the joins and from the links of
    the versions; in the text the name from the file stands in its place, "…" for a person left out;
  - a given name or a surname alone is replaced by "…", unless someone the file names unchanged carries it too;
  - for a cut (**Person’s family tree**, the gift, a branch) the same holds for the living of the whole tree outside
    the cut; the names of the deceased outside the cut stay;
  - **Limits:** the forms of names are recognised approximately (common endings in cs, pl, de, en); a word of a name
    at the start of a sentence is taken as a name. With **Full details** the texts do not change.
  - **From research 1.41.0** the same holds for the research's trace in `strom export gedcom --person … --extended`
    ([S11.8.1](#S11.8.1)): the questions and versions of hypotheses.
  - **From app 3.37.0** the same holds for the research's conflicts of the deceased: the title, the claims, the
    decision, the reason and the device's name ([R5.6.7](R5-conflicts.md#R5.6.7)); the numbers of protected people
    disappear from the conflict. This applies to the Gift app too.

- **From app 3.40.0:** a frame on a picture that names a protected living person does not link to the person in an
  output that protects the living; with **Leave out the living** and for a person outside the cut, the output leaves
  out the frame and the suggested frame entirely.
- **From app 3.44.0:** the full name of a protected living person is shortened in places, addresses and house names
  too, and in notes, in an age and in a date written in words. Real dates stay. When the shared file comes back, an
  unchanged place and text have their original form in the tree again ([A8.5.3](A8-merging-trees.md#A8.5.3)).

<!-- zdroj 3.44.0: app:2d3e948da, be8e97bfc · tester B078 -->
<!-- zdroj 3.40.0: app:7e1a49d3 src/privacy.ts protectPhotoRegions (regions personId/suggestPersonId; omit a řez vynechá rámeček) · 9b0790db src/output-privacy.ts cutLivingIds, protectForOutput s whole, značka soukromí GEDCOMu · CHANGELOG.cs.md 3.40.0 „Drobné opravy“ -->
<!-- zdroj 3.39.0: app:c4cc991c src/privacy.ts, src/output-privacy.ts (personNotes jako vlastní poznámky osoby ve všech výstupech; poznámka upozornění jmenuje žijící jako výstup; bez poznámek i poznámky seznamů) · src/gift-alerts.ts · dirigent:spec/189 K1.6 -->
<!-- zdroj: app:61f9b492 src/privacy.ts PRIVACY_ORDER, privacyModeLabel, stripDetails, stripPartnershipDetails, applyLivingPrivacy (merges, house name, keepDeceasedSources) · fe52bfb2 applyOutputPrivacy (keepDeceasedSources: true všude) · src/ui/privacy-block.ts privacyBlockHtml, privacyDescText · strings.ts privacy.label, modeFull, modeInitials, modeMinimal, modeAnonymous, short, desc.*, deceasedStay, livingPerson · app:24f94c3e nápověda bloku a řádku Nastavení → S11 · dirigent:spec/151 K1.2, K1.4, Mimo rozsah (vyprávění) -->
<!-- zdroj: 3.36.0: app:a9d624e0 src/privacy.ts stripPartnershipDetails (Iniciály: rok jen bez dvou chráněných žijících) · aaafe612 src/privacy.ts (účastník odkázaný na chráněnou žijící osobu: role a odkaz, bez jména a poznámky z matriky; omit → účastník pryč), src/ged-exporter.ts _WITN · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.1, B3 -->
<!-- zdroj: app:a85c48b3 src/privacy.ts PRIVACY_ORDER (omit páté), textPrivacyMode, omitLivingPersons (pár zemřelých celý, „?“ místo žijícího partnera s dětmi, osiřelá zástupná vypadne), omitLivingForText (i kmotři a svědci), applyOutputPrivacy omitAsBlank (kresba: prázdná karta) · src/ui/privacy-block.ts privacyCountText (omit → outputOmitted, jinak outputCount) · src/ui/table-view/table-privacy.ts (omit bez řádku) · src/family-pages-html.ts:216, src/book.ts:237, src/person-page.ts:575, src/house-page.ts:389 omitLiving · strings.ts privacy.modeOmit, short.omit, desc.omit, outputCount, outputOmitted · CHANGELOG.cs.md 3.35.0 „Vynechat žijící“ · dirigent:spec/151 P2 -->
<!-- zdroj: app:93007c71 src/privacy.ts applyOutputPrivacy (mode ≠ full → protectResearchRefs, whole → cutOutside), cutOutside · src/gift-research-trace.ts protectResearchRefs (čísla z joins, join, island.hypos, links/inTree verzí; scrubTexts hypotéz), livingNames (celé jméno → shownName v souboru / omitted, P… → jméno nebo „…“, slovo samo → „…“ jen bez nositele v souboru, NAME_ENDINGS, capitalized, deceased mimo výřez zůstanou) · src/gift-tree.ts giftProtectedData · src/export.ts:431 (share.whole) · strings.ts giftTree.trace.omitted · dirigent:prace/1203-app-163-vyrez-opravy, 1203-app-163-texty-zijicich, 1203-app-163-zijici-mimo-vyrez, 1203-app-163-nositele-jmen · dirigent:spec/163 K1.4 · app:b09c4c6e, 75439ba2 -->

<a id="S11.3"></a>
## S11.3 The default protection from Settings

All outputs going out have one default mode: **Settings › Data and privacy › Protecting living people in outputs**,
by default **Initials + birth year**. The choice in a dialog applies to that one output. From app 3.35.0 **Leave out
the living** can be chosen as the default too.

- **It is prefilled by** the export (HTML, GEDCOM to share, CSV), **Send to a relative**, the poster, the Table's
  export, saving the house page and the gift. The block then says "default from Settings" at the heading, with a link to
  Settings; after a change by hand this disappears.
- **For each tree the choice is remembered by** the family book and the linked pages (together) and the person page.
  When a tree has no choice yet, they take the default from Settings. A
  remembered choice has "last used for this tree" at the heading.
- **The Family pages window** starts from the choice of the tree's book and pages, otherwise from the default in
  Settings. A change in the window applies only to the window and is not written back.
- **The poster** takes the default from Settings when first opened and then keeps the last choice while the page is
  open (up to app 3.35.0; after that see the memory below).
- **The gift:** **Other living people** start from the default in Settings ("default from Settings"). The gift
  remembers the choice for the person or couple on this device; it writes "last used for this tree" only when it
  already has a choice for these recipients, not the first time ([A7.9](A7-book-pages-and-export.md#A7.9)).
- **From app 3.36.0 – memory of the choice:** four groups of outputs remember the choice for each tree in the same
  way, each on its own: the family book with linked pages (also the start of the window **Family pages**), the person
  page, the poster with printing a view, and the gift (the start of **Other living people** for new recipients; the
  memory for the person or couple stays).
  - the mode the output went out with is remembered; when it was the mode from Settings, nothing is remembered and
    the output goes by Settings again next time;
  - a remembered milder mode holds while Settings do not change. A stricter mode set in Settings after the choice
    wins;
  - the poster remembers the choice for the tree at once when it is made, even after the page is closed;
  - the book, the pages and the person page remember the choice only when the output has living people. Initials
    the person page of app 3.35.0 wrote without a choice do not override stricter Settings;
  - the other outputs (HTML, **Send to a relative**, GEDCOM, CSV, the Table's export, the house page, Statistics,
    the Tree check) always start from the default in Settings.
- **Without living people:** when no living person is in the output, the block is folded into the sentence "There
  are no living people in this output." and the output goes with full details. A person page without living people
  starts with Full details.
- **Limits:** backups and transfers stay complete, Settings do not govern them ([S11.5](#S11.5)). House locations
  have their own setting **House location in outputs** ([S10.3.4](S10-houses.md#S10.3.4)).
- **Controls:** **Settings › Data and privacy › Protecting living people in outputs**; the link "Settings" in the
  protection block.
- **Since:** app 3.33.0; defaults by output before in [A7.2.1](A7-book-pages-and-export.md#A7.2.1)

<!-- zdroj: 3.36.0: app:8073b997 src/output-privacy-default.ts (GROUP book/familyPages, personPage, poster/print, gift; outputPrivacyKey strom.outputPrivacy.{treeId}; rememberOutputPrivacy jen režim mimo Nastavení; defaultOutputPrivacy; ostatní výstupy z Nastavení) · src/output-privacy.ts rememberedOutputPrivacy (stricterThan, settings beze změny, IMPLICIT_DEFAULT bez chosen), outputPrivacyEntry · 61e88f95 src/person-page.ts (bez žijících nic, chosen) · dirigent:spec/166 K1.4, K1.5, C9 -->
<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy (výchozí initials), index.html output-privacy-setting · src/ui/privacy-block.ts originHtml (settings | tree), noLiving · strings.ts privacy.settingTitle, settingDesc, originSettings, originSettingsLink, originTree, noLiving · src/ui/encryption-ui.ts exportPresetPrivacy, exportPrivacyTouched · bda4fd2c src/ui/share-ui.ts, src/ui/export-image-ui.ts posterPrivacyChoice, src/ui/gift-tree-ui.ts (originTree) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, others = Nastavení → settings, jinak nic) · 355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), src/ui/family-pages-ui.ts windowPagesPrivacyPreset, src/ui/person-page-ui.ts:718, src/person-page.ts personPageExportPrivacy · 51223455 src/ui/house-page-ui.ts:578 · fbc447a0 src/ui/table-view/table-ui.ts showTableExport -->

<a id="S11.4"></a>
## S11.4 Outputs going out

Every output going out has the block **Protecting living people** ([S11.2](#S11.2)) with the default mode by
[S11.3](#S11.3). The details of the dialogs are with the outputs; here only what differs where.

- **Export:** **App with data (HTML)**, also **Export as app** for all trees, **GEDCOM › To share with others** and
  **Person table (CSV)**. The living are counted within the export's scope (whole tree, view, list, a person's
  family tree). A choice made by hand stays after switching the format ([A7.7](A7-book-pages-and-export.md#A7.7),
  [S6.6](S6-tree-from-another-program.md#S6.6)).
- **Send to a relative:** the default from Settings at each opening; the living are counted within the scope (whole
  tree, branch, person). A change file has no choice: it goes with the same protection as the share it belongs to
  ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
  - **From app 3.38.0:** a share whose protection is not known (a share from an older version) goes only whole; the
    default from Settings is not put in place of the share's protection. People added by the owner since the share
    go in the change file protected the same way as in the share, never in full. **Send back** at the relative does
    not choose the protection: the living people the share protected stay protected, people added by the relative
    go in full ([A7.10.3](A7-book-pages-and-export.md#A7.10.3)).
- **Poster:** the dialog **Export as poster** (SVG, PNG, Print / PDF). The living are counted among the people of the
  poster. The mark † and the colours of family lines come from the protected data: only people the rule
  [S11.1](#S11.1) holds deceased have †.
- **Family book** and **Linked pages:** the living are counted in the whole tree. The cover of a protected book says
  "Details of living people are shortened."; with Full details the pages warn that they will carry details of living
  people ([A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5)).
  - **From app 3.35.0** with **Leave out the living**: the cover says "Living people are left out." A book whose
    starting person is living has only "Ancestors", "Descendants" or "Family tree" in its title, without a name. A
    selection with only living people has nothing to show ("Only living people are in this choice, and “Leave out
    the living” leaves them out: nothing is left to show.").
- **The Family pages window:** the choice in the window's bar **Protection: {mode} ▾** (on a phone the first item of
  **⋯**), only when there are living people in the window. The window and its print show the pages by it.
- **Person page:** the window has the same choice in the bar before **Print**; the window and the print follow it
  ("The window and its print follow this choice. Prefilled from saving the person page."). **Save as HTML** has the
  block after the file name and under it a line on whom it concerns ("Applies to living people only: …")
  ([A7.6](A7-book-pages-and-export.md#A7.6)).
  - **From app 3.35.0:** the page of a living person under **Leave out the living** has nothing to show and the file
    is not saved ("“Leave out the living” leaves this person out: the page has nothing to show and no file is
    saved.").
- **Print** from the Family pages window and from the person page has, under protected pages, the footer "… ·
  protected: {mode} · page N", only when there are living people on them.
- **Save house page:** the names of living people and of people of the last ~100 years by the mode
  ([S10.3.2](S10-houses.md#S10.3.2)).
- **The Table's export** (CSV, XLSX) and **List CSV:** the row of a living person stays; it has the name by the mode,
  the year of birth only under Initials and the columns **#** and **Done**, the other columns are empty ("Living
  people: name as protected, other columns empty."). A protected XLSX has no colours or comments of findings. The
  Table on screen does not change ([A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9)).
- **Give a family tree:** the same names and order of modes for **Other living people**; the recipient's household
  and the exceptions go in full ([A7.9.2](A7-book-pages-and-export.md#A7.9.2)). From app 3.35.0 with **Leave out the
  living** the package carries only the living shown in full; the other living are not in it and the summary does
  not count them even among the people (in short "left out").
- **A protected file** (HTML, JSON, GEDCOM) carries a mark of how many living people it protects
  ([S11.6](#S11.6)).
- **Save house page** with **Leave out the living** (from app 3.35.0): the living are not on the page and are not
  counted.
- **From app 3.36.0:**
  - **Send to a relative › Only the changes since the last share:** the change packet carries houses, lineage
    corrections and lists of people too (added, changed, removed); the recipient's older app skips them. The preview
    counts them ("2 houses", "1 lineage correction", "1 list of people"). The packet passes through the same steps
    of protection as the first file and carries no more than it; a house location hidden by hand it never carries,
    not even with Full details;
  - **lists of people** in a protected file (HTML, JSON, **Send to a relative**, the gift) name the living in the
    title and in the rule's person as the file does;
  - **printing a view:** when the tree has living people and the print mode is not Full details, Ctrl+P (⌘P on a Mac)
    does not print the screen. In the tree, the fan, the timeline and the other views except the map and the Table it
    opens the poster dialog (the mode chosen for the poster and print in the tree, otherwise from Settings); in the
    window of a person page it starts the page's protected print; in the map and the Table it says "Living people are
    protected in prints: this view does not print with them. The tree, the fan and the timeline print through Export
    poster › Print / PDF." Printing from the browser's menu prints only this sentence instead of the view (in views
    with a poster "Living people are protected in prints: this view prints through Export poster › Print / PDF.").
    Without living people and with Full details printing does not change;
  - **Tree check:** **Print** prints the same protected document as **Save HTML**, never the window with full names.
    The window has the line "Print and Save HTML: The output includes 3 living people: Initials + birth year ·
    default from Settings". The living are named by the mode from Settings; the report's lines come from the
    protected tree ([A5.1.5](A5-tree-check.md#A5.1.5));
  - **Statistics › Export CSV:** counts the scope without protected living people under every mode except Full
    details; it names the scope's person by the mode. Under the description is the line "Living people not counted:
    3 · Initials + birth year · default from Settings". The mode is always from Settings; the window Statistics still
    counts everyone ([A13.5](A13-tree-statistics.md#A13.5));
  - **the Table's export:** the research columns are read from the protected data; the texts of waits, the agent's
    work, the queue and conflicts name the living as the file does ([A6.7.14](A6-views.md#A6.7.14));
  - **the family book, pages and person page:** the title of the book **Person’s family tree** whose person is a
    protected living person comes from the protected tree ("Family tree of " with the name by the mode); the texts
    of the research's hypotheses (title, note) name the living as the output does, except Full details
    ([S11.2](#S11.2));
  - **family pages of selected people** (a list, a selection, a family): when a protected living person is among
    them, the introduction says "Pages of living people are not included." and these people have no page.
- **From app 3.37.0:** a protected living person and a couple with that person have no reliability mark; an output
  that protects the living (HTML, JSON and GEDCOM export, pages, the person page, **Send to a relative**, the Gift)
  leaves out the states, origin, confirmations, verifications and imports of their facts. The topic **How the facts
  are backed** in Statistics counts them as the outputs do: without the living protected by Settings
  ([S7.11.2](S7-reliability-and-verification.md#S7.11.2), [A13.7](A13-tree-statistics.md#A13.7)).
- **Limits:** without living people in the output everything goes with full details and there is no mark.
- **Since:** app 3.33.0; **Leave out the living** app 3.35.0; the change packet with houses and lists, printing a
  view, the Tree check, the CSV of Statistics, the Table's export and the book's texts app 3.36.0
- **From app 3.38.0:** the protection of a share also holds for what comes back. In a reply to **Send to a relative**
  the tree's living people are protected when the share protected them: they do not overwrite names or dates in the
  tree. What the relative changed at protected living people is not in the change packet; the packet carries only at
  whom and which details, without values, and the preview and the guide show them as not taken over
  ([A8.5.2](A8-merging-trees.md#A8.5.2)). The same holds for houses the share protected with their living residents:
  their changes are not taken over and the preview and the guide name them. When the share's protection is not known
  (a share from an older version), names from initials and shortened dates of people who look protected in the reply
  do not overwrite the tree's details.

<!-- zdroj 3.38.0: app:24a07080 src/share-owner.ts listShareChoices (privacyUnknown → jen celý), ownerChangePreview (addedWhole false), relativeBackPacket · src/ui/share-ui.ts renderSharePrivacyBlock (samePrivacyAs, backKeep jen při privacy ≠ full), submitShareDialog keepFull addedSinceShare · src/share.ts looksProtected · strings.ts share.samePrivacyAs, backKeep (samePrivacy a privacyUnknown odstraněny) · dirigent:spec/179 K1.2, K3.1, K5.2, K5.3 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds · 7aeea9b2, 51dce35c src/share-diff.ts heldBack · strings.ts shareDiff.sectionHeldBack, heldBackNote · dirigent:prace/1210-app-ux-opravy C8, C9 -->
<!-- zdroj: app:11d35186, fe52bfb2 src/ui/encryption-ui.ts exportPresetPrivacy, exportLivingCount, src/ui/import-export.ts:589 (applyLivingPrivacy, privacyMarkFor) · bda4fd2c src/ui/share-ui.ts (getBaselinePrivacy ?? Nastavení), strings.ts share.samePrivacy, share.privacyUnknown, share.scopeChanges · src/ui/export-image-ui.ts posterPrivacyMode, :475 (deceased = !living) · 355a550d src/ui/book-ui.ts, strings.ts book.coverProtected, familyPages.privacyWarn · src/ui/family-pages-ui.ts winPrivacy, windowSetLiving · src/ui/person-page-ui.ts pv-compact, strings.ts privacy.compactPrefix, windowLine, personPage.privacyWho · 0ad8f5e9 src/ui/privacy-block.ts windowPrintFooterCss, privacy.printProtected, printPage · 51223455 src/ui/house-page-ui.ts · fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null), table-ui.ts exportPersonListCsv, strings.ts table.exportPrivacyWhat, exportListTitle · src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel) -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts protectForOutput, OUTPUT_STEPS (sharePacket jako share, shared: ručně skrytá poloha domu nikdy; treeHealth z chráněného stromu) · 1e30adb1 src/share-diff.ts (domy, úpravy rodů, seznamy osob; nepovinná pole), src/output-privacy.ts protectTreeLists, strings.ts share.packet houses, lineageFixes, personLists · 8a478dca src/ui/view-print-ui.ts (isPrintShortcut, isPosterView: ne map a table, viewPrintProtected mode ≠ full a žijící, person-page-modal → printPersonPage, beforeprint print-living-note), strings.ts poster.printLiving, printLivingOther · de24f68d src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode), src/ui/tree-health-dialog-ui.ts healthPrivacyLineHtml, strings.ts health.outputsLine · d484e066 src/ui/tree-stats-ui.ts exportTreeStatsCsv (statsExport, SettingsManager.getOutputPrivacy), strings.ts treeStats.export.livingLeftOut · a7493cf5 src/ui/table-view/table-privacy.ts (sloupce výzkumu z chráněných dat) · 4f704057 src/book.ts bookTitlePage (titleData = chráněný strom), src/person-page.ts, src/family-pages.ts (protectResearchRefs) · dd03f315 strings.ts familyPages.selLivingNote · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.2, K1.3, K1.5, K1.6, C3, C7, C8 -->
<!-- zdroj: app:a85c48b3 strings.ts book.coverOmitted, titleAncestorsOnly, titleDescendantsOnly, titleGiftOnly, omitNothing, personPage.omitLeft, giftTree.statShort.omit · src/book.ts:222 (žijící výchozí osoba: název bez jména), :237, :314 · src/person-page.ts:575 · src/gift-guide.ts:229 (omit: jen domácnost a výjimky, omitted) · src/house-page.ts:389 omitLiving · src/settings.ts:816 (omit jako výchozí) -->

<a id="S11.5"></a>
## S11.5 Outputs for oneself

Outputs for backup and transfer carry full details of all people, the living too. When the tree has living people,
they say so in a sentence: "Contains all details of living people – for an own backup or transfer, not for sharing."

- **Data backup (JSON)** and **Export all trees › Export as JSON:** start with **Full details**, without an origin
  and with the sentence; the block can be changed. A protected backup carries the mark ([S11.6](#S11.6)).
- **Backups** (the window **Backup history**): the sentence under the window when the tree has living people
  ([S6.5](S6-tree-from-another-program.md#S6.5)).
- **GEDCOM › Back to {program}:** no protection block; instead the sentence and the count: "The file contains data of
  N living people. It belongs only in one's own program." ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **GEDCOM for the research:** **Send changes to the research › Export GEDCOM** has the sentence in the confirmation.
- **Save to file** (the quick save, Ctrl+S) does not change: a full JSON without the block and without the sentence
  ([S8.1](S8-where-the-data-are.md#S8.1)).
- **Research:** `strom export gedcom` writes the full `output/tree.ged` (and the file for the Strom app) as before and
  prints the sentence; `strom pack` prints the sentence too. The help of both says so.
- **Limits:** in the app the sentence shows only for a tree with living people; the research prints it with every
  full file.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: app:47500acc src/ui/encryption-ui.ts isSelfFormat (json, all), exportPresetPrivacy (full, origin null), :853 self · src/ui/export-gedcom-ui.ts:196 export-back-living (selfOnly + exportGed.livingNote) · index.html:40323 snapshots-self, src/ui/snapshots-ui.ts:76 · src/ui/research-ui.ts:3388 offerResearchGedcom selfLine · strings.ts privacy.selfOnly, exportGed.livingNote, research.sendHowTitle, sendExportGedcom · research:ccfe4110 src/commands/output.ts (ui.living.all u plného souboru), src/commands/pack.ts, src/cli/ui.ts ui.living.all · dirigent:spec/151 K3.1 -->

<a id="S11.6"></a>
## S11.6 A protected file and its import

A file with living people protected says which mode made it and how many living people it protects. Such a file is
never a source of changes to a tree: the missing details of living people would look deleted.

- **The mark:** GEDCOM in the header `1 _STROM_PRIVACY initials|surname|hidden|omit` and `2 _LIVING N`; JSON and the
  data of an HTML file the field `privacy` (`mode`, `living`). In the file the modes are named as in the research:
  Surname only `surname`, Hide names `hidden`. Full details and an output without living people have no mark.
  A protected file never carries a link to a research.
- **Import in the app:**
  - the GEDCOM import summary, **Import as new tree** and the first step of the merge guide say: "The file is
    protected ({mode}): the details of N living people are missing from it."; a file with **Leave out the living**
    (`omit`, from app 3.35.0 and research 1.40.0): "The file is protected ({mode}): it leaves out N living people.";
  - the guide starts with the choice **Make a new tree from it**; the new tree is named "{file} (protected copy)";
  - with **Add to a tree** the first step adds "The living are added as protected (without details)." A joined
    protected person does not overwrite names or dates in the tree;
  - the link of a JSON to a research is not taken over;
  - a protected research file never opens as the research's tree nor updates it, and live following refuses it; it
    goes only to the import guide ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1), [A8.6](A8-merging-trees.md#A8.6)).
- **Research:**
  - `strom sync` refuses a protected GEDCOM and an app JSON with the field `privacy`: "{file} is a file with the
    living protected ({mode}): the details of N living people are missing in it — never a source of changes", with
    the advice to take a full export from the app;
  - `strom intake` keeps it only as material and does not take it into the tree.
- **Since:** app 3.33.0, research 1.38.0; `omit` app 3.35.0, research 1.40.0

<!-- zdroj: app:a85c48b3 strings.ts privacy.importProtectedOmit · research:96d9f9d6 src/gedcom/privacy.ts (omit, _STROM_PRIVACY omit) -->
<!-- zdroj: app:47500acc src/privacy.ts PrivacyMark, PRIVACY_MARK_FIELD, privacyFileMode, parsePrivacyFileMode, readPrivacyMark, privacyMarkFor, privacyMarkJson, protectedPersonIds · src/ged-exporter.ts _STROM_PRIVACY, _LIVING · src/ged-parser.ts:5661 privacyMarkOf · src/ui/import-export.ts:607 (bez research), :818 openGedcomGuide protectedImport, :977 gedcom-protected, :1436 pendingImportPrivacy (bez research), :1500 protectedCopyName, :1930 import-tree-protected · src/merge/ui.ts:233 (initialMode new), :726 protectedIds · src/merge/plan.ts:306, :496 · src/merge/write.ts:106 newTreeName · src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge · src/ui/research-ui.ts:2869, :4394, :4990 header.protected · strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName · research:ccfe4110 src/gedcom/privacy.ts jsonPrivacyOf, treeFilePrivacyOf · src/core/sync.ts:1738 tree.protected · src/commands/intake.ts:328 ui.intake.protected · src/cli/ui.ts ui.error.tree.protected -->

<a id="S11.7"></a>
## S11.7 Protection in the research's files

`strom export gedcom` writes full files into `output/` as before. A file to share with living people protected is
made by the option `--living`, or by the setting `gedcom.living`. From research 1.41.0 every file going out (`--out`
outside the research folder) protects the living without an option too: with Initials, like the app's outputs.

- **Modes:** `--living initials` (initials + birth year), `surname` (surname only), `hidden` (names hidden), `omit`
  (leave out the living, from research 1.40.0), `full` (full data); the app's names `minimal` and `anonymous` work
  too. A bare `--living` takes the setting `gedcom.living`, and when it is full, `initials`. An unknown mode is an
  error.
- **What a protected file carries:**
  - a living person the name by the mode, sex and links; under Initials the year of birth;
  - a family with a living partner the partners, children and the fact of a marriage or divorce; under Initials the
    year of marriage. From research 1.41.0 a family of two protected living partners has no year; with a deceased,
    fully shown (`--for-self`) or single partner the year stays;
  - no other record points to a living person; a source cited only by living people is left out;
  - the deceased are as they were;
  - the header has the mark ([S11.6](#S11.6)) and no link to the research.
- **`--living omit`** (from research 1.40.0; also the setting `gedcom.living omit`): a living person is not in the
  file and no record points to them.
  - a family of the deceased stays whole; a family of only living people drops out;
  - a deceased child of a living parent stays in the family with the deceased parent;
  - a family in which a single person is left drops out;
  - the header `1 _STROM_PRIVACY omit` and `2 _LIVING N` (how many living people it left out).
- **Where it goes:**
  - without `--out`: `output/tree-<mode>.ged` (with `--research G…` `output/G…-<mode>.ged`, for the app
    `…-strom-<mode>.ged`). Such files are in `.gitignore` and never go into the research's history;
  - `--out <file>` outside the research folder; a protected file elsewhere into the research folder is an error ("a
    file with the living protected goes into the research folder only as {file} (never into the history)"). A path
    to its own file in `output/` written differently (capital letters, a link) is written as that file.
- **The setting `gedcom.living`** ("Protection of the living in GEDCOM files going out"; up to research 1.40.0 by
  default full data):
  - `--out` without `--living` writes by it;
  - when it is not full, `strom export gedcom` without `--out` and `--living` writes a protected file beside the full
    files.
  - **From research 1.41.0:** unset means Initials for a file going out (`--out` outside the research folder); all
    details of the living only with `--living full` or the setting `full`. `--out` into the research folder without
    the setting writes in full as before. The files in `output/` stay full, and a protected file beside them is made
    only with a setting that is not full. `strom config get gedcom.living` (also `strom config where` and `--json`)
    says for an unset one "initials (a file going out) · full (output/)".
- **Listing:** at a protected file "N living people protected ({mode})". At a full file the sentence of
  [S11.5](#S11.5) and the hint "→ a file to give away, the living protected: strom export gedcom --living" when no
  protected file was made.
  - **From research 1.40.0** every protected file says, in the app's sentence, how many living people it carries and
    how: "The output includes 3 living people: initials + birth year"; with `omit` "The output includes 0 living
    people: leave out the living (3 living people left out)".
- **`--research G…`** gives only the people of one research: the central person, their ancestors and partners. It
  leaves out siblings and side branches. Only `--living` protects the living; both options go together.
- **Limits:** `output/tree.ged` stays full and in the history as before. The app calls none of this; it is the
  terminal only.
- **From a research newer than 1.46.0:** `--living` also writes the names of the living in the texts of the deceased
  the way the protection does, the same as the app ([S11.2](#S11.2)).
- **Controls:** terminal: `strom export gedcom --living [mode]`, `--out`; `strom config set gedcom.living <mode>`
  (also `--for-tree`, the variable `STROM_GEDCOM_LIVING`); examples `strom export gedcom --living --out
  ~/Desktop/horakovi.ged` and `strom export gedcom --for standard --living surname`.
- **Since:** research 1.38.0; `omit` and the sentence on the count research 1.40.0; Initials by default for a file
  going out and the year of marriage of two living partners research 1.41.0

<!-- zdroj: research:330e7f7d src/commands/output.ts export gedcom (out bez living: settingSet ? setting : holdsPath ? full : initials; beside jen s nastavením), help --out, src/core/config.ts gedcom.living (popis nenastaveného) · 84ac31c4 src/commands/setup.ts GEDCOM_LIVING_UNSET, FALLBACKS gedcom.living · b6d5bc7c src/gedcom/privacy.ts protectGedcom (bothLiving → MARR bez DATE) · CHANGELOG.cs.md výzkumu 1.41.0 „Žijící chránění v souboru ven“ · dirigent:spec/166 K1.7, B3 -->
<!-- zdroj: research:96d9f9d6 src/gedcom/privacy.ts (omit: bez záznamu žijících a odkazů, rodina zemřelých celá, rodina žijících pryč, zemřelé dítě se zemřelým rodičem, rodina jedné osoby pryč), _STROM_PRIVACY omit + _LIVING · src/core/config.ts gedcom.living omit · assets/lang/cs.json ui.export.living, ui.export.living.omit, ui.living.mode.omit, ui.error.export.living.mode.hint · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ -->
<!-- zdroj: research:ccfe4110 src/gedcom/privacy.ts LIVING_MODES, MODE_ALIASES, livingModeOf, protectGedcom · src/commands/output.ts gedFile (-<režim>), IGNORE (output/*-<režim>.ged), export gedcom (setting, living, beside, holdsPath, pathForms, export.living.in-tree, export.living.mode, inTree bez living, ui.export.living, ui.living.all, ui.export.living.hint), help --research, --living, --out · 8a0fed12 (vlastní soubor output/ pod jiným zápisem, odkazy) · src/core/config.ts:376 gedcom.living (STROM_GEDCOM_LIVING, tree, výchozí full) · src/core/phrases.ts log.setting.name.gedcom.living · src/cli/ui.ts ui.living.mode.*, ui.error.export.living.in-tree · strom help export gedcom · research:1d1c4da0 -->

<a id="S11.8"></a>
## S11.8 A person's family tree from the research's file

`strom export gedcom --person <who> --out <file>` writes one person's family tree into a GEDCOM file: the same cut
as **Person’s family tree** in the app ([A7.9.1](A7-book-pages-and-export.md#A7.9.1),
[A7.9.6](A7-book-pages-and-export.md#A7.9.6)). It is an output going out: the living in it are always protected.

- **Whom the file carries:** the person's ancestors, their descendants and siblings, the descendants of the ancestors
  to the depth `--depth` and the partners of all of them.
  - `--depth none` (without the families of the ancestors), `cousins` (to first cousins), `second` (to second
    cousins, the default), `all` (all);
  - the person is `P…` or a name.
- **What file it is:** it opens at the person, carries no link to the research (not even the marks of the tree and
  its history) and never comes back through `strom sync` ([S11.6](#S11.6)).
- **The living:** protected by `--living`, otherwise by the setting `gedcom.living`, and when it is full, by initials
  (Initials + birth year). All the modes of [S11.7](#S11.7), `omit` too.
- **`--for-self`:** the file is for that person: the person, their partner (not divorced or separated) and children
  are in full, the other living protected. The listing says so separately ("The output includes 4 living people: 3
  in full (the person the file is for, partner and children), the others: initials + birth year").
- **Listing:** "Jan Horák's family tree (P0001): 48 people · the families of the ancestors: to second cousins" and the
  sentence on the count of the living ([S11.7](#S11.7)).
- **Limits:**
  - only with `--out` outside the research folder ("a person's family tree is written only with --out, outside the
    research folder", "a person's family tree goes outside the research folder only (never into its history)");
  - `--person` and `--research` are two cuts of the tree: only one of them; `--depth` and `--for-self` go with
    `--person`;
  - works with `--for standard` and `--for strom` too.
- **Controls:** terminal: `strom export gedcom --person P0001 --out ~/Desktop/horakovi.ged`,
  `strom export gedcom --person P0001 --for-self --out ~/Desktop/rodokmen.ged`, `--depth all`. App: Export ›
  **What to export** › **Person’s family tree…** ([A7.9.6](A7-book-pages-and-export.md#A7.9.6)).
- **Since:** research 1.40.0

<!-- zdroj: research:3d479478, 96d9f9d6, 1b537765 src/commands/output.ts (--person, --depth, --for-self, export.person.out, export.person.in-tree, export.person.alone, export.person.research, export.person.depth) · assets/lang/cs.json ui.export.person, ui.export.person.depth.*, ui.export.person.self, ui.export.living.self, ui.export.living.omit.self, ui.error.export.person.* · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ · dirigent:spec/093 U5 -->

<a id="S11.8.1"></a>
### S11.8.1 A person's family tree extended for further research

`--extended` adds to a person's family tree the families outside the tree
([R10.4](R10-people-and-hypotheses.md#R10.4)) the research would join to someone of the cut, with the hypothesis of
the join. The rule is the same as for the choice **Extended – also people outside the tree for further research** in
the app ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)). The file is for whoever will carry on the research.

- **Which families:** a family outside the tree goes into the file whole when an open hypothesis connects it with
  a person of the cut.
  - only whom the hypothesis is about and whom the links of its versions would join count; a person's number (P…)
    only in the text of the question or a version adds no family;
  - a decided or abandoned hypothesis adds no family;
  - a family no open hypothesis connects with the cut, and the other people outside the cut, stay out, as without the
    option.
- **The research's trace:**
  - a person of the cut the hypothesis would join a family to gets a note (NOTE): "Research hypothesis H… (open) –
    question", "Versions: A – …; B – …" and "Possible join: …" (the people of the family the hypothesis names,
    otherwise the whole family);
  - each person of the family gets "Family outside the tree (research): possible join to Josef Horák, hypothesis H…";
  - the texts of the trace are in the research's language;
  - the file for the Strom app (`--for strom`) has, beside the notes, the marks `_STROM_EDGE` and `_STROM_ISLAND`,
    only with the hypotheses and joins; the app reads them on import
    ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)). The file for other programs carries the notes only;
  - tasks, waits, searches and the working notes of hypotheses do not go into the file. The file still carries no link
    to the research.
- **Protection of the living** holds for the added people as for the other people of the file ([S11.8](#S11.8)) and
  comes before the trace:
  - a protected person of the cut gets no note of the hypothesis; the join to them is carried only by the note of the
    people of the family, with the name as the file writes it (initials, "Living person" with or without the surname),
    with `omit` "living person (omitted)";
  - the marks name only people who have their number in the file;
  - the questions and versions of hypotheses are protected as in the app ([S11.2](#S11.2)).
- **Listing:** under the line of the person's family tree "extended for the research: 2 families off the tree (7 people)
  with the hypotheses that would join them", without such a family "no family off the tree to join". `--json` has at
  `person` the field `extended` with the count of families (`families`) and people (`people`); people left out with
  `omit` are not counted.
- **Limits:**
  - `--extended` goes only with `--person` ("--extended goes with --person");
  - without the option, or when no family is added, the file is the same as without it;
  - another research takes such a file over with its hypotheses ([R11.3.1](R11-material-from-the-user.md#R11.3.1)).
- **Controls:** terminal: `strom export gedcom --person P0001 --extended --for strom --out ~/Desktop/horakovi.ged`.
  App: Export › **What to export** › **Person’s family tree…** › **Extended – also people outside the tree for further
  research** ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)).
- **Since:** research 1.41.0

<!-- zdroj: research:5a92c385, d626a5d1 src/core/extendedcut.ts extendedCut (skupina A: ostrov, jehož otevřená hypotéza spojuje jeho osoby s výřezem, celý), fieldPeople/byFields (jen subject a links variant, ne P… v textu), extendedTrace (NOTE hlavy u kotvy jen linked, traceIsland u osob rodiny, _STROM_EDGE/_STROM_ISLAND jen opts.strom a jen linked, fileName podle režimu, traceOmitted), livingNames (port aplikace) · src/core/edge.ts treeEdges (jen hypotézy state open) · src/gedcom/labels.ts traceHead, traceOpen, traceVersions, traceJoin, traceIsland, traceOmitted (cs/en/de/pl, tree.lang) · src/gedcom/export.ts traceLines (strict → jen NOTE), HEAD SOUR STROM_RESEARCH, untied bez _STROM_TREE · src/commands/output.ts personAsked (extended jen s --person: export.person.alone), writeTreeGed (persons = cut ∪ added, trace jen s rodinami, extended.people bez omit), help export gedcom (--extended, příklad) · assets/lang/cs.json ui.export.person.extended, ui.error.export.person.alone · test/cli/extended-cut.test.ts · dirigent:spec/163 U2 · dirigent:prace/1203-vyzkum-163-u2, 1203-vyzkum-163-u2-opravy › Výsledek (bez volby bajtově shodné, aplikace stopu přečte) -->
