<a id="A5"></a>
# A5 Kontrola drzewa

Co aplikacja sprawdza w drzewie, z jakimi progami i co można zrobić z wynikiem: naprawić, oznaczyć jako **To nie
błąd** albo zostawić do oceny badaniu. Opisuje aplikację Strom 3.21.2 (i badanie 1.25.2); co doszło później, ma przy
sobie numer wersji. **Kontrola drzewa** z raportem i kontrolami AI ([A5.1](#A5.1) do
[A5.1.9](#A5.1.9)), kontrole domów ([A5.10](#A5.10)) oraz `strom health` ze `strom audit` ([A5.9](#A5.9),
[A5.9.1](#A5.9.1)) opisują aplikację 3.33.0 i badanie 1.38.0, podobnie jak objaśnienie poszczególnych kontroli
([A5.11](#A5.11) do [A5.13](#A5.13)).
Badanie ma własną kontrolę `strom check` ([R5](R5-conflicts.md)). Nie jest tu opisana, poza miejscami, w których
obie się zgadzają.

**Co dzieje się przy Kontroli drzewa:**

1. Wybór **Kontrola drzewa** określa zakres: całe drzewo, linię albo osobę ([A5.1.2](#A5.1.2)). Przy drzewie
   z działającym badaniem oferuje też kontrole AI ([A5.1.6](#A5.1.6)).
2. **Rozpocznij kontrolę** (bez kontroli AI **Utwórz raport**): aplikacja od razu oblicza kontrolę danych i kontrole
   wbudowane ([A5.11](#A5.11)), w przeglądarce, bez AI i bezpłatnie.
3. Jednocześnie pyta działające badanie o jego wiersze i kroki ([A5.12](#A5.12)). Badanie oblicza je samo, bez
   agenta; aplikacja czeka najwyżej 4 s.
4. Z obu części składa raport: podsumowanie, co hamuje rozwój drzewa, zalecane kroki w stałej kolejności, błędy
   w danych i wiersze kontroli ([A5.1](#A5.1)).
5. Z zaznaczonymi kontrolami AI wysyła badaniu jedno zadanie na początek kolejki. Wykona je agent badania
   w następnej sesji i zużyje przy tym subskrypcję AI ([A5.13](#A5.13)). Ustalenia pokazują się w raporcie
   w miarę, jak przybywają.

- **Co się zapisuje:** raport w danych drzewa: zakres, liczby, wiersze kontroli i kroki. Drzewo trzyma nowy raport
  i jeden poprzedni ([A5.1.5](#A5.1.5)), od aplikacji 3.39.0 dwa z każdego zakresu ([A5.1.10](#A5.1.10)). Lista
  błędów w danych się nie zapisuje; oblicza się ponownie przy każdym
  otwarciu raportu. Kontrola AI, jej ustalenia i decyzje o nich są w badaniu (raport C…); raport w aplikacji tylko
  do niej odsyła.
- **Co się nie zmienia:** ani drzewo, ani badanie. Poprawkę robi człowiek albo agent, dopiero po akceptacji
  ustalenia, jako zadanie kolejki ([A5.1.8](#A5.1.8)).

<a id="A5.1"></a>
## A5.1 Kontrola i jej wyniki

**Kontrola drzewa** przechodzi drzewo i składa raport: co hamuje drzewo, jakie kroki zaleca i jakie błędy w danych
znalazła. Samego drzewa nie zmienia. Raport zapisuje w danych drzewa ([A5.1.5](#A5.1.5)).

| Część raportu | Co pokazuje |
|---|---|
| **Podsumowanie** | jedno zdanie: „Kontrola nie znalazła niczego, co hamuje drzewo.”, „Kontrola zaleca 3 kroki.” albo „Nic nie hamuje drzewa; w błędach w danych są rzeczy do sprawdzenia.” |
| **Co hamuje rozwój drzewa** | niepołączone rodziny („2 rodziny nie są połączone z drzewem”, **Struktura ›**) i kroki, na których stoją badania ([A5.1.4](#A5.1.4)) |
| **Zalecane kroki** | co zrobić i w jakiej kolejności ([A5.1.3](#A5.1.3)) |
| **Błędy w danych** | wyniki kontroli danych ([A5.2](#A5.2) do [A5.6](#A5.6), [A5.10](#A5.10)) |
| **Ustalenia AI** | kontrola AI badań w toku i jej ustalenia do akceptacji lub odrzucenia ([A5.1.7](#A5.1.7), [A5.1.8](#A5.1.8)) |
| **Wbudowane kontrole** | wiersz każdej kontroli z jej wynikiem ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)) |
| **Od ostatniej kontroli** | co się zmieniło od ostatniego raportu tego samego zakresu ([A5.1.5](#A5.1.5)) |

Każdy wynik w **Błędy w danych** ma wagę:

| Waga | Podsekcja | Znaczenie |
|---|---|---|
| błąd | **Błędy** | dane sobie przeczą albo są uszkodzone ([A5.2](#A5.2), [A5.3](#A5.3), [A5.4](#A5.4)) |
| do sprawdzenia | **Do sprawdzenia** | nietypowa wartość, mało prawdopodobna, ale możliwa; warto ją sprawdzić |
| info | **Wskazówki** | „To nie są błędy. Wskazówki, które mogą pomóc w poszukiwaniach.” ([A5.5](#A5.5), [A5.6](#A5.6)) |

- **Granice:**
  - Kontrola danych działa za każdym razem, gdy raport się otwiera. Wyniki w **Błędy w danych** są zawsze z tej
    chwili.
  - Nad wynikami jest podsumowanie („2 błędy, 1 do sprawdzenia, 3 wskazówki.”), **Napraw wszystko (n)**
    ([A5.1.1](#A5.1.1)) i wybór **Wszystkie** · **Błędy** · **Do sprawdzenia** · **Tropy** z liczbami. Wybór bez
    wyników pokazuje „Nic do sprawdzenia.”
  - Wyniki tego samego rodzaju tworzą grupę, uporządkowaną według wagi, wielkości i nazwy. Otwarta jest tylko grupa
    z błędem.
    Powyżej 50 wyników kolejne pokazują się po 20. Na telefonie (do 640 px) **Wskazówki** są zwinięte, jeśli są też
    błędy lub wyniki do sprawdzenia.
  - Osób zastępczych się nie zgłasza. Wynik oznaczony **To nie błąd** ([A5.7](#A5.7)) nie jest liczony ani
    pokazywany.
  - Drzewo tylko do odczytu wyniki tylko pokazuje („Drzewo jest tylko do odczytu. Wyniki można przeglądać, ale nie
    naprawiać ani oznaczać.”). Raport można przeczytać, kroków uruchomić nie. Przy innym niż otwarte drzewie naprawa
    lub oznaczenie najpierw drzewo otwiera.
  - **Od aplikacji 3.27.0:** waga, która wcześniej nazywała się „ostrzeżenie”, nazywa się **do sprawdzenia**, także
    w podsumowaniach i liczbach. Widok Tabela pokazuje wyniki bezpośrednio w komórkach, a wynik oznaczony **To nie
    błąd** jako **nietypowe** ([A6.7.5](A6-views.md#A6.7.5)).
  - **Od aplikacji 3.27.0:** sekcja błędów i wyników do sprawdzenia nazywa się **Do sprawdzenia** (wcześniej
    **Problemy**). Drzewo bez nich ma „Nic do sprawdzenia”, ze wskazówkami „Nic do sprawdzenia. 3 wskazówki.”
  - **Od aplikacji 3.28.0:** w **Do sprawdzenia** jest grupa **Wspólne wydarzenia**: kopie jednego wspólnego
    wydarzenia, których wspólne dane się różnią, z **Ujednolić…** i **Odłącz różniącą się kopię**
    ([A10.3](A10-shared-events.md#A10.3)).
  - **Od aplikacji 3.33.0:** błędy mają własną podsekcję **Błędy**. W **Do sprawdzenia** zostają wyniki do
    sprawdzenia.
  - **Od aplikacji 3.33.0:** w trybie przeglądania **Kontrola drzewa** się nie otwiera, ani klawiszem, ani
    odnośnikiem; **Przegląd drzewa** nie ma sekcji **Jakość danych** ([A9.9](A9-using-the-app.md#A9.9)). Od
    aplikacji 3.39.0 w trybie przeglądania można przeczytać zapisany raport ([A5.1.10](#A5.1.10)).
  - **Od aplikacji 3.39.0:** **Akcje** mają **Kontrola drzewa** zamiast **Jakość danych**; liczby brzmią wszędzie tak
    samo („2 błędy, 7 do sprawdzenia · 11 wskazówek”), a drzewo tylko ze wskazówkami ma podsumowanie „Kontrola nie
    znalazła niczego, co hamuje drzewo.” ([A5.1.10](#A5.1.10)).
- **Obsługa:** **Akcje › Kontrola drzewa** ([A5.1.10](#A5.1.10)); **Przegląd drzewa → Jakość danych → Kontrola
  drzewa** ([A5.8](#A5.8)): **Sprawdź drzewo…** (tylko w otwartym drzewie) i **Raporty ›**. Wprost do **Błędy
  w danych** prowadzą **Pokaż w raporcie ›** i „n wskazówek ›” (tylko **Wskazówki**) w bloku **Błędy w danych** oraz
  karta z błędami w **Na czym się skupić**. Kontrolę osoby i linii opisuje [A5.1.2](#A5.1.2).
  Od aplikacji 3.27.0 także **Jakość danych ›** w dymku wyniku w widoku Tabela: otwiera **Błędy w danych** na grupie
  tego wyniku (przy wyniku oznaczonym **To nie błąd** na liście oznaczonych).
  Po imporcie i po scaleniu: [A5.4](#A5.4).
- **Obowiązuje od:** aplikacja 1.0.0; sekcje **Problemy** i **Wskazówki** aplikacja 3.17.0; nazwa **do sprawdzenia**
  i odnośnik z widoku Tabela aplikacja 3.27.0; sekcja **Do sprawdzenia** i „Nic do sprawdzenia” aplikacja 3.27.0;
  **Kontrola drzewa** z raportem i podsekcja **Błędy** aplikacja 3.33.0 (wcześniej okno **Walidacja drzewa**)

<!-- zdroj: app:src/validation.ts:83 validateTreeData, :1370 groupValidationIssues · strings.ts treeManager.valProblems, valLeads, leadsIntro, valReadOnly, valShowMore · 3.27.0: app:59a8eed0 strings.ts treeManager.validationWarnings „k ověření“, summaryErrors, summaryNoErrors, treeOverview.countWarnings · src/ui/table-view/table-bubble.ts (Kvalita dat ›) · table.sev.* · commit e530019b · „K ověření“: strings.ts treeManager.valProblems, commit 79764eba; „Nic k ověření“: validationPassed, summaryLeadsOnly, commit b1cbe546 (T54 G15) · 3.33.0: app:988b0f86 src/tree-health.ts buildBuiltinReport, healthSummary · src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData při každém otevření, storeHealthReport), oddíly secSummary…secCompare, holdsParts · src/ui/tree-health-errors-ui.ts (LONG_GROUP 50, GROUP_STEP, isPhone 640 px, chipy filterAll/filterErrors/filterWarnings/filterLeads, pododdíly error/warning/trace, nothingToCheck) · src/ui/tree-overview.ts health, health-report, validation, validation-leads · strings.ts health.* · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ · commity 2ecf9e43, 1b446bf4 · režim prohlížení: app:ae207f3a src/ui/tree-health-dialog-ui.ts guardEdit('check'), tree-overview.ts BROWSE_HIDDEN quality -->

<a id="A5.1.1"></a>
### A5.1.1 Naprawa jednym kliknięciem

Niektóre wyniki mają przycisk **Napraw**; podsumowanie nad wynikami ma **Napraw wszystko (n)** dla wszystkich wyników,
które da się naprawić. Naprawa to jeden krok wstecz („naprawa z kontroli drzewa”) i zapisuje się w historii zmian.

- Pod **Napraw wszystko (n)** jest, co zostanie naprawione, z liczbami, tylko dla rodzajów, które drzewo ma: „Do
  naprawy: uszkodzone powiązania między osobami a związkami (2); związek osoby z samą sobą – zostanie usunięty (1);
  zduplikowany związek – zostanie połączony z pierwszym, dzieci zostają (1); miejsce zapisane na kilka sposobów –
  zostanie ujednolicone do najczęstszego zapisu (3). Pozostałe wyniki pozostaną bez zmian.” W drzewie tylko do
  odczytu nie ma ani przycisku, ani tego wiersza.
- **Od aplikacji 3.33.0:** **Napraw** i **Napraw wszystko (n)** są w części **Błędy w danych** raportu; krok wstecz
  nazywa się „naprawa z kontroli drzewa” (wcześniej „naprawa z walidacji”).

| Wynik | Co zrobi naprawa |
|---|---|
| Odwołanie do nieistniejącego rekordu, uczestnik bez osoby | usunie odwołanie |
| Rodzic nie ma odwołania do dziecka, dziecko do rodzica, osoba do związku | uzupełni brakujące odwołanie (rodziców tylko dziecku z mniej niż 2 rodzicami) |
| Związek osoby z samą sobą | usunie go |
| Zduplikowany związek | zostawi pierwszy, dzieci przeniesie do niego |
| Jedno miejsce zapisane na kilka sposobów | przepisze wszystkie zapisy na najczęstszy |

- **Obowiązuje od:** aplikacja 1.1.0; naprawa miejsc 1.10.0; wiersz pod **Napraw wszystko (n)** aplikacja 3.27.0

<!-- zdroj: app:src/data.ts:4071 FIXABLE_TYPES, :4097 repairValidationIssue · strings.ts treeManager.valFix, valFixAll · řádek: src/ui/tree-stats.ts fixAllNoteText (orphaned*/missing* → links, selfPartnership, duplicatePartnership, placeSpelling), strings.ts treeManager.valFixAllNote, jen bez ro, commit 79764eba (T54 G15) · 3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts validation-fix-all-btn, fixAllNoteText · strings.ts undo.repairedIssue „oprava z Kontroly stromu“ -->

<a id="A5.1.2"></a>
### A5.1.2 Zakres i gdzie uruchamia się kontrolę

**Sprawdź drzewo…** otwiera wybór **Kontrola drzewa**: nazwę drzewa, liczbę osób (przy drzewie z badania „· badania
połączone”), **Zakres**, listę **Wbudowane kontrole** („Zawsze włączone, bez AI, bezpłatne, od razu.”) i część
**Kontrole AI** ([A5.1.6](#A5.1.6)). **Utwórz raport** uruchamia kontrolę i otwiera raport; z zaznaczoną kontrolą AI
przycisk nazywa się **Rozpocznij kontrolę**.

| Zakres | Co kontrola przechodzi |
|---|---|
| **Całe drzewo** | całe drzewo (domyślnie) |
| **Linia ▾** („Wybierz linię”) | osobę linii badania i jej przodków albo jej potomków; przy linii jednej osoby tę osobę, jej rodziców, dzieci i partnerów |
| **Osoba ▾** („Wybierz osobę do kontroli”) | jedną osobę |

- **Granice:**
  - **Linia ▾** jest tylko przy drzewie z badania, które ma linie i właśnie działa. **Osoba ▾** działa tylko
    w otwartym drzewie, nie w zapisanym HTML ([A7.7](A7-book-pages-and-export.md#A7.7)).
  - Węższy zakres zawęża **Błędy w danych**, **Kompletność i dowody** i liczbę osób. **Struktura**,
    **Bezpieczeństwo danych**, **Miejsca do określenia** i **Domy** zostają dla całego drzewa. Wiersze badań dla
    całego drzewa mają „całe drzewo” ([A5.1.4](#A5.1.4)).
  - Linię, której osoby drzewo nie zna, sprawdza się jako całe drzewo.
  - Osoba bez numeru badania (P…) nie ma wierszy badań.
  - Lista **Wbudowane kontrole** ma **Domy** tylko w drzewie z numerami domów ([A5.10](#A5.10)).
  - Raport po imporcie lub scaleniu ma w wyborze (**Sprawdź ponownie…**) dodatkowo zakres **Co dodał import** albo
    **Co dodało scalenie** ([A5.4](#A5.4)).
- **Obsługa:**
  - **Przegląd drzewa → Jakość danych → Kontrola drzewa → Sprawdź drzewo…**;
  - w menu osoby **Sprawdź osobę…** (zakres **Osoba**);
  - na stronie osoby w części badania **Kontrola osoby ›** z „ostatnio 12.3.2025”, gdy osoba ma już raport
    (zakres **Osoba**);
  - w menu **⋯** linii **Sprawdź linię…** (zakres **Linia**).
  - od aplikacji 3.39.0 **Akcje › Kontrola drzewa** › **Sprawdź…**; na stronie osoby wiersz **Kontrola osoby**
    ze **Sprawdź…** ([A5.1.10](#A5.1.10)).
  - **Sprawdź osobę…** i **Kontrola osoby ›** są tylko przy drzewie z badania, nie w zapisanym HTML i od aplikacji
    3.33.0 także nie w trybie przeglądania ([A9.9](A9-using-the-app.md#A9.9)).
    **Sprawdź osobę…** nie ma przy osobie zastępczej. Zapisana strona osoby wiersza nie ma.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:988b0f86 src/ui/tree-health-dialog-ui.ts openTreeHealthDialog, healthDialogHtml (seg tree/line/person, line jen meta.research && treeLines, person disabled !active, builtinsTitle, builtinsNote, dlgSub), healthCheckAgain · src/ui/tree-health-ui.ts scopePeople, healthFacts (people → errors, noSource, persons) · src/tree-health.ts healthSourcesFor (narrowing errors, evidence, ancestors; safety, places, houses celý strom) · app:63230199 src/ui/tree-health-dialog-ui.ts (srcHouses jen hasNumberedHouse) · app:33725830 strings.ts health.startCheck · ověřeno na app:c10e7295 · src/research-health.ts healthBuiltinScopeParam (person:P…, line:G…) · src/ui/research-directions-ui.ts directionPersonIds, directionHealthItem · src/ui/context-menu.ts menuPerson · src/ui/card-signals-ui.ts · src/ui/person-page-ui.ts health:person, pageRow, pageLast · strings.ts health.scopeLabel, segTree, segLine, segPerson, pickLine, pickPerson, menuPerson, menuLine, pageRow, createReport · commit 1b446bf4 -->

<a id="A5.1.3"></a>
### A5.1.3 Wbudowane kontrole i zalecane kroki

Wbudowane kontrole aplikacji działają zawsze. Każda ma w raporcie wiersz; gdzie coś znalazła, daje zalecany krok.

| Kontrola | Wiersz w raporcie | Zalecany krok · przycisk |
|---|---|---|
| **Błędy w danych** | liczby („… (bez „to nie błąd”)”), **Błędy w danych ›** | „3 błędy w danych” · **Pokaż błędy**; tylko błędy, nie wyniki do sprawdzenia i wskazówki |
| **Kompletność i dowody** | „bez źródła 12 z 80 osób”, **Jakość danych ›** | „12 osób bez źródła” · **Pokaż w drzewie** |
| **Struktura** | „24 związki · 2 niepołączone części” albo „24 związki. Wszystkie osoby są połączone w jedną rodzinę.”, **Jakość danych ›** | „Niepołączone części: 2” · **Podziel na rodziny** |
| **Bezpieczeństwo danych** | „kopia w pliku 4.2.2025”, „jeszcze nie zapisane do pliku” albo „nieznane na tym urządzeniu” | „Drzewo nie jest zapisane do pliku od 40 dni” · **Zapisz kopię** |
| **Pokrycie przodków** | „od Jan Horák: pradziadkowie znanych 5 z 8”, „od Jan Horák: żadne znane pokolenie nie ma luki” albo „nie wybrano osoby”, **Przodkowie ›** | „Dziadkowie (Jan Horák): znanych 3 z 4” · **Pokaż przodków** |
| **Miejsca do określenia** | liczba miejsc bez położenia albo „każde miejsce ma położenie”, **Miejsca ›** | „4 miejsca bez położenia” · **Określ miejsca** |
| **Domy** | „każdy dom z historią ma położenie” albo „2 do sprawdzenia, 1 wskazówka”, **Błędy w danych ›** ([A5.10](#A5.10)) | – |

- **Granice:**
  - **Bezpieczeństwo danych** daje krok od 30 dni bez zapisu do pliku i tylko wtedy, gdy drzewo ma niezapisane
    zmiany. Dni liczą się od ostatniego zapisu do pliku, inaczej od założenia drzewa. W zapisanym HTML stan jest
    nieznany.
  - **Pokrycie przodków** szuka pierwszego pokolenia, w którym brakuje przodków. W zakresie **Osoba** liczy od
    sprawdzanej osoby, w zakresie **Linia** od osoby początkowej linii, inaczej od osoby na pierwszym planie otwartego
    drzewa, a bez niej od osoby domyślnej. Krok jest tylko do pradziadków (3. pokolenie).
  - **Domy** ma tylko drzewo z numerami domów. Wiersz liczy wyniki kontroli domów tak, jak pokazuje je **Błędy
    w danych**, bez wyników oznaczonych **To nie błąd**.
  - Kolejność kroków: najpierw bezpieczeństwo danych, potem to, co hamuje badania, potem wiarygodność, na końcu
    rozwój drzewa: kopia · linia stoi · stare prośby · decyzje · pusta kolejka · błędy w danych · poprawki Stromu ·
    weryfikacja linii · spójność badań · osoby bez źródła · końce gałęzi · materiały · przodkowie · miejsca ·
    niepołączone części. Kroki badań opisuje [A5.1.4](#A5.1.4). Po zakończonej kontroli AI kolejność może zmienić AI
    ([A5.1.9](#A5.1.9)).
  - Pokazuje się pierwszych 10 kroków, kolejne za „i 4 kolejne kroki ›”.
- **W wyborze:** lista **Wbudowane kontrole** w wyborze **Kontrola drzewa** ([A5.1.2](#A5.1.2)) wymienia kontrole
  w tej kolejności: **Błędy w danych**, **Kompletność i dowody**, przy drzewie z badania, które wysyła swoje wiersze,
  10 wierszy badania od **Pewność danych z badania** po **Wzrost drzewa** ([A5.1.4](#A5.1.4)), potem **Struktura**,
  **Bezpieczeństwo danych**, **Pokrycie przodków**, **Miejsca do określenia** i w drzewie z numerami domów **Domy**.
  Z wierszami badania to 16 pozycji (z domami 17), bez nich 6 (7). Od aplikacji 3.37.0 przy wyłączonym badaniu
  wiersze badania są na liście wyszarzone.
- **Obsługa:** czego szuka każda kontrola i co można zrobić z jej wynikiem: [A5.11](#A5.11).
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: ve volbě: app:c10e7295, a4d0487a src/ui/tree-health-dialog-ui.ts healthDialogHtml (app: secErrors, srcEvidence, srcStructure, srcSafety, srcAncestors, srcPlaces, srcHouses jen hasNumberedHouse; withResearch part ok|off: app[0..1] + RESEARCH_HEALTH_ROWS + app[2..]; off zašedlé bb85891d, v3.37.0; researchRows 1b446bf4, v3.33.0) · src/research-health.ts RESEARCH_HEALTH_ROWS (10) · strings.ts health.builtinsTitle, builtinsNote -->
<!-- zdroj: app:988b0f86 src/tree-health.ts HEALTH_BACKUP_DAYS 30, HEALTH_STEPS_SHOWN 10, ANCESTOR_STEP_MAX_GEN 3, STEP_ORDER, buildBuiltinReport, healthSteps (errors jen report.errors.errors) · src/ui/tree-health-ui.ts healthFacts (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null, ancestorGenerations, collectPlaces), rootOf (focus, defaultPersonId) · strings.ts health.src*, step*, link*, moreSteps · commit 2ecf9e43 · app:44031fb6 src/tree-health.ts healthScopeRoot (osoba, linie personIds[0]), src/ui/tree-health-ui.ts rootOf · app:63230199 src/tree-health.ts HEALTH_SOURCES houses, healthSourcesFor (count overlap + noTown, traces noLocation), src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues), case 'houses' (linkErrors), strings.ts health.srcHouses, srcHousesOk, srcHousesValue · ověřeno na app:c10e7295 -->

<a id="A5.1.4"></a>
### A5.1.4 Wiersze i kroki badania

Przy drzewie z badania, które działa i to potrafi, badanie dodaje do raportu własne wiersze i kroki. Aplikacja pyta
je o nie przy każdej kontroli i czeka najwyżej 4 s.

| Wiersz | Co pokazuje |
|---|---|
| **Pewność danych z badania** | „8 danych do potwierdzenia” / „wszystko potwierdzone” |
| **Oczekujące i audyt zadań** | prośby wysłane ponad 30 dni temu i zadania z ustaleniem audytu / „nic starego” |
| **Linie i kolejka** | linie, ile z nich stoi, otwarte i odłożone zadania kolejki |
| **Poprawki Stromu** | „czeka 2” / „żadna nie czeka” |
| **Weryfikacja z oryginałami** | cytaty bez strony i bez skanu / „każdy cytat ma stronę i skan” |
| **Decyzje** | „czeka 3” / „nic nie czeka” |
| **Końce gałęzi** | „nieprzeszukane: 6” / „wszystkie przeszukane” |
| **Materiały i partie** | nieposortowane w partiach i bez osoby / „wszystko posortowane” |
| **Spójność badań** | błędy i ostrzeżenia `strom check` / „bez problemów” |
| **Wzrost drzewa** | „w 30 dni +12 osób, +40 danych, +9 źródeł” |

| Krok badania | Dlaczego | Przycisk |
|---|---|---|
| „Linia Horákovi stoi” | „Żadne zadanie linii nie posuwa się.” | **Otwórz**: rozmowa z agentem linii; gdy linia ma czekające zadania, **Czeka na załatwienie** linii |
| „2 prośby wysłane ponad 30 dni temu bez odpowiedzi” | „Odpowiedź mogła przyjść pocztą lub e-mailem.” | **Zapisz odpowiedź** |
| „Na decyzję czeka: 3” | „Hipotezy, sprzeczności i importy, o których badania nie rozstrzygają same.” | **Otwórz** |
| „Kolejka badań jest pusta” | „Agent nie ma nad czym pracować.” | **Otwórz badania** |
| „Czekające poprawki Stromu: 2” | „Poprawki danych drzewa, które proponują badania.” | **Uruchom poprawkę** |
| „5 danych do weryfikacji z oryginałem · linia” | „Dane z indeksów, nie z oryginału zapisu.” | **Zweryfikuj linię** |
| „Spójność badań: 2 problemy” | „Własna kontrola badań znalazła zapisy, które do siebie nie pasują.” | **Otwórz badania** |
| „6 końców gałęzi bez wyszukiwania” | „Osoby na końcu gałęzi, których zapisów jeszcze nie szukano.” | **Nowa linia** |
| „Nieposortowane materiały: 4” | „Pliki i partie bez osoby.” | **Otwórz Materiały** |

- **Granice:**
  - Linia stoi, gdy jest aktywna i nie ma w kolejce żadnego zadania. Pusta kolejka jest krokiem tylko przy aktywnej
    linii.
  - Badanie wysyła najwyżej 10 kroków. Linia, która stoi, stare prośby, decyzje i pusta kolejka trafiają też do
    **Co hamuje rozwój drzewa** (**Zalecane kroki ›**).
  - W węższym zakresie **Poprawki Stromu**, **Materiały i partie**, **Spójność badań** i **Wzrost drzewa** są dla
    całego drzewa (wiersz ma „całe drzewo”).
  - Archiwum i badanie przykładowe nie mają linii, kolejki, próśb, weryfikacji linii, końców gałęzi ani czekania
    zadań.
  - Bez wierszy badań wybór mówi dlaczego: „Własne kontrole badań przyjdą z nowszym Strom Research.” (badanie tego
    nie potrafi), gdy badanie nie działa, znacznik **Badanie wyłączone · Włącz** z „Własne kontrole badania wykonają
    się, gdy badanie będzie działać.” (od aplikacji 3.37.0; po włączeniu wykonają się tylko kontrole badania,
    [S1.11](S1-connecting-app-and-research.md#S1.11)), przy drzewie bez badania „Kolejne
    wbudowane kontrole doda połączone Strom Research.”
  - Gdy badanie nie działa, krok badania ma wyłączony przycisk („Badania teraz nie działają.”). Po imporcie kontroli
    nie wysyła się do badania.
- **Obsługa:** terminal `strom health` ([A5.9](#A5.9)); połączenie z badaniem
  [S1](S1-connecting-app-and-research.md); czego szuka każdy wiersz i co można zrobić z jego wynikiem:
  [A5.12](#A5.12).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:988b0f86 src/research-health.ts HEALTH_FEATURE 'health', researchHealthRows (wholeTree fixes, material, consistency, growth), healthBuiltinScopeParam (import → null), HEALTH_BUILTIN_TIMEOUT_MS 4000, fetchResearchHealthBuiltin GET /health/builtin, parseResearchHealthBuiltin steps.slice(0, 10) · src/ui/tree-health-ui.ts healthResearchPart (none/off/old/ok), researchStepRow (actWork/actOpen…), researchOff · src/ui/tree-health-dialog-ui.ts builtinsMore, builtinsWhyOld, builtinsWhyOff · strings.ts health.srcConfirm…srcGrowth, stepLineStuck…stepMaterial, act* · research:d8742230, 3f541f54, 818a015b src/core/health.ts builtin, stepsOf (stuck = active && queued 0, queue-empty jen s aktivní linií, archive), SENT_OLD_DAYS 30, STEPS_MAX 10 · src/core/live.ts GET /health/builtin, BRIDGE_FEATURES health · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.1.5"></a>
### A5.1.5 Starsze raporty, druk i Zapisz HTML

Raport zapisuje się w danych drzewa, więc trafia też do kopii zapasowej i JSON. Drzewo trzyma nowy raport i jeden
przed nim.

- **Granice:**
  - Zapisuje się tylko przy otwartym drzewie, które nie jest tylko do odczytu. Inaczej stopka raportu mówi „Raport
    nie jest zapisywany: drzewo jest tylko do odczytu albo nie jest otwarte.” Zapis nie ma kroku wstecz.
  - **Od ostatniej kontroli** porównuje raport z ostatnim raportem tego samego zakresu: „Ostatnia kontrola 4.2.2025:
    błędy 3 → 1, do sprawdzenia 5 → 5, tropy 2 → 4, 1 nowy krok, 2 kroki zniknęły.”, „… bez zmian.” albo „To
    pierwsza kontrola.”
  - **Starsze raporty ▾** pokazuje zapisane raporty („4.2.2025 · całe drzewo · wbudowane · 3 zalecane kroki”),
    inaczej „Brak starszego raportu.” Starszy raport ma kroki tylko do odczytu („Starszy raport z 4.2.2025; obecny
    stan może być inny.”) i nie pokazuje błędów w danych („Błędy w danych starszego raportu nie są przechowywane; nowa
    kontrola pokaże bieżące.”).
  - Daty w raporcie są bez roku, gdy są z bieżącego roku („12.3.”).
  - **Od aplikacji 3.39.0:** zamiast **Starsze raporty ▾** jest lista **Raporty** z dwoma raportami z każdego
    zakresu, a starszy raport ma **Otwórz aktualny** ([A5.1.10](#A5.1.10)).
  - **Zapisz HTML** zapisuje plik „Kontrola drzewa – Horákovi – 2026-03-12.html” bez przycisków i ze wszystkimi
    częściami rozwiniętymi. Imiona żyjących osób zastępuje „…” i dopisuje „Żyjące osoby są ukryte zgodnie
    z ustawieniami wyników.” Kto jest żyjącą osobą: [S11.1](S11-protecting-living-people.md#S11.1).
  - **Od aplikacji 3.33.0:** raport z kontrolą AI zapisuje się razem z nią: jego wiersz w **Starsze raporty ▾** ma
    „wbudowane + AI”, a starszy raport pokazuje ustalenia swojej kontroli AI bez działań ([A5.1.8](#A5.1.8)). Dwa
    raporty z jednego dnia mają w wierszu także godzinę.
  - **Od aplikacji 3.33.0:** **Zapisz HTML** chroni żyjących według **Ustawienia › Dane i prywatność › Ochrona osób
    żyjących w eksportach** ([S11.3](S11-protecting-living-people.md#S11.3)) i jednej reguły, kto żyje, także
    z rokiem urodzenia szacowanym z drzewa. Przy **Pełne dane** nie pomija żadnego imienia, a zdania nie ma. Każdy
    inny tryb zastępuje całe imię i nazwisko żyjącej osoby przez „…”.
  - **Od aplikacji 3.36.0:** **Drukuj** drukuje ten sam chroniony dokument co **Zapisz HTML**, nigdy okna
    z pełnymi imionami i nazwiskami. Osoby żyjące są w pliku i w druku nazwane według trybu z Ustawień jak
    w pozostałych wynikach tekstowych (**Pomiń żyjących** jak **Ukryj imiona i nazwiska**); „…” zostaje tylko tam,
    gdzie tryb nie zostawia imienia. Zamiast zdania o ukrytych osobach dokument ma wiersz „W eksporcie są 3 osoby
    żyjące: Inicjały + rok urodzenia”. Okno raportu z osobami żyjącymi ma wiersz „Drukowanie i zapis HTML:
    W eksporcie są 3 osoby żyjące: Inicjały + rok urodzenia · domyślnie z Ustawień”. Wiersze raportu idą
    z chronionego drzewa: przy **Ukryj imiona i nazwiska** bez roku urodzenia osób żyjących, przy **Pomiń żyjących**
    bez ustalenia, które dotyczy tylko osób żyjących ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Obsługa:** w nagłówku raportu **Starsze raporty ▾** (od aplikacji 3.39.0 lista **Raporty**), **Drukuj**, **Zapisz HTML**, **Sprawdź ponownie…**; na
  telefonie w menu **…**. **Sprawdź ponownie…** przy raporcie po imporcie zachowuje zakres **Co dodał import**, **Całe
  drzewo** jest o jedno kliknięcie dalej. Import bez własnych osób (np. plik JSON do nowego drzewa) sprawdza się
  ponownie jako całe drzewo.
- **Obowiązuje od:** aplikacja 3.33.0; chroniony druk i imiona osób żyjących według trybu aplikacja 3.36.0

<!-- zdroj: 3.36.0: app:de24f68d src/ui/tree-health-dialog-ui.ts healthReportFile (privacyCountText), printHealthReport (iframe srcdoc), healthPrivacyLineHtml (outputsLine, originSettings) · src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode; „…“ bez jména) · strings.ts health.outputsLine, privacy.outputCount, outputOmitted (livingHidden odstraněno) · 64a62a22 src/output-privacy.ts OUTPUT_STEPS treeHealth (textNames) · dirigent:spec/151 O2, N12; spec/166 K1.5 -->
<!-- zdroj: app:988b0f86 src/tree-health.ts keepHealthReports (nová + jedna před ní), sameScope, compareReports, sanitizeHealthReports · src/data.ts storeHealthReport (bez undo) · src/ui/tree-health-ui.ts healthDay (letos bez roku), stored, older (at > 0), olderNote, olderErrors, footStored, footNotStored · src/ui/tree-health-dialog-ui.ts openOlderHealthReports, saveHealthReportHtml (fileName, livingHidden, saved), moreActs · strings.ts health.olderReports, olderRow, olderNone, print, saveHtml, checkAgain, compareLine, compareSame, firstCheck · commit 1b446bf4 · app:4dbf982e src/tree-health-file.ts healthLivingNames (full → [], inferBirthUpperBounds, isLivingPerson), src/ui/tree-health-dialog-ui.ts healthLivingNames(SettingsManager.getOutputPrivacy()) · app:44031fb6 src/ui/tree-health-dialog-ui.ts healthCheckAgain (import s healthScopePeople, jinak tree) · app:33725830 src/ui/tree-health-findings-ui.ts healthAiSetReportRun (report.ai, aiRun, storeHealthReport), strings.ts health.olderRow (zabudované + AI), src/tree-health.ts healthReportDays · ověřeno na app:c10e7295 -->

<a id="A5.1.6"></a>
### A5.1.6 Kontrole AI w wyborze

Kontrole AI robi agent badań: czyta dane i znajduje to, czego kontrole wbudowane nie widzą, ale sam niczego nie
poprawia; każde ustalenie jest propozycją, która trafia do pracy dopiero po akceptacji, a praca agenta zużywa
subskrypcję AI.

Przy drzewie z badania, które działa i to potrafi, wybór **Kontrola drzewa** ma część **Kontrole AI**: „Agent badań
czyta dane i proponuje poprawki. Bez akceptacji nic się nie zmienia. Zużywa subskrypcję.” Zaznaczone kontrole badanie
dostaje jako jedno zadanie na początku kolejki ([A5.1.7](#A5.1.7)). Kontrole wbudowane działają zawsze i od razu.

| Kod | Kontrola | Czego szuka | Domyślnie |
|---|---|---|---|
| G | **Gdzie szukać dalej** | przy końcach gałęzi i stojących liniach proponuje księgę metrykalną, parafię, archiwum, spis ludności lub księgę gruntową | zalecana |
| A | **Opowieści i notatki** | opowieść bez danych, tekst sprzeczny z danymi, notatkę obiecującą to, czego brak | zalecana |
| B | **Hipotezy i sprzeczności** | otwartą hipotezę lub sprzeczność, którą dane już rozstrzygnęły; zadanie załatwione gdzie indziej | zalecana |
| C | **Niedokończony import** | zapisy „przejęte”, nieprzetworzone części danych wejściowych, odwołania do brakujących zapisów | zalecana |
| D | **Miejsca** | to samo miejsce zapisane różnie, miejsce w innej parafii niż jego zapisy | zalecana |
| H | **Źródła** | daną bez źródła, cytat bez strony lub skanu, źródło z innej parafii | zalecana |
| I | **Nazwiska w rodzie** | to samo nazwisko zapisane niejednolicie; tylko propozycja, wartości zostają | zalecana |
| L | **Domy** | osobę w domu bez źródła, niemożliwe nakładanie się mieszkańców | zalecana; tylko w drzewie z numerami domów |
| E | **Możliwe duplikaty** | warianty imion i nazwisk oraz formy łacińskie lub niemieckie, których kontrole wbudowane nie widzą | **wymagające** |
| F | **Cytat a odpis** | daną, której cytowany zapis według odpisu mówi o innej osobie lub innym roku | **wymagające** |
| J | **Rodziny i luki** | lukę między chrztami dzieci, rodzeństwo o tym samym imieniu, ślub po urodzeniu dzieci | **wymagające** |
| K | **Życiorys i czas** | chrzestnego po śmierci, miejsce zamieszkania w odpisie wbrew danym | **wymagające** |

Przykłady ustaleń (zmyślone; prawdziwe ustalenie wymienia osoby i zapisy i ma **Dowód ▸** z dosłownymi cytatami,
[A5.1.8](#A5.1.8)) i rodzaj zadania, który z zaakceptowanego ustalenia powstaje w **Kolejce**
([S4.2.4](S4-research-from-the-app.md#S4.2.4)):

| Kod | Przykład ustalenia · propozycja | Zaakceptowane ustalenie |
|---|---|---|
| G | „Ojciec osoby P… (koniec gałęzi) urodził się około 1835 w Lhocie; księgę urodzeń 1830–1850 badanie zna, ale jej nie przeszukało.” · „Przeszukać księgę urodzeń 1830–1850.” | zadanie **Metryki** |
| A | „Opowieść osoby P… mówi ‚urodził się w Lhocie’, a w danej urodzenia jest Dolní Lhota.” · „Poprawić opowieść według danej.” | zadanie **Opowieści** |
| B | „Hipoteza o ojcu osoby P… jest otwarta, ale zapis ślubu S… wymienia ojca.” · „Rozstrzygnąć hipotezę według zapisu ślubu.” | zadanie **Źródła poza metrykami**; hipotezę rozstrzygnie potem ten, komu daje to wybór **Kto rozstrzyga hipotezy** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)) |
| C | „W partii zdjęć zostały 3 ujęcia, których nikt nie przejrzał.” · „Przejrzeć pozostałe ujęcia partii.” | zadanie **Materiał** |
| D | „‚Lhota’ i ‚Lhota u Dolní Lhoty’ przy chrztach jednej rodziny to najpewniej jedno miejsce.” · „Ujednolicić miejsce.” | zadanie **Źródła poza metrykami** |
| H | „Zgon osoby P… w Lhocie cytuje księgę metrykalną innej parafii (S…).” · „Znaleźć zapis w księdze metrykalnej parafii Lhoty.” | zadanie **Źródła poza metrykami** |
| I | „Siostry z jednej rodziny mają nazwiska ‚Horáková’ (P…) i ‚Horák’ (P…).” · „Ujednolicić formę nazwiska.” | zadanie **Źródła poza metrykami**, według metodyki tylko propozycja |
| L | „Osoba P… mieszka w latach 1850–1870 pod adresem Lhota nr 12 i żadne źródło tego nie mówi.” · „Udokumentować miejsce zamieszkania źródłem.” | zadanie **Źródła poza metrykami** |
| E | „P… ‚Joannes Horak’ i P… ‚Jan Horák’ mają ten sam rok urodzenia i tych samych rodziców.” · „Porównać obie osoby; jeśli to jedna, scalić.” | zadanie **Metryki**; scalenie według [R10.2](R10-people-and-hypotheses.md#R10.2) |
| F | „Urodzenie osoby P… w 1864 cytuje zapis S…, którego odpis mówi o innej osobie i roku 1846.” · „Znaleźć właściwy zapis i poprawić cytat.” | zadanie **Metryki** |
| J | „Między chrztami dzieci rodziny F… jest luka 1858–1866.” · „Szukać dziecka w księdze urodzeń 1858–1866.” | zadanie **Metryki** |
| K | „Osoba P… jest według odpisu S… chrzestnym w 1885, ale zmarła w 1880.” · „Sprawdzić, czy chrzestny nie jest inną osobą o tym samym imieniu i nazwisku.” | zadanie **Źródła poza metrykami** |

- **Akceptacja** (przy każdej kontroli taka sama): ustalenie staje się zadaniem kolejki badania. Celem zadania jest
  propozycja ustalenia, przedmiotem jego zapisy; zadanie należy do linii raportu, inaczej do aktywnej linii, do której
  należą zapisy. W drzewie akceptacja niczego nie zmienia; poprawkę robi agent przy zwykłym przebiegu, z historią
  i odwracalnie. Rodzaj zadania w tabeli jest domyślny dla kontroli; agent może mu przy zapisie ustalenia nadać inny.
  Przy ustaleniu **tylko propozycja** (wartość, którą zapisał lub potwierdził użytkownik albo która przyszła z drzewa
  genealogicznego) zadanie mówi „– tylko jako propozycja (wartości użytkownika i drzewa genealogicznego nigdy się nie
  zmieniają)”.
- **Odrzucenie** (przy każdej kontroli takie samo): w drzewie ani w kolejce nic się nie dzieje. Tego samego ustalenia
  (ta sama kontrola, te same zapisy, ten sam rodzaj problemu) agent w żadnym kolejnym przebiegu nie zapisze ponownie.
  Odrzucenie zaakceptowanego ustalenia odrzuca jego zadanie, jeśli się nie rozpoczęło. **Cofnij** przy zaakceptowanym
  i odrzuconym ustaleniu: [A5.1.8](#A5.1.8).

- **Granice:**
  - **Wybierz zalecane** zaznacza zalecane kontrole, **Żadnej** odznacza wszystkie. Kontrola oznaczona
    **wymagające** nigdy nie zaznacza się sama. Wybór zapamiętuje się dla każdego drzewa na tym urządzeniu; drzewo bez
    niego zaczyna od zalecanych.
  - **Od aplikacji 3.39.0:** wybór zaczyna się bez zaznaczonej kontroli AI, z **Zalecane (n)** i **Jak ostatnio
    (n kontroli AI)**, a nad przyciskiem mówi, co się stanie ([A5.1.11](#A5.1.11)).
  - **Szacunek:** nad przyciskami „Wbudowane od razu. AI: około 20–45 min pracy agenta, najwyżej 30 ustaleń.”, przy
    każdej kontroli „około 5–10 min”. Szacunek podaje badanie według liczby osób w zakresie (do tego czasu „AI:
    szacunek poda badania.”). Po każdej zmianie wyboru pyta ponownie.
  - **Tylko to, co zmieniło się od 12.3.** jest tylko tam, gdzie zakres ma już zakończoną kontrolę AI. Agent
    przechodzi wtedy tylko zapisy zmienione od tego czasu.
  - Całe drzewo z więcej niż 2000 osób: „Całe drzewo jest duże; jeden kierunek będzie szybszy.”
  - Kontrola AI osoby potrzebuje osoby z numerem badania (P…), kontrola AI linii linii badania.
  - **Rozpocznij kontrolę** otwiera raport z kontrolami wbudowanymi i wysyła kontrolę AI do badania. Badanie, które
    kontroli nie przyjmie, mówi o tym w raporcie: „Badania nie przyjęły kontroli AI: …”. Gdy kontrola AI tego samego
    zakresu już czeka lub trwa, raport pokazuje tę.
  - **Po imporcie** kontrola AI się nie odbywa: „Kontrola AI tym razem się nie odbyła: po imporcie działają tylko
    kontrole wbudowane.” Link **Sprawdź import z AI ›** w **Ustalenia AI** raportu po imporcie otwiera wybór
    z zakresem **Całe drzewo** i zaznaczonym **Tylko to, co zmieniło się od …** (gdy jest wcześniejsza kontrola AI).
- **Kiedy części AI nie ma:**
  - drzewo bez badania: „Kontrole AI działają dla drzewa połączonego ze Strom Research.” i **Czym jest Strom
    Research ›**;
  - badanie nie działa: „Kontrole AI wymagają działających badań.”;
  - starsza wersja badania (bez kontroli AI): „Ta wersja badań nie obsługuje jeszcze kontroli AI.” i w otwartym
    drzewie **Zaktualizuj badanie** ([S1](S1-connecting-app-and-research.md)). Katalogu ani pól wyboru nie ma, przycisk
    to **Utwórz raport**;
  - telefon, tablet lub inny komputer połączony z badaniem przez sieć: katalog jest widoczny wyszarzony i nie da się
    go zaznaczyć, ze zdaniem „Uruchomić kontrolę AI i rozstrzygać ustalenia można na komputerze z badaniami.”
    ([S5.7](S5-phone.md#S5.7)).
- **Obsługa:** **Sprawdź drzewo…**, **Sprawdź osobę…**, **Sprawdź linię…** ([A5.1.2](#A5.1.2)) › część **Kontrole
  AI** › **Rozpocznij kontrolę** · terminal `strom health --ai` ([A5.9.1](#A5.9.1)). Czego szuka każda kontrola
  AI, kto ją wykonuje i jak długo: [A5.13](#A5.13).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42, c10e7295 src/research-health-ai.ts AUDIT_TYPES (G, A, B, C, D, H, I, L, E, F, J, K), HEALTH_AI_CATALOG (heavy E, F, J, K; L houses), healthAiOffered, healthAiRecommended, healthAiPickOf, researchRunsHealthAi (health + health.ai), healthRunScopeOf (person P…, line G…, import null), lastDoneRun, postHealthRun, postHealthDry · src/ui/tree-health-dialog-ui.ts healthDialogAiGate (ready, gated: researchDeviceAllows health-run), healthDialogAiRead, healthDialogEstimate (250 ms), healthDialogAiHtml (importAiNote, is-off, ai-rec, ai-none, aiChanged jen s lastDone, aiBigTree HEALTH_BIG_TREE 2000 nebo est.large), healthDialogEstimateHtml, healthDialogHtml (aiNoResearch, aiWhatIs, aiOff, aiPhone, aiOld, aiUpdate jen active), healthDialogWithAi · src/ui/tree-health-findings-ui.ts healthAiStart (health.running → běžící), healthAiSectionHtml (import, data-kai import → scope tree, aiChanged) · src/research-link.ts health-run na zařízení ne · strings.ts health.aiTitle, aiNote, aiRecommended, aiNone, aiHeavy, aiTypes, aiChanged, aiMinutes, aiEstimate, aiEstimateWait, estBuiltin, aiBigTree, startCheck, aiAskFailed, importAiNote, importAi · research:d8742230 src/core/health.ts AUDIT_CATALOG, estimate (per100, LARGE_SCOPE 2000), changedOf (lastAiReport, changedSince) · src/core/live.ts POST /health {ai, scope, changed, dry}, 409 health.running · dirigent:ZADANI_UIX_091 Dotazy D1 · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ -->
<!-- zdroj: ukázky a přijetí/odmítnutí: research:cc83c7f4 (1.38.0), 6c6106e9 src/core/audit.ts LEVEL_OF (A narrate, B enrich, C intake, D enrich, E link, F link, G locate, H enrich, I enrich, J locate, K enrich, L enrich; strom audit add --level jiný), decide (accept: úkol level nálezu, what = fix, subject records, linie zprávy nebo directionOf; dismiss: ruší otevřený úkol, audit.started), findingId (typ, záznamy, code) · src/core/taskkind.ts taskKind (narrate → story, intake → material, enrich → enrich, locate/link → records) · src/commands/health.ts findingTaskWords (doneWhen audit.done.suggest u suggestOnly) · assets/lang/cs.json audit.done.suggest · assets/method/audit.md (I --suggest-only jen metodika; E strom person compare) · assets/method/core.md:93 a R10.3.2 hypotheses.decide · app: strings.ts názvy druhů (S4.2.4) -->

<a id="A5.1.7"></a>
### A5.1.7 Kontrola AI w toku

Kontrolę AI wykonuje agent badania w swojej następnej sesji, jako zadanie na początku kolejki. Tylko czyta
i proponuje; drzewa ani badania nie zmienia. Raport i **Przegląd drzewa** pokazują, jak daleko jest.

| Stan | Wiersz w **Ustalenia AI** |
|---|---|
| w kolejce | „Kontrola AI czeka w kolejce badań (przed nią 2 zadania)”, **Zatrzymaj** |
| trwa | „Trwa kontrola AI · gotowe 3 z 7 kontroli” z paskiem, pod nim „zostało około 25 min · na razie 4 ustalenia”, **Zatrzymaj** |
| gotowe | „Gotowe 12.3.2026 10:42 · 6 ustaleń” |
| zatrzymana | „Zatrzymano 12.3.2026 10:42 · 2 ustalenia z zakończonych kontroli”, **Sprawdź z AI…** |
| nieukończona | „Nie ukończono: „…”” z powodem podanym przez badanie, **Spróbuj ponownie** |

- **Granice:**
  - „gotowe 3 z 7” liczy kontrole, które agent już przeszedł. Cała kontrola AI jest gotowa, gdy agent zamknie jej
    zadanie. Jeden przebieg zapisuje najwyżej 30 ustaleń („Agent zgłasza najwyżej 30 ustaleń; kolejne znajdzie
    następna kontrola.”).
  - Drugiej kontroli AI tego samego zakresu badanie nie uruchomi, zanim pierwsza się nie skończy.
  - **Zatrzymaj:** kontrola w kolejce zostaje odłożona i kończy się jako zatrzymana. Kontrolę w toku badanie oznacza
    jako zatrzymaną i prosi swoją sesję o zakończenie; to, co już znalazła, zostaje.
  - Nieukończona jest kontrola, której zadania nie ma, zostało odrzucone, czeka na odpowiedź albo jest odłożone bez
    daty. **Spróbuj ponownie** wysyła te same kontrole jeszcze raz.
  - Raport bez kontroli AI ma „Dla tego raportu kontrola AI się nie odbyła.” i **Sprawdź z AI…**.
  - **Gotowe:** gdy kontrola przejdzie do końca, aplikacja pokazuje komunikat „Kontrola drzewa zakończona:
    6 ustaleń” (10 s) z **Otwórz raport**, także nad otwartym raportem. W otwartym raporcie tego drzewa **Otwórz
    raport** przechodzi do **Ustalenia AI**, inaczej otwiera zapisany raport tej kontroli (bez niego najnowszy) przy
    **Ustalenia AI**.
  - Badanie, które nie działa: „Ustalenia są w badaniach; pokażą się, gdy badania działają.”
  - **Zatrzymaj** nie ma przy starszym raporcie, w drzewie tylko do odczytu ani na telefonie, tablecie lub innym
    komputerze.
  - **Od aplikacji 3.39.0 (badanie 1.44.0):** kontrola AI może zacząć się od razu obok trwających badań, w ich
    terminalu ([A5.1.11](#A5.1.11)).
- **Obsługa:** część **Ustalenia AI** raportu; wiersz **Kontrola drzewa** w **Przegląd drzewa → Jakość danych**
  ([A5.8](#A5.8)) · terminal `strom health list`, `strom health stop` ([A5.9.1](#A5.9.1)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:33725830 src/ui/tree-health-findings-ui.ts healthAiRunHtml (queued runQueued before, running runRunning done/total, runLeft status.left, runSoFar, canStop !older !readOnly health-stop, done runDone, stopped runStopped + aiCheckWith, failed runFailed + runRetry), healthAiSectionHtml (aiNotRun, aiCheckWith, fUnreachable), healthAiStop (health.none se nehlásí), healthAiStatusChanged (doneToast 10000, openReport: scrollTreeHealthTo findings, kept aiRun → reportId, section findings), healthAiFindingsHtml (fLimit AUDIT_MAX 30) · src/research-health-ai.ts postHealthStop, runInProgress · strings.ts health.runQueued…runStopFailed, doneToast, openReport, fLimit, fUnreachable · research:d8742230 src/core/audit.ts startRun (health.running, task enrich, queueAt next, origin health:C…), runState (built/queued/running/done/stopped/failed), stopRun (queued → park „the tree check stopped by the user“, running → stopped + askFinish), addFinding (audit.limit AUDIT_MAX 30), src/core/health.ts healthStatus (before, left) · src/commands/health.ts health stop · dirigent:ZADANI_UIX_091 Dotazy D5 -->

<a id="A5.1.8"></a>
### A5.1.8 Ustalenia AI i decyzje

Każde ustalenie AI jest propozycją. W drzewie nic się nie zmienia, dopóki człowiek go nie zaakceptuje. Zaakceptowane
ustalenie staje się zadaniem w kolejce badania; poprawkę robi potem agent przy zwykłym przebiegu, z historią
i odwracalnie. Odrzucone ustalenie nie jest zgłaszane ponownie.

- **Ustalenia:** wybór **Otwarte** (domyślnie) · **Zaakceptowane** · **Odrzucone** · **Wszystkie** z liczbami. Grupy
  według kontroli w kolejności katalogu ([A5.1.6](#A5.1.6)), z kodem i liczbą. Ustalenie pokazuje najwyżej 3 osoby
  (imię jako link, inaczej numer zapisu), co jest nie tak, „Propozycja: …”, szacunek „około 5–10 min”, znacznik
  **tylko propozycja** przy wartościach użytkownika lub drzewa genealogicznego i **Dowód ▸** z zapisami i ich
  dosłownymi cytatami.
- **Język:** tekst ustalenia jest w języku badania, tak jak napisał go agent; aplikacja go nie tłumaczy.
- **Decyzje:**
  - **Akceptuj** / **Odrzuć** przy ustaleniu; **…** oferuje **Omów z agentem** (rozmowę o zadaniu ustalenia albo
    o osobie) i **Pokaż w drzewie**;
  - grupa z więcej niż jednym otwartym ustaleniem ma **Akceptuj wszystkie (n)** i **Odrzuć wszystkie**; na telefonie
    są w **…** grupy. Decyzja zbiorcza najpierw pyta („Zaakceptować 4 ustalenia w grupie G Gdzie szukać dalej?” ·
    „Każde zaakceptowane ustalenie dodaje zadanie do kolejki badań. Nic nie zmienia się od razu.”, przy odrzucaniu
    „Odrzucone ustalenia nie będą zgłaszane ponownie.”), potem pokazuje komunikat „Zaakceptowano: 4 ustalenia” albo
    „Odrzucono: 4 ustalenia” z **Cofnij** (6 s). Cała grupa idzie do badania jednym zapisem;
  - zaakceptowane ustalenie ma chip **Zaakceptowano · zadanie T0123 w kolejce ›**, „Poprawka nastąpi przy zwykłym
    przebiegu agenta (historia, odwracalne).” i **Cofnij**. Chip zamyka raport i otwiera **Przegląd badania** przy
    **Kolejka** z kursorem w jej wyszukiwaniu ([S4.2.1](S4-research-from-the-app.md#S4.2.1));
  - odrzucone ustalenie ma **Odrzucono**, „Nie zostanie zgłoszone ponownie.” i **Cofnij**.
- **Co robi badanie:**
  - **akceptacja:** zadanie kolejki z przedmiotem w zapisach ustalenia; proponowana poprawka jest jego celem. Zadanie
    należy do linii raportu, inaczej do aktywnej linii, do której należą zapisy. Przy ustaleniu **tylko propozycja**
    wartości użytkownika i drzewa genealogicznego nigdy się nie zmieniają;
  - **odrzucenie:** ustalenie nie zostanie zgłoszone nigdy więcej. Ustalenie ma w każdym przebiegu ten sam numer
    (kontrola, zapisy i rodzaj problemu), dlatego agent nie może go zapisać ponownie; zaakceptowanego też nie.
    Odrzucenie zaakceptowanego ustalenia odrzuca jego zadanie, jeśli się nie rozpoczęło;
  - **Cofnij:** ustalenie jest znowu otwarte; zadanie zaakceptowanego ustalenia zostaje odrzucone, jeśli się nie
    rozpoczęło. Gdy zadanie się rozpoczęło, **Cofnij** nie ma, a badanie odmawia („Zadanie tego ustalenia już się
    rozpoczęło; cofnąć je można tylko przez usunięcie zadania z kolejki.”).
- **Granice:**
  - Decyduje tylko człowiek, nigdy agent.
  - Decyzja krótko po innej liczy ze stanem, który badanie zwróciło ostatnio. Gdy ustalenia w międzyczasie się
    zmieniły, aplikacja pyta jeszcze raz z nowym stanem. Zajęte badanie aplikacja pyta ponownie po czasie, który
    badanie poda (1–10 s, inaczej 5 s).
  - Decyzja, której badanie nie przyjmie: „Decyzja nie dotarła do badań: …” z powodem w języku aplikacji, np.
    „Badania zapisywały w tej chwili coś innego; ponowna próba jest możliwa za chwilę.” albo „Badania nie mają już
    tego ustalenia.”
  - Bez działań: starszy raport („Ustalenia wcześniejszego raportu są bez akcji.”), drzewo tylko do odczytu, telefon,
    tablet lub inny komputer („Uruchomić kontrolę AI i rozstrzygać ustalenia można na komputerze z badaniami.”).
  - Bez badania: „Nic. Kontrole AI i zalecenia z badań są dostępne tylko dla drzewa połączonego ze Strom Research.”;
    ze starszą wersją badania: „Nic. Ta wersja badań nie obsługuje kontroli AI.”
  - Najnowszy raport drzewa pokazuje ostatnią kontrolę AI swojego zakresu, starszy raport tylko własną.
- **Obsługa:** część **Ustalenia AI** raportu; w **Przegląd drzewa → Jakość danych** „3 ustalenia AI czekają na
  decyzję” ([A5.8](#A5.8)) · terminal `strom audit list`, `accept`, `dismiss`, `undo` ([A5.9.1](#A5.9.1)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42 src/ui/tree-health-findings-ui.ts decideGate (older, off, device audit-decide, readOnly), healthAiSum, healthAiSectionHtml (findingsNoResearch, findingsOldResearch), healthAiFindingsHtml (FINDING_FILTERS, findingsByType, bulk open.length > 1, grp-more, fOlder, aiPhone, readOnly), healthAiFindingHtml (records.slice(0, 3), saidText, aiMinutes, fSuggestOnly, fProof, fAccepted / fAcceptedNoTask, undo ne při taskStarted, fFixLater, fDismissed, fDismissedNote), healthAiFindingMenu (fDiscuss task chat / chat person, fShowInTree), healthAiGroupMenu, healthAiClick task (closeTreeHealthReport, closeTreeOverview, openQueueSearch), healthAiDecide (fFailed), healthAiBulk (showConfirm fBulkAsk/fBulkNote, fBulkDismissAsk/fBulkDismissNote, toast 6000 fUndo), healthAiLoad (newestAiRun jen u nejnovější) · src/research-health-ai.ts saidText, postAuditDecide (POST /audit/<id>, POST /audit {ids}), auditExpectRev, decideAudit (health.rev znovu s novým rev, research.busy Retry-After 1–10 s, výchozí 5), healthRefusalText (busy, started, unknown, rev, body, archive, none, report, locked, appOnly, diskFull, sealForeign, notDownloaded, failed, other) · src/ui/research-overview-ui.ts openQueueSearch · strings.ts health.fFilter…fUnreachable, refused.* · research:d8742230 src/core/audit.ts decide (accept: úkol s úrovní nálezu, priorita 4 u chyby, jinak 3, původ audit:<id>, předmět records, linie zprávy nebo directionOf; dismiss ruší otevřený úkol, audit.started; undo), findingId (typ, seřazené záznamy, code), addFinding (audit.dismissed, audit.accepted) · src/commands/health.ts audit accept/dismiss/undo (person: PERSON, --expect) · src/core/live.ts POST /audit/<id>, POST /audit (jeden commit) · assets/lang/cs.json audit.done.suggest · dirigent:ZADANI_UIX_091 Dotazy D3, D4 -->

<a id="A5.1.9"></a>
### A5.1.9 Podsumowanie i kolejność kroków według AI

Zakończona kontrola AI może dać raportowi własne podsumowanie i kolejność kroków. Kroki pozostają krokami kontroli
wbudowanych i badania ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)); AI tylko zmienia ich kolejność i mówi dlaczego.

- **Podsumowanie:** zdanie agenta zastępuje zdanie **Podsumowania** ([A5.1](#A5.1)), w języku badania.
- **Kolejność:** krok, który agent wskazał (rodzaj, ewentualnie jego linia lub poprawka), przechodzi na początek
  w kolejności agenta i ma jego uzasadnienie. Pozostałe kroki zostają za nim w swojej kolejności. Agent wskazuje
  najwyżej 10 kroków.
- Pod krokami stoi „Kolejność dostosowała kontrola AI 12.3.”, tylko gdy kontrola AI umieściła przynajmniej jeden krok
  raportu.
- **Granice:** dotyczy to tylko zakończonej kontroli AI tego raportu (przy najnowszym raporcie ostatniej zakończonej
  kontroli jego zakresu). Zatrzymana, nieukończona lub trwająca kontrola kolejności nie zmienia.
- **Obsługa:** część **Zalecane kroki** raportu · terminal `strom health show C…` wypisuje kroki agenta
  ([A5.9.1](#A5.9.1)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:33725830, c10e7295 src/ui/tree-health-findings-ui.ts healthAiOrder, healthAiOrderDay (aiOrderPlacesSteps), healthAiSummary (state done) · src/research-health-ai.ts orderedSteps, aiOrderPlacesSteps · src/ui/tree-health-ui.ts healthSummaryHtml (lead = healthAiSummary ?? …), healthStepsHtml (byAi orderByAi) · strings.ts health.orderByAi · research:d8742230 src/commands/health.ts audit order (nejvýš 10; line-stuck, sent-old, decide, queue-empty, fix, verify-line, edge, material, check), audit summary -->

<a id="A5.1.10"></a>
### A5.1.10 Raporty w jednym miejscu i kropka nowych ustaleń

**Akcje › Kontrola drzewa** otwiera okno z listą **Raporty** po lewej i jednym raportem po prawej. Drzewo bez raportu
ma w menu zamiast tego **Sprawdź drzewo…**.

| Gdzie | Co pokazuje |
|---|---|
| **Raporty** | każdy zapisany raport: zakres (**Całe drzewo**, „Osoba Jan Horák”, „Linia …”, „Import …”), datę, „wbudowane + 3 AI”, stan AI („AI trwa · 2 z 7 kontroli”, „gotowe · 6 ustaleń, 2 nowe”, „Kontrola AI zatrzymana”, „Kontrola AI nie powiodła się”), przy starszym raporcie tego samego zakresu „starszy”; u góry **Sprawdź…** i filtr **Wszystkie** · **Drzewo** · **Osoby** · **Linie** · **Import** |
| **Akcje › Kontrola drzewa** | raport z nieprzeczytanymi ustaleniami AI, inaczej najnowszy raport całego drzewa, inaczej najnowszy raport dowolnego zakresu |
| strona osoby › **Dla badaczy** | wiersz **Kontrola osoby** ze stanem („jeszcze brak”, dzień i kroki ostatniego raportu, „AI czeka”, „AI trwa · 2 z 7”, „gotowe · 2 nowe ustalenia”), **Raport ›** i **Sprawdź…** |
| karta osoby, **⋯** linii | **Raport kontroli osoby ›**, **Raport kontroli linii ›**: ostatni raport bez nowej kontroli; wiersz linii „AI trwa”, dopóki jej kontrola AI czeka lub trwa |

- **Kropka:** zakończona kontrola AI z nowymi ustaleniami daje kropkę przy **Kontrola drzewa**, przy **Akcje** i przy
  wierszu drzewa (z liczbą takich raportów, „Zakończone kontrole AI z nowymi ustaleniami: 2”), przy **⋯** linii i przy
  wierszu **Kontrola osoby**. Znika, gdy raport się otworzy. Dopóki kontrola AI czeka lub trwa, **Kontrola drzewa** ma
  w menu „trwa”.
- **Ile raportów:** z każdego zakresu dwa ostatnie, najwyżej 20 w drzewie („Raporty są zapisane w danych drzewa
  (kopia i JSON); z każdego zakresu dwa ostatnie.”). Raport z trwającą, nieprzeczytaną lub nierozstrzygniętą kontrolą
  AI nie wypada.
- **Raport:** zaczyna się od „Najpierw:” z pierwszym krokiem i jego przyciskiem. Pod przyciskiem, który zmienia coś
  gdzie indziej, stoi co: „Zmienia dane drzewa; można cofnąć.” albo „Dodaje zadanie do kolejki badań.”. Wyszarzony
  przycisk ma obok powód.
- **Raport osoby lub linii** pokazuje tylko swoje kroki i **Błędy w danych** tylko swoich osób; kroki całego drzewa
  tylko liczy („Kroki całego drzewa: 4”, **Raport całego drzewa ›**). Osoba lub linia, której w drzewie już nie ma:
  „Osoba (już jej nie ma)”, „Linia (już jej nie ma)”, „Tej osoby nie ma już w drzewie.”.
- **Starszy raport** jest tylko do odczytu: „Starszy raport z 4.2., tylko do odczytu. Kroki i ich akcje są
  w aktualnym raporcie.” z **Otwórz aktualny**. Jego ustalenia AI można dalej rozstrzygać.
- **Jedno brzmienie liczb** w Przeglądzie drzewa, na karcie w **Na czym się skupić**, w podsumowaniu i w sekcji
  raportu: „2 błędy, 7 do sprawdzenia · 11 wskazówek”, bez błędów „bez błędów”. Wskazówek nie dolicza się do błędów.
- Drzewo, w którym zostały tylko wskazówki, ma podsumowanie „Kontrola nie znalazła niczego, co hamuje drzewo.”.
- **Telefon:** okno pokazuje najpierw listę raportów, po stuknięciu raport z **Wróć do raportów**. Na telefonie,
  tablecie lub innym komputerze połączonym przez sieć ustaleń AI nie można rozstrzygnąć („Ustalenia można
  rozstrzygnąć na komputerze z badaniami.”).
- **Tryb przeglądania:** zapisany raport można przeczytać, kontroli uruchomić nie.
- **Obsługa:** **Akcje › Kontrola drzewa**; **Przegląd drzewa → Jakość danych → Kontrola drzewa → Raporty ›**
  ([A5.8](#A5.8)); strona osoby › **Kontrola osoby**; karta osoby; **⋯** linii.
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:44aadd70 src/tree-health.ts keepHealthReports (2 na rozsah, 20 celkem, běžící/nepřečtená/nerozhodnutá AI se nevyřadí), pickMenuReport (D2), healthCountsText · 2c226c60 src/ui/tree-health-dialog-ui.ts (seznam zpráv, firstStep, effectData, effectTask, olderReadOnly, openCurrent, telefon backToReports) · 3db05bd1 src/ui/tree-actions.ts healthRows (health.title/checkTree, healthMenuSignal unread → dot, menuUnread, menuRunning) · eed850ab src/ui/person-page-ui.ts (pageTitle, pageNone, pageOpen, pageCheck, pageNew, pageQueued, pageRunning), menuPersonReport · a71f3f7b menuLineReport, lineRunning · 412d19a3 · 2a7fe47c · strings.ts health.reportsTitle, checkDots, olderTag, repMeta, repDone, repRunning, repStopped, repFailed, repsFilter, footKept, treeSteps, treeReport, repPersonGone, repLineGone, personGone, deviceDecide · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Kontrola stromu na jednom místě“ · dirigent:spec/184 -->

<a id="A5.1.11"></a>
### A5.1.11 Kontrola AI teraz lub po bieżącym zadaniu

Wybór **Sprawdź…** zaczyna się bez zaznaczonej kontroli AI. **Zalecane (n)** zaznacza zalecane, **Jak ostatnio
(n kontroli AI)** wybór ostatniej kontroli. Nad przyciskiem stoi, co się stanie: „Tylko wbudowane kontrole: od razu
i bezpłatnie. Raport się otworzy.”, albo zakres, liczba kontroli AI, szacunek i „zużywa subskrypcję” („Całe drzewo
· 3 kontrole AI · ok. 20–45 min · zużywa subskrypcję. Ustalenia trafią do tego raportu; po zakończeniu pokaże je
kropka przy „Kontrola drzewa”.”).

Z kontrolą AI i badaniami, które właśnie pracują, wybór oferuje **Początek**:

| Opcja | Co się stanie |
|---|---|
| **Teraz (obok trwających badań)** (domyślnie) | otworzy się terminal badań i drugi agent zacznie od razu; obaj zużywają tę samą subskrypcję |
| **Po bieżącym zadaniu** | zadanie trafia w kolejce badań na początek: „Zacznie się po bieżącym zadaniu (przed nią 2 zadania, za ok. 20 min).” |

- **Granice:**
  - Badania, które nic nie robią, wyboru nie mają: „Badania teraz nic nie robią: kontrola zacznie się od razu
    w terminalu badań.”
  - Gdy już działa najwięcej agentów naraz ([S4.4.12](S4-research-from-the-app.md#S4.4.12)), **Teraz** jest
    wyłączone: „Działają już 2 agenci (najwyżej 2). Kontrola zacznie się po bieżącym zadaniu (…).”
  - Duża kontrola na kilka sesji przy badaniach, które nie dokończą jej w tym samym przebiegu: „Duża kontrola: resztę
    badania dokończą po bieżącym zadaniu.” Badanie 1.44.0 i nowsze bierze kontrolę zwróconą niedokończoną na limicie
    czasu ponownie w tym samym przebiegu, najwyżej do jej szacunku i jednej sesji więcej.
  - Telefon, tablet, inny komputer i starsze badanie wyboru nie mają; kontrola trafia do kolejki jak wcześniej.
  - Kontrola AI tego samego zakresu, która już czeka lub trwa, otworzy się zamiast drugiej („Kontrola AI już trwa
    · otwórz”, „Kontrola AI już czeka · otwórz”). Dopóki trwa, od razu można przeliczyć tylko kontrole wbudowane.
  - Po naciśnięciu raport pokazuje „Kontrola AI jest zakładana…”. Badania, które nie odpowiedzą na czas: „Badania nie
    odpowiedziały na czas. Jeśli założyły kontrolę AI, pojawi się tutaj.” (nie błąd). Kontrola uruchomiona od razu ma
    w **Ustalenia AI** „Kontrola AI trwa w terminalu badań · ukończono 3 z 7 kontroli”.
- **Obsługa:** **Sprawdź…** › **Kontrole AI** › **Początek**.
- **Obowiązuje od:** aplikacja 3.39.0 (badanie 1.44.0: przebieg obok trwających badań i kontynuacja w tym samym
  przebiegu)

<!-- zdroj: app:d909fd5e, 2b94f7c0 src/research-health-ai.ts healthWhenOffer (choose/idle/after, limit, finishes = health.now), healthWhenDefault (now, kromě limitu), healthStartMark (now → work, after → health-run) · src/ui/tree-health-dialog-ui.ts healthDialogWhenHtml, healthDialogEstimateHtml, healthDialogAfterWait, aiLast, aiRecommended · src/ui/tree-health-findings-ui.ts runInTerminal, aiTimeout · strings.ts health.estBuiltinOnly, estWithAi, estBusy, whenLabel, now, after, nowTwoAgents, nowOpens, afterWait, idleNow, nowLimit, nowBigA, effectQueue, aiBusyOpen, aiWaitOpen, aiCreating, aiTimeout · research 1.44.0 CHANGELOG.cs.md „Kontrola stromu vedle výzkumu v práci“ (research:4bb83f65) -->

<a id="A5.2"></a>
## A5.2 Relacje w rodzinie

Kontrola szuka relacji, które nie mogą być prawdziwe. Wszystkie są błędami, poza zduplikowanym związkiem
(do sprawdzenia).

| Wynik w aplikacji | Kiedy |
|---|---|
| **Wykryto cykl przodków** | osoba jest swoim własnym przodkiem; zgłasza się tylko pierwszy cykl |
| **Związek osoby z samą sobą** / **Zduplikowany związek** | partner to ta sama osoba / dwa związki tej samej pary |
| **Rodzic nie ma odwołania do dziecka**, **Dziecko nie ma odwołania do rodzica**, **Niezgodność dziecka w związku** | relacja jest zapisana tylko z jednej strony |
| **Odwołanie do nieistniejącego rekordu** | brakuje rodzica, dziecka, partnera lub związku |
| **Uczestnik zdarzenia odwołuje się do osoby, która już nie istnieje** | chrzestny lub świadek (także świadek ślubu) to usunięta osoba |
| **Więcej niż 2 rodziców** | |
| **Osoba w kilku pokoleniach** | liczenie pokoleń trafia na sprzeczność; partner jest w tym samym pokoleniu |
| **Partner jest też rodzicem / dzieckiem**, **Brat lub siostra jest też rodzicem / dzieckiem** | |

- **Obowiązuje od:** aplikacja 1.0.0; uczestnik zdarzenia 1.16.0
- **Od aplikacji 3.33.0:** **Ręczna kolejność małżeństw nie zgadza się z datami** (do sprawdzenia): osoba, której
  małżeństwa dostały kolejność ręcznie i ta idzie wbrew ich datom. Wynik jest jeden na osobę („Jan Horák: ręczna
  kolejność małżeństw nie zgadza się z datami”). Pod nim jest pierwsza para poza kolejnością („3. Marie Vlková
  (⚭ 1885) dopiero po 2. Anna Horáková (dzieci od 1888)”, przy kolejnych „… i jeszcze 1”; zamiast roku ślubu rok
  pierwszego dziecka albo „koniec 1870”). Przycisk **Relacje…** w wierszu otwiera relacje osoby, gdzie
  kolejność się przesuwa albo przywraca według dat; poprawiać tu nic nie trzeba. **To nie błąd** dotyczy tej
  kolejności ([A5.7](#A5.7)). Ręczna kolejność małżeństw: [A6.1.7](A6-views.md#A6.1.7).

<!-- zdroj: app:35ac39dd, 1590aa10 src/validation.ts checkMarriageOrders (marriageOrderManual, marriageOrderClash, warning, jeden na osobu, marriageOrder jako předmět) · src/marriage-order-text.ts marriageClashText (marriageClashDetail, první dvojice, more) · strings.ts marriageOrder.clashDetail, endFrom, personPage.tree.kidsFrom · src/ui/tree-health-errors-ui.ts marriageOrderRowExtra (openRelationships), qualityMarkWhat (marriageOrderClash) · strings.ts validation.marriageOrderClash, treeManager.openRelationships · ověřeno na app:c10e7295 -->
<!-- zdroj: app:src/validation.ts:142 checkCycles, :200, :223, :255, :293, :346-464 orphaned*, :471 tooManyParents, :554 generationConflict, :621 · strings.ts treeManager.val* -->

<a id="A5.3"></a>
## A5.3 Daty i wiek

Kontrola zgłasza tylko to, co na pewno nie jest prawdziwe. Niepełną lub przybliżoną datę liczy w całym możliwym
zakresie: bez miesiąca od stycznia do grudnia, „około” ± 2 lata, „przed” do 20 lat wcześniej, „po” do 20 lat później,
zakres do swojego końca. Dopiero gdy naruszenie obowiązuje w całym zakresie, jest wynikiem. Wyjątkiem są łagodniejsze
granice do sprawdzenia z aplikacji 3.27.0 (niżej): tam wystarczy, że granicę przekroczy jeden koniec możliwego wieku.

| Wynik w aplikacji | Waga | Kiedy |
|---|---|---|
| **Data zgonu jest przed urodzeniem** | błąd | |
| **Nieprawdopodobnie długie życie** | do sprawdzenia | ponad 115 lat |
| **Rodzic młodszy niż dziecko** | błąd | według daty urodzenia |
| **Rodzic bardzo młody / bardzo stary w chwili urodzenia dziecka** | do sprawdzenia | mniej niż 12 / ponad 80 lat; tylko daty urodzenia |
| **Matka przy urodzeniu poniżej 16 lat** / **… powyżej 45 lat** | do sprawdzenia | od aplikacji 3.27.0, zob. niżej |
| **Ojciec przy urodzeniu poniżej 18 lat** / **… powyżej 60 lat** | do sprawdzenia | od aplikacji 3.27.0, zob. niżej |
| **Zdarzenie datowane przed urodzeniem** | do sprawdzenia | |
| **Zdarzenie datowane po zgonie** | do sprawdzenia | poza: Pochówek, Kremacja, Ekshumacja (od aplikacji 3.40.0), Testament, Postępowanie spadkowe |
| **Dziecko urodzone po śmierci matki** | błąd | ponad 1 miesiąc po śmierci; tylko biologiczni rodzice |
| **Dziecko urodzone długo po śmierci ojca** (… **rodzica**, płeć nieznana) | do sprawdzenia | ponad 10 miesięcy |
| **Ślub datowany przed urodzeniem partnera** | błąd | |
| **Ślub datowany po zgonie partnera** | do sprawdzenia | |
| **Ślub w wieku dziecięcym** | do sprawdzenia | mniej niż 14 lat |
| **Ślub w wieku poniżej 16 lat** | do sprawdzenia | od aplikacji 3.27.0, zob. niżej |
| **Zapisany wiek różni się o więcej niż 2 lata** | do sprawdzenia | od aplikacji 3.27.0, zob. niżej |
| **Skrajna różnica wieku partnerów** | info (**Wskazówki**) | 40 lat i więcej |
| **Urodzenie/zgon wpisane jako zdarzenie życiowe** | błąd | urodzenie lub zgon na liście zdarzeń |
| **Własne zdarzenie nie ma nazwy** / **Zdarzenie ma nieprawidłową datę** | do sprawdzenia | |

- **Granice:** te same wyjątki po zgonie ma `strom check` badania. Rodzic bez rodzaju relacji liczy się jako
  biologiczny.
- **Od aplikacji 3.27.0:** łagodniejsze granice do sprawdzenia:
  - **matka** młodsza niż 16 lub starsza niż 45 lat i **ojciec** młodszy niż 18 lub starszy niż 60 lat w chwili
    urodzenia dziecka. Tylko biologiczny rodzic o znanej płci, wiek z obu dat urodzenia;
  - **ślub** w wieku poniżej 16 lat;
  - wystarczy, że granicę przekroczy jeden koniec możliwego wieku (wiek „15–16” jest poniżej 16). Data z **ok.**
    liczy się jako szacunek wieku; daty z **przed** lub **po** się nie porównuje;
  - zgłasza się tylko surowszy wynik: gdzie już obowiązuje **Rodzic młodszy niż dziecko**, **Rodzic bardzo młody /
    bardzo stary** lub **Ślub w wieku dziecięcym**, łagodniejszego wyniku nie ma;
  - **zapisany wiek** (przy ślubie wiek każdego z pary, przy zgonie, przy urodzeniu) porównuje się z wiekiem z daty
    urodzenia i daty zdarzenia. Wynik jest, gdy odbiega od możliwego zakresu o więcej niż 2 lata. Wieku zapisanego
    słowem albo z ok., przed, po się nie porównuje, ani gdy któraś z dat jest tylko szacunkiem;
  - wiersz wyniku pokazuje daty i wiek („* 1850 → * 1866: 15–16”, „⚭ 1872: 30 ≠ 26–27”).
- **Obowiązuje od:** aplikacja 1.0.0 (wiek rodziców); 1.4.0 (zdarzenia); 1.7.0 (daty i zgon); dziecko po śmierci
  rodzica o nieznanej płci 3.10.0; cztery wyjątki po zgonie 3.17.0 (wcześniej tylko pochówek); łagodniejsze granice
  wieku rodziców i ślubu oraz zapisany wiek 3.27.0
- **Od aplikacji 3.40.0 (badanie 1.45.0):**
  - **Ekshumacja** jest rodzajem zdarzenia ([A2.7](A2-loading-a-family-tree.md#A2.7)). Po zgonie nie jest wynikiem,
    nawet gdy przyszła z pliku innego programu bez rodzaju. `strom check` badania także nie zgłasza jej po zgonie;
  - alternatywny zapis urodzenia i zgonu ([A5.3.1](#A5.3.1)) oraz rodzeństwo ([A5.3.2](#A5.3.2)) mają własne wyniki.

<!-- zdroj 3.40.0: app:ed9c045b src/types.ts LifeEventType exhumation, src/validation.ts AFTER_DEATH_EVENT_TYPES (+exhumation), app:7fa27502 src/ged-parser.ts bareExhumation (1 EVEN Exhumace bez TYPE), strings.ts events.types.exhumation · research:dd13c277, cf04a686 src/core/labelkind.ts isExhumation, src/core/afterdeath.ts · CHANGELOG.cs.md 3.40.0 „Exhumace“, výzkum 1.45.0 „Exhumace“ · dirigent:spec/196 K5.1 -->
<!-- zdroj: app:src/validation.ts:493 checkAgePlausibility MIN_PARENT_AGE MAX_PARENT_AGE, :863 checkDateConsistency MAX_LIFESPAN_YEARS CHILD_MARRIAGE_YEARS PARTNER_AGE_GAP_YEARS POSTHUMOUS_FATHER_MONTHS AFTER_DEATH_EVENT_TYPES, :120 checkLifeEvents · monthRange, certainlyBefore · research:src/core/afterdeath.ts AFTER_BY_NATURE · strings.ts treeManager.val* · 3.27.0: app:59a8eed0 src/validation.ts MOTHER_MIN_AGE 16, MOTHER_MAX_AGE 45, FATHER_MIN_AGE 18, FATHER_MAX_AGE 60, checkParentAgeLimits (gender female/male, parentRelTypes biological, jen když není parentYoungerThanChild/parentTooYoung/parentTooOld), ageSpan (< > → null; ~ approxAgeBetween), spanText, MARRIAGE_MIN_YEARS 16 (else za childMarriage), checkRecordedAges SLACK_YEARS 2 (Partnership.ages, deathAge, birthAge), src/dates.ts recordedAgeGap, ageRangeBetween · strings.ts treeManager.valMotherTooYoung16, valMotherTooOld45, valFatherTooYoung18, valFatherTooOld60, valMarriageUnder16, valRecordedAgeMismatch, validationWarnings, countWarnings, summaryErrors · spec 073 §7.6 · CHANGELOG.cs.md 3.27.0 -->

<a id="A5.3.1"></a>
### A5.3.1 Alternatywny zapis urodzenia lub zgonu

Osoba może mieć obok urodzenia lub zgonu jeszcze zdarzenie **Urodzenie (alternatywny zapis)** albo **Zgon
(alternatywny zapis)**: drugie urodzenie lub zgon z pliku GEDCOM albo obie wartości ze scalenia. Gdy data
alternatywnego zapisu nie może być datą głównej danej, jest to wynik **Alternatywny zapis urodzenia z inną datą**
(**Alternatywny zapis zgonu z inną datą**), do sprawdzenia.

- **Granice:**
  - daty porównuje się jako dni, które mogą oznaczać, tak samo swobodnie jak w [A5.3](#A5.3) („około” ± 2 lata,
    „przed” i „po” 20 lat, zakres do swojego końca). Wynik jest tylko tam, gdzie się nie nakładają: „1850”
    i „12.3.1850” wyniku nie dają, „12.3.1850” i „14.3.1850” tak;
  - bez daty głównej danej lub alternatywnego zapisu wyniku nie ma. Nie ma go też tam, gdzie badanie ma do tej danej
    osoby otwartą sprzeczność: ta już pokazuje różnicę ([R5.6](R5-conflicts.md#R5.6));
  - jeden wynik na każdy najwcześniejszy rok alternatywnych dat; wiersz pokazuje obie daty („* 1850 / 1852”);
  - alternatywnego zapisu nie zgłasza się jako **Zdarzenie datowane przed urodzeniem** ani **Zdarzenie datowane po
    zgonie**;
  - etykietę alternatywnego zapisu rozpoznaje się w każdym języku aplikacji.
- **W badaniu:** `strom check` daje to samo ostrzeżenie; za alternatywny zapis bierze też drugie urodzenie lub zgon
  w badaniu.
- **Co można zrobić z ustaleniem:** poprawić daną albo **To nie błąd** ([A5.7](#A5.7)). Widok **Tabela** oznacza
  datę urodzenia lub zgonu.
- **Obsługa:** **Kontrola drzewa** › **Błędy w danych** ([A5.11.1](#A5.11.1)).
- **Obowiązuje od:** aplikacja 3.40.0 z badaniem 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkAltRecords, altRecordOf, altRecordLabels (gedcomNotes.altBirth/altDeath en/cs/de/pl), dayRange, checkDateConsistency (alt !== 'birth' / 'death'), qualityFinding (rok), src/ui/table-view/table-checks.ts issueTargets (bDate, dDate) · strings.ts treeManager.valAltBirthDiffers, valAltDeathDiffers, gedcomNotes.altBirth, altDeath · research:7d220c3e, 8fa29bc0 src/core/treechecks.ts altRecords (e.kind === kind i altRecordOf), src/core/quality.ts ALT_BIRTH_DIFFERS · test/fixtures/quality/cases.json · dirigent:spec/196 K1.1, K1.3 -->

<a id="A5.3.2"></a>
### A5.3.2 Rodzeństwo o tym samym imieniu i rodzeństwo urodzone blisko siebie

Dwa wyniki do sprawdzenia szukają wśród biologicznego rodzeństwa tego, co bywa błędem zapisu albo dwoma zapisami
jednego dziecka.

- **Rodzeństwo o tym samym imieniu (brak zgonu starszego przed urodzeniem młodszego):** rodzeństwo o tym samym
  pełnym imieniu, z którego starsze nie ma zgonu albo zmarło na pewno dopiero po urodzeniu młodszego. Przykład: Josef
  Horák *1801 bez zgonu i Josef Horák *1809 to wynik; Josef *1801 †1802 i Josef *1803 nie.
- **Rodzeństwo urodzone w odstępie krótszym niż 9 miesięcy (ta sama matka):** dwoje dzieci tej samej matki, których
  daty urodzenia dzieli na pewno mniej niż 9 miesięcy kalendarzowych. Różnica najwyżej 2 dni to bliźnięta, wyniku nie
  ma.
- **Granice:**
  - rodzeństwo to dzieci co najmniej jednego wspólnego biologicznego rodzica (bez rodzaju relacji lub biologiczna).
    Adopcja, przybrany rodzic i rodzic zastępczy rodzeństwa nie tworzą; osoba zastępcza nie jest rodzicem ani
    rodzeństwem;
  - imię porównuje się bez wielkości liter i znaków diakrytycznych. Rok urodzenia bierze się jak przy możliwym
    duplikacie ([A5.6](#A5.6)): urodzenie, bez niego chrzest, bez niego zgon z wiekiem. Starsze musi być na pewno
    starsze; para, która może być możliwym duplikatem, tego wyniku nie daje. Niezgodna płeć wyniku nie daje. Zgon to
    data zgonu, bez niej pochówek lub kremacja z datą;
  - u matki liczy się tylko data urodzenia z miesiącem, bez „około”, „przed”, „po” i bez zakresu. Sam rok ani
    chrzest wyniku nie dają. Ocenia się każdą parę dzieci, nie tylko sąsiednie;
  - wiersz wyniku pokazuje lata urodzenia („* 1801 / * 1809”; z chrztu „~”, ze zgonu „†” z wiekiem) albo daty
    urodzenia obojga.
- **W badaniu:** `strom check` daje oba ostrzeżenia; za biologiczne dziecko bierze też dziecko z nieokreśloną relacją
  do rodzica.
- **Co można zrobić z ustaleniem:** poprawić daną, scalić osoby ([A5.6.3](#A5.6.3)) albo **To nie błąd**
  ([A5.7](#A5.7)). Widok **Tabela** oznacza imiona albo daty urodzenia obojga.
- **Obsługa:** **Kontrola drzewa** › **Błędy w danych** ([A5.11.1](#A5.11.1)).
- **Obowiązuje od:** aplikacja 3.40.0 z badaniem 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts ownChildrenByParent (rel bez typu nebo biological, bez zástupných), checkSameNameSiblings, sameNameSiblingPair (givenNameKey, gendersCompatible, birthYears, STAND_IN_YEARS_SLACK, deathRecord, bornDate, certainlyBefore), checkSiblingsTooClose (gender female, month, bez qualifier/end/period, SIBLING_MIN_MONTHS 9, TWIN_DAYS 2, addMonths, každá dvojice), src/ui/table-view/table-checks.ts issueTargets (name, bDate) · strings.ts treeManager.valSameNameSibling, valSiblingsTooClose · research:8fa29bc0 src/core/treechecks.ts sameNameSiblings, siblingsTooClose (relationTo birth|unknown) · dirigent:spec/196 K2.1, K2.2, K3.1; prace/1219-vyzkum-196-u3 Výsledek „Rozdíly proti aplikaci“ -->

<a id="A5.4"></a>
## A5.4 Źródła, załączniki i scalenie przy imporcie

| Wynik w aplikacji | Waga | Kiedy |
|---|---|---|
| **Cytat odwołuje się do nieistniejącego źródła** | do sprawdzenia | cytat przy osobie, zdarzeniu, związku lub załączniku |
| **Załącznik nie ma użytecznych danych** | do sprawdzenia | dane nie są obrazem ani PDF (załącznika tylko z oryginałem się nie zgłasza) |
| **Zdjęcie nie jest obsługiwanym obrazem** | do sprawdzenia | inny format niż JPEG, PNG, WebP, GIF |
| Prawdopodobnie dwie osoby scalone w jedną podczas importu pliku GEDCOM (Strom 3.8.1 i starsze)… | błąd | zob. niżej |

Starsze wersje mogły przy imporcie dać dwóm osobom ten sam identyfikator. Kontrola zgłasza to przy wyraźnym znaku
(więcej niż 2 rodziców, osoba sama swoim rodzicem, dzieckiem lub partnerem) albo gdy dziecko urodziło się wcześniej
niż 12 lat po rodzicu, a do tego rodzice lub partner są tej samej płci. Sami rodzice tej samej płci wyniku nie dają.
Rozwiązanie jest w tekście wyniku: pierwotny plik zaimportować ponownie jako nowe drzewo.

- **Obowiązuje od:** aplikacja 1.7.0 (źródła i załączniki); 3.0.0 (zdjęcia); 3.9.0 (scalenie przy imporcie)
- **Od aplikacji 3.33.0:** kontrola po imporcie i po scaleniu to raport **Kontrola drzewa** (wcześniej pytanie
  „Kontrola danych”):
  - plik z innego programu z kartą **Co dalej**: karta ma wiersz **Kontrola drzewa** („Znalazła 3 rzeczy do
    przejrzenia. Nic nie poprawia się samo.” albo „Kontrola drzewa nie znalazła w imporcie nic do sprawdzenia.”)
    z **Otwórz raport** ([S6.4](S6-tree-from-another-program.md#S6.4));
  - inny import: raport **Co dodał import** otwiera się od razu na **Błędy w danych**. Gdy kontrola nic nie znajdzie,
    pojawia się tylko powiadomienie „Kontrola drzewa nie znalazła w imporcie nic do sprawdzenia.” z **Raport ›**
    (8 s). Po zamknięciu raportu aplikacja w razie potrzeby pyta o podział na rodziny;
  - raport po imporcie przechodzi osoby, które przyniósł plik (według zapisu importu). Plik bez zapisu importu (np.
    JSON) albo import, którego osób nie ma już w drzewie, przechodzi całe drzewo. Do badania nie trafia;
  - scalenie: **Sprawdź drzewo** w ostatnim kroku kreatora i w historii scaleń otwiera raport **Co dodało scalenie**
    z dodanymi i połączonymi osobami i **‹ Wróć do scalania** ([A8.11](A8-merging-trees.md#A8.11)).

<!-- zdroj: app:src/validation.ts:982 checkSourceIntegrity, checkPhotoData, :1199 checkImportMerges · strings.ts treeManager.valCitationMissingSource, valAttachmentNoData, valPhotoUnsafeData, valImportMerge · 3.33.0: app:988b0f86 src/ui/import-export.ts afterImport (offerImportNextCard, path merge, openTreeHealthReport section errors, quietWhenClean, scope import bez personIds, offerPostImportSplit) · src/ui/tree-health-ui.ts quietWhenClean → importClean 8000 ms, action report · src/ui/import-next-ui.ts řádek check (checkFound, checkClean, openReport) · src/research-health.ts healthBuiltinScopeParam (import → null) · app:44031fb6 src/tree-health.ts healthScopePeople (scope.importId → Person.importId bez zástupných, bez osob null = celý strom; personIds sloučení), src/ui/tree-health-ui.ts · src/merge/ui.ts:1786, src/ui/merge-history-ui.ts:173 scope import merge personIds added + joined, backToMerge · strings.ts health.scopeImport, scopeMerge, importClean, openReport, treeManager.postImportCheckTitle, importNext.checkFound, checkClean · commit ea094193 -->

<a id="A5.5"></a>
## A5.5 Wskazówki: chrzestni i zapisy miejsc

**Wskazówki** nie są błędami. Pokazują, gdzie może być pokrewieństwo albo niejednolity zapis.

- **Powtarzający się chrzestny – często to krewny:** ten sam chrzestny lub świadek występuje przy zdarzeniach co
  najmniej 2 osób, które nie są ze sobą spokrewnione, a te osoby należą do co najmniej 2 grup rodzeństwa. Wiersz
  pokazuje, przy ilu zdarzeniach i osobach.
  Przykład: Marie Vlková jest chrzestną dzieci Horáków i dzieci ich sąsiadów.
- **Jedno miejsce zapisane na kilka sposobów:** zapisy, które różnią się tylko wielkością liter, znakami
  diakrytycznymi albo kropką czy przecinkiem, np. „Brno” i „brno.”. Wiersz pokazuje każdy zapis z liczbą; naprawa
  jest w [A5.1.1](#A5.1.1).
- **Granice:** krewni to osoby najwyżej 3 kroki przez rodziców, dzieci i partnerów. Liczą się uczestnicy zdarzeń
  osoby, świadkowie ślubu i uczestnicy wspólnych zdarzeń pary. We **Wskazówkach** jest też różnica wieku partnerów
  ([A5.3](#A5.3)).
- **Obowiązuje od:** aplikacja 1.10.0 (miejsca); 1.16.0 (chrzestni); grupy rodzeństwa i osoby urzędowe 3.17.0
- **Od aplikacji 3.28.0:** we **Wskazówkach** są jeszcze:
  - to samo wydarzenie zapisane osobno u kilku osób, z **Połącz w jedno wydarzenie** lub **Przejrzyj po kolei**
    ([A10.4](A10-shared-events.md#A10.4));
  - chrzestni i świadkowie zapisani z nazwiska, którym odpowiada osoba w drzewie, z **Przejrzyj po kolei**
    ([A10.5.2](A10-shared-events.md#A10.5.2)).

<!-- zdroj: app:src/godparents.ts:42 RECURRING_THRESHOLD, :188 recurringParticipants, :270 siblingGroupCount, :300 godparentLeads · src/validation.ts:1034 checkPlaceSpellings, checkRecurringGodparents · strings.ts treeManager.valRecurringGodparent, valRecurringGodparentDetail, valPlaceSpelling, leadsSkipped -->

<a id="A5.5.1"></a>
### A5.5.1 Jak rozpoznaje się tego samego chrzestnego

- Osobę połączoną z drzewem rozpoznaje się po rekordzie. Tylko zapisane imię i nazwisko porównuje się jako tekst,
  wiersz ma wtedy „dopasowanie według imienia”.
- Z zapisu bierze się imię i nazwisko do pierwszego przecinka, małej litery lub cyfry. Tytuły i zwroty grzecznościowe
  (kmotr, pan, Mgr. …) się pomija, partykuły (von, de …) zostają, tekst w nawiasie to uwaga. Porównuje się bez
  znaków diakrytycznych i wielkości liter.
- Imię i nazwisko musi mieć co najmniej 2 słowa. Samo imię nigdy nie daje zgodności.
- Nie zgłasza się tego, kto jest przy zdarzeniu z urzędu: udzielającego ślubu, akuszerki i duchownego (farář, kaplan,
  Pfarrer, parochus …). Duchowny zapisany jako chrzestny jest zgłaszany.

<!-- zdroj: app:src/godparents.ts:48 NAME_PARTICLES, :54 NAME_PREFIXES, :80 participantName, :117 CLERGY_WORDS, :121 MIDWIFE_WORDS, :134 attendsByOffice · strings.ts treeManager.valRecurringGodparentByName -->

<a id="A5.5.2"></a>
### A5.5.2 Nazwisko rodowe po mężu

Kobieta, której nazwisko rodowe jest takie samo jak nazwisko męża i która nie ma w drzewie ojca, dostaje wskazówkę
**Nazwisko rodowe może być nazwiskiem męża (brak ojca w drzewie)**. To trop, nie błąd: nazwisko po ślubie mogło zostać
zapisane jako rodowe, a ojca, według którego dałoby się to sprawdzić, brakuje.

- **Granice:**
  - nazwisko jest takie samo albo jest żeńską formą nazwiska męża według zasad form drzewa (Horák → Horáková)
    ([A4.5](A4-surnames-and-families.md#A4.5)). Porównuje się bez wielkości liter i znaków diakrytycznych;
  - związek jest lub był małżeństwem (także rozwiedzionym); partnerzy bez ślubu wskazówki nie dają;
  - ojciec to biologiczny rodzic, który jest mężczyzną; osoba zastępcza nie jest ojcem;
  - jedna wskazówka na każdego takiego męża; wiersz pokazuje oba nazwiska („Horáková ~ Horák”);
  - wskazówka jest we **Wskazówkach** (poziom info): nie liczy się do błędów ani do wyników do sprawdzenia i nie daje
    zalecanego kroku.
- **W badaniu:** `strom check` pokazuje ją osobno jako podpowiedź, nigdy jako ostrzeżenie. Formy żeńskie badanie
  bierze według własnych zasad form imion i nazwisk, nie według zasad drzewa.
- **Co można zrobić z ustaleniem:** uzupełnić nazwisko rodowe ([A4.6](A4-surnames-and-families.md#A4.6)) albo ojca,
  albo **To nie błąd** ([A5.7](#A5.7)). Widok **Tabela** oznacza imię i nazwisko oraz nazwisko rodowe.
- **Obsługa:** **Kontrola drzewa** › **Błędy w danych** › **Wskazówki**.
- **Obowiązuje od:** aplikacja 3.40.0 z badaniem 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkSurnameAsHusband (married|divorced, female + male, surnameKey NFC, feminineFormIn, hasFather: rel bez typu nebo biological, male, ne isPlaceholder; 'info'; jen bez opts.summary), src/surnames.ts surnameKey, src/ui/table-view/table-checks.ts issueTargets (name, birthSurname) · strings.ts treeManager.valSurnameAsHusband · research:8fa29bc0 src/core/treechecks.ts surnameAsHusband (surnameForms, foldText; partners/separated ne), src/core/check.ts (info, tip zvlášť) · CHANGELOG výzkum 1.45.0 „Kontroly jako v aplikaci Strom“ · dirigent:spec/196 K4.1, rozhodnutí 19. 12.; prace/1219-vyzkum-196-u3 „Rozdíly proti aplikaci“ -->

<a id="A5.6"></a>
## A5.6 Możliwy duplikat osoby

Dwie osoby to być może ta sama, gdy mają to samo nazwisko i to samo imię i urodziły się w tych samych latach.
Porównuje się bez wielkości liter i znaków diakrytycznych. Wynik jest we **Wskazówkach** w grupie **Możliwy duplikat
osoby**.

- **Granice:**
  - Rok urodzenia: data urodzenia; bez niej chrzest (rok chrztu lub rok przed nim); bez niego zgon lub pochówek
    z wiekiem w chwili zgonu. Jeśli oba lata są z urodzenia, muszą się nakładać. W przeciwnym razie mogą być od
    siebie o 2 lata.
  - Gdy u jednej osoby brakuje imienia, wystarczy nazwisko i lata.
  - Osoby bez daty łączy się w pary tylko przy dokładnie tym samym imieniu i nazwisku. Osoby z datą nie łączy się
    w parę z osobą bez daty.
  - Nie zgłasza się: osób zastępczych i bez imienia i nazwiska, niezgodnej płci, rodzica i dziecka oraz par, w których
    jedna osoba na pewno zmarła przed urodzeniem (lub chrztem) drugiej.
- **Obsługa:** **To dwie różne osoby** ([A5.7](#A5.7)); przy werdykcie badania **Scal…** ([A5.6.1](#A5.6.1)).
- **Obowiązuje od:** aplikacja 1.9.9; lata z chrztu i zgonu 3.17.0
- Scalenie dwóch osób jednego drzewa to coś innego niż scalenie dwóch drzew albo import drzewa genealogicznego do
  drzewa ([A8](A8-merging-trees.md)): to prowadzi kreator i można je cofnąć ([A8.12](A8-merging-trees.md#A8.12)).
- **Od aplikacji 3.38.0:** w oknie **Scalanie osób** dawny **Podgląd** nazywa się **Porównaj krewnych**: pokazuje obok
  siebie otoczenie obu osób w drzewie. Różniące się daty stoją w oknie jako data („10.8.1851”, „ok. 1850”), nie
  w zapisanej postaci. Co okno wybiera wstępnie i co scalenie przenosi: [A5.6.3](#A5.6.3).

<!-- zdroj 3.38.0: app:f012451c index.html person-merge-compare-btn, src/ui/merge-ui.ts previewPersonMerge (TreeCompare.showComparison), shownConflictValue (formatFlexDate) · strings.ts personMerge.compareSurroundings · dirigent:prace/1210-app-ux-opravy O5 -->
<!-- zdroj: app:src/validation.ts:1084 birthYears, :1127 checkPossibleDuplicates STAND_IN_YEARS_SLACK · strings.ts treeManager.valGroupPossibleDuplicate, twoPeople · odkaz na A8: spec 134 (dokumentace „A5.6 odkaz“) -->

<a id="A5.6.1"></a>
### A5.6.1 Werdykt badania

Przy drzewie z badania aplikacja po otwarciu kontroli pyta badanie o wszystkie pary. Kontrola na odpowiedź nie czeka.
Badanie ocenia tylko osoby, które mają jego numer (P…). Rozstrzyga pierwsza reguła, która obowiązuje:

| Kolejność | Badanie ustaliło | Werdykt w aplikacji |
|---|---|---|
| 1 | nie zna osoby | brak |
| 2 | osoby już scaliło | **Scalono w badaniu** |
| 3–9 | dwie osoby oznaczone przez człowieka; inna płeć; rodzic i dziecko; urodzenie lub chrzest ponad 3 lata od siebie; jedna osoba zmarła, zanim druga się urodziła; rodzeństwo (drugie dziecko dostało imię zmarłego); inni rodzice | **Dwie osoby** |
| 10 | imiona i nazwiska różnią się w badaniu | **Niepewne** |
| 11–12 | ci sami rodzice i znane lata; ten sam zapis w źródle u obu | **Prawdopodobnie ta sama osoba** |
| 13–14 | bliskie lata i nic więcej; u jednej osoby brak daty | **Niepewne** |

- **Granice:**
  - Pary z werdyktem **Prawdopodobnie ta sama osoba** i **Scalono w badaniu** idą na górę, potem **Niepewne**, potem
    bez werdyktu.
  - Pary **Dwie osoby** idą na bok do wiersza **Rozróżnione przez badanie: n** i nie są liczone.
  - Werdykt, który przyjdzie do otwartej grupy, tylko dodaje etykietę. Kolejność zmieni się dopiero przy kolejnym
    otwarciu.
  - Pod grupą jest **Badanie ocenia…** lub **Ocenione przez badanie**. Gdy nie działa badanie, które oceniało przy
    ostatnim połączeniu: znacznik **Badanie wyłączone · Włącz** z „Ocenę par uzupełni badanie, gdy będzie działać.”
    (od aplikacji 3.37.0, [S1.11](S1-connecting-app-and-research.md#S1.11)). Badania, które oceniać nie umie, się nie wymienia.
- **Obsługa:** przy werdykcie **Scal…** (scalenie osób) lub **Wczytaj nową wersję** · terminal:
  `strom person compare P… P…`, dla wielu par `--pairs-from`. Połączenie z badaniem:
  [S1](S1-connecting-app-and-research.md).
- **Obowiązuje od:** aplikacja 3.17.0 (badanie 1.22.0)

<!-- zdroj: app:src/duplicate-verdicts.ts:18 MAX_JUDGE_PAIRS, :54 issueResearchPair, :142 verdictRank, :154 verdictsMode, :192 verdictReasonText · src/quality-bridge.ts:172 postDuplicates · strings.ts treeManager.verdict*, reason* · research:src/core/duplicates.ts judge YEARS_CLOSE · src/core/live.ts:168-192 · src/commands/quality.ts person compare -->

<a id="A5.6.2"></a>
### A5.6.2 Podpowiedź przy wpisywaniu osoby

Przy wpisywaniu nowej osoby aplikacja pokaże najwyżej 3 podobne osoby („Podobne osoby już istnieją:”). Porównuje
inaczej niż [A5.6](#A5.6): wynikiem podobieństwa jak przy scalaniu, nigdy z niezgodną płcią.
- **Obsługa:** **Przejdź do osoby**, **Użyj istniejącej** · wyłączenie **Ustawienia → Powiadomienia → Podpowiedzi
  duplikatów**.
- **Obowiązuje od:** aplikacja 1.4.0
- **Od aplikacji 3.38.0:** w oknie **Dodawanie dziecka** ostrzeżenie mówi też, że podobna osoba jest już dzieckiem
  osoby: „{imię (*rok)} jest już dzieckiem tej pary.” albo „… jest już dzieckiem osoby {rodzic}.”
  ([A9.11](A9-using-the-app.md#A9.11)).
- **Od aplikacji 3.38.0:**
  - każda podobna osoba ma też **To ta sama osoba – nie dodawać**: w oknie **Dodawanie …** za **Użyj istniejącej**,
    w edytorze nowej osoby przed **Przejdź do osoby**. Zamyka formularz bez zapisu i bez pytania o niezapisane
    zmiany; drzewo pokazuje istniejącą osobę w centrum i ją wyróżnia;
  - nowa osoba zapisana, mimo że ostrzeżenie pokazywało podobną osobę, dostaje w powiadomieniu z **Cofnij** także
    **Scal z Jan Horák…** (pierwsza osoba ostrzeżenia). Otwiera **Scalanie osób** z obiema osobami; którą zachować,
    wybiera wstępnie okno ([A5.6.3](#A5.6.3)). Dotyczy edytora nowej osoby i okna **Dodawanie …**; po **Dodaj
    i kolejne dziecko** i **Dodaj i kolejne rodzeństwo** (okno zostaje otwarte) się nie pojawia.

<!-- zdroj 3.38.0: app:445ac752 src/ui/duplicate-suggest.ts renderDuplicateSuggest (buttons: person notAdd + main, relation main + notAdd; shownCandidate = results[0]), notAddSuggestedPerson (forceCloseModal / closeRelationModal, setFocus, centerOnPerson, highlightPerson), offerDuplicateMerge (addUndoToastAction), src/ui/misc.ts addUndoToastAction, src/ui/person-modal.ts (createdFirstId), src/ui/relation-modal.ts (keepOpen return před offerDuplicateMerge; jen batchOpen = nová osoba) · strings.ts duplicates.notAdd, duplicates.mergeWith · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj 3.38.0: app:471774be src/ui/duplicate-suggest.ts alreadyChildNotes (druhý rodič z rel-other-parent-select) · strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · dirigent:prace/1210-app-ux-opravy Z12 -->
<!-- zdroj: app:src/ui/duplicate-suggest.ts:22 MAX_SUGGESTIONS, :75 runDuplicateCheck · findSimilarPersons SIMILAR_PERSON_THRESHOLD · strings.ts duplicateSuggest.settingLabel, useExisting -->

<a id="A5.6.3"></a>
### A5.6.3 Scalanie osób

Okno **Scalanie osób** łączy dwie osoby jednego drzewa w jedną. Wybiera wstępnie, którą osobę zachować i która dana
w sporze obowiązuje; człowiek może to zmienić. Dana, którą ma tylko jedna osoba, nie ginie.

- **Którą zachować:** w **Zachowaj** stoi osoba z większą liczbą danych i powiązań (wypełnione dane, opowieść, formy
  imienia i nazwiska, e-maile, rodzice, partnerzy, dzieci, wydarzenia, cytowane źródła, zdjęcia i dokumenty); przy
  remisie osoba, z której okno otwarto. Gdy okno zachowuje tę drugą, pod **Zachowaj** stoi „więcej danych i powiązań
  · otwarto dla: Jan Horak”. **Zamień** (⇄) zachowuje drugą osobę i przelicza wstępne wybory sporów. Inna osoba
  wybrana w **Scal z** ustawia wstępne wybory od nowa: zachowuje się osoba z większą liczbą danych, przy remisie ta
  w **Zachowaj**.
- **Bez drugiej osoby:** okno otwarte tylko dla jednej osoby wypełnia w **Scal z** najbardziej podobną osobę drzewa
  z notatką „najbardziej podobna osoba – można wybrać inną”. Nie proponuje osoby zastępczej ani rodziców czy dzieci
  osoby; bez wystarczająco podobnej osoby pole zostaje puste.
- **Co się stanie:** zdanie okna, np. „Osoba Jan Horak zostanie włączona do osoby Jan Horák. Powiązania, źródła
  i zdjęcia zostaną przeniesione.”
- **Spory:** tylko imię, nazwisko, data i miejsce urodzenia oraz data i miejsce zgonu, gdy mają je obie osoby i się
  różnią. Przy każdym **Zachowaj** albo **Użyj z drugiej**; wstępnie wybrana opcja niesie powód. Rozstrzyga
  pierwsze, co obowiązuje:
  1. imię i nazwisko, dane urodzenia i zgonu: dana jednej osoby jest potwierdzona (ręcznie, przez badanie albo stan
     udokumentowane lub prawdopodobne) albo ma cytowane źródło, a dana drugiej nic z tego: ta dana, „potwierdzone”
     albo „ma źródło”;
  2. daty: dokładniejsza data (dzień, potem miesiąc, potem rok, potem szacunek albo przedział): „dokładniejsze”;
  3. imię i nazwisko: osoby z większą liczbą danych: „więcej danych”;
  4. w przeciwnym razie **Zachowaj** bez powodu.
- **Forma, która nie zostanie przejęta:** pod sporem o imię lub nazwisko stoi np. „Zapis Jan Horak zostanie zachowany
  jako inna forma imienia lub nazwiska.” Forma trafia do innych form imienia i nazwiska cała (nieprzejęte nazwisko
  z wynikowym imieniem i odwrotnie) jako **Inna pisownia** ([A4.7.1](A4-surnames-and-families.md#A4.7.1)); nie
  zapisuje się, gdy osoba już ją ma albo gdy równa się wynikowemu imieniu i nazwisku.
- **Luki się uzupełniają:** pusta dana zachowanej osoby przejmuje wartość drugiej: imię (także zamiast „?”),
  nazwisko, płeć zamiast nieznanej, data, miejsce, adres i wiek przy urodzeniu i zgonie, przyczyna zgonu, tytuły,
  pytanie, zmarł(a), numer badania (REFN) z typem, opowieść (nie łączy się), portret z kadrem i datą, stan danej
  z przejętą wartością i ręczne potwierdzenie takiej danej, postać daty z pliku GEDCOM. Łączą się e-maile, inne formy
  imienia i nazwiska z rodzajem, dalsi rodzice i oznaczenia innego programu, każde raz. Nie zależy to od tego, którą
  osobę okno zachowuje.
- **Obsługa:** aplikacja: menu osoby › **Więcej** › **Scal z…**; edytor osoby **Scal z…**; przy werdykcie badania
  **Scal…** ([A5.6.1](#A5.6.1)); po zapisie nowej osoby **Scal z Jan Horák…** ([A5.6.2](#A5.6.2)). W oknie
  **Zachowaj**, **Scal z**, ⇄ **Zamień**, **Porównaj krewnych** ([A5.6](#A5.6)), **Scal osoby**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:445ac752 src/person-merge-defaults.ts personRichness, defaultKeep, backing (factConfirmation, researchConfirmation, STRONG_STATUS proven/probable → confirmed; factIsCited → source), datePrecision, defaultConflictChoice, namesNotTaken, src/ui/merge-ui.ts showPersonMergeDialog (bestDuplicateOf), setPersonMergePair, swapPersonMerge, updatePersonMergeHints, updatePersonMergeVariantNotes, updatePersonMergePreview (personMerge.into, why jen u předvybrané volby), detectFieldConflicts, src/merge/matching.ts bestDuplicateOf (SIMILAR_PERSON_THRESHOLD, bez zástupných, rodičů a dětí) · app:35b79ab8 src/person-merge-fill.ts fillMergeGaps (TEXT_GAPS, STATUS_OF, gedcomDates, isDeceased, refn, emails, addNameForms, story, photo, alsoChildOf, gedcomExtra, potvrzení) · src/ui/context-menu.ts, person-modal.ts btn-merge, duplicate-verdicts-ui.ts, duplicate-suggest.ts offerDuplicateMerge · strings.ts personMerge.* · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1, 1210-app-178-p2, 1211-app-178-p3 -->

<a id="A5.7"></a>
## A5.7 To nie błąd

Wynik, który nie jest błędem, się oznacza. Potem nie jest już zgłaszany, nawet gdy drzewo zostanie sprawdzone
ponownie.
Oznaczenie to zmiana drzewa: ma krok wstecz i wpis w historii zmian. Przy możliwym duplikacie przycisk nazywa się
**To dwie różne osoby**.

- **Granice:**
  - Ten sam wynik aplikacja rozpoznaje po rodzaju, osobach i przedmiocie. Przedmiot to rok przy zdarzeniu lub ślubie
    po zgonie, imię i nazwisko przy chrzestnym i najczęstszy zapis przy miejscu. Gdy coś z tego się zmieni, wynik
    pokaże się ponownie.
  - Przy drzewie z badania oznaczenie trafia do badania, gdy wszystkie osoby wyniku mają numer badania (najwyżej 20
    osób). Plik GEDCOM z badania oznaczeń nie niesie; przy wczytaniu nowej wersji przejmuje się je ze starej wersji
    drzewa.
  - Badanie respektuje oznaczenia przy zdarzeniu i ślubie po zgonie: `strom check` ich nie zgłasza, a agent ich nie
    bada.
  - Stan oznaczenia: **Wysłano do badania**, **Czeka na badanie** (badanie nie działa, wyśle się przy następnym
    połączeniu), **Tylko w aplikacji** (badanie go nie przyjęło albo osoby nie mają numeru; ponownie się nie
    wysyła), **Oznaczono w badaniu**.
  - Oznaczenie przy miejscu nie ma osób, dlatego do badania się go nie wysyła. Przy wydzieleniu części drzewa zostają
    tylko oznaczenia, których wszystkie osoby zostają.
  - Oznaczenie zapisane w badaniu aplikacja zna tylko przy otwartym drzewie z badania, gdy badanie działa.
  - **Od aplikacji 3.27.0:** przedmiot przy **Ślub w wieku poniżej 16 lat** to rok ślubu, przy **Zapisany wiek różni
    się o więcej niż 2 lata** dana (urodzenie, ślub, zgon), a przy ślubie jego rok. Oznaczony wynik widok Tabela
    pokazuje jako **nietypowe** i stamtąd można go też oznaczyć i przywrócić ([A6.7.5](A6-views.md#A6.7.5)).
  - **Od aplikacji 3.33.0:** oznaczenie przy domu (**Numery domu nakładają się w czasie**, **Dom z historią bez
    położenia**, [A5.10](#A5.10)) zachowuje identyfikator domu, nie osoby, a lista pokazuje dom tak, jak jest teraz
    zapisany. Do badania się go nie wysyła. Oznaczenie przy **Ręczna kolejność małżeństw nie zgadza się z datami**
    dotyczy tej kolejności małżeństw; inna ręczna kolejność pokaże wynik ponownie.
  - **Od aplikacji 3.37.0 (badanie 1.42.0):** oznaczenie przy domu trafia do badania według identyfikatora domu, bez
    osób. Oznaczenia domu, które wcześniej zostały **Tylko w aplikacji**, wysyłają się ponownie. Urządzenie, które
    otwiera drzewo z badania, ma oznaczenia osób i domów tak jak komputer ([S5.18](S5-phone.md#S5.18)). Eksport
    **Do udostępnienia innym** w trybie **Pełne dane** z całym drzewem niesie oznaczenia, a plik wczytany
    z powrotem do Stromu je przywraca ([S6.6](S6-tree-from-another-program.md#S6.6)); plik z badania nadal ich nie
    niesie.
  - **Od aplikacji 3.40.0 (badanie 1.45.0):** przedmiotem przy alternatywnym zapisie urodzenia lub zgonu
    ([A5.3.1](#A5.3.1)) jest najwcześniejszy rok jego daty; przy rodzeństwie ([A5.3.2](#A5.3.2)) i nazwisku rodowym po
    mężu ([A5.5.2](#A5.5.2)) tylko osoby. Badanie respektuje te oznaczenia tak samo: `strom check` ich nie zgłasza.
- **Obsługa:** w wierszu wyniku **To nie błąd** / **To dwie różne osoby**, przez 6 s propozycja **Cofnij**. Lista
  **Oznaczono jako „to nie błąd”: n** pod wynikami (od aplikacji 3.33.0 na końcu **Błędy w danych** w raporcie
  [A5.1](#A5.1)), przy każdym oznaczeniu data lub **Oznaczono w badaniu**, przycisk
  **Przywróć** · terminal: `strom quality list`, `strom quality dismiss possibleDuplicate P… P…`,
  `strom quality dismiss eventAfterDeath P… --subject 1861`, `strom quality dismiss sameNameSibling P… P…` (od
  badania 1.45.0), `strom quality undo …`. Oznaczenie zapisuje tylko człowiek, nigdy agent.
- **Obowiązuje od:** aplikacja 3.17.0 (badanie 1.22.0)

<!-- zdroj: app:c34a8e7a src/quality-dismiss.ts QUALITY_HOUSE_FEATURE quality.house (persons [], subject = id domu), qualityReleaseHouseMarks · src/ged-lists.ts _STROM_NOTERR (noErrMarks, jen soubor) · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/live.ts quality.house, src/core/apprecords.ts (_STROM_NOTERR projde, značky jen /quality) · dirigent:prace/1207-app-168-u4 (e2e e4562735: značka domu houseNoLocation až do dat zařízení) · spec/168 O1 -->
<!-- zdroj: app:src/validation.ts:1415 qualityFinding (3.27.0: marriageUnder16 rok, recordedAgeMismatch field + rok) · src/ui/table-view/table-bubble.ts · src/quality-dismiss.ts:47 sanitizeQualityDismissed, :152 dismissalFor, :186 dismissBody, mergeResearchMarks, carryOverTreeDecisions, dismissalsWithin · src/quality-bridge.ts:74 dismissReply · src/ui/quality-ui.ts:155 flushQuality, :257 readQualityMarks · src/data.ts:1674 dismissQualityFinding · src/ui/tree-stats.ts:104 DISMISS_TOAST_MS (3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts DISMISS_TOAST_MS, qualityDismissedHtml) · 3.33.0: app:63230199 src/ui/tree-health-errors-ui.ts qualityMarkWhat (houseNumbersOverlap, houseNoLocation: id domu · čísla, houseTitle), app:35ac39dd qualityMarkWhat (marriageOrderClash: pořadí jako klíč) · strings.ts treeManager.notAnError, twoPeople, dismissedRow, sentToResearch, waitingForResearch, appOnly, markedInResearch · research:src/commands/quality.ts PERSON · src/core/afterdeath.ts -->
<!-- zdroj 3.40.0: app:5a9d8a1e src/validation.ts qualityFinding (altBirthDiffers/altDeathDiffers: rok), src/ui/tree-health-errors-ui.ts qualityMarkWhat (dated) · research:8fa29bc0 src/commands/quality.ts (altBirthDiffers / altDeathDiffers --subject, sameNameSibling, siblingsTooClose, surnameAsHusband), src/core/quality.ts · dirigent:spec/196 „Všechny nové nálezy jde označit“ -->

<a id="A5.8"></a>
## A5.8 Przegląd drzewa → Jakość danych

Sekcja podsumowuje kontrolę i kompletność drzewa. Liczy tak samo jak **Błędy w danych** ([A5.1](#A5.1)), bez
oznaczonych wyników i bez par, które badanie rozróżniło.

| Blok | Co pokazuje |
|---|---|
| **Kontrola drzewa** | „Ostatnio 12.3. · całe drzewo · 3 zalecane kroki” (od aplikacji 3.39.0 raport, który otwiera **Akcje › Kontrola drzewa**, z zakresem) albo „Jeszcze brak raportu”; **Raporty ›**, **Sprawdź drzewo…** ([A5.1.2](#A5.1.2)); tylko drzewo z osobami. Stan kontroli AI badań: „Kontrola AI czeka w kolejce”, „Trwa kontrola AI · 3 z 7” z paskiem, „Kontrola AI gotowa · 2 nowe ustalenia” z kropką albo „2 ustalenia AI czekają na decyzję” ([A5.1.7](#A5.1.7)) |
| **Błędy w danych** (do aplikacji 3.38.0 **Spójność**) | od aplikacji 3.39.0 tylko liczby („2 błędy, 7 do sprawdzenia · 11 wskazówek”, inaczej „bez błędów”), **Pokaż w raporcie ›** i „11 wskazówek ›”. Do aplikacji 3.38.0 podsumowanie, 5 najpoważniejszych błędów i wyników do sprawdzenia, „i jeszcze n…”, przy wyniku przy domu „Dom: Lhota čp. 12” ([A5.10](#A5.10), [S10.11](S10-houses.md#S10.11)) |
| **Kompletność danych** | udział osób z **Data urodzenia**, **Data zgonu (u zmarłych)**, **Miejsce urodzenia**, **Zdjęcie**; poniżej 50 % wyróżnione; „Zawartość drzewa:” (zdjęcia, zdarzenia, źródła, załączniki) |
| **Pewność danych z badania**, **Gdzie brakuje dowodów** | udokumentowanie, zob. [R3.8](R3-verification-and-citation.md#R3.8) i [A3](A3-evidence-in-the-app.md) |
| **Struktura** | liczba związków; niepołączone części albo „Wszystkie osoby są połączone w jedną rodzinę.” |
| **Szybkie działania** | **Usuń osierocone miejsca (n)**, **Podziel na rodziny**; do aplikacji 3.38.0 także **Błędy w danych ›** |

- **Granice:**
  - Powyżej 10 MB zdjęć i załączników dochodzi powiadomienie („Media zajmują ponad 10 MB. Plik drzewa wolniej się
    zapisuje i udostępnia.”). Osierocone miejsce to miejsce, do którego nic się nie odwołuje.
  - Niepołączona część nie ma drogi do głównej rodziny; można ją wydzielić (**Wydziel niepołączone części**).
  - Karta w **Na czym się skupić** pokazuje liczbę błędów i najczęstszy rodzaj. Ma przycisk **Popraw** (otwarte
    drzewo) lub **Błędy w danych ›**; oba otwierają raport na **Błędy w danych**.
  - **Sprawdź drzewo…** działa tylko w otwartym drzewie. **Raport ›** jest, gdy drzewo ma raport całego drzewa.
  - **Od aplikacji 3.33.0:** blok **Kontrola drzewa**; **Błędy w danych ›** i wiersz „n wskazówek ›” otwierają raport
    (wcześniej **Szczegóły walidacji** i okno **Walidacja drzewa**).
  - **Od aplikacji 3.33.0:** stan kontroli AI blok pokazuje tylko w otwartym drzewie, gdy działa badanie tego samego
    drzewa. To ostatnia kontrola AI badań; otwarte ustalenia liczy, gdy się zakończyła.
  - **Od aplikacji 3.39.0:** **Pokaż w raporcie ›** i „n wskazówek ›” nie tworzą nowego raportu: przeliczają
    kontrole wbudowane ostatniego raportu całego drzewa na miejscu (ten sam raport i data, „wbudowane kontrole
    przeliczone 14:05”) i zostawiają jego ustalenia AI. Nowy raport tworzą tylko wtedy, gdy drzewo nie ma żadnego
    raportu całego drzewa. Tak samo karta w **Na czym się skupić** i odnośnik z widoku Tabela. Raport ma z powrotem
    **Przegląd drzewa ›**.
- **Obsługa:** **Przegląd drzewa → Jakość danych**; w menu drzewa do aplikacji 3.38.0 także bezpośrednio **Jakość
  danych**, od aplikacji 3.39.0 na jej miejscu **Kontrola drzewa** ([A5.1.10](#A5.1.10)).
  Działania, które zmieniają dane, są możliwe tylko w otwartym drzewie.
- **Obowiązuje od:** aplikacja 3.13.0; wskazówki i oznaczenia 3.17.0; „do sprawdzenia” zamiast „ostrzeżenie” 3.27.0;
  blok **Kontrola drzewa** 3.33.0; blok **Błędy w danych** tylko z liczbami i **Pokaż w raporcie ›** 3.39.0

<!-- zdroj: app:src/ui/tree-overview.ts:101 TOP_ISSUES, :108 LOW_SHARE, :1882 treeOverviewQualityHtml, :925 selectFocusCards · src/ui/tree-actions.ts:191 overview-quality · strings.ts treeOverview.consistencyTitle, completenessTitle, field*, contentLabel, mediaWarning, structureTitle, allConnected, quickActions, actValidation, actCleanPlaces, actSplitFamilies, cardValidation · 3.33.0: app:988b0f86 src/ui/tree-overview.ts blok check (q.persons === 0 → bez bloku, last = healthReports scope tree, lastRun, stepsCount, notRun, report, checkTree jen st.active, disabledHint), akce health, health-report, validation, validation-leads · strings.ts health.title, lastRun, notRun, report, checkTree, treeOverview.actValidation „Chyby v datech ›“ · app:33725830 src/ui/tree-overview.ts aiRun (st.active, liveSession health.last, !ended, treeId), rowQueued, rowRunning, rowFindings (counts.new) · app:63230199 src/ui/tree-overview.ts consistencyFindingSubject (findingHouse, houseNumberNoTown subject) · ověřeno na app:c10e7295 · 3.39.0: app:44aadd70 src/ui/tree-overview.ts treeOverviewQualityHtml (errorsRow, healthCountsHtml, showInReport, overviewLeads), openTreeHealthErrors (rebuiltAt) · 3db05bd1 overviewLast, noReport, reports, rowDoneNew · strings.ts treeOverview.errorsRow, showInReport, health.linkQuality, rebuiltAt · app:ee8531f4 -->

<a id="A5.9"></a>
## A5.9 `strom health` w terminalu

`strom health` wypisuje wbudowaną część kontroli drzewa tak, jak zna ją badanie. To ta sama część, którą badanie
wysyła do raportu w aplikacji ([A5.1.4](#A5.1.4)). Niczego nie zmienia.

| Wiersz wyjścia | Co pokazuje |
|---|---|
| „Kontrola drzewa · całe drzewo · …” | zakres i stan historii badania |
| „Kontrola danych: w porządku” / „Kontrola danych: PROBLEM” | stan `strom check`: błędy, ostrzeżenia, osoby bez dowodu |
| „Przybyło w ciągu 30 dni: …” | nowe osoby, fakty i źródła |
| „Linie: …”, „Kolejka: otwarte 4, odłożone 1” | linie (w kolejce, czeka, STOI) i kolejka („PUSTA”) |
| „Wysłane i długo bez odpowiedzi: …” | prośby wysłane ponad 30 dni temu |
| „Czeka na decyzję: 3”, „Czekające poprawki strom: …” | decyzje i poprawki Stromu |
| „Dane do weryfikacji: 5” | dane do weryfikacji z oryginałem, według linii |
| „Końce gałęzi nigdy nieprzeszukane: 6” | końce gałęzi; wymienia najwyżej 8 osób |
| „Materiał czekający na posortowanie: 4” | materiał bez osoby i otwarte partie |
| „Zadania, które nie czekają tak, jak strom potrzebuje: 1” | zadania z ustaleniem audytu |
| „Cytaty oryginałów: bez strony 2, bez skanu 7” | cytaty bez strony i bez skanu |
| „Następne kroki:” | najwyżej 10 kroków, każdy z poleceniem („1. kolejka jest pusta → strom run”) |
| „Kontrole AI: strom health --ai default --dry (ile zajmą), potem strom health --ai default” | jak uruchomić kontrole AI ([A5.9.1](#A5.9.1)); nie przy `--save`, w archiwum i w badaniu przykładowym |

| Krok | Polecenie |
|---|---|
| kontrola danych znalazła błędy | `strom check` |
| linia stoi, czekające zadania / nic w jej kolejce | `strom task list --research G… --state waiting` / `strom run --research G…` |
| prośby długo bez odpowiedzi | `strom task list --state waiting` |
| czeka na decyzję | `strom status` |
| kolejka jest pusta | `strom run` |
| poprawka strom | `strom fixes show …` |
| dane do weryfikacji w linii | `strom verify bulk --scope line --of G… --dry-run` |
| końce gałęzi nigdy nieprzeszukane | `strom edge` |
| materiał czekający na posortowanie | `strom input list` |

- **Granice:**
  - Kolejność kroków: spójność badania, linie, które stoją, stare prośby, decyzje, pusta kolejka, poprawki Stromu,
    weryfikacja według linii (najwięcej danych najpierw), końce gałęzi, materiał.
  - Linia stoi, gdy jest aktywna i nie ma w kolejce żadnego zadania. Pusta kolejka jest krokiem tylko przy aktywnej
    linii.
  - Archiwum i badanie przykładowe pomijają linie, kolejkę, prośby, weryfikację, końce gałęzi i czekanie zadań.
  - Wyjście jest w języku badania, z `--lang` w innym.
- **Obsługa:** terminal:
  - `strom health` całe drzewo; `--scope line:G…` jedna linia, `--scope person:P…` jedna osoba;
  - `--json` wyjście dla programów;
  - `--save` zapisuje wyjście jako raport C… (stan „zapisano”);
  - `strom health list` zapisane raporty od najnowszego, 10 najnowszych (`--all` wszystkie);
    bez raportu „jeszcze brak raportu …”;
  - `strom health show C…` jeden raport.
- **Obowiązuje od:** badanie 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (register health, health list, health show; builtinLines; stepWords → příkazy; „  1. {what} → {command}“; edges.people.slice(0, 8)) · src/core/health.ts builtin (archive), stepsOf (pořadí, stuck, queue-empty), SENT_OLD_DAYS 30, STEPS_MAX 10, EDGE_PEOPLE_MAX 50 · src/core/live.ts GET /health/builtin · assets/lang/cs.json ui.health.head, check.ok, check.problem, growth, lines, line.*, queue, queue.empty, sent, decide, fixes, verify, edges, material, batches, tasks, citations, steps, step.*, saved, list.none, run.state.built · help: strom help health, health list, health show · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.9.1"></a>
### A5.9.1 Kontrole AI w terminalu: `strom health --ai` i `strom audit`

Kontrolę AI można też w terminalu uruchomić, śledzić, zatrzymać i rozstrzygnąć. To ta sama kontrola z tymi samymi
ustaleniami co w aplikacji ([A5.1.6](#A5.1.6) do [A5.1.9](#A5.1.9)); to, co rozstrzygnie się w terminalu, pokazuje
aplikacja, i odwrotnie.

| Polecenie | Co robi |
|---|---|
| `strom health --ai default --dry` | tylko szacunek: minuty pracy agenta i liczba sesji; nic nie zapisuje |
| `strom health --ai default` | zadanie kontroli AI na początku kolejki i raport C…; wykona je następna sesja |
| `strom health --ai G,A --scope person:P0001` | wybrane kontrole jednej osoby (`--scope line:G…` jednej linii) |
| `strom health --ai default --changed` | tylko to, co zmieniło się od ostatniej kontroli AI tego samego zakresu |
| `strom health list` | raporty z ich stanem: zapisano, w kolejce, trwa, zakończono, zatrzymano, nie dokończono; przy kontroli AI przebyte kontrole, ustalenia i ile jest nowych, zaakceptowanych i odrzuconych |
| `strom health show C0002` | jeden raport: stan, kolejność kroków według agenta, ustalenia z proponowaną poprawką i wbudowana część z tego czasu |
| `strom health stop` | zatrzymuje kontrolę AI, która czeka lub trwa (`strom health stop C0002` jedną z nich) |
| `strom audit list` | ustalenia AI; `--run C0002` jednego raportu, `--state new\|accepted\|dismissed` tylko tak rozstrzygnięte |
| `strom audit accept A-1a2b3c4d` | akceptuje ustalenie: staje się zadaniem kolejki |
| `strom audit dismiss A-1a2b3c4d` | odrzuca ustalenie: nie zostanie zgłoszone ponownie |
| `strom audit undo A-1a2b3c4d` | cofa decyzję: ustalenie jest znowu nowe, zadanie zaakceptowanego zostaje odrzucone, jeśli się nie rozpoczęło |

- **Granice:**
  - `--ai default` to G, A, B, C, D, H, I oraz L, gdy domy są włączone; `all` wszystkie od A do L; `none` tylko część
    wbudowana. Kody kontroli są w [A5.1.6](#A5.1.6).
  - `--changed` wymaga `--ai`. Bez wcześniejszej kontroli AI tego samego zakresu przechodzi wszystko.
  - Agent tylko czyta i proponuje; drzewa ani badania nie zmienia. Jeden przebieg zapisuje najwyżej 30 ustaleń.
  - Drugiej kontroli AI tego samego zakresu badanie nie uruchomi, dopóki pierwsza się nie skończy.
  - Archiwum Strom i badanie przykładowe nie uruchamiają kontroli AI.
  - `strom audit accept`, `dismiss` i `undo` są tylko dla człowieka, nigdy dla agenta. Kilka ustaleń idzie do badania
    wszystkie albo żadne, jednym zapisem. `--expect` odrzuca decyzję, gdy ustalenia w międzyczasie się zmieniły.
  - Zaakceptowanego ustalenia nie da się cofnąć ani odrzucić, gdy jego zadanie się rozpoczęło.
- **Obsługa:** terminal; w aplikacji części **Kontrole AI** w wyborze i **Ustalenia AI** w raporcie.
- **Obowiązuje od:** badanie 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (health --ai, --scope, --changed, --dry; health list, health show, health stop; audit list --run --state; audit accept, dismiss, undo --expect, person PERSON; audit add, checked, summary, order jen agent) · src/core/audit.ts AUDIT_MAX 30, startRun (health.running, health.archive), decide (vše nebo nic, audit.started), stopRun · src/core/health.ts estimate (sessions), changedOf · assets/lang/cs.json ui.health.ai, run.state.* · help: strom help health, health stop, audit list, audit accept, audit dismiss, audit undo (výzkum fc7eb632) · CHANGELOG.cs.md 1.38.0 -->

<a id="A5.10"></a>
## A5.10 Domy w kontroli

W drzewie z numerami domów ([S10.1](S10-houses.md#S10.1)) kontrola danych szuka trzech wyników przy domach. **Błędy
w danych** ([A5.1](#A5.1)) je pokazuje, a wiersz **Domy** kontroli wbudowanych je liczy ([A5.1.3](#A5.1.3)).

| Wynik w aplikacji | Waga | Kiedy | Przyciski w wierszu |
|---|---|---|---|
| **Numery domu nakładają się w czasie** | do sprawdzenia | dwa numery jednego domu (własne, połączone ręcznie lub z badania) obowiązują jednocześnie dłużej niż 1 rok; „čp. 9 (1820–1880) i čp. 16 (1872–1915)” | **Dom ›** (numery w czasie), **Rozdziel dom…** |
| **Numer domu bez miejscowości** | do sprawdzenia | dana z numerem domu i bez miejsca; „Miejsce zamieszkania 1851: čp. 27”, „brak miejscowości, dom nie powstaje” | **Edytuj…** |
| **Dom z historią bez położenia** | wskazówka (**Wskazówki**) | dom z historią nie ma położenia ręcznego, a badanie go nie umiejscowiło; „1872–1915 · 5 osób · bez położenia ręcznego ani z badań” | **Dom ›** (mapa) |

- **Granice:**
  - Drzewo bez jedynego domu nie ma żadnego z tych wyników.
  - **Dom ›** otwiera stronę domu nad raportem; po jej zamknięciu raport jest z powrotem. Dom innego drzewa otwiera
    się po przełączeniu drzewa.
  - **Rozdziel dom…** otwiera okno **Domy** z rozdzieleniem domu ([S10.2](S10-houses.md#S10.2)). Tylko w otwartym
    drzewie, które da się edytować, nie w zapisanym HTML i nie przy domach tylko do odczytu.
  - **Edytuj…** otwiera edycję tej danej przy osobie; nie w drzewie tylko do odczytu.
  - Położenie z badania kontrola zna tylko dla otwartego drzewa, gdy badanie działa i wczytało już swoją listę domów.
    Do tego czasu **Dom z historią bez położenia** nie zgłasza. Drzewo bez badania albo badanie bez domów liczy tylko
    położenie ręczne.
  - Lista domów badania, która przyjdzie po otwarciu raportu, pokaże się dopiero przy następnym otwarciu.
  - **To nie błąd** przy domu zachowuje identyfikator domu, nie osoby ([A5.7](#A5.7)).
- **Obsługa:** raport **Kontrola drzewa** › **Błędy w danych**; **Przegląd drzewa → Jakość danych** › **Spójność**
  („Dom: Lhota čp. 12”, [A5.8](#A5.8)).
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:63230199 src/validation.ts checkHouses (collectHouses prázdné → nic, HOUSE_OVERLAP_YEARS 1, withResearchNumbers, overThreshold, data.houses location, research 'unknown' → nic, row.located !== false, houseNumberWithoutTown, placeFactLabel) · src/ui/house-state-ui.ts houseValidationResearch (null bez výzkumu nebo funkce house, 'unknown') · src/ui/tree-health-errors-ui.ts houseCheckRowExtra (openHouse numbers/map, canSplit !ro !isViewMode active !housesReadOnly, editHouseFact !ro), openHouseFromHealth, splitHouseFromHealth, qualityMarkWhat · src/__tests__/validation-houses.test.ts · strings.ts treeManager.valHouseNumbersOverlap, valHouseNumberNoTown, valHouseNoLocation, editHouseFact, houses.integration.overlapDetail, noTownSubject, noTownDetail, noLocationDetail, splitHouse, searchHouse · ověřeno na app:c10e7295 -->

<a id="A5.11"></a>
## A5.11 Czego szuka każda wbudowana kontrola aplikacji

Siedem wbudowanych kontroli aplikacja oblicza sama w przeglądarce: bez AI, bez sieci i bezpłatnie („Zawsze włączone,
bez AI, bezpłatne, od razu.”). Działają przy każdym raporcie i nie da się ich wyłączyć. Każda ma w raporcie wiersz
([A5.1.3](#A5.1.3)), a gdy coś znajdzie, daje zalecany krok. Drzewa nie zmieniają; każdy krok tylko otwiera miejsce,
w którym rzecz się poprawia.

| Kontrola | Zakres | Krok | Objaśnienie |
|---|---|---|---|
| **Błędy w danych** | osoby zakresu | tylko przy błędzie | [A5.11.1](#A5.11.1) |
| **Kompletność i dowody** | osoby zakresu | od 1 osoby bez źródła | [A5.11.2](#A5.11.2) |
| **Struktura** | całe drzewo | od 2 części | [A5.11.3](#A5.11.3) |
| **Bezpieczeństwo danych** | całe drzewo | od 30 dni bez kopii i ze zmianami | [A5.11.4](#A5.11.4) |
| **Pokrycie przodków** | od jednej osoby | luka do pradziadków | [A5.11.5](#A5.11.5) |
| **Miejsca do określenia** | całe drzewo | od 1 miejsca bez położenia | [A5.11.6](#A5.11.6) |
| **Domy** | całe drzewo | żaden | [A5.11.7](#A5.11.7) |

- **Granice:** zakres **Linia** albo **Osoba** zawęża tylko **Błędy w danych**, **Kompletność i dowody** i **Pokrycie
  przodków**. Pozostałe kontrole liczą całe drzewo. Osób zastępczych nie liczy żadna z nich.
- **Obsługa:** raport **Kontrola drzewa** › **Wbudowane kontrole**; wiersz i krok mają każdy swój przycisk.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_SOURCES, healthSourcesFor (narrowing errors, evidence, ancestors), buildBuiltinReport, healthSteps · src/ui/tree-health-ui.ts healthFacts · src/ui/tree-health-dialog-ui.ts builtinsNote · strings.ts health.builtinsNote -->

<a id="A5.11.1"></a>
### A5.11.1 Błędy w danych

Kontrola danych drzewa: relacje, daty i wiek, źródła i import, wskazówki, duplikaty i domy ([A5.2](#A5.2) do
[A5.6](#A5.6), [A5.10](#A5.10)). Wiersz sumuje wszystkie jej wyniki, krok daje tylko przy błędzie.

- **Czego szuka:** naruszeń reguł i progów z [A5.2](#A5.2) do [A5.6](#A5.6), na przykład rodziców młodszych niż 12
  lub starszych niż 80 lat przy urodzeniu dziecka, życia dłuższego niż 115 lat, ślubu przed urodzeniem partnera.
  Oblicza się dla całego drzewa, a pokazuje się to, co dotyczy osób zakresu.
- **Przykład:** Josef Horák urodził się w 1862, jego matka Marie Vlková zmarła w 1860. Wiersz „1 błąd (bez „to nie
  błąd”)”, krok „1 błąd w danych” z uzasadnieniem **Dziecko urodzone po śmierci matki**.
- **Co można zrobić z ustaleniem:** poprawić daną przy osobie, przy niektórych wynikach **Napraw** jednym kliknięciem
  ([A5.1.1](#A5.1.1)), albo oznaczyć wynik jako **To nie błąd** ([A5.7](#A5.7)). Oznaczony wynik nie jest już liczony
  ani pokazywany, dopóki oznaczenia się nie cofnie.
- **Granice:**
  - krok tylko przy błędzie; wyniki do sprawdzenia i wskazówki kroku nie dają, zostają w **Błędy w danych**;
  - uzasadnienie kroku wymienia najwyżej 2 rodzaje pierwszych błędów;
  - **Pokaż błędy** i **Błędy w danych ›** przewijają do części **Błędy w danych** raportu.
- **W badaniu:** badanie ma własną kontrolę `strom check` ([R5](R5-conflicts.md)); jej wynik to wiersz **Spójność
  badań** ([A5.12.9](#A5.12.9)).
- **Obsługa:** raport › **Błędy w danych**; **Przegląd drzewa → Jakość danych** ([A5.8](#A5.8)).
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData(data) při každém otevření), healthFacts (healthErrorsShown s osobami rozsahu, validationCounts), healthStepParts case 'errors' (kinds.slice(0, 2)), runHealthStep case 'errors' scrollTreeHealthTo · src/tree-health.ts healthSteps (errors jen report.errors.errors > 0) · strings.ts health.srcErrorsValue, stepErrors, stepErrorsAct, linkErrors · src/validation.ts -->

<a id="A5.11.2"></a>
### A5.11.2 Kompletność i dowody

Liczy osoby, które nie mają żadnego źródła.

- **Czego szuka:** osoby, która nie ma cytowanego źródła ani u siebie, ani przy żadnym swoim zdarzeniu, ani przy
  żadnym swoim związku. Źródło ślubu dokumentuje więc oboje partnerów. Osób zastępczych się nie liczy.
- **Przykład:** Anna Horáková ma datę urodzenia z pamięci rodzinnej i nie ma żadnego cytatu. Wiersz „bez źródła 12
  z 80 osób”, krok „12 osób bez źródła” („Osoby bez żadnego źródła.”).
- **Co można zrobić z ustaleniem:** **Pokaż w drzewie** zamyka raport i wyróżnia w drzewie osoby bez źródła („Osoby
  bez źródła: 12 osób”). Liczba przelicza się, w miarę jak przybywa źródeł, a stamtąd można wrócić do raportu. Źródło
  dodaje się cytatem ([A3.2](A3-evidence-in-the-app.md#A3.2)). **To nie błąd** tu nie ma.
- **Granice:** w zakresie **Linia** albo **Osoba** liczy tylko osoby zakresu. **Jakość danych ›** otwiera **Przegląd
  drzewa** w sekcji **Jakość danych** ([A5.8](#A5.8)).
- **W badaniu:** badanie liczy swoje osoby bez dowodu w `strom check` i `strom health` („Kontrola danych”); kontrola
  AI **Źródła** szuka też cytatów bez strony lub skanu ([A5.13.6](#A5.13.6)).
- **Obsługa:** krok **Pokaż w drzewie**; wiersz **Jakość danych ›**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts noSource (computeEvidenceGaps(data).noSource, osoby rozsahu, isPlaceholder), runHealthStep case 'noSource' (highlightGroup kind noSource, recount, returnTo openTreeHealthReport section steps), healthSourceRow case 'evidence' (link quality) · src/evidence.ts computeEvidenceGaps · strings.ts health.srcEvidenceValue, stepNoSource, stepNoSourceWhy, stepNoSourceAct, treeOverview.hlNoSource · research:1b3685e0 src/core/health.ts builtin check.unproven -->

<a id="A5.11.3"></a>
### A5.11.3 Struktura

Sprawdza, czy wszystkie osoby drzewa są połączone w jedną rodzinę.

- **Czego szuka:** grup osób, które nie są ze sobą połączone przez rodziców, dzieci ani związki. Częścią jest też
  jedna osoba bez żadnej relacji. Liczą się tylko grupy z rzeczywistą osobą.
- **Aplikacja nowsza niż 3.41.0:** także pary, która powstała tylko przez dodanie rodzica i nie ma dzieci
  ([A9.11](A9-using-the-app.md#A9.11)).
- **Przykład:** do drzewa Horáków doszła rodzina siostry Marie Vlkovej, ale nikt jej nie dołączył. Wiersz „24 związki
  · 2 niepołączone części”, krok „Niepołączone części: 2” („1 rodzina bez połączenia z resztą drzewa.”), w **Co
  hamuje rozwój drzewa** „1 rodzina nie jest połączona z drzewem”.
- **Co można zrobić z ustaleniem:** uzupełnić brakującą relację przy osobie albo **Podziel na rodziny** otwiera
  **Podziel** ([A14.4](A14-trees-and-structure.md#A14.4)) i samodzielne rodziny można zapisać jako osobne drzewa.
  **To nie błąd** tu nie ma.
- **Granice:**
  - liczba w wierszu i w nazwie kroku obejmuje też główną rodzinę; uzasadnienie i **Co hamuje rozwój drzewa** jej nie
    liczą;
  - liczy zawsze całe drzewo, także w zakresie **Linia** albo **Osoba**;
  - **Struktura ›** w **Co hamuje rozwój drzewa** przewija do **Wbudowane kontrole**; **Jakość danych ›** przy
    wierszu otwiera **Przegląd drzewa** w sekcji **Jakość danych**.
- **Obsługa:** krok **Podziel na rodziny**; wiersz **Jakość danych ›**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts parts (findComponents(data).filter(c => c.count > 0)), healthStepParts case 'parts' (stepParts(count), stepPartsWhy(count - 1)), healthHoldsLines (holdsParts(count - 1), linkStructure → builtins), healthSourceRow case 'structure' (unions · qualityParts, allConnected, link quality), runHealthStep case 'parts' showSplitDialog · src/components.ts findComponents, describe (count = skutečné osoby) · src/tree-health.ts buildBuiltinReport (structure found při parts > 1) · strings.ts health.stepParts, stepPartsWhy, stepPartsAct, holdsParts, linkStructure, treeOverview.unions, qualityParts, allConnected -->

<a id="A5.11.4"></a>
### A5.11.4 Bezpieczeństwo danych

Pilnuje, kiedy drzewo było ostatnio zapisane w całości do pliku. Drzewo w przeglądarce może zniknąć razem z danymi
przeglądarki ([S8.1](S8-where-the-data-are.md#S8.1)); plik jest kopią zapasową poza nią.

- **Czego szuka:** dni od ostatniego zapisu całego drzewa do pliku, a gdy nigdy nie było zapisane, od jego założenia.
  Krok daje od 30 dni i tylko wtedy, gdy drzewo od zapisu się zmieniło.
- **Przykład:** drzewo Horáków było ostatnio zapisane do pliku 4.2. i od tego czasu przybyło w nim osób. 40 dni
  później wiersz „kopia w pliku 4.2.” i krok „Drzewo nie jest zapisane do pliku od 40 dni” („Kopia zapasowa w pliku
  chroni przed utratą całego drzewa.”).
- **Co można zrobić z ustaleniem:** **Zapisz kopię** zapisuje całe drzewo do pliku: do pliku, z którym drzewo jest
  powiązane, przy włączonym szyfrowaniu zaszyfrowane, inaczej jako nową kopię. **To nie błąd** tu nie ma.
- **Granice:**
  - drzewo bez zmian od zapisu kroku nie daje, nawet po 30 dniach;
  - w trybie przeglądania i w zapisanym HTML stan to „nieznane na tym urządzeniu”; drzewo jeszcze nigdy niezapisane
    ma „jeszcze nie zapisane do pliku”;
  - wiersz nie ma odnośnika; zapis działa tylko w otwartym drzewie, inne drzewo najpierw się otwiera.
- **Obsługa:** krok **Zapisz kopię**; wskaźnik **Tylko w przeglądarce** ([S8.4](S8-where-the-data-are.md#S8.4)).
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_BACKUP_DAYS 30, buildBuiltinReport safety (days >= 30 && unsaved) · src/ui/tree-health-ui.ts healthFacts backup (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null), healthSourceRow case 'safety' (faint), runHealthStep case 'backup' (healthOpenTree, saveTreeCopy) · src/ui/file-copy-ui.ts saveTreeCopy (activeFileHandleName → saveActiveTreeToFile, isEncryptionEnabled → saveTreeCopyEncrypted, exportTreeJSON full ALL_CONTENT) · strings.ts health.stepBackup, stepBackupWhy, stepBackupAct, srcSafetySaved, srcSafetyNever, srcSafetyUnknown -->

<a id="A5.11.5"></a>
### A5.11.5 Pokrycie przodków

Znajduje najbliższe pokolenie przodków jednej osoby, w którym kogoś brakuje.

- **Czego szuka:** pokoleniami (rodzice, dziadkowie, pradziadkowie, kolejne) porównuje znane miejsca przodków z pełną
  liczbą 2, 4, 8 … Liczą się tylko biologiczni rodzice, nie osoby zastępcze. Przodek, do którego prowadzi więcej
  dróg, zajmuje więcej miejsc. Wynikiem jest pierwsze pokolenie, w którym brakuje któregoś miejsca.
- **Od kogo:** w zakresie **Osoba** od sprawdzanej osoby, w zakresie **Linia** od osoby początkowej linii, inaczej od
  osoby na pierwszym planie otwartego drzewa, a bez niej od osoby domyślnej drzewa.
- **Przykład:** Jan Horák ma w drzewie rodziców i troje z czworga dziadków; brakuje ojca Marie Vlkovej. Wiersz „od
  Jan Horák: dziadkowie znanych 3 z 4”, krok „Dziadkowie (Jan Horák): znanych 3 z 4” („Najbliższe pokolenie,
  w którym brakuje przodków.”).
- **Co można zrobić z ustaleniem:** **Pokaż przodków** i **Przodkowie ›** otwierają **Przegląd drzewa** przy
  przodkach tej osoby. Brakującego przodka można uzupełnić albo zostawić jego szukanie badaniu (końce gałęzi,
  [A5.12.7](#A5.12.7)).
- **Granice:**
  - krok tylko do pradziadków (3. pokolenie); luka dalej jest tylko w wierszu;
  - gdy każde pokolenie aż do najstarszego znanego przodka jest pełne: „od Jan Horák: żadne znane pokolenie nie ma
    luki”;
  - bez osoby „nie wybrano osoby”; osoba bez rodziców ma „rodzice znanych 0 z 2”.
- **Obsługa:** krok **Pokaż przodków**; wiersz **Przodkowie ›**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts ancestors (ancestorGenerations, první g.filled < g.expected, jinak poslední plná, bez generací n 1 0 z 2), rootOf, healthSourceRow case 'ancestors' (srcAncestorsNone, srcAncestorsFull, srcAncestorsValue), runHealthSource ancestors (showTreeOverview section ancestors) · src/tree-overview.ts ancestorGenerations (bioParents, expected 2 ** n, filled po cestách, deepest), ancestorGenerationLabel · src/tree-health.ts ANCESTOR_STEP_MAX_GEN 3, healthScopeRoot · strings.ts health.stepAncestors, stepAncestorsWhy, stepAncestorsAct, linkAncestors, treeOverview.ancestorGeneration -->

<a id="A5.11.6"></a>
### A5.11.6 Miejsca do określenia

Liczy miejsca drzewa, które nie mają jeszcze położenia na mapie.

- **Czego szuka:** każdego miejsca zapisanego przy urodzeniu, zgonie, zdarzeniach osób, ślubach, rozwodach
  i zdarzeniach związków, które w drzewie nie ma położenia. Tak samo zapisane miejsca to jedno miejsce; wielkość
  liter, znaki diakrytyczne, kropki, przecinki i spacje nie mają znaczenia.
- **Przykład:** przy chrztach dzieci Horáków zapisana jest „Dolní Lhota”, której mapa jeszcze nie znalazła. Wiersz
  „4 miejsca bez położenia”, krok „4 miejsca bez położenia” („Miejsc bez położenia brakuje na mapie.”).
- **Co można zrobić z ustaleniem:** **Określ miejsca** i **Miejsca ›** otwierają okno **Miejsca** tylko z miejscami
  bez położenia ([A6.5.10](A6-views.md#A6.5.10)). Położenie można wybrać na mapie, wyszukać przez mapę albo ustalić
  w badaniu ([A6.5.2](A6-views.md#A6.5.2)). **To nie błąd** tu nie ma.
- **Granice:** liczy zawsze całe drzewo. Okno **Miejsca** można otworzyć tylko w otwartym drzewie, które da się
  edytować.
- **W badaniu:** położenie, które zna badanie, miejsce dostaje z badania ([R4.1](R4-places.md#R4.1)); kontrola AI
  **Miejsca** szuka miejsc zapisanych różnie ([A5.13.5](#A5.13.5)).
- **Obsługa:** krok **Określ miejsca**; wiersz **Miejsca ›**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts placesUnplaced ([...collectPlaces(data).keys()].filter(k => !geos[k])), runHealthSource places (healthOpenTree, showPlacesManager unplaced), healthSourceRow case 'places' (r.active && found) · src/places.ts placeKey (NFD, lowercase, [.,;], mezery), forEachPlaceFact, collectPlaces · strings.ts health.stepPlaces, stepPlacesWhy, stepPlacesAct, srcPlacesOk, linkPlaces -->

<a id="A5.11.7"></a>
### A5.11.7 Domy

W drzewie z numerami domów sumuje wyniki kontroli domów ([A5.10](#A5.10)).

- **Czego szuka:** **Numery domu nakładają się w czasie** i **Numer domu bez miejscowości** (do sprawdzenia), **Dom
  z historią bez położenia** (wskazówka). Wyniki oznaczone **To nie błąd** się nie liczą.
- **Przykład:** dom Horáków w Lhocie ma čp. 9 (1820–1880) i čp. 16 (1872–1915). Wiersz „1 do sprawdzenia” albo
  „każdy dom z historią ma położenie”, gdy nic nie znajdzie.
- **Co można zrobić z ustaleniem:** **Błędy w danych ›** przewija do wyników przy domach; przy nich **Dom ›**,
  **Rozdziel dom…**, **Edytuj…** i **To nie błąd** ([A5.10](#A5.10)).
- **Granice:** wiersz ma tylko drzewo z co najmniej jednym domem; kroku nie daje.
- **W badaniu:** badanie prowadzi domy samo ([S10](S10-houses.md)); kontrola AI **Domy** szuka w domach tego, czego
  kontrola danych nie widzi ([A5.13.8](#A5.13.8)).
- **Obsługa:** wiersz **Błędy w danych ›**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues houseNumbersOverlap, houseNumberNoTown, houseNoLocation), healthSourceRow case 'houses' (linkErrors) · src/tree-health.ts buildBuiltinReport houses (count overlap + noTown, traces noLocation), healthSteps (houses žádný krok) · strings.ts health.srcHouses, srcHousesOk, srcHousesValue -->

<a id="A5.12"></a>
## A5.12 Czego szukają wiersze badania

Wiersze badania ([A5.1.4](#A5.1.4)) badanie oblicza samo ze swoich danych, bez agenta i bez AI, i niczego przy tym
nie zmienia. Są w raporcie przy drzewie z badania, które działa i to potrafi; inaczej ich nie ma, a wybór mówi
dlaczego. Te same dane wypisuje `strom health` ([A5.9](#A5.9)).

| Wiersz | Wynik, gdy | Zakres | Objaśnienie |
|---|---|---|---|
| **Pewność danych z badania** | czeka co najmniej 1 dana do weryfikacji | zakres | [A5.12.1](#A5.12.1) |
| **Oczekujące i audyt zadań** | stara prośba albo zadanie z ustaleniem audytu | zakres | [A5.12.2](#A5.12.2) |
| **Linie i kolejka** | linia stoi albo kolejka jest pusta | zakres | [A5.12.3](#A5.12.3) |
| **Poprawki Stromu** | czeka co najmniej 1 poprawka | całe drzewo | [A5.12.4](#A5.12.4) |
| **Weryfikacja z oryginałami** | cytat oryginału bez strony lub skanu | zakres | [A5.12.5](#A5.12.5) |
| **Decyzje** | czeka co najmniej 1 rzecz | zakres | [A5.12.6](#A5.12.6) |
| **Końce gałęzi** | koniec gałęzi bez wyszukiwania | zakres | [A5.12.7](#A5.12.7) |
| **Materiały i partie** | materiał lub partia bez osoby | całe drzewo | [A5.12.8](#A5.12.8) |
| **Spójność badań** | `strom check` znalazł błąd | całe drzewo | [A5.12.9](#A5.12.9) |
| **Wzrost drzewa** | nigdy | całe drzewo | [A5.12.10](#A5.12.10) |

- **Granice:**
  - Archiwum Strom i badanie przykładowe nie mają linii, kolejki, próśb, weryfikacji, końców gałęzi ani audytu
    zadań.
  - Kroki badania mają przycisk tylko w otwartym drzewie, gdy badanie działa; inne drzewo najpierw się otwiera.
  - Badanie wysyła najwyżej 10 kroków w kolejności: spójność badań, linie, które stoją, stare prośby, decyzje, pusta
    kolejka, poprawki Stromu, weryfikacja linii, końce gałęzi, materiały.
- **Obsługa:** raport › **Wbudowane kontrole** i **Zalecane kroki**; terminal `strom health`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows (found/ok, wholeTree) · research:1b3685e0 src/core/health.ts builtin (archive, lineOk, inScope), stepsOf (pořadí, STEPS_MAX 10) · src/core/live.ts GET /health/builtin -->

<a id="A5.12.1"></a>
### A5.12.1 Pewność danych z badania

Liczy dane, które badanie przejęło z indeksu lub odpisu i które czekają na weryfikację z oryginałem zapisu.

- **Czego szuka:** danych w zadaniach weryfikacji, które w badaniu jeszcze czekają
  ([S7.6](S7-reliability-and-verification.md#S7.6)). Dla każdej linii z takimi danymi daje krok, linię z największą
  liczbą danych jako pierwszą.
- **Przykład:** w linii Horákovi czeka 5 urodzeń przejętych z indeksu. Wiersz „5 danych do potwierdzenia”, krok
  „5 danych do weryfikacji z oryginałem · Horákovi” („Dane z indeksów, nie z oryginału zapisu.”).
- **Co można zrobić z ustaleniem:** **Zweryfikuj linię** otwiera zbiorczą weryfikację danych
  ([S7.5](S7-reliability-and-verification.md#S7.5)). Weryfikację wykonuje potem agent w kolejce. **To nie błąd** tu
  nie ma.
- **W badaniu:** `strom verify bulk --scope line --of G… --dry-run`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows confirm (verify.waiting) · src/ui/tree-health-ui.ts runHealthResearchStep verify → showVerifyBulkDialog · research:1b3685e0 src/core/health.ts builtin verify (verifyWaiting, byLine), stepsOf verify-line (facts sestupně) · src/commands/health.ts step verify-line → strom verify bulk · strings.ts health.srcConfirmValue, stepVerifyLine, stepVerifyLineWhy, actVerify -->

<a id="A5.12.2"></a>
### A5.12.2 Oczekujące i audyt zadań

Pilnuje próśb, na które od dawna nie przyszła odpowiedź, i zadań, które nie czekają tak, jak badanie potrzebuje.

- **Czego szuka:** prośby do archiwum lub parafii wysłanej ponad 30 dni temu bez odpowiedzi oraz zadań z ustaleniem
  audytu czekania (`strom task audit`, [R6.9](R6-awaiting-action.md#R6.9)).
- **Przykład:** prośba o odpis z księgi metrykalnej Lhoty wyszła 45 dni temu. Wiersz „1 prośba wysłana ponad 30 dni
  temu · 0 zadań z ustaleniem audytu”, krok „1 prośba wysłana ponad 30 dni temu bez odpowiedzi” („Odpowiedź mogła
  przyjść pocztą lub e-mailem.”).
- **Co można zrobić z ustaleniem:** **Zapisz odpowiedź** otwiera **Czeka na załatwienie** badania
  ([S4.4](S4-research-from-the-app.md#S4.4)), gdzie zapisuje się odpowiedź. Zadanie z ustaleniem audytu można
  poprawić tamże ([S4.4.8](S4-research-from-the-app.md#S4.4.8)). Krok dają tylko stare prośby.
- **W badaniu:** `strom task list --state waiting`, `strom task audit`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows waiting (sentOld + tasksAudit) · research:1b3685e0 src/core/health.ts SENT_OLD_DAYS 30 (days > 30), sentOld, tasksAudit (auditTasks), stepsOf sent-old · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (waiting, decide → waiting), runHealthResearchStep (openWaitingScope, openResearchOverview showWaiting) · strings.ts health.srcWaitingValue, stepSentOld, stepSentOldWhy, actAnswer -->

<a id="A5.12.3"></a>
### A5.12.3 Linie i kolejka

Pokazuje, czy agent ma nad czym pracować.

- **Czego szuka:** aktywnej linii bez żadnego zadania w kolejce (linia stoi) i pustej kolejki, gdy co najmniej jedna
  linia jest aktywna ([R2.2](R2-lines-and-queue.md#R2.2)). Wypisuje też otwarte i odłożone zadania.
- **Przykład:** linia Horákovi jest aktywna, ale wszystkie jej zadania czekają na odpowiedź. Krok „Linia Horákovi
  stoi” („Żadne zadanie linii nie posuwa się.”).
- **Co można zrobić z ustaleniem:** przy linii, która stoi, **Otwórz**: gdy linia ma czekające zadania, otwiera
  **Czeka na załatwienie** tej linii, inaczej rozmowę z agentem linii. Agenta na linię można puścić także z linii
  ([S4.3.3](S4-research-from-the-app.md#S4.3.3)). Przy pustej kolejce **Otwórz badania** otwiera badanie
  w terminalu.
- **Granice:** w zakresie **Linia** tylko ta linia.
- **W badaniu:** `strom run --research G…`, `strom task list --research G… --state waiting`, `strom run`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows lines · research:1b3685e0 src/core/health.ts builtin lines (stuck = active && queued 0, lineOk), queue (open, parked, empty), stepsOf line-stuck, queue-empty (jen s aktivní linií) · stepsOf line-stuck action (waiting?research= / work?research=) · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (work → chat, open → open), healthStepParts line-stuck (target.link === 'work' ? actWork : actOpen → vždy actOpen), queue-empty actResearch · strings.ts health.srcLinesValue, stepLineStuck, stepQueueEmpty, actOpen, actResearch -->

<a id="A5.12.4"></a>
### A5.12.4 Poprawki Stromu

Zbiorcze poprawki danych, które badanie oferuje po nowej wersji Stromu: to, co wcześniejsza wersja zostawiła
w badaniu, a nowa robi już inaczej.

- **Czego szuka:** poprawek, o których jeszcze nie zdecydowano i które w badaniu coś znajdują. Najpierw idą kroki
  poprawek, które nie czytają ponownie skanów, potem według liczby znalezionych rzeczy.
- **Przykład:** wiersz „czeka 2”, krok „Czekające poprawki Stromu: 2” („Poprawki danych drzewa, które proponują
  badania.”).
- **Co można zrobić z ustaleniem:** **Uruchom poprawkę** otwiera okno **Poprawki drzewa**. Poprawkę można wykonać,
  zostawić bez zmian albo zdecydować później; potwierdzenie i cofnięcie odbywa się w badaniu.
- **Granice:** liczy zawsze całe badanie. Poprawka, która ponownie czyta skany, zużywa subskrypcję.
- **W badaniu:** `strom fixes show …`, `strom fixes run …`, `strom fixes decline …`, `strom fixes undo …`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows fixes (wholeTree) · src/ui/tree-health-ui.ts runHealthResearchStep fixes → showResearchFixesDialog · src/ui/research-fixes-ui.ts · strings.ts research.fixes.title, intro · research:1b3685e0 src/core/health.ts builtin fixes (state pending && count > 0), stepsOf fix (paid až po zdarma, count sestupně) · src/commands/fixchecks.ts paid („readers read again“) · help: strom help fixes -->

<a id="A5.12.5"></a>
### A5.12.5 Weryfikacja z oryginałami

Pilnuje cytatów oryginalnych źródeł, według których zapisu nie da się ponownie odnaleźć.

- **Czego szuka:** cytatu źródła w formie oryginału, który nie ma strony lub skanu. Wiersz liczy jedno i drugie
  osobno.
- **Przykład:** chrzest Josefa Horáka cytuje księgę metrykalną Lhoty bez strony. Wiersz „1 cytat bez strony · 3 bez
  skanu”.
- **Co można zrobić z ustaleniem:** uzupełnić stronę lub skan w cytacie ([A3.2](A3-evidence-in-the-app.md#A3.2)).
  Kroku nie daje; weryfikację linii daje [A5.12.1](#A5.12.1).
- **W badaniu:** `strom health` („Cytaty oryginałów: …”); kontrola AI **Źródła** ([A5.13.6](#A5.13.6)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows originals (citations.noPage + noImage) · research:1b3685e0 src/core/health.ts builtin citations (jen form original) · assets/lang/cs.json ui.health.citations · strings.ts health.srcOriginalsValue -->

<a id="A5.12.6"></a>
### A5.12.6 Decyzje

Liczy, co w badaniu czeka na decyzję człowieka.

- **Czego szuka:** pozycji części decyzji w **Czeka na załatwienie**: hipotez, sprzeczności i importów, o których
  badanie samo nie rozstrzyga ([R6.3](R6-awaiting-action.md#R6.3)).
- **Przykład:** dwie hipotezy o ojcu Marie Vlkovej i jedna sprzeczność w dacie ślubu. Wiersz „czeka 3”, krok „Na
  decyzję czeka: 3”.
- **Co można zrobić z ustaleniem:** **Otwórz** otwiera **Czeka na załatwienie** badania, gdzie się rozstrzyga
  ([S4.4](S4-research-from-the-app.md#S4.4), [R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **W badaniu:** `strom status`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows decide · research:1b3685e0 src/core/health.ts builtin decide (waitingFor section decide po druzích), stepsOf decide · strings.ts health.srcDecideValue, stepDecide, stepDecideWhy -->

<a id="A5.12.7"></a>
### A5.12.7 Końce gałęzi

Szuka osób na końcu gałęzi, przy których jeszcze nie szukano, a badanie nie ma zaplanowanego kolejnego kroku.

- **Czego szuka:** końca gałęzi ze stanem **Jeszcze nie szukano**, **Brak znanych ksiąg metrykalnych miejsca** albo
  **Nieznane miejsce urodzenia** i bez kolejnego kroku ([S3.3](S3-what-the-research-knows.md#S3.3)), przy osobach
  zakresu.
- **Przykład:** brakuje ojca Marie Vlkovej, a jego zapisów nie szukano. Wiersz „nieprzeszukane: 6”, krok „6 końców
  gałęzi bez wyszukiwania” („Osoby na końcu gałęzi, których zapisów jeszcze nie szukano.”).
- **Co można zrobić z ustaleniem:** **Nowa linia** otwiera badanie w terminalu
  ([S4.5](S4-research-from-the-app.md#S4.5)). Linię dla końca gałęzi można założyć także w aplikacji
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)). Gdzie szukać, proponuje kontrola AI **Gdzie szukać dalej**
  ([A5.13.1](#A5.13.1)).
- **W badaniu:** `strom edge`; `strom health` wypisuje najwyżej 8 osób.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows edges · research:1b3685e0 src/core/health.ts builtin edgePeople (end unsearched, no-books, no-place, next none, inScope), EDGE_PEOPLE_MAX 50 · src/commands/health.ts edges.people.slice(0, 8) · stepsOf edge action open · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (open → odkaz open), healthStepParts edge actNewLine · strings.ts health.srcEdgesValue, stepEdge, stepEdgeWhy, actNewLine, tree end.unsearched, noBooks, noPlace -->

<a id="A5.12.8"></a>
### A5.12.8 Materiały i partie

Liczy materiał z aplikacji lub z telefonu, którego nikt jeszcze nie przypisał do osoby.

- **Czego szuka:** plików wysłanych z aplikacji lub telefonu w stanie nowy (niewycofanych) i nieposortowanych części
  partii ([R11.4](R11-material-from-the-user.md#R11.4)). Krok bierze większą z obu liczb.
- **Przykład:** cztery zdjęcia nagrobków Horáków wysłane z telefonu. Wiersz „nieposortowane w partiach: 0 · bez
  osoby: 4”, krok „Nieposortowane materiały: 4” („Pliki i partie bez osoby.”).
- **Co można zrobić z ustaleniem:** **Otwórz Materiały** ([A3.5](A3-evidence-in-the-app.md#A3.5)) i przypisać albo
  zostawić posortowanie agentowi.
- **Granice:** liczy zawsze całe badanie.
- **W badaniu:** `strom input list`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows material (wholeTree) · research:1b3685e0 src/core/originals.ts materialWaiting (state new, ne retracted, from app/phone), src/core/health.ts batches, stepsOf material (max(unlinked, unsorted)) · strings.ts health.srcMaterialValue, stepMaterial, stepMaterialWhy, actMaterials -->

<a id="A5.12.9"></a>
### A5.12.9 Spójność badań

Wynik własnej kontroli badania `strom check` ([R5](R5-conflicts.md)).

- **Czego szuka:** zapisów badania, które do siebie nie pasują. Wiersz wypisuje błędy i ostrzeżenia; wynikiem jest
  tylko przy błędzie.
- **Przykład:** zdarzenie odwołuje się do źródła, którego w badaniu nie ma. Wiersz „1 błąd, 2 ostrzeżenia”, krok
  „Spójność badań: 1 problem” („Własna kontrola badań znalazła zapisy, które do siebie nie pasują.”).
- **Co można zrobić z ustaleniem:** **Otwórz badania** otwiera badanie w terminalu; `strom check` wypisuje, co
  i gdzie.
- **Granice:** liczy zawsze całe badanie. Krok jest w kolejności badania pierwszy.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows consistency (found jen !ok nebo errors > 0, wholeTree) · research:1b3685e0 src/core/health.ts checkPart (errors level error, warnings warn), stepsOf check první · strings.ts health.srcConsistencyValue, stepCheck, stepCheckWhy -->

<a id="A5.12.10"></a>
### A5.12.10 Wzrost drzewa

Pokazuje, co w badaniu przybyło w ostatnich 30 dniach. Nigdy nie jest wynikiem i nie daje kroku.

- **Przykład:** „w 30 dni +12 osób, +40 danych, +9 źródeł”.
- **Granice:** liczy zawsze całe badanie.
- **W badaniu:** `strom health` („Przybyło w ciągu 30 dni: …”).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows growth (vždy ok, wholeTree) · research:1b3685e0 src/core/health.ts growthOf (days 30) · strings.ts health.srcGrowthValue -->

<a id="A5.13"></a>
## A5.13 Co robi każda kontrola AI

Kontrole AI ([A5.1.6](#A5.1.6)) wykonuje agent badania. Czyta dane badania i zapisuje tylko ustalenia z dowodem;
o każdym decyduje człowiek ([A5.1.8](#A5.1.8)).

- **Kto i kiedy:** **Rozpocznij kontrolę** daje badaniu jedno zadanie na początek kolejki. Agenta nie uruchamia:
  zadanie wykona następna sesja agenta, uruchomiona w terminalu (`strom run`, [R7.1](R7-when-the-agent-works.md#R7.1))
  albo z aplikacji przez **Praca nad kolejką…** ([S4.2.3](S4-research-from-the-app.md#S4.2.3)). Praca agenta zużywa
  subskrypcję AI ([R7.6](R7-when-the-agent-works.md#R7.6)).
- **Jak długo:** szacunek na 100 osób zakresu jest niżej przy każdej kontroli; jedna kontrola zajmuje co najmniej
  3–5 min. Szacunek sesji dzieli górną granicę przez czas sesji (domyślnie 60 min,
  [R7.2](R7-when-the-agent-works.md#R7.2)). Kontrole, których sesja nie zdąży, dokończy następna sesja; przebyte
  kontrole się nie powtarzają.
- **Po częściach:** agent idzie po kontrolach w kolejności G, A, B, C, D, H, I, L, E, F, J, K. Zakres z więcej niż
  200 osobami przechodzi po liniach i osobach, najstarsze pokolenie najpierw. Z **Tylko to, co zmieniło się od …**
  dostaje tylko zapisy zmienione od ostatniej kontroli AI tego samego zakresu.
- **Co agent może:** czytać badanie poleceniami `strom` (osoby, rodziny, źródła, opowieści, miejsca, domy,
  `strom find`, `strom edge`, `strom check`). Zapisać może tylko ustalenia, przebyte kontrole, podsumowanie
  i kolejność kroków.
- **Czego agent nie może:** w sesji kontroli niczego dodać, zmienić, wycofać ani scalić. To, co wygląda źle, jest
  ustaleniem, nie poprawką. Wartość, którą zapisał lub potwierdził użytkownik albo która przyszła z drzewa
  genealogicznego, tylko proponuje (**tylko propozycja**).
- **Ustalenie:** jeden problem z zapisami i dosłownym dowodem, co jest nie tak, i propozycja poprawki jednym zdaniem
  w języku badania, szacunek 5–15 min. Za cały przebieg najwyżej 30 ustaleń; G i A mają pierwszeństwo. Odrzuconego
  ustalenia agent ponownie nie zapisze.
- **Wynik:** **Ustalenia AI** raportu, **Przegląd drzewa → Jakość danych**, terminal `strom health show C…` i `strom
  audit list` ([A5.9.1](#A5.9.1)). Zaakceptowane ustalenie jest zadaniem kolejki; poprawkę robi potem agent zwykłymi
  poleceniami, z historią i odwracalnie.
- **Pilnuje kod:** ustalenie tylko w sesji zadania kontroli, tylko zleconych kontroli, z dowodem; najwyżej 30;
  odrzucone ani zaakceptowane ustalenie nie powstanie ponownie; decydować może tylko człowiek.
- **Tylko metodyka:** zakaz zapisywania do badania w sesji kontroli, **tylko propozycja** przy wartościach
  użytkownika i drzewa genealogicznego, kolejność kontroli i pierwszeństwo G i A.
- **Obsługa:** wybór **Kontrola drzewa** › **Kontrole AI** · terminal `strom health --ai`, `strom audit`.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md (Rules: Read only, proof, --suggest-only, at most 30, G a A first, one finding one problem, dismissed; Reading the tree) · src/core/audit.ts AUDIT_MAX 30, startRun (task enrich, queueAt next, origin health:C…), addFinding (audit.no-run, audit.type, proof, audit.dismissed, audit.accepted, audit.limit), checked, decide · src/brief/audit.ts PEOPLE_NAMED 200, checkText (gone through, --minutes 5-15, --severity), peopleText (changedSince), dismissed.slice(-100), closing · src/core/health.ts AUDIT_ORDER, AUDIT_CATALOG per100, LEAST [3, 5], estimate (sessions = ceil(hi / run.minutes), DEFAULT_RUN_MINUTES 60) · src/core/live.ts POST /health · assets/lang/cs.json ui.health.ai.queued · app:5591f0d7 strings.ts health.aiNote -->

<a id="A5.13.1"></a>
### A5.13.1 G · Gdzie szukać dalej

Przy końcach gałęzi i liniach, które stoją, proponuje konkretne źródło dla miejsca i czasu.

- **Czego szuka:** według jurysdykcji miejsc, ksiąg badania (`strom recordset list`), lekcji, wcześniejszych
  wyszukiwań i archiwów, które Strom zna, proponuje księgę metrykalną, parafię, archiwum, spis ludności albo księgę
  gruntową. Czego badanie nie wie (dla miejsca nie zna księgi metrykalnej), mówi wprost, a ustalenie tego jest
  propozycją poprawki.
- **Przykład:** „Ojciec Marie Vlkovej: urodzenie około 1835 w Lhocie; Lhota należała do parafii Dolní Lhota, księga
  urodzeń 1830–1850 jest w księgach badania. Propozycja: przeszukać ją.”
- **Domyślnie:** zalecana; około 2–4 min na 100 osób.
- **W badaniu:** końce gałęzi `strom edge` ([A5.12.7](#A5.12.7)); zaakceptowane ustalenie jest zadaniem wyszukiwania.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md G · src/core/health.ts AUDIT_CATALOG G per100 [2, 4] · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG · strings.ts health.aiTypes.G -->

<a id="A5.13.2"></a>
### A5.13.2 A · Opowieści i notatki

Porównuje opowieści i notatki z danymi.

- **Czego szuka:** opowieści, która nie opiera się na żadnej danej; opowieści lub notatki, która mówi coś innego niż
  dane (inny rok, miejsce, partner); notatki, która obiecuje coś, czego w badaniu nie ma.
- **Przykład:** opowieść Jana Horáka mówi „urodził się w Lhocie”, a dana urodzenia ma miejsce Dolní Lhota.
- **Domyślnie:** zalecana; około 1–3 min na 100 osób.
- **W badaniu:** `strom story show P…`; opowieść trzyma swoje źródła
  ([R3.9](R3-verification-and-citation.md#R3.9)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md A · src/core/health.ts AUDIT_CATALOG A per100 [1, 3] -->

<a id="A5.13.3"></a>
### A5.13.3 B · Hipotezy i sprzeczności

Szuka otwartych pytań, które dane już rozstrzygnęły.

- **Czego szuka:** otwartej hipotezy lub sprzeczności, którą zapisy już rozstrzygają (ustalenie wymienia które);
  zadania, które czeka, choć jego cel został spełniony gdzie indziej.
- **Przykład:** hipoteza „Marie Vlková jest córką Josefa Vlka” jest otwarta, ale nowy zapis ślubu wymienia go jako
  ojca.
- **Domyślnie:** zalecana; około 1–2 min na 100 osób.
- **W badaniu:** decyzje ([R6.3](R6-awaiting-action.md#R6.3)), hipotezy
  ([R10.3](R10-people-and-hypotheses.md#R10.3)), sprzeczności ([R5](R5-conflicts.md)). Zaakceptowane ustalenie jest
  zadaniem; hipotezę rozstrzygnie potem ten, komu daje to wybór **Kto rozstrzyga hipotezy**
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md B · src/core/health.ts AUDIT_CATALOG B per100 [1, 2] -->

<a id="A5.13.4"></a>
### A5.13.4 C · Niedokończony import

Szuka tego, co zostało w połowie po przeniesieniu lub imporcie.

- **Czego szuka:** zapisów przeniesienia lub importu, które są nadal oznaczone jako przejęte; plików wejściowych
  z częściami, których nikt nie przeszedł; notatek z numerami zapisów, które nie istnieją.
- **Przykład:** w partii zdjęć Horáków zostały 3 nieprzejrzane skany.
- **Domyślnie:** zalecana; około 0,5–1,5 min na 100 osób.
- **W badaniu:** `strom input list`; materiał i partie ([R11.4](R11-material-from-the-user.md#R11.4)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md C · src/core/health.ts AUDIT_CATALOG C per100 [0.5, 1.5] -->

<a id="A5.13.5"></a>
### A5.13.5 D · Miejsca

Szuka miejsc, które nie pasują.

- **Czego szuka:** jednego miejsca zapisanego różnie; miejsca zapisanego w innej parafii lub innym dominium, niż
  wskazują jego zapisy.
- **Przykład:** „Lhota” i „Lhota u Dolní Lhoty” przy chrztach tej samej rodziny to najpewniej jedno miejsce.
- **Domyślnie:** zalecana; około 1–2 min na 100 osób.
- **W badaniu:** `strom place show`; miejsca badania ([R4](R4-places.md)). Położenia na mapie liczy wbudowana
  kontrola **Miejsca do określenia** ([A5.11.6](#A5.11.6)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md D · src/core/health.ts AUDIT_CATALOG D per100 [1, 2] -->

<a id="A5.13.6"></a>
### A5.13.6 H · Źródła

Sprawdza, czym dane są udokumentowane.

- **Czego szuka:** danej bez źródła; cytatu bez strony lub skanu; źródła z innej parafii, niż jest miejsce jego
  zdarzenia.
- **Przykład:** zgon Jana Horáka w Lhocie cytuje księgę metrykalną innej parafii.
- **Domyślnie:** zalecana; około 1–3 min na 100 osób.
- **W badaniu:** `strom source show S…`; cytaty bez strony i skanu liczy też wiersz **Weryfikacja z oryginałami**
  ([A5.12.5](#A5.12.5)), osoby bez źródła kontrola **Kompletność i dowody** ([A5.11.2](#A5.11.2)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md H · src/core/health.ts AUDIT_CATALOG H per100 [1, 3] -->

<a id="A5.13.7"></a>
### A5.13.7 I · Nazwiska w rodzie

Szuka imion i nazwisk zapisanych w rodzie niejednolicie.

- **Czego szuka:** wariantów imienia lub nazwiska, form żeńskich, opisu zamiast imienia. Każde ustalenie jest tylko
  propozycją; wartości się nie zmieniają.
- **Przykład:** „Horáková” u jednej siostry i „Horák” u drugiej, z jednej rodziny.
- **Domyślnie:** zalecana; około 0,5–1,5 min na 100 osób.
- **W badaniu:** imiona i nazwiska osoby ([R10.5](R10-people-and-hypotheses.md#R10.5)); formy nazwisk drzewa
  ([A4.7](A4-surnames-and-families.md#A4.7)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md I (--suggest-only) · src/core/health.ts AUDIT_CATALOG I per100 [0.5, 1.5] · app:5591f0d7 strings.ts health.aiTypes.I -->

<a id="A5.13.8"></a>
### A5.13.8 L · Domy

Sprawdza domy badania.

- **Czego szuka:** osoby w domu bez źródła; domu bez położenia; mieszkańców domu, którzy nakładają się w nim
  w niemożliwym czasie.
- **Przykład:** Josef Horák mieszka w Lhocie čp. 12 w latach 1850–1870 i żadne źródło tego nie mówi.
- **Domyślnie:** zalecana, tylko w drzewie z numerami domów; około 1–2 min na 100 osób.
- **W badaniu:** `strom house show`; domy ([S10](S10-houses.md)); kontrole domów w aplikacji [A5.10](#A5.10).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)
- **Od badania 1.45.0:** zadanie z zaakceptowanego ustalenia liczy się do domów i w **Kolejce** aplikacji stoi pod
  **Domy** (aplikacja 3.40.0). <!-- zdroj: research:54b8a35f (nález L → kind house) · app:5b27feee (skupina z taskKind) · CHANGELOG.cs.md 3.40.0, výzkum 1.45.0 -->

<!-- zdroj: research:1b3685e0 assets/method/audit.md L (i „a house with no position“) · src/core/health.ts AUDIT_CATALOG L per100 [1, 2], houses · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG L houses · strings.ts health.aiTypes.L (bez domu bez polohy) -->

<a id="A5.13.9"></a>
### A5.13.9 E · Możliwe duplikaty

Szuka par osób, które mogą być jedną osobą i których kontrola danych nie widzi.

- **Czego szuka:** wariantów imion i nazwisk oraz form łacińskich lub niemieckich. Każdą parę agent porównuje
  `strom person compare`, zanim zapisze ustalenie.
- **Przykład:** „Joannes Horak” i „Jan Horák” z tym samym rokiem urodzenia i rodzicami.
- **Domyślnie:** **wymagające**, nie zaznacza się sama; około 4–8 min na 100 osób.
- **W badaniu:** możliwe duplikaty w aplikacji [A5.6](#A5.6); utożsamianie osób [R10](R10-people-and-hypotheses.md).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md E · src/core/health.ts AUDIT_CATALOG E heavy, per100 [4, 8] -->

<a id="A5.13.10"></a>
### A5.13.10 F · Cytat a odpis

Porównuje daną z odpisem cytowanego zapisu.

- **Czego szuka:** danej, której cytowany zapis według odpisu mówi o innej osobie lub innym roku. Ze skanem nie
  porównuje; to jest weryfikacja ([S7](S7-reliability-and-verification.md)).
- **Przykład:** urodzenie Anny Horákovej 1864 cytuje zapis, którego odpis dotyczy Anny Vlkovej 1846.
- **Domyślnie:** **wymagające**, nie zaznacza się sama; około 4–8 min na 100 osób.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md F · src/core/health.ts AUDIT_CATALOG F heavy, per100 [4, 8] -->

<a id="A5.13.11"></a>
### A5.13.11 J · Rodziny i luki

Szuka w rodzinach tego, co wskazuje na brakujące dziecko lub błędny zapis.

- **Czego szuka:** nietypowej luki między chrztami dzieci (dziecko do odszukania); dwojga rodzeństwa o tym samym
  imieniu bez zgonu starszego; ślubu po urodzeniu dzieci bez legitymacji.
- **Przykład:** między chrztami dzieci Jana Horáka i Marie Vlkovej jest luka 1858–1866.
- **Domyślnie:** **wymagające**, nie zaznacza się sama; około 3–6 min na 100 osób.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md J · src/core/health.ts AUDIT_CATALOG J heavy, per100 [3, 6] -->

<a id="A5.13.12"></a>
### A5.13.12 K · Życiorys i czas

Szuka w tekstach tego, co przeczy życiu osoby.

- **Czego szuka:** tylko tego, co mówią teksty: świadka lub chrzestnego zapisanego po jego śmierci, miejsca
  zamieszkania w odpisie wbrew danym.
- **Przykład:** Jan Horák jest chrzestnym w 1885 roku, ale zmarł w 1880.
- **Domyślnie:** **wymagające**, nie zaznacza się sama; około 3–6 min na 100 osób.
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md K · src/core/health.ts AUDIT_CATALOG K heavy, per100 [3, 6] -->
