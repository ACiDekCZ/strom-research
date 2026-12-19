<a id="A13"></a>
# A13 Statistiky stromu

Okno **Statistiky** spočítá, jak často se ve stromu opakují jména, místa, povolání, věk a narození. Každé téma je
úplná tabulka hodnot s počtem a podílem, za vybraný rozsah osob a období narození. Klik na hodnotu ukáže její osoby
v Tabulce, tabulka jde uložit jako CSV. Kapitola popisuje aplikaci Strom 3.32.0; změny z novější verze mají u sebe
její číslo.

<!-- zdroj: dirigent:spec/138-podrobne-statistiky-stromu · app:d77da992 src/tree-stats.ts · f9722722 src/ui/tree-stats-ui.ts · 6f5412e3 · 417490db · 2723a543, e5723bf2, e1eae544 · 6c3b7e61 · strings.ts treeStats.* · dirigent:prace/1123-app-138-statistiky -->

<a id="A13.1"></a>
## A13.1 Okno Statistiky

Okno **Statistiky: <strom>** má vlevo témata ve skupinách a vpravo tabulku vybraného tématu. Nad tabulkou je
**Rozsah** ([A13.3](#A13.3)) a volby tématu, pod ní součty a poznámky, jak se počítá.

- **Kde se otevře:**
  - **Akce › Strom › Statistiky** (hned pod **Přehled stromu**);
  - ve Správě stromů v nabídce ⋯ u stromu, ve skupině s **Přehled stromu**, **Kontrola stromu** (do aplikace 3.38.0 **Kvalita dat**), **Zálohy**, **Historie
    sloučení** a **Historie změn** ([A14.1](A14-trees-and-structure.md#A14.1));
  - na telefonu **Více › Pohled › Statistiky**; okno začne na tlačítku **Téma**, téma a rozsah se volí v listu
    zespodu;
  - odkaz **Podrobně** v **Přehled stromu**: u detailu rodu (**Křestní jména** s rozsahem toho rodu), u **Věk při
    úmrtí** (**Věk dožití**), u **Děti na pár podle generací** (**Počet dětí na pár**), u **Narození podle měsíců**
    (**Narození v čase** po měsících) a u **Nejčastější mužská jména** / **Nejčastější ženská jména** (**Křestní
    jména** mužů, žen);
  - od aplikace 3.33.0 odkaz **Podrobně** u bloku **Domy** v **Zajímavostech** a počet domů v detailu rodu (téma
    **Domy**, [A13.6](#A13.6)).
- Nejdřív se spočítá vybrané téma, pak počty ostatních témat v seznamu vlevo; téma, které se ještě počítá, ukáže
  „Počítá se…“. Změna dat otevřeného stromu spočítá tabulky znovu.
- Tabulka má sloupce hodnoty, **Počet** a **Podíl**. Řazení **Podle počtu**, **Abecedně**; u věku, období a
  počtu dětí **Podle věku**, **Podle období**, **Podle počtu dětí** (seskupené hodnoty jsou výchozí podle
  hodnoty). Pole hledání („Hledat jméno…“, „Hledat příjmení…“, „Hledat místo…“) zúží řádky bez ohledu na velikost
  písmen a diakritiku; řádek **Neuvedeno** se při hledání skryje.
- Pod tabulkou součty: „Celkem 312 osob · 48 hodnot“; u věku „… se známým věkem“, u párů „Celkem 120 párů …“, u
  sňatků „Celkem 95 sňatků …“.
- **Hranice:** uložená stránka (export HTML) Statistiky ani odkazy **Podrobně** nemá. Strom, který není otevřený
  (okno ze Správy stromů u jiného stromu), statistiky spočítá, ale osoby v Tabulce neukáže („Strom není otevřený –
  osoby se v Tabulce ukázat nedají.“).
- **Ovládání:** viz **Kde se otevře**; **Zavřít** nebo Esc.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:f9722722 src/ui/tree-stats-ui.ts (skupiny témat, tabulka, řazení, hledání, součty, poznámky) · 417490db (Akce › Strom pod Přehledem, list stromu, Správa stromů, čtvrtá dlaždice Zobrazení v listu Další na telefonu, nic v exportované stránce; telefon začíná na tlačítku Téma) · src/ui/tree-overview.ts treeOverviewStatsLink (rod-show firstNames rodId, deathAge, childrenPerCouple, births months, firstNames sex male/female; '' v režimu prohlížení) · src/tree-stats.ts defaultSort, isValueTopic · src/ui/tree-actions.ts treeActionGroups (overview) · strings.ts treeStats.menu, title, groups, topics, sort, search, none, total, readOnly, overview.more, phone.*; treeOverview.deathAgeTitle, childrenByGen, birthsByMonth, topMaleNames, topFemaleNames -->

<a id="A13.2"></a>
## A13.2 Témata a jak se počítají

Každé téma vypíše všechny hodnoty, které někdo v rozsahu má, ne jen nejčastější. Jednotka bez hodnoty je v řádku
**Neuvedeno**. Podíl je z jednotek s uvedenou hodnotou.

| Skupina | Téma | Počítá | Volby |
|---|---|---|---|
| Jména | **Křestní jména** | osoby | **Pohlaví** (**Muži**, **Ženy**, **Neuvedené**; výchozí muži), **Počítat** (**První jméno** / **Každé jméno**) |
| | **Příjmení** | osoby | **Příjmení** (**Rodné** / **U žen i po sňatku**) |
| Místa | **Místa narození**, **Místa úmrtí** | osoby | **Úroveň** (**Obec**, **Okres**, **Země**) |
| | **Místa sňatku** | sňatky | **Úroveň** |
| | **Domy** (od aplikace 3.33.0, jen ve stromu s čísly domů, [A13.6](#A13.6)) | osoby | **Seskupit** (**Po domech** / **Po obcích**) |
| Život | **Povolání**, **Vyznání** | osoby | – |
| | **Věk dožití**, **Věk při prvním sňatku**, **Věk při prvním dítěti** | osoby, po pětiletých skupinách | – |
| | **Počet dětí na pár** | páry | – |
| Čas | **Narození v čase** | osoby | **Seskupit** (**Po desetiletích** / **Po měsících**) |
| Strom | **Doložení údajů** (od aplikace 3.37.0, [A13.7](#A13.7)) | údaje | **Údaj** (**Všechny**, **Jméno**, **Narození**, **Úmrtí**, **Sňatek**) |

- **Hlídá kód:**
  - počítají se jen skutečné osoby, nikdy zástupné osoby, ani jako partneři nebo děti páru;
  - jednotka se u jedné hodnoty počítá jednou. Osoba s více povoláními se počítá u každého z nich;
  - **Každé jméno**: osoba s více jmény („Jan Karel“) se počítá u každého, součet podílů je přes 100 %;
    jméno se spojovníkem je jedno jméno;
  - **Příjmení**: mužský a ženský tvar jednoho příjmení se počítají spolu, podle pravidel tvarů stromu
    ([A4.5](A4-surnames-and-families.md#A4.5)). **U žen i po sňatku** počítá vdanou ženu u rodného příjmení
    i u příjmení po sňatku; součet je pak víc než počet osob;
  - místa: stejné místo psané různě se počítá jednou (sjednocená místa), hodnota má počet zápisů a bublinu
    „Zapsáno jako: …“. Strom bez hierarchie míst počítá obce („Strom bez hierarchie míst počítá obce: ulice a čísla
    domů patří k obci.“) a volbu **Úroveň** nemá. S místy, která určil výzkum ([R4.2](R4-places.md#R4.2)), jde
    počítat okresy a země; místo bez nich je „bez určeného okresu“, „bez určené země“;
  - věk je v celých letech z data narození a data události, po pětiletých skupinách, nahoře „100 a více“.
    **Neuvedeno** jsou žijící a osoby bez obou dat;
  - **Počet dětí na pár**: pár s aspoň jedním partnerem v rozsahu, děti bez zástupných osob, nahoře „10 a více“.
    **Místa sňatku** stejně: sňatek, kde je v rozsahu aspoň jeden partner;
  - rok narození se bere i z odhadu („asi 1820“ se počítá k 1820).
- **Hranice:** téma, které nikdo nemá, řekne proč („Ve stromu nikdo nemá zapsané povolání.“).
- **Ovládání:** okno **Statistiky** → téma vlevo (na telefonu **Téma**); volby nad tabulkou.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:d77da992 src/tree-stats.ts (sdílená pravidla: zástupné nikdy, jednotky osoby/páry/sňatky, pár a sňatek v rozsahu s aspoň jedním partnerem, všechny hodnoty bez top N, Neuvedeno, podíl count/known), DEFAULT_STATS_OPTIONS (sex male, names first, surnames birth, level town, births decade), jména: slova, spojovník jedno slovo, příjmení: mužský a ženský tvar pod mužským klíčem, místo: klíč skupiny míst, jinak obec (ulice a čísla domů k obci), nejčastější zápis · src/ui/tree-stats-ui.ts volby jen u firstNames, surnames, místa s hasLevels, births · strings.ts treeStats.topics, desc, opt, ageGroup, ageTop, childrenTop, note.real, share, ages, ageNone, births, occupations, couples, surnames, withMarried, each, places, placesTown, placesLevel, noDistrict, noCountry, formsTip, empty.* -->

<a id="A13.3"></a>
## A13.3 Rozsah a období narození

Statistiky počítají osoby zvoleného **Rozsahu**, volitelně jen narozené v zadaném období.

- **Rozsah:** **Celý strom**, **Rod…**, **Přímá linie osoby…** (předci, potomci a osoba sama, jako
  [A4.8.2](A4-surnames-and-families.md#A4.8.2)), **Seznam osob…** ([A11](A11-lists-of-people.md)). Výběr má pole
  „Hledat rod, osobu, seznam…“.
- **Období narození:** **Narození od** a **do** (rok). Osoby bez roku narození při zvoleném období vypadnou; okno
  řekne kolik („12 osob bez roku narození je mimo období.“). Rok musí být číslo a „od“ nejvýš „do“, jinak „Rok jako
  číslo, „od“ nejvýš „do“.“. **Zrušit období** ho zruší.
- **Hranice:** rozsah a období platí, dokud se okno nezavře, stejně jako téma, volby, řazení a hledání; nic se
  neukládá do stromu ani do nastavení. Další otevření začne celým stromem. Z odkazu
  **Podrobně** u rodu začne okno tím rodem. Rozsah, který mezitím zmizel (smazaný seznam), je prázdný.
- **Ovládání:** okno **Statistiky** → **Rozsah** (na telefonu list **Rozsah**).
- **Platí od:** aplikace 3.32.0
- **Od aplikace 3.36.0:** **Rozsah** nabízí i **Výběr okna**: výběr okna stromu, který statistiky čtou (rod, předci,
  potomci, rodina osoby, seznam; [A6.6](A6-views.md#A6.6)), s jeho názvem a počtem osob. Má vlastní oddíl hned za
  **Celý strom**, na telefonu v listu **Rozsah** taky. Rozsah vezme výběr, jaký je při volbě. Bez výběru okna nebo
  pro jiný strom se nenabídne.

<!-- zdroj 3.36.0: app:5f55d1b8 src/ui/tree-stats-ui.ts windowSelection, windowSelRow (oddíl window, list Rozsah), src/rod-picker.ts windowSel · strings.ts selection.current · dirigent:spec/166 O5 -->

<!-- zdroj: app:d77da992 src/tree-stats.ts StatsScope (výběr okna nebo přímá linie), scopePeople (skutečné osoby, s obdobím počet bez roku narození, zmizelý výběr prázdný) · 6c3b7e61 přímá linie přes directLineIds rozsahu hledání · f9722722 src/ui/tree-stats-ui.ts (rozsah a období jen v okně) · strings.ts treeStats.scope.label, tree, treeSub, rodMore, directMore, directSub, listMore, search, from, to, periodSec, periodHint, outOfPeriod, invalid, clearPeriod -->

<a id="A13.4"></a>
## A13.4 Z hodnoty do Tabulky

Klik na řádek tabulky („Ukázat 14 osob v Tabulce“) otevře Tabulku ([A6.7](A6-views.md#A6.7)) s osobami té hodnoty.

- Tabulka ukáže celý strom zúžený jedním štítkem na začátku řady štítků: „Statistiky: křestní jméno Jan · rod
  Horák“. Na telefonu je štítek v samostatném řádku pod lištou a počítá se do **Filtry**.
- U páru a sňatku se ukážou oba partneři.
- **Zpět do Statistik** vrátí okno, jak bylo (téma, volby, rozsah, období).
- × u štítku nebo **Zrušit filtry** štítek zruší. Štítek se nikdy neuloží do pohledu, rozpracované práce ani do
  pravidla seznamu.
- **Uložit jako seznam osob** uloží právě ukázané osoby jako pevný seznam pojmenovaný podle štítku
  ([A11.6](A11-lists-of-people.md#A11.6)).
- **Hranice:** jen u otevřeného stromu ([A13.1](#A13.1)).
- **Ovládání:** řádek tabulky (klik, Enter).
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:6f5412e3 (klik na hodnotu → Tabulka celého stromu se štítkem „Statistiky: … · rozsah“ první v řadě, na telefonu vlastní řádek pod lištou a počítá se do Filtrů, × nebo Zrušit filtry, Zpět do Statistik vrátí okno, štítek se neukládá do pohledu, práce ani pravidla, Uložit jako seznam osob = pevný seznam pojmenovaný podle štítku) · src/tree-stats.ts (pár a sňatek: klik ukáže oba partnery) · strings.ts treeStats.rowTitle, table.chip, table.back, chipWhat.*, readOnly -->

<a id="A13.5"></a>
## A13.5 Export CSV

**Export CSV** v patě okna uloží tabulku tématu, jak ji okno ukazuje: s volbami, rozsahem, obdobím i hledáním.

- Soubor má první řádek s popisem („Statistiky: Křestní jména – muži, první jméno · Rozsah: rod Horák · Strom:
  Horákovi · 24. 11. 2026“, s hledáním i „hledání „Jan““), pak sloupce **Hodnota**, **Počet**, **Podíl %**,
  řádek **Neuvedeno** (ne při hledání) a **Celkem**. Oddělovač je středník, kódování UTF-8.
- Po uložení hláška „Uloženo: <soubor>“. Nic se neposílá ven; soubor zůstane na zařízení.
- **Hranice:** prázdná tabulka nemá co uložit („Není co uložit“); dokud se tabulka počítá, tlačítko čeká („Uloží
  tabulku, až se dopočítá“).
- **Ovládání:** okno **Statistiky** → **Export CSV** (na telefonu ikona v záhlaví).
- **Platí od:** aplikace 3.32.0
- **Od aplikace 3.36.0:** soubor chrání žijící podle režimu z **Nastavení** ([S11.3](S11-protecting-living-people.md#S11.3)).
  Při každém režimu kromě **Plných dat** počítá rozsah bez chráněných žijících a osobu rozsahu jmenuje podle režimu.
  Když rozsah žijící má, je pod popisem řádek „Žijící osoby nezapočteny: 3 · Iniciály + rok narození · výchozí
  z Nastavení“. Okno Statistik dál počítá všechny ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Od aplikace 3.37.0:** CSV tématu **Doložení údajů** má v prvním sloupci úroveň slovy („Potvrzeno – potvrdil
  člověk“) a počet údajů tématu ([A13.7](#A13.7)).

<!-- zdroj: 3.36.0: app:d484e066 src/ui/tree-stats-ui.ts exportTreeStatsCsv (SettingsManager.getOutputPrivacy, statsExport, note livingLeftOut, scopeDescText out.names) · strings.ts treeStats.export.livingLeftOut, privacy.originSettings · 64a62a22 OUTPUT_STEPS statsCsv (names) · dirigent:spec/151 C8, spec/166 K1.5 -->
<!-- zdroj: app:f9722722 src/ui/tree-stats-ui.ts exportTreeStatsCsv, src/tree-stats.ts statsCsv (BOM, středník, Neuvedeno jen bez hledání, Celkem) · src/ui/tree-stats-ui.ts export (popisný řádek desc, hlavička head, none, total, toast) · strings.ts treeStats.export.btn, what, waiting, nothing, head, none, total, desc, search, toast, phone.exportAria -->

<a id="A13.6"></a>
## A13.6 Domy

Téma **Domy** (skupina **Místa**, „Kdo žil ve kterém domě“) spočítá, kolik osob rozsahu mělo v domě stromu
([S10.1](S10-houses.md#S10.1)) narození, sňatek, sčítání, bydliště nebo úmrtí. Je jen ve stromu s čísly domů.

- **Seskupit:** **Po domech** (výchozí) nebo **Po obcích**.
  - **Po domech:** řádek je dům („Bělokamen čp. 16“) se sloupcem **Období** (roky zápisů domu, „1781–1923“, jeden
    rok, když začíná i končí v něm). Osoba se počítá u každého domu, kde má údaj; čísla jednoho domu spojená ručně se
    počítají spolu. Výchozí řazení **Podle období**, při shodě podle obce a čísla. Dlouhé jméno obce se zkrátí, číslo
    domu zůstane vidět při každé šířce okna.
  - **Po obcích:** řádek je obec s počtem jejích domů („4 domy“); osoba se u obce počítá jednou, i s údaji ve více
    domech obce. Výchozí řazení **Podle počtu**, jinak **Abecedně**.
- **Neuvedeno** jsou osoby rozsahu bez údaje v domě.
- **Pod tabulkou:** „12 domů · 5 s historií · 3 obce · 140 osob“ (po obcích „3 obce · 12 domů · 140 osob“) a na
  vlastním řádku „Nejdéle jedna rodina: Bělokamen čp. 16, 142 let“ a „Přiženění nebo přivdání: 3 z 5 domů
  s historií“. Dům s historií je dům nad prahem ([S10.1](S10-houses.md#S10.1)).
- **Cíl řádku:** **Dům ›** otevře stránku domu, **Domy obce ›** okno **Domy** na té obci ([S10.2](S10-houses.md#S10.2));
  dům v řádku „Nejdéle jedna rodina“ je odkaz na stránku domu. Zavření stránky nebo okna vrátí Statistiky. Zbytek
  řádku otevře osoby v Tabulce ([A13.4](#A13.4)).
- **Export CSV** ([A13.5](#A13.5)) má sloupce **Dům**, **Období**, **Počet**, **Podíl %**, po obcích **Obec**,
  **Domy**, **Počet**, **Podíl %**.
- **V Přehledu stromu:** **Zajímavosti** začínají blokem **Domy** s řádkem „Domy: 12, s historií 5 · nejdéle jedna
  rodina: Bělokamen čp. 16, 142 let“. Počet domů otevře okno **Domy**, „s historií“ okno **Domy** se zapnutým
  **Jen s historií**, dům jeho stránku; **Podrobně** otevře téma **Domy** nad celým stromem. Detail rodu má údaj
  **Domy** ([A4.1](A4-surnames-and-families.md#A4.1)). Strom bez čísel domů blok nemá.
- **Hranice:** strom, který není otevřený, cíle řádků ani odkazy na dům nemá. Zástupné osoby se nepočítají.
- **Ovládání:** okno **Statistiky** → **Domy**, volba **Seskupit**; v řádku → na cíl řádku, ← zpět na řádek,
  ↑ ↓ další řádky, Enter otevře. Cíl řádku není zastávkou klávesy Tab.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:597a5e13 src/tree-stats.ts houseRows (group house|town, summary houses/withHistory/towns, order period.from, rank, town: osoba jednou, houses), isValueTopic (houses po domech podle hodnoty), STATS_GROUPS places …houses (bez domů vynechané) · src/ui/tree-stats-ui.ts houseStatsSentencesHtml (ds-sum2, odkaz jen r.active), houseRowTargetHtml (Dům ›, Domy obce ›, tabindex -1), housePeriodText, openTreeStatsHouse (openHouse / showTownHouses s návratem OVERLAY_ID), klávesy → ← ↑ ↓ Enter, CSV head + extra Období / Domy · app:e80dd3bc houseRowLabelHtml (obec zkrácená, číslo vidět; dřív uříznuté při 1440 px) · app:6919edc8 (telefon: odkaz v textu) · app:9398ed69 src/ui/tree-overview.ts overviewHouses, overviewHousesLineHtml (houses, houses-history → onlyHistory, house), openHousesFromOverview (strom napřed otevřít), treeOverviewStatsLink topic houses · src/ui/houses-ui.ts showHousesWindow onlyHistory · strings.ts treeStats.topics.houses, desc.houses, opt.group, byHouse, byTown, note.houses, note.housesTowns, houseKey, empty.houses; houses.integration.statsSummary, statsTownSummary, statsLongest, statsMarriedIn, statsByHouse, statsByTown, statsTownHouses, colPeriod, townHouses, searchHouse; treeOverview.housesTitle, housesCount, housesHistory, housesLongest; houses.onlyHistory · CHANGELOG.cs.md 3.33.0 „Domy v celém stromu“ · dirigent:spec/145 T9 -->

<a id="A13.7"></a>
## A13.7 Doložení údajů

Téma **Doložení údajů** ve skupině **Strom** spočítá, kdo stojí za údaji osob v rozsahu: stejné úrovně a značky
jako u údajů v kartě osoby, na stránce osoby a ve výstupech ([S7.11](S7-reliability-and-verification.md#S7.11)).

- **Údaj:** **Všechny** (krátce **Vše**; jméno, narození, úmrtí a jejich události, ne pohlaví; sňatek,
  rozvod a události páru, každý pár jednou), nebo jen **Jméno**, **Narození**, **Úmrtí**, **Sňatek**; u každé volby
  počet údajů. Počítá se údaj s hodnotou; zástupné osoby ne.
- **Nad tabulkou** věta „Ze 120 údajů má pramen 84 (70 %), 12 potvrdil člověk.“ „Má pramen“ znamená, že údaj
  cituje pramen stromu.
- **Řádky** jsou úrovně se značkou a slovy legendy („potvrdil člověk“, „doloženo AI ze záznamu, dva čtenáři
  shodně“, …), sloupec **Kdo za údajem stojí**. Řádek „bez značky“ je slabší a poslední. Klik na řádek ukáže osoby
  té úrovně v Tabulce ([A13.4](#A13.4)).
- **Pod tabulkou** „Celkem 120 údajů · 45 osob · 2 otevřené rozpory“ a poznámka: „Úrovně a značky jsou stejné jako
  u údajů v kartě osoby, na stránce osoby a ve výstupech. Údaj: jméno, narození, křest, úmrtí, pohřeb, sňatek,
  rozvod, událost, povolání. Rozpor není úroveň; počítá se zvlášť.“
- **Žijící:** téma vynechá žijící, které výstupy chrání podle **Nastavení** ([S11.3](S11-protecting-living-people.md#S11.3)),
  i jejich páry; poznámka pak řekne „Žijící osoby nezapočteny: 3 · Iniciály + rok narození (jako ve výstupech)“.
  S **Plnými daty** počítá všechny. Okno, CSV ([A13.5](#A13.5)) i tabulka v knize
  ([S7.11.1](S7-reliability-and-verification.md#S7.11.1)) dávají stejná čísla.
- **Telefon:** řádek má jen značku, volba **Údaj** je bez počtů.
- **Hranice:** téma nemá hledání ani řazení. Strom bez údaje s hodnotou: „Nikdo ve stromu nemá údaj s hodnotou.“
- **Ovládání:** okno **Statistiky** → skupina **Strom** → **Doložení údajů**; volba **Údaj** nad tabulkou.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:e0d1cf56 src/tree-stats.ts STATS_GROUPS tree: reliability, reliabilityFactCounts, src/ui/tree-stats-ui.ts (rel: fact, sum, total, note; tools hidden; řádek do Tabulky; telefon jen pilulka) · app:464ff0e5 reliabilityScope (chránění podle Nastavení › výstupy, protectedLeft, rel.living), okno = CSV = kniha · src/reliability.ts reliabilityCounts · src/ui/fact-status.ts factMarkWords (CSV) · strings.ts treeStats.groups.tree, topics.reliability, rel.*, empty.reliability · dirigent:spec/167 §6 -->
