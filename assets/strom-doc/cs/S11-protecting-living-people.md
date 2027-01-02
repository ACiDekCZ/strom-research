<a id="S11"></a>
# S11 Ochrana žijících osob

Údaje žijících osob odcházejí ze stromu do souborů, na papír a ke sdílení. Aplikace i výzkum rozlišují dva druhy
výstupů. Výstup **ven** (soubor nebo papír, který jde z ruky, jinému člověku nebo jinému programu) vždy projde jednou
ochranou žijících: stejné pravidlo, kdo je žijící, stejné režimy ve stejném pořadí a stejný výchozí režim
z Nastavení. Výstup **pro sebe** (záloha, přenos, vlastní rodopisný program) nese plná data záměrně a řekne to větou.
Kapitola popisuje aplikaci Strom 3.36.0 a výzkum 1.41.0.

| Výstup | Druh | Kde |
|---|---|---|
| **Aplikace i s daty (HTML)**, **GEDCOM › Ke sdílení s ostatními**, **Tabulka osob (CSV)** | ven | [S11.4](#S11.4), [A7.7](A7-book-pages-and-export.md#A7.7), [S6.6](S6-tree-from-another-program.md#S6.6) |
| **Poslat rodině** a balíček změn | ven | [S11.4](#S11.4) |
| **Plakát** | ven | [S11.4](#S11.4) |
| tisk pohledu (Ctrl+P, tisk z prohlížeče) | ven | [S11.4](#S11.4) |
| **Kniha rodu**, **Propojené stránky** | ven | [A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5) |
| okno **Stránky rodu** a jeho tisk | ven | [S11.4](#S11.4) |
| **Stránka osoby**: okno, tisk, **Uložit jako HTML** | ven | [S11.4](#S11.4), [A7.6](A7-book-pages-and-export.md#A7.6) |
| **Uložit stránku domu** | ven | [S10.3.2](S10-houses.md#S10.3.2) |
| **Kontrola stromu**: **Tisk**, **Uložit HTML** | ven | [S11.4](#S11.4), [A5.1.5](A5-tree-check.md#A5.1.5) |
| **Statistiky**: **Export CSV** | ven | [S11.4](#S11.4), [A13.5](A13-tree-statistics.md#A13.5) |
| export Tabulky (CSV, XLSX), CSV seznamu | ven | [A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9) |
| **Darovat rodokmen** | ven | [A7.9.2](A7-book-pages-and-export.md#A7.9.2) |
| výzkum: `strom export gedcom --living` | ven | [S11.7](#S11.7) |
| výzkum: `strom export gedcom --person` | ven | [S11.8](#S11.8), [S11.8.1](#S11.8.1) |
| **Záloha dat (JSON)**, **Uložit do souboru**, **Zálohy** | pro sebe | [S11.5](#S11.5), [S6.5](S6-tree-from-another-program.md#S6.5) |
| **GEDCOM › Zpět do {program}**, GEDCOM pro výzkum | pro sebe | [S11.5](#S11.5), [S6.6](S6-tree-from-another-program.md#S6.6) |
| výzkum: `output/tree.ged`, `strom pack` | pro sebe | [S11.5](#S11.5) |

- **Hranice:** kanály uvnitř nejsou výstup a ochrana se jich netýká: most mezi aplikací a výzkumem, telefon v síti
  a agenti výzkumu.
- **Od aplikace 3.36.0** jdou všechny výstupy ven jednou ochranou se stejnými kroky, i tisk pohledu, tisk Kontroly
  stromu a CSV Statistik. S **Vynechat žijící** je soubor vynechá, kresba nechá prázdnou kartu, text je jmenuje jako
  **Skrýt jména** a pak vynechá, seznam jmen (stránka domu, CSV Statistik) je jmenuje jako **Skrýt jména**.

<!-- zdroj: dirigent:spec/151-soukromi-zijicich-ve-vystupech (Princip 1–4, Kde se to ukáže) · app:61f9b492, 11d35186, 47500acc, fe52bfb2, bda4fd2c, fbc447a0, 355a550d, 51223455, 0ad8f5e9 (ověřeno na 988b0f86) · src/privacy.ts applyOutputPrivacy · src/ui/privacy-block.ts privacyBlockHtml · strings.ts privacy.label · CHANGELOG.cs.md aplikace 3.33.0 „Ochrana žijících osob“ · research:ccfe4110, 8a0fed12 src/gedcom/privacy.ts, src/commands/output.ts · CHANGELOG.cs.md výzkumu 1.38.0 -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts OutputKind (print, treeHealth, statsCsv, sharePacket), OUTPUT_STEPS omit file/blank/textNames/names · 8a478dca src/ui/view-print-ui.ts · de24f68d src/ui/tree-health-dialog-ui.ts · d484e066 src/ui/tree-stats-ui.ts · dirigent:spec/166 K1.5 -->

<a id="S11.1"></a>
## S11.1 Kdo je žijící osoba

Pro všechny výstupy aplikace i výzkumu platí jedno pravidlo. Rozhoduje se v tomto pořadí:

1. Osoba označená ručně jako zemřelá (**Zemřel/a**) je zemřelá. Osoba, které se **Zemřel/a** ručně odškrtlo, je
   žijící.
2. Osoba se záznamem úmrtí je zemřelá: datum, místo, adresa, příčina nebo věk úmrtí, nebo pohřeb či kremace.
   Pohřeb nebo kremace bez data úmrtí tedy znamená zemřelou osobu.
3. Osoba bez jakéhokoli vodítka k roku narození je žijící (bezpečná volba).
4. Jinak je žijící, když od jejího nejpozdějšího možného roku narození uplynulo méně než 110 let.

- **Nejpozdější možný rok narození:**
  - každé datum se bere podle nejpozdějšího roku, který může znamenat: rozpětí podle konce, „po roce X“ nedává mez;
  - vlastní data a události osoby;
  - začátek svazku a jeho události (ohlášky, sčítání domácnosti): nejméně 14 let před nimi. Konec svazku (podaný
    rozvod, prohlášení za neplatný) se nepočítá;
  - děti: rodič je nejméně o 12 let starší než dítě, přes všechny generace.
- **Výzkum** soudí totéž podle plného souboru GEDCOM celého stromu: úmrtí je každý řádek `DEAT`, `BURI` nebo `CREM`;
  vodítka jsou datované údaje osoby (kromě `CHAN` a vlastních značek `_`), údaje rodiny `FAM` (kromě `DIV`, `DIVF`,
  `ANUL`) a děti. Ruční **Zemřel/a** bez data a místa úmrtí zapíše soubor GEDCOM aplikace jako `1 DEAT Y`; ručně
  odškrtnuté **Zemřel/a** soubor nenese. Aplikace a výzkum mají společnou tabulku případů v testech; projde
  i souborem GEDCOM aplikace a zpět se stejným výsledkem.
- **Import souboru GEDCOM:** holé `DEAT`, holé `BURI` i `BURI Y` znamenají zemřelou osobu, i bez data.
- **Hranice:**
  - značka † u osoby ve stromu byla do aplikace 3.35.0 jiné pravidlo (domněle zemřelá po 120 letech) a ochranu
    neřídila. **Od aplikace 3.36.0** kreslí † karty i Časová osa podle tohoto pravidla (110 let): kdo není žijící,
    má †; zástupná osoba ne. Úmrtí potomka samo předka za zemřelého neoznačí;
  - výzkum pro řízení vlastní práce (žijící se nezkoumají) má své pravidlo se 100 lety; pro výstupy neplatí;
  - zástupná osoba se mezi žijící nepočítá.
- **Ovládání:** zaškrtávátko **Zemřel/a** v úpravě osoby; při přidání příbuzného se zaškrtne samo, když se vyplní
  datum nebo místo úmrtí. Nápověda bloku ochrany pravidlo shrne a vede sem.
- **Platí od:** aplikace 1.2.0 (dřív jako [A7.1](A7-book-pages-and-export.md#A7.1)); pohřeb a kremace jako úmrtí,
  rozpětí dat podle konce a výzkum: aplikace 3.33.0, výzkum 1.38.0; † podle tohoto pravidla aplikace 3.36.0
- **Od aplikace 3.40.0:** výstup výřezu (jeden rod, **Rodokmen osoby**, větev) posuzuje, kdo žije, podle celého
  stromu, ze kterého je, stejně jako export výzkumu: nejpozdější možný rok narození dávají i potomci mimo výřez.
  Značka ochrany v souboru GEDCOM počítá tytéž žijící.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson (isDeceased true/false, hasDeathRecord, bez meze = žijící, ASSUMED_MAX_AGE 110), inferBirthUpperBounds (latestYearOf, UNION_END_EVENTS, MIN_MARRIAGE_AGE 14, MIN_PARENT_AGE 12, fixpoint), countLivingPersons (bez isPlaceholder), presumedDeceasedSet · src/ui/person-modal.ts:2118 (deceasedToggled → isDeceased) · src/ged-exporter.ts:1892 (isDeceased true) · app:f7c4aabd src/__tests__/living-rule-cases.test.ts (ruční Zemřel/a → DEAT Y a zpět; holé DEAT, holé BURI, BURI Y → zemřelá) · src/ged-exporter.ts writePerson (1 DEAT Y), src/ged-parser.ts case 'DEAT' (deceased) na app:c10e7295 · strings.ts privacy.who, person.deceased · research:ccfe4110 src/gedcom/privacy.ts ASSUMED_MAX_AGE, MIN_PARENT_AGE, MIN_MARRIAGE_AGE, latestYear, OWN_FACT, ENDS, livingOf · src/core/review.ts livingBorn, DEATH_AFTER_YEARS (beze změny) · test/fixtures/living-rule-cases.json (obě repa) -->
<!-- zdroj: 3.36.0: app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let s mezemi narození stromu; ne zástupné; T35 úmrtí potomka předka neoznačí), src/timeline.ts · dirigent:spec/166 K2.8, C10 -->

<a id="S11.2"></a>
## S11.2 Režimy ochrany

Každý výstup ven nabízí stejné režimy ve stejném pořadí.

| Režim | Jméno žijící osoby | Co zůstane |
|---|---|---|
| **Plná data** | beze změny | vše |
| **Iniciály + rok narození** | iniciály jména a příjmení; příjmení po sňatku jen iniciála | rok narození |
| **Jen příjmení** | „Žijící osoba“ a příjmení | – |
| **Skrýt jména** | „Žijící osoba“ bez příjmení | – |
| **Vynechat žijící** | žijící ve výstupu nejsou | – |

- **Co režim kromě Plných dat žijícím odebere:** data, místa, adresy, věky a příčinu; poznámky, vyprávění, fotku
  i originál portrétu; události, citace, varianty jména, tituly, příjmení po sňatku, otevřenou otázku, e-maily,
  REFN, údaje výzkumu a údaj o přidání a změně.
- **Páry:** svazek, ve kterém je žijící aspoň jeden partner, ztratí data, místo, adresu, věky, poznámku, svědky,
  vyprávění, citace, události a fotku svazku. Iniciály ponechají rok začátku svazku.
  - **Od aplikace 3.36.0:** svazek dvou chráněných žijících partnerů nemá rok ani u Iniciál. Se zemřelým nebo plně
    ukázaným partnerem rok zůstane. Platí ve všech výstupech; výzkum stejně od 1.41.0 ([S11.7](#S11.7)).
- **Od aplikace 3.36.0 – kmotři a svědci:** kmotr nebo svědek události, který odkazuje na chráněnou žijící osobu,
  si ve výstupu ponechá roli a odkaz na ni, ale ne jméno a poznámku zapsané z matriky (JSON, HTML, **Poslat
  rodině**, dárek, GEDCOM). S **Vynechat žijící** z události zmizí celý, GEDCOM ho nejmenuje ani jako svědka.
- **Od aplikace 3.39.0 – seznamy osob:** poznámka chráněné žijící osoby v seznamu s upozorněním
  ([A11.11.1](A11-lists-of-people.md#A11.11.1)) se ve výstupu vynechá jako její vlastní poznámky (HTML, **Poslat
  rodině**, rodinné stránky, export, dárek). Poznámka seznamu jmenuje chráněnou žijící osobu (jménem i P-číslem)
  jen tak, jak ji výstup ukazuje. Výstup bez poznámek vynechá i poznámky seznamů. Dárek vynechá chráněné žijící ze
  seznamů úplně a poznámku, která některou jmenuje, skryje ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
- **Zemřelí:** zůstávají celí ve všech výstupech a při každém režimu, i s prameny, citacemi a přílohami. Pramen,
  který cituje jen žijící osoba, vypadne; přílohy žijících a jejich svazků vypadnou.
- **Žijící v textech zemřelých (aplikace novější než 3.41.0):** celé jméno chráněné žijící osoby (i skloňované), její
  přezdívka a číslo ve výzkumu se v poznámkách, vyprávěních, událostech, svědcích a pramenech zemřelých píšou jako
  ochrana („J. H.“). Samotné křestní jméno nebo příjmení a jméno zemřelého jmenovce zůstanou. Strom v aplikaci a Plná
  data se nemění; vrátí-li se sdílený soubor do stromu, zkrácený text nepřepíše původní.
- **Dál:** historie sloučení se do chráněného výstupu nedává; dům, kde žili lidé posledních zhruba 100 let, ztratí
  název ([S10.3.2](S10-houses.md#S10.3.2)).
- **Hranice:** u prvních čtyř režimů zůstává struktura vždy: osoby, vztahy a pohlaví. Text vyprávění se do aplikace
  3.41.0 nepřepisuje, v novější jen jména chráněných žijících (výše): vyprávění žijící osoby vypadne s jejími údaji,
  vyprávění o domě řídí přepínač výstupu ([S10.14.2](S10-houses.md#S10.14.2)).
- **Vynechat žijící** (od aplikace 3.35.0) odebere žijící celé, i ze struktury. Věta režimu: „Žijící ve výstupu
  nejsou: soubor je vynechá, kresba nechá prázdnou kartu bez textu, text se o nich nezmíní.“
  - **Soubor** (GEDCOM, JSON, HTML, **Poslat rodině**): žijící osoba v něm není a nic na ni neukazuje. Pár dvou
    zemřelých zůstane celý. Když ve svazku žijícího partnera zůstaly děti, stojí místo partnera zástupná osoba
    „?“; zástupná osoba, která už u nikoho nestojí, vypadne;
  - **kresba** (plakát, vějíř a ostatní pohledy na plakátu): žijící osoba zůstane jako prázdná karta bez textu, aby
    kresba nepřišla o tvar. Patička plakátu nejmenuje ústřední osobu, když je žijící;
  - **text** (kniha rodu, propojené stránky a okno Stránky rodu, stránka osoby, stránka domu): o žijících se
    nepíše; vypadnou i jako kmotři a svědci;
  - **tabulka** (export Tabulky a CSV seznamu): žijící osoba nemá řádek.
- **Počet pod volbami** (od aplikace 3.35.0): řádek „Ve výstupu jsou 3 žijící osoby: iniciály + rok narození“, při
  Vynechat žijící „Vynechány 3 žijící osoby“. Mění se s volbou.
- **Ovládání:** blok **Ochrana žijících osob** v dialogu výstupu: nadpis, odkud je režim ([S11.3](#S11.3)),
  nápověda **?** (vede do této kapitoly S11, stejně jako nápověda řádku v Nastavení), volby a věta režimu
  s „Zemřelí zůstávají celí, i s prameny.“ Na telefonu mají volby krátké
  názvy (**Plná data**, **Iniciály**, **Jen příjmení**, **Bez jmen**, **Bez žijících**).
- **Platí od:** aplikace 1.2.0 (dřív jako [A7.2](A7-book-pages-and-export.md#A7.2)); jednotné názvy, pořadí
  a prameny zemřelých ve všech výstupech aplikace 3.33.0; **Vynechat žijící** a počet pod volbami aplikace 3.35.0
- **Od aplikace 3.36.0 – texty výzkumu:** chráněný soubor (**Aplikace i s daty (HTML)**, JSON rozsahu,
  **Poslat rodině**, dar, stopa výzkumu v GEDCOM [A7.9.7](A7-book-pages-and-export.md#A7.9.7)) nese hypotézy
  výzkumu zemřelých. Jejich texty (název, poznámka, verze, rozhodnutí) neřeknou o chráněné žijící osobě víc než
  zbytek souboru:
  - celé jméno (v kterémkoli pořadí a tvaru, i bez diakritiky) má podobu ze souboru: iniciály, „Žijící osoba“
    s příjmením nebo bez; osoba, kterou soubor nemá, „žijící osoba (vynechána)“;
  - číslo výzkumu (P…) osoby, která ho v souboru nemá, zmizí z napojení i z vazeb verzí; v textu stojí místo něj
    jméno ze souboru, u vynechané osoby „…“;
  - samotné křestní jméno nebo příjmení se nahradí „…“, ledaže ho nese i osoba, kterou soubor jmenuje beze změny;
  - u výřezu (**Rodokmen osoby**, dar, větev) platí totéž pro žijící celého stromu mimo výřez; jména zemřelých
    mimo výřez zůstanou;
  - **Hranice:** tvary jmen se poznávají přibližně (běžné koncovky cs, pl, de, en); slovo jména na začátku věty se
    bere jako jméno. S **Plnými daty** se texty nemění.
  - **Od výzkumu 1.41.0** platí totéž pro stopu výzkumu v `strom export gedcom --person … --extended`
    ([S11.8.1](#S11.8.1)): otázky a verze hypotéz.
  - **Od aplikace 3.37.0** platí totéž pro rozpory výzkumu zemřelých: název, tvrzení, rozhodnutí, důvod a jméno
    zařízení ([R5.6.7](R5-conflicts.md#R5.6.7)); čísla chráněných osob z rozporu zmizí. Týká se i aplikace Dárku.

- **Od aplikace 3.40.0:** rámeček na obrázku, který jmenuje chráněnou žijící osobu, ve výstupu s ochranou žijících
  na osobu neodkazuje; s **Vynechat žijící** a u osoby mimo výřez výstup rámeček i návrh rámečku vynechá celý.
- **Od aplikace 3.44.0:** celé jméno chráněné žijící osoby se zkrátí i v místech, adresách a názvech domů,
  a v poznámkách, ve věku a v datu zapsaném slovy. Skutečná data zůstávají. Když se sdílený soubor vrátí, nezměněné
  místo i text mají ve stromu zase původní podobu ([A8.5.3](A8-merging-trees.md#A8.5.3)).

<!-- zdroj 3.44.0: app:2d3e948da, be8e97bfc · tester B078 -->
<!-- zdroj 3.40.0: app:7e1a49d3 src/privacy.ts protectPhotoRegions (regions personId/suggestPersonId; omit a řez vynechá rámeček) · 9b0790db src/output-privacy.ts cutLivingIds, protectForOutput s whole, značka soukromí GEDCOMu · CHANGELOG.cs.md 3.40.0 „Drobné opravy“ -->
<!-- zdroj 3.39.0: app:c4cc991c src/privacy.ts, src/output-privacy.ts (personNotes jako vlastní poznámky osoby ve všech výstupech; poznámka upozornění jmenuje žijící jako výstup; bez poznámek i poznámky seznamů) · src/gift-alerts.ts · dirigent:spec/189 K1.6 -->
<!-- zdroj: app:61f9b492 src/privacy.ts PRIVACY_ORDER, privacyModeLabel, stripDetails, stripPartnershipDetails, applyLivingPrivacy (merges, house name, keepDeceasedSources) · fe52bfb2 applyOutputPrivacy (keepDeceasedSources: true všude) · src/ui/privacy-block.ts privacyBlockHtml, privacyDescText · strings.ts privacy.label, modeFull, modeInitials, modeMinimal, modeAnonymous, short, desc.*, deceasedStay, livingPerson · app:24f94c3e nápověda bloku a řádku Nastavení → S11 · dirigent:spec/151 K1.2, K1.4, Mimo rozsah (vyprávění) -->
<!-- zdroj: 3.36.0: app:a9d624e0 src/privacy.ts stripPartnershipDetails (Iniciály: rok jen bez dvou chráněných žijících) · aaafe612 src/privacy.ts (účastník odkázaný na chráněnou žijící osobu: role a odkaz, bez jména a poznámky z matriky; omit → účastník pryč), src/ged-exporter.ts _WITN · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.1, B3 -->
<!-- zdroj: app:a85c48b3 src/privacy.ts PRIVACY_ORDER (omit páté), textPrivacyMode, omitLivingPersons (pár zemřelých celý, „?“ místo žijícího partnera s dětmi, osiřelá zástupná vypadne), omitLivingForText (i kmotři a svědci), applyOutputPrivacy omitAsBlank (kresba: prázdná karta) · src/ui/privacy-block.ts privacyCountText (omit → outputOmitted, jinak outputCount) · src/ui/table-view/table-privacy.ts (omit bez řádku) · src/family-pages-html.ts:216, src/book.ts:237, src/person-page.ts:575, src/house-page.ts:389 omitLiving · strings.ts privacy.modeOmit, short.omit, desc.omit, outputCount, outputOmitted · CHANGELOG.cs.md 3.35.0 „Vynechat žijící“ · dirigent:spec/151 P2 -->
<!-- zdroj: app:93007c71 src/privacy.ts applyOutputPrivacy (mode ≠ full → protectResearchRefs, whole → cutOutside), cutOutside · src/gift-research-trace.ts protectResearchRefs (čísla z joins, join, island.hypos, links/inTree verzí; scrubTexts hypotéz), livingNames (celé jméno → shownName v souboru / omitted, P… → jméno nebo „…“, slovo samo → „…“ jen bez nositele v souboru, NAME_ENDINGS, capitalized, deceased mimo výřez zůstanou) · src/gift-tree.ts giftProtectedData · src/export.ts:431 (share.whole) · strings.ts giftTree.trace.omitted · dirigent:prace/1203-app-163-vyrez-opravy, 1203-app-163-texty-zijicich, 1203-app-163-zijici-mimo-vyrez, 1203-app-163-nositele-jmen · dirigent:spec/163 K1.4 · app:b09c4c6e, 75439ba2 -->

<a id="S11.3"></a>
## S11.3 Výchozí ochrana z Nastavení

Výchozí režim všech výstupů ven je jeden: **Nastavení › Data a soukromí › Ochrana žijících ve výstupech**, výchozí
**Iniciály + rok narození**. Volba v dialogu platí pro ten jeden výstup. Od aplikace 3.35.0 jde jako výchozí
zvolit i **Vynechat žijící**.

- **Předvyplní ho** export (HTML, GEDCOM ke sdílení, CSV), **Poslat rodině**, plakát, export Tabulky, uložení
  stránky domu a dárek. Blok pak u nadpisu napíše „výchozí z Nastavení“ s odkazem do Nastavení; po ruční změně to
  zmizí.
- **Pro každý strom si volbu pamatují** kniha rodu a propojené stránky (společně) a stránka osoby. Když strom volbu
  ještě nemá, vezmou výchozí z Nastavení. Zapamatovaná volba má u nadpisu „naposledy pro tento strom“.
- **Okno Stránky rodu** začne volbou knihy a stránek stromu, jinak výchozí z Nastavení. Změna v okně platí jen pro
  okno a zpět se nezapisuje.
- **Plakát** vezme výchozí z Nastavení při prvním otevření a dál drží poslední volbu, dokud je stránka otevřená
  (do aplikace 3.35.0; dál viz paměť níže).
- **Dárek:** **Ostatní žijící** začnou výchozím z Nastavení („výchozí z Nastavení“). Volbu si dárek pamatuje u osoby
  nebo páru na tomto zařízení; „naposledy pro tento strom“ napíše, jen když volbu pro tyto obdarované už má, ne
  napoprvé ([A7.9](A7-book-pages-and-export.md#A7.9)).
- **Od aplikace 3.36.0 – paměť volby:** stejně si volbu pro každý strom pamatují čtyři skupiny výstupů, každá zvlášť:
  kniha rodu s propojenými stránkami (i začátek okna **Stránky rodu**), stránka osoby, plakát s tiskem pohledu
  a dárek (začátek **Ostatní žijící** u nových obdarovaných; paměť u osoby nebo páru zůstává).
  - zapamatuje se režim, se kterým výstup odešel; když to byl režim z Nastavení, nezapamatuje se nic a výstup jde
    příště zase podle Nastavení;
  - zapamatovaný mírnější režim platí, dokud se Nastavení nezmění. Přísnější režim nastavený v Nastavení po volbě
    vyhraje;
  - plakát si volbu pamatuje pro strom hned při volbě, i po zavření stránky;
  - kniha, stránky a stránka osoby si volbu pamatují, jen když ve výstupu jsou žijící. Iniciály, které zapsala
    stránka osoby z aplikace 3.35.0 bez volby, přísnější Nastavení nepřebijí;
  - ostatní výstupy (HTML, **Poslat rodině**, GEDCOM, CSV, export Tabulky, stránka domu, Statistiky, Kontrola
    stromu) začnou vždy výchozím z Nastavení.
- **Bez žijících:** když ve výstupu žijící osoba není, blok je sbalený do věty „Ve výstupu nejsou žijící osoby.“
  a výstup jde s plnými daty. Stránka osoby bez žijících začne Plnými daty.
- **Hranice:** zálohy a přenos zůstávají plné, Nastavení je neřídí ([S11.5](#S11.5)). Poloha domů má vlastní volbu
  **Poloha domů ve výstupech** ([S10.3.4](S10-houses.md#S10.3.4)).
- **Ovládání:** **Nastavení › Data a soukromí › Ochrana žijících ve výstupech**; odkaz „Nastavení“ v bloku ochrany.
- **Platí od:** aplikace 3.33.0; výchozí podle výstupu dřív v [A7.2.1](A7-book-pages-and-export.md#A7.2.1)

<!-- zdroj: 3.36.0: app:8073b997 src/output-privacy-default.ts (GROUP book/familyPages, personPage, poster/print, gift; outputPrivacyKey strom.outputPrivacy.{treeId}; rememberOutputPrivacy jen režim mimo Nastavení; defaultOutputPrivacy; ostatní výstupy z Nastavení) · src/output-privacy.ts rememberedOutputPrivacy (stricterThan, settings beze změny, IMPLICIT_DEFAULT bez chosen), outputPrivacyEntry · 61e88f95 src/person-page.ts (bez žijících nic, chosen) · dirigent:spec/166 K1.4, K1.5, C9 -->
<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy (výchozí initials), index.html output-privacy-setting · src/ui/privacy-block.ts originHtml (settings | tree), noLiving · strings.ts privacy.settingTitle, settingDesc, originSettings, originSettingsLink, originTree, noLiving · src/ui/encryption-ui.ts exportPresetPrivacy, exportPrivacyTouched · bda4fd2c src/ui/share-ui.ts, src/ui/export-image-ui.ts posterPrivacyChoice, src/ui/gift-tree-ui.ts (originTree) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, others = Nastavení → settings, jinak nic) · 355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), src/ui/family-pages-ui.ts windowPagesPrivacyPreset, src/ui/person-page-ui.ts:718, src/person-page.ts personPageExportPrivacy · 51223455 src/ui/house-page-ui.ts:578 · fbc447a0 src/ui/table-view/table-ui.ts showTableExport -->

<a id="S11.4"></a>
## S11.4 Výstupy ven

Každý výstup ven má blok **Ochrana žijících osob** ([S11.2](#S11.2)) s výchozím režimem podle [S11.3](#S11.3).
Podrobnosti dialogů jsou u výstupů; tady jen to, co je u kterého jinak.

- **Export:** **Aplikace i s daty (HTML)**, i **Exportovat jako aplikaci** pro všechny stromy, **GEDCOM › Ke sdílení
  s ostatními** a **Tabulka osob (CSV)**. Žijící se počítají v rozsahu exportu (celý strom, pohled, seznam,
  rodokmen osoby). Ruční volba zůstane i po přepnutí formátu ([A7.7](A7-book-pages-and-export.md#A7.7),
  [S6.6](S6-tree-from-another-program.md#S6.6)).
- **Poslat rodině:** výchozí z Nastavení při každém otevření; žijící se počítají v rozsahu (celý strom, větev,
  osoba). Soubor se změnami volbu nemá: jde se stejnou ochranou jako sdílení, ke kterému patří ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
  - **Od aplikace 3.38.0:** sdílení, jehož ochrana není známá (sdílení ze starší verze), jde jen celé; výchozí
    z Nastavení se za ochranu sdílení nedosazuje. Osoby přidané vlastníkem od sdílení jdou v souboru se změnami
    chráněné stejně jako ve sdílení, nikdy celé. **Poslat zpět** u příbuzného ochranu nevolí: žijící, které sdílení
    chránilo, zůstávají chránění, osoby přidané příbuzným jdou celé ([A7.10.3](A7-book-pages-and-export.md#A7.10.3)).
- **Plakát:** dialog **Export jako plakát** (SVG, PNG, Tisk / PDF). Žijící se počítají mezi osobami plakátu.
  Značka † a barvy linií jdou z chráněných dat: † mají jen osoby, které pravidlo [S11.1](#S11.1) má za zemřelé.
- **Kniha rodu** a **Propojené stránky:** žijící se počítají v celém stromu. Obálka chráněné knihy řekne „Údaje
  žijících osob jsou zkrácené.“; s Plnými daty stránky upozorní, že ponesou údaje žijících
  ([A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5)).
  - **Od aplikace 3.35.0** s **Vynechat žijící**: obálka řekne „Žijící osoby jsou vynechané.“ Kniha, jejíž výchozí
    osoba je žijící, má v názvu jen „Předci“, „Potomci“ nebo „Rodokmen“, bez jména. Výběr jen se žijícími osobami
    nemá co ukázat („Ve výběru jsou jen žijící osoby a volba „Vynechat žijící“ je vynechává: nezbývá nic
    k zobrazení.“).
- **Okno Stránky rodu:** volba v liště okna **Ochrana: {režim} ▾** (na telefonu první položka **⋯**), jen když jsou
  v okně žijící. Okno i jeho tisk ukazují stránky podle ní.
- **Stránka osoby:** okno má v liště tutéž volbu před **Tisk**; okno i tisk se řídí jí („Okno i tisk z okna podle
  této volby. Předvyplněno z uložení stránky osoby.“). **Uložit jako HTML** má blok za názvem souboru a pod ním
  řádek, koho se týká („Týká se jen žijících: …“) ([A7.6](A7-book-pages-and-export.md#A7.6)).
  - **Od aplikace 3.35.0:** stránka žijící osoby s **Vynechat žijící** nemá co ukázat a soubor se neuloží
    („Volba „Vynechat žijící“ tuto osobu vynechává: stránka nemá co ukázat a soubor se neukládá.“).
- **Tisk** z okna Stránky rodu a ze stránky osoby má pod chráněnými stránkami patičku „… · chráněno: {režim} ·
  strana N“, jen když jsou na nich žijící.
- **Uložit stránku domu:** jména žijících a lidí posledních zhruba 100 let podle režimu
  ([S10.3.2](S10-houses.md#S10.3.2)).
- **Export Tabulky** (CSV, XLSX) a **CSV seznamu:** řádek žijící osoby zůstane; má jméno podle režimu, rok narození
  jen u Iniciál a sloupce **#** a **Hotovo**, ostatní sloupce jsou prázdné („Žijící: jméno podle ochrany, ostatní
  sloupce prázdné.“). Chráněné XLSX nemá barvy ani komentáře nálezů. Tabulka na obrazovce se nemění
  ([A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9)).
- **Darovat rodokmen:** stejné názvy a pořadí režimů pro **Ostatní žijící**; domácnost obdarovaného a výjimky jsou
  plně ([A7.9.2](A7-book-pages-and-export.md#A7.9.2)). Od aplikace 3.35.0 s **Vynechat žijící** balíček nese
  jen žijící ukázané plně; ostatní žijící v něm nejsou a souhrn je nepočítá ani mezi osobami (krátce
  „vynechaní“).
- **Chráněný soubor** (HTML, JSON, GEDCOM) nese značku, kolik žijících chrání ([S11.6](#S11.6)).
- **Uložit stránku domu** s **Vynechat žijící** (od aplikace 3.35.0): žijící na stránce nejsou a nepočítají se.
- **Od aplikace 3.36.0:**
  - **Poslat rodině › Jen změny od posledního sdílení:** balíček změn nese i domy, úpravy rodů a seznamy osob
    (přidané, změněné, odebrané); starší aplikace příjemce je přejde. Náhled je počítá („2 domy“, „1 úprava rodů“,
    „1 seznam osob“). Balíček jde stejnými kroky ochrany jako první soubor a nenese víc než on; polohu domu skrytou
    ručně nenese nikdy, ani s Plnými daty;
  - **seznamy osob** v chráněném souboru (HTML, JSON, **Poslat rodině**, dárek) jmenují žijící v názvu
    a v osobě pravidla jako soubor;
  - **tisk pohledu:** když strom má žijící a režim tisku není Plná data, Ctrl+P (na Macu ⌘P) netiskne obrazovku.
    Ve stromu, vějíři, časové ose a ostatních pohledech kromě mapy a Tabulky otevře dialog plakátu (režim zvolený
    pro plakát a tisk ve stromu, jinak z Nastavení); v okně stránky osoby spustí její chráněný tisk; v mapě
    a Tabulce řekne „Žijící osoby jsou v tisku chráněné: toto zobrazení se s nimi netiskne. Strom, vějíř a časová
    osa se tisknou přes Export plakátu › Tisk / PDF.“ Tisk z nabídky prohlížeče vytiskne místo pohledu jen tuto
    větu (u pohledů s plakátem „Žijící osoby jsou v tisku chráněné: toto zobrazení se tiskne přes Export plakátu ›
    Tisk / PDF.“). Bez žijících a s Plnými daty se tisk nemění;
  - **Kontrola stromu:** **Tisk** vytiskne tentýž chráněný dokument jako **Uložit HTML**, nikdy okno s plnými jmény.
    Okno má řádek „Tisk a uložení HTML: Ve výstupu jsou 3 žijící osoby: Iniciály + rok narození · výchozí
    z Nastavení“. Žijící jsou jmenovaní podle režimu z Nastavení; řádky zprávy jdou z chráněného stromu
    ([A5.1.5](A5-tree-check.md#A5.1.5));
  - **Statistiky › Export CSV:** počítá rozsah bez chráněných žijících při každém režimu kromě Plných dat; osobu
    rozsahu jmenuje podle režimu. Pod popisem je řádek „Žijící osoby nezapočteny: 3 · Iniciály + rok narození ·
    výchozí z Nastavení“. Režim je vždy z Nastavení; okno Statistik dál počítá všechny
    ([A13.5](A13-tree-statistics.md#A13.5));
  - **export Tabulky:** sloupce výzkumu se čtou z chráněných dat; texty čekání, práce agenta, fronty a rozporů
    jmenují žijící jako soubor ([A6.7.14](A6-views.md#A6.7.14));
  - **kniha rodu, stránky a stránka osoby:** název knihy **Rodokmen osoby**, jejíž osoba je chráněná žijící, jde
    z chráněného stromu („Rodokmen: “ se jménem podle režimu); texty hypotéz výzkumu (název, poznámka) jmenují
    žijící jako výstup, kromě Plných dat ([S11.2](#S11.2));
  - **stránky rodu vybraných osob** (seznam, výběr, rodina): když je mezi nimi chráněná žijící osoba, úvod řekne
    „Stránky žijících osob nejsou součástí.“ a tyto osoby stránku nemají.
- **Od aplikace 3.37.0:** chráněná žijící osoba a pár s ní nemají značku spolehlivosti; výstup, který žijící chrání
  (export HTML, JSON a GEDCOM, stránky, stránka osoby, **Poslat rodině**, Dárek), u nich vynechá stavy, původ,
  potvrzení, ověření a importy údajů. Téma **Doložení údajů** ve Statistikách je počítá jako výstupy: bez chráněných
  žijících podle Nastavení ([S7.11.2](S7-reliability-and-verification.md#S7.11.2),
  [A13.7](A13-tree-statistics.md#A13.7)).
- **Hranice:** bez žijících ve výstupu jde všechno s plnými daty a značky není.
- **Platí od:** aplikace 3.33.0; **Vynechat žijící** aplikace 3.35.0; balíček změn s domy a seznamy, tisk pohledu,
  Kontrola stromu, CSV Statistik, export Tabulky a texty knihy aplikace 3.36.0
- **Od aplikace 3.38.0:** ochrana sdílení platí i pro to, co se vrátí. V odpovědi na **Poslat rodině** jsou žijící
  osoby stromu chráněné, když je chránilo sdílení: nepřepíší ve stromu jména ani data. Co příbuzný u chráněných
  žijících změnil, v balíčku změn není; balíček nese jen u koho a které údaje, bez hodnot, a náhled i průvodce to
  ukážou jako nepřevzaté ([A8.5.2](A8-merging-trees.md#A8.5.2)). Totéž platí pro domy, které sdílení chránilo
  s jejich žijícími obyvateli: jejich změny se nepřevezmou a náhled i průvodce je jmenují. Když ochrana sdílení známá
  není (sdílení ze starší verze), jména z iniciál a zkrácená data osob, které v odpovědi vypadají jako chráněné,
  nepřepíšou údaje stromu.

<!-- zdroj 3.38.0: app:24a07080 src/share-owner.ts listShareChoices (privacyUnknown → jen celý), ownerChangePreview (addedWhole false), relativeBackPacket · src/ui/share-ui.ts renderSharePrivacyBlock (samePrivacyAs, backKeep jen při privacy ≠ full), submitShareDialog keepFull addedSinceShare · src/share.ts looksProtected · strings.ts share.samePrivacyAs, backKeep (samePrivacy a privacyUnknown odstraněny) · dirigent:spec/179 K1.2, K3.1, K5.2, K5.3 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds · 7aeea9b2, 51dce35c src/share-diff.ts heldBack · strings.ts shareDiff.sectionHeldBack, heldBackNote · dirigent:prace/1210-app-ux-opravy C8, C9 -->
<!-- zdroj: app:11d35186, fe52bfb2 src/ui/encryption-ui.ts exportPresetPrivacy, exportLivingCount, src/ui/import-export.ts:589 (applyLivingPrivacy, privacyMarkFor) · bda4fd2c src/ui/share-ui.ts (getBaselinePrivacy ?? Nastavení), strings.ts share.samePrivacy, share.privacyUnknown, share.scopeChanges · src/ui/export-image-ui.ts posterPrivacyMode, :475 (deceased = !living) · 355a550d src/ui/book-ui.ts, strings.ts book.coverProtected, familyPages.privacyWarn · src/ui/family-pages-ui.ts winPrivacy, windowSetLiving · src/ui/person-page-ui.ts pv-compact, strings.ts privacy.compactPrefix, windowLine, personPage.privacyWho · 0ad8f5e9 src/ui/privacy-block.ts windowPrintFooterCss, privacy.printProtected, printPage · 51223455 src/ui/house-page-ui.ts · fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null), table-ui.ts exportPersonListCsv, strings.ts table.exportPrivacyWhat, exportListTitle · src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel) -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts protectForOutput, OUTPUT_STEPS (sharePacket jako share, shared: ručně skrytá poloha domu nikdy; treeHealth z chráněného stromu) · 1e30adb1 src/share-diff.ts (domy, úpravy rodů, seznamy osob; nepovinná pole), src/output-privacy.ts protectTreeLists, strings.ts share.packet houses, lineageFixes, personLists · 8a478dca src/ui/view-print-ui.ts (isPrintShortcut, isPosterView: ne map a table, viewPrintProtected mode ≠ full a žijící, person-page-modal → printPersonPage, beforeprint print-living-note), strings.ts poster.printLiving, printLivingOther · de24f68d src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode), src/ui/tree-health-dialog-ui.ts healthPrivacyLineHtml, strings.ts health.outputsLine · d484e066 src/ui/tree-stats-ui.ts exportTreeStatsCsv (statsExport, SettingsManager.getOutputPrivacy), strings.ts treeStats.export.livingLeftOut · a7493cf5 src/ui/table-view/table-privacy.ts (sloupce výzkumu z chráněných dat) · 4f704057 src/book.ts bookTitlePage (titleData = chráněný strom), src/person-page.ts, src/family-pages.ts (protectResearchRefs) · dd03f315 strings.ts familyPages.selLivingNote · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.2, K1.3, K1.5, K1.6, C3, C7, C8 -->
<!-- zdroj: app:a85c48b3 strings.ts book.coverOmitted, titleAncestorsOnly, titleDescendantsOnly, titleGiftOnly, omitNothing, personPage.omitLeft, giftTree.statShort.omit · src/book.ts:222 (žijící výchozí osoba: název bez jména), :237, :314 · src/person-page.ts:575 · src/gift-guide.ts:229 (omit: jen domácnost a výjimky, omitted) · src/house-page.ts:389 omitLiving · src/settings.ts:816 (omit jako výchozí) -->

<a id="S11.5"></a>
## S11.5 Výstupy pro sebe

Výstupy pro zálohu a přenos nesou plná data všech osob, i žijících. Když strom žijící má, řeknou to větou:
„Obsahuje všechny údaje žijících osob – pro vlastní zálohu nebo přenos, ne ke sdílení.“

- **Záloha dat (JSON)** a **Exportovat všechny stromy › Exportovat jako JSON:** začnou **Plnými daty** bez původu
  a s větou; blok jde změnit. Chráněná záloha nese značku ([S11.6](#S11.6)).
- **Zálohy** (okno **Historie záloh**): věta pod oknem, když má strom žijící
  ([S6.5](S6-tree-from-another-program.md#S6.5)).
- **GEDCOM › Zpět do {program}:** bez bloku ochrany; místo něj věta a počet: „Soubor obsahuje údaje N žijících osob.
  Patří jen do vlastního programu.“ ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **GEDCOM pro výzkum:** **Poslat úpravy do výzkumu › Exportovat GEDCOM** má větu v potvrzení.
- **Uložit do souboru** (rychlé uložení, Ctrl+S) se nemění: plný JSON bez bloku a bez věty
  ([S8.1](S8-where-the-data-are.md#S8.1)).
- **Výzkum:** `strom export gedcom` zapíše plné `output/tree.ged` (a soubor pro aplikaci Strom) jako dosud a vypíše
  větu; `strom pack` vypíše větu také. Nápověda obou to říká.
- **Hranice:** věta se v aplikaci ukáže jen u stromu s žijícími; výzkum ji vypíše u každého plného souboru.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:47500acc src/ui/encryption-ui.ts isSelfFormat (json, all), exportPresetPrivacy (full, origin null), :853 self · src/ui/export-gedcom-ui.ts:196 export-back-living (selfOnly + exportGed.livingNote) · index.html:40323 snapshots-self, src/ui/snapshots-ui.ts:76 · src/ui/research-ui.ts:3388 offerResearchGedcom selfLine · strings.ts privacy.selfOnly, exportGed.livingNote, research.sendHowTitle, sendExportGedcom · research:ccfe4110 src/commands/output.ts (ui.living.all u plného souboru), src/commands/pack.ts, assets/lang/cs.json ui.living.all · dirigent:spec/151 K3.1 -->

<a id="S11.6"></a>
## S11.6 Chráněný soubor a jeho import

Soubor s ochranou žijících o sobě řekne, jakým režimem vznikl a kolik žijících chrání. Takový soubor není nikdy zdrojem
změn stromu: chybějící údaje žijících by vypadaly jako smazané.

- **Značka:** GEDCOM v hlavičce `1 _STROM_PRIVACY initials|surname|hidden|omit` a `2 _LIVING N`; JSON a data souboru HTML
  pole `privacy` (`mode`, `living`). Režimy se v souboru jmenují jako ve výzkumu: Jen příjmení `surname`, Skrýt
  jména `hidden`. Plná data a výstup bez žijících značku nemají. Chráněný soubor nikdy nenese vazbu na výzkum.
- **Import v aplikaci:**
  - souhrn importu GEDCOM, **Importovat jako nový strom** a první krok průvodce sloučením řeknou: „Soubor je chráněný
    ({režim}): údaje N žijících osob v něm chybí.“; soubor s **Vynechat žijící** (`omit`, od aplikace 3.35.0
    a výzkumu 1.40.0): „Soubor je chráněný ({režim}): vynechává N žijících osob.“;
  - průvodce začne volbou **Vytvořit z toho nový strom**; nový strom se jmenuje „{soubor} (chráněná kopie)“;
  - s **Přidat do stromu** první krok dodá „Žijící se přidají jako chránění (bez údajů).“ Spojená chráněná osoba
    nepřepíše ve stromu jména ani data;
  - vazba JSON na výzkum se nepřevezme;
  - soubor výzkumu s ochranou se nikdy neotevře jako strom výzkumu ani ho neaktualizuje a živé sledování ho
    odmítne; jde jen do průvodce importu ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1),
    [A8.6](A8-merging-trees.md#A8.6)).
- **Výzkum:**
  - `strom sync` chráněný GEDCOM i JSON aplikace s polem `privacy` odmítne: „{soubor} je soubor s ochranou žijících
    ({režim}): údaje N žijících osob v něm chybí — nikdy zdroj změn“, s radou vzít plný export z aplikace;
  - `strom intake` ho uloží jen jako materiál, do stromu ho nepřevezme.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0; `omit` aplikace 3.35.0, výzkum 1.40.0

<!-- zdroj: app:a85c48b3 strings.ts privacy.importProtectedOmit · research:96d9f9d6 src/gedcom/privacy.ts (omit, _STROM_PRIVACY omit) -->
<!-- zdroj: app:47500acc src/privacy.ts PrivacyMark, PRIVACY_MARK_FIELD, privacyFileMode, parsePrivacyFileMode, readPrivacyMark, privacyMarkFor, privacyMarkJson, protectedPersonIds · src/ged-exporter.ts _STROM_PRIVACY, _LIVING · src/ged-parser.ts:5661 privacyMarkOf · src/ui/import-export.ts:607 (bez research), :818 openGedcomGuide protectedImport, :977 gedcom-protected, :1436 pendingImportPrivacy (bez research), :1500 protectedCopyName, :1930 import-tree-protected · src/merge/ui.ts:233 (initialMode new), :726 protectedIds · src/merge/plan.ts:306, :496 · src/merge/write.ts:106 newTreeName · src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge · src/ui/research-ui.ts:2869, :4394, :4990 header.protected · strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName · research:ccfe4110 src/gedcom/privacy.ts jsonPrivacyOf, treeFilePrivacyOf · src/core/sync.ts:1738 tree.protected · src/commands/intake.ts:328 ui.intake.protected -->

<a id="S11.7"></a>
## S11.7 Ochrana v souborech výzkumu

`strom export gedcom` zapisuje do `output/` plné soubory jako dosud. Soubor ke sdílení s ochranou žijících vznikne
volbou `--living`, nebo podle nastavení `gedcom.living`. Od výzkumu 1.41.0 chrání žijící i každý soubor ven (`--out`
mimo složku výzkumu) bez volby: Iniciálami, jako výstupy aplikace.

- **Režimy:** `--living initials` (iniciály + rok narození), `surname` (jen příjmení), `hidden` (skrytá jména),
  `omit` (vynechat žijící, od výzkumu 1.40.0), `full` (plná data); jdou i názvy aplikace `minimal`
  a `anonymous`. Holé `--living` vezme nastavení `gedcom.living`,
  a když je plné, `initials`. Neznámý režim je chyba.
- **Co chráněný soubor nese:**
  - žijící osoba jméno podle režimu, pohlaví a vazby; u Iniciál rok narození;
  - rodina se žijícím partnerem partnery, děti a údaj o sňatku či rozvodu; u Iniciál rok sňatku. Od výzkumu
    1.41.0 rodina dvou chráněných žijících partnerů rok nemá; se zemřelým, plně ukázaným (`--for-self`) nebo
    jediným partnerem rok zůstane;
  - na žijící osobu neukazuje žádný jiný záznam; pramen, který citují jen žijící, se vynechá;
  - zemřelí jsou, jak byli;
  - hlavička má značku ([S11.6](#S11.6)) a žádnou vazbu na výzkum.
- **`--living omit`** (od výzkumu 1.40.0; i nastavení `gedcom.living omit`): žijící osoba v souboru není a žádný
  záznam na ni neukazuje.
  - rodina zemřelých zůstane celá; rodina jen žijících vypadne;
  - zemřelé dítě žijícího rodiče zůstane v rodině se zemřelým rodičem;
  - rodina, ve které zbyla jediná osoba, vypadne;
  - hlavička `1 _STROM_PRIVACY omit` a `2 _LIVING N` (kolik žijících vynechal).
- **Kam jde:**
  - bez `--out`: `output/tree-<režim>.ged` (s `--research G…` `output/G…-<režim>.ged`, pro aplikaci
    `…-strom-<režim>.ged`). Takové soubory jsou v `.gitignore` a do historie výzkumu nejdou nikdy;
  - `--out <soubor>` mimo složku výzkumu; chráněný soubor jinam do složky výzkumu je chyba („soubor s ochranou
    žijících jde do složky výzkumu jen jako {soubor} (nikdy do historie)“). Cesta k vlastnímu souboru v `output/`
    pod jiným zápisem (velká písmena, odkaz) se zapíše jako ten soubor.
- **Nastavení `gedcom.living`** („Ochrana žijících v souborech GEDCOM ven“; do výzkumu 1.40.0 výchozí plná data):
  - `--out` bez `--living` píše podle něj;
  - když není plné, `strom export gedcom` bez `--out` a `--living` zapíše k plným souborům i chráněný.
  - **Od výzkumu 1.41.0:** nenastavené znamená pro soubor ven (`--out` mimo složku výzkumu) Iniciály; všechny údaje
    žijících jen s `--living full` nebo nastavením `full`. `--out` do složky výzkumu bez nastavení píše plně jako
    dřív. Soubory `output/` zůstávají plné a chráněný soubor vedle nich vznikne jen s nastavením, které není
    plné. `strom config get gedcom.living` (i `strom config where` a `--json`) u nenastaveného řekne „initials (a
    file going out) · full (output/)“.
- **Výpis:** u chráněného souboru „chráněno: N žijících osob ({režim})“. U plného souboru věta z [S11.5](#S11.5)
  a rada „→ soubor ke sdílení s ochranou žijících: strom export gedcom --living“, když chráněný nevznikl.
  - **Od výzkumu 1.40.0** řekne každý chráněný soubor větou aplikace, kolik žijících nese a jak: „Ve výstupu jsou
    3 žijící osoby: iniciály + rok narození“; s `omit` „Ve výstupu je 0 žijících osob: vynechat žijící (vynechány
    3 žijící osoby)“.
- **`--research G…`** dá jen osoby jednoho výzkumu: ústřední osobu, její předky a partnery. Sourozence a boční
  větve vynechá. Žijící chrání jen `--living`; obě volby jdou spolu.
- **Hranice:** `output/tree.ged` zůstává plný a v historii jako dosud. Aplikace nic z toho nevolá; jde jen
  o terminál.
- **Od výzkumu novějšího než 1.46.0:** `--living` píše jako ochrana i jména žijících v textech zemřelých, stejně jako
  aplikace ([S11.2](#S11.2)).
- **Ovládání:** terminál: `strom export gedcom --living [režim]`, `--out`; `strom config set gedcom.living <režim>`
  (i `--for-tree`, proměnná `STROM_GEDCOM_LIVING`); příklady `strom export gedcom --living --out ~/Desktop/horakovi.ged`
  a `strom export gedcom --for standard --living surname`.
- **Platí od:** výzkum 1.38.0; `omit` a věta o počtu výzkum 1.40.0; výchozí Iniciály souboru ven a rok sňatku
  dvou žijících výzkum 1.41.0

<!-- zdroj: research:330e7f7d src/commands/output.ts export gedcom (out bez living: settingSet ? setting : holdsPath ? full : initials; beside jen s nastavením), help --out, src/core/config.ts gedcom.living (popis nenastaveného) · 84ac31c4 src/commands/setup.ts GEDCOM_LIVING_UNSET, FALLBACKS gedcom.living · b6d5bc7c src/gedcom/privacy.ts protectGedcom (bothLiving → MARR bez DATE) · CHANGELOG.cs.md výzkumu 1.41.0 „Žijící chránění v souboru ven“ · dirigent:spec/166 K1.7, B3 -->
<!-- zdroj: research:96d9f9d6 src/gedcom/privacy.ts (omit: bez záznamu žijících a odkazů, rodina zemřelých celá, rodina žijících pryč, zemřelé dítě se zemřelým rodičem, rodina jedné osoby pryč), _STROM_PRIVACY omit + _LIVING · src/core/config.ts gedcom.living omit · assets/lang/cs.json ui.export.living, ui.export.living.omit, ui.living.mode.omit, ui.error.export.living.mode.hint · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ -->
<!-- zdroj: research:ccfe4110 src/gedcom/privacy.ts LIVING_MODES, MODE_ALIASES, livingModeOf, protectGedcom · src/commands/output.ts gedFile (-<režim>), IGNORE (output/*-<režim>.ged), export gedcom (setting, living, beside, holdsPath, pathForms, export.living.in-tree, export.living.mode, inTree bez living, ui.export.living, ui.living.all, ui.export.living.hint), help --research, --living, --out · 8a0fed12 (vlastní soubor output/ pod jiným zápisem, odkazy) · src/core/config.ts:376 gedcom.living (STROM_GEDCOM_LIVING, tree, výchozí full) · src/core/phrases.ts log.setting.name.gedcom.living · assets/lang/cs.json ui.living.mode.*, ui.error.export.living.in-tree · strom help export gedcom · research:1d1c4da0 -->

<a id="S11.8"></a>
## S11.8 Rodokmen osoby ze souboru výzkumu

`strom export gedcom --person <kdo> --out <soubor>` zapíše do souboru GEDCOM rodokmen jedné osoby: tentýž výřez
jako **Rodokmen osoby** v aplikaci ([A7.9.1](A7-book-pages-and-export.md#A7.9.1),
[A7.9.6](A7-book-pages-and-export.md#A7.9.6)). Je to výstup ven: žijící jsou v něm vždy chránění.

- **Koho soubor nese:** předky osoby, její potomky a sourozence, potomky předků do hloubky `--depth` a partnery
  všech z nich.
  - `--depth none` (bez rodin předků), `cousins` (po bratrance), `second` (po druhé bratrance, výchozí), `all`
    (všechny);
  - osoba je `P…` nebo jméno.
- **Jaký soubor je:** otevře se na osobě, nenese žádnou vazbu na výzkum (ani značky stromu a jeho historie)
  a nikdy se nevrací přes `strom sync` ([S11.6](#S11.6)).
- **Žijící:** chránění podle `--living`, jinak podle nastavení `gedcom.living`, a když je plné, iniciálami
  (Iniciály + rok narození). Všechny režimy z [S11.7](#S11.7), i `omit`.
- **`--for-self`:** soubor je pro tu osobu: ona sama, její partner (ne rozvedený ani rozešlý) a děti jsou plně,
  ostatní žijící chránění. Výpis to řekne zvlášť („Ve výstupu jsou 4 žijící osoby: 3 plně (osoba, pro kterou
  soubor je, partner a děti), ostatní: iniciály + rok narození“).
- **Výpis:** „Rodokmen osoby Jan Horák (P0001): 48 osob · rodiny předků: po druhé bratrance“ a věta o počtu
  žijících ([S11.7](#S11.7)).
- **Hranice:**
  - jen s `--out` mimo složku výzkumu („rodokmen osoby se zapisuje jen s --out, mimo složku výzkumu“, „rodokmen
    osoby jde jen mimo složku výzkumu (nikdy do historie)“);
  - `--person` a `--research` jsou dva výřezy stromu: jen jeden z nich; `--depth` a `--for-self` patří k `--person`;
  - jde s `--for standard` i `--for strom`.
- **Ovládání:** terminál: `strom export gedcom --person P0001 --out ~/Desktop/horakovi.ged`,
  `strom export gedcom --person P0001 --for-self --out ~/Desktop/rodokmen.ged`, `--depth all`. Aplikace: Export ›
  **Co exportovat** › **Rodokmen osoby…** ([A7.9.6](A7-book-pages-and-export.md#A7.9.6)).
- **Platí od:** výzkum 1.40.0

<!-- zdroj: research:3d479478, 96d9f9d6, 1b537765 src/commands/output.ts (--person, --depth, --for-self, export.person.out, export.person.in-tree, export.person.alone, export.person.research, export.person.depth) · assets/lang/cs.json ui.export.person, ui.export.person.depth.*, ui.export.person.self, ui.export.living.self, ui.export.living.omit.self, ui.error.export.person.* · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ · dirigent:spec/093 U5 -->

<a id="S11.8.1"></a>
### S11.8.1 Rozšířený rodokmen osoby pro další výzkum

`--extended` přidá k rodokmenu osoby rodiny mimo strom ([R10.4](R10-people-and-hypotheses.md#R10.4)), které by
výzkum napojil na někoho z výřezu, i s hypotézou napojení. Pravidlo je stejné jako u volby **Rozšířený – i osoby mimo
strom pro další výzkum** v aplikaci ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)). Soubor je pro toho, kdo bude ve
výzkumu pokračovat.

- **Které rodiny:** rodina mimo strom jde do souboru celá, když ji otevřená hypotéza spojuje s osobou výřezu.
  - počítá se jen to, o kom hypotéza je, a koho by napojily vazby jejích verzí; číslo osoby (P…) jen v textu otázky
    nebo verze rodinu nepřidá;
  - rozhodnutá ani opuštěná hypotéza rodinu nepřidá;
  - rodina, kterou žádná otevřená hypotéza s výřezem nespojuje, a ostatní osoby mimo výřez zůstanou venku, jako bez
    volby.
- **Stopa výzkumu:**
  - osoba výřezu, na kterou by hypotéza rodinu napojila, dostane poznámku (NOTE): „Hypotéza výzkumu H… (otevřená) –
    otázka“, „Verze: A – …; B – …“ a „Možné napojení: …“ (osoby rodiny, které hypotéza jmenuje, jinak celá rodina);
  - každá osoba rodiny dostane „Rodina mimo strom (výzkum): možné napojení na Josef Horák, hypotéza H…“;
  - texty stopy jsou v jazyce výzkumu;
  - soubor pro aplikaci Strom (`--for strom`) má vedle poznámek značky `_STROM_EDGE` a `_STROM_ISLAND`, jen
    s hypotézami a napojeními; aplikace je při importu přečte ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)).
    Soubor pro jiné programy nese jen poznámky;
  - úkoly, čekání, hledání a pracovní poznámky hypotéz do souboru nejdou. Soubor dál nenese žádnou vazbu na výzkum.
- **Ochrana žijících** platí pro přidané osoby jako pro ostatní osoby souboru ([S11.8](#S11.8)) a má přednost před
  stopou:
  - chráněná osoba výřezu poznámku hypotézy nedostane; napojení na ni nese jen poznámka u osob rodiny, se jménem,
    jak ho píše soubor (iniciály, „Žijící osoba“ s příjmením nebo bez), při `omit` „žijící osoba (vynechána)“;
  - značky jmenují jen osoby, které mají v souboru své číslo;
  - otázky a verze hypotéz chrání stejně jako aplikace ([S11.2](#S11.2)).
- **Výpis:** pod řádkem rodokmenu osoby „rozšířený pro výzkum: 2 rodiny mimo strom (7 osob) s hypotézami, které by
  je napojily“, bez takové rodiny „žádná rodina mimo strom k napojení“. `--json` má u `person` pole `extended`
  s počtem rodin (`families`) a osob (`people`); osoby vynechané s `omit` se nepočítají.
- **Hranice:**
  - `--extended` jde jen s `--person` („--extended patří k --person“);
  - bez volby, nebo když žádná rodina nepřibude, je soubor stejný jako bez ní;
  - takový soubor převezme jiný výzkum i s hypotézami ([R11.3.1](R11-material-from-the-user.md#R11.3.1)).
- **Ovládání:** terminál: `strom export gedcom --person P0001 --extended --for strom --out ~/Desktop/horakovi.ged`.
  Aplikace: Export › **Co exportovat** › **Rodokmen osoby…** › **Rozšířený – i osoby mimo strom pro další výzkum**
  ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)).
- **Platí od:** výzkum 1.41.0

<!-- zdroj: research:5a92c385, d626a5d1 src/core/extendedcut.ts extendedCut (skupina A: ostrov, jehož otevřená hypotéza spojuje jeho osoby s výřezem, celý), fieldPeople/byFields (jen subject a links variant, ne P… v textu), extendedTrace (NOTE hlavy u kotvy jen linked, traceIsland u osob rodiny, _STROM_EDGE/_STROM_ISLAND jen opts.strom a jen linked, fileName podle režimu, traceOmitted), livingNames (port aplikace) · src/core/edge.ts treeEdges (jen hypotézy state open) · src/gedcom/labels.ts traceHead, traceOpen, traceVersions, traceJoin, traceIsland, traceOmitted (cs/en/de/pl, tree.lang) · src/gedcom/export.ts traceLines (strict → jen NOTE), HEAD SOUR STROM_RESEARCH, untied bez _STROM_TREE · src/commands/output.ts personAsked (extended jen s --person: export.person.alone), writeTreeGed (persons = cut ∪ added, trace jen s rodinami, extended.people bez omit), help export gedcom (--extended, příklad) · assets/lang/cs.json ui.export.person.extended, ui.error.export.person.alone · test/cli/extended-cut.test.ts · dirigent:spec/163 U2 · dirigent:prace/1203-vyzkum-163-u2, 1203-vyzkum-163-u2-opravy › Výsledek (bez volby bajtově shodné, aplikace stopu přečte) -->
