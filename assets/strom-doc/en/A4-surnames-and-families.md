<a id="A4"></a>
# A4 Family lines and surnames

The chapter describes how the app builds family lines from the tree and how it handles surnames. This covers the
birth surname, the married surname, feminine forms and joined spellings of one name.
Describes the Strom app 3.21.2. Changes from a later version carry its number.
How names get into the tree from GEDCOM is described in [A2](A2-loading-a-family-tree.md).

<a id="A4.1"></a>
## A4.1 A family line and its founder

A family line is the male line from the earliest known bearer of the name. The app computes it from the tree's data
only and stores only manual corrections, so the same tree always gives the same family lines.
A family line is set by its founder, not by the surname. It is named by the most frequent surname of its members
([A4.4](#A4.4)). One surname can thus have several unconnected family lines,
and one family line can have several spellings of the name.

Each person has one family line by birth. The app finds it through the "parent in the line":

| Situation | Parent in the line |
|---|---|
| A father is recorded | the father, even when the child's surname is written differently |
| The child bears the mother's surname and not the father's | the mother (the child belongs to her family line by birth) |
| The father is missing and the child does not bear the mother's surname | nobody, the child starts their own family line |
| A person without a usable surname | the father, otherwise the mother |

- **Limits:**
  - Without a usable surname are a placeholder person, a person without a surname and a woman recorded under her
    husband's surname, if she has no recorded father. Such a person never splits or starts a family line.
  - A step-parent and a foster parent do not pass the family line on. An adoptive parent passes it on when no other
    father is recorded.
  - A family line arises only where there is at least one real person with a surname. The founder is the person at
    the top of the line if that person is real and has a surname. Otherwise it is the oldest bearer of the name in the
    highest generation that has one.
  - A different spelling of the surname in the line does not split the family line. It shows as an unconfirmed form
    of the family line, see [A4.7](#A4.7).
  - "Earliest known" does not mean proven. The evidence of a person is set by
    [R3.8](R3-verification-and-citation.md#R3.8) and has no effect on the family line.
  - A daughter stays a member of her father's family line. A wife who married into the family line is shown in it
    next to the members but is not counted among them.
- **Controls:** **Tree overview → Family lines**. The detail of a family line shows **Places**, **Name forms** and
  **Members by generation**; generations are numbered in Roman numerals from the founder.
- **Since:** app 3.19.0
- **From app 3.33.0:** in a tree with house numbers the detail of a family line has the fact **Houses**: “4 houses ·
  main Bělokamen čp. 16 (1781–1923)”. It counts the houses where a member of the family line, or a spouse who married
  into it, has a birth, marriage, census, residence or death (real people only). The main house is the one with the
  longest span of years of these records, on a tie the one with more people of the family line, then the one with the
  earlier start. The number of houses opens **Statistics › Houses** over the family line
  ([A13.6](A13-tree-statistics.md#A13.6)), in saved HTML ([A7.7](A7-book-pages-and-export.md#A7.7)) it is only
  text; the main house opens the house page ([S10.3](S10-houses.md#S10.3)). A family line without a house has no such
  fact.

<!-- zdroj: 3.33.0: app:9398ed69 src/rods-overview.ts rodHouses (memberIds + spouses, bez zástupných, LIVED_FACT_KINDS, rozpětí, pak osoby, pak dřívější from), src/ui/tree-overview.ts rodHousesFactHtml (data-tov stats topic houses rod; viewMode text; mainHouse), treeOverviewRodHousesHtml · strings.ts treeOverview.rods.houses, housesValue, mainHouse · spec 145 T9 §6 -->
<!-- zdroj: app:src/lineage.ts:1 hlavička modulu · :296 fatherOf · :317 surnameLooksMarried · :328 birthSurname · :393 computeLineages (kroky 1–4) · :756 rodGenerations · strings.ts treeOverview.rods.intro -->

<a id="A4.1.1"></a>
### A4.1.1 Editing a family line by hand

The computation and the name can be corrected in the dialog **Edit family line…** (the detail of a family line or the menu
**Family line actions** at a person's **Family line** row).

| Change | Element | What happens |
|---|---|---|
| A different founder | **Founder → Change…** | the line above the chosen person does not pass the family line on |
| A separate line | **Start a line from a person…** (at a person **Start a family line from this person…**) | the person and their descendants form a new family line |
| Return | **Restore automatic** | the family line is as computed again |
| Name | **Name of the line → Change…**, **Rename** | the family line bears a surname chosen from the line or a name of its own (at most 60 characters); people's surnames do not change |
| Automatic name | **Restore automatic** at the name | the family line is again named by the most frequent surname ([A4.4](#A4.4)) |
| Name form | **+ form**, **Remove the form** | changes the surname spellings of the whole tree ([A4.7](#A4.7)) |

- **Limits:**
  - Before each change a preview **What will change** is shown with the numbers of members and of those married in.
    A change is one step back: "Every change can be undone (Undo, Change history)."
  - An added form can merge two family lines and a removed form can split one. Family lines are joined by a
    parent–child link, not by the name form ("The lines are joined by a parent–child link, not by the form.").
  - A read-only tree and a followed tree can only be viewed. Only the open tree can be changed.
  - In a tree connected to the research, the research gets the correction of a family line the same way as groups of
    spellings (sending changes see S2). Only a research newer than 1.46.0 carries a name of one's own; with an older one
    it stays in the app.
  - A name of one's own stays even when an older ancestor is added above the founder. When the line joins a larger family
    line of another name, the name is not shown; once the lines are separated it holds again.
- **Since:** app 3.19.0; the name of a line in an app newer than 3.41.0

<!-- zdroj (název): app:a57692d4 src/lineage.ts ROD_NAME_MAX 60, applyLineNames (aspoň polovina skutečných členů, nebo stejné automatické jméno), src/ui/lineage-edit-ui.ts, strings.ts lineage.edit.name, revertName, rename, preview.named, namedAuto, surnamesStay · src/ged-exporter.ts _STROM_LINE_NAME · research:12b13551 · dirigent:spec/207 -->

<!-- zdroj: app:src/lineage.ts:1036 LineageChange · :1176 applyLineageChange · :1247 previewOverride · src/ui/lineage-edit-ui.ts · src/ged-exporter.ts _STROM_LINE · strings.ts lineage.edit.*, lineage.preview.* -->

<a id="A4.2"></a>
## A4.2 Family line by birth, and those who married in

A person's card and the person page have the row **Family line**. A member of a family line has their family line by
birth there and possibly "· married into …". Whoever married into the family line has "wife in … line" or "husband
in … line" and possibly "· born into …".

- **Limits:**
  - A person is shown as a wife or husband when they have no family line of their own, when their family line is only
    themselves, or when their family line is small ([A4.3](#A4.3)) and the marriage leads into a large family line.
    Otherwise they are shown as a member.
  - The family line by birth of a husband or wife is named only when it has more than one person.
  - A placeholder person and a person without a family line and without a marriage into one have no row.
  - In pages and exports with privacy of living people, the row of a living person is shown only with the option
    **Full data** or **Keep surname only**.
- **From app 3.35.0:** in a tree with houses, the person editor shows quietly after the family line the house the
  person lived in last (the latest year of the person's records in the house; without years the first house): “· House
  čp. 12, Bělokamen”. A click opens the house page ([S10.3](S10-houses.md#S10.3)). More houses: “+N” after it and all
  the houses as items of the ⋯ menu. A person without a family line who has a house has the row with the house only and
  the menu **Person actions**; a person with neither a family line nor a house has no row.
- **Controls:** the menu **Family line actions** (⋯) at the row in the person editor: **Person page** (first from app
  3.35.0), the person's houses (only with more houses), **Show family line in tree**, **Family line page**, the family
  page, **Family line book…**, **Pages for selected people…**, **Edit family line…**, **Start a family line from this
  person…**. A family line as the selection of people in the tree view is described in [A6.6](A6-views.md#A6.6).
- **Since:** app 3.19.0

<!-- zdroj: app:src/lineage.ts:793 marriedInto · :857 personRodRow · src/lineage-row.ts:40 personRodRowValue · :70 rodRowShown · strings.ts lineage.row.* · 3.35.0: app:09c7afac src/ui/person-modal.ts updatePersonModalRod (item person první, houseItems při > 1 domu, pm-rod-house-link → openHouse, menuPerson bez rodu), src/person-houses.ts lastPersonHouse (nejpozdější to, bez roků první), personHouses(treeHouseIndex) · strings.ts lineage.row.menuPerson, personPage.menu, houses.integration.houseTip, familyPages.rodPage, selPersonsAction · CHANGELOG.cs.md 3.35.0 „Editor osoby a Základy bádání“ · prace/_drobnosti/app.md (editor osoby, 1. 12.) -->

<a id="A4.3"></a>
## A4.3 Small family lines and Other families

A family line with at most 4 real members is small. Those who married in are not counted among the 4. Small family
lines are under **Other families** (up to 4 people), large family lines have a row of their own.

- **Limits:**
  - A family line formed by a single person who married into another family line does not belong to **Other
    families**. Such a family line is not in the list of family lines at all; the person is shown at the family line
    they married into.
  - Two different rules: a large family line is told apart from family lines of the same name only against other
    large ones, a small one against all ([A4.4](#A4.4)).
- **Controls:** **Tree overview → Family lines → Other families**. In the toolbar **Selection ▾ → Family lines → Other
  families** ([A6.6.1](A6-views.md#A6.6.1); up to app 3.30.0 **Family lines → Other families**).
- **Since:** app 3.19.0

<!-- zdroj: app:src/lineage.ts:72 SMALL_ROD_MAX_MEMBERS · :710 isMarriedInOnly · :722 otherFamilyRods · strings.ts treeOverview.rods, familyPages.otherFams -->

<a id="A4.4"></a>
## A4.4 Order and names of family lines

A family line is named by the surname that most of its members bear, or by the name a person gave it
([A4.1.1](#A4.1.1)). When a family line has the same name as other family lines, it gets a distinction in brackets.

- **The most frequent surname:** real members are counted; all spellings and the male and female forms of one name count
  together, and the most frequent male spelling is used. A woman recorded under her husband's surname is not counted. On
  a tie the surname borne by the later generation decides, and when that does not decide either, the founder's surname.
- **Formerly:** when the founder had another name than the line, the detail of the line shows the row **Formerly** with
  the founder's surname. The search finds the line by it too. Another spelling or a female form of the same name is not
  shown as **Formerly**.
- **Example:** Matěj Vlk had a son Jan Horák, who was followed by nine Horáks. The line is named Horák, formerly
  Vlk.

| Order of distinctions | Example |
|---|---|
| the family line's most frequent town, when no other family line has it | Horák (Brno) |
| the founder's year, when no other family line has it | Horák (1702) |
| the founder's given name | Horák (Jan) |
| given name and year | Horák (Jan, 1702) |

- **Limits:**
  - Family lines are sorted from the largest by the number of real members, on a tie by the founder's birth.
  - The founder's year is the year of birth, otherwise of baptism, otherwise of the oldest record. An approximate year
    reads "c.".
  - The founder's town is the place of birth, otherwise of baptism, otherwise the first event with a place.
  - Sorting in the overview: **size** (members and those married in), **oldest** (start of the family line), **A–Z**
    (by name in the app's language). The choice is remembered on the device, not in the tree.
  - From 20 large family lines the overview has a search and shows the first 20 family lines, the rest after
    expanding. It searches in the name, name forms, towns and members' names.
  - The time axis of family lines is rounded to 50 years.
- **Controls:** **Tree overview → Family lines**, the field "Search line, place or person…". The section **Family
  lines** of the menu **Selection ▾** in the toolbar has the same order and names, with **Other families**
  ([A6.6.1](A6-views.md#A6.6.1)).
- **Since:** app 3.19.0 (the list **Family lines** in the toolbar 3.21.0, from 3.31.0 the section **Family lines** of
  the menu **Selection ▾**). The name by the most frequent surname and the row **Formerly** in an app newer than 3.41.0;
  up to version 3.41.0 a line is named by the founder's surname, a line founded by a woman by the form of the first man
  in the line.
- **From app 3.36.0:** in a protected output a family line's name takes nothing from a protected living person
  ([S11.2](S11-protecting-living-people.md#S11.2)): the place that tells it apart counts only the records the output
  shows (the book: chapters, running heads, title page, the book window's title; the family pages). A hidden founder
  gives no year and no given name.
- **In a saved HTML and in a gift** (an app newer than 3.41.0) the name is worked out only from the surnames the output
  shows and may differ from the app. A surname borne only by protected people is not shown as the name, not even in a
  name of one's own.

<!-- zdroj (novější než 3.41.0): app:a57692d4 src/lineage.ts autoNameOf, rodFormerSurname, withShownNames, src/ui/tree-overview.ts fact former, strings.ts treeOverview.rods.formerName · dirigent:spec/207 K1.1–K1.4 -->

<!-- zdroj 3.36.0: app:36eef2f6 src/lineage.ts rodLabel (obec jen ze záznamů výstupu, skrytý zakladatel bez roku a jména), src/book.ts, src/book-model.ts, src/ui/book-ui.ts, src/person-page.ts · dirigent:spec/166 D-b -->
<!-- zdroj: app:src/lineage.ts:393 computeLineages (řazení) · :567 summarise · :672 founderYearOf · :938 rodLabel · src/rods-overview.ts:23 rodSize · :33 sortRods · :46 AXIS_STEP · :79 rodMatches · :98 ROD_SEARCH_FROM · :114 founderPlace · src/ui/tree-overview.ts:160 RODS_SORT_KEY -->

<a id="A4.5"></a>
## A4.5 Feminine and masculine forms of a surname

The app pairs the masculine and feminine form of a surname as one name: Horák and Horáková, Vlk and Vlková, Jaworski
and Jaworska. The pairing applies to search, merging people, family lines and the married surname suggestion.

| Rule | When it applies | Example |
|---|---|---|
| Polish -ski/-cki/-dzki ↔ -ska/-cka/-dzka | masculine form always | Jaworski → Jaworska |
| Czech -ský ↔ -ská, -ý ↔ -á | in a Czech tree | Lomský ↔ Lomská |
| Czech + -ová, -a → -ová | in a Czech tree | Horák → Horáková, Vlk → Vlková |
| dropped e before k, c, l | in a Czech tree | Jalůvek → Jalůvková, Krušec → Krušcová |
| indeclinable -ů, -í, -ých | never change | Macků, Kočí |

- **Limits:**
  - A tree is Czech when the app runs in Czech, or when some surname or group of forms contains a Czech letter
    (á é í ý č ď ě ň ř š ť ů ž ú ľ ĺ ŕ ä ô). The letter ó does not make a tree Czech.
  - Outside a Czech tree the Czech rules are not used. Ivanova is thus not paired with Ivan.
  - The feminine form -ska/-cka/-dzka belongs to -ski outside a Czech tree. In a Czech tree it stays under the Czech
    rules, because it can be a spelling without diacritics (Liska instead of Liška). Jaworski is paired with Jaworska
    anyway, but a search for "Jaworski" does not find a woman recorded as Jaworska.
  - A Polish form must have at least 4 characters before the ending -i/-a. A surname shorter than 3 characters gets no
    feminine form.
  - From -ová back, all possible masculine forms are tried (Jalůvková → Jalůvk, Jalůvka, Jalůvek). The stem must have
    at least 3 characters, otherwise -ová is read as an adjective (Nová → Nový).
  - Forms joined by the user ([A4.7](#A4.7)) always apply, outside a Czech tree too.
- **From app 3.22.0:** a tree with mostly Polish surnames is Polish and does not get the Czech rules even with the
  app in Czech (Nowak does not get the form Nowaková). The feminine form -ska is paired with -ski in every tree where
  -ski is present.
- **Since:** app 1.16.0 (Polish forms 3.21.2)

<!-- zdroj: app:src/surnames.ts (v3.21.2):29 CZECH_LETTERS · :39 POLISH_ADJECTIVAL · :42 polishPair · :64 genderRulesApply · :69 ruleForms · :89 czechRulesApply · :132 masculineForm · :164 masculineCandidates · :192 feminineForm · :263 sameSurname · HEAD src/surnames.ts treeSignals · CHANGELOG.cs.md 3.21.2, 3.22.0 -->

<a id="A4.6"></a>
## A4.6 Married surname and the surname in use

A person has a birth **Surname** and separately a **Married surname**. The birth surname sets the family line and the
name forms. The married surname serves for display and search.

When a woman's married surname is empty, the person editor offers "Suggestion: …" from the husband's surname, made
feminine according to [A4.5](#A4.5). **Use** fills it in, **Hide suggestion** hides it and the same suggestion is not
offered again.

- **Limits:**
  - The husband is the man from a union that is or was a marriage (divorced too). Of marriages with a date, the one
    with the latest date wins, otherwise the last in order. A union without marriage gives no suggestion.
  - A placeholder husband gives no suggestion. The suggestion is not offered when it equals the birth surname.
  - Where the rules do not apply, the husband's surname is offered unchanged (Brenntaler).
  - The field **Married surname** is shown when it is filled in, for a woman with a union, or after **+ married
    surname**.
  - **Surname in use** (**Birth** / **Married**, from app 3.39.0 also **Both**, [A4.6.3](#A4.6.3)) is shown only
    under a filled-in married surname. It is useful for example after a divorce.
- **Controls:** the display of all people is changed by **Settings → Person card → Surname display**:

| Option | Uses the married surname | Uses the birth surname |
|---|---|---|
| **Birth surname** | Marie Horáková | Marie Horáková |
| **Married (née birth surname)** (default) | Marie Vlková (née Horáková) | Marie Horáková (formerly Vlková) |
| **Married surname** | Marie Vlková | Marie Horáková (formerly Vlková) |

  The note "formerly" is only in the person's detail (card menu, relationship panel, editor header), not on the
  cards.
- **From app 3.22.0:** for a woman the birth surname field has the hint "Surname at birth" and an empty married
  surname says that the surname gained by marriage belongs there.
- **Since:** app 3.13.0 (surname in use 3.18.0)
- **From app 3.36.0:** the married surname and the surname in use follow one rule everywhere a name stands: on the
  cards, in the Table (the column **Surname** and the sorting of **Full name**, [A6.7.2](A6-views.md#A6.7.2)), on the
  person page (also the portrait's initials and the names on the map), in the book (side contents, lists of family
  lines) and on the family pages. The family pages write "née …" only with **Married (née birth surname)** and name a
  couple by the shown given names. Only the book's index sorts by the birth surname with "married name …" and a
  cross-reference. Saved HTML carries the author's display ([A7.7](A7-book-pages-and-export.md#A7.7)).

<!-- zdroj 3.36.0: app:8acad4e9 src/person-name.ts shownNameParts (birthNote jen při both), src/ui/table-view/table-columns.ts shownSurnameCell, src/family-pages-html.ts (birthAbbr, familyFirstNames), src/book-blocks.ts shownGivenOrSurname, BOOK_INDEX_BY_BIRTH_SURNAME, bookIndexName, src/person-page.ts shownInitials, shownNameOrEmpty · strings.ts name.birthAbbr, book.indexMarried · dirigent:spec/166 C20, B-N10 -->
<!-- zdroj: app:src/married-suggestion.ts:46 suggestionHusband · :65 wifeSurnameOf · :83 suggestMarriedSurname · src/person-name.ts:46 surnameDisplay · :79 shownNameParts · src/ui/person-modal.ts:1483 refreshMarriedSurname · strings.ts person.*, settings.surnameDisplay, name.* -->

<a id="A4.6.1"></a>
### A4.6.1 Several marriages: the surname of the last marriage

A person with more than one married name has as the **Married surname** the one of the last marriage, not the last one
written. The other married names are in **Other forms of the name** (up to app 3.38.0 **Other spellings of the
name**).

Marie Horáková has two marriages: in 1880 (husband Jan Vlk) and in 1900 (husband Josef Jaworski). The research wrote
“Marie Jaworska” first, then “Marie Vlková”. The **Married surname** is Jaworska, “Marie Vlková” is in **Other
forms of the name**.

- **Limits:**
  - A marriage is a union that is or was a marriage (divorced too); a union without marriage (**Partners**,
    **Separated**) does not count.
  - The name whose surname belongs to the partner of the marriage with the latest date wins. Marriages without a date
    come after them, from the last in the order of marriages ([A6.4](A6-views.md#A6.4)).
  - A surname belongs to the partner also in the feminine form (Vlk → Vlková, Jaworski → Jaworska), regardless of
    letter case and diacritics, even in a tree where the form rules ([A4.5](#A4.5)) give no feminine form.
  - A name that belongs to no partner comes only after them; when none belongs, the last one written applies.
  - The married names not chosen stay in **Other forms of the name**, with their own given names. Nothing is
    deleted.
  - It applies when a tree is loaded from the research and when a GEDCOM file of another program is loaded (`NAME`
    with `TYPE married` and `_MARNM`). The research orders the married names in its file for the app by the same
    rule, the current one last, and the app takes its order as it is. With an older research and with a file of
    another program, the app works the rule out itself. An older app takes the last name written, so it too gets the
    current one from the research.
- **Why:** married names are added in the order the research finds them: a newer surname, say from a burial entry,
  before an older one from the marriage entry. The last one written need not be the one of the last marriage.
- **Controls:** another married surname is chosen by hand ([A4.6.2](#A4.6.2)).
- **Since:** app 3.31.0, research 1.36.0 (before, the last married name written applied)
- **From app 3.33.0:** for a person with an order of marriages set by hand ([A6.1.7](A6-views.md#A6.1.7)) the last
  marriage is the last in that order; the dates of the marriages do not decide. It holds for the suggestion of the
  married surname, when a GEDCOM file is loaded and for the family line (“wife in the Horák line”).
- **From research 1.38.0:** for a person with an order set by hand the research takes the surname after the last
  marriage from the last in that order.

<!-- zdroj: 3.33.0: app:35ac39dd src/marriage-order.ts marriagesLatestFirst (ruční pořadí obráceně), src/married-suggestion.ts marriagePartnersLatestFirst, lastMarriageSurnameIndex, src/ged-parser.ts chooseLastMarriageName (po řazení FAMS), src/lineage.ts · research:c738aa1c src/core/married.ts marriagesOf manual (ruční pořadí platí, data nic) · spec 152 -->
<!-- zdroj: app:bb706ed0 src/married-suggestion.ts marriagePartnersLatestFirst (married|divorced; s datem od nejpozdějšího, pak bez data od posledního v marriagesInOrder), surnameOfSpouse (surnameKey, wifeSurnameOf, feminineForm, masculineFormIn), lastMarriageSurnameIndex (bez shody Infinity, shoda → poslední v pořadí souboru) · src/ged-parser.ts readMarriedSurname (TYPE married, _MARNM), chooseLastMarriageName (nevybrané do nameVariants s křestními), MARRIED_LAST_TAG (se značkou bez přepočtu) · test src/__tests__/married-surname-last-marriage.test.ts · research:5476514e src/core/married.ts marriagesOf (union partners|separated mimo), marriedInOrder, namesInOrder · src/gedcom/export.ts (Strom soubor: jména po sňatku na konci, aktuální poslední; HEAD _STROM_MARRIED_LAST) · spec 010 K4.1, K4.3, K4.4 · dirigent:prace/1120-app-010-posledni-snatek, 1120-vyzkum-010-posledni-snatek -->

<a id="A4.6.2"></a>
### A4.6.2 Changing the married surname by hand

Changing the **Married surname** to another surname (in the person editor or in the table) is the user's choice: the
earlier married surname stays in **Other forms of the name** and the chosen one leaves them.

- **Limits:**
  - Correcting the spelling (the same surname, only the diacritics or the letter case differ) and clearing the field
    add nothing to the other spellings.
  - The earlier name keeps its own given names, if it had them.
  - The research takes the choice as the current married name and keeps it against the rule [A4.6.1](#A4.6.1), even
    after new records and a new marriage, until another one is chosen in the app. The other married names stay in
    the research.
  - A married name the research does not have yet is added by the research and taken as the current one at once.
  - Only a change against the version the app got from the research is a choice. An app that has not loaded a newer
    version yet chooses nothing.
  - The name the person is shown by in the research (`strom name primary`,
    [R10.5](R10-people-and-hypotheses.md#R10.5)) takes precedence over the choice from the app.
  - Choosing a name the research has removed or retracted in the meantime
    ([R10.5.1](R10-people-and-hypotheses.md#R10.5.1)) is not taken over.
  - With a research older than 1.36.0 the choice goes back to the rule [A4.6.1](#A4.6.1) the next time the tree is
    loaded.
- **Why:** the current surname need not be the one of the last marriage, for example a surname kept after a divorce.
- **Controls:** only the app sets the choice (the field **Married surname**); the terminal has no command for it. When
  it is taken over, `strom sync` shows the line “the name after the marriage now — …”, `strom sync undo I…` takes
  the choice back.
- **Since:** app 3.31.0, research 1.36.0

<!-- zdroj: app:bb706ed0 src/data.ts updatePerson (marriedBefore/marriedNow, surnameKey: oprava pravopisu nic nepřidá, vymazání nic nepřidá, dřívější s marriedFirstName do nameVariants, zvolené z nameVariants pryč) · src/ui/table-view/table-ui.ts updatePerson · research:5476514e src/core/sync.ts name.now (porovnání se základem _STROM_HEAD, off: odebrané od základu nebo retractedNames, shown/primaryName přednost), apply name.now (addName kind married, marriedNow), undo name.now · src/core/married.ts marriedInOrder (primary > marriedNow > pravidlo) · assets/lang/cs.json ui.sync.name.now, ui.sync.do.name.now · strings.ts person.marriedSurname, nameVariants „Další tvary jména“ · spec 010 K4.2, K4.4 · ZADANI_VYZKUM_prijmeni-posledni-snatek.md „Odpověď výzkumu“ (odchylky) · Name.marriedNow a HEAD _STROM_MARRIED_LAST se nepopisují (vnitřní) -->

<a id="A4.6.3"></a>
### A4.6.3 Both surnames as one name

The option **Both** of **Surname in use** shows the person under both surnames as one official name: first the
married surname, then the birth one. Marie with the birth surname Horáková and the married surname Vlková is “Marie
Vlková Horáková”.

- The name is the same everywhere: on the card and in the tree, in the Table, on the person page, in the book, in the
  Gift, in saved HTML and on the family pages. Without “née” and “formerly”, under every option of **Surname
  display** ([A4.6](#A4.6)), which does not override the option **Both**.
- Both surnames are exactly as written; no feminine form is made. It applies to men too.
- Initials and sorting by surname take the first surname (the married one). The book's index still sorts by the
  birth surname with “married name …”.
- Search and the search for duplicates find the person under each of the two surnames and under the whole double one.
- When the birth surname is the same as the married one, it shows once.
- **Limits:**
  - a second surname other than the birth one (from an earlier marriage, in another order or with a hyphen) is
    written whole into **Married surname** with the option **Married**;
  - a protected living person does not carry the option in outputs ([S11](S11-protecting-living-people.md#S11));
  - the app's GEDCOM file carries the main name with both surnames (`1 NAME Marie /Vlková Horáková/`), the birth and
    the married one separately, and the option **Both**; loading the file brings the option back. A double surname
    from another program's file stays one surname;
  - a research older than 1.44.0 does not keep the option **Both**: the app keeps it for the person until the
    research sends another option.
- **Controls:** the person editor → **Surname in use** → **Both** (the arrows ← → switch round); terminal
  `strom name primary P… "Marie /Vlková/" --both` ([R10.5](R10-people-and-hypotheses.md#R10.5)).
- **Since:** app 3.39.0, research 1.44.0

<!-- zdroj: dirigent:spec/192 K1.1–K1.9 · app:2b7cd71b src/person-name.ts (both: shownNameParts married + birth, bez birthNote; shodné → jedno), src/model-values.ts bothSurnames, src/ui/person-modal.ts (třetí volba, šipky dokola), src/ged-exporter.ts (_STROM_PRIMARY BOTH, NAME s oběma, TYPE birth/married), src/ged-parser.ts (BOTH zpět; cizí dvojité jedno příjmení), src/name-search.ts (oba i celé), src/book-blocks.ts bookIndexName (provd.), src/research-link.ts keepPrimaryName (PRIMARY_BOTH_FEATURE person.primary.both) · strings.ts person.primaryBoth, primaryBothHint, csv primaryBoth, audit primaryBoth · CHANGELOG.cs.md 3.39.0 „Obě příjmení jako jedno jméno“ · research:fbd59980 `strom help name primary` (--both) -->

<a id="A4.7"></a>
## A4.7 Surname spellings of the tree and suggestions from the research

Different spellings of one name (Horák, Horak, Horrák) can be joined into a group. A group applies to the whole tree:
search, merging people and family lines then take the forms as one name, also for people added later. The male and
female form (Horák, Horáková) are joined by themselves ([A4.5](#A4.5)); only different spellings are joined by hand. A
group of forms does not rename a line to another surname; that is what **Name of the line** is for
([A4.1.1](#A4.1.1)).

- **Limits:**
  - A group that overlaps with another is combined with it into one.
  - The tree remembers a removed form as a rejected pair.
  - A form of a single person (a nickname, a house name) belongs to **Other forms of the name** at the person
    ([A4.7.1](#A4.7.1); up to app 3.38.0 the field **Other spellings of the name**), not to the tree's groups. Search ([A4.8](#A4.8)) and merging people compare these forms too; after a
    merge the forms of both people stay, and the spelling that lost a name conflict is added to them.
  - **Suggest from the research** shows the research's suggestions on two levels: **Documented** and **By rules**,
    each with a reason and records. Nothing is joined without a confirmation (**Accept** / **Reject**, **Undo**).
  - Suggestions are not offered when they are rejected, already lie in one group, or would join two groups. 10
    suggestions are shown, more after **Show … more**.
  - **Accept all documented** and **Accept all that differ only in diacritics** are shown from 2 suggestions.
  - "Suggestions are available while the research is running." Without the research the last loaded suggestions are
    shown. An accepted group "goes to the research with the next sending of changes" (S2).
- **Controls:** **Tree settings → Surname spellings…** (only for the open tree), **Link**, **Unlink**, **Suggest from
  the research**. A form of one family line: **Edit family line… → + form** ([A4.1.1](#A4.1.1)).
- **Since:** app 1.15.0 (suggestions from the research 3.17.0)

<!-- zdroj: app:src/surnames.ts:291 addSurnameGroup · :329 removeSurnameForm · src/surname-suggest.ts:197 isRejected · :208 suggestionGroup · src/ui/surname-suggest-ui.ts:41 PAGE · src/ui/surnames-ui.ts · src/ui/tree-actions.ts:217 · strings.ts surnames.*, surnameSuggest.* · src/merge/matching.ts:197 writtenSurnames · src/merge/executor.ts:781 addLosingNameVariant, :951 nameVariants -->

<a id="A4.7.1"></a>
### A4.7.1 Other forms of the name and their kind

Besides the name, a person can have other forms of it: a nickname, a house name, a Latin form from a parish register
or another spelling. Each form has its kind. Search finds the person by any of them ([A4.8](#A4.8)).

- **Kinds:** **Nickname**, **House name**, **Latin form**, **Other spelling**. Forms written before app 3.38.0 are
  **Other spelling**; the tree is not rewritten for it.
- **In the person editor:** the link **+ another form of the name** under the name (next to **+ married surname**)
  adds a row with the kind **Nickname** preselected and the cursor in the form's field. Each form is a row of the part
  **Other forms of the name**: kind, form and × (**Remove this form of the name**). The part is shown only when the
  person has a form. An empty row is not saved; the same form a second time (ignoring case and spaces) is saved once.
  At a locked person the forms are shown but do not change, and the link is missing.
- **Limits:**
  - The window **Merge people** ([A5.6.3](A5-tree-check.md#A5.6.3)), merging trees and a relative's reply to a shared
    tree ([A8.5.2](A8-merging-trees.md#A8.5.2)) carry the forms with their kind. A form the kept person already has
    keeps its kind; only **Other spelling** takes the kind from the other person.
  - A form of the name not taken over when two people are merged is saved whole, as another spelling: from a conflict
    of the surnames “Horák” × “Horak” at Jan Horák the form “Jan Horak” comes. The GEDCOM export then writes “Horak”
    as the surname ([S6.6](S6-tree-from-another-program.md#S6.6)).
  - Sharing with a relative carries the forms and their kinds; a living person whom the share protects has neither
    forms nor kinds ([S11.4](S11-protecting-living-people.md#S11.4)).
  - GEDCOM and the research: [S6.1](S6-tree-from-another-program.md#S6.1), [S6.6](S6-tree-from-another-program.md#S6.6).
  - The Table's column shows the forms without their kind ([A6.7.2](A6-views.md#A6.7.2)). The Table's column, the
    field of merging people, the help topic and the message after a merge are called **Other forms of the name** as
    in the person editor; before, **Other spellings of the name**.
- **Data:** the kind of a form is in the tree's data from data version 30. An older app opens such a tree read-only
  and says why, so that a further save does not throw the forms' kinds away.
- **Controls:** app: **Edit…** (the person editor) › **+ another form of the name**; before, the field **Other
  spellings of the name** in the extended fields, forms separated by commas.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:b199ef10, 7acdf0a5 src/name-forms.ts NAME_FORM_CHOICES, nameFormKey, setNameForms, addNameForms (tvar, který into má, nechá svůj druh, jen other převezme), src/ui/name-forms-ui.ts (setup: nový řádek nickname, refresh, setReadOnly), index.html name-forms-more, name-forms, src/ui/person-modal.ts (input-name-variants pryč, applyAdvancedFieldVisibility bez name-variants-group), src/person-merge-defaults.ts namesNotTaken (celé jméno), src/person-merge-fill.ts addNameForms, src/merge/executor.ts mergePersonData addNameForms, src/share-diff.ts MAP_FIELDS nameFormKinds, src/privacy.ts stripDetails, src/version.ts STROM_DATA_VERSION 30 (komentář v30), src/data.ts announceNewerData, src/ui/app-mode.ts syncNewerDataState (jen ke čtení, storageSafety.newerReadOnly), src/help/topics.ts nameVariants → A4.7, src/name-search.ts (hledání i v nameVariants) · table-columns.ts aka · strings.ts personModal.addNameForm, personModal.nameForms.*, table.col.aka · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1211-app-178-p3, 1211-app-178-p3-opravy -->
<!-- zdroj: app:91d3fe40 strings.ts table.col.aka, merge pole a zpráva, téma nápovědy a nápověda nastavení: Jiné tvary jména (dřív Další tvary jména) -->

<a id="A4.8"></a>
## A4.8 Searching and sorting names

Searching for a person ignores upper and lower case, diacritics and punctuation. It finds a person under the birth
surname, the married surname, all their forms ([A4.5](#A4.5), [A4.7](#A4.7)) and under the person's other spellings
of the name.

| Match of the query | Order |
|---|---|
| start of the given name | 1. |
| start of the surname | 2. |
| start of the whole name | 3. |
| inside the given name, then inside the surname (earlier in the text ranks higher) | 4.–5. |
| another form of the surname or name: start, then inside | 6.–7. |
| several words spread between the name and another form | 8. |
| year of birth | 9. |
| cause of death or house (only the search in the toolbar) | 10. |

- **Limits:**
  - On a tie and without a query the sorting is by "surname given name", in the browser's alphabetical order.
  - When a person is found only by a surname that the name on the card does not show, the result gives it under the
    name ("married …", "née …", "formerly …").
  - The Latin and German form of a given name (Wenceslaus, Wenzel × Václav) is paired only when a read document is
    compared with the tree, not in search.
- **Controls:** the search in the toolbar, the choice of a person and the surname field in the extended filter.
- **Since:** app 3.0.0 (married surname in search 3.13.0)
- **From app 3.36.0:** the field in the bar is **Search the tree…** and searches other types too
  ([A9.10](A9-using-the-app.md#A9.10)). It still finds and sorts people by this rule; people the query finds only in
  other fields (occupation, event, marriage) are added after them.

<!-- zdroj: 3.36.0: app:cc8fc500 src/person-picker.ts renderFt (filterAndSort beze změny, osoby z rejstříku za nimi) · strings.ts search.placeholderTree -->
<!-- zdroj: app:src/name-search.ts:26 searchableSurnames · :82 surnameMatchesQuery · src/merge/matching.ts:38 normalizeName · src/person-picker.ts:18 sortByName · :28 calculateMatchScore · :98 hiddenSurnameMatchHtml · src/search-filter.ts:95 · src/given-names.ts -->

<a id="A4.8.1"></a>
### A4.8.1 Same names in a person list

When the same name repeats in a search result, each such row has a second, grey line under the name with the shortest
detail that tells it apart from the others with the same name. A row with a unique name looks as before.

- **When:** what counts as the same is what the row shows: the name with titles and the note of the birth or earlier
  surname, and the year of birth when the list writes it after the name. It is compared as in search, ignoring upper
  and lower case and diacritics. It is counted in the whole result, also in the rows past the first 50.
- **Order of details:**
  1. years: "* 1820 – † 1866", only the known parts and only the year. A year of birth that the list writes after the
     name is not repeated;
  2. partner: "⚭ name"; with several marriages the first partner the other rows do not have;
  3. parents: "daughter of father and mother" ("son of" for a man, "child of" without a sex), only known parents;
  4. place: "born in …", without it "lived in …" (the latest residence with a place).
- **Limits:**
  - the details are taken in this order until the combination matches no other row of the group. Of them, only what
    is known and what not all other rows of the group have the same is shown, joined by " · ". Sisters with the same
    parents are so told apart by the birthplace, not the parents; two "Radegunda Pokusná" born 1900 have
    "⚭ Bohuchval Zkoušek" and "⚭ Sudivoj Pokus", not "* 1900 · ⚭ …". A detail that only some rows have the same is
    shown;
  - when only a detail not known for the row tells it apart, its first known detail that not all others have the
    same is shown, and when there is none, "no other details". A row that nothing tells apart from another shows all
    its known details;
  - a person found by a detail (married surname, cause of death, house, [A4.8](#A4.8)) has one line: the
    distinction and, after " · ", the find. A year the find already says ("† 1866 …") is not repeated in the
    distinction;
  - the distinction line does not widen the list: a longer end is shortened with "…". The whole text is in the row's
    tooltip and a screen reader reads the row as "name, distinction";
  - on a phone the list is as wide as the screen.
- **Where:** every choice of a person from a field: the search in the toolbar, adding a relation, finding a
  relationship, reading a document, the default person of the tree and others. The choice of a person for the
  ancestors' path on the map ([A6.5.4](A6-views.md#A6.5.4)) has its own list and no distinction.
- **Controls:** none: it applies by itself. Keys and loading by 50 rows are unchanged.
- **Since:** app 3.28.0

<!-- zdroj: app:f5d56ed3 src/picker-distinguish.ts rowKey (shownNameParts + birthNoteText, rok narození jen se showBirthYear, normalizeSearchText), distinguishFeatures (roky * – †, bez roku v řádku a bez části, kterou říká nález; partner první, kterého jiné řádky nemají; rodiče otec, matka, ostatní, bez zástupných; rodiště, jinak poslední bydliště s místem), distinguishLine (nejkratší předpona údajů, kterou nemá nikdo jiný; jinak první známý; jinak distNone), PickerDistinguisher (celý výsledek, i za 50) · src/person-picker.ts renderItem (person-picker-dist, nález na jednom řádku za „ · “, role option, aria-label a title „jméno, rozlišení“) · index.html .person-picker-dist (výpustka, min-width 330 px, telefon 100vw) · všechny new PersonPicker (search.ts, relation-modal.ts, kinship-ui.ts, read-document-ui.ts, tree-management.ts …); PathPersonPicker samostatný · strings.ts personPicker.distNone, distChild, distAnd, distBorn, distLived · app ac34f598 · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §1 · app:1c4b7d19 distinguishLine (údaj shodný u všech ostatních řádků skupiny se vynechá; jinak první známý nesdílený; bez rozlišení vše) · dirigent:spec/085 A4.8.1 -->

<a id="A4.8.2"></a>
### A4.8.2 Search scope: Whole tree, Direct line, In view

The results of a person search can be narrowed to the direct line of one person or to the people the view shows at
the moment. The switch **Search scope** is in the header of the expanded results: **Whole tree**, **Direct line**,
**In view**.

- **Direct line** is the person, all their ancestors and all their descendants, without partners, siblings and
  placeholder persons. A line below the switch says whose: “Direct line: Jan Horák · with ancestors and descendants”.
- **In view** are the people the view shows at the moment: the drawn tree or fan, the selection on the map, the rows
  of the table after filtering (“In view: Table, filtered · 24 people”).
- **Whose line:**
  - in the toolbar the person in the centre of the view; on the map and in the table the tree's main person (“Direct
    line: Jan Horák, the tree's main person · with ancestors and descendants”): the person from **Default person and
    view** ([A6.1.1](A6-views.md#A6.1.1)), without one the first person of the tree;
  - in a person picker in a dialog the person the dialog was opened from; in Materials the person of the material,
    without one the tree's main person.
- **Limits:**
  - the narrowing is not a filter: the number of active filters does not change and on its own it highlights
    nothing. With a query or a filter it narrows the results, the highlighting in the tree and the counts; the footer
    of the filter panel adds “direct line only” or “in view only”, on a phone the filter sheet says “Searching the
    direct line only: Jan Horák.”;
  - a scope the picker cannot offer is not shown and the whole tree is searched: **Direct line** without a person,
    **In view** without a view behind the dialog (another dialog, a person page, the window Lists or
    Materials covers it) and for a view that shows the whole tree (the timeline with the whole tree);
  - when nobody is in the narrowed scope, the result says “Nobody in the direct line. 3 matches in the whole tree.”
    (or “Nobody in view. …”) with the link **Search the whole tree**; Enter searches there;
  - the choice is one for the toolbar and all person pickers and holds until the app is closed. It is not saved:
    after a start it is always **Whole tree**.
- **Where:** the search in the toolbar; the person picker in the dialogs for adding a relationship, a child's parents,
  a shared event, **Find relationship…**, merging two people; assigning a person in Materials and in the material
  dialog.
- **Controls:** a click on the scope; Alt+←/→ between scopes (the tooltip shows “(Alt+←/→)”). The scope's tooltip
  says what the narrowing holds (“Only Jan Horák and their ancestors and descendants”, “Only the people the view shows
  now (24)”). On a phone the number of results is at the end of the line below the switch.
- **Since:** app 3.32.0

<!-- zdroj: app:82cfdbd3 src/search-scope.ts SearchScope, SEARCH_SCOPES, getSearchScope/setSearchScope (jen v paměti, po startu 'tree'), directLineIds (selection ancestors + descendants, bez zástupných), effectiveScope, offeredScopes, narrowIds, stepScope · app:7a72bd1e src/person-picker.ts PickerScopeSource, renderScopeHead (skryté nenabízené rozsahy, titulky, altKeys, lineRef/lineRefMain/viewRef, telefon počet na konci řádku), prázdné zúžení emptyLine/emptyView + searchWhole, Enter · src/ui/search-scope-ui.ts toolbarRefPerson (střed, mapa a tabulka hlavní osoba), mainPerson (defaultPersonId, startupPerson), toolbarViewIds (mapScopePersons, timelineScope 'tree' = null, tableShownPersonIds, getVisiblePersonIds), toolbarScopeSource, viewBehindDialog (stránka osoby, Seznamy osob, Materiály, víc dialogů), dialogScopeSource, materialScopeSource, toolbarScopeNote (footLine/footView, sheetLine/sheetView) · src/ui/search.ts applySearchFilter (zúžení není filtr, zvýraznění a počty) · scope: v relation-modal.ts, relationships-panel.ts, person-events.ts, kinship-ui.ts, merge-ui.ts, materials-window.ts, material-attach-ui.ts, search.ts · strings.ts searchScope.* · app:d5b87792 · dirigent:spec/137 K1, prace/1123-app-137-linie-material (Výsledek, dotazy A1–A2: osa s celým stromem bez V pohledu; bez hlavní osoby první osoba stromu) · ZADANI_UIX_hledani-linie-material-seznam „Rozhodnuto 23. 11.“ bod 4 (bez partnerů) -->
