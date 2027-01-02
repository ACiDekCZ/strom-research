<a id="S11"></a>
# S11 Ochrona osób żyjących

Dane osób żyjących opuszczają drzewo w plikach, na papierze i w udostępnieniach. Aplikacja i badanie rozróżniają dwa
rodzaje wyników. Wynik **na zewnątrz** (plik lub papier, który wychodzi z rąk, do innej osoby lub do innego programu)
zawsze przechodzi przez jedną ochronę osób żyjących: tę samą regułę, kto żyje, te same tryby w tej samej kolejności
i ten sam tryb domyślny z Ustawień. Wynik **dla siebie** (kopia zapasowa, przeniesienie, własny program
genealogiczny) celowo zawiera pełne dane i mówi o tym jednym zdaniem. Rozdział opisuje aplikację Strom 3.36.0
i badanie 1.41.0.

| Wynik | Rodzaj | Gdzie |
|---|---|---|
| **Aplikacja z danymi (HTML)**, **GEDCOM › Do udostępnienia innym**, **Tabela osób (CSV)** | na zewnątrz | [S11.4](#S11.4), [A7.7](A7-book-pages-and-export.md#A7.7), [S6.6](S6-tree-from-another-program.md#S6.6) |
| **Wyślij rodzinie** i paczka zmian | na zewnątrz | [S11.4](#S11.4) |
| **Plakat** | na zewnątrz | [S11.4](#S11.4) |
| drukowanie widoku (Ctrl+P, druk przeglądarki) | na zewnątrz | [S11.4](#S11.4) |
| **Księga rodu**, **Połączone strony** | na zewnątrz | [A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5) |
| okno **Strony rodu** i jego wydruk | na zewnątrz | [S11.4](#S11.4) |
| **Strona osoby**: okno, wydruk, **Zapisz jako HTML** | na zewnątrz | [S11.4](#S11.4), [A7.6](A7-book-pages-and-export.md#A7.6) |
| **Zapisz stronę domu** | na zewnątrz | [S10.3.2](S10-houses.md#S10.3.2) |
| **Kontrola drzewa**: **Drukuj**, **Zapisz HTML** | na zewnątrz | [S11.4](#S11.4), [A5.1.5](A5-tree-check.md#A5.1.5) |
| **Statystyki**: **Eksport CSV** | na zewnątrz | [S11.4](#S11.4), [A13.5](A13-tree-statistics.md#A13.5) |
| eksport Tabeli (CSV, XLSX), CSV listy | na zewnątrz | [A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9) |
| **Podarować rodowód** | na zewnątrz | [A7.9.2](A7-book-pages-and-export.md#A7.9.2) |
| badanie: `strom export gedcom --living` | na zewnątrz | [S11.7](#S11.7) |
| badanie: `strom export gedcom --person` | na zewnątrz | [S11.8](#S11.8), [S11.8.1](#S11.8.1) |
| **Kopia zapasowa danych (JSON)**, **Zapisz do pliku**, **Kopie zapasowe** | dla siebie | [S11.5](#S11.5), [S6.5](S6-tree-from-another-program.md#S6.5) |
| **GEDCOM › Z powrotem do {program}**, GEDCOM dla badania | dla siebie | [S11.5](#S11.5), [S6.6](S6-tree-from-another-program.md#S6.6) |
| badanie: `output/tree.ged`, `strom pack` | dla siebie | [S11.5](#S11.5) |

- **Granice:** kanały wewnętrzne nie są wynikiem i ochrona ich nie dotyczy: most między aplikacją a badaniem, telefon
  w sieci i agenci badania.
- **Od aplikacji 3.36.0** wszystkie wyniki na zewnątrz przechodzą jedną ochroną z tymi samymi krokami, także
  drukowanie widoku, druk Kontroli drzewa i CSV Statystyk. Przy **Pomiń żyjących** plik je pomija, rysunek zostawia
  pustą kartę, tekst nazywa je jak **Ukryj imiona i nazwiska**, a potem pomija, a lista imion i nazwisk (strona domu,
  CSV Statystyk) nazywa je jak **Ukryj imiona i nazwiska**.

<!-- zdroj: dirigent:spec/151-soukromi-zijicich-ve-vystupech (Princip 1–4, Kde se to ukáže) · app:61f9b492, 11d35186, 47500acc, fe52bfb2, bda4fd2c, fbc447a0, 355a550d, 51223455, 0ad8f5e9 (ověřeno na 988b0f86) · src/privacy.ts applyOutputPrivacy · src/ui/privacy-block.ts privacyBlockHtml · strings.ts privacy.label · CHANGELOG.pl.md aplikace 3.33.0 · research:ccfe4110, 8a0fed12 src/gedcom/privacy.ts, src/commands/output.ts · CHANGELOG.pl.md výzkumu 1.38.0 -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts OutputKind (print, treeHealth, statsCsv, sharePacket), OUTPUT_STEPS omit file/blank/textNames/names · 8a478dca src/ui/view-print-ui.ts · de24f68d src/ui/tree-health-dialog-ui.ts · d484e066 src/ui/tree-stats-ui.ts · dirigent:spec/166 K1.5 -->

<a id="S11.1"></a>
## S11.1 Kto jest osobą żyjącą

Dla wszystkich wyników aplikacji i badania obowiązuje jedna reguła. Rozstrzyga w tej kolejności:

1. Osoba oznaczona ręcznie jako zmarła (**Nie żyje**) jest zmarła. Osoba, której ręcznie odznaczono **Nie żyje**,
   jest żyjąca.
2. Osoba z zapisem o śmierci jest zmarła: data, miejsce, adres, przyczyna lub wiek w chwili śmierci, albo pogrzeb
   lub kremacja. Pogrzeb lub kremacja bez daty śmierci oznacza więc osobę zmarłą.
3. Osoba bez żadnej wskazówki co do roku urodzenia jest żyjąca (bezpieczny wybór).
4. W przeciwnym razie jest żyjąca, gdy od jej najpóźniejszego możliwego roku urodzenia minęło mniej niż 110 lat.

- **Najpóźniejszy możliwy rok urodzenia:**
  - każda data liczy się według najpóźniejszego roku, jaki może oznaczać: przedział według swojego końca, „po roku X”
    nie daje granicy;
  - własne daty i wydarzenia osoby;
  - początek związku i jego wydarzenia (zapowiedzi, spis mieszkańców): co najmniej 14 lat wcześniej. Koniec związku
    (wniesiony rozwód, unieważnienie) się nie liczy;
  - dzieci: rodzic jest co najmniej 12 lat starszy od dziecka, przez wszystkie pokolenia.
- **Badanie** ocenia tak samo według pełnego pliku GEDCOM całego drzewa: śmiercią jest każdy wiersz `DEAT`, `BURI`
  lub `CREM`; wskazówkami są datowane fakty osoby (oprócz `CHAN` i własnych tagów `_`), fakty rodziny `FAM` (oprócz
  `DIV`, `DIVF`, `ANUL`) i dzieci. Ręczne **Nie żyje** bez daty i miejsca śmierci plik GEDCOM aplikacji zapisuje
  jako `1 DEAT Y`; ręcznie odznaczonego **Nie żyje** plik nie zawiera. Aplikacja i badanie mają w testach wspólną
  tabelę przypadków; przechodzi ona też przez plik GEDCOM aplikacji i z powrotem z tym samym wynikiem.
- **Import pliku GEDCOM:** samo `DEAT`, samo `BURI` i `BURI Y` oznaczają osobę zmarłą, także bez daty.
- **Granice:**
  - znak † przy osobie w drzewie był do aplikacji 3.35.0 inną regułą (przypuszczalnie zmarła po 120 latach) i nie
    sterował ochroną. **Od aplikacji 3.36.0** karty i Oś czasu rysują † według tej reguły (110 lat): kto nie jest
    żyjący, ma †; osoba zastępcza nie. Sama śmierć potomka nie oznacza przodka jako zmarłego;
  - badanie ma do sterowania własną pracą (osób żyjących się nie bada) własną regułę 100 lat; do wyników się nie
    stosuje;
  - osoba zastępcza nie liczy się do osób żyjących.
- **Obsługa:** pole **Nie żyje** przy edycji osoby; przy dodawaniu krewnego zaznacza się samo po wypełnieniu daty lub
  miejsca śmierci. Pomoc bloku ochrony streszcza regułę i prowadzi tutaj.
- **Obowiązuje od:** aplikacja 1.2.0 (wcześniej jako [A7.1](A7-book-pages-and-export.md#A7.1)); pogrzeb i kremacja
  jako śmierć, przedziały dat według końca i badanie: aplikacja 3.33.0, badanie 1.38.0; † według tej reguły aplikacja
  3.36.0
- **Od aplikacji 3.40.0:** wynik wycinka (jeden ród, **Rodowód osoby**, gałąź) ocenia, kto żyje, według całego
  drzewa, z którego pochodzi, tak samo jak eksport badania: najpóźniejszy możliwy rok urodzenia dają także potomkowie
  spoza wycinka. Znacznik ochrony w pliku GEDCOM liczy tych samych żyjących.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson (isDeceased true/false, hasDeathRecord, bez meze = žijící, ASSUMED_MAX_AGE 110), inferBirthUpperBounds (latestYearOf, UNION_END_EVENTS, MIN_MARRIAGE_AGE 14, MIN_PARENT_AGE 12, fixpoint), countLivingPersons (bez isPlaceholder), presumedDeceasedSet · src/ui/person-modal.ts:2118 (deceasedToggled → isDeceased) · src/ged-exporter.ts:1892 (isDeceased true) · app:f7c4aabd src/__tests__/living-rule-cases.test.ts (ruční Zemřel/a → DEAT Y a zpět; holé DEAT, holé BURI, BURI Y → zemřelá) · src/ged-exporter.ts writePerson (1 DEAT Y), src/ged-parser.ts case 'DEAT' (deceased) na app:c10e7295 · strings.ts privacy.who, person.deceased · research:ccfe4110 src/gedcom/privacy.ts ASSUMED_MAX_AGE, MIN_PARENT_AGE, MIN_MARRIAGE_AGE, latestYear, OWN_FACT, ENDS, livingOf · src/core/review.ts livingBorn, DEATH_AFTER_YEARS (beze změny) · test/fixtures/living-rule-cases.json (obě repa) -->
<!-- zdroj: 3.36.0: app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let s mezemi narození stromu; ne zástupné; T35 úmrtí potomka předka neoznačí), src/timeline.ts · dirigent:spec/166 K2.8, C10 -->

<a id="S11.2"></a>
## S11.2 Tryby ochrony

Każdy wynik na zewnątrz oferuje te same tryby w tej samej kolejności.

| Tryb | Imię i nazwisko osoby żyjącej | Co zostaje |
|---|---|---|
| **Pełne dane** | bez zmian | wszystko |
| **Inicjały + rok urodzenia** | inicjały imienia i nazwiska; nazwisko po ślubie tylko jako inicjał | rok urodzenia |
| **Tylko nazwisko** | „Osoba żyjąca” i nazwisko | – |
| **Ukryj imiona i nazwiska** | „Osoba żyjąca” bez nazwiska | – |
| **Pomiń żyjących** | osób żyjących nie ma w wyniku | – |

- **Co tryb inny niż Pełne dane zabiera osobom żyjącym:** daty, miejsca, adresy, wiek i przyczynę; notatki,
  opowieści, zdjęcie i oryginał portretu; wydarzenia, cytaty, warianty imion, tytuły, nazwiska po ślubie, otwarte
  pytanie, e-maile, REFN, dane badania i zapis o dodaniu i zmianach.
- **Pary:** związek, w którym żyje co najmniej jeden z partnerów, traci daty, miejsce, adres, wiek, notatkę,
  świadków, opowieści, cytaty, wydarzenia i zdjęcie pary. Inicjały zachowują rok początku związku.
  - **Od aplikacji 3.36.0:** związek dwojga chronionych żyjących partnerów nie ma roku nawet przy Inicjałach. Ze
    zmarłym lub w pełni pokazanym partnerem rok zostaje. Dotyczy to wszystkich wyników; badanie tak samo od 1.41.0
    ([S11.7](#S11.7)).
- **Od aplikacji 3.36.0 – chrzestni i świadkowie:** chrzestny lub świadek wydarzenia, który odsyła do chronionej
  osoby żyjącej, zachowuje w wyniku rolę i odesłanie do niej, ale nie imię i nazwisko ani notatkę zapisane z metryki
  (JSON, HTML, **Wyślij rodzinie**, prezent, GEDCOM). Przy **Pomiń żyjących** znika z wydarzenia cały, a GEDCOM nie
  wymienia go nawet jako świadka.
- **Od aplikacji 3.39.0 – listy osób:** notatka o chronionej żyjącej osobie na liście z wyróżnieniem
  ([A11.11.1](A11-lists-of-people.md#A11.11.1)) zostaje w wyniku pominięta jak jej własne notatki (HTML, **Wyślij
  rodzinie**, strony rodu, eksport, prezent). Notatka listy wymienia chronioną żyjącą osobę (z imienia i nazwiska
  oraz numerem P…) tylko tak, jak pokazuje ją wynik. Wynik bez notatek pomija też notatki list. Prezent pomija
  chronione żyjące osoby na listach całkowicie i ukrywa notatkę, która którąś z nich wymienia
  ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
- **Zmarli:** zostają w całości we wszystkich wynikach i przy każdym trybie, także ze źródłami, cytatami
  i załącznikami. Źródło cytowane tylko przez osobę żyjącą odpada; załączniki osób żyjących i ich związków odpadają.
- **Żyjący w tekstach zmarłych (aplikacja nowsza niż 3.41.0):** pełne imię i nazwisko chronionej osoby żyjącej (także
  odmienione), jej przydomek i numer w badaniu są w notatkach, opowieściach, wydarzeniach, przy świadkach i w źródłach
  zmarłych pisane tak, jak pisze je ochrona („J. H.”). Samo imię albo samo nazwisko oraz imię i nazwisko zmarłego
  imiennika zostają. Drzewo w aplikacji i Pełne dane się nie zmieniają; gdy udostępniony plik wróci do drzewa,
  skrócony tekst nie nadpisuje pierwotnego.
- **Dalej:** historia scaleń nie trafia do chronionego wyniku; dom, w którym mieszkali ludzie z ostatnich ok. 100 lat,
  traci swoją nazwę ([S10.3.2](S10-houses.md#S10.3.2)).
- **Granice:** przy pierwszych czterech trybach struktura zostaje zawsze: osoby, pokrewieństwa i płeć. Tekst opowieści
  do aplikacji 3.41.0 nie jest przepisywany, w nowszej tylko imiona i nazwiska chronionych osób żyjących (wyżej):
  opowieść osoby żyjącej odpada razem z jej danymi, opowieścią o domu steruje przełącznik wyniku
  ([S10.14.2](S10-houses.md#S10.14.2)).
- **Pomiń żyjących** (od aplikacji 3.35.0) usuwa osoby żyjące całe, także ze struktury. Zdanie trybu: „Osób żyjących
  nie ma w eksporcie: plik je pomija, rysunek zostawia pustą kartę bez tekstu, tekst o nich nie wspomina.”
  - **Plik** (GEDCOM, JSON, HTML, **Wyślij rodzinie**): osoby żyjącej w nim nie ma i nic na nią nie wskazuje. Para
    dwojga zmarłych zostaje cała. Gdy w związku żyjącego partnera zostały dzieci, w miejscu partnera stoi osoba
    zastępcza „?”; osoba zastępcza, która już przy nikim nie stoi, odpada;
  - **rysunek** (plakat, wachlarz i pozostałe widoki na plakacie): osoba żyjąca zostaje jako pusta karta bez tekstu,
    żeby rysunek nie stracił kształtu. Stopka plakatu nie wymienia osoby centralnej, gdy jest żyjąca;
  - **tekst** (księga rodu, połączone strony i okno Strony rodu, strona osoby, strona domu): o osobach żyjących się
    nie pisze; odpadają też jako chrzestni i świadkowie;
  - **tabela** (eksport Tabeli i CSV listy): osoba żyjąca nie ma wiersza.
- **Liczba pod wyborami** (od aplikacji 3.35.0): wiersz „W eksporcie są 3 osoby żyjące: Inicjały + rok urodzenia”,
  przy Pomiń żyjących „Pominięto 3 osoby żyjące”. Zmienia się razem z wyborem.
- **Obsługa:** blok **Ochrona osób żyjących** w oknie dialogowym wyniku: nagłówek, skąd pochodzi tryb
  ([S11.3](#S11.3)), pomoc **?** (prowadzi do tego rozdziału S11, tak jak pomoc wiersza w Ustawieniach),
  wybory i zdanie trybu z „Zmarli pozostają w całości, także ze źródłami.” Na
  telefonie wybory mają krótkie nazwy (**Pełne dane**, **Inicjały**, **Nazwisko**, **Bez imion**, **Bez żyjących**).
- **Obowiązuje od:** aplikacja 1.2.0 (wcześniej jako [A7.2](A7-book-pages-and-export.md#A7.2)); jednolite nazwy,
  kolejność i źródła zmarłych we wszystkich wynikach aplikacja 3.33.0; **Pomiń żyjących** i liczba pod wyborami
  aplikacja 3.35.0
- **Od aplikacji 3.36.0 – teksty badania:** chroniony plik (**Aplikacja z danymi (HTML)**, JSON zakresu,
  **Wyślij rodzinie**, prezent, ślad badania w GEDCOM [A7.9.7](A7-book-pages-and-export.md#A7.9.7)) niesie hipotezy
  badania o zmarłych. Ich teksty (tytuł, notatka, wersje, rozstrzygnięcie) nie mówią o chronionej osobie żyjącej
  więcej niż reszta pliku:
  - całe imię i nazwisko (w dowolnej kolejności i formie, także bez znaków diakrytycznych) ma postać z pliku:
    inicjały, „Osoba żyjąca” z nazwiskiem lub bez; osoba, której plik nie ma, „osoba żyjąca (pominięta)”;
  - numer badania (P…) osoby, która nie ma go w pliku, znika z połączeń i z powiązań wersji; w tekście stoi zamiast
    niego imię i nazwisko z pliku, u osoby pominiętej „…”;
  - samo imię albo samo nazwisko zastępuje „…”, chyba że nosi je też osoba, którą plik wymienia bez zmian;
  - przy wycinku (**Rodowód osoby**, prezent, gałąź) to samo dotyczy żyjących całego drzewa spoza wycinka; imiona
    i nazwiska zmarłych spoza wycinka zostają;
  - **Granice:** formy imion i nazwisk rozpoznawane są w przybliżeniu (zwykłe końcówki w cs, pl, de, en); słowo
    imienia na początku zdania liczy się jako imię. Przy **Pełne dane** teksty się nie zmieniają.
  - **Od badania 1.41.0** to samo dotyczy śladu badania w `strom export gedcom --person … --extended`
    ([S11.8.1](#S11.8.1)): pytań i wersji hipotez.
  - **Od aplikacji 3.37.0** to samo dotyczy sprzeczności badania dotyczących zmarłych: tytułu, twierdzeń,
    rozstrzygnięcia, powodu i nazwy urządzenia ([R5.6.7](R5-conflicts.md#R5.6.7)); numery chronionych osób znikają
    ze sprzeczności. Dotyczy to także aplikacji prezentu.

- **Od aplikacji 3.40.0:** ramka na obrazie, która wskazuje chronioną żyjącą osobę, w wyniku z ochroną osób żyjących
  nie odsyła do tej osoby; przy **Pomiń żyjących** i przy osobie spoza wycinka wynik pomija ramkę i propozycję ramki
  w całości.
- **Od aplikacji 3.44.0:** pełne imię i nazwisko chronionej osoby żyjącej skraca się także w miejscach, adresach
  i nazwach domów oraz w notatkach, w wieku i w dacie zapisanej słowami. Prawdziwe daty zostają. Gdy udostępniony plik
  wróci, niezmienione miejsce i tekst mają w drzewie znów pierwotną postać ([A8.5.3](A8-merging-trees.md#A8.5.3)).

<!-- zdroj 3.44.0: app:2d3e948da, be8e97bfc · tester B078 -->
<!-- zdroj 3.40.0: app:7e1a49d3 src/privacy.ts protectPhotoRegions (regions personId/suggestPersonId; omit a řez vynechá rámeček) · 9b0790db src/output-privacy.ts cutLivingIds, protectForOutput s whole, značka soukromí GEDCOMu · CHANGELOG.cs.md 3.40.0 „Drobné opravy“ -->
<!-- zdroj 3.39.0: app:c4cc991c src/privacy.ts, src/output-privacy.ts (personNotes jako vlastní poznámky osoby ve všech výstupech; poznámka upozornění jmenuje žijící jako výstup; bez poznámek i poznámky seznamů) · src/gift-alerts.ts · dirigent:spec/189 K1.6 -->
<!-- zdroj: app:61f9b492 src/privacy.ts PRIVACY_ORDER, privacyModeLabel, stripDetails, stripPartnershipDetails, applyLivingPrivacy (merges, house name, keepDeceasedSources) · fe52bfb2 applyOutputPrivacy (keepDeceasedSources: true všude) · src/ui/privacy-block.ts privacyBlockHtml, privacyDescText · strings.ts privacy.label, modeFull, modeInitials, modeMinimal, modeAnonymous, short, desc.*, deceasedStay, livingPerson · app:24f94c3e nápověda bloku a řádku Nastavení → S11 · dirigent:spec/151 K1.2, K1.4, Mimo rozsah (vyprávění) -->
<!-- zdroj: 3.36.0: app:a9d624e0 src/privacy.ts stripPartnershipDetails (Iniciály: rok jen bez dvou chráněných žijících) · aaafe612 src/privacy.ts (účastník odkázaný na chráněnou žijící osobu: role a odkaz, bez jména a poznámky z matriky; omit → účastník pryč), src/ged-exporter.ts _WITN · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.1, B3 -->
<!-- zdroj: app:a85c48b3 src/privacy.ts PRIVACY_ORDER (omit páté), textPrivacyMode, omitLivingPersons (pár zemřelých celý, „?“ místo žijícího partnera s dětmi, osiřelá zástupná vypadne), omitLivingForText (i kmotři a svědci), applyOutputPrivacy omitAsBlank (kresba: prázdná karta) · src/ui/privacy-block.ts privacyCountText (omit → outputOmitted, jinak outputCount) · src/ui/table-view/table-privacy.ts (omit bez řádku) · src/family-pages-html.ts:216, src/book.ts:237, src/person-page.ts:575, src/house-page.ts:389 omitLiving · strings.ts privacy.modeOmit, short.omit, desc.omit, outputCount, outputOmitted · CHANGELOG.cs.md 3.35.0 „Vynechat žijící“ · dirigent:spec/151 P2 -->
<!-- zdroj: app:93007c71 src/privacy.ts applyOutputPrivacy (mode ≠ full → protectResearchRefs, whole → cutOutside), cutOutside · src/gift-research-trace.ts protectResearchRefs (čísla z joins, join, island.hypos, links/inTree verzí; scrubTexts hypotéz), livingNames (celé jméno → shownName v souboru / omitted, P… → jméno nebo „…“, slovo samo → „…“ jen bez nositele v souboru, NAME_ENDINGS, capitalized, deceased mimo výřez zůstanou) · src/gift-tree.ts giftProtectedData · src/export.ts:431 (share.whole) · strings.ts giftTree.trace.omitted · dirigent:prace/1203-app-163-vyrez-opravy, 1203-app-163-texty-zijicich, 1203-app-163-zijici-mimo-vyrez, 1203-app-163-nositele-jmen · dirigent:spec/163 K1.4 · app:b09c4c6e, 75439ba2 -->

<a id="S11.3"></a>
## S11.3 Domyślna ochrona z Ustawień

Wszystkie wyniki na zewnątrz mają jeden tryb domyślny: **Ustawienia › Dane i prywatność › Ochrona osób żyjących
w eksportach**, domyślnie **Inicjały + rok urodzenia**. Wybór w oknie dialogowym dotyczy tego jednego wyniku. Od
aplikacji 3.35.0 jako domyślny można wybrać także **Pomiń żyjących**.

- **Wstępnie go wypełnia** eksport (HTML, GEDCOM do udostępnienia, CSV), **Wyślij rodzinie**, plakat, eksport
  Tabeli, zapis strony domu i prezent. Blok mówi wtedy przy nagłówku „domyślnie z Ustawień” z linkiem do Ustawień; po zmianie ręcznej
  to znika.
- **Wybór dla każdego drzewa pamiętają** księga rodu i połączone strony (wspólnie) oraz strona osoby. Gdy drzewo
  nie ma jeszcze wyboru, biorą tryb domyślny z Ustawień. Zapamiętany wybór ma
  przy nagłówku „ostatnio dla tego drzewa”.
- **Okno Strony rodu** zaczyna od wyboru księgi i stron drzewa, w przeciwnym razie od trybu domyślnego z Ustawień.
  Zmiana w oknie dotyczy tylko okna i nie jest zapisywana z powrotem.
- **Plakat** przy pierwszym otwarciu bierze tryb domyślny z Ustawień, a potem trzyma ostatni wybór, dopóki strona
  jest otwarta (do aplikacji 3.35.0; dalej zob. pamięć niżej).
- **Prezent:** **Pozostali żyjący** zaczynają od trybu domyślnego z Ustawień („domyślnie z Ustawień”). Prezent
  pamięta wybór przy osobie lub parze na tym urządzeniu; „ostatnio dla tego drzewa” pisze tylko wtedy, gdy ma już
  wybór dla tych obdarowanych, nie za pierwszym razem ([A7.9](A7-book-pages-and-export.md#A7.9)).
- **Od aplikacji 3.36.0 – pamięć wyboru:** tak samo wybór dla każdego drzewa pamiętają cztery grupy wyników, każda
  osobno: księga rodu z połączonymi stronami (także początek okna **Strony rodu**), strona osoby, plakat
  z drukowaniem widoku i prezent (początek **Pozostali żyjący** przy nowych obdarowanych; pamięć przy osobie lub
  parze zostaje).
  - zapamiętuje się tryb, z którym wynik wyszedł; gdy był to tryb z Ustawień, nic się nie zapamiętuje i wynik
    następnym razem idzie znowu według Ustawień;
  - zapamiętany łagodniejszy tryb obowiązuje, dopóki Ustawienia się nie zmienią. Surowszy tryb ustawiony
    w Ustawieniach po wyborze wygrywa;
  - plakat pamięta wybór dla drzewa od razu przy wyborze, także po zamknięciu strony;
  - księga, strony i strona osoby pamiętają wybór tylko wtedy, gdy w wyniku są osoby żyjące. Inicjały, które strona
    osoby z aplikacji 3.35.0 zapisała bez wyboru, nie przebijają surowszych Ustawień;
  - pozostałe wyniki (HTML, **Wyślij rodzinie**, GEDCOM, CSV, eksport Tabeli, strona domu, Statystyki, Kontrola
    drzewa) zaczynają zawsze od trybu domyślnego z Ustawień.
- **Bez osób żyjących:** gdy w wyniku nie ma żadnej osoby żyjącej, blok jest zwinięty do zdania „W tym eksporcie nie
  ma osób żyjących.” i wynik idzie z pełnymi danymi. Strona osoby bez osób żyjących zaczyna od Pełne dane.
- **Granice:** kopie zapasowe i przeniesienia zostają pełne, Ustawienia nimi nie sterują ([S11.5](#S11.5)). Położenie
  domów ma własne ustawienie **Położenie domów w wynikach** ([S10.3.4](S10-houses.md#S10.3.4)).
- **Obsługa:** **Ustawienia › Dane i prywatność › Ochrona osób żyjących w eksportach**; link „Ustawień” w bloku
  ochrony.
- **Obowiązuje od:** aplikacja 3.33.0; tryby domyślne według wyniku wcześniej w
  [A7.2.1](A7-book-pages-and-export.md#A7.2.1)

<!-- zdroj: 3.36.0: app:8073b997 src/output-privacy-default.ts (GROUP book/familyPages, personPage, poster/print, gift; outputPrivacyKey strom.outputPrivacy.{treeId}; rememberOutputPrivacy jen režim mimo Nastavení; defaultOutputPrivacy; ostatní výstupy z Nastavení) · src/output-privacy.ts rememberedOutputPrivacy (stricterThan, settings beze změny, IMPLICIT_DEFAULT bez chosen), outputPrivacyEntry · 61e88f95 src/person-page.ts (bez žijících nic, chosen) · dirigent:spec/166 K1.4, K1.5, C9 -->
<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy (výchozí initials), index.html output-privacy-setting · src/ui/privacy-block.ts originHtml (settings | tree), noLiving · strings.ts privacy.settingTitle, settingDesc, originSettings, originSettingsLink, originTree, noLiving · src/ui/encryption-ui.ts exportPresetPrivacy, exportPrivacyTouched · bda4fd2c src/ui/share-ui.ts, src/ui/export-image-ui.ts posterPrivacyChoice, src/ui/gift-tree-ui.ts (originTree) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, others = Nastavení → settings, jinak nic) · 355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), src/ui/family-pages-ui.ts windowPagesPrivacyPreset, src/ui/person-page-ui.ts:718, src/person-page.ts personPageExportPrivacy · 51223455 src/ui/house-page-ui.ts:578 · fbc447a0 src/ui/table-view/table-ui.ts showTableExport -->

<a id="S11.4"></a>
## S11.4 Wyniki na zewnątrz

Każdy wynik na zewnątrz ma blok **Ochrona osób żyjących** ([S11.2](#S11.2)) z trybem domyślnym według
[S11.3](#S11.3). Szczegóły okien dialogowych są przy wynikach; tu tylko to, co się gdzie różni.

- **Eksport:** **Aplikacja z danymi (HTML)**, także **Eksportuj jako aplikację** dla wszystkich drzew, **GEDCOM › Do
  udostępnienia innym** i **Tabela osób (CSV)**. Osoby żyjące liczy się w zakresie eksportu (całe drzewo, widok,
  lista, rodowód osoby). Wybór ręczny zostaje także po zmianie formatu ([A7.7](A7-book-pages-and-export.md#A7.7),
  [S6.6](S6-tree-from-another-program.md#S6.6)).
- **Wyślij rodzinie:** tryb domyślny z Ustawień przy każdym otwarciu; osoby żyjące liczy się w zakresie (całe drzewo,
  gałąź, osoba). Plik ze zmianami nie ma wyboru: idzie z tą samą ochroną co udostępnienie, do którego należy
  ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
  - **Od aplikacji 3.38.0:** udostępnienie, którego ochrona nie jest znana (udostępnienie ze starszej wersji), idzie
    tylko w całości; tryb domyślny z Ustawień nie jest podstawiany za ochronę udostępnienia. Osoby dodane przez
    właściciela od udostępnienia idą w pliku ze zmianami chronione tak samo jak w udostępnieniu, nigdy w całości.
    **Odeślij** u krewnego nie wybiera ochrony: osoby żyjące, które udostępnienie chroniło, zostają chronione, osoby
    dodane przez krewnego idą w całości ([A7.10.3](A7-book-pages-and-export.md#A7.10.3)).
- **Plakat:** okno **Eksport jako plakat** (SVG, PNG, Drukuj / PDF). Osoby żyjące liczy się wśród osób plakatu. Znak
  † i kolory linii rodowych pochodzą z chronionych danych: † mają tylko osoby, które reguła [S11.1](#S11.1) uważa za
  zmarłe.
- **Księga rodu** i **Połączone strony:** osoby żyjące liczy się w całym drzewie. Okładka chronionej księgi mówi
  „Dane osób żyjących są skrócone.”; przy Pełne dane strony ostrzegają, że będą zawierać dane osób żyjących
  ([A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5)).
  - **Od aplikacji 3.35.0** przy **Pomiń żyjących**: okładka mówi „Osoby żyjące są pominięte.” Księga, której osoba
    wyjściowa jest żyjąca, ma w tytule tylko „Przodkowie”, „Potomkowie” lub „Rodowód”, bez imienia. Wybór tylko
    z osobami żyjącymi nie ma czego pokazać („W tym wyborze są tylko osoby żyjące, a opcja „Pomiń żyjących” je
    pomija: nie zostaje nic do pokazania.”).
- **Okno Strony rodu:** wybór w pasku okna **Ochrona: {tryb} ▾** (na telefonie pierwsza pozycja **⋯**), tylko gdy
  w oknie są osoby żyjące. Okno i wydruk pokazują według niego strony.
- **Strona osoby:** okno ma ten sam wybór w pasku przed **Drukuj**; okno i wydruk za nim idą („Okno i wydruk z okna
  według tego wyboru. Wstępnie z zapisu strony osoby.”). **Zapisz jako HTML** ma blok za nazwą pliku, a pod nim
  wiersz, kogo dotyczy („Dotyczy tylko osób żyjących: …”) ([A7.6](A7-book-pages-and-export.md#A7.6)).
  - **Od aplikacji 3.35.0:** strona osoby żyjącej przy **Pomiń żyjących** nie ma czego pokazać i plik nie jest
    zapisywany („Opcja „Pomiń żyjących” pomija tę osobę: strona nie ma nic do pokazania i plik nie jest
    zapisywany.”).
- **Drukuj** z okna Strony rodu i ze strony osoby ma pod chronionymi stronami stopkę „… · chronione: {tryb} ·
  strona N”, tylko gdy są na nich osoby żyjące.
- **Zapisz stronę domu:** imiona i nazwiska osób żyjących i ludzi z ostatnich ok. 100 lat według trybu
  ([S10.3.2](S10-houses.md#S10.3.2)).
- **Eksport Tabeli** (CSV, XLSX) i **CSV listy:** wiersz osoby żyjącej zostaje; ma imię i nazwisko według trybu, rok
  urodzenia tylko przy Inicjałach i kolumny **#** i **Gotowe**, pozostałe kolumny są puste („Osoby żyjące: imię
  według ochrony, pozostałe kolumny puste.”). Chroniony XLSX nie ma kolorów ani komentarzy ustaleń. Tabela na ekranie
  się nie zmienia ([A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9)).
- **Podarować rodowód:** te same nazwy i ta sama kolejność trybów dla **Pozostali żyjący**; gospodarstwo domowe
  obdarowanego i wyjątki idą w całości ([A7.9.2](A7-book-pages-and-export.md#A7.9.2)). Od aplikacji 3.35.0 przy
  **Pomiń żyjących** paczka zawiera tylko osoby żyjące pokazane w pełni; pozostałych żyjących w niej nie ma,
  a podsumowanie nie liczy ich nawet wśród osób (krótko „pominięci”).
- **Chroniony plik** (HTML, JSON, GEDCOM) nosi oznaczenie, ilu osób żyjących chroni ([S11.6](#S11.6)).
- **Zapisz stronę domu** przy **Pomiń żyjących** (od aplikacji 3.35.0): osób żyjących nie ma na stronie i nie są
  liczone.
- **Od aplikacji 3.36.0:**
  - **Wyślij rodzinie › Tylko zmiany od ostatniego udostępnienia:** pakiet zmian niesie także domy, poprawki rodów
    i listy osób (dodane, zmienione, usunięte); starsza aplikacja odbiorcy je pomija. Podgląd je liczy („2 domy”,
    „1 poprawka rodów”, „1 lista osób”). Pakiet przechodzi tymi samymi krokami ochrony co pierwszy plik i nie niesie
    więcej niż on; położenia domu ukrytego ręcznie nie niesie nigdy, nawet z Pełnymi danymi;
  - **listy osób** w chronionym pliku (HTML, JSON, **Wyślij rodzinie**, prezent) nazywają osoby żyjące w nazwie
    i w osobie zasady jak plik;
  - **drukowanie widoku:** gdy drzewo ma osoby żyjące, a tryb druku nie jest Pełne dane, Ctrl+P (na Macu ⌘P) nie
    drukuje ekranu. W drzewie, wachlarzu, osi czasu i pozostałych widokach oprócz mapy i Tabeli otwiera okno plakatu
    (tryb wybrany dla plakatu i druku w drzewie, w przeciwnym razie z Ustawień); w oknie strony osoby uruchamia jej
    chroniony druk; w mapie i Tabeli mówi „Osoby żyjące są w druku chronione: ten widok nie drukuje się z nimi.
    Drzewo, wachlarz i oś czasu drukują się przez Eksport plakatu › Druk / PDF.” Druk z menu przeglądarki drukuje
    zamiast widoku tylko to zdanie (przy widokach z plakatem „Osoby żyjące są w druku chronione: ten widok drukuje
    się przez Eksport plakatu › Druk / PDF.”). Bez osób żyjących i z Pełnymi danymi druk się nie zmienia;
  - **Kontrola drzewa:** **Drukuj** drukuje ten sam chroniony dokument co **Zapisz HTML**, nigdy okna z pełnymi
    imionami i nazwiskami. Okno ma wiersz „Drukowanie i zapis HTML: W eksporcie są 3 osoby żyjące: Inicjały + rok
    urodzenia · domyślnie z Ustawień”. Osoby żyjące są nazwane według trybu z Ustawień; wiersze raportu idą
    z chronionego drzewa ([A5.1.5](A5-tree-check.md#A5.1.5));
  - **Statystyki › Eksport CSV:** liczy zakres bez chronionych osób żyjących przy każdym trybie oprócz Pełnych
    danych; osobę zakresu nazywa według trybu. Pod opisem jest wiersz „Żyjące osoby niewliczone: 3 · Inicjały + rok
    urodzenia · domyślnie z Ustawień”. Tryb jest zawsze z Ustawień; okno Statystyki dalej liczy wszystkich
    ([A13.5](A13-tree-statistics.md#A13.5));
  - **eksport Tabeli:** kolumny badania czyta się z chronionych danych; teksty oczekiwań, pracy agenta, kolejki
    i sprzeczności nazywają osoby żyjące jak plik ([A6.7.14](A6-views.md#A6.7.14));
  - **księga rodu, strony i strona osoby:** tytuł księgi **Rodowód osoby**, której osoba jest chronioną osobą
    żyjącą, idzie z chronionego drzewa („Rodowód: ” z imieniem i nazwiskiem według trybu); teksty hipotez badania
    (tytuł, notatka) nazywają osoby żyjące jak wynik, oprócz Pełnych danych ([S11.2](#S11.2));
  - **strony rodu wybranych osób** (lista, wybór, rodzina): gdy jest wśród nich chroniona osoba żyjąca, wstęp mówi
    „Strony osób żyjących nie są uwzględnione.” i te osoby nie mają strony.
- **Od aplikacji 3.37.0:** chroniona osoba żyjąca i para z nią nie mają znacznika wiarygodności; wynik, który chroni
  żyjących (eksport HTML, JSON i GEDCOM, strony, strona osoby, **Wyślij rodzinie**, prezent), pomija przy nich stany,
  pochodzenie, potwierdzenia, weryfikacje i importy danych. Temat **Udokumentowanie danych** w Statystykach liczy je
  jak wyniki: bez chronionych osób żyjących według Ustawień
  ([S7.11.2](S7-reliability-and-verification.md#S7.11.2), [A13.7](A13-tree-statistics.md#A13.7)).
- **Granice:** bez osób żyjących w wyniku wszystko idzie z pełnymi danymi i nie ma oznaczenia.
- **Obowiązuje od:** aplikacja 3.33.0; **Pomiń żyjących** aplikacja 3.35.0; pakiet zmian z domami i listami,
  drukowanie widoku, Kontrola drzewa, CSV Statystyk, eksport Tabeli i teksty księgi aplikacja 3.36.0
- **Od aplikacji 3.38.0:** ochrona udostępnienia obowiązuje też dla tego, co wraca. W odpowiedzi na **Wyślij rodzinie**
  osoby żyjące drzewa są chronione, gdy chroniło je udostępnienie: nie nadpisują w drzewie imion, nazwisk ani dat.
  Tego, co krewny zmienił u chronionych osób żyjących, w pakiecie zmian nie ma; pakiet niesie tylko, u kogo i które
  dane, bez wartości, a podgląd i kreator pokazują to jako nieprzejęte ([A8.5.2](A8-merging-trees.md#A8.5.2)). To
  samo dotyczy domów, które udostępnienie chroniło razem z ich żyjącymi mieszkańcami: ich zmiany nie zostaną przejęte,
  a podgląd i kreator je wymieniają. Gdy ochrona udostępnienia nie jest znana (udostępnienie ze starszej wersji),
  imiona z inicjałów i skrócone daty osób, które w odpowiedzi wyglądają na chronione, nie nadpiszą danych drzewa.

<!-- zdroj 3.38.0: app:24a07080 src/share-owner.ts listShareChoices (privacyUnknown → jen celý), ownerChangePreview (addedWhole false), relativeBackPacket · src/ui/share-ui.ts renderSharePrivacyBlock (samePrivacyAs, backKeep jen při privacy ≠ full), submitShareDialog keepFull addedSinceShare · src/share.ts looksProtected · strings.ts share.samePrivacyAs, backKeep (samePrivacy a privacyUnknown odstraněny) · dirigent:spec/179 K1.2, K3.1, K5.2, K5.3 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds · 7aeea9b2, 51dce35c src/share-diff.ts heldBack · strings.ts shareDiff.sectionHeldBack, heldBackNote · dirigent:prace/1210-app-ux-opravy C8, C9 -->
<!-- zdroj: app:11d35186, fe52bfb2 src/ui/encryption-ui.ts exportPresetPrivacy, exportLivingCount, src/ui/import-export.ts:589 (applyLivingPrivacy, privacyMarkFor) · bda4fd2c src/ui/share-ui.ts (getBaselinePrivacy ?? Nastavení), strings.ts share.samePrivacy, share.privacyUnknown, share.scopeChanges · src/ui/export-image-ui.ts posterPrivacyMode, :475 (deceased = !living) · 355a550d src/ui/book-ui.ts, strings.ts book.coverProtected, familyPages.privacyWarn · src/ui/family-pages-ui.ts winPrivacy, windowSetLiving · src/ui/person-page-ui.ts pv-compact, strings.ts privacy.compactPrefix, windowLine, personPage.privacyWho · 0ad8f5e9 src/ui/privacy-block.ts windowPrintFooterCss, privacy.printProtected, printPage · 51223455 src/ui/house-page-ui.ts · fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null), table-ui.ts exportPersonListCsv, strings.ts table.exportPrivacyWhat, exportListTitle · src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel) -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts protectForOutput, OUTPUT_STEPS (sharePacket jako share, shared: ručně skrytá poloha domu nikdy; treeHealth z chráněného stromu) · 1e30adb1 src/share-diff.ts (domy, úpravy rodů, seznamy osob; nepovinná pole), src/output-privacy.ts protectTreeLists, strings.ts share.packet houses, lineageFixes, personLists · 8a478dca src/ui/view-print-ui.ts (isPrintShortcut, isPosterView: ne map a table, viewPrintProtected mode ≠ full a žijící, person-page-modal → printPersonPage, beforeprint print-living-note), strings.ts poster.printLiving, printLivingOther · de24f68d src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode), src/ui/tree-health-dialog-ui.ts healthPrivacyLineHtml, strings.ts health.outputsLine · d484e066 src/ui/tree-stats-ui.ts exportTreeStatsCsv (statsExport, SettingsManager.getOutputPrivacy), strings.ts treeStats.export.livingLeftOut · a7493cf5 src/ui/table-view/table-privacy.ts (sloupce výzkumu z chráněných dat) · 4f704057 src/book.ts bookTitlePage (titleData = chráněný strom), src/person-page.ts, src/family-pages.ts (protectResearchRefs) · dd03f315 strings.ts familyPages.selLivingNote · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.2, K1.3, K1.5, K1.6, C3, C7, C8 -->
<!-- zdroj: app:a85c48b3 strings.ts book.coverOmitted, titleAncestorsOnly, titleDescendantsOnly, titleGiftOnly, omitNothing, personPage.omitLeft, giftTree.statShort.omit · src/book.ts:222 (žijící výchozí osoba: název bez jména), :237, :314 · src/person-page.ts:575 · src/gift-guide.ts:229 (omit: jen domácnost a výjimky, omitted) · src/house-page.ts:389 omitLiving · src/settings.ts:816 (omit jako výchozí) -->

<a id="S11.5"></a>
## S11.5 Wyniki dla siebie

Wyniki do kopii zapasowej i przeniesienia zawierają pełne dane wszystkich osób, także żyjących. Gdy drzewo ma osoby
żyjące, mówią to jednym zdaniem: „Zawiera wszystkie dane osób żyjących – do własnej kopii lub przeniesienia, nie do
udostępniania.”

- **Kopia zapasowa danych (JSON)** i **Eksportuj wszystkie drzewa › Eksportuj jako JSON:** zaczynają od **Pełne
  dane** bez pochodzenia i ze zdaniem; blok można zmienić. Chroniona kopia zapasowa nosi oznaczenie
  ([S11.6](#S11.6)).
- **Kopie zapasowe** (okno **Historia kopii zapasowych**): zdanie pod oknem, gdy drzewo ma osoby żyjące
  ([S6.5](S6-tree-from-another-program.md#S6.5)).
- **GEDCOM › Z powrotem do {program}:** bez bloku ochrony; zamiast niego zdanie i liczba: „Plik zawiera dane N
  żyjących osób. Należy tylko do własnego programu.” ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **GEDCOM dla badania:** **Wysyłanie zmian do badania › Eksportuj GEDCOM** ma zdanie w potwierdzeniu.
- **Zapisz do pliku** (szybki zapis, Ctrl+S) się nie zmienia: pełny JSON bez bloku i bez zdania
  ([S8.1](S8-where-the-data-are.md#S8.1)).
- **Badanie:** `strom export gedcom` zapisuje pełny `output/tree.ged` (i plik dla aplikacji Strom) jak dotąd
  i wypisuje zdanie; `strom pack` wypisuje zdanie także. Mówi to pomoc obu poleceń.
- **Granice:** w aplikacji zdanie pojawia się tylko przy drzewie z osobami żyjącymi; badanie wypisuje je przy każdym
  pełnym pliku.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:47500acc src/ui/encryption-ui.ts isSelfFormat (json, all), exportPresetPrivacy (full, origin null), :853 self · src/ui/export-gedcom-ui.ts:196 export-back-living (selfOnly + exportGed.livingNote) · index.html:40323 snapshots-self, src/ui/snapshots-ui.ts:76 · src/ui/research-ui.ts:3388 offerResearchGedcom selfLine · strings.ts privacy.selfOnly, exportGed.livingNote, research.sendHowTitle, sendExportGedcom · research:ccfe4110 src/commands/output.ts (ui.living.all u plného souboru), src/commands/pack.ts, assets/lang/pl.json ui.living.all · dirigent:spec/151 K3.1 -->

<a id="S11.6"></a>
## S11.6 Chroniony plik i jego import

Plik z ochroną osób żyjących mówi, jakim trybem powstał i ilu osób żyjących chroni. Taki plik nigdy nie jest źródłem
zmian drzewa: brakujące dane osób żyjących wyglądałyby na usunięte.

- **Oznaczenie:** GEDCOM w nagłówku `1 _STROM_PRIVACY initials|surname|hidden|omit` i `2 _LIVING N`; JSON i dane
  pliku HTML pole `privacy` (`mode`, `living`). W pliku tryby nazywają się jak w badaniu: Tylko nazwisko `surname`,
  Ukryj imiona i nazwiska `hidden`. Pełne dane i wynik bez osób żyjących nie mają oznaczenia. Chroniony plik nigdy
  nie zawiera połączenia z badaniem.
- **Import w aplikacji:**
  - podsumowanie importu GEDCOM, **Importuj jako nowe drzewo** i pierwszy krok kreatora scalania mówią: „Plik jest
    chroniony ({tryb}): brakuje w nim danych N osób żyjących.”; plik z **Pomiń żyjących** (`omit`, od aplikacji 3.35.0
    i badania 1.40.0): „Plik jest chroniony ({tryb}): pomija N osób żyjących.”;
  - kreator zaczyna od wyboru **Utwórz z tego nowe drzewo**; nowe drzewo nazywa się „{plik} (kopia chroniona)”;
  - przy **Dodaj do drzewa** pierwszy krok dodaje „Osoby żyjące zostaną dodane jako chronione (bez danych).” Połączona
    chroniona osoba nie nadpisuje w drzewie imion, nazwisk ani dat;
  - połączenie pliku JSON z badaniem nie jest przejmowane;
  - chroniony plik badania nigdy nie otwiera się jako drzewo badania ani go nie aktualizuje, a śledzenie na żywo go
    odrzuca; trafia tylko do kreatora importu ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1),
    [A8.6](A8-merging-trees.md#A8.6)).
- **Badanie:**
  - `strom sync` odrzuca chroniony GEDCOM i JSON aplikacji z polem `privacy`: „{plik} to plik z ochroną osób żyjących
    ({tryb}): brakuje w nim danych N osób żyjących — nigdy źródło zmian”, z radą, by wziąć pełny eksport z aplikacji;
  - `strom intake` odkłada go tylko jako materiał i nie przejmuje go do drzewa.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0; `omit` aplikacja 3.35.0, badanie 1.40.0

<!-- zdroj: app:a85c48b3 strings.ts privacy.importProtectedOmit · research:96d9f9d6 src/gedcom/privacy.ts (omit, _STROM_PRIVACY omit) -->
<!-- zdroj: app:47500acc src/privacy.ts PrivacyMark, PRIVACY_MARK_FIELD, privacyFileMode, parsePrivacyFileMode, readPrivacyMark, privacyMarkFor, privacyMarkJson, protectedPersonIds · src/ged-exporter.ts _STROM_PRIVACY, _LIVING · src/ged-parser.ts:5661 privacyMarkOf · src/ui/import-export.ts:607 (bez research), :818 openGedcomGuide protectedImport, :977 gedcom-protected, :1436 pendingImportPrivacy (bez research), :1500 protectedCopyName, :1930 import-tree-protected · src/merge/ui.ts:233 (initialMode new), :726 protectedIds · src/merge/plan.ts:306, :496 · src/merge/write.ts:106 newTreeName · src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge · src/ui/research-ui.ts:2869, :4394, :4990 header.protected · strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName · research:ccfe4110 src/gedcom/privacy.ts jsonPrivacyOf, treeFilePrivacyOf · src/core/sync.ts:1738 tree.protected · src/commands/intake.ts:328 ui.intake.protected · assets/lang/pl.json ui.error.tree.protected -->

<a id="S11.7"></a>
## S11.7 Ochrona w plikach badania

`strom export gedcom` zapisuje jak dotąd pełne pliki do `output/`. Plik do udostępnienia z ochroną osób żyjących
powstaje z opcją `--living` lub według ustawienia `gedcom.living`. Od badania 1.41.0 każdy plik na zewnątrz (`--out`
poza folder badania) chroni osoby żyjące także bez opcji: Inicjałami, jak wyniki aplikacji.

- **Tryby:** `--living initials` (inicjały + rok urodzenia), `surname` (tylko nazwisko), `hidden` (ukryte imiona
  i nazwiska), `omit` (pomiń żyjących, od badania 1.40.0), `full` (pełne dane); działają też nazwy aplikacji
  `minimal` i `anonymous`. Samo `--living` bierze ustawienie `gedcom.living`, a gdy jest pełne, `initials`. Nieznany
  tryb jest błędem.
- **Co zawiera chroniony plik:**
  - osoba żyjąca imię i nazwisko według trybu, płeć i powiązania; przy Inicjałach rok urodzenia;
  - rodzina z żyjącym partnerem partnerów, dzieci i fakt ślubu lub rozwodu; przy Inicjałach rok ślubu. Od badania
    1.41.0 rodzina dwojga chronionych żyjących partnerów roku nie ma; ze zmarłym, w pełni pokazanym (`--for-self`)
    lub jedynym partnerem rok zostaje;
  - na osobę żyjącą nie wskazuje żaden inny rekord; źródło cytowane tylko przez osoby żyjące jest pomijane;
  - zmarli są tacy, jacy byli;
  - nagłówek ma oznaczenie ([S11.6](#S11.6)) i nie ma połączenia z badaniem.
- **`--living omit`** (od badania 1.40.0; także ustawienie `gedcom.living omit`): osoby żyjącej nie ma w pliku i nie
  wskazuje na nią żaden rekord.
  - rodzina zmarłych zostaje cała; rodzina samych osób żyjących odpada;
  - zmarłe dziecko żyjącego rodzica zostaje w rodzinie ze zmarłym rodzicem;
  - rodzina, w której została jedna osoba, odpada;
  - nagłówek `1 _STROM_PRIVACY omit` i `2 _LIVING N` (ile osób żyjących pominął).
- **Dokąd trafia:**
  - bez `--out`: `output/tree-<tryb>.ged` (z `--research G…` `output/G…-<tryb>.ged`, dla aplikacji
    `…-strom-<tryb>.ged`). Takie pliki są w `.gitignore` i nigdy nie trafiają do historii badania;
  - `--out <plik>` poza folder badania; chroniony plik w inne miejsce folderu badania jest błędem („plik z ochroną
    osób żyjących trafia do folderu badania tylko jako {file} (nigdy do historii)”). Ścieżka do własnego pliku
    w `output/` w innym zapisie (wielkie litery, link) jest zapisywana jako ten plik.
- **Ustawienie `gedcom.living`** („Ochrona osób żyjących w plikach GEDCOM na zewnątrz”; do badania 1.40.0 domyślnie
  pełne dane):
  - `--out` bez `--living` zapisuje według niego;
  - gdy nie jest pełne, `strom export gedcom` bez `--out` i `--living` zapisuje obok pełnych plików także chroniony.
  - **Od badania 1.41.0:** nieustawione oznacza dla pliku na zewnątrz (`--out` poza folder badania) Inicjały;
    wszystkie dane osób żyjących tylko z `--living full` lub ustawieniem `full`. `--out` do folderu badania bez
    ustawienia zapisuje w pełni jak dotąd. Pliki w `output/` zostają pełne, a chroniony plik obok nich powstaje
    tylko z ustawieniem, które nie jest pełne. `strom config get gedcom.living` (także `strom config where`
    i `--json`) mówi przy nieustawionym „initials (a file going out) · full (output/)”.
- **Wypis:** przy chronionym pliku „chronione: N osób żyjących ({tryb})”. Przy pełnym pliku zdanie z [S11.5](#S11.5)
  i wskazówka „→ plik do udostępnienia z ochroną osób żyjących: strom export gedcom --living”, gdy chroniony nie
  powstał.
  - **Od badania 1.40.0** każdy chroniony plik mówi zdaniem aplikacji, ile osób żyjących zawiera i jak: „W eksporcie
    są 3 osoby żyjące: inicjały + rok urodzenia”; przy `omit` „W eksporcie jest 0 osób żyjących: pomiń żyjących
    (pominięto 3 osoby żyjące)”.
- **`--research G…`** daje tylko osoby jednego badania: osobę centralną, jej przodków i partnerów. Pomija rodzeństwo
  i boczne gałęzie. Osoby żyjące chroni tylko `--living`; obie opcje działają razem.
- **Granice:** `output/tree.ged` zostaje pełny i w historii jak dotąd. Aplikacja niczego z tego nie wywołuje; dotyczy
  to tylko terminala.
- **Od badania nowszego niż 1.46.0:** `--living` pisze tak jak ochrona także imiona i nazwiska żyjących w tekstach
  zmarłych, tak samo jak aplikacja ([S11.2](#S11.2)).
- **Obsługa:** terminal: `strom export gedcom --living [tryb]`, `--out`; `strom config set gedcom.living <tryb>`
  (także `--for-tree`, zmienna `STROM_GEDCOM_LIVING`); przykłady `strom export gedcom --living --out
  ~/Desktop/horakovi.ged` i `strom export gedcom --for standard --living surname`.
- **Obowiązuje od:** badanie 1.38.0; `omit` i zdanie o liczbie badanie 1.40.0; domyślne Inicjały pliku na
  zewnątrz i rok ślubu dwojga żyjących badanie 1.41.0

<!-- zdroj: research:330e7f7d src/commands/output.ts export gedcom (out bez living: settingSet ? setting : holdsPath ? full : initials; beside jen s nastavením), help --out, src/core/config.ts gedcom.living (popis nenastaveného) · 84ac31c4 src/commands/setup.ts GEDCOM_LIVING_UNSET, FALLBACKS gedcom.living · b6d5bc7c src/gedcom/privacy.ts protectGedcom (bothLiving → MARR bez DATE) · CHANGELOG.cs.md výzkumu 1.41.0 „Žijící chránění v souboru ven“ · dirigent:spec/166 K1.7, B3 -->
<!-- zdroj: research:96d9f9d6 src/gedcom/privacy.ts (omit: bez záznamu žijících a odkazů, rodina zemřelých celá, rodina žijících pryč, zemřelé dítě se zemřelým rodičem, rodina jedné osoby pryč), _STROM_PRIVACY omit + _LIVING · src/core/config.ts gedcom.living omit · assets/lang/cs.json ui.export.living, ui.export.living.omit, ui.living.mode.omit, ui.error.export.living.mode.hint · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ -->
<!-- zdroj: research:ccfe4110 src/gedcom/privacy.ts LIVING_MODES, MODE_ALIASES, livingModeOf, protectGedcom · src/commands/output.ts gedFile (-<režim>), IGNORE (output/*-<režim>.ged), export gedcom (setting, living, beside, holdsPath, pathForms, export.living.in-tree, export.living.mode, inTree bez living, ui.export.living, ui.living.all, ui.export.living.hint), help --research, --living, --out · 8a0fed12 (vlastní soubor output/ pod jiným zápisem, odkazy) · src/core/config.ts:376 gedcom.living (STROM_GEDCOM_LIVING, tree, výchozí full) · src/core/phrases.ts log.setting.name.gedcom.living · assets/lang/pl.json ui.living.mode.*, ui.error.export.living.in-tree · strom help export gedcom · research:1d1c4da0 -->

<a id="S11.8"></a>
## S11.8 Rodowód osoby z pliku badania

`strom export gedcom --person <kto> --out <plik>` zapisuje do pliku GEDCOM rodowód jednej osoby: ten sam wycinek co
**Rodowód osoby** w aplikacji ([A7.9.1](A7-book-pages-and-export.md#A7.9.1),
[A7.9.6](A7-book-pages-and-export.md#A7.9.6)). To wynik na zewnątrz: osoby żyjące są w nim zawsze chronione.

- **Kogo plik zawiera:** przodków osoby, jej potomków i rodzeństwo, potomków przodków do głębokości `--depth`
  i partnerów ich wszystkich.
  - `--depth none` (bez rodzin przodków), `cousins` (do kuzynów), `second` (do kuzynów drugiego stopnia, domyślnie),
    `all` (wszystkie);
  - osoba to `P…` lub imię i nazwisko.
- **Jaki to plik:** otwiera się na osobie, nie zawiera żadnego połączenia z badaniem (ani oznaczeń drzewa i jego
  historii) i nigdy nie wraca przez `strom sync` ([S11.6](#S11.6)).
- **Osoby żyjące:** chronione według `--living`, w przeciwnym razie według ustawienia `gedcom.living`, a gdy jest
  pełne, inicjałami (Inicjały + rok urodzenia). Wszystkie tryby z [S11.7](#S11.7), także `omit`.
- **`--for-self`:** plik jest dla tej osoby: ona sama, jej partner (nie rozwiedziony ani nie w separacji) i dzieci są
  w pełni, pozostałe osoby żyjące chronione. Wypis mówi to osobno („W eksporcie są 4 osoby żyjące: 3 w pełni (osoba,
  dla której jest plik, partner i dzieci), pozostałe: inicjały + rok urodzenia”).
- **Wypis:** „Drzewo genealogiczne osoby Jan Horák (P0001): 48 osób · rodziny przodków: do kuzynów drugiego stopnia”
  i zdanie o liczbie osób żyjących ([S11.7](#S11.7)).
- **Granice:**
  - tylko z `--out` poza folderem badania („drzewo genealogiczne osoby zapisuje się tylko z --out, poza folderem
    badania”, „drzewo genealogiczne osoby trafia tylko poza folder badania (nigdy do historii)”);
  - `--person` i `--research` to dwa wycinki drzewa: tylko jeden z nich; `--depth` i `--for-self` należą do
    `--person`;
  - działa z `--for standard` i także z `--for strom`.
- **Obsługa:** terminal: `strom export gedcom --person P0001 --out ~/Desktop/horakovi.ged`,
  `strom export gedcom --person P0001 --for-self --out ~/Desktop/rodokmen.ged`, `--depth all`. Aplikacja: Eksport ›
  **Co eksportować** › **Rodowód osoby…** ([A7.9.6](A7-book-pages-and-export.md#A7.9.6)).
- **Obowiązuje od:** badanie 1.40.0

<!-- zdroj: research:3d479478, 96d9f9d6, 1b537765 src/commands/output.ts (--person, --depth, --for-self, export.person.out, export.person.in-tree, export.person.alone, export.person.research, export.person.depth) · assets/lang/cs.json ui.export.person, ui.export.person.depth.*, ui.export.person.self, ui.export.living.self, ui.export.living.omit.self, ui.error.export.person.* · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ · dirigent:spec/093 U5 -->

<a id="S11.8.1"></a>
### S11.8.1 Rodowód osoby rozszerzony do dalszych badań

`--extended` dodaje do rodowodu osoby rodziny spoza drzewa ([R10.4](R10-people-and-hypotheses.md#R10.4)), które
badanie połączyłoby z kimś z wycinka, razem z hipotezą połączenia. Reguła jest taka sama jak przy wyborze
**Rozszerzony – także osoby spoza drzewa do dalszych badań** w aplikacji
([A7.9.7](A7-book-pages-and-export.md#A7.9.7)). Plik jest dla tego, kto będzie kontynuował badanie.

- **Które rodziny:** rodzina spoza drzewa trafia do pliku cała, gdy otwarta hipoteza łączy ją z osobą wycinka.
  - liczy się tylko to, kogo hipoteza dotyczy, i kogo połączyłyby powiązania jej wersji; numer osoby (P…) tylko
    w tekście pytania lub wersji nie dodaje rodziny;
  - rozstrzygnięta ani porzucona hipoteza nie dodaje rodziny;
  - rodzina, której żadna otwarta hipoteza nie łączy z wycinkiem, i pozostałe osoby spoza wycinka zostają poza
    plikiem, jak bez tej opcji.
- **Ślad badania:**
  - osoba wycinka, z którą hipoteza połączyłaby rodzinę, dostaje notatkę (NOTE): „Hipoteza badań H… (otwarta) –
    pytanie”, „Wersje: A – …; B – …” i „Możliwe połączenie: …” (osoby rodziny, które hipoteza wymienia, inaczej cała
    rodzina);
  - każda osoba rodziny dostaje „Rodzina spoza drzewa (badania): możliwe połączenie – Josef Horák, hipoteza H…”;
  - teksty śladu są w języku badania;
  - plik dla aplikacji Strom (`--for strom`) ma obok notatek znaczniki `_STROM_EDGE` i `_STROM_ISLAND`, tylko
    z hipotezami i połączeniami; aplikacja czyta je przy imporcie ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)).
    Plik dla innych programów zawiera tylko notatki;
  - zadania, oczekiwania, wyszukiwania i robocze notatki hipotez nie trafiają do pliku. Plik nadal nie zawiera
    żadnego połączenia z badaniem.
- **Ochrona osób żyjących** dotyczy dodanych osób tak samo jak pozostałych osób pliku ([S11.8](#S11.8)) i ma
  pierwszeństwo przed śladem:
  - chroniona osoba wycinka nie dostaje notatki hipotezy; połączenie z nią zawiera tylko notatka przy osobach
    rodziny, z imieniem i nazwiskiem tak, jak je pisze plik (inicjały, „Osoba żyjąca” z nazwiskiem lub bez), przy
    `omit` „osoba żyjąca (pominięta)”;
  - znaczniki wymieniają tylko osoby, które mają w pliku swój numer;
  - pytania i wersje hipotez są chronione tak samo jak w aplikacji ([S11.2](#S11.2)).
- **Wypis:** pod wierszem rodowodu osoby „rozszerzony dla badań: 2 rodziny spoza drzewa (7 osób) z hipotezami, które by
  je połączyły”, bez takiej rodziny „brak rodzin spoza drzewa do połączenia”. `--json` ma przy `person` pole
  `extended` z liczbą rodzin (`families`) i osób (`people`); osoby pominięte z `omit` się nie liczą.
- **Granice:**
  - `--extended` działa tylko z `--person` („--extended należy do --person”);
  - bez tej opcji, albo gdy nie przybędzie żadna rodzina, plik jest taki sam jak bez niej;
  - inne badanie przejmie taki plik razem z hipotezami ([R11.3.1](R11-material-from-the-user.md#R11.3.1)).
- **Obsługa:** terminal: `strom export gedcom --person P0001 --extended --for strom --out ~/Desktop/horakovi.ged`.
  Aplikacja: Eksport › **Co eksportować** › **Rodowód osoby…** › **Rozszerzony – także osoby spoza drzewa do dalszych
  badań** ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)).
- **Obowiązuje od:** badanie 1.41.0

<!-- zdroj: research:5a92c385, d626a5d1 src/core/extendedcut.ts extendedCut (skupina A: ostrov, jehož otevřená hypotéza spojuje jeho osoby s výřezem, celý), fieldPeople/byFields (jen subject a links variant, ne P… v textu), extendedTrace (NOTE hlavy u kotvy jen linked, traceIsland u osob rodiny, _STROM_EDGE/_STROM_ISLAND jen opts.strom a jen linked, fileName podle režimu, traceOmitted), livingNames (port aplikace) · src/core/edge.ts treeEdges (jen hypotézy state open) · src/gedcom/labels.ts traceHead, traceOpen, traceVersions, traceJoin, traceIsland, traceOmitted (cs/en/de/pl, tree.lang) · src/gedcom/export.ts traceLines (strict → jen NOTE), HEAD SOUR STROM_RESEARCH, untied bez _STROM_TREE · src/commands/output.ts personAsked (extended jen s --person: export.person.alone), writeTreeGed (persons = cut ∪ added, trace jen s rodinami, extended.people bez omit), help export gedcom (--extended, příklad) · assets/lang/cs.json ui.export.person.extended, ui.error.export.person.alone · test/cli/extended-cut.test.ts · dirigent:spec/163 U2 · dirigent:prace/1203-vyzkum-163-u2, 1203-vyzkum-163-u2-opravy › Výsledek (bez volby bajtově shodné, aplikace stopu přečte) -->
