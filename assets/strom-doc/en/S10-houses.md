<a id="S10"></a>
# S10 Houses

A house is a town and a house number. The app builds houses from the records of the tree: from births, marriages,
censuses, residences and deaths that have a house number. On request the research finds a house's history: the numbers
over time, the location, what happened to the house, the holders, the residents and the look, each claim with a source
and a certainty. The result is in the app in the **Houses** window and on the house page, in the book and in the family
pages. The chapter describes the Strom app 3.33.0 and the research 1.38.0.

| What | App | Terminal |
|---|---|---|
| the tree's houses | the **Houses** window ([S10.2](#S10.2)), the house page ([S10.3](#S10.3)) | `strom house list`, `strom house show` |
| the houses' portraits by town | **Gallery** in the **Houses** window ([S10.2.3](#S10.2.3)) | – |
| which houses the window shows | **Show** ([S10.2.4](#S10.2.4)) | – |
| research of one house | **Research the house…** ([S10.4](#S10.4)) | `strom house request` ([S10.4.1](#S10.4.1)) |
| research of the houses shown | **⋯** in the bar and at a town ([S10.2.5](#S10.2.5)) | `strom house request --town` |
| people of the house outside the tree who may be family | **· maybe family ›**, **Find family outside the tree** ([S10.3.8](#S10.3.8)) | `strom house family find` ([S10.6.6](#S10.6.6)) |
| a holder or resident who is in the tree already | **It is a person of the tree…**, **Unlink** ([S10.3.10](#S10.3.10)) | `strom house family link --same`, `--unlink` ([S10.6.7](#S10.6.7)) |
| the house's history beyond the family's time | **Further back**, **Further forward** ([S10.3.9](#S10.3.9)) | `strom house extend` ([S10.6.5](#S10.6.5)) |
| a source that probably missed the house | **Read again…**, **Settled** in **What is not known** ([S10.3.11](#S10.3.11)) | `strom house reread` |
| houses on their own | **Research for this tree › House history** ([S10.5.1](#S10.5.1)) | **Settings › History of the houses in this research** |
| where the history of houses is drawn from, by region | **Research for this tree › Sources for houses** ([S10.5.2](#S10.5.2)) | `strom house sources`, `strom house sources find` |
| own research of a house | **Take over research from a file…** ([S10.8](#S10.8)) | `strom house import` |
| a conversation about a house | **Discuss with the agent** ([S10.9](#S10.9)) | `strom chat --house` |
| the story of a house | ⋯ **Write the story of the house** ([S10.14](#S10.14)) | `strom house story` |
| book and pages | the choice **House**, the chapter **Houses** ([S10.10](#S10.10)) | – |
| a person's word about a house between the app and the research | sending to the research, GEDCOM ([S10.15](#S10.15)) | `strom sync`, `strom intake` |

<!-- zdroj: dirigent:spec/030-historie-domu, spec/145-rozsireni-domu (T1, T2, T5, T6, T7) · app:src/houses.ts, src/ui/houses-ui.ts, src/house-page.ts · research:src/core/houses.ts, src/core/houseauto.ts, src/commands/house.ts, assets/method/house.md · CHANGELOG.cs.md aplikace 3.33.0, výzkum 1.38.0 „Historie domů“, „Výzkum domu“ -->

<a id="S10.1"></a>
## S10.1 A house: town and number

A house is known by its town and house number. The app does not store houses; it builds them from the records of the
tree. A person belongs to a house when they have a birth, marriage, census, residence or death in it. Only what a person
said about a house is stored: the house name, houses merged and separated, the location and events revealed for
outputs.

- **House with history:** at least **2 generations** (a parent and a child) lived in the house, **or** the house's
  records span at least **30 years**. Partners are one generation. “One family for N years” is the longest span of one
  connected family (at least two people).
- A house shows the sequence of the men's surnames over time (“Horák → Vlk → Horák”) and the tag **married in**: the
  person was not born in the house and is the partner of someone from the house. A person of unknown sex has no tag.
- The research keeps a house as a record `A…` (`A0001`). The record is created with the first entry or task. Until
  then the house is only in the facts of the tree.
- **Limits:**
  - the **Houses** window and everything around houses is only in a tree that has at least one house with a number;
  - placeholder persons (persons without details, only standing in) do not count towards a house;
  - in the research the house's town must be a place of the research ([R4](R4-places.md)), otherwise the research
    writes nothing to the house and suggests `strom place add`.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: app:src/houses.ts houseOfFact, collectHouses, LIVED_FACT_KINDS, houseIdOf, isOverThreshold (HOUSE_THRESHOLD_GENERATIONS 2, HOUSE_THRESHOLD_YEARS 30), generationsOf, familyYearsOf, marriedInOf, hasNumberedHouse · StromData.houses (datová verze 27) · dirigent:spec/030 rozhodnutí 26. 11. · research:src/core/model.ts House (A…), src/core/houses.ts recordOf (house.town), townRecord · commity app 94ed2240, research dea67112, 54ed35c7 -->

<a id="S10.1.1"></a>
### S10.1.1 How a house number is read

The house number is taken from the fact's place and from the house number or address field. Markers before the number
do not count: “16”, “čp. 16”, “č. p. 16”, “č.p.16”, “Nr. 16”, “Haus Nr. 16”, “House No. 16” and “nr domu 16” are the
same house.

- “Bělokamen čp. 16” is the town Bělokamen and house 16; “Bělokamen, Kopřivná 12” is a house by street; “Lhota, okres
  Horní, čp. 3” is the town “Lhota, okres Horní”. A bare “Bělokamen 16” is a house only where the **Places** window
  offers the bare number too; “Praha 5” is not a house (the number belongs to the town's name).
- A street is compared without diacritics and case. “13/2” is one number.
- Houses in a town go in order: numbers (4, 12, 12a, 13/2, 100), then houses by street, then the rest.
- **Limits:**
  - without a number (“mlýn”, “Kopřivná”) no house is made;
  - “12a” and “12 a” are two houses; a person merges them ([S10.1.2](#S10.1.2));
  - a registration number has no series of its own: “č. ev. 5” is the same house as “čp. 5”.
- **Since:** app 3.33.0, research 1.38.0
- **From research 1.38.0:** houses written earlier in two ways are set right by `strom fixes house-numbers`
  ([S10.12](#S10.12)).
- **From research 1.40.0:** an address from the app's tree taken over into the research also reads “dom nr 31”,
  “No 31” and “№ 31” as house 31, not as another house beside it. “No” and “Nr” without a dot are a mark only before
  a number (“Nordweg 5” stays a street).
- **From app 3.40.0 (research 1.45.0):** a state alone is no town (“Poland, Tykocin” is not the house Tykocin in the
  town Poland, “Poland, No. 12” with the mark of a house number still is), and the research knows a house by the whole
  place as the app does, so two towns of one state with the same number are two houses.

<!-- zdroj 3.40.0: app:2a1592c4 src/streets.ts splitStreet (stát jen se značkou čísla), src/terms/streets.json states · research:89130d1d src/core/houses.ts (klíč z celého místa jako placeKey aplikace, starý klíč v keys, joined), src/core/streets.ts splitStreet, assets/terms/streets.json states · CHANGELOG.cs.md 3.40.0 Drobné opravy, výzkum 1.45.0 Opravy -->
<!-- zdroj: app:src/places.ts townOfPlace, houseKey, houseOrder, compareHouses (466–545) · research:src/core/house.ts houseKey, HOUSE_WORDS · 1.40.0: research:c3f8ab81 src/core/import.ts houseOf (dom nr, No/Nr bez tečky jen před číslem, №), test/unit/import-house-of.test.ts · nález: ev. č. bez vlastní řady (app), „12a“ ≠ „12 a“ -->

<a id="S10.1.2"></a>
### S10.1.2 Numbers over time, merging and the house name

House numbers changed in the past. A house therefore has a list of numbers: from the records of the tree and from the
research. An older number is shown in brackets (“(formerly 12)”). Records from before a confirmed renumbering are only
probable.

- The research only proposes a **renumbering** (“proposed by the research: the same house before renumbering”). A
  person confirms it (**Confirm**) or rejects it (**Not the same house**). The answer “not the same house” is never
  sent to the research again.
- **Merge with another house…** joins two entries of one house (it offers houses of the same town). **It is a different
  house…** separates a number that does not belong to the house; with a research that can do it, the answer “not the
  same house” can be sent to the research right away. Merging applies only to the house index and the house page; the
  people's facts do not change. Each merge and separation is one step of **Undo** and goes into the history of changes.
- The **House name** (at most 80 characters) is written on the house page. The research does not overwrite a name
  given by a person.
- **Limits:**
  - a renumbering, a location and “not the same house” are confirmed only by a person (in the app, in the terminal or
    in a system window), never by the agent;
  - the research does not overwrite a fact a person confirmed or gave; a new fact of the research goes beside it;
  - when trees are merged, the word on houses is carried over; only the house name and merging go to GEDCOM
    ([S10.11](#S10.11)).
- **Controls:** app: house page → **Numbers over time** → **Confirm** / **Not the same house**; the house's ⋯ →
  **Merge with another house…**, **It is a different house…**, **House name…**. Terminal:
  `strom house confirm <house> renumber|location|not-same`.
- **Since:** app 3.33.0, research 1.38.0
- **From app 3.35.0:** the **Houses** window shows “(formerly …)” only at a number that differs from today's. A
  number the research writes without the street (“2” at the house “Jalovcová 2”) is the same number.
- **From app 3.37.0 and research 1.42.0:** GEDCOM also carries the separation, the location, hiding the location by
  hand and revealed events; the research reads them as a person's word and never again merges a separated house with
  the house ([S10.15](#S10.15)).

<!-- zdroj: app:src/houses.ts withResearchNumbers · src/ui/houses-ui.ts merge, split (houses.splitSend jen s house.confirm) · DataManager.setHousesUserData (Zpět, záznam změn) · src/ui/house-page-ui.ts startHouseNameEdit (80 znaků) · 3.35.0: app:07f6de9e src/places.ts sameHouseNumber, src/houses.ts, src/houses-view.ts · src/ged-houses.ts keepHouses · strings.ts houses.was, merge, mergeNote, split, splitSend, farmName · research:src/core/houses.ts confirmHouse (HOUSE_CONFIRMS renumber, location, notSame), replaceHouseItem (house.confirmed) · src/commands/house.ts confirm (člověk, STROM_FOR_APP) · commit app 94ed2240 -->

<a id="S10.2"></a>
## S10.2 The Houses window

The **Houses** window shows the tree's houses by town. At the top is the sentence “Houses from the records in the tree.
House numbers changed in the past; records from before a confirmed renumbering are only probable.” and the button
**Terms** with a glossary (farmstead, cottager, retirement right, lodger, servants, house no.).

- **Bar:** **Show** (from app 3.40.0: ancestors’ houses, a line's houses, **All houses**, [S10.2.4](#S10.2.4));
  the search **Search town, number, surname** (a number written in any way finds the house, names both birth
  and married, without diacritics); the town chip **Town: …**; **With history only**; **Researched** (only with a
  research that sends houses); **Sort**: **Number**, **Oldest**, **Most people**, **Recently researched** (only with a
  research). The summary “{N} houses in {M} towns”.
- **Towns** go by the number of houses, then by name; for a town the district (from the research's places), the number
  of houses with history, of house numbers and of people.
- **House row:** the number (and the older number), the house name, the years, the sequence of surnames, “N people · N
  generations”, the married-in tags and the research state ([S10.4](#S10.4)). Houses with history
  ([S10.1](#S10.1)) are at the top; the others in the group **More houses (N)** (“below the threshold of 2 generations
  or 30 years”). Loading goes 40 houses at a time (**Show more**).
- **Story and look in the row** (from app 3.35.0, with research 1.40.0 or later): under the research state at most
  one quiet tag for the story ([S10.14](#S10.14)) and one for the look of the house ([S10.7](#S10.7)):
  - story: **Story** (approved), **Story – draft**, **Story queued**, **Story being written**;
  - look: **Look** (known), **Look – not known**, **Look queued**, **Look being researched**;
  - a live task comes before what is written (a draft and a running task: **Story being written**); a task waiting for
    a person or postponed reads as **queued**;
  - a look task the row already names by its state **queued: the look of the house** gives no second tag; a house with
    no story and no look has no tag, and with an older research no house has one. The window's filters and sorting do
    not change. The data come from the research's list of houses ([S10.12](#S10.12)).
- **Expanded house:** points of interest (one family for N years, the number of numbers, the oldest record), the
  people's records (8, then “and N more records…”) and **House page ›**. A click on a person closes the window and
  shows the person in the tree.
- **⋯ at a house:** **House page**, **On the map**; research actions ([S10.4](#S10.4), [S10.9](#S10.9)), also for a
  house below the threshold; **Merge with another house…** and **It is a different house…** ([S10.1.2](#S10.1.2)).
  From app 3.40.0 in groups (in the **Houses** window and on the house page): the house's main research action
  ([S10.4](#S10.4)); further research actions (**Look up house location**, not at a house that is queued, being
  researched or whose location was not found; the portrait; taking over a picture on the house page; **Write the story
  of the house** at a researched house; **Set the location by hand…**, [S10.6.4](#S10.6.4); **Discuss with the
  agent**); material and own research; last the changes to the tree.
- **Limits:** empty selections say why (“No house has a history of 2 generations or 30 years.”, “No house has been
  researched yet.”).
- **Controls:** app: **Actions › Tree › Houses…** and in **Manage trees** ⋯ at the open tree (after Places);
  **Houses ›** in **Research for this tree**; **Houses in this town ›** in the **Places** window and in a house's
  bubble on the map (opens the window with the town chip); **‹ Houses** from the house page.
- **Since:** app 3.33.0; tags of story and look 3.35.0
- **From app 3.38.0 (research 1.43.0):** a small muted house stands at the house number when the house itself has
  a picture of its look ([S10.7](#S10.7)); the label “Picture of the house's look”. The search finds a house also by
  the house's code in the research (`a0043` and `A0043`). With an older research no mark and no search by the code.
- **From app 3.39.0:** a house's row shows a small house portrait ([S10.3.5](#S10.3.5)); the small house at the number
  means a photo of the house stored in the research, only at a house without a portrait. A town with a house with a
  location has **On the map** ([S10.2.1](#S10.2.1)). A town with houses without a portrait has, in an editable tree
  with a research, **⋯** at its name: **Look up portraits** and **Create manual tasks: panorama snapshots**
  ([S10.3.6](#S10.3.6)). Before them stand **Look up house locations**, **Find the houses’ history…** and **Write
  stories about the houses** ([S10.2.2](#S10.2.2)).
- **From app 3.40.0:** **Gallery** in the window's header and at a town opens the gallery of house portraits
  ([S10.2.3](#S10.2.3)). The window opens on the ancestors' houses of the person in the tree's centre (**Show**,
  [S10.2.4](#S10.2.4)); research actions for several houses take only the houses shown ([S10.2.5](#S10.2.5)). An
  expanded house shows the house's research: the state, the main action ([S10.4](#S10.4)), a quiet sentence on what
  the research will do (at a house below the threshold, that the research does not take it by itself; at a house the
  research does not know, why), a location not found with **Set the location by hand…** ([S10.6.4](#S10.6.4)) and
  further research actions as links. A simple row below the threshold shows the house's state when the research is
  researching it or has it done.
- **Maybe family in the list** (from app 3.40.0, with research 1.45.0): a house with maybe family outside the tree
  ([S10.3.8](#S10.3.8)) carries the label **maybe family N**, in its row (also a simple one below the threshold) and on
  its gallery tile. Only open hypotheses count, not rejected or decided ones. The filter **With maybe family** in the
  bar leaves only such houses, also those below the threshold; without any, “No house has possible relatives outside
  the tree.” A saved gallery does not have the label.

<!-- zdroj možná rodina N: app:0acb4ae3 src/houses-view.ts HouseFamilyOf (summary.family), housesActionScope, src/ui/houses-ui.ts renderHousesFamilyChip, houseFamilyTagHtml, src/houses-gallery-html.ts (jen mode app) · strings.ts houses.familyOnly, familyTag, emptyFamily · dirigent:spec/145 T34 -->

<!-- zdroj: 3.40.0: app:fdff31f0 src/ui/houses-ui.ts openHouseRowMenu (skupiny: hlavní akce, další akce výzkumu, materiál a rešerše, změny stromu; poloha ne při queued/running/nenalezeno), app:406c7e7a src/ui/house-state-ui.ts (výzkum v rozbaleném řádku: stav, hlavní akce, tichá věta, nenalezená poloha, odkazy; jednoduchý řádek pod prahem se stavem running/done) · CHANGELOG.cs.md 3.40.0 -->
<!-- zdroj: app:b9a5ad6c src/ui/houses-ui.ts (summary.lookImage, house.lookImage; plný i jednoduchý řádek), strings.ts houses.lookImage · app:b8cfeb67 src/houses-view.ts (hledání podle id záznamu domu z GET /houses) -->

<!-- zdroj: 3.35.0: app:56f6db78 src/ui/house-state-ui.ts houseStoryLookHtml (jedna značka na druh, task před status, waiting/held → queued, úkol podoby se stavem řádku queued bez druhé značky), src/house-bridge.ts rowWork (neznámá hodnota nic), src/research-link.ts house.storyState · strings.ts houses.st.story, storyDraft, storyQueued, storyRunning, look, lookUnknown, lookQueued, lookRunning · e2e/houses-research.spec.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T12 -->
<!-- zdroj: app:src/ui/houses-ui.ts (lišta, obce, řádek, HOUSES_BATCH 40, openHouseRowMenu, akce výzkumu i pod prahem 96c78f0a) · src/houses-view.ts (hledání) · src/ui/tree-actions.ts housesRows (isActive && hasNumberedHouse, 0c97014e) · strings.ts houses.menu, intro, terms, searchPh, townOnly, onlyHistory, researchedOnly (169c35b0), sortLabel, sortNumber, sortOldest, sortPeople, sortResearched, count, townMeta, more, moreWhy, emptyHistory, emptyResearched, townHouses, pageItem · nález N3: okno i u adresy s ulicí a číslem -->

<a id="S10.2.1"></a>
### S10.2.1 A town's houses on the map

A town in the **Houses** window that has at least one house with a location has **On the map** at its heading. It
opens the **Map** on the town's houses: the view is on them, the town's houses are highlighted and the houses of other
towns muted.

- Above the map is a strip "Houses of Lhota" with "3 houses without a location ›" (back to the town in the **Houses**
  window) and **×** (**Close the town view**).
- The layer **Family houses** is turned on only for this view; the saved choice of layers does not change. The view
  ends with **×**, by turning the layer off, by **Migration over time** or by another view.
- **Controls:** **Actions › Tree › Houses…** › **On the map** at the town's heading.
- **Since:** app 3.39.0

<!-- zdroj: app:59d37588, 7bd0d4bf, 9d9fbfeb src/ui/houses-ui.ts (Na mapě u nadpisu obce s domem s bodem), mapa: pohled obce (výřez, zvýraznění, vrstva Rodinné domy jen pro pohled) · strings.ts houses.townOnMapAria, townMapTitle, townMapWithout, townMapList, townMapClose · CHANGELOG.cs.md 3.39.0 „Všechny domy obce na mapě“ · dirigent:spec/145 T13 -->

<a id="S10.2.2"></a>
### S10.2.2 A town's houses at once: locations, histories, stories

A town in the **Houses** window has, in an editable tree with a research, actions for all its houses at once in the
**⋯** at its name, in this order: **Look up house locations**, **Find the houses’ history…**, **Write stories about
the houses**, **Look up portraits** and **Create manual tasks: panorama snapshots** ([S10.3.6](#S10.3.6)). Each is in
the menu only when the research can do it; the first four are done by the research's agent (the AI mark), the tasks
go over the bridge without a terminal window.

- **A preview first:** the research counts what it would do and writes nothing. The dialog (“Look up house locations
  · Lhota”) says how many houses get the work, including houses that already have a task in the queue (“2 houses
  have a task in the queue already.”), how many new research sessions it will be, roughly how long, and the cost in
  USD only when it is measured. Under that **Left out:** with the reasons and counts. Only **Look up** / **Find
  history** / **Write** writes the tasks; a notice then says how many houses are in the queue (“House history in the
  queue for 3 houses.”).
- **Which houses each action takes:**
  - **Look up house locations:** houses without a location ([S10.6.3](#S10.6.3)). It leaves out a house whose
    location is known already; a house that was not found before, with nothing new since; and a house whose history
    is waiting in the queue (that looks up the location too);
  - **Find the houses’ history…:** neighbouring houses of one family are processed together as with one house
    ([S10.4](#S10.4)). It leaves out a house with a finished history (again only one house at a time). The choice
    **On top of the queue** is ticked; without it the tasks go in the queue's usual order;
  - **Write stories about the houses:** houses with a finished history and no story ([S10.14](#S10.14)). It leaves
    out a house whose history is not researched yet, a house that has a story already (a new version one house at
    a time) and a house without a record;
  - locations and stories always go to the top of the research's queue. Each action leaves out a house the research
    does not know and a town in place of a house.
- **Nothing to do:** instead of the dialog only a notice with the reasons, each as a sentence of its own with a count
  (“None of the town’s houses is ready for a story. History not researched yet: 2.”). It is not an error.
- **Limits:** at most 100 houses in one request; the app sends a town with more houses in parts. Taking over a picture
  of a house and pasting a snapshot from the clipboard are only at a single house ([S10.3.6](#S10.3.6)).
- **Controls:** app: **Actions › Tree › Houses…** › **⋯** at the town's name. Terminal: `strom house locate --town
  <town>`, `strom house request --town <town>` (`--next` to the top of the queue), `strom house story --town
  <town>`; instead of `--town` houses can be listed. It first shows what it will do and asks; `--yes` skips the
  question.
- **From app 3.40.0:** the actions take only the town's houses in the **Show** view that pass the chips, and carry
  their count: **Look up house locations (N)**, **Research the town’s houses (N)…** (formerly **Find the houses’
  history…**; the button **Research**, the house research finds the history, location and look), **Write stories
  about the houses (N)**, **Look up portraits (N)**; with **Houses below the threshold too (N)** and “A big job” from
  20 sessions as over the houses shown ([S10.2.5](#S10.2.5)).
- **An app newer than 3.42.0:** instead of **Research the town’s houses (N)…** there is **Research the unresearched
  (N)…** ([S10.2.5](#S10.2.5)).
- **Since:** app 3.39.0, research 1.44.0; app 3.40.0: only the view's houses, counts, new names

<!-- zdroj: app:2cf8bb41 src/ui/houses-ui.ts houseTownMenuItems (HOUSE_MANY_ORDER, houseManyFeature, housesReadOnly, isBrowse; AI značka researchBridgeActionLabel), askTownHousesMany (preview: true → showConfirm s body/alive/cost/queueTop, list skippedLead, checkbox top jen request, pak bez preview; none → toast), src/house-bridge.ts requestHousesMany (house.locate, house.requestMany, house.storyMany; po částech nad 100) · app:8e2e606d houseManyNoneText (reasonSentence) · strings.ts houses.many.* (locate, request, story, title, body, alive, cost, queueTop, top, topHint, go, skippedLead, reason, reasonSentence, none, toast) · research:618edd3f, cf8a5f9c src/commands/house.ts bulkHouses (locate|request|story, --town nebo domy, HOUSE_BULK_MAX = HOUSE_FIND_MAX 100, top = kind ≠ request || --next, previewHouses, --yes) · CHANGELOG.cs.md 3.39.0 „Dohledání portrétu domu a domy obce najednou“, research CHANGELOG 1.44.0 „Where the house stands“ · dirigent:spec/145 T18 -->

<a id="S10.2.3"></a>
### S10.2.3 House gallery

The **House gallery** shows the house portraits ([S10.3.5](#S10.3.5)) by town, in the order of the **Houses** window:
towns by the number of houses, then by name; within a town the houses in the list's order, houses below the threshold
([S10.1](#S10.1)) after the others. A house without a portrait that has a saved view from above shows that.

- **What it shows:** at the top “12 houses with a picture in 3 towns” (for one town “5 of 7 houses with a picture”). A
  town without a house with a picture is not in the gallery; the whole gallery counts such towns (“Other towns without
  house pictures: 2”). Under a town “2 houses without a picture” and, in an editable tree, **Go through the town’s
  houses**. A gallery without a picture: “No house has a picture yet.” with **Open the Houses list**.
- **Enlargement:** a click on a tile opens the picture large with ‹ › (also the arrow keys and swiping), with the house
  number, the house name in quotation marks, the author and source, and **House page ›**; going back from it leads to
  the same tile. The large picture is an own photo (at most 1600 px, whole), otherwise the research's picture the
  portrait was made from (a 512 px preview when the research runs), otherwise the portrait, at most at twice its size.
- **House name** under a tile opens the house page over the gallery (also with the Enter key). **‹ House gallery**
  returns the gallery to the same place with the tile selected; so does **House page ›** from the enlargement. A
  click on the picture still enlarges it. This holds in view mode too. A saved gallery has the names as text (the
  house pages are not in it); in the family pages' gallery the house number leads to the house page.
- **Print** and **Save HTML:** saving gives one file with the gallery and the enlargements, without house pages (“One
  file: the gallery and its enlargements. The house pages are not in it.”). In a tree with pictures for private use
  only, the dialog **Save house gallery** has the switch **Also private pictures** (off by default,
  [S10.7.4](#S10.7.4)).
- **What the file leaves out:** the file has only the houses the outputs show ([S10.10](#S10.10)): a house of living
  people only or of people of the last roughly 100 years and a house below the threshold are not in it. A house the
  outputs protect is in it without its house name. Each house has the picture its saved page has: a private picture
  only with **Also private pictures**, otherwise the view from above, otherwise the house is not in the file.
- **Family pages:** under the **Index of houses** they have the page **House gallery** when the set has a house page
  with a picture. It has the same houses and the same pictures as the set's house pages, so also the same protection
  of the living ([S11](S11-protecting-living-people.md)); with **Photos and portraits** set to **None**, with **Only a
  mention of the house, without its pages** and with **Without houses** the set does not have it. It is reached by
  the line “House gallery › 3 houses with a picture” in the index of houses and by **House gallery ›** on a house page
  with a picture; the house number in the gallery is a link to the house page. In the file each house has an
  enlargement (‹ ›, arrow keys, swiping, **Close**, **House page ›**). The gift, saved HTML and the ZIP get it with the
  set.
- **Map:** a house's bubble with a portrait shows it as a strip under the heading; a click opens it large as in the
  gallery, only with this house (name, source, **House page ›**, no counter). A house without a portrait has no strip.
- **Limits:** **Go through the town’s houses** only in an editable tree, not in a read-only tree or in view mode. An
  open gallery adds or removes a tile when a house's portrait is saved or removed.
- **Controls:** app: **Actions › Tree › Houses…** › **Gallery** in the window's header and **Gallery** at a town (on a
  phone in the town's **⋯**); house page › **House gallery ›** under the portrait (the gallery of the house's town
  with its tile, **All towns**); **For the family › Family pages** › **Index of houses** › **House gallery ›**; a
  house's bubble on the map.
- **Since:** app 3.40.0
- **From app 3.44.0:** a picture kept only in the research is shown by the gallery in the app, but not printed or
  saved: in print a little house stands in its place. When the gallery has no other picture, the file is not saved:
  “The gallery has no picture that goes into the file. Pictures kept only in the research are just shown in the app.”

<!-- zdroj 3.44.0: app:2a9c0b0be · strings.ts houses.gallery -->
<!-- zdroj: app:6b7c7a19 src/houses-gallery.ts galleryModel (pořadí seznamu Domy, pod prahem za, pohled shora O1, restTowns), galleryZoomSource (vlastní 1600 px, náhled výzkumu 512 px, capTwice), galleryOutputModel (jen domy se stránkou ve výstupu, obrázek houseFilePortrait) · 72e6e9b7 src/ui/houses-gallery-ui.ts (Galerie v hlavičce a u obce, Galerie domů › na stránce domu, zvětšení ‹ › šipky přejetí, Stránka domu ›, walk jen editable, Tisk, Uložit HTML s gallery-private), houses-gallery-html.ts · 5f1cd82a src/family-pages*.ts (PageKind housesGallery, galerie-domu, řádek rejstříku, Galerie domů › na stránce domu, zvětšení v souboru, zoomFamilyPagesGallery) · e24983d1 (telefon: ⋯ obce) · e35425c3 galleryFileModel (outputHouses, protectedHouseIds; prázdná galerie bez restTowns) · 551d27a8 mapa: galleryItemOf, pruh v bublině domu · strings.ts houses.gallery.* (action, title, lede, ledeTown, missing, restTowns, empty, openList, houseLink, saveTitle, saveFile, indexLine), houses.street.walk, houses.portrait.privateOut, familyPages.galleryTitle, townAll · CHANGELOG.cs.md 3.40.0 „Galerie domů“, „Portrét domu na mapě“ · dirigent:spec/145 T29 -->
<!-- zdroj jméno domu: app:cc1a7c21 src/ui/houses-gallery-ui.ts housesGalleryOpenPage (pageScroll, pageFromName), housesGalleryReturn (stejné místo, vybraná dlaždice, fokus na jméno), .hg-page; src/houses-gallery-html.ts (aplikace odkaz, uložený soubor text, rodinné stránky číslo) · strings.ts houses.gallery.pageOf · dirigent:prace/_drobnosti/app.md ř. 528 -->

<a id="S10.2.4"></a>
### S10.2.4 Show: ancestors' houses, lines, all houses

The menu **Show** in the bar of the **Houses** window chooses which houses the window shows. The default is the
ancestors' houses of the person in the tree's centre.

- **Ancestors’ houses: <person>** (default): houses where the person in the tree's centre or a direct
  ancestor of theirs lived, on both parents' sides and in all generations. The husband or wife of an ancestor
  who is not an ancestor themselves does not count. A house belongs to the view when at least one of these people has
  a record in it.
- **Ancestors’ houses: <the tree's default person>:** a second option when someone other than the tree's default person
  (whom ⌂ focuses, [A6.1.6](A6-views.md#A6.1.6)) is in the centre. The rules are the same, only for the default
  person's ancestors. When the default person is in the centre, the menu has one option of ancestors' houses.
- **Research lines › Houses of line <mark> <name>:** the houses of the people of one research line, also side branches
  added to the line; who stands in the line only as a partner does not count. Only in a tree with a research; without
  one the menu has only the ancestors' houses and all houses.
- **All houses:** every house of the tree, as up to app 3.39.0.
- **Memory:** the choice is remembered for each tree on this device; it does not go into the tree's data, JSON,
  GEDCOM or outputs. A remembered line that is no longer in the menu starts on the ancestors' houses; so do the
  ancestors' houses of the default person while they are in the centre themselves.
- **With the other filters:** the search, the town chip, **With history only**, **Researched** and **With maybe family**
  combine with the view. The towns and the group **More houses** count only the view's houses; the summary has beside
  the count “· of <N>” (all houses of the tree).
- **A house or town from elsewhere:** a house or town opened from the house page, from the map or from the **Places**
  window that is not in the view is shown by the window among all houses with a sentence (“House čp. 12 is not among
  the houses of the ancestors of Jan Horák; all houses are shown.”) and **Back to ancestors’ houses**. It applies only
  to this opening; the remembered choice does not change.
- **Empty view:** “No house is recorded for the ancestors of Jan Horák.” (for a line “No house is recorded in line
  ….”) with **Show all houses**; a search without a result in the view offers **Search all houses**. A tree without
  a person in its centre: “The tree has no person in its centre, so ancestors’ houses cannot be worked out.”
- **Terms:** the window's glossary has **ancestors’ houses** and **houses of a line**.
- **Controls:** app: **Actions › Tree › Houses…** › **Show**.
- **Since:** app 3.40.0

<!-- zdroj výchozí osoba: app:317803c1 src/ui/houses-ui.ts housesMainNow (resolveDefaultTarget, jiná než osoba ve středu), src/houses-view-memory.ts home (nenabízená → ancestors, hodnota zůstává) -->
<!-- zdroj: app:7fe7a729 src/houses-view.ts HousesView, ancestorsViewSet (domovská osoba + ancestorGenerations both/all, bez partnera), lineViewSet (role line|branch, partner ne), houseInView (personIds), src/houses-view-memory.ts (localStorage strom.housesView.{treeId}, výchozí ancestors, neplatná linie → ancestors), src/ui/houses-ui.ts (Zobrazit, bez výzkumu jen předci a všechny, mimo pohled jen pro otevření, prázdné stavy) · strings.ts houses.view.* (aria, ancestors, linesGroup, line, all, countOf, outside, outsideTown, back, emptyAncestors, emptyLine, emptyNoHome, emptyQuery, showAll, searchAll, termAncestors, termLine) · CHANGELOG.cs.md 3.40.0 „Co okno Domy ukazuje a zkoumá“ · ověření test/vysledek-1220-145-t31-domy.md · dirigent:spec/145 T31 rozhodnutí 1–4 -->

<a id="S10.2.5"></a>
### S10.2.5 The houses shown at once

From app 3.40.0 the research actions for several houses at once take only the houses of the **Show** view
([S10.2.4](#S10.2.4)). Over all the houses shown across towns they are in the **⋯** in the window's bar (**Actions:
houses shown**), over the houses of one town in the **⋯** at the town's name ([S10.2.2](#S10.2.2)).

- **⋯ in the bar:** **Research the houses shown (N)…**, **Look up locations of the houses shown**, **Look up
  portraits of the houses shown** (only when some house lacks a portrait) and **Write stories about the houses
  shown**, with the AI mark. Under the first is a quiet line with the view and the number of towns (“Ancestors’
  houses: Jan Horák · 4 towns”); when the search has text, “… · regardless of the search”.
- **⋯ at a town:** the labels carry the number of houses the action takes: **Look up house locations (N)**,
  **Research the town’s houses (N)…** with the line “only ancestors’ houses in the town”, **Write stories about the
  houses (N)**, **Look up portraits (N)**. An action with zero is not offered.
- **Family and time of the houses** (with research 1.45.0): ⋯ in the bar and at a town also have **Find family
  outside the tree (N)…** ([S10.3.8](#S10.3.8)) and **Extend the houses’ history (N)…** ([S10.3.9](#S10.3.9)), with
  the same dialog with a preview.
- **Which houses:** the view's houses that pass the chips **With history only**, **Researched** and **With maybe
  family**; never the search. First the houses above the threshold ([S10.1](#S10.1)); when the view has none, the houses
  below the threshold.
- **Houses below the threshold too (N):** at **Research … (N)…** a checkbox for the houses below the threshold,
  which the research does not take by itself ([S10.5](#S10.5)). Its line says how many houses, sessions, how much
  time and cost it will be with them. The app loads both previews at once; ticking switches the dialog's message to the second.
- **Dialog** (“Research the houses · Ancestors’ houses: Jan Horák”): “The research will look into N houses in M towns: their
  history, location and look; neighbouring houses of one family are processed together.”, how many houses already
  have a task in the queue, the new sessions, time and cost only when it is measured, and **Left out:** with the
  reasons. **On top of the queue** is ticked (“Otherwise in the queue’s usual order.”). From **20** new sessions the
  message begins “A big job: …” and **On top of the queue** is not ticked (“This much work on top of the queue would
  push the research’s other tasks back.”).
- **A house the research does not know:** it is among those left out and under them stands “A house the research does
  not know was added in the tree; once the changes are sent to the research, the action takes it.”
- **The preview was not loaded:** the dialog does not open and a notice says why: “The preview could not be loaded:
  the research did not answer.”, “The research is busy, the preview was not loaded. It will work in a moment.” or
  “The preview could not be loaded: the research did not accept the request.” Nothing is written.
- **Limits:**
  - ⋯ in the bar only with a research that can do these actions, never in view mode nor in a read-only tree;
  - when the research is not running, ⋯ in the bar and at a town stay and the research actions are grey with the
    reason in the label; nothing starts;
  - at most 100 houses in one request, more the app sends in parts ([S10.2.2](#S10.2.2)).
- **Controls:** app: **Actions › Tree › Houses…** › **⋯** in the bar or at the town's name. Terminal: `strom house
  request <house…>` or `--town <town>` (`--next` to the top of the queue), `strom house locate`, `strom house story`.
- **An app newer than 3.42.0:** the research of several houses is called **Research the unresearched (N)…** in the bar
  and at a town (formerly **Research the houses shown (N)…** and **Research the town’s houses (N)…**), and in the bar of
  the **Houses** window it is also a visible button with the AI mark.
  - N is the houses of the view and the chips without a researched history and without its task in the queue. A house
    where only a task of the location, the look or a takeover waits is counted;
  - when nothing above the threshold is left to research, N is the houses below it and the dialog starts with **Houses
    below the threshold too** ticked;
  - the action leaves out researched houses; those go again only one by one (**Research again…**, [S10.4](#S10.4));
  - with nothing to research the button is missing, as in a read-only tree and in view mode. When the research is not
    running, it is grey, without a count and with the reason.
- **Since:** app 3.40.0 (with research 1.44.0 or later)

<!-- zdroj: app:4e8114e7, 08cf7e99, 5a91be2b src/houses-view.ts housesActionScope (inView + čipy, ne hledání), housesByThreshold (main nad prahem, jinak pod prahem; extra), src/ui/houses-ui.ts openHousesBarMenu (barMore, shown.request/locate/find/story, note/noteSearch), townNote, askTownHousesMany (oba náhledy najednou, HOUSES_BIG_TASKS 20, top nezaškrtnutý při heavy, below + belowHint, onCheck, unknownAfter, previewFailed/Busy/Refused), houseOffItem (šedé s důvodem), reference domů z řádků seznamu · strings.ts houses.many.* (barMore, requestN, locateN, storyN, townNote, shown.*, verb, body, big, below, belowHint, top, topHint, topBigHint, previewFailed, previewBusy, previewRefused, unknownAfter, alive, cost) · CHANGELOG.cs.md 3.40.0 · ověření test/vysledek-1220-145-t31-domy.md, test/vysledek-1220-145-t31-hromadne.md · dirigent:spec/145 T31 rozhodnutí 5 -->

<!-- zdroj: app:003bfc49, b5b3aca3 src/strings.ts houses.unresearched, src/ui (tlačítko v liště, N = houseHistoryDone ne a bez úkolu historie, pod prahem předem zaškrtnuté) · dirigent:spec/208 -->

<a id="S10.3"></a>
## S10.3 The house page

The house page has the form of the person page: **‹ Houses**, **Save HTML**, ⋯ and close. From three sections on it
has a table of contents.

- **Sections in order:** the header (town and number, house name, town with district, parish, “In the tree”: years,
  generations, people; “Research”: state) · **In brief** · **Story** ([S10.14](#S10.14)) · **Numbers over time** · **Timeline** · **Holders and
  residents** · **The building** ([S10.7](#S10.7)) · **Map** ([S10.3.1](#S10.3.1)) · **What is not known** (with
  **Answer**) · **What was searched** (with **Only in the reading room**) · **Sources and materials**.
- The **Timeline** has an origin at each row: **from research**, **from own research**, **conjecture**, **probable**.
  [S10.3.3](#S10.3.3) describes the rows from the tree's records.
- **Holders and residents** are kept apart: “A resident is not the same as an owner.” Gaps show “not known · see What is
  not known”; people outside the tree have “outside the tree”. From app 3.40.0 the rows go by years: by the year
  “from”, on a tie by “until”, otherwise as the research wrote them, rows without a year “from” at the end; the same
  in the saved page, the gift, the family pages and the book. The gap “not known” counts from the latest “until” so
  far, so a holder within the years of another makes no gap. Source numbers at the rows: [S10.3.7](#S10.3.7); maybe
  family: [S10.3.8](#S10.3.8); **Researched from–to**: [S10.3.9](#S10.3.9).
- **Researched state:** ✓ and the day (“done 12 Mar 2026”) in the header, in the **Houses** window and in the bubble on
  the map.
- **Without a research result** the page has the header, **In brief**, **Numbers over time**, **Timeline**,
  **Residents from the tree**, **Map** and a sentence on where it comes from (“This page is built from the records in
  the tree.”, or that the house is in the queue).
- **⋯ of the page:** **Save HTML** ([S10.3.2](#S10.3.2)) · **Open in the book…** ([S10.10](#S10.10)) · **On the
  map** · **House name…** · research actions ([S10.4](#S10.4)) · **Write the story of the house**
  ([S10.14](#S10.14)) · **Discuss with the agent** ([S10.9](#S10.9)) · **Attach material…** · **Take over research from a file…** ([S10.8](#S10.8)) · **Merge with another house…** ·
  **It is a different house…**; from app 3.40.0 also **Find family outside the tree** ([S10.3.8](#S10.3.8)),
  **Further back** and **Further forward** ([S10.3.9](#S10.3.9)).
- **An app newer than 3.41.0:** ⋯ also has **Add to list…**. A house of a list that highlights has a symbol after its
  number; a click opens the note on the house ([A11.13](A11-lists-of-people.md#A11.13)).
- **Controls:** app: **House page ›** in the **Houses** window, in a house's bubble on the map and at the link to a
  house on the person page ([S10.11](#S10.11)).
- **An app newer than 3.42.0 with research newer than 1.47.0:** a contradiction in **What is not known** has **Read
  again…** and **Settled** ([S10.3.11](#S10.3.11)); what was searched also says the range read ([S10.6](#S10.6)).
- **Sources not gone through yet** (app newer than 3.42.0 with research newer than 1.47.0): at a researched house,
  what was searched ends with the list **Sources of <region> not gone through yet**. It also has the sources a person
  goes through by hand, with the reason; what is found in them can be attached to the house. Below the list is
  **Research again…** ([S10.4](#S10.4)). The list is not there on a connected device.
- **Since:** app 3.33.0; app 3.40.0: holders and residents by years

<!-- zdroj: app:2e7b08de..aa4b1675 src/house-page.ts unpassedHtml, src/ui/house-page-ui.ts, strings unpassedTitle · dirigent:spec/210 -->

<!-- zdroj 3.40.0: app:e4345dcd src/house-privacy.ts houseHoldersChronological (od, do, pořadí výzkumu; bez od na konci), src/house-page.ts holdersOf, residentsOf, src/book-houses.ts · app:bc3c7cb8 src/house-page.ts holdersTable (lastTo = nejvyšší dosavadní do; bez do aspoň od) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ -->
<!-- zdroj: app:src/house-page.ts buildHousePage (houses.page.sec.* kicker, sum, numbers, timeline, people, look, map, unknown, passed, archiveOnly, sources; treeResidents, page.queued, page.treeOnly, page.noResearch, origin.*, notOwner) · src/ui/house-page-ui.ts toggleHousePageMenu · strings.ts houses.st.done, houses.page.* · commity 53d23b9f, 6cbffa3b, 169c35b0 · nález N4: pořadí proti spec 030 K3.1 (V kostce, Podoba, Mapa, Co se prošlo navíc) -->

<a id="S10.3.1"></a>
### S10.3.1 Map and location of the house

The **Map** section shows the house (zoom 17), or the town when the house's location is not known (zoom 14). A
sentence under the map says where the location comes from.

| Sentence | When |
|---|---|
| **Location set by hand** | a person moved the point |
| **Location confirmed** | a person confirmed the research's point |
| **Location by today’s house number · high certainty** | the research found the house in today's address register |
| **Location from research · high certainty** | another certain point of the research (cadastre, old map, description) |
| **Location from research · medium certainty** | a research point of medium certainty (app newer than 3.41.0) |
| **Location uncertain (the number may have changed)** | only a guess or the municipality's point; up to app 3.41.0 every research point without high certainty |
| **The house location is not known; the town is shown.** | no point |

- **Map layer:** **Today** and the layers the research supplied for the house's place: **Orthophoto today** and
  **Aerial 1950s** (Czechia). Without them “Today’s map only; the research has no other layers for this country.”
- **Confirm location** is only at a point of the research without high certainty on which a person has not said anything yet.
  **Move the point** moves the point by dragging. Both are saved in the tree (one step of **Undo**) and, with a research
  that can do it, also in the research as a person's word.
- **Open elsewhere:** OpenStreetMap, Mapy.com, Google Maps, Street View and today’s view, with the note “The location
  and the photos are of today; the historical house number may not match.”
- **Limits:**
  - the research does not overwrite a location a person confirmed;
  - **Open elsewhere** is only at a house with a point of its own;
  - the saved house page, the book, the family pages, the gift and the HTML export show the location as a cut of the
    map or as coordinates, until a person hides it at the house or in the output ([S10.3.4](#S10.3.4)).
- **Controls:** app: house page → **Map** → **Map layer**, **Confirm location**, **Move the point**, **Hide location
  in outputs** ([S10.3.4](#S10.3.4)); terminal `strom house confirm <house> location`.
- **Terrain relief** (research newer than 1.47.0): the last choice in **Map layer** at a house in Czechia with a known
  location. It is the shaded terrain model of ČÚZK (DMR 5G, CC BY 4.0). In the HTML outputs it is treated as the aerial
  photos of the 1950s; the book has only today's map.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: app:src/house-map.ts (zoom 17/14, min 12, max 18), src/ui/house-map-ui.ts (page.map.layers today, ortho, aerial, onlyToday; posManual, posConfirmed, posHigh, posSure, posUnsure, noPos; confirmPos, move, saveHousePoint s house.confirm; Otevřít jinde) · commity 90c54cc6, 307c3a8f, bc1833b9 · research:assets/maplayers.json cz-ortho, cz-ortho-1950 · src/core/houses.ts confirmHouse location (jistota high, původ user), house add location odmítnuto po potvrzení -->

<!-- zdroj: research:1e9a0fa8, 6eccbba9 assets/maplayers.json cz-relief · app:9e6f14cb src/strings.ts layers.relief · dirigent:spec/208 -->

<a id="S10.3.2"></a>
### S10.3.2 The saved house page and protecting people

**Save HTML** on the house page opens the dialog **Save house page**. **Save** saves the page as one file (e.g.
`belokamen-cp-16.html`) without map tiles from the network; the location is a cut of the map right in the file
([S10.3.4](#S10.3.4)), the pictures of the house and the town are embedded in the file, load from the web or are only a link
([S10.7.1](#S10.7.1)). The saved house page, the book and the family pages protect the living and the people of the
last roughly 100 years.

- **The dialog Save house page:**
  - the block **Protecting living people** with the mode from Settings (“default from Settings”,
    [S11.3](S11-protecting-living-people.md#S11.3); modes [S11.2](S11-protecting-living-people.md#S11.2)). When the
    house has living people or people of the last roughly 100 years, below it stands “Applies to the names of living
    people and of people from the last ~100 years; their other details stay as today (name only). The house’s story
    is not rewritten.”;
  - the switch **Photos of houses from the web**: “They go into the file when it is saved; a picture that fails to
    download loads from the web when the file is opened.”, with **Load from web** in Settings “They load when the
    file is opened; without internet the caption with its link stays.” ([S10.7.1](#S10.7.1));
  - the switch **House location and map**, only for a house with a location: “Cuts of the map layers as pictures in
    the file, the point, the coordinates and links to other maps; off: the town only.” For a location hidden by hand,
    instead of it “The house location is hidden by hand; the file gives the town only.”;
  - each opening starts from Settings; the choice holds only for this file and does not change Settings.
- **Names** by the protection mode: the living as in the mode ([S11.2](S11-protecting-living-people.md#S11.2));
  deceased people of the last roughly 100 years the same, only without the birth year and as “Person” instead of
  “Living person”. With **Full details** all names are whole. Who is a living person:
  [S11.1](S11-protecting-living-people.md#S11.1).
- **Never:** today's owners and residents (a holder or resident with years in the last roughly 100 years whom the
  tree does not know is left out); the name of a witness.
- **People of the last roughly 100 years** only by name and role, without years.
- **People outside the tree** (from app 3.40.0): the name in italics, without the label “outside the tree”. Above the
  tables that have people of the tree and others stands once “Names in italics: people from the house's sources who
  are not in the family tree.” Maybe family, the follow-up, **Researched from–to** and the actions are never in the
  outputs ([S10.3.8](#S10.3.8)); the source numbers at the rows are ([S10.3.7](#S10.3.7)). A row a person added to
  the tree is a person of the tree in the output.
- **Research events of the last roughly 100 years and sensitive events** (confiscation, expulsion) are left out until
  a person reveals them (**Show in outputs**).
- **Location** only when not hidden by hand and with **House location and map** on ([S10.3.4](#S10.3.4)). The house
  name of a house with people of the last roughly 100 years is left out.
- **The story of the house** always whole, approved or a draft, without the draft tag. People of the last roughly
  100 years and items the page hides do not leave it out ([S10.14.2](#S10.14.2)).
- The house page says what is missing in the outputs: “In outputs (HTML, book) 3 events are not shown.”, “…; the
  house location is hidden by hand.”, or “In outputs (HTML, book) the house location is hidden by hand.”
- **Controls:** app: house page → **Save HTML** → **Save house page**; at an event **Show in outputs**.
- **Since:** app 3.33.0; app 3.40.0: people outside the tree in italics

<!-- zdroj 3.40.0: app:b3ad421c src/house-page.ts holderName (c.out: kurzíva bez štítku), peopleHtml (pp-legend jen s oběma druhy), strings.ts houses.page.outLegend · app:d70c18df, bca03c74 (výstupy bez podrobnosti, štítku, okna a akcí) · app:d27ebd82 houseRowPerson (přidaný řádek osobou i ve výstupu) · e2e/house-family-window.spec.ts (uložená stránka) -->
<!-- zdroj: app:src/house-privacy.ts, src/privacy.ts RECENT_YEARS 100, buildHousePageDocument, housePageFileName · strings.ts houses.reveal, houses.hiddenSummary, houses.page.save · commit 6f8a9d88 · T3: app:438de916 src/house-privacy.ts houseOutputFilter (locationBy recent|manual), strings.ts houses.hiddenSummary · T4: app:3473602e src/house-privacy.ts houseStoryForOutput · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (draft s příznakem), src/house-page.ts storyHtml, pictureImg (webPhotos) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez podmínky recent a skrytých položek), src/house-page.ts shownStory (storyLiving jen z hromadného výstupu), storyHtml (štítek jen c.app) · T10: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog (privacyBlockHtml mode SettingsManager.getOutputPrivacy origin settings, living named.size, strings.privacy.houseLine; outputSwitchHtml house-photos outputWebPhotos.bookSwitch/fileHint, house-location outputHouseLocation.switch/switchHint jen hasLocation, byHand → handHidden; HouseSaveChoice), src/house-page.ts houseFileNames (applyLivingPrivacy podle režimu, recent → privacy.namedAsLiving bez birthDate, label privacy.recentPerson, full beze změny), shownHouseName (recentHouse), src/house-privacy.ts houseOutputFilter (holderOf: neznámý z posledních ~100 let → null; locationBy manual|output), strings.ts houses.page.saveTitle, houses.hiddenSummary · app:4c403da2 · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.3"></a>
### S10.3.3 The timeline from the tree's records

The rows of the **Timeline** from the tree's records go by year, one per record; a couple's shared record is one row.
What one row already says is not repeated.

- **Birth and baptism** of the same person in the same year are one row "born". A baptism without a birth has the
  row "baptized".
- **Residence:** several residences of the same person in the same year are one row "residence". The residences of
  partners in the same year are one row too, with both names, as a marriage is.
- Deaths, marriages, censuses and the research's records stay one row per record.
- **Limits:**
  - residences without a year are not joined;
  - neither the tree nor the research changes: only the rows the timeline shows are joined;
  - the rows are made the same way on the house page, in the saved page ([S10.3.2](#S10.3.2)) and in the book of
    houses ([S10.10](#S10.10)).
- **Controls:** app: the house page → **Timeline**.
- **Since:** app 3.33.0

<!-- zdroj: app:3dc5647c src/house-page.ts houseTreeRows → joinRepeatedRows (narození jedné osoby a roku jednou, narození před křtem; bydliště s rokem a sdílenou osobou nebo partnery partnersIn), factLabel isBaptism (událost baptism → baptizedM/F) · src/book-houses.ts houseTreeRows · strings.ts houses.ev.bornM, bornF, baptizedM, baptizedF, residence · src/__tests__/house-page.test.ts · dirigent:prace/1127-app-147-materialy (Přibaleno, schválená tabulka) -->

<a id="S10.3.4"></a>
### S10.3.4 The house location in outputs

The saved house page, the family book, the family pages, the gift and the HTML export show where the house stands.
In the book it is a cut of today's map with the point and the number of the house, below it the coordinates, how
certain the number match is, and the map's attribution. The house location is not personal data: it shows whoever
lived in the house, people of the last roughly 100 years too, until a person hides it at the house or in the output.
The outputs still protect those people's names, years and events ([S10.3.2](#S10.3.2)).

- **When the location shows:** only for a house with a point (set by hand or by the research) and only when both
  hold:
  - a person has not hidden the location at the house (**Hide location in outputs**);
  - the output has its location switch on (**House location and map**, **House locations and maps**).
- **Setting:** **Settings → Data and privacy → House location in outputs**: **Show** (default) or **Hide**. “The
  saved house page, the family book, the family pages, the gift and the HTML export show where houses stand: cuts of
  the map, the coordinates and links to other maps. Each of them can change it. A house whose location is hidden by
  hand stays without it.”
- **Switches in the outputs** (filled in from Settings; off: the town only):

  | Output | Switch | When it is shown | Where it starts from |
  |---|---|---|---|
  | Save house page | **House location and map** | the house has a location; for one hidden by hand, instead of it “The house location is hidden by hand; the file gives the town only.” | always from Settings ([S10.3.2](#S10.3.2)) |
  | Family book | **House locations and maps** | the part **Houses** and a house in the chapter with a location not hidden by hand | last time for this tree, otherwise from Settings |
  | Family pages | **House locations and maps** | houses as pages and a house page with a location not hidden by hand | last time for this tree, otherwise from Settings |
  | Give a family tree | **House locations and maps** | the tree has a house with a location not hidden by hand | last time for these recipients, otherwise from Settings; **Start over with defaults** from Settings |
  | HTML export | **House locations and maps** | the HTML format, not a quick save; for the active tree only with a house with a location not hidden by hand | always from Settings |

  The switch in the book: “A cut of today’s map with the point of each house, its coordinates and how sure the
  number’s match is; off: the town only. A house hidden by hand stays without it.” In the gift and the HTML export:
  “The coordinates of houses go in the file; off: the town only. A house hidden by hand stays without them.” A choice
  in an output does not change Settings.
- **Certainty:** “Today’s location · number match confirmed” when a person set or confirmed the point (in the app or
  in the research); otherwise “Today’s location · number match assumed”.
- **Picture:** today's OpenStreetMap map with the attribution “© OpenStreetMap contributors, licence ODbL”.
  - HTML (the saved house page, the family pages also as a ZIP, the pages in the gift) adds further pictures: the
    historical layers the research supplied for the house's place ([S10.3.1](#S10.3.1)), at most 8 pictures with
    a layer switch without a script. A browser without this support and print show all pictures one below another.
  - The book (also the book in the gift) gives only today's map and does not split the cut across pages. The links
    **Open elsewhere** are only on screen, not in print.
  - The gift makes the cuts from the package's data and from the research's results for houses, which it reads
    through the bridge ([S10.10](#S10.10)); without the bridge only a house whose point a person set or confirmed has
    a location. A location only from the research does not go into the HTML export. From app 3.35.0 the gift with
    **Without photos** makes no map cuts: the location only as coordinates, without an empty space.
- **Without the network:** the cut is made once and the app keeps it in this browser; the next book, PDF or gift
  takes the kept one. Without the network and without a kept cut, or while the map is not allowed (**Show the map**),
  the output gives only the coordinates and the certainty, without an error. At most 10 s are waited for one picture.
- **House page**, the **Map** section: for a house with a location the line “Outputs (HTML, book) show the house
  location.” and **Hide location in outputs**. After hiding, “The house location is hidden by hand in outputs (HTML,
  book).” and **Show location in outputs**. Each is one step of **Undo**.
- **Limits:**
  - hiding by hand at the house always wins, even when the output's switch is on;
  - **Send to a relative** has no switch and does not read Settings; the backup and the JSON export without
    protection carry the tree's data as they are;
  - hiding by hand is only in the app's tree (the JSON file); it goes neither to the research nor to GEDCOM;
  - a read-only tree shows only the state, without the button.
- **Controls:** app: **Settings → Data and privacy → House location in outputs**; house page → **Map** → **Hide
  location in outputs** / **Show location in outputs**; **Save house page** → **House location and map**; **Book and
  pages**, **Give a family tree** and the HTML export → **House locations and maps**.
- **Since:** app 3.33.0
- **From app 3.35.0:** a house with its location hidden by hand does not pass it on even in a JSON or HTML export
  with the protection of living people (every protection choice except full data), nor in **Send to a relative** and
  its package of changes, even with full data. The backup and the export of full data for oneself keep the location.
- **From app 3.37.0 and research 1.42.0:** hiding the location by hand and revealed events also go to GEDCOM and to
  the research; the research keeps them and returns them to an app that can read them ([S10.15](#S10.15)).

<!-- zdroj: app:438de916 src/house-privacy.ts houseOutputFilter (do 3.33.0 před T10 location jen bez recentPeople; locationBy recent|manual; locationSure confirmed: user.location nebo research.location.confirmed), src/house-map-shot.ts (HOUSE_SHOT_TIMEOUT_MS 10 000, today = OSM dlaždice, vrstvy výzkumu jen HTML, ShotCache), src/ui/house-map-shots.ts (IndexedDB strom-map-shots, tilesAllowed: isMapTilesAcknowledged), src/book-houses.ts (figure, houseCoordsText, houseSureText), src/book-options.ts bookHouseMaps (výchozí zapnuto), src/book-memory.ts houseMaps, src/ui/book-ui.ts book-house-maps, src/types.ts HouseUserData.hideLocation (ne v ged-houses.ts) · strings.ts houses.page.map.outShown, outHidden, hideOut, showOut, sureConfirmed, sureAssumed, osmAttribution; book.dlg.houseMaps, houseMapsHint; book.houseChapterProtected; map.tilesNoticeOk · 3.35.0: app:2352da98 src/privacy.ts applyLivingPrivacy (mode !== 'full' || gift || options.shared → applyHouseLocations), applyOutputPrivacy opts.shared, src/export.ts share.shared, src/ui/share-ui.ts shared: true, src/__tests__/house-location-outputs.test.ts · dirigent:spec/145 T10 · dirigent:spec/145 T3 · prace/1127-app-145-vypraveni-poloha Výsledek · T10: app:51223455 src/house-privacy.ts houseOutputFilter (locationBy manual|output, HouseOutputChoice.location; „Not personal data“), src/settings.ts isOutputHouseLocation/setOutputHouseLocation (výchozí !== false), index.html output-house-location-setting, src/ui/book-ui.ts sw houseMaps outputHouseLocation.housesSwitch/housesSwitchHint (bookHouseMapsState shown; stránky: housesWithLocation u domů jako stránky; opts.houseMaps z book-memory, jinak isOutputHouseLocation), src/ui/gift-tree-ui.ts gift-house-location (jen dům s location a bez hideLocation, dataSwitchHint, giftRestart → Nastavení), src/gift-memory.ts houseLocations, src/ui/encryption-ui.ts setupExportHouseLocation (jen html, ne rychlý export; vždy z Nastavení), src/ui/house-page-ui.ts showHouseSaveDialog house-location · app:6ec8204e src/gift-package.ts houseShots (stránky a kniha daru, ne při houseLocations false; kniha houseMaps podle přepínače balíčku), src/ui/gift-tree-ui.ts giftHouseShots (vrstvy z houseStatus), src/book-css.ts (Otevřít jinde jen na obrazovce) · app:4c403da2 · src/house-map.ts HOUSE_SHOT_SWITCH_MAX 8, src/house-page-css.ts .hmap-sw (:has, bez skriptu) · strings.ts outputHouseLocation.*, houses.page.map.outShown, houses.hiddenSummary, book.houseChapterProtected · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.5"></a>
### S10.3.5 House portrait

The house page has a square house portrait at the top, cut out like a person's portrait
([A12](A12-portrait-and-couple-photo.md)). Under it are the author, the licence and a link to the original source
("Source: commons.wikimedia.org ↗"). A click enlarges it; in the enlargement **Portrait · Whole picture** switches.

| Where the portrait comes from | What the choice **House portrait** offers |
|---|---|
| **Pictures of the house from the research** | pictures of the house stored in the research ([S10.7.2](#S10.7.2)) and pictures of the look that can be loaded; when the research is not running, only their number |
| **House materials** | pictures from the house's materials, newest first; the same picture once |
| **From the computer…** (on a touch device **From this device…**) | an own photo; with **Also to the research as house material** the whole photo goes to the research too |

- **Crop:** a square in the editor with a preview of the **Houses list** row, the house page and the family pages. A
  small picture: "The picture is small, the portrait may be blurry." A house that already has a portrait: "The house
  already has a portrait. Done replaces it; this can be undone." Saving, a new crop and removing are each one undo
  step.
- **Automatic portrait:** when the research stores a picture of the house, the app cuts the portrait out of it by
  itself ("Cut automatically from the picture of the house in the research."); one at a time, at most five a minute,
  not in a tree that cannot be changed. A portrait chosen by hand always comes first.
- **Only a link:** a house for which the research knows only the picture's page has **Take over the house picture**:
  a research task downloads the picture ([S10.7.2](#S10.7.2)). A picture of the town or a web page cannot be a
  portrait.
- **The Houses window:** a column with a small portrait, only when at least one house of the list has one; the small
  house at the number now means a photo of the house stored in the research ("Photo of the house in the research"),
  only at a house without a portrait.
- **Outputs:** the saved house page always has the portrait (embedded in the file). The family pages, the gift and the
  book's **Houses** chapter (under the house's heading, with the author, licence and source in the caption) follow
  the photo settings. A picture of the house stored in the research goes into outputs at most at 800 px and only with
  **Web photos in outputs** ([S10.7.1](#S10.7.1)); otherwise a caption with a link.
- **Limits:**
  - data version 31: an older app opens a tree with a house portrait read-only;
  - a phone and other devices through the gate: only **From this device…**;
  - taking over a picture needs research 1.44.0 or later.
- **Controls:** house page: **Add house portrait…** (when there is something to take it from), **⋯** › **Add house
  portrait…**, **Change house portrait…**, **Edit portrait crop**, **Remove portrait**, **Take over the house
  picture**, **Look up house portrait** ([S10.3.6](#S10.3.6)).
- **Since:** app 3.39.0 (taking over a picture research 1.44.0)
- **From app 3.40.0:** under the portrait stands **House gallery ›**, and a house's bubble on the map shows the
  portrait as a strip under the heading ([S10.2.3](#S10.2.3)). A new house portrait is saved with as many pixels as
  the crop covers in the source, at most 1200 and at least 256 (a person's portrait stays 256 px), so the enlargement
  shows it sharp.
- **From app 3.44.0:**
  - **Picture from the research:** a house without a portrait shows the picture of the house from the research, in
    a tree followed live too. It is only shown: it is not stored in the tree and does not go into print and outputs.
    After a portrait is removed by hand it is not shown;
  - **View from above beside a street snapshot:** when a street snapshot replaces a portrait that was a view from
    above, the view stays under the portrait as a smaller picture **View from above** with its source, in the saved
    house page and after opening again too. A click enlarges it. After the snapshot is removed it is the portrait
    again;
  - **On every device** a portrait chosen by hand is the same ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:a24d0a9c4, d85391a6d src/ui/house-portrait-ui.ts housePortraitAfterPick, housePortraitAfterRemove · house-page.ts topViewHtml · dirigent:spec/145 T38 -->
<!-- zdroj 3.40.0: app:7d76b417 src/photo.ts (HOUSE_PORTRAIT_MAX_SIDE 1200, PHOTO_SIZE 256 nejméně, bez zvětšení), src/ui/portrait-editor.ts, src/houses-gallery.ts (zvětšení: portrét od 512 px sám) · src/__tests__/house-portrait-size.test.ts · CHANGELOG.cs.md 3.40.0 Drobné opravy -->
<!-- zdroj: app:e6b1954a (verze dat 31, portrét, zdroj, vlastní fotka, automatický portrét, POST /houses/picture) · 267b716d src/ui/portrait-picker-ui.ts, portrait-editor.ts, house-portrait-ui.ts (jeden krok zpět) · a6078140 hlavička, zvětšení, automatické portréty (po jednom, nejvýš 5 za minutu, ne ve stromu, který nejde měnit) · 5eb616d9 seznam Domy · 0ce14a33 výstupy (800 px, náhled 512, Fotky z webu ve výstupech) · d9352eb2 · strings.ts houses.portrait.*, portrait.fromComputer, fromDevice · CHANGELOG.cs.md 3.39.0 „Portrét domu“ · dirigent:spec/145 T14 -->

<a id="S10.3.6"></a>
### S10.3.6 Look up house portrait

A house without a portrait can get a task from the research that looks only for a picture of the house: what the
research searches and in what order, [S10.7.3](#S10.7.3) says. The task goes first in the research's queue, one for
each house. A house whose location is not known first gets a location task, one for the town's houses; the search for
the picture waits for it ([S10.6.3](#S10.6.3)).

- **One house:** **⋯** of the house page › **Look up house portrait** (with the AI mark). The notice “Looking up the
  house portrait is in the queue.”; the section **The building** then says “Portrait search queued.” or “Portrait
  search running.”.
- **A town:** the **Houses** window › **⋯** at the town's name › **Look up portraits** (with the AI mark). It takes
  all houses of the town without a portrait, also those the window's filter hides. Before sending it asks (“Look up
  portraits · <town>”: “N houses without a portrait. One task for each house goes first in the research’s queue.”,
  with an estimate of the agent's work) and **Look up** sends one request. The notice “Portrait search in the queue for
  N houses.”. A town whose houses all have a portrait has no **⋯**.
- **The house's point:** **Look up house portrait**, **Look up portraits** and **Create manual task: panorama
  snapshot** send only a point that a person gave the house. The research searches by it and does not write it into
  the house; a house with such a point gets no location task. The research's point (of any certainty) is not sent:
  the research knows it itself. A house whose point is only the research's guess thus gets a location task first
  ([S10.6.3](#S10.6.3)). Without a point from a person the request goes without a point.
- **Portrait not found:** the task ended without a picture and the house has no portrait. The section **The
  building** (also at a house of which the research has nothing else yet) says “Portrait not found: <what the agent
  went through>.” and under it:
  - **Panorama at the house**: the links **Street View** and **Mapy.com** at the house's point (Mapy.com opens the
    map at the house, the panorama is switched on there); a house without a point has only **Map of the town** on
    Mapy.com; without a point of the house and of the town no link. They are only links: neither the app nor the
    research downloads anything from these services;
  - **Paste snapshot from clipboard**: a screenshot a person took in the panorama opens in the portrait crop editor
    ([S10.3.5](#S10.3.5)). When the clipboard holds no picture (or the browser does not let the app read it): “The
    clipboard holds no picture. A picture file can be chosen instead.” and the choice of a file. The snapshot is
    stored only in the tree (without **Also to the research as house material**) as a picture for private use
    ([S10.7.4](#S10.7.4)); its source is the panorama link last opened at this house (otherwise Street View), the
    author “Google Street View” or “Mapy.com”. The notice “Panorama snapshot saved as the house portrait.”; a research
    that knows manual tasks then closes the house's manual task by itself;
  - **Create manual task: panorama snapshot**.
- **Manual task: panorama snapshot:** an awaiting task for a person only, with a link to the panorama at the house's
  point (without a point a search of the town and number on the map) ([R6](R6-awaiting-action.md)). `strom run`
  never takes it, no agent wakes it, nothing is downloaded: the street panorama services allow no tool to download
  their pictures. One lives at a house. The notice “Manual task created.”, for a town “Manual tasks created: N.”, or
  “No manual task was created.”. The research does not create it by itself: it comes only on a person's word.
- **Portrait caption:** a crop from the map has “View from the map · ČÚZK – on-line · CC BY 4.0”, a picture for
  private use “<author> · licence unknown · private use”. The same at the pictures in the section **The building**.
- **Limits:**
  - **Look up house portrait** and **Look up portraits** only with a research in which an agent works (not the Strom
    archive), only in an editable tree, only at a house without a portrait and without a search running;
  - **Create manual task…** only in an editable tree and at a house without a portrait; **Paste snapshot from
    clipboard** only in an editable tree;
  - with an older research these items are not there.
- **Controls:** app: house page › **⋯** › **Look up house portrait**, **Create manual task: panorama snapshot**;
  **Houses** › **⋯** at the town › **Look up portraits**, **Create manual tasks: panorama snapshots**; terminal:
  `strom house picture <house> --find`, `strom house picture --find --town <town>`,
  `strom house manual <house> --panorama` (`--done`: the snapshot is in, the task closes).
- **Since:** app 3.39.0, research 1.44.0
- **From app 3.44.0:** the links to the panorama and the map are at a house in a tree followed live and in a tree that
  cannot be changed too. At a followed one it says: “The tree is followed live and is read-only. A snapshot can be
  pasted after following ends.” With research 1.49.0 the snapshot does not stay only in the tree: it goes to one's own
  devices of the same research ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:d85391a6d streetFollowed · app:3ffef0473 · research:b3693090 -->
<!-- zdroj: app:849ade8b src/ui/house-page-ui.ts housePageFindOffered (house.findPicture, upravitelný, bez portrétu, bez hledání), housePageManualOffered (house.manualTask), houseLookFind (stav z lookState.find, actionsHtml paste-panorama, manual-task) · src/house-page.ts portraitFindHtml (pictureSearch.found false a bez portrétu; notFoundWhy; Panorama u domu, data-pano), portraitFindSection (sekce look i bez jiných výsledků), housePanoramaLinks (streetview, mapy u bodu; bez bodu Mapa obce na Mapy.com; nic se nestahuje), houseShownPoint, housePortraitCredit (Pohled z mapy, licence neznámá · soukromé použití) · src/ui/house-portrait-ui.ts askHousePortraitFind (refs + points, findQueuedToast / findTownToast), askHouseManualTask (manualToast, manualNone), pasteHousePanorama (clipboardImage, pasteNone + výběr souboru, treeOnly, private, credit Google Street View / Mapy.com, manual done) · src/ui/houses-ui.ts houseTownMenuItems (most, ne housesReadOnly, ne prohlížení, domy bez portrétu všechny), askTownPortraitFind (findTownBody, odhad estimate.perPicture, findTownStart) · app:5b402529 (id výzkumu A… s body) · strings.ts houses.portrait.find* , notFound*, panorama*, mapyNote, paste*, manual*, mapView, privateUse · research:e859671f src/core/live.ts AGENT_FEATURES house.findPicture (ne house.manualTask) · strom help house picture, house manual · cs.json house.panorama.why · app:20d47d21 src/house-page.ts housePersonPoint · src/ui/house-portrait-ui.ts houseTaskRefs (jen bod člověka, pro askHousePortraitFind i askHouseManualTask) · dirigent:spec/145 T15, T17 -->

<a id="S10.3.7"></a>
### S10.3.7 Sources at holders and residents

A row of a holder or resident with a source carries the numbers of its sources after the name. The number leads to
the source in the section **Sources and materials**; the text of the source is not in the table.

- **Numbers:** the sources in **Sources and materials** have the numbers 1…n in the order of the list. One source has
  one number on the whole page, even when the rows cite it with different pages. An output numbers what it shows; a
  row it leaves out moves no number.
- **Click in the app:** a click on the number scrolls to the source, highlights it for 1.6 s and puts **↩ Back to the
  row** into the source, which returns to the row (to its number).
- **In the outputs** (the saved house page, the gift, the family pages) the number is a link to the source on the same
  page, which is highlighted after the click.
- **Limits:**
  - a row without a source has no number and no mark;
  - the book does not have the numbers of the house page: the sources of holders and residents stay numbered notes of
    the chapter **Houses** ([S10.10](#S10.10)).
- **Controls:** app: house page → **Holders and residents** → the number at a row; **↩ Back to the row**.
- **Since:** app 3.40.0

<!-- zdroj: app:b3ad421c src/house-page.ts sourceNumbers (1…n v pořadí seznamu, jeden pramen jedno číslo, po filtru výstupu), citeMarksHtml (odkaz #hp-src-N s názvem pramene, řádky hp-row-<id>), src/ui/house-page-ui.ts (posun, is-flash 1600 ms, citeBack, zpět na číslo; uložená stránka :target), src/book-houses.ts (kniha bez čísel stránky, notes.cite) · app:5e2eb47f strings.ts houses.page.citeBack (↩ U+FE0E) · e2e/house-family-window.spec.ts · dirigent:spec/145 T33 (rozhodnutí 20. 12.) -->

<a id="S10.3.8"></a>
### S10.3.8 Maybe family outside the tree

A holder or resident of a house who is not in the tree may belong to the family of someone in the tree. The research
writes it as a hypothesis ([S10.6.6](#S10.6.6)) and the app shows it at the row as **maybe family**. A person always
decides; neither the research nor the agent adds anyone to the tree.

- **Label at the name:** a name outside the tree is a button with the label **· maybe family ›** (the hypothesis is
  open and the research has not proposed rejecting it), otherwise **· outside the tree ›**. Beside the heading
  **Residents** stands the count (“2 possible relatives outside the tree”). A click opens the detail under the row,
  Esc closes it.
- **Detail of the row:**
  - **Sources** of the row with numbers ([S10.3.7](#S10.3.7));
  - **Research**: the relation as a word by the row's sex (“sister”, “brother”; an unknown sex in general terms), the
    certainty (**certainty high**, **certainty medium**, **a guess**), **to** <person in the tree>, **based on:** the
    hypothesis's other sources and the research's reasoning. A source is a number from the list, otherwise its name,
    never an internal mark of the research. When the person of the hypothesis is no longer in the tree: “the person
    the hypothesis is about is no longer in the tree”;
  - **Follow-up**: **not done**, **queued**, **being researched**, **waiting for an answer** (with **Answer**), or
    done with the result **certainty raised**, **certainty lowered**, **refuted**; at a refuted one “the research
    proposes to reject it”;
  - a rejected hypothesis is one quiet line “maybe family rejected”.
- **Actions in the detail:**
  - **Follow up** (AI mark): the follow-up of the hypothesis as a task on top of the research queue (“The follow-up
    is in the research queue.”); only while the follow-up has not been done, and with the research's agent;
  - **Add to the tree…**: the dialog below; also at a row outside the tree without a hypothesis;
  - **It is a person of the tree…**: the row is someone who is in the tree already ([S10.3.10](#S10.3.10));
  - **Reject**: the row shows “maybe family rejected” at once and a notice with **Undo**; the rejection goes to the
    research (the research abandons the hypothesis) once the notice disappears. When the research refuses it, the
    row comes back with the reason;
  - **Show in What the research knows ›**: the hypothesis at the person in the tree
    ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Reject and pairing:** **Reject** is there only with a research that decides in the app
  ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)). A page not paired with the research has instead a field for the code from the window **Strom** and **Pair and
  send**, with the same texts and steps as the hypothesis card ([R5.6.2](R5-conflicts.md#R5.6.2)). When the pairing
  no longer holds at sending, the row is **maybe family** again and the page says “The pairing with the research no
  longer holds; the decision was not sent.”
- **Add to the tree** (a dialog as for adding a relative): the given name and surname from the row (exactly two
  words are split, otherwise everything is the given name), “from the research of house …”, the sex guessed from the
  name, **Residence in the house** **From**–**To** from the row; **Relation to a person in the tree**: **Person in
  the tree** (first the person of the hypothesis, then the holders and residents from the tree) and **Relation**
  (father / mother only into a free place, son / daughter, brother / sister, partner, or “no relation, only the
  house”), preselected by the hypothesis; “relative” preselects nothing. A sibling of a person without parents: “…
  has no parents in the tree: both get shared unknown parents, as with Add sibling.” **Will be attached**: the row's
  sources as citations of the residence (a source the tree does not have as a copy of the record), the hypothesis's
  sources and the residence row.
  - The duplicate check as when adding a relative. The person, the relation, the residence in the house and the
    row's link are one step of **Undo**. The notice “Jan Horák is in the tree.” with **Open person**.
  - The row is at once a person of the tree on the page and in all outputs. The link goes to the research once the
    person has a research number (after the tree is sent); the research then decides the open hypothesis as a
    person's word: of the family, or, with “no relation, only the house”, not.
- **Find family outside the tree** in the house's ⋯ (the house page and the row in the **Houses** window), AI mark,
  second line “from the stored residents and holders; what is found is followed up in the registers”: the research
  at once goes through the stored holders and residents of the house ([S10.6.6](#S10.6.6)), makes hypotheses and the
  follow-up. The notice “Maybe family found: 2 rows.”, or “Family outside the tree: nothing new.” The app remembers
  the latter on this device for the tree and the house: after the house's state stands “family outside the tree:
  nothing new (<day>)” and the item disappears until a new row outside the tree comes. It goes neither into the
  tree's data nor into the outputs.
- **Find family outside the tree (N)…** in a town's ⋯ and in the ⋯ in the bar ([S10.2.5](#S10.2.5)): a dialog with
  a preview “The research goes through the stored residents and holders of N houses in M towns and makes a “maybe
  family” for people outside the tree with the same surname.”, the ticked **Also a follow-up in the registers** (“the
  research agent checks the maybe family found; without it only the hypotheses, no AI”), the time of the follow-ups
  and **Left out:** (“no residents outside the tree”, “the house is not researched yet”). **Find**; the notice “Maybe
  family found: 3 houses.” Without the follow-up nothing is searched in the archives and no session starts.
- **Limits:**
  - **Find family outside the tree** at a house only at a researched house with a row outside the tree without a
    hypothesis that does not reach into the last roughly 100 years;
  - the actions only in an editable tree outside view mode and only with a research that can do them; **Follow up**
    and the search with the follow-up only with the research's agent, **Add to the tree…** also without it;
  - a row from the last 100 years the research does not follow up: “The row is from the last 100 years; the research
    does not look into its family.”; a decided hypothesis neither: “The research has decided this hypothesis
    already.”;
  - the outputs (the saved house page, the gift, the family pages, the book) have no label, detail or hypotheses; a
    name outside the tree is in italics in them ([S10.3.2](#S10.3.2)).
- **Controls:** app: house page → **Holders and residents** → the name with the label → **Follow up**, **Add to the
  tree…**, **Reject**; the house's ⋯ → **Find family outside the tree**; a town's ⋯ and the ⋯ in the bar of the
  **Houses** window → **Find family outside the tree (N)…**. Terminal: [S10.6.6](#S10.6.6).
- **Since:** app 3.40.0, research 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseFamily, houseFamilyCount, requestHouseFamilyCheck ({house, hypothesis, check: true}), requestHouseFamilyFind (check false), linkHouseResident (404 house.person.unknown), features house.family, house.familyCheck, house.familyFind, house.residentLink, značky RESEARCH_BRIDGE_MARKS · app:d70c18df src/house-page.ts personRow, houseRowDetailHtml, familyCheckHtml (houses.st.*), familyOpenCount, src/ui/house-page-ui.ts (canAct canEdit, agent, link, reject jen here|device|pair) · app:bc3c7cb8 familyRelWord (pohlaví řádku), familyTextHtml (číslo pramene, bez S…/P…), zamítnutá jedním řádkem · app:1481d7dd houseFamilyPairHtml, pairLost · app:d27ebd82 src/ui/house-add-ui.ts (Přidat do stromu, rozdělení jména, odhad pohlaví, links[rowId], applyRelation, jeden krok Zpět, odeslání po čísle výzkumu), app:391aecf4 toast · app:bca03c74 src/ui/house-page-ui.ts, src/ui/houses-ui.ts (Najít rodinu mimo strom: house.familyFind, agent, canEdit, ne prohlížení; strom.houseFamilyNothing.{treeId}; HouseManyAsk family, I dovýzkum v matrikách → check false) · strings.ts houses.page.maybeFamily, familySummary, dt.*, familyRel, certainty, toPerson, basedOn, check.*, rejected, personGone, act.*; houses.add.*, familyFind, familyFindNote, familyNothing, familyNothingToast, familyFound, familyCheckToast, errFamilyDone, errFamilyRecent; houses.many.familyN, body family, familyCheck, familyCheckHint, familyPlain, reason.house.family.* · research:6d9adcdb src/core/housefamily.ts familyOut, familyLink (rozhodnutí jako uživatel, none → B), src/core/live.ts POST /houses/family, /houses/resident · research:7770f13a (texty bez čísel výzkumu) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ · dirigent:spec/145 T34 -->

<a id="S10.3.9"></a>
### S10.3.9 Researched from–to: the history further on request

The research of a house goes only through the family's time in the house ([S10.6.5](#S10.6.5)). Under the table
**Holders** the page says which years it went through (“Researched 1820–1910”) and offers to go further.

- **Sentence under Holders:** **Researched <from>–<to>**, possibly with “nothing found earlier”, “nothing found
  later” or “nothing found earlier or later”; during an extension “being extended into the past”, “… into the
  future”, “… both ways”, or **waiting for an answer**.
- **Further back** / **Further forward** (AI mark) beside the sentence: a task that moves the history one holder
  further goes on top of the queue (“Extending the history of 12, Lhota into the past is in the research queue.”).
  Only on a side where there may still be something, and when the history is not being extended just then. The same
  is in the house's ⋯ with the second line “one holder before 1820” / “one holder after 1910”.
- **Extend the houses’ history (N)…** in a town's ⋯ and in the ⋯ in the bar ([S10.2.5](#S10.2.5)): a dialog with a
  preview “The research extends the history of N houses in M towns by one holder beyond the period researched; what
  was gone through is not gone through again.”, **Into the past** (ticked, “before the first holder researched”) and
  **Into the future** (“after the last holder researched”); without a direction **Extend** cannot be pressed. **Left
  out:** “the house is not researched yet”, “nothing further to look for”.
- **Limits:**
  - the sentence is only at a house with a researched history and only in the app; the outputs have neither it nor
    the actions, they show only what was found;
  - before the first holder there is no gap “not known”: earlier was not searched;
  - the actions only in an editable tree, with a research that can do them and with its agent. The research's
    refusals: “The history of the house is not researched yet.”, “There is nothing further to look for that way.”
- **Controls:** app: house page → **Holders** → **Further back**, **Further forward**; the house's ⋯; a town's ⋯
  and the ⋯ in the bar of the **Houses** window → **Extend the houses’ history (N)…**. Terminal: `strom house
  extend` ([S10.6.5](#S10.6.5)).
- **Since:** app 3.40.0, research 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseWindow (from, to, past|future more|none, extending dir, queued|running|waiting), requestHouseExtend · app:d70c18df src/house-page.ts houseWindowHtml (edgePast/Future/Both, extending, st.waiting, Dál jen more a bez extending; canExtend = canEdit && house.extend && agent), holdersTable (žádné nezjištěno před prvním) · app:bca03c74 ⋯ domu extend-past|extend-future (extendNotePast/Future), HouseManyAsk extend (past zaškrtnuté, both, bez směru disabled), extendToast · strings.ts houses.page.window, extendPast, extendFuture, edge*, extending.*; houses.extendToast, extendNote*, errUnresearched, errWindowNone; houses.many.extendN, body extend, past, pastHint, future, futureHint, reason.house.unresearched, house.window.none · research:e4bb1e2b src/core/housewindow.ts houseWindowView, src/core/live.ts POST /houses/extend (top výchozí true) · research:6350b5f1 status waiting · dirigent:spec/145 T35 -->

<a id="S10.3.10"></a>
### S10.3.10 A row of the house is a person of the tree

A holder or resident who is in the tree already is linked to that person and is not maybe family. A certain match the
research links by itself ([S10.6.7](#S10.6.7)), the others a person; the research never overwrites a person's decision.
Whoever matches only by name, town and years is just suggested.

- **It is a person of the tree…** in the detail of a row outside the tree ([S10.3.8](#S10.3.8)), with or without maybe
  family. The dialog **Link to a person of the tree**:
  - **Suggested by the research**: at most 5 people of the same given name and surname, the likeliest first, each with
    the reason “match:” (name, spouse, a record in this house, a record in the town, years of life). Nobody is chosen
    in advance. Without a suggestion the section is not there;
  - **Another person of the tree**: a search among the people the research knows; “People the research does not have
    yet can be chosen once the tree is sent to it.”;
  - **Link**: the link goes to the research at once. “Only the row of the house is linked; nothing is written to the
    person.”, so no residence either.
- **A linked row:** the name is the name of the person of the tree and a link to them, with **· linked ›** beside it.
  Maybe family and its actions disappear and the hypothesis is put aside, not decided. A click on the label opens the
  detail: **Sources** and **Link**, that is who linked it (**linked by the research**, **linked by hand**) and when,
  for the research the match, and the name “in the record”.
- **Unlink** in the same detail works at every linked row, also one linked by the research, by the agent or through
  **Add to the tree…**. The row is outside the tree again and the maybe family put aside opens again. The person,
  their residence and sources stay in the tree.
- **Find family outside the tree** ([S10.3.8](#S10.3.8)) links certain matches too: “Linked to people of the tree:
  2 rows.”; the preview for several houses says “Rows the research links to people of the tree by itself: 2.”
- **Limits:**
  - only with a research that can link, and linking and unlinking only in an editable tree outside view mode; no agent
    is needed;
  - a row the agent or a person linked to another person has to be unlinked first;
  - the outputs have neither the label **linked** nor the detail; a linked row is a person of the tree in them.
- **Controls:** app: house page → **Holders and residents** → a name outside the tree → **It is a person of the
  tree…**; **linked ›** → **Unlink**. Terminal: [S10.6.7](#S10.6.7).
- **Since:** app 3.40.0, research 1.45.0

<!-- zdroj: app:626f5407 src/house-page.ts linkedMarkHtml (ne ve výstupu), linkedRowDetailHtml (dt.link, linkBy, linkMatch, linkRecord), houseRowDetailHtml (family-same), src/ui/house-same-ui.ts showHouseSameDialog (candidates, nikdo předem, PersonPicker jen personResearchRef), linkHouseRowSame, unlinkHouseRow (i links[řádek] stromu; osoba, bydliště a prameny zůstanou), src/ui/house-page-ui.ts familyLinked, src/ui/houses-ui.ts familyLinks · strings.ts houses.same.*, houses.page.act.same, unlink, linked, linkBy, linkWhy · research:176cc69d src/core/housepeople.ts CANDIDATES_MAX 5, sameLink (house.row.linked), unlinkItem; feature house.residentSame · dirigent:spec/145 T36 -->


<a id="S10.3.11"></a>
### S10.3.11 A contradiction with what was searched, and reading again

When a finding shows that the house should have been in a source searched without a find, the agent writes the
contradiction into **What is not known**: “… – this contradicts what was gone through with nothing found: “…”. It may
have been overlooked there; it is read again only when the person chooses so.” No task, question or reading comes of it
by itself.

- **Read again…** at the contradiction opens a dialog:
  - **Source**: the one in which nothing was found;
  - **Years from** and **to**: filled in beforehand; both are needed, as whole numbers, the first not after the second;
  - an estimate: 15 minutes until the research has measured its own;
  - only this source and only the given years are read again. The history of the house does not change; what is found is
    written under the contradiction;
  - the button **Read again**, with the AI mark and without a terminal.
- **One task:** it goes to the top of the queue and the agent reads only the given source and years in it; it creates no
  further task. The same reading is not requested twice while it is in the queue.
- **State** under the contradiction: “the source will be read again: in the research queue”, “the source is being read
  again”, “reading again waits for an answer”, “reading again is postponed”.
- **Result** under the contradiction: “read again <day>”, the years, **found** or **not found**, a text and, for a find,
  the source. What was searched before and the contradiction stay as they were.
- **Settled** is written only by a person, at once and without a dialog: “settled <day>”. **Take “settled” back** opens
  the contradiction again.
- **Limits:**
  - with an older research or app the contradiction is text only;
  - **Read again…** only where the research's agent is allowed; on another device by the permission for houses;
  - not in the Strom Archive and not at a town skeleton;
  - the saved house page, the book and the Gift have only the text of the contradiction.
- **Controls:** app: house page → **What is not known** → **Read again…**, **Settled**. Terminal: `strom house reread
  <house> --item u… --from <year> --to <year>` (`--in-turn` in the queue's order instead of the top), `--settled yes|no`.
- **Since:** app newer than 3.42.0, research newer than 1.47.0
- **Enforced by the code:** one task, its source and years, closing only with a result, starting it and **Settled** only
  by a person.

<!-- zdroj: app:03b0e1dd, f825f1c2 src/strings.ts houses reread, rereadState, settle, unsettle · research:cdc73f52, 2fc51ef3, eb089ff6 src/core/housereread.ts, src/commands/house.ts, assets/method/house.md (house-reread) · dirigent:spec/208 -->


<a id="S10.3.12"></a>
### S10.3.12 A house portrait on every device

A house portrait chosen by hand is the same on every device of the same research, with its crop, source, author and
view from above. The same holds for removing it.

- **Two choices:** the later one holds. A choice whose time is not known does not replace a choice from another
  device.
- **Earlier portraits:** the choice of a portrait offers the group **Earlier portraits**, at most 5 for a house. The
  one chosen from it holds on every device again.
- **Limits:**
  - a portrait the app cut by itself is not sent: each device finds it on its own;
  - without a connection the choice is sent once the research answers again;
  - on a device that received the portrait this is not an undo step; it can be taken back from **Earlier portraits**;
  - a private portrait goes only to one's own devices of the same research and stays marked as private; it does not go
    into outputs for others ([S10.7.4](#S10.7.4));
  - portraits do not go to another research by themselves.
- **Controls:** house page › **⋯** › **Change house portrait…** › **Earlier portraits**.
- **Since:** app 3.44.0, research 1.49.0

<!-- zdroj: app:3ffef0473, 89827f6a0 (společný portrét, dřívější portréty, soukromý) · research:b3693090, 24f0bffc house.portrait · strings.ts houses.portrait.groupEarlier · dirigent:spec/145 T38 -->

<a id="S10.4"></a>
## S10.4 Researching a house

The research can be requested at every house of the tree, also at a house below the threshold ([S10.1](#S10.1)) and at
a house the research does not know yet ([S10.4.2](#S10.4.2)), whether **House history** ([S10.5](#S10.5)) is on or
not. The house's research finds its history, location and look ([S10.6](#S10.6)).

- **House state** at the row, on the page, in the bubble on the map and in the **Places** window: **not researched**,
  **queued**, **being researched**, **done <day>**, **waiting for an answer** (with **Answer**), **postponed**, **own
  research waiting to be taken over**, **queued: the look of the house**; from app 3.40.0 also **not known to the
  research yet** (once the app has loaded the research's list of houses) and **location not found**
  ([S10.6.4](#S10.6.4)).
- **Main action by state** (from app 3.40.0), each with a quiet second line:
  - not researched, postponed and a house the research does not know → **Research the house…** (“history, location
    and look of the house”);
  - queued → **Research now** (only with House history on): the house's task goes straight to the top of the queue,
    without a dialog; the second line “now 3rd in the queue” when the research tells the order;
  - done → **Research again…** (“new sources only”);
  - being researched, waiting for an answer and own research waiting to be taken over → none.
  Up to app 3.39.0 the actions were called **Find the house history…**, **Move to the top** and **Request again…**.
- **The window Research house <number>, <town>** (for a finished one **Research house … again**): “The research finds
  the house’s history (parish registers, chronicles, maps and other permitted sources), its location and its look.”,
  for a house researched again “Sources already searched are not searched again; only new and unsearched sources
  are.”; for a house below the threshold “The house is below the threshold of the automatic House history (2
  generations or 30 years); the research does not take it by itself.”; the estimate; **Neighbouring family houses in
  the town are processed together** (at most 3 houses, houses with history preselected); **Attach material…
  (optional)**; **On top of the queue** (below); **Cancel** / **Research** (**Research again**). Then “House 12 will
  be researched next.”, or without the top of the queue “House 12 is in the research queue.”
- **On top of the queue, or in turn** (app 3.40.0, research 1.45.0): the checkbox **On top of the queue** (“Otherwise
  in the queue’s usual order.”) is ticked. Ticked: the house's task goes to the top of the queue. Not ticked: the task
  waits until its turn comes in the queue. The checkbox is there only with House history on and with a research that
  can do it; otherwise a requested house always goes to the top, as before.
- **Place in the queue** (research 1.45.0): a queued house carries its place in the queue, in the order in which
  `strom run` takes tasks; the app shows it at **Research now**.
- **Estimate:** the median of the measured house sessions in this research; until at least 3 are measured, it is 30
  minutes per house and 20 minutes per town skeleton, and no cost is shown.
- **Which way it goes:** with House history on, the task goes over the bridge, without a terminal (“The task goes over
  the bridge to the research queue, without a terminal window.”), with the AI mark. With it off: “House history is off
  in the research: it asks in the terminal, shows the estimate and, on a yes, researches the house at once.”
  ([S10.4.1](#S10.4.1)); the action has the mark **AI + terminal** ([S4.5.1](S4-research-from-the-app.md#S4.5.1)).
  **Research now** always goes over the bridge.
- **In the queue:** a house's task is requested and is never postponed. The town skeleton ([S10.5](#S10.5)), when the
  town does not have one yet, goes before the house. The house waits for its town's skeleton even after being moved to
  the top. A live task is only moved, and the neighbours are added to it. A finished house is searched again only in
  new sources, with a newer research by the scope (below).
- **Limits:**
  - only a house where someone of the tree lived; the town must be a place of the research, or the research adds it
    with the house ([S10.4.2](#S10.4.2)); neighbouring houses only from the same town;
  - neighbours are not offered for a house that is queued, being researched or waiting, nor for one researched again;
  - not in a Strom archive nor with a research waiting for an agent;
  - with House history off only where the app can open the research terminal; **Research now** with it off not at
    all;
  - a refusal (research busy, locked, disk full, no connection) gives the reason and changes nothing.
- **Controls:** app: the main action in the expanded house and ⋯ at a house in the **Houses** window, on the house
  page, in the bubble on the map, in the **Places** window (**House history <number>**); terminal:
  [S10.4.1](#S10.4.1).
- **When a house is researched** (app newer than 3.42.0 with research newer than 1.47.0): only with its history found.
  The location or the look is not enough, not even for the chip **Researched**, the counts, the Gift and the book. A
  researched house whose location or look is being looked up stays **done** (without the day) and has “queued: the
  location of the house”, “the location is being looked up” or “queued: the look of the house” beside it; **Research
  again…** stays.
- **Scope of the research** (app newer than 3.42.0 with research newer than 1.47.0, not on a connected device):
  - without a choice, a house not researched yet is gone through in all sources, house and residents; a researched one
    only in the sources not gone through (new, read in part, not opened) and the house only. The second line of the
    action is “sources not gone through only” or “all gone through”; then no task is created without a choice of scope;
  - **Change scope…** offers the sources: **Only sources not gone through**, **Chosen sources**, **Everything again**;
    and what is looked for: **The house only** (building, location, maps, chronicles, land registers, holders) or
    **House and residents** (also parish registers and censuses). **Back to the default scope** cancels the choice;
  - **Everything again** deletes nothing: findings, location, look, narrative and a person's entries stay, new things
    are added and a contradiction is written as a contradiction;
  - sources a person goes through by hand cannot be chosen; the window gives their number.
- **Since:** app 3.33.0, research 1.38.0; app 3.40.0: the actions' names, **Research the house…** at every house of
  the tree, the states **not known to the research yet** and **location not found**; research 1.45.0: **On top of the
  queue** as a choice and the place in the queue

<!-- zdroj: app:088d4657, aa4b1675 src/ui/house-request-ui.ts, src/ui/house-scope-view.ts, src/house-bridge.ts (house.request.scope; ne na připojeném zařízení) · research:67ba89a8, 17f3d86f · dirigent:spec/210 -->

<!-- zdroj: app:fdff31f0, 406c7e7a src/ui/house-request-ui.ts houseActionOf (none/held → research, queued → next jen on, done → again, takeover nic), houseActionMark (next nebo on: AI; off: AI + terminál), renderHouseRequest (title/titleAgain, what/againWhat, below, neighbours, attach, top jen on && house.request.top, M.top/topHint), toastNext/toastQueue · src/ui/house-state-ui.ts (st.unknown po načtení seznamu, locate-none) · strings.ts houses.req.* (research, next, again, note.*, title, titleAgain, what, below, modeQueue, modeTerminal, go, goAgain, toastQueue, toastNext), houses.st.unknown, locateNone · research:d1cadd2e src/core/live.ts POST /houses/request top (house.request.top), GET /houses queuePos (house.queuePos), src/core/houseauto.ts askHouse (top !== false → queueAt next) · dřívější zdroj: src/core/houseauto.ts houseEstimate (HOUSE_MEASURED_MIN 3, HOUSE_MINUTES 30, TOWN_MINUTES 20), src/core/live.ts houseRequestWrite (403 house.link, 404 house.unknown, 409 house.archive, 503 research.busy) · CHANGELOG.cs.md aplikace 3.40.0, výzkum 1.45.0 „Domy“ · dirigent:spec/145 T31 -->

<!-- zdroj: app:b5b3aca3 houseHistoryDone, houseResultDone, houseStateShown, strings.ts queuedLocation, runningLocation, queuedLook · dirigent:spec/208 -->

<a id="S10.4.1"></a>
### S10.4.1 Requesting in the terminal and from a link

In the terminal a house is requested with `strom house request <house> [--with <house>,<house>]`. The research prints
the estimate (“About N minutes of the agent's work; it takes the agent's time and the plan's usage.”, a cost only when
measured) and asks **Look for the history of the house <house> (one session of the agent)?** (Enter = no). After yes:
“The history of the house <house> comes first, at the next session of the research.”

- **From the app** (with House history off) the link opens the terminal with the heading **The Strom app asks for:**
  “look for the history of the house <house> — its numbers, holders and residents, what happened to it”. The terminal
  first checks that the agent is on the computer, shows the estimate and asks. Then “The history of the house <house>
  is first in the queue.” and **Start the agent's work on it now?**
- **Without confirmation:** with starting the agent from the app without confirmation
  ([S4.5.5](S4-research-from-the-app.md#S4.5.5)) it prints the estimate on one line, with the cost too, and starts the
  work without a question.
- **Limits:**
  - the agent does not request a house by itself, it is a person's word; without a terminal the command needs
    `--yes`;
  - a house without people of the tree, a town that is not a place of the research, or neighbours from another town:
    “Nothing was done.” with the reason;
  - confirmation from a phone only without a cost; with a cost the computer asks;
  - `strom house request` is not in the help `strom help house`; the link from the app calls it.
- **In turn, not on top** (research 1.45.0): `--in-turn` at one house lets its task wait in the queue's usual order
  (“… waits in the queue in its own turn”); without it one house always goes to the top. Several houses (`--town`, a
  list) go to the top only with `--next`.
- **With the town too** (research 1.45.0): `--add-town` at one house whose town is not yet a place of the research
  first creates the town's place from the name in the facts ([S10.4.2](#S10.4.2)); a place of that name written
  already: refused. The link from the app does it on **Research with the town**.
- **Controls:** terminal: `strom house request A0001`, `strom house request "Lhota 16" --with "Lhota 17"`,
  `strom house request A0001 --in-turn --yes`, `strom house request "lhota|16" --add-town --yes`.
- **Scope** (research newer than 1.47.0, [S10.4](#S10.4)), at one house only: `--scope new` (new sources), `rest`
  (unfinished ones), `unpassed` (both) or `all` (everything again); `--source <id>,<id>` chosen sources;
  `--house-only` the house only, `--with-people` house and residents. Without a choice, a researched house is gone
  through in the new sources, and when there are none, in the unfinished ones. `strom house sources A0001` shows the
  sources of the house with their ID and state.
- **Since:** research 1.38.0; `--in-turn` and `--add-town` research 1.45.0

<!-- zdroj: research:67ba89a8, 17f3d86f src/commands/house.ts request --scope, --source, --house-only, --with-people · dirigent:spec/210 -->

<!-- zdroj: research:src/commands/house.ts request (hidden, L232; ui.house.ask, ui.house.minutes, ui.house.usd, ui.house.asked, ui.house.again, ui.house.kept, --yes) · src/cli/menu-links.ts 436–482 (ui.link.asks, ui.link.what.house.search, ui.link.house.none/with/town, ui.link.noconfirm, ui.link.house.done, ui.link.house.now → strom run --task) · src/core/links.ts 525–546 · src/commands/links.ts 164–176 · commit 226f86e1 (K6.3a) · nález: house request skrytý v helpu · research:d1cadd2e src/commands/house.ts request --in-turn, --add-town (jen jeden dům, house.body), src/cli/menu-links.ts houseSearch addTown -->

<a id="S10.4.2"></a>
### S10.4.2 A house the research does not know, and a town it does not have

**Research the house…** works also at a house the research does not know yet and at a house in a town the research
does not have among its places. The dialog says what will happen before anything is sent.

- **The house was added in the tree after the last send to the research:** “The research does not know the house yet:
  it was added in the tree and the changes are not in the research yet.” and “The tree’s changes are sent to the
  research first; once it has read them, the house is queued.” The button **Send to the research and research**.
- **The research did not find the house in its copy of the tree:** the dialog says why (“The house’s address is
  written in the tree differently from how the research reads it, or the house is only joined by hand from several
  numbers. Correcting the address at the person helps; …”) and has only **Close**.
- **A town the research does not have among its places:** “The research does not have Lhota among its places yet.”
  and “Researching adds the town and queues the house with it. The town’s first house also takes the town’s frame,
  about 20 min.” The button **Research with the town**. The research creates the town's place with the name as the
  house's facts write it, guesses nothing further (no coordinates and no kind of place; the town skeleton determines
  the town, [S10.5](#S10.5)), and queues the house.
- **A place of that name is in the research already:** the research does not create the town a second time; a person
  decides which place the facts mean. The app says “Lhota is in the research more than once; which place the facts
  mean has to be decided in the research.”
- **An older research** without adding a town: the dialog has the same sentences and only **Close**.
- **A refusal** of the research (a house or town it does not know, material, story, location, picture, confirmation)
  the app says in its own words, never with the bridge's English sentence.
- **Controls:** app: **Research the house…** in the **Houses** window and on the house page. Terminal: `strom house
  request <house> --add-town` (with it also from the app's link).
- **Since:** app 3.40.0; adding the town research 1.45.0

<!-- zdroj: app:fdff31f0, 4619e5ce src/ui/house-request-ui.ts (phase unsent/missing/town, goSend, goTown, town: "add" jen s house.request.town, bez něj jen Zavřít), house-bridge.ts (town-same vlastním textem) · strings.ts houses.req.unknownUnsent, unknownUnsentHow, unknownMissing, unknownMissingWhy, townArea, townHow, townSame, goSend, goTown · research:d1cadd2e src/core/houseauto.ts askHouse addTown → townOfFacts (název z údajů, bez souřadnic a druhu), townOfFactsName (house.town, house.town.same), src/commands/house.ts request --add-town, src/cli/menu-links.ts houseSearch (town=add), src/core/live.ts POST /houses/request town: "add" (house.request.town) · test/cli/house-request-town.test.ts · dirigent:spec/145 T31 Z2 -->

<a id="S10.5"></a>
## S10.5 House history: houses on their own

With **House history** on, the research creates house tasks by itself. It is off by default; only a person may turn it
on.

- **Which house:** it has a record of at least one **direct ancestor**; **2 generations lived in it, or** its records
  span **30 years**; its oldest record is **more than 100 years old**; its town is a place of the research. Houses with
  the most ancestors first, then the oldest.
- **How many at once:** at most **3** open groups of house tasks. A group is a house and neighbouring houses of the same
  town with a shared surname, at most 3 houses.
- **Town skeleton:** once per town, before its houses: the lordship and the estate, the parish, the cadastral area, old
  names, where the land registers and the census sheets are. The town's houses wait for it.
- **Chain:** town skeleton → house → the look of the house ([S10.7](#S10.7)). In research newer than 1.47.0 the sources
  of the region come once before the skeleton ([S10.5.2](#S10.5.2)).
- **Order in the queue:** house tasks created on their own only after the family research; `strom queue` says so.
  Requested houses go to the top ([S10.4](#S10.4)).
- **Limits:**
  - a house without a live task, not yet researched; a task a person discarded is not created again by itself;
  - not in a Strom archive nor with a research waiting for an agent;
  - the agent closes a finished house or skeleton task only when what the task is to have is written
    ([S10.6](#S10.6)).
- **Since:** research 1.38.0
- **Enforced by the code:** the choice of houses, the number of groups, the skeleton and the chain.

<!-- zdroj: research:src/core/houseauto.ts qualifies (přímý předek, HOUSE_SPAN 30, HOUSE_AGE 100, obec = místo), raiseHouseTasks (HOUSE_AUTO_OPEN 3, HOUSE_GROUP_MAX 3), townTask, createTownTask/createHouseTask/createLookTask (priorita 1, enrich, původ house:town:L…, house:A…, house:look:A…) · src/core/houses.ts houseChain · src/core/queue.ts houseOrder, 493, 546–548 · src/core/config.ts houses (nenastaveno = off) · cs.json house.town.what/why, house.research.what/why · commity 80bd90e2, f325b1c1, 1abbdd7f · dirigent:spec/030 rozhodnutí 26. 11. -->

<a id="S10.5.1"></a>
### S10.5.1 Turning House history on and off

**House history** and **Look of the houses** are settings of the research: for all researches on the computer, or for
one tree (the tree's value wins). House history is off by default, Look of the houses on.

- **In the app:** **Research for this tree › Sources › House history** below **Census records**: “The research itself
  processes houses of direct ancestors where the family lived for at least two generations or 30 years and the oldest
  record is more than 100 years old. Other houses only on request.” When off it shows an estimate (“The task covers N
  houses in M towns · about <time> of agent work · uses the AI subscription”). Turning on asks (**Turn on house
  history?**), turning off too (**Turn off house history?**: “Waiting house tasks are postponed; finished results
  stay.”). When on it shows “On · N houses: N done, N being researched, N queued” and **Houses ›**, and **Also the look
  of the houses: on** / **off** (changed in the terminal). It is written over the bridge, without a terminal: it is a
  person's decision in the app.
- **In the terminal:** **Settings › History of the houses in this research** (on, “on, without the look of the
  houses”, off, “off, N tasks of the houses set aside”). Before turning on it says what the research will do (“One
  house can always be asked for on its own.”), the number of houses and the estimate (“N houses in M municipalities,
  about N minutes of the agent's work in all”) and asks (Enter = no). When on it offers **Also the look of the houses**
  and **Switch the history of the houses off**.
- **Turning off** sets aside only waiting house tasks that were created on their own (skeleton, house, look).
  Requested ones, ones in progress, ones postponed by a person, taking over own research and tasks with material stay.
  After turning on, the set-aside ones return; finished results stay. `strom task list` marks them “held: houses
  off”; they do not wait for a person.
- **Look of the houses off:** a house's task writes only the short look; no look task follows.
- **Limits:**
  - only a person may turn it on: in the terminal, in the menu, in a system window or in the app; when the agent
    tries, a system window asks, which the agent does not see; anyone may turn it off;
  - in the app the row is not there for a Strom archive nor for a research waiting for an agent;
  - **Houses ›** is only for an open tree.
- **Controls:** app: **Research → Other actions → Research for this tree… → Sources → House history**; terminal:
  **Settings › History of the houses in this research**, `strom config set houses on|off --for-tree`,
  `strom config set houses.look on|off --for-tree`.
- **Since:** research 1.38.0, app 3.33.0
- **Enforced by the code:** turning on only by a person; what turning off sets aside.

<!-- zdroj: research:src/core/config.ts houses (housesSwitch, nenastaveno off), houses.look (housesLook, nenastaveno on) · src/commands/setup.ts housesDecision 1679–1697 (requireHuman, okno systému, STROM_FOR_APP; vypnout kdokoli), ui.consent.houses(.tree) · src/cli/menu-settings.ts housesLabel/housesStep 253–297 (ui.settings.houses*, --for-tree) · src/core/live.ts housesWrite POST /houses (409 house.archive) · src/core/houses.ts houseHeld (jen vzniklé samy, af7194c5) · src/commands/tasks.ts 979–1045 (held: houses off) · src/core/waiting.ts 458–460 · app:src/ui/research-tree-settings-ui.ts renderResearchHousesRow (house.auto, researchHousesShown: ne archiv, ne čekající na agenta), src/ui/houses-auto-view.ts · strings.ts houses.auto.* · commity app 3ea32837, research 80bd90e2, 3c9e4853, 9242429a · nález: vypnutí odkládá jen úkoly vzniklé samy (spec 030 K6.1) -->

<a id="S10.5.2"></a>
### S10.5.2 Sources for houses by region

The research itself finds where the history of houses can be drawn from, once for each region; the list then holds for
all its towns and houses. It works for every country. The sources shipped with Strom are only a starting guide: the task
checks, corrects and completes them.

- **A region** is an area with common sources (Bohemia, Moravia, Saxony, Galicia), not a present-day administrative
  region. The research takes it from the town's record (country, region, district, names, archive of the registers), then
  from the research's map of places, last from the point. When the town's district lay in two lands, the
  map of places decides between them, then the point; a town belongs to two regions only where neither decides.
- **One region under more names:** its lists are joined by themselves and no source is lost. What is not certain stays
  apart; `strom house sources` shows it with the command that joins it.
- **A town whose place is not identified** belongs to no region and waits for no task. The general list holds for it, for
  an uncertain one the sources of all the possible regions, and the agent is to identify its place first. It is then
  sorted into a region by itself.
- **The task “Sources for the history of houses”** with the region's name is created with House history on, once for each region
  where houses are or were researched, also after an update of the research. Nothing starts without a run of the research.
- **What it finds:** the register of addresses, topographies and gazetteers, the cadastre and old maps, the land registers
  and their archive, field names, aerial photos, free pictures, the rules of house numbering. The task can be closed only
  when each kind has a source written, or that there is none.
- **What waits:** town skeletons and houses of a region that has no list yet. Houses of other regions and the family
  research do not wait. The regions' tasks go one at a time, the region with the most houses first. When an attempt ends
  without a result, the houses go on with the current sources.
- **When the list is renewed by itself** (with House history on), only in the part concerned:
  - a new version of the research ships other sources for the region;
  - a source did not answer on two days at least **7 days** apart; one outage or a website's refusal does not count;
  - the research met a town or a period the list does not cover.
- **When not:** because of age; for the same reason sooner than after **30 days**; while the region has a live task; for a
  reason whose task a person discarded. During a renewal the current list holds and houses do not wait.
- **Finished houses and towns** do not open again by themselves because of a new list. The new sources are gone through
  when the house is requested again.
- **In the app:** the row **Sources for houses** below House history shows the state of the regions: “found” with the
  date, “found …, being updated”, “default for now”, “queued”, “being found”, or “last attempt unfinished”; from four
  regions on only counts. **Regions and sources…** (with an older research **Find sources…**) opens a window with a
  choice of regions; those without a list are preselected. A region already found can be found again, a queued one
  cannot. **Add to queue** puts the tasks at the top of the queue, where they wait for the next run of the research:
  nothing starts right away.
- **In the terminal:** `strom house sources` shows the regions and their state, `--region <region>` the whole list.
  `strom house sources find --region <region>` puts the task at the top of the queue; it first gives the estimate and
  asks (Enter = no).
- **Limits:**
  - at a person's request the task can be queued also with House history off (the sources are only prepared, houses are
    not researched) and without waiting 30 days; no second task for the same region is created;
  - the estimate is 20 minutes of agent work per region until the research has its own measurement;
  - the agent does not overwrite what a person wrote in the list or left out of it;
  - the list permits nothing: a new website has unknown terms and the careful rules hold for it ([R9](R9-archives.md));
    only a person gives consent;
  - the row in the app is not there on a phone or another connected device, in a Strom archive, for a research waiting
    for an agent, for an older research and for a tree without a house in a town; when the research is not running, the
    button is inactive.
- **Controls:** app: **Research → Other actions → Research for this tree… → Sources → Sources for houses**; terminal:
  `strom house sources`, `strom house sources find --region <region>`.
- **A region's list of sources in the app:** in the window **Sources for houses** the number of sources at a region
  opens it. The sources are by kind, each with its years, who goes through it and its origin (shipped, found by the
  research, added by a person); at the bottom **Excluded and invalid**.
  - **Add a source…**: kind, what it holds, address, years and who goes through it (**The research** / **A person by
    hand**); for the research the address is required;
  - a source of one's own has **Edit…** and **Delete…**, the others only **Correct address and years…**; each has
    **Exclude…** and **Restore**;
  - a change holds for all houses of the region and only the next research of a house uses it; nothing starts and the
    history of houses does not change;
  - the filter by state has the states of the window **Archives** ([R9.2.1](R9-archives.md#R9.2.1)) and **Excluded**;
  - when the research is not running, the list can only be read; it is not there on a connected device.
- **Who goes through a source** is decided by the setting of its website, as with archives
  ([R9.2](R9-archives.md#R9.2)); at a source of one's own the person's choice comes first, but it does not permit a
  forbidden website. A source by hand has the reason “by hand: …”: the website's terms, its setting, the person's
  choice, a source not on the web, signing in, paid access, a check that it is a person, a street panorama, the
  website refused the agent, or the agent has no browser connected.
- **Changes in the terminal:** `strom house sources add`, `edit`, `mark --off`, `mark --on` and `remove` (only one's
  own).
- **Since:** research newer than 1.47.0, app newer than 3.42.0
- **Enforced by the code:** the choice of the region, one task per region, the waiting, the reasons and periods of
  renewal, the person's word in the list. **Method only:** only a source the agent opened goes into the list; what
  only a person can go through is marked to be gone through by hand.

<!-- zdroj: app:97129a3d, 8619b33b, eb60e0e1 src/ui/house-regions-ui.ts, strings houses.regions · research:42116b83, b25d2083 src/commands/house.ts sources add/edit/mark/remove · dirigent:spec/210 -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo, sameRegions · src/core/regionsources.ts listsApart · research:10c035ac src/core/houseregions.ts raiseRegions, refreshDue (REFRESH_DAYS 30), askRegions, regionEstimate (REGION_MINUTES 20) · src/core/regionsources.ts REGION_KIND_SAID, markRegionSource (FAILED_DAYS 7), addRegionGap · src/core/sourceregion.ts placeRegions · src/core/houses.ts houseChain, regionsTried · src/core/queue.ts houseOrder · src/commands/house.ts house sources, find · assets/method/house.md house-region, house-region-refresh · assets/housesources.json · app:d07eb0e0 src/ui/house-regions-ui.ts, src/ui/houses-regions-view.ts, strings houses.regions · dirigent:spec/209 -->

<a id="S10.6"></a>
## S10.6 How the agent researches a house

A house's task gets a brief from the research: the tree's people in the house with years and facts, the town
skeleton, what was searched, what is to be gone through by hand, what is not known, taken-over facts to read
([S10.6.2](#S10.6.2)), the look so far, material, neighbouring houses and a list of sources by country
([S10.6.1](#S10.6.1)). The list is the agent's working list; only findings with a source and one “passed” line with
the list go into the house.

1. **Which house and where:** identify the house first; a house without a known location first its location ([S10.6.3](#S10.6.3)). Today's number from the address register; villages mostly
   kept their numbering, towns renumbered around 1805–1815 and 1884. The agent only proposes a renumbering; a person
   confirms it ([S10.1.2](#S10.1.2)). When the house cannot be identified, the task waits for an answer and the agent
   searches no further.
2. **The list of sources from the brief:** the address register, field names, watercourses, orthophoto today and old
   aerial photos, topography from the skeleton, local websites. For a special building (mill, inn, smithy, parsonage,
   school) also other buildings of the same kind in the town, the watercourse and the millrace, and where the holder
   came from.
3. **Timeline, holders, residents:** censuses by house numbers (where the archive permits them), parish registers by
   numbers, land registers. Holders (from–until, how they acquired the house) apart from residents (farmer, retired
   farmer, lodger, farmhand, tenant). Censuses name holders only in 1910 and 1921. People outside the tree are
   residents, never new persons of the tree. From research 1.45.0 only in the family's time in the house
   ([S10.6.5](#S10.6.5)); whom a record connects with the family (godparent, witness, a bride from the house) the
   agent writes as maybe family ([S10.6.6](#S10.6.6)).
4. **Short look** always ([S10.7](#S10.7)); a map layer by name.
5. **End:** what is not known, what is only in a reading room, what is to be gone through by hand, and the look check.
   Manual steps and the reading room are a list for a person, never a new task. A house requested again only fills in
   what is missing, in the scope of its task ([S10.4](#S10.4)). Dead ends (when the house came into being, the old
   number before a renumbering, the time before the first numbering) only in a task that extends the history into the
   past.

- **Finished task:** the agent closes a house or skeleton task only when it is written: a “passed” line with the
  list; for a house a short look, or that nothing is known of the look; with Look of the houses the look check; no
  unread taken-over fact from the web. For agents whose searches the research sees (Claude, Grok), also at least 3
  searches and pages. Otherwise “… is not done yet — the house's list of sources is not gone through”.
- **Certainty** of each fact: **high**, **medium**, **guess** (for a number also **probable**); the agent never raises
  it. Origin: research, from the own research, added by hand.
- **Limits:**
  - the finished-task check applies to a house task and a skeleton task, not to a look task; it runs only when the
    agent closes the task;
  - no new tasks or questions come from the list.
- **Range read** (research newer than 1.47.0): with what was searched the agent writes how much it read: “read
  whole”, “read for years …, p. …” or “only a part read”. Without a find it says “nothing in evidence in what was read”,
  and that holds only for the years and pages read. Older entries stay without a range.
- **Contradiction** (research newer than 1.47.0): a finding that contradicts what was searched without a find goes to
  **What is not known** as a contradiction; the source is read again only when a person says so
  ([S10.3.11](#S10.3.11)).
- **Renumbering and moving** (research newer than 1.47.0, method only): several families whose number changes within a
  few years while the neighbours keep their order mean a renumbering, a single family rather a move. An old number is
  matched to a new one only after two independent matches with the same shift. A low number is no proof of a house's age.
- **Since:** research 1.38.0
- **Enforced by the code:** the finished-task check, a renumbering only as a proposal. **Method only:** steps 1–5.

<!-- zdroj: research:assets/method/house.md (house-research, house-town) · src/core/houseauto.ts houseBrief, houseDoneLacks (HOUSE_CHECK_MIN 3, claude a grok) · src/commands/tasks.ts 425–431 (house.checklist, isAgent) · src/core/model.ts HOUSE_CERTAINTIES, RESIDENT_ROLES · cs.json ui.house.certainty.*, ui.house.origin.*, house.research.done · commity 8561e5b1, 202c0927, 8a2d4dd6 · dirigent:spec/145 T5 · nález: počet hledání jen u claude a grok, úkol podoby bez kontroly -->

<!-- zdroj: research:1ec2d6aa src/commands/house.ts (--range, --years, --pages), src/core/phrases.ts house.range.* · cdc73f52 house.against · 6b6e0afc assets/method/house.md (přečíslování a stěhování, jen metodika) · dirigent:spec/208 -->

<a id="S10.6.1"></a>
### S10.6.1 A house's sources and what does not go out

The list of sources goes by country, by the town's point: a general part and a part for the region. Only public
sources and archives allowed in the research ([R9](R9-archives.md)).

- **Czechia:** town – the topographies of Schaller (1785–1791) and Sommer (1833–1849), field names of ČÚZK, the town's
  website, chronicle and Wikipedia, free pictures (Wikimedia Commons, free works in Kramerius, Europeana), the
  Památkový katalog, maps of the stable cadastre, land registers online. House – the address register RÚIAN, the field
  name at the point, watercourses, orthophoto today and from the 1950s, topography from the skeleton, local websites,
  the indication sketch, monuments, land registers. Mills: vodnimlyny.cz.
- **Austria:** the Franziszeischer Kataster (1817–1861), Tyrol, Hofnamen of Upper Austria. **Bavaria:** Häuserbuch,
  Urkataster 1812 and its renewal 1861/62.
- **Map layers:** Orthophoto of Czechia (today) and Aerial photos of Czechia (1950s); offered when the layer covers the
  house's place, and only from hosts allowed in the research.
- **What does not go out:** anything but the town, the house number, coordinates and names of people who died more
  than 100 years ago. Nothing is signed into, bought, ordered or sent. A website that by its setting a person is to go
  through (e.g. its terms forbid AI) only as a link to go through by hand. Only works with a free licence are
  downloaded, otherwise a link.
- **People of today:** today's holders and residents are neither searched for nor written. A sensitive event of the
  20th century (confiscation, expulsion) is written as sensitive ([S10.3.2](#S10.3.2)).
- **Limits:**
  - the agent writes a holder or resident from the last 100 years only with a proven death (in the tree with a source,
    or from the source itself), and one without any year only with an explicit note that the time is not known; up to
    research 1.47.0 only an entry without an end that starts in the last 100 years was refused, unless it is a person
    of the tree;
  - a witness by name only with consent;
  - a picture of a house's look and a picture of the town only with a free licence (CC0, CC BY, CC BY-SA, free work,
    GFDL, Free Art License, OGL; not NC, ND, “all rights reserved”).
- **Controls:** terminal: `strom house sources <house>`, `--town <town>`, `--look`.
- **Topographies by land** (research newer than 1.47.0): the research takes the land of a municipality from its record
  (country, region, district, names, archive of the registers); when the record says nothing or the district lay in
  two lands, the research's map of places decides, then the point. When it is not certain, it gives the sources of all
  the possible lands and names the land at each.
  - **Bohemia:** Schaller (1785–1791), Sommer (1833–1849), Sedláček's Místopisný slovník (1908);
  - **Moravia:** Wolný, Die Markgrafschaft Mähren (1835–1842); Vlastivěda moravská, Místopis (only the public volumes
    of 1897–1926, about 17 court districts);
  - **Silesia:** Kneifl (1804–1806); Ens, Das Oppaland (1835–1837, only the Opava region); Wolný only for the Moravian
    enclaves;
  - from scans for non-commercial use only (Wolný, Kneifl, Ens) only facts with the volume and page go into the house,
    never an image of the page;
  - a finished town skeleton does not open by itself. The agent goes through the land's missing sources once, in the
    task of a house a person requested.
- **The region's list** (research newer than 1.47.0): a town and a house get the list of their region as soon as the
  research has found it ([S10.5.2](#S10.5.2)); until then the shipped sources hold, elsewhere the general part. Saxony
  and Lesser Poland now have shipped sources too.
- **Terrain relief** (research newer than 1.47.0): a layer for the whole of Czechia ([S10.3.1](#S10.3.1)). At a house
  that is gone it is a guide for the agent (walls, a mill race, a dam, a way); by itself it does not prove the location.
- **Who goes through a source** (research newer than 1.47.0) is decided by the website's setting
  ([S10.5.2](#S10.5.2)). The agent goes through the old maps of the Czech map archive ÚAZK (stable cadastre,
  indication sketch) by itself in its browser, sheet by sheet at a human pace, and saves an enlarged cut-out of the
  house's place with a citation. By hand remain that archive's digital reading room, whatever needs signing in,
  payment or a check that it is a person, and street panoramas.
- **Since:** research 1.38.0
- **Enforced by the code:** today's holders and residents (only the part in Limits), the witness, picture licences.
  **Method only:** what goes out, websites' terms, sensitive events, the rest of the protection of people of today.

<!-- zdroj: research:10dd8b16, 1ad31f4c, 9537cf51, a2fabdf4 assets/housesources.json, assets/method/house.md, src/commands/house.ts · dirigent:spec/210, 211 -->

<!-- zdroj: research:src/core/housesources.ts, assets/housesources.json (cz, at, by; town, house, special, look) · assets/maplayers.json (cz-ortho, cz-ortho-1950, CC BY 4.0) · assets/method/house.md (Prameny, never out) · src/commands/house.ts notToday 416–419 (HOUSE_RECENT 100, --person), material --witness --witness-consent 809–830, notFree 344 · src/core/houses.ts freeLicence 875 · commity 3c9e4853, c96eb4e8, 648b7f1b · nálezy: ochrana dnešních lidí hlídaná jen částečně (spec 030 K1.4a, K6.7), licence materiálu nehlídá kód (K8.5), robots.txt přes strom net web --check neověřeno -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo · b23897aa src/core/housesources.ts landsOf, assets/housesources.json · 1e9a0fa8, 6b6e0afc (reliéf jako vodítko) · dirigent:spec/208 -->

<a id="S10.6.2"></a>
### S10.6.2 Taken-over facts with a source on the web

A fact of a house (timeline, holders, residents, numbers, location) whose source is only an address on the web and
which nobody has read is an **unread taken-over fact**. Typically it came from own research ([S10.8](#S10.8)). In the
next house task the agent reads it at the address and confirms, refines or corrects the fact, with the place in the
source (page, section).

- Certainty by the kind of source: a town history and a chronicle at most **medium**.
- After reading, one “passed” line. The document is not saved; the address stays.
- An unreachable address: only a line in “passed”; the fact stays as it was.
- **Limits:**
  - an unread fact keeps the agent from closing a house or skeleton task ([S10.6](#S10.6));
  - a fact from a person is never replaced; a new source goes beside it;
  - no task or question comes of it.
- **Since:** research 1.38.0
- **Enforced by the code:** what is unread, closing the task. **Method only:** reading and certainty.

<!-- zdroj: research:src/core/houseunread.ts (pramen S… s webovou adresou, bez obrázků, záznamu a výřezu, bez přepisu a čtení, ne v prošlo se, nečetlo sezení) · assets/method/house.md „Taken over, never read“ · src/core/houses.ts replaceHouseItem (--replaces jen u položek výzkumu) · commit e4ec6ff8 · dirigent:spec/145 T7 -->

<a id="S10.6.3"></a>
### S10.6.3 Where the house stands before its picture: `strom house add location --none`, `strom house add street`

A picture of the house is looked for at the house's point. A house whose location is not known first gets a task that
finds out only where the house stands; the search for its picture waits for that task.

- **Known location:** a point that a person gave or confirmed, a point that came with the request (from the app
  only a point from a person, [S10.3.6](#S10.3.6)), or a research point with the certainty high or medium. A point
  with the certainty guess and the town's point are not the house's location.
- **Location task** (“Where the houses stand: <town> <numbers>”): it is created with the request for a house portrait
  ([S10.3.6](#S10.3.6)) for houses without a known location, one for a town, at most 20 houses (more houses: another
  task). Further houses of the town are added to its location task that is not running yet. The location task goes
  in the queue before the picture searches. In it the agent does nothing else of the house: no picture, no look, no
  history.
- **By streets:** the houses in the task go by streets, a street at a time; what the agent finds out about a street
  serves each of its houses.
- **What the agent gets:** the house's point so far and the town's point (never as the house's point), the house's
  numbers over time and what was not found before. First the street's renamings and renumberings from the town
  skeleton, then houses of the same street with a point (at most the 5 nearest by number, with the certainty, the way
  and the source) and houses of the same street whose location was not found (at most 3, with what was gone through;
  that is not gone through again). A house without a street, only with a number, gets the town's other houses with
  only a number.
- **Where the agent searches:** address books and lists of houses of the time, town plans, the cadastre (today's by
  number, the map of the stable cadastre and the indication sketch), old maps, renamings of streets and renumberings
  of houses. Only websites the research may use; the others as a link to go through by hand.
- **The result for each house apart:** a point with the source, the way (today's number, cadastre, old map,
  description, other) and the certainty, or “Where the house stands not found: <why>” among what is not known about
  the house. A point derived only from the neighbours' numbers is a guess and does not count for the picture.
- **Streets in the town skeleton:** a renaming of a street or a renumbering of its houses, found out at one house, is
  written once into the town skeleton and serves each house of that street. `strom house show --town` shows it in the
  section “Streets (renamings, renumberings)”.
- **A house without a known location:** a picture is looked for only by the street and number in the town's
  categories on Wikimedia Commons ([S10.7.3](#S10.7.3)). strom searches that itself between `strom run` sessions (at
  most 3 houses at a time; the service did not answer: again in an hour). It found nothing: the task ends “not found –
  the house's location missing” without a session of the agent and the house page shows **Portrait not found**
  ([S10.3.6](#S10.3.6)). It found something: the agent chooses.
- **Again only with new information:** a house whose location was not found gets the location task again only when
  something new has turned up since: a house of the same street with a point, an entry for its street in the town
  skeleton, a map of the town, another number of the house. Otherwise the picture search ends without a session: “not
  found – the house's location missing (not found <day>, nothing new since)”. A request that came with a point is
  always searched, at that point.
- **Not found:** from research 1.45.0 the house gets a task by hand for a person with the agent's steps
  ([S10.6.4](#S10.6.4)).
- **The house's research** ([S10.6](#S10.6)) of a house without a known location tries the location as the first
  step, in the same way; the house's further tasks then have a point.
- **A picture search created by an older version of the research:** `strom run` first creates a location task for
  its houses. That task gets the place of these searches in the queue (also at the end, where a person put them),
  never the top on its own.
- **Finished task:** the agent closes the location task only when it has written for each of its houses a point, or
  why the location was not found.
- **Limits:**
  - a point that a person confirmed is not overwritten by the research, not even by a “not found” entry;
  - “not found” only with a reason, never together with a point.
- **Enforced by the code:** the location task, its houses and order, what the agent gets, the search without a
  location only by street and number, closing without a session, again only with new information, the finished
  task. **Method only:** where the agent searches, a point from the neighbours' numbers as a guess.
- **Controls:** app: **Look up house portrait**, **Look up portraits** ([S10.3.6](#S10.3.6)); terminal:
  `strom house picture <house…> --find`, `strom house add location <house> --lat … --lon … --how … --certainty …`,
  `strom house add location <house> --none --text "<what was gone through>" [--steps "<what a person can do>"]`,
  `strom house add street --town <town> --name "<today>" --was "<before>" | --renumbered "<old → new>"
  [--since …] --source S… | --url …`.
- **Since:** research 1.44.0; app 3.39.0 (only a point from a person with the request)

<!-- zdroj: research:a0646e8e, 44138ec8, 7f866176, f9128362 · src/core/housefind.ts houseLocated, mapPointOk (člověk, jistota high/medium; ne guess, ne bod obce), commonsAddress (kategorie obce, hledání ulice+číslo+obec, jen co jmenuje obojí) · src/core/houseauto.ts LOCATE_MAX 20, locateHouses (po obci, přidat do živého neběžícího, řazení compareHouses), createLocateTask (house.locate.*), inheritedTurn (starší strom: pořadí hledání, nikdy next samo), askHousePictureFind (houseLocated s lookPoint, locateAgain), houseBrief/locateLines (bod obce never the house's, zdroje, sousedé, --none), houseDoneLacks lookLocate · src/core/housestreet.ts STREET_POINTS_MAX 5, STREET_NOT_FOUND_MAX 3, streetLines (kostra first, čísla bez ulice: ostatní jen s číslem, odhad z čísel sousedů), locateBasis (body ulice, ulice kostry, mapy obce, čísla), locateAgain, locateNothingNew · src/core/houselocate.ts ADDRESS_STEP_MAX 3, ADDRESS_RETRY_MS 1 h, houseAddressStep (bez sezení, house.look.find.noplace / nonew, pictureSearch) · src/commands/house.ts add location --none (house.locate.none, locationSearch; potvrzený bod: house.confirmed), add street, show --town ui.house.streets · cs.json house.locate.*, house.look.find.* · strom help house add location, house add street · CHANGELOG.cs.md 1.44.0 „Kde dům stojí“ · ověření test/vysledek-1214-vyzkum-145-t17*.md · dirigent:spec/145 T17 + doplnění 14. 12. · app:20d47d21 src/ui/house-portrait-ui.ts houseTaskRefs (bod výzkumu se neposílá) -->

<a id="S10.6.4"></a>
### S10.6.4 Location not found: a task by hand

When the research does not find a house's location ([S10.6.3](#S10.6.3)), the house gets one task by hand **Set where
the house stands by hand: <house>** for a person. The agent does not take it; the task waits in **Awaiting action**
until the house has a point.

- **When it is created:** the agent writes that it did not find the location (`strom house add location --none`), and
  the house does not have a good enough point. Good enough is a point a person gave or confirmed, or a research point
  with the certainty high or medium; a guess is not. Houses whose location was not found already with an older
  research get the task at the next `strom run`, even when House history is off.
- **What the task carries:** why (“The research did not find where the house stands: <what was gone through>”) and
  what a person can do: the steps the agent wrote (`--steps`: which map, plan or list and what to look for in it),
  otherwise “The house's point set on its map in the Strom app (the house's page, its map)”.
- **One task per house:** a live task only gets the new steps added. A task a person closed or dismissed is not
  created again until the research looks for the location again.
- **It closes by itself** as soon as the house has a good enough point (a point from the app, from synchronisation or
  a certain research point): “Where the house stands is set now”.
- **In the app:** the house state **location not found**; in the house's row **Location not found** instead of
  **Location**. The expanded house, the house's ⋯ and the item in **Awaiting action** have **Set the location by
  hand…**: it opens the house's map to enter the point. The expanded house shows the agent's steps (“Agent: …”) and
  “The task waits in Awaiting action.” **Look up house location** is not offered at such a house.
- **Location only by municipality** (app newer than 3.41.0 with research newer than 1.46.0): the tag of a house in the
  list of houses instead of **Location**, when the house has only a rough point (the municipality's point or a guess), not
  a good enough one. A click opens the house's map to enter the point, as **Set the location by hand…** does; where the
  tree cannot be changed, the tag is read only. A house with a rough point counts among the houses to look up
  ([S10.2.2](#S10.2.2)).
- **Limits:** not in a Strom archive; only a person gives the point, the agent does not take the task.
- **Controls:** app: **Set the location by hand…**, the house's map ([S10.3.1](#S10.3.1)). Terminal: `strom house add
  location <house> --none --text "<what was gone through>" --steps "<what a person can do>"`.
- **Since:** research 1.45.0, app 3.40.0

<!-- zdroj (jen podle obce): app:a6307581, 9af6abea src/house-bridge.ts houseLocationOk, housePointState (exact, rough, none), src/ui/house-state-ui.ts house-locate-hand, src/ui/houses-ui.ts houseLocateHandOffered, src/house-map.ts posMedium · research:27d54d14 summary.locationOk, feature house.locationOk -->
<!-- zdroj: research:d1cadd2e src/core/houseauto.ts locateHand (wait.human, poznámka = steps nebo house.locate.hand.note, jeden živý, uzavřený od posledního hledání znovu ne, archiv/dry run ne), raiseLocateHand (bez ohledu na nastavení houses), src/core/houses.ts LOCATE_HAND_PREFIX manual:locate:, ownPointOk (user, confirmed, high, medium), locateNotFound, closeLocateHand (house.locate.hand.done), HouseRow.locateTask · src/commands/house.ts add location --none --steps (max 1000) · cs.json house.locate.hand.what/why/why.none/note/done · app:406c7e7a src/ui/house-state-ui.ts (locate-none, locateHand, locateSteps, locateTaskWaits), src/ui/research-overview-ui.ts (Určit polohu ručně… u položky polohy domu), houses-ui.ts (Poloha nenalezena), fdff31f0 ⋯ (poloha ne při nenalezeno) · ověření test/vysledek-1220-145-t31-domy.md (9 úkolů na kopii, druhé volání 0) · dirigent:spec/145 T31 Z3 -->

<a id="S10.6.5"></a>
### S10.6.5 The window of the family's time

The research of a house goes through the time when the tree's family lived in the house, not the whole history of the
house. A person decides what comes further.

- **The family's time** is the years from the first to the last fact of the tree's people in the house. In it the
  agent looks for the holders and residents of that time, one holder before it (from whom the family had the house)
  and one after it (to whom it passed); nothing earlier or later. The task's brief gives that time.
- **The period researched** (the window) is written by the research when the house's history task ends as done: the
  family's time and the years of the holders and residents the task wrote. The window only grows, it never shrinks.
- **Into the future** nothing is searched once the window reaches into the last roughly 100 years: today's holders
  and residents never.
- **A house researched by an older research** has its window computed (the span of the family's facts and of all
  holders and residents), further in no direction; its research was not bounded.
- **Extension** (only on a person's word): the task goes one holder further in the chosen direction and to the
  residents of his time; it searches nothing inside the window again. Both directions narrow to the one where
  something may still be. Dead ends (when the house came into being, the old number, the time before the first
  numbering) only an extension into the past searches. When the agent finds nothing further that way (it reached the
  house's beginning or the first numbering), it writes the end of the window, and nothing more is offered that way.
- **Limits:** only a house with a researched history can be extended (“The history of the house is not researched
  yet.”) and only where something may still be (“There is nothing further to look for that way.”). A live history
  task of the house is taken back and moved to the front. Not in a Strom archive.
- **Controls:** app: [S10.3.9](#S10.3.9). Terminal: `strom house extend <house…> --dir past|future|both`; one house
  goes on top of the queue, with `--in-turn` in the usual order; more houses or `--town <town>` (at most 100) with
  `--next` on top of the queue. It asks first; `--yes` skips the question. Agent: `strom house add window-end <house>
  --dir past|future --text "<what was gone through>"`.
- **Since:** research 1.45.0
- **Enforced by the code:** writing the window, only growing, the end into the future at the last 100 years,
  extension only on a person's word. **Method only:** one holder before and after, dead ends only in an extension
  into the past.

<!-- zdroj: research:e4bb1e2b src/core/housewindow.ts houseWindowOf (spočítané okno: past/future none), extendWay (both zúžit), recordWindows (doba rodiny + roky zapsané v sezeních úkolu + dosavadní okno, jen rozšířit), futureClosed (HOUSE_AGE 100), endWindow; src/core/houseauto.ts houseTaskDone, askHouseExtend; src/commands/house.ts house extend (--dir, --town, --next, --in-turn, --many, house.unresearched, house.window.none; jeden dům na vršek, víc nejvýš 100), house add window-end · assets/method/house.md krok 3 „Its time“, krok 5 „Dead ends … only in a task that extends its time to the past“ · research:6350b5f1 (zadání rozšíření s vlastním koncem) · cs.json house.extend.* · strom help house extend · dirigent:spec/145 T35 -->

<a id="S10.6.6"></a>
### S10.6.6 The house's family outside the tree: hypotheses and follow-up

A holder or resident of a house whom the tree does not know may be a relative of someone in the tree. The research
never adds them to the tree: it writes a hypothesis that only a person decides ([S10.3.8](#S10.3.8)).

- **Who is in the tree already** gets no hypothesis: a certain match the research links first ([S10.6.7](#S10.6.7)).
- **By surname (Strom itself, without an agent):** when the house's history task ends as done, the research goes
  through its holders and residents without a person and without a hypothesis. It takes those who:
  - have years and do not reach into the last roughly 100 years;
  - fall into the family's time in the house ±30 years ([S10.6.5](#S10.6.5));
  - have a surname (the words of the house name do not count) the same as someone of the tree in the house: the birth
    and the married one, the male and the female form, regardless of diacritics.
- **To the person** nearest in time. **Relation:** a holder who passed the house to that person by inheritance or
  marriage (within 2 years) is a **parent** with certainty medium; a holder who took the house over from them by
  inheritance (within 2 years) a **child** with certainty medium; otherwise a **relative** with a guess.
- **By a record (agent):** whom a record connects with the family (godparent, witness, a bride from the house) the
  agent writes as a hypothesis with a source, relation and certainty. The same surname alone Strom finds by itself.
- **The hypothesis** has two variants: A belongs to the person's family, B is only a resident or holder of the house.
  Only a person decides it; the agent does not, even when it may otherwise decide hypotheses
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Follow-up:** a house with unverified hypotheses gets at once one check task (“The family of the house <house>:
  people of its history off the tree”). The agent reads only records of the family's time (a baptism or birth in the
  house, parents in the entry, a marriage, a death) and closes each hypothesis with a result: **certainty raised** (a
  record connects them), **certainty lowered** (nothing connects them), **refuted** (a record says they are not
  related). Without a result at each hypothesis it does not close the task. A refuted hypothesis the research leaves
  open and proposes to reject it.
- **A person's word:** linking the row with a person of the tree decides the hypothesis (a relation: A; “no relation”:
  B); a link as the very same person only puts it aside ([S10.6.7](#S10.6.7)). The follow-up of one hypothesis goes on
  top of the queue. **Find family** does the same as Strom after a house's research, also for houses researched earlier,
  with the follow-up or without it; it leaves out a house not researched and a house where it finds nothing.
- **Limits:**
  - nothing new goes into the tree: no person, family or fact; a row is linked with a person only by a person, or by
    the research at a certain match ([S10.6.7](#S10.6.7));
  - no follow-up at a decided or abandoned hypothesis nor at a row from the last 100 years;
  - the texts of hypotheses name a person by name and years, never by a research number; standard GEDCOM does not
    carry the house's hypotheses;
  - the time of a follow-up is estimated at 15 minutes per house until the research measures it; the cost is shown
    only when it is measured.
- **Controls:** app: [S10.3.8](#S10.3.8). Terminal: `strom house family link <house> --item <row> --person
  <person> [--relation sibling|parent|child|partner|relative|none]`, `strom house family check <hypothesis>
  [--in-turn]`, `strom house family find <house…> [--without-check] [--preview] [--next]`. Agent: `strom house family
  add <house> --item <row> --to <person> --relation … --basis record --certainty … --text "…" --source …`, `strom
  house family result <hypothesis> --outcome up|down|refuted --certainty … --text "…"`.
- **Since:** research 1.45.0
- **Enforced by the code:** the search by surname, ±30 years, the last 100 years without a hypothesis, a check task
  per house, a result at each hypothesis, a decision only by a person. **Method only:** which records the agent
  reads.

<!-- zdroj: research:6d9adcdb src/core/housefamily.ts findFamily (bez osoby a hypotézy, s roky, ne recentItem HOUSE_AGE 100, ± HOUSE_SPAN 30, surnameWords bez slov jména domu, surnamesOf rodné i po sňatku, sameFamilyName, foldText), relationOf (parent/child medium do 2 let, jinak relative guess), addFamilyHypothesis (varianty A/B), familyCheckTask (level verify), familyResult, familyLink, familyFind (house.family.unresearched, house.family.none), house.family.done, house.family.recent; src/core/houseauto.ts houseTaskDone → houseFamilyAfter; src/commands/house.ts house family add|result|link|check|find; houseEstimate perFamilyCheck · assets/method/house.md krok 3, „for house-family“ · research:7770f13a familyText, personLabel (bez P…) · research:6350b5f1 · cs.json house.family.* · strom help house family · dirigent:spec/145 T34 -->

<a id="S10.6.7"></a>
### S10.6.7 People of the house who are in the tree already

Before the research looks for maybe family in a house ([S10.6.6](#S10.6.6)), it links the holders and residents who are
a person of the tree for certain. It does so by itself, without an agent: when the house's history task ends and at
**Find family outside the tree**.

- **A certain match** is the given name and surname, and with them one of these:
  - the husband or wife the record names at the row;
  - the row's years within the person's life (a tolerance of 2 years) and also a record of theirs in this house, at most
    30 years from the row's years. The person must have a known birth and the surname as their own, not only by
    marriage.
- **Only the name, the town and the years** are not enough, a namesake would fit just as well. The research does not
  link such a row and only suggests the person in **It is a person of the tree…** ([S10.3.10](#S10.3.10)).
- **Only one possible:** when two people fit the row, the research links nobody; only a spouse with both the given name
  and the birth surname matching may decide between them.
- **Another spouse rules the link out:** a person whose known spouses do not match the one the record names is not
  linked, not even with a record in this house.
- **Without a spouse the research does not link** a row that speaks of a son or daughter or gives another year of death
  (a difference over 2 years), nor the elder and the younger (“st.”, “ml.”) of one house to one person. “st.” and
  “ml.” themselves do not stand in the way of a match of the name.
- **Never linked:** a row from the last roughly 100 years, a row of several people or with an uncertain reading of the
  name, and a row whose record itself leaves a person of the tree open.
- **A match of the surname alone** is no link; the row stays maybe family.
- **What the link changes:** the row has a person, its open hypothesis is put aside without a decision. A follow-up not
  begun yet with nothing else to check is dropped. Nothing is written to the person.
- **A person's word comes first:** the research does not change a link made by hand; a row whose link a person removed,
  or whose maybe family they decided, it never links by itself again. The research's own link a person may confirm or
  give to someone else.
- **House histories from before** are set right by `house-people`: it links only certain matches by the same rules, free
  and on a person's word. `strom fixes show house-people` lists every row with the reason, `run` links them after a
  confirmation, `undo` removes the fix's links and opens the hypotheses; what has changed since stays. In an archive it
  is not offered.
- **Controls:** app: [S10.3.10](#S10.3.10). Terminal: `strom house family link <house> --item <row> --person <person>
  --same` (the row is this person), `strom house family link <house> --item <row> --unlink` (remove the link),
  `strom fixes show|run|undo house-people`.
- **Since:** research 1.45.0
- **Enforced by the code:** the whole rule.

<!-- zdroj: research:7b24b313, 176cc69d, 33b5e001 src/core/housepeople.ts saidName (několik lidí, nejisté čtení → nic; open P…; st./ml.), judge (±2 roky, narození, own, child, died, near HOUSE_SPAN 30), sureOf (manžel/ka, nebo told + years + near; spouse „no“ vyloučen; jediný kandidát nebo jediný manžel/ka s rodným příjmením; jen obec → personCandidates), sureLinks (ne recentItem, ne unlinked, ne rozhodnutá hypotéza, st. × ml.), link (aside, úkol dropped), unlinkItem, applyHousePeople, undoHousePeople; src/core/houseauto.ts houseTaskDone → linkSure; src/core/housefamily.ts familyFind → linkSure; src/commands/house.ts link --same|--unlink; src/commands/fixchecks.ts HOUSE_PEOPLE (agentWork); src/commands/fixes.ts whole (show vypíše vše) · assets/terms/spouses.json · cs.json ui.fixes.house-people.* · CHANGELOG.cs.md 1.45.0 „Domy“ · dirigent:spec/145 T36 -->

<a id="S10.7"></a>
## S10.7 The look of the house

A house's task always writes a **short look** of the house (a description with certainty and source, possibly a
picture), or once “look: no more automatically – <why>”. Then it says whether there is more to find about the look:
**material to read**, **a picture of the municipality** on which the house most likely is, **a source in hand** that
describes the building, or **no more automatically**.

- **The look task** (“Look of the house <house>”) follows the house task only where there is more to find, and only
  with Look of the houses on ([S10.5.1](#S10.5.1)). In it the agent reads only the material, the picture, the source
  in hand and the old aerial photo at the house's point; what can only be done by hand (e.g. a street panorama) it
  writes down to be gone through by hand.
- **Pictures of the town** and **field names** are written by the town skeleton once for all houses of the town;
  pictures only with a free licence, with the licence and the author.
- **In the app:** the section **The building** on the house page: the description with certainty and origin, pictures
  of the house with licence, **Pictures of the town**, **Field names** (those at this house first). When nothing is
  known: “What the house looked like is not known.”, the manual procedure and **Attach material…**. The state
  **queued: the look of the house**.
- **Material for a finished house** (with House history and Look of the houses on) creates a look task (“material was
  given to the house after its research”).
- **In outputs:** the look is also in the saved house page, in the book's **Houses** chapter and in the family pages;
  the pictures of the house with licence and the pictures of the town by the setting **Web photos in outputs**:
  embedded in the file, loaded from the web, or only the caption with the link ([S10.7.1](#S10.7.1)).
- **Limits:**
  - a look task after a requested house is requested too (not postponed), but does not go to the top of the queue;
    from research 1.40.0 the look of a house a person sent to the top of the queue ([S10.4](#S10.4)) comes right
    after it, in its place;
  - with Look of the houses off only the short look stays;
  - **Attach material…** under an unknown look only in an editable tree.
- **Controls:** app: house page → **The building**; terminal: `strom house show <house>` (**What it looked like**,
  **More of its look**, **Pictures**, **Field names**), settings [S10.5.1](#S10.5.1).
- **Since:** research 1.38.0, app 3.33.0
- **Enforced by the code:** a look task only where there is more to find, picture licences, a single “no more
  automatically”.
- **From app 3.38.0:** in **Field names** the names at this house stay on top in rows with kind and number; the other
  field names of the town stand under “Field names of the town (12)” in one wrapped line in a smaller muted font,
  separated by “ · ” and without kind. The same in the app, in the saved page and in print.

<!-- zdroj: app:63a3b803 src/house-page.ts (pomístní jména domu nahoře, ostatní jedním řádkem), strings.ts houses.page.lookTownFieldNames -->

<!-- zdroj: research:src/core/houseauto.ts houseTaskDone 334, createLookTask (asked bez top; 1.40.0 b6ca9b0b: queueAt next v místě historie, když historie byla vyžádaná jako další), houseTaskForMaterial 484 (house.look.material) · src/commands/house.ts look, look-check (--next material|picture|source|none, house.look.unknown), picture, field-name · cs.json ui.house.look, lookCheck, lookNext.*, pictures, fieldNames, house.look.what/why/done · assets/method/house.md house-look · app:src/house-page.ts sec.look, lookUnknown · strings.ts houses.st.queuedLook · commity research 8561e5b1, 202c0927, 9242429a, app 21584d89 · dirigent:spec/145 T1 · nález: úkol podoby vyžádaný, ale ne na vršek -->

<a id="S10.7.1"></a>
### S10.7.1 Pictures of the house and the town in outputs

The saved house page ([S10.3.2](#S10.3.2)), the **Houses** chapter in the book and the house pages in the family pages
([S10.10](#S10.10)) show the pictures of the house under a free licence and **Pictures of the town** ([S10.7](#S10.7)).
Each picture has a caption: what it shows (for a picture of the town), the author, the licence and a link to its
address on the web.

- **The setting Web photos in outputs** applies to all three outputs as the default and this browser remembers it:
  - **Embed in file** (default): the pictures are downloaded when saving and put into the file, so they show without
    the network too, for example in a phone's file preview. A picture put in is at most 800 px on its longer side
    (JPEG, PNG where transparent, or the original file when it is smaller). Each address is downloaded once per save,
    for at most 10 s;
  - **Load from web**: when the file is opened, it loads the picture from its address on the web, above the
    caption with the link;
  - **Link only**: only the caption and the link.
- **A picture that fails to download** (no network, an error, the web does not hand it over, longer than 10 s) stays
  in the file as a picture from the web and loads when the file is opened; the save goes on without a question. The
  caption with the author, the licence and the link stays at every picture.
- **When it is embedded:** when a file is saved: **Save** in **Save house page**, **Save as HTML** and sharing from the
  book window, the file of the family pages (one file and the ZIP set too). The book window and printing from it load
  the pictures from the web.
- **The Book and pages dialog** has the switch **Photos of houses from the web**: on = **Embed in file** (or **Load
  from web**, when that is chosen in Settings), off = **Link only**. It is the same setting: switching it in the
  dialog changes Settings too. It shows only when a house of the selection has a picture:
  - book: in **Parts of the book** under **House locations and maps**, only with the part **Houses**;
  - family pages: at the option **Houses**, only with **In the family pages, linked with the people**.
- **The dialog Save house page** always has the switch **Photos of houses from the web**: “They go into the file when
  it is saved; a picture that fails to download loads from the web when the file is opened.” (with **Load from web**
  in Settings “They load when the file is opened; without internet the caption with its link stays.”). Each opening
  starts from Settings; the choice holds only for this file and does not change Settings ([S10.3.2](#S10.3.2)).
  While downloading, the button shows **Saving…**.
- **Without the network** a picture from the web takes no room in the file and the caption with the link stays.
- **Limits:**
  - a choice stored before as **Load from web** stays **Load from web**;
  - the gift ([A7.9](A7-book-pages-and-export.md#A7.9)) takes the research's results for houses through the bridge
    and the photos of houses from the web by this setting, also **Embed in file** ([S10.10](#S10.10)); from app
    3.35.0 with **Without photos** no pictures of houses or towns;
  - a picture of the house only with a licence; pictures of the house and the town only with an `http` or `https`
    address;
  - the book gives each picture once: a picture of the town already at an earlier house of the chapter is not
    repeated;
  - the file loads no scripts, fonts or frames from outside; a picture loads and downloads without saying where it is
    opened from and without credentials;
  - in the app window the pictures always load; the setting applies to files only.
- **Controls:** app: **Settings → Data and privacy → Web photos in outputs** (**Embed in file** / **Load from web** / **Link only**);
  dialog **Book and pages** → **Photos of houses from the web**; **Save house page** → **Photos of houses from the
  web**.
- **Since:** app 3.33.0

<!-- zdroj Vložit do souboru: app:cec37037 src/web-pictures.ts (WEB_PICTURE_TIMEOUT_MS 10 s, WEB_PICTURE_EDGE_PX 800, WEB_PICTURE_PARALLEL 4, JPEG / PNG s průhledností / vlastní bajty, cache na jedno uložení, referrerPolicy no-referrer, credentials omit, nepřišlý obrázek zůstane <img> z webu; Commons přes API origin=*) · src/settings.ts getOutputWebPhotos (undefined → embed, true → load, false → link), setOutputWebPhotos (přepínač: zapnuto embed, kromě load), isOutputWebPhotosEmbed · src/ui/house-page-ui.ts (fileHintEmbed / fileHint podle Nastavení, runBusy busy.saving) · src/ui/book-ui.ts saveOrShareBook (jen soubor z okna knihy) · src/ui/family-pages-ui.ts buildPagesFile webPictureEmbedder (jeden soubor i ZIP) · src/gift-package.ts bez embed (houseResearch null) · index.html output-web-photos embed · strings.ts outputWebPhotos.embed, settingHint, fileHintEmbed, bookSwitchHint · CHANGELOG.cs.md 3.33.0 Domy · dirigent:spec/145 T8 -->

<!-- zdroj: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog house-photos (outputWebPhotos.bookSwitch, fileHint, z isOutputWebPhotos, HouseSaveChoice.webPhotos) · app:45d99711 src/settings.ts isOutputWebPhotos (výchozí true), setOutputWebPhotos · index.html output-web-photos-setting (settings.groupData) · src/ui/misc.ts output-web-photos · src/house-page.ts housePicturesOf, webPictures (c.app vždy), pictureImg (alt "", referrerpolicy no-referrer, bez onerror), look.images jen s license, town.pictures safeHttpUrl · src/book-houses.ts picturesHtml (seen: obrázek jednou za kapitolu, P.lookPictures) · src/ui/book-ui.ts book-house-photos (kniha: avail.houses && parts.houses && housePicturesOf; stránky: houses === 'pages'), data-switch webPhotos → SettingsManager · strings.ts outputWebPhotos.setting, load, link, settingHint, bookSwitch, bookSwitchHint; book.dialogTitle, dlg.parts, dlg.houseMaps · dirigent:spec/145 T8, prace/1128-app-dum-export-navrh-fotky -->

<a id="S10.7.2"></a>
### S10.7.2 A picture of the house in the research: `strom house add look-picture`, `strom house picture`

A picture that shows the house itself is stored by the research in the house's materials, with the author, the
licence and a link to the source. A picture on which the house is among others (a village green, a street) stays only
a link.

- **Taking over:** strom downloads the file itself: one request at the site's pace, by its robots.txt, only https,
  only an image (JPEG, PNG, WebP, GIF, TIFF), at most 25 MB; where the source offers a smaller version, it takes that
  (about 1920 px; where the site offers only its fixed widths, the nearest of them). It stores it as a photo of the
  house and a picture of its look. The licence and the author are written as the source gives them; they do not decide
  the taking over. The same page again replaces the picture, never two.
- **The look task** ([S10.7](#S10.7)) takes over the picture of the house by itself.
- **Pictures found earlier** are taken over by `strom house picture` on a person's word: a look task that only takes
  over pictures goes first in the queue. The research refuses a house without a picture address and a house whose
  picture is already taken over.
- **In the app:** **Take over the house picture** in the section **The building** and in the **⋯** of the house page;
  the state "Picture takeover queued." or "Picture takeover running.". A house portrait is made from the stored
  picture ([S10.3.5](#S10.3.5)). **Take over the house picture** stays even after a look check that ended “no more
  automatically”.
- **Controls:** terminal: `strom house add look-picture <house> --url <page> --file <file> --credit … --license …`
  (`--overview`: only a link), `strom house picture <house> [--yes]`.
- **Since:** research 1.44.0 (app 3.39.0)

<!-- zdroj: strom help house add look-picture, strom help house picture · research:4bb83f65 CHANGELOG.cs.md 1.44.0 „Obrázek domu“ · app:e6b1954a, a6078140 strings.ts houses.portrait.take, takeQueued, takeRunning, notTaken · dirigent:spec/145 T14 -->

<a id="S10.7.3"></a>
### S10.7.3 Looking for a picture of the house: `strom house candidates`, `strom house add look-map`

A picture of the house is looked for by the look task ([S10.7](#S10.7)) and by the task that looks only for a picture
(“Finding a picture of the house <house>”, [S10.3.6](#S10.3.6)). strom itself asks the open services
(`strom house candidates`), never the agent's web tools; the agent only chooses and takes over.

| Step | What strom searches |
|---|---|
| 1 | Wikimedia Commons: free pictures within 150 m of the house's point and from the town's category that name the house number |
| 2 | Wikidata: items near the point (300 m, with the town's point 1500 m) with a picture: a monument, a church, a mill |
| 3 | old free pictures of the town: prints and postcards in the Kramerius of the Moravian Library; only in Czechia, once a month for a town |
| 4 | a view from the map: whether an orthophoto can be cut out at the house (`strom house add look-map`) |

- **Candidates:** first those with the house number, then the nearest. At each the page, the file's address (reduced
  to 1920 px where it is larger), the licence and the author as the source gives them, and whether the licence is
  free.
- **Pace:** the queries go one after another at the service's pace (at least 2 s, by robots.txt and the service's
  rules); Wikimedia Commons and Wikidata only through their API, as their rules for bots allow. An overloaded service
  strom waits for a while, then says it is overloaded.
- **Point:** the point that came with the request, otherwise the house's point with a known location
  ([S10.6.3](#S10.6.3)). A house without a known location: steps 1–4 are dropped and strom searches only by the street
  and number, in the town's category and by a search for the street, number and town's name on Wikimedia Commons; it
  takes only pictures that name both. Never anything at the town's point.
- **Choice:** the agent takes over a picture that surely shows this house (the number in the name or in the
  category, the nearest, what the look says) through `strom house add look-picture` ([S10.7.2](#S10.7.2)).
- **View from the map:** when no picture shows the house, strom cuts out today's ČÚZK orthophoto at the house's
  point: 120 × 90 m on the ground, 1024 × 768 px, one request. It stores it as house material and a picture of the
  look of the kind map, with the caption “ČÚZK – on-line” and the licence CC BY 4.0. A new crop replaces the old one,
  never two. Never in place of a picture of the house itself.
- **End of the task:** a picture taken over, a view from the map, or a look check “no more automatically” with what
  the agent went through. Then the app shows **Portrait not found** ([S10.3.6](#S10.3.6)). The task that looks only
  for a picture does nothing else; it writes a short look only where there is none.
- **A street panorama** (Street View, Mapy.com) is taken by no tool; a snapshot of it is a person's manual task
  ([S10.3.6](#S10.3.6)).
- **Limits:**
  - a view from the map only at a house whose point a person gave or the research has at least with medium
    certainty, and only in the service's area; an estimated point would show the neighbour's house;
  - `strom house picture --find`: at most 100 houses at once, first in the queue in the given order; a house with a
    picture taken over is skipped (a view from the map does not count); in a terminal it asks, without a terminal
    `--yes` is needed;
  - a picture without a free licence only with the setting [S10.7.4](#S10.7.4) on.
- **Enforced by the code:** the queries to the services, the pace, the candidates, the map crop and its conditions.
  **Method only:** the choice of a candidate.
- **Controls:** terminal: `strom house candidates <house>`, `strom house add look-map <house>`,
  `strom house picture <house…> --find [--town <town>] [--points <json>]`; app [S10.3.6](#S10.3.6).
- **Since:** research 1.44.0

<!-- zdroj: research:e859671f src/core/housefind.ts (COMMONS_RADIUS_M 150, WIKIDATA_RADIUS_M 300, WIKIDATA_TOWN_RADIUS_M 1500, THUMB_WIDTH 1920, Kramerius jednou za měsíc pro obec, kroky 1–4, bod pro výřez: člověk nebo jistota medium/high), assets/housesources.json (cz: old-pictures Kramerius MZK, ortho-cut), assets/maplayers.json attribution „ČÚZK – on-line“, assets/archives.json automatedUse Commons a Wikidata · src/core/houseauto.ts recordPictureSearch (pictureSearch found/text) · assets/method/house.md „Looking for a picture of the house“ · cs.json house.look.find.what/why/done · strom help house candidates, house add look-map, house picture (--find, --town, max 100, has) · dirigent:spec/145 T15 rozhodnutí 14. 12. (N1 API Wikimedie, 1 dotaz, 2 s) -->

<a id="S10.7.4"></a>
### S10.7.4 Pictures for private use

The research setting **Pictures without a free licence, for private use** (`houses.privatePictures`, off by default).
When on, it lets the agent take over a picture of the house from anywhere on the web even without a known licence
(`strom house add look-picture --private`); the picture is marked as private. Sites that keep automated tools off stay
aside: only a link.

- **Marking:** the caption “<author> · licence unknown · private use” in the app, in the book and in the saved house
  page, always with the source.
- **Outputs for others:** **Send to a relative**, **Give a family tree** and the family pages (**Book and pages**)
  carry such a picture only as a link: “Picture for private use only · Source: <site> ↗”; the portrait and the photo
  it is cut from drop out of the file, the source stays. The switch **Also private pictures** (“Pictures without a
  known licence go only as a link by default.”) is only at a tree with such a picture; off by default, the choice is
  not remembered.
- **A panorama snapshot** pasted by a person ([S10.3.6](#S10.3.6)) is a picture for private use too.
- **In the app:** **Research for this tree › Sources** below **House history**: **For private use: also pictures
  without a free licence** (“Such pictures are marked; outputs for others carry only a link to them.”). It is written
  at once through the bridge; when the research refuses, the row says why (“The setting could not be changed.”).
- **In the terminal:** before switching on it asks (“Take in pictures of a house without a free licence too, in this
  research? …”).
- **Limits:**
  - only a person may switch it on: in the terminal, in a system window the agent does not see, or in the app; the
    agent never. Anyone may switch it off. The setting is read only from the settings files, not from a variable or
    a command's switch;
  - the row in the app only with a research that knows the setting, and not on a paired device (it is a setting of
    the computer); without a connection to the bridge it is inactive.
- **Enforced by the code:** switching on by a person only, the marking and a link in place of the picture in outputs
  for others.
- **Controls:** app: **Research → Other actions → Research for this tree… → Sources**; terminal:
  `strom config set houses.privatePictures on|off [--for-tree]`.
- **Since:** research 1.44.0, app 3.39.0
- **From app 3.44.0:** a private portrait is not printed in the family book either; the view from above stands there
  instead, or nothing. A private view from above goes into no output.

<!-- zdroj 3.44.0: app:89827f6a0 -->
<!-- zdroj: research:e859671f src/core/config.ts houses.privatePictures (choice off|on, tree, env „“: jen soubory), privatePictures() · src/commands/setup.ts privatePicturesDecision (requireHuman, STROM_FOR_APP bez agenta, vypnout kdokoli; ui.consent.pictures(.tree)) · cs.json log.setting.name.houses.privatePictures, ui.consent.pictures.tree · assets/method/house.md (--private, web, který automatické nástroje odmítá: jen odkaz) · app:849ade8b src/ui/research-tree-settings-ui.ts researchPrivatePicturesHtml (settings.privatePictures, ne researchDeviceState, pod Historií domů, !up disabled), setResearchPrivatePictures (privateSettingErr, held, locked) · src/privacy.ts applyPrivatePictures (portrait i photo pryč, portraitSource zůstane) · src/house-page.ts privatePortraitLinkHtml, pictureCredit · src/ui/share-ui.ts (share-private, při každém otevření vypnuto), src/ui/gift-tree-ui.ts, src/ui/book-ui.ts (jen pages, volba souboru, nepamatuje se), houses.ts treeHasPrivatePictures · strings.ts houses.portrait.privateSetting*, privateOut*, privateOnlyLink, privateUse -->

<a id="S10.8"></a>
## S10.8 Own research and material for a house

Own research of a house (notes, extracts, links) can be given to the research. The text is saved unchanged as
“own research” material, and a takeover task writes it into the house without a new search.

- **What it takes:** `.md`, `.markdown`, `.txt`, a file or a folder. It recognises the house from the first heading,
  otherwise from the file name; two numbers are two houses. The same file a second time: “taken already”.
- **Unclear cases** (the town is not a place of the research, several places of the same name, the house is not in the
  tree) are asked about in the terminal (“Which house?”, **add the house …**, **do not take the file**); nothing is
  guessed.
- **Links in the text** are marked as gone through; links in a section whose heading says “by hand” or “reading room”
  stay to be gone through by hand.
- **The takeover task** (“Take over the research of the house <house>”): one per house, a further file is added to it.
  The agent searches for nothing, gives certainty as the text gives it (never higher), a renumbering only as a
  proposal. Facts with a source on the web are read only by the house task ([S10.6.2](#S10.6.2)). The house state
  **own research waiting to be taken over**.
- **Material for a house** (a file or a memory): **Attach material…**. A witness by name only with consent. With House
  history on it creates a house task (for a finished house a look task, [S10.7](#S10.7)); with it off it is only saved.
- **A file the research has already:** a batch from a house does not send it to the research again. After the batch
  closes the app attaches it to the house itself, at most 500 files at a time. When the house does not take the files,
  the end of the batch says so: “What the research had already is not attached to the house <house>: <reason>”. A
  batch with nothing new in it ends with “Already in Materials” with the file's title and “Attached to the house
  <house>.” ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **A file from Materials:** a file of the research can also be attached to a house in the **Materials** window:
  **Link to…** → **House** ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)). Then it is in **House materials** at the
  house in the **Houses** window and in **Where used** at the file ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)).
- **From the house to Materials:** **Show in Materials ›** next to **House materials** on the house page opens the
  **Materials** window with the filter **House** on that house ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)); only in
  the app, with a research that says which houses a file belongs to.
- **Limits:**
  - it does not take `.html`, `.htm` and files in subfolders, it only lists them;
  - the takeover task is not postponed with House history off;
  - an agent without a terminal does not take over an unclear file; it returns the commands to complete it;
  - attachments (pictures, map data) only with a free licence.
- **Controls:** app: ⋯ at a house → **Take over research from a file…** (opens the terminal), **Attach material…**;
  the **Materials** window → **Link to…** → **House**; terminal: `strom house import <file|folder> [--house <file>=<house>] [--skip <file>]`,
  `strom house add material <house> --input I…` or `--memory "<text>"`.
- **Since:** research 1.38.0, app 3.33.0
- **Enforced by the code:** the question on unclear cases, the witness's consent, the takeover task. **Method only:**
  certainty from the text, licences of attachments.

<!-- zdroj: research:src/commands/house.ts import 927, material 809–830 · src/core/houseimport.ts · assets/terms/houses.json (ručně, badatelna) · cs.json ui.house.import.*, house.takeover(.why), ui.link.what.house.import · src/core/houseauto.ts houseTaskForMaterial (top false) · assets/method/house.md house-takeover · app:strings.ts houses.st.takeover, takeoverNote · commity 5703ae19, 4a6869fd, f766c63f · nálezy: materiál k domu nejde na vršek (komentář × kód), licence materiálu jen metodika · 1128: app:fc290355 src/ui/batch-ui.ts noteHad (media/known, PUT /media, batch/done known, zip known), batchHadToHouse (POST /houses/material po 500, house.material, hadHouseFailed), batchNothingNew, batchHadHtml · strings.ts batch.hadTitle, hadOne, hadHouse, hadHouseFailed · app:7389ceb2 src/ui/material-attach-ui.ts (záložka Dům) · src/ui/house-material-ui.ts renderHouseMaterialsHtml (houses.materials) · app:f527db12 src/ui/material-uses-ui.ts materialHouseRow · 145 T9: app:dd4b37f4 src/ui/house-page-ui.ts, src/house-page.ts showInMaterials, src/ui/materials-window.ts (okno na domě) -->

<a id="S10.9"></a>
## S10.9 Discussing a house with the agent

**Discuss with the agent** opens a conversation with the agent about one house. The agent first loads the house, the
town skeleton, the house method and the list of sources; it writes only what it finds, with a source, and creates a
follow-up task only when a person asks for one.

- Before the start the terminal asks: “a conversation with the agent (<agent>) about the house <house>: what it finds
  goes into the house.” and says that the agent works on the subscription or AI credit.
- **Limits:**
  - only with a research where the agent works: not in a Strom archive, with a research waiting for an agent, nor with
    the sample ([S9.4](S9-trying-the-sample.md#S9.4));
  - the house must have a record or people of the tree.
- **Controls:** app: ⋯ at a house in the **Houses** window and ⋯ of the house page → **Discuss with the agent** (mark
  **AI + terminal**); terminal: `strom chat --house <house>`.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: app:src/ui/house-material-ui.ts houseChatPossible, houseChatLink (do=chat) · strings.ts houses.discuss · commit 955323be · research:src/core/links.ts 525–546 (chat bez with), src/cli/menu-links.ts houseChat, src/commands/start.ts 165–235 (strom chat --house, ui.chat.house.say) · cs.json ui.link.what.chat.house, ui.link.cost · src/core/live.ts AGENT_FEATURES house.chat, forDemo · commity 8561e5b1, 9242429a · dirigent:spec/145 T2 · nález N5: ve stromu jen ke čtení akce zůstává, když ji výzkum dovolí -->

<a id="S10.10"></a>
## S10.10 Houses in the book and the pages

- **House book:** the choice **House** (“the house’s family across generations”) gives a book about one house:
  everyone with a record in the house, by birth, with families (“The house’s family across generations: N people from
  …–…, with spouses and children born in the house.”). The default is the house of the central person, otherwise the
  house with history with the most people; **Choose a house** offers **Houses with history** and **More houses**. The
  option **Last 100 years by name only** (on by default): people of the last roughly 100 years only by name and role,
  without dates. From the house page **Open in the book…** opens the book at this house.
- **The Houses chapter** in the book: houses of the book's people with history ([S10.1](#S10.1)) or with a finished
  history from the research; for each house the story ([S10.14.2](#S10.14.2)), the name, the look with the pictures of
  the house and the town ([S10.7.1](#S10.7.1)), numbers over time, the timeline, holders, residents, notable things, the
  location ([S10.3.4](#S10.3.4)) and sources as numbered notes. On by default only when the tree has at least one house
  with a finished history. **Index of houses** only with the Houses chapter.
- **Family pages and tree pages** ([A7.5](A7-book-pages-and-export.md#A7.5)): the option **Houses**: **In the family
  pages, linked with the people** (default; houses with history with period and generations, **Index of houses** after
  the towns and the page of each house), **Only a mention of the house, without its pages**, **Without houses**. It is
  offered when people of the selection lived in a house with history. The timeline of a line has the chip **Houses ⌂**
  ([S10.11](#S10.11)).
- **Limits:**
  - the book and the pages give the location with the switch **House locations and maps** for every house whose
    location is not hidden by hand ([S10.3.4](#S10.3.4)); they leave out sensitive events and research events of the
    last roughly 100 years ([S10.3.2](#S10.3.2)), and the book then writes at the house “Events after <year> are not
    given in the book.”;
  - the pages give nothing about houses from the last roughly 100 years, except the story of a house and the
    location;
  - the book and the pages leave out a story with a living person only with **Stories of houses with living people**
    off ([S10.14.2](#S10.14.2));
  - the pages take houses with history by the threshold ([S10.1](#S10.1)), the book also houses with a finished
    history from the research;
  - the choice **House** only in a tree with a numbered house and only for the book; the gift
    ([A7.9](A7-book-pages-and-export.md#A7.9)) and the picture do not have it;
  - the pages and the book in the gift take houses by the remembered choice of the book and pages and, with the
    bridge to the research, also the research's results for houses (the look, pictures, photos from the web,
    [S10.7.1](#S10.7.1)); they give the location and map of houses by the gift's switch **House locations and
    maps**, not by the book's choice ([S10.3.4](#S10.3.4));
  - from app 3.35.0 the book in the gift without a remembered choice has the chapter **Houses** and the **Index of
    houses** as in the book's dialog: on when the research has finished the history of some house of the package.
    The stories of houses are governed by the gift's switch ([S10.14.2](#S10.14.2)).
- **Controls:** app: export **Family book** → **House**, the part **Houses**, **Index of houses**, **House locations
  and maps**, **Photos of houses from the web**, **Stories of houses with living people**; family pages and tree pages
  → **Houses**, **House locations and maps**, **Photos of houses from the web**, **Stories of houses with living
  people**; **Give a family tree** → **House locations and maps**, **Stories of houses with living people**, **Book
  settings…**, **Pages settings…**.
- **Since:** app 3.33.0
- **From app 3.40.0:** family pages with house pages have the page **House gallery** under the **Index of houses**,
  with the same houses and pictures ([S10.2.3](#S10.2.3)).
- **From app 3.40.0:** holders and residents go by years in the book ([S10.3](#S10.3)); a name outside the tree is
  in italics, and at a house with such a name stands once under its first table of people “Names in italics are not
  in the family tree.” The book has neither the maybe family nor the window of the period researched
  ([S10.3.2](#S10.3.2)).

<!-- zdroj 3.40.0: app:b3ad421c src/book-houses.ts who (kurzíva bez osoby), outside (u každého domu: book.housesOutside pod tabulkou držitelů, jinak obyvatel) · app:e4345dcd houseHoldersChronological -->
<!-- zdroj: app:src/book-options.ts (book.dlg.kind.house, kindHint.house, chooseHouse, housesHistory, housesOther, dlg.houseScope, houseRecent, bookHouseRecent, parts.houses, parts.houseIndex, bookHouseDefaults, unavailable.houses, unavailable.houseIndexChapter, unavailable.houseIndex), src/book-houses.ts, src/book.ts houseOutputFilter, book.houseIndexProtected, src/lineage.ts case 'house' · src/family-pages.ts 709 outputHouses (overThreshold), src/ui/book-ui.ts 521 familyPages.housesRow, housesOpt.pages/mention/none · page.openInBook · commity 26a28e96, ffc93153, a9f8f9cd, d7db62b4, 5b4d880a, 230afefd, f5b46c5b, 8d93f0d5 · dirigent:spec/145 T6 · T3 poloha v knize: app:438de916 (book.houseChapterProtected) · T4 vyprávění v knize: app:d7f65e13 src/book-houses.ts · T8 koncept a fotky: app:45d99711 src/book-houses.ts picturesHtml, src/book.ts webPhotos, src/family-pages.ts webPhotos · nález N10 (výstupy podle prahu × kniha i s hotovou historií) · 1128: app:28099151 src/book.ts houseStoryForOutput (houseStoriesLiving), src/family-pages-html.ts setStoryHouses, src/ui/book-ui.ts book-house-stories · T10: app:51223455 src/ui/book-ui.ts book-house-maps (outputHouseLocation.housesSwitch; kniha bookHouseMapsState, stránky housesWithLocation), src/house-privacy.ts houseOutputFilter (locationBy manual|output), book.houseChapterProtected · app:6ec8204e src/gift-package.ts (env.pages, env.book z paměti knihy, houseMaps: settings.houseLocations), src/ui/gift-tree-ui.ts giftHouseShots (houseResearch () => null) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.11"></a>
## S10.11 Houses elsewhere in the app

| Where | What |
|---|---|
| person page | the address of an event in a house is a link to the house; in **Places** the row **Houses** with “House <number> ›” and the person's years in the house |
| person editor | from app 3.35.0 after the row **Family line** the house the person lived in last, “+N” and the other houses in the ⋯ menu ([A4.2](A4-surnames-and-families.md#A4.2)) |
| timeline | the bubble of an event names the house |
| timeline of a line | the chip **Houses ⌂**: marrying into the house, leaving the house, the last in the house |
| map | the layer **Family houses** (on by default only when some house has a point); a house closer than 30 px to the town's point stays in the town until the map is zoomed in; houses are not in migration |
| the **Places** window | for a town **Family houses** with a list; **Houses in this town ›**; the item **House history <number>** |
| Table | the column **House** (house of birth or of the event, a link to the page, the older number in brackets); at unions **Marriage house**; the chips **In a house with history** and **No house** ([A6.7.2](A6-views.md#A6.7.2), [A6.7.6](A6-views.md#A6.7.6)); the rows **Houses** in an app newer than 3.41.0 ([A6.7](A6-views.md#A6.7)) |
| lists of people | the conditions **Lived in the house**, **Has a house**, **Lived in a house with history** and **Married into a house** (also in the years), by birth, marriage, census, residence and death ([A11.2.5](A11-lists-of-people.md#A11.2.5)) |
| Statistics | the topic **Houses** **By house** (with **Period**, **House ›**) or **By town** (**Houses of the town ›**); longest one family, marrying into the house ([A13.6](A13-tree-statistics.md#A13.6)) |
| **Tree overview** | **Highlights** start with the block **Houses** (with history, longest one family, [A13.6](A13-tree-statistics.md#A13.6)); the detail of a family line has the fact **Houses** with the family line's main house ([A4.1](A4-surnames-and-families.md#A4.1)) |
| **Data quality** | the house checks in **Check the tree…** ([A5.8](A5-tree-check.md#A5.8)) |
| **What the research knows** | the band **Houses** with holders, residents and look, also in the separate window of the Overview ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) |
| search | the group **Houses** above the people (at most 5); for a person found by a house number **House ›** |
| queue and **Awaiting action** | the tasks **House history <number>, <town>**, **Take over research for house <number>**, **Town skeleton <town> for houses**; **House page ›**; a house question with “House <number> ›”; a new version of the story “The story of house <number> waits for approval” ([S10.14](#S10.14)) |
| the **Materials** window | **Link to…** → **House** attaches a file of the research to a house ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)); **Where used** has the row **House** with a link to the house page ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)); the filter **House** and on the house page **Show in Materials ›** ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)) |
| a person's story | in the app the link **House <number> ›** to a house with an approved story (an app newer than 3.41.0: a draft too) ([S10.14](#S10.14)); in the book and the family pages to a draft too ([S10.14.2](#S10.14.2)) |
| GEDCOM | the record `_HOUSE` only for a house with a name or merged (town, numbers with dates, name, “same house”); separation, location, hiding the location by hand and revealed events only in JSON (from app 3.37.0 also in GEDCOM, [S10.15](#S10.15)); GEDCOM does not carry the story of a house |

- **The research and `_HOUSE`:** `strom sync` reads houses from the app's GEDCOM as a person's word: the name, a
  missing number and “same house”. It removes nothing; a town that is not a place of the research it only reports. The
  research does not write `_HOUSE` into the file; from research 1.42.0 it writes it into the file for the app and
  also reads the separation, the location, the hiding and revealed events ([S10.15](#S10.15)).
- **The research's list of houses:** a house row in `GET /houses` and `strom house list --json` has in `summary`
  also `located` (the research gave the house a location, also a confirmed point of a person) and `look` (the look of
  the house is known); the bridge features `house.located` and `house.lookKnown`. The app takes “look known” from
  them ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) and a house with history without a location in the tree
  check; with an older research without them this is not known.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: app:src/person-page.ts, src/person-houses.ts (integration.ppHouses, 4bb8b52e) · src/rod-timeline.ts, src/house-events.ts (integration.chip, f5b46c5b) · src/map-houses.ts, src/ui/map-houses-ui.ts (houses.mapLayer, 30 px, mapMigOff; 20f6ef91, 31130150, cef1ed0f) · src/ui/house-request-ui.ts familyHouses.* (fa5df8fb) · Tabulka integration.tableCol (fc7aced0) · ruleLivedIn, ruleYears (9cfd8ef1) · src/ui/tree-stats-ui.ts statsHouses, statsLongest, statsMarriedIn (6acc0762) · src/house-search.ts searchGroup, searchHouse (dfe6c13d) · src/house-tasks.ts taskHouse, taskImport, taskSkeleton (4e322dec) · src/ged-houses.ts (d3fd1e86) · research:src/core/housesync.ts planHouses, applyHouseChange (3fbde6b7), ui.sync.house.* · nález: _HOUSE jen jedním směrem · 145 T9: app:597a5e13, e80dd3bc, 6919edc8 (Statistiky), 9398ed69 (Přehled stromu, rod), 8808026a (pravidla seznamů), e1d7dc37, c7af1b3f (Tabulka), dd498b1f, a82334f1 (Co ví výzkum, okno Přehledu), dd4b37f4 (Materiály), 385cce37 src/house-bridge.ts located, look · src/validation.ts checkHouses · research:3bfe7c4f src/core/houses.ts, src/core/live.ts summary.located, summary.look, /status house.located, house.lookKnown · CHANGELOG.cs.md 3.33.0 „Domy v celém stromu“ · 1128: app:7389ceb2 src/ui/material-attach-ui.ts (attachTarget.house), app:f527db12 src/ui/material-uses-ui.ts materialHouseRow, app:28099151 src/book.ts storyHouses, src/ui/house-page-ui.ts houseHasStory (status final) · 3.35.0 editor osoby: app:09c7afac src/ui/person-modal.ts, src/person-houses.ts lastPersonHouse -->

<a id="S10.12"></a>
## S10.12 The `strom house` commands

| Command | What it does |
|---|---|
| `strom house list [--town <town>]` | the tree's houses, with a record and from facts only: house, municipality, number, name, people, years, state |
| `strom house show <house>` / `--town <town>` | the whole house / the town skeleton |
| `strom house sources` | the regions of the research's houses and the state of their sources; `--region <region>` a region's whole list (research newer than 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house sources <house>` | the task's list of sources ([S10.6.1](#S10.6.1)) |
| `strom house sources find --region <region>` | find a region's sources, also again, on a person's word (research newer than 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house add <town> <number> [--name]` | a new house, even without people of the tree |
| `strom house add <kind> <house> …` | an entry in the house: event, holder, resident, number (`--proposed`), location (also `--none`: not found, [S10.6.3](#S10.6.3)), passed, to go through by hand, not known, only in the reading room, look, look check, picture, picture of the house (`look-picture`), view from the map (`look-map`), field name, map, summary, material, name |
| `strom house add street --town <town>` | a renaming of a street or a renumbering of its houses in the town skeleton (from research 1.44.0, [S10.6.3](#S10.6.3)) |
| `strom house confirm <house> renumber\|location\|not-same` | a person's word ([S10.1.2](#S10.1.2)) |
| `strom house import` | own research ([S10.8](#S10.8)) |
| `strom house request` | requesting a house ([S10.4.1](#S10.4.1)) |
| `strom house story <house>` | requesting the story of a house ([S10.14.1](#S10.14.1)) |
| `strom house picture <house>` | taking over pictures of the house (from research 1.44.0, [S10.7.2](#S10.7.2)); `--find`: looking for a picture of the house ([S10.7.3](#S10.7.3)) |
| `strom house candidates <house>` | pictures of the house from open services and whether a view from the map is possible (from research 1.44.0, [S10.7.3](#S10.7.3)) |
| `strom house manual <house> --panorama` | a manual task: a snapshot of a street panorama (from research 1.44.0, [S10.3.6](#S10.3.6)) |
| `strom house extend <house…> --dir past\|future\|both` | the house's history one holder further, on a person's word (from research 1.45.0, [S10.6.5](#S10.6.5)); the agent writes the end of the window with `strom house add window-end` |
| `strom house family add\|result` | agent: maybe family by a record, the result of a follow-up (from research 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house family link\|check\|find` | a person: link a row with a person of the tree (`--same` it is them, `--unlink` remove, [S10.6.7](#S10.6.7)), the follow-up of a hypothesis, find family in researched houses (from research 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house reread <house> --item u…` | a person: read the source of a contradiction again in the given years, `--settled yes\|no` settled; the agent: `strom house reread result` (research newer than 1.47.0, [S10.3.11](#S10.3.11)) |
| `strom house add passed\|unknown <house> …` | the agent: the range read (`--range whole\|targeted\|part`, `--years`, `--pages`) and a contradiction with what was searched (`--against`) (research newer than 1.47.0, [S10.6](#S10.6)) |
| `strom fixes show\|run\|undo house-people` | people of houses written earlier who are in the tree already (from research 1.45.0, [S10.6.7](#S10.6.7)) |
| `strom fixes house-numbers` | houses written in two ways |

- **Reference to a house:** `A0001`, the key (`lhota|16`), `L12 16` or `Lhota 16`. The research refuses an ambiguous
  reference.
- **Story and look in the list** (`strom house list --json`, for the app also the bridge's `GET /houses`; from
  research 1.40.0):
  - each house has `story`: the story approved (`final`), a draft (`draft`, also a new version beside the approved
    one) or none (`null`);
  - and `look`: the look known (`known`), not known (`unknown`: the research or the person wrote that it is not
    known) or nothing (`null`);
  - for both the task (`task`) while it is alive: in the queue (`queued`), running (`running`), waiting for the
    person (`waiting`), put aside (`held`). A house only from the tree's facts has both `null`; a Strom archive shows
    only the state, no task;
  - the listing without `--json` does not have them. From version 3.35.0 the app makes
    tags in the **Houses** window from them ([S10.2](#S10.2)).
- **Source** of an entry: `--source S… --locator … --url … --from I…`; `--replaces <id>` replaces only an item of the
  research.
- **`strom fixes house-numbers`** sets right houses written before research 1.38.0 in such a way that one house became
  two: a note that is only a house number (“čp. 13”) goes into the house field (the note stays); a marker before the
  number (“čp. 16” → “16”) and before a street (“čp. Dlouhá 12” → “Dlouhá 12”) is removed. A note with more numbers
  stays and the research says why. On a person's word, free, also in a Strom archive; it can be undone with
  `strom fixes undo house-numbers` ([R13](R13-reporting-a-problem.md)).
- **Limits:** for a town skeleton (`--town`) only passed, to go through by hand, not known, only in the reading room,
  map, summary, picture, field name, street; summary, picture, field name and street only for a town.
- **Since:** research 1.38.0
- **From research 1.42.0:**
  - `strom house show` says at the name of a house who gave it (“named by the person”, “named by an import”) and has
    the sections **Joined by the person (the same house)** and **Told apart by the person (another house)**
    ([S10.15](#S10.15));
  - `strom house add number --proposed` with the number of a house a person has separated from this house is refused
    by the research: the person said it is another house, and the proposal is not made again.

<!-- zdroj 1.42.0: research:784474b3 src/commands/house.ts show (nameBy user|import, same, notSame), cs.json ui.house.nameBy.user, nameBy.import, same, notSame · research:8fbc7093 src/commands/house.ts add number --proposed (notSameAs, numbers[].notSame, appHouseKey → house.body) -->

<!-- zdroj: research:762a82f2, 7b7548b9 src/core/houses.ts HouseRow story/look, HouseStoryState, HouseLookState, taskState (stateOf: doing → running, waiting, open → queued, parked/held → held), houseRows (příběhy jedním průchodem fronty), listRow (bez záznamu null), archiveRow (jen status) · src/core/live.ts GET /houses, BRIDGE_FEATURES house.storyState · app 56f6db78 houseStoryLookHtml (house.storyState) · research:100aee43 src/commands/house.ts house story · research:src/commands/house.ts list 152, show 181, sources 203, add 280/367, confirm 868, import 927, request 232 (hidden) · src/core/houses.ts findHouse 359 (house.unknown, house.ambiguous) · src/core/housenumberfix.ts, src/commands/fixes.ts 1106–1111, ui.fixes.house-numbers.name · cs.json ui.house.head · strom help house (přes guard) · commity 3c69f16c, bd81894a -->

<a id="S10.13"></a>
## S10.13 A read-only tree and the sample

- **A read-only tree** (a followed tree, a locked tree, a preview): the **Houses** window can be opened (the only row
  in the group of tree settings) and houses, pages and maps can be viewed. Missing: **Merge with another house…**,
  **It is a different house…**, the house name, **Show in outputs**, **Confirm** / **Not the same house**, **Move the
  point**, **Confirm location** and **Attach material…** under an unknown look. Research actions (requesting,
  **Discuss with the agent**, **Attach material…**) stay as the research offers them.
- **The sample from the web** ([S9.1.3](S9-trying-the-sample.md#S9.1.3)): house actions are hidden.
- **The sample research `strom demo`** ([S9.4](S9-trying-the-sample.md#S9.4)): without requesting a house, taking
  over own research, the conversation about a house and the story of a house; houses, house pages and settings can be viewed.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: app:src/data.ts 2549 housesReadOnly (isReadOnly || isTreeLocked) · src/ui/tree-actions.ts housesRows (read-only: jediný řádek skupiny, 1127) · src/research-link.ts SHOWCASE_ALLOWS house: 'hide' · research:src/core/live.ts forDemo (bez house.request, house.import, house.chat, house.story – AGENT_FEATURES; house, house.material, house.confirm, house.auto, house.look zůstávají) · nálezy N5 (Probrat s agentem ve stromu jen ke čtení), N6 (řádek Historie domů se nejspíš nabídne i u strom demo, neověřeno) -->

<a id="S10.14"></a>
## S10.14 The story of a house

The story of a house is a continuous text for the family: the holders and families in the house over generations,
what happened to the house, the numbers over time and where the house stood, its look and what the town lived on. The
research's agent writes it only from what the research found about the house and its town; it searches nothing
again. Like a person's story ([A7.8](A7-book-pages-and-export.md#A7.8)) it is not a source: it only retells what the
research documented.

- **Enforced by the code:**
  - the story keeps what it rests on: the house's items (numbers, events, holders, residents) and the facts of the
    tree's people in the house;
  - it is a draft until a person approves it; an approved story is locked and never rewritten. A new version is made
    beside it and the approved text holds until a person decides ([R6.3.2](R6-awaiting-action.md#R6.3.2));
  - only a person may approve it or discard a new version ([R6.6](R6-awaiting-action.md#R6.6)).
- **Method only:**
  - what the research knows only with medium certainty, as a conjecture or a lead, the text says as uncertain (“most
    likely”, “by a register not verified yet”); a number that is not the same house it leaves out; what was not found
    it says;
  - people of the last hundred years only by name and role in the house (no illness, court, divorce). What of the
    living it shows or shares is decided by the app ([S10.14.2](#S10.14.2));
  - a person's life belongs in their own story; in the story of the house a person has one sentence with the years in
    the house.
- **House page**, the **Story** section right after **In brief**:
  - the approved text with a heading and sources;
  - a draft with the tag “draft, waiting for approval” and the button **Approve in the research** (a link to the
    terminal); the tag and the button are in the app only, outputs give the draft without them
    ([S10.14.2](#S10.14.2));
  - a new version beside the approved one: “A new version of the story (day) waits for approval; the page shows the
    approved text.” with **Compare**;
  - while it is being written, the task's state: “The story of the house is in the research queue.”, “The story of
    the house is being written.”, “The task of the story is set aside in the research.”, “The task of the story waits
    for an answer in the research.”
- **Awaiting action:** only a new version beside the approved one: in the app “The story of house <number> waits for
  approval” with the link **House <number> ›** to the **Story** section, in the terminal “A new version of the story
  of the house <house> — the approved one stays until a decision”. The first draft is not there: it is approved on the
  house page, or with `strom story approve A…`.
- **A person's story**, of someone who lived in the house, has in the app under the text the link **House <number> ›**
  to the house's story, only when the house has an approved story (in an app newer than 3.41.0 a draft too); the
  house's text is not repeated. In the book and in the family pages see [S10.14.2](#S10.14.2).
- **Limits:** the app takes the story of a house only through the research's bridge (GEDCOM does not carry it);
  without a connection to the research there is neither the section nor the link.
- **Controls:** app: house page → **Story**, **Approve in the research**, **Compare**; terminal:
  `strom story show A…`, `strom story approve A…`, `strom story discard A…`, the menu **What waits**.
- **Since:** app 3.33.0, research 1.38.0

<!-- zdroj: research:100aee43 src/core/housestory.ts (House.story jako Story osoby; facts n…, e…, h…, r…, E…; draft vedle final), src/core/storykeep.ts, src/commands/story.ts (approve|discard A…, person only), src/core/waiting.ts (kind story s house jen pro novou verzi; APP_SHOWS_HOUSE_STORY), assets/method/narrate.md „for house-story“ · cs.json ui.waiting.story.house · app:3473602e src/house-page.ts storyHtml (sec.story za sum; storyDraft, storyNew, storyTask), src/ui/house-page-ui.ts (research.approveStory, story.compare, story?house=&do=final|keep), src/ui/research-overview-ui.ts houses.storyWaiting · app:3080a121 src/person-page.ts storyHousesHtml (houseLink) · zadání aplikace ↔ výzkum ZADANI_VYZKUM_145-domy.md „T4 vyprávění o domě“, „Odpověď stromu k T4“ (první koncept bez položky Co čeká – záměr) -->

<a id="S10.14.1"></a>
### S10.14.1 When the story is written: by itself and on request

- **By itself:** with stories turned on (the setting `stories`, on by default), after the last step of the house's
  research (the house's research, possibly its look, [S10.7](#S10.7)), when the house tells enough: **2 generations of
  the tree** in the house (a parent and a child), or **3 holders and residents with sources**. A further version only
  when the house has brought at least **2 new facts** since the last version.
- **On request:** ⋯ on the house page or in the **Houses** window → **Write the story of the house** (when a story
  already exists, **Write a new version of the story**); in the terminal `strom house story <house>` (it asks; `--yes`
  without asking). The task goes to the top of the research queue and the nearest `strom run` session takes it; the
  agent is not started by this. It holds regardless of the threshold and of the setting `stories`. A task that already
  exists only moves: “The task already existed; it moved to the top of the research queue.”
- **Limits:**
  - only a house about which the research has already written something; otherwise “Nothing of this house is in the
    research yet; its story is written from its research.” (first the house's history, [S10.4](#S10.4));
  - only a research with its own agent: in a Strom archive, in a research waiting for an agent and in `strom demo`
    ([S10.13](#S10.13)) it is not offered;
  - the story's task goes through the queue like other stories ([R2.2.2](R2-lines-and-queue.md#R2.2.2)); it does not
    change the house's state, and House history turned off ([S10.5.1](#S10.5.1)) does not set it aside;
  - a task a person cancelled is not created again by itself (not for a new version either).
- **Controls:** app: ⋯ of the house page or of the **Houses** window; terminal: `strom house story <house>`,
  `strom config set stories no` (turns off the story by itself).
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj: research:100aee43 src/core/housestory.ts HOUSE_STORY_GENERATIONS 2, HOUSE_STORY_PEOPLE 3, houseStoryReach, houseStoryDue (STORY_NEW_FACTS 2 ze src/core/stories.ts; dropped od posledního textu → nic), raiseHouseStories (stories on, ne actsAsArchive, row.state done), askHouseStory (queueAt next, parked → open, house.story.none, house.archive), createStoryTask level narrate · src/commands/house.ts house story (--yes, NeedsInputError) · src/core/live.ts AGENT_FEATURES house.story, POST /houses/story · src/core/config.ts stories (yes výchozí) · strom help house story · app:3473602e strings.ts houses.writeStory, writeStoryAgain, storyAsked, storyMoved, errStoryNone -->

<a id="S10.14.2"></a>
### S10.14.2 The story in outputs and protecting people

- The family book (the part **Houses**), the saved house page and the family pages give the approved text. Until the
  story is approved they give the draft the same way as an approved text: without the tag “draft, waiting for
  approval”, without another look and without buttons. The tag, **Approve in the research** and **Compare** are in
  the app only. With a new version beside the approved one the approved text goes into the file, the new version does
  not. In the book the story stands before the house's sections and its sources are among the chapter's numbered
  notes.
- The story goes into the output whole or not at all; the text is not rewritten. People of the last roughly 100 years,
  people of the research whom the tree does not know and items of the house the output hides
  ([S10.3.2](#S10.3.2)) do not leave it out. The house's other protection still holds.
- **The saved house page** always carries the story.
- **The family book and the family pages** have the switch **Stories of houses with living people** (on by default,
  remembered with the dialog's other options): “On: every story of a house goes in. Off: a story in which a living
  person appears is left out.”
  - a living person is a person of the tree the app takes as living
    ([S11.1](S11-protecting-living-people.md#S11.1)); a
    person of the research whom the tree does not know does not count as living;
  - the switch holds whatever the protection of the living is set to, and leaves out only such a story, nothing else;
  - book: in **Parts of the book** under **House locations and maps** and **Photos of houses from the web**, only with
    the part
    **Houses**; family pages: at the option **Houses**, only with **In the family pages, linked with the people**;
  - it is offered only when a house of the selection has a story in which a living person appears. The dialog reads
    the research's results of the houses as soon as it opens.
- **The gift** ([A7.9](A7-book-pages-and-export.md#A7.9)) takes the stories of houses from the research's results
  for houses through the bridge; a story in which a living person appears is left out.
- **From app 3.35.0:** in the gift this is decided by the switch **Stories of houses with living people** in step 4
  (off by default, remembered). It is offered for a tree with a house with a number when the package has the pages or
  the book.
- The link **House <number> ›** from a person's story to the house is in the book and in the family pages only when
  the output shows the house's story, even when it is a draft.
- **Controls:** app: export **Family book** → the part **Houses**, **Stories of houses with living people**; house
  page → **Save HTML** → **Save house page**; family pages → **Houses**, **Stories of houses with living people**;
  **Give a family tree** → **What the package holds** → **Stories of houses with living people**.
- **Since:** app 3.33.0

<!-- zdroj: app:3473602e src/house-privacy.ts houseStoryForOutput · app:d7f65e13 src/book-houses.ts (vyprávění před oddíly, prameny v poznámkách kapitoly) · app:3080a121 src/family-pages-html.ts setStoryHouses · research:src/core/housestory.ts houseStoryView people {id, died} · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (nová verze vedle final → final) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez recent, osob bez úmrtí a skrytých položek; leaveOutLiving), houseStoryNamesLiving (personOfRef a ctx.living, osoba mimo strom ne), src/book-houses.ts (bez book-house-story-tag), src/house-page.ts storyHtml (štítek a Schválit jen c.app), shownStory (storyLiving), src/book.ts (opts.houseStoriesLiving), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving (výchozí zapnuto), src/book-memory.ts houseStoriesLiving (kniha i PagesChoices), src/ui/book-ui.ts book-house-stories (kniha: parts.houses a chapterHouses; stránky: houses pages), readDialogHouses, src/family-pages-html.ts setStoryHouses (houseStoriesLiving) · strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · src/gift-package.ts (bez houseResearch) · dirigent:prace/1128-app-dum-vypraveni-ochrana Výsledek (dárek vyprávění domů nenese; osoba mimo strom bez úmrtí není žijící) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.15"></a>
## S10.15 Houses between the app and the research

What a person says about a house in the app is the person's word and goes to the research and back: the house name,
the numbers, the merge (“same house”), the separation (“not the same house”), the point on the map the person
entered or confirmed, hiding the location in outputs by hand and events revealed for outputs
([S10.1.2](#S10.1.2), [S10.3.4](#S10.3.4), [S10.3.2](#S10.3.2)).

- **The app writes:** the app's GEDCOM (its own file and the file for the research) has a record `_HOUSE` for every
  house a person said something about, even only about the location, the hiding or a revealed event. A separated
  house needs no record: the house's record names it. The file for another program the tree came from carries no
  houses.
- **The app reads** from the file everything the record carries; a file without the new data is read as before.
  A point without a note of how it came about is entered by hand; a location with only the latitude or only the
  longitude is no location. When one record merges a house and another separates it, the separation wins. The version
  from the research takes houses as a person's word: it adds the location from the file, separated houses, the hiding
  and revealed events; what the file does not have, it does not remove.
- **The research reads** the app's houses at `strom sync` (the app's GEDCOM and JSON) and at `strom intake` of a file
  of the app. It writes them as a person's word:
  - the sync listing has the lines “{town} {house}: not the same house as {other}”, “on the map at {at}”, “its place
    left out of the outputs” and “shown in the outputs all the same: {items}”; a house the research does not have:
    “no house {other} in the research” and “nothing written: the house is not in the research”;
  - `strom intake` of a tree from the app says “Houses as named in the app, taken over: {n}” and what was not written
    (“not written (no such municipality or house in the research): …”). A town without a place record in the research
    gets one, with the name as the facts write it.
- **Two app windows:** `strom sync` weighs what the app says about a house (name, numbers, merge, separation, point,
  hiding, revealing) against the state the copy got from the research, the same as people's facts
  ([S2.3](S2-edits-from-the-app.md#S2.3)). A window that changed nothing on a house does not bring back what a person
  changed in another window.
- **The research returns** `_HOUSE` with a person's word in the file for the app: the name, numbers and merge to an app
  that reads houses (from app 3.33.0); the separation, point, hiding and revealed events only to an app that can read
  this data. It does not send them to an older app. The research's file for other programs carries no houses.
- **A separated house** is never merged by the research with the house a person separated it from, and no
  renumbering between them is proposed again ([S10.12](#S10.12)).
- **The person brief** for the agent lists the person's houses: the house record, what a person said about it (name,
  further numbers, merge, separation, point), how far the research is and how to give the house a source
  (`strom house add event|holder|resident … --source S…`). The agent does not change a person's word.
- **Limits:** the agent does not overwrite a person's word about a house, new data of the research goes alongside
  ([S10.1.2](#S10.1.2)).
- **Controls:** app: the house page (⋯ **Merge with another house…**, **It is a different house…**, **House name…**,
  **Map** → **Hide location in outputs**, **Show in outputs**); sending to the research; GEDCOM export. Terminal:
  `strom sync`, `strom intake`, `strom house show`.
- **Since:** app 3.37.0, research 1.42.0

<!-- zdroj: app:50736636 src/ged-houses.ts (_NOTSAME, _LOC LATI/LONG/_HOW manual|confirmed, _HIDE_LOC Y, _REVEAL; saysSomething; oddělený dům bez záznamu; čtení: oddělení vyhraje nad spojením, _LOC bez _HOW = manual, půl polohy = žádná), src/ged-exporter.ts HOUSES (!options.backTo), src/houses.ts keepHouses (přidá, neubere) · research:8fbc7093 src/core/housesync.ts (gedHouses, jsonHouses, takeHouses, writeHouses), src/core/import.ts houses, src/commands/intake.ts ui.intake.houses, notWritten, src/core/sync.ts jsonHouses, src/core/stromapp.ts APP_READS_HOUSES 3.33.0, APP_READS_HOUSE_MORE (zatím nenastaveno), src/commands/output.ts (jen for strom), src/gedcom/export.ts (!strict), src/brief/brief.ts houseLines, src/core/model.ts House.notSameAs, hideLocation, reveal, confirmedPoint · research:bd32d508 appFrom (nenastavená brána zavřená) · research:784474b3 planHouses proti _STROM_HEAD, _SAME jako ukazatel · cs.json ui.sync.house.notSame, location, hideLocation, reveal, unknown, ui.sync.do.house.unknown · dirigent:spec/170 · app:docs/ZADANI_VYZKUM_dum-house.md -->
