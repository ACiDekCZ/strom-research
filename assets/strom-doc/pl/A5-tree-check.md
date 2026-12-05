<a id="A5"></a>
# A5 Kontrola drzewa

Co aplikacja sprawdza w drzewie, z jakimi progami i co można zrobić z wynikiem: naprawić, oznaczyć jako **To nie
błąd** albo zostawić do oceny badaniu. Opisuje aplikację Strom 3.21.2 (i badanie 1.25.2); co doszło później, ma przy
sobie numer wersji. **Kontrola drzewa** z raportem i kontrolami AI ([A5.1](#A5.1) do
[A5.1.9](#A5.1.9)), kontrole domów ([A5.10](#A5.10)) oraz `strom health` ze `strom audit` ([A5.9](#A5.9),
[A5.9.1](#A5.9.1)) opisują aplikację 3.33.0 i badanie 1.38.0.
Badanie ma własną kontrolę `strom check` ([R5](R5-conflicts.md)). Nie jest tu opisana, poza miejscami, w których
obie się zgadzają.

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
    odnośnikiem; **Przegląd drzewa** nie ma sekcji **Jakość danych** ([A9.9](A9-using-the-app.md#A9.9)).
- **Obsługa:** **Przegląd drzewa → Jakość danych → Kontrola drzewa** ([A5.8](#A5.8)): **Sprawdź drzewo…** (tylko
  w otwartym drzewie) i **Raport ›** (ostatni raport całego drzewa). Wprost do **Błędy w danych** prowadzą **Szybkie
  działania → Błędy w danych ›**, wiersz „n wskazówek ›” w **Spójność** (tylko **Wskazówki**) i karta z błędami
  w **Na czym się skupić**. Kontrolę osoby i linii opisuje [A5.1.2](#A5.1.2).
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
| **Struktura** | liczba niepołączonych części, **Struktura ›** | „Niepołączone części: 2” · **Podziel na rodziny** |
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
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:988b0f86 src/tree-health.ts HEALTH_BACKUP_DAYS 30, HEALTH_STEPS_SHOWN 10, ANCESTOR_STEP_MAX_GEN 3, STEP_ORDER, buildBuiltinReport, healthSteps (errors jen report.errors.errors) · src/ui/tree-health-ui.ts healthFacts (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null, ancestorGenerations, collectPlaces), rootOf (focus, defaultPersonId) · strings.ts health.src*, step*, link*, moreSteps · commit 2ecf9e43 · app:44031fb6 src/tree-health.ts healthScopeRoot (osoba, linie personIds[0]), src/ui/tree-health-ui.ts rootOf · app:63230199 src/tree-health.ts HEALTH_SOURCES houses, healthSourcesFor (count overlap + noTown, traces noLocation), src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues), case 'houses' (linkErrors), strings.ts health.srcHouses, srcHousesOk, srcHousesValue · ověřeno na app:c10e7295 -->

<a id="A5.1.4"></a>
### A5.1.4 Wiersze i kroki badania

Przy drzewie z badania, które działa i to potrafi, badanie dodaje do raportu własne wiersze i kroki. Aplikacja pyta
je o nie przy każdej kontroli i czeka najwyżej 4 s.

| Wiersz | Co pokazuje |
|---|---|
| **Pewność danych z badań** | „8 danych do potwierdzenia” / „wszystko potwierdzone” |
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
| „Linia Horákovi stoi” | „Żadne zadanie linii nie posuwa się.” | **Puść agenta na linię**; gdy linia ma czekające zadania, **Otwórz** |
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
    nie potrafi), „Brak własnych kontroli badań: badania teraz nie działają.”, przy drzewie bez badania „Kolejne
    wbudowane kontrole doda połączone Strom Research.”
  - Gdy badanie nie działa, krok badania ma wyłączony przycisk („Badania teraz nie działają.”). Po imporcie kontroli
    nie wysyła się do badania.
- **Obsługa:** terminal `strom health` ([A5.9](#A5.9)); połączenie z badaniem
  [S1](S1-connecting-app-and-research.md).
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
- **Obsługa:** w nagłówku raportu **Starsze raporty ▾**, **Drukuj**, **Zapisz HTML**, **Sprawdź ponownie…**; na
  telefonie w menu **…**. **Sprawdź ponownie…** przy raporcie po imporcie zachowuje zakres **Co dodał import**, **Całe
  drzewo** jest o jedno kliknięcie dalej. Import bez własnych osób (np. plik JSON do nowego drzewa) sprawdza się
  ponownie jako całe drzewo.
- **Obowiązuje od:** aplikacja 3.33.0; chroniony druk i imiona osób żyjących według trybu aplikacja 3.36.0

<!-- zdroj: 3.36.0: app:de24f68d src/ui/tree-health-dialog-ui.ts healthReportFile (privacyCountText), printHealthReport (iframe srcdoc), healthPrivacyLineHtml (outputsLine, originSettings) · src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode; „…“ bez jména) · strings.ts health.outputsLine, privacy.outputCount, outputOmitted (livingHidden odstraněno) · 64a62a22 src/output-privacy.ts OUTPUT_STEPS treeHealth (textNames) · dirigent:spec/151 O2, N12; spec/166 K1.5 -->
<!-- zdroj: app:988b0f86 src/tree-health.ts keepHealthReports (nová + jedna před ní), sameScope, compareReports, sanitizeHealthReports · src/data.ts storeHealthReport (bez undo) · src/ui/tree-health-ui.ts healthDay (letos bez roku), stored, older (at > 0), olderNote, olderErrors, footStored, footNotStored · src/ui/tree-health-dialog-ui.ts openOlderHealthReports, saveHealthReportHtml (fileName, livingHidden, saved), moreActs · strings.ts health.olderReports, olderRow, olderNone, print, saveHtml, checkAgain, compareLine, compareSame, firstCheck · commit 1b446bf4 · app:4dbf982e src/tree-health-file.ts healthLivingNames (full → [], inferBirthUpperBounds, isLivingPerson), src/ui/tree-health-dialog-ui.ts healthLivingNames(SettingsManager.getOutputPrivacy()) · app:44031fb6 src/ui/tree-health-dialog-ui.ts healthCheckAgain (import s healthScopePeople, jinak tree) · app:33725830 src/ui/tree-health-findings-ui.ts healthAiSetReportRun (report.ai, aiRun, storeHealthReport), strings.ts health.olderRow (zabudované + AI), src/tree-health.ts healthReportDays · ověřeno na app:c10e7295 -->

<a id="A5.1.6"></a>
### A5.1.6 Kontrole AI w wyborze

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

- **Granice:**
  - **Wybierz zalecane** zaznacza zalecane kontrole, **Żadnej** odznacza wszystkie. Kontrola oznaczona
    **wymagające** nigdy nie zaznacza się sama. Wybór zapamiętuje się dla każdego drzewa na tym urządzeniu; drzewo bez
    niego zaczyna od zalecanych.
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
  AI** › **Rozpocznij kontrolę** · terminal `strom health --ai` ([A5.9.1](#A5.9.1)).
- **Obowiązuje od:** aplikacja 3.33.0 (badanie 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42, c10e7295 src/research-health-ai.ts AUDIT_TYPES (G, A, B, C, D, H, I, L, E, F, J, K), HEALTH_AI_CATALOG (heavy E, F, J, K; L houses), healthAiOffered, healthAiRecommended, healthAiPickOf, researchRunsHealthAi (health + health.ai), healthRunScopeOf (person P…, line G…, import null), lastDoneRun, postHealthRun, postHealthDry · src/ui/tree-health-dialog-ui.ts healthDialogAiGate (ready, gated: researchDeviceAllows health-run), healthDialogAiRead, healthDialogEstimate (250 ms), healthDialogAiHtml (importAiNote, is-off, ai-rec, ai-none, aiChanged jen s lastDone, aiBigTree HEALTH_BIG_TREE 2000 nebo est.large), healthDialogEstimateHtml, healthDialogHtml (aiNoResearch, aiWhatIs, aiOff, aiPhone, aiOld, aiUpdate jen active), healthDialogWithAi · src/ui/tree-health-findings-ui.ts healthAiStart (health.running → běžící), healthAiSectionHtml (import, data-kai import → scope tree, aiChanged) · src/research-link.ts health-run na zařízení ne · strings.ts health.aiTitle, aiNote, aiRecommended, aiNone, aiHeavy, aiTypes, aiChanged, aiMinutes, aiEstimate, aiEstimateWait, estBuiltin, aiBigTree, startCheck, aiAskFailed, importAiNote, importAi · research:d8742230 src/core/health.ts AUDIT_CATALOG, estimate (per100, LARGE_SCOPE 2000), changedOf (lastAiReport, changedSince) · src/core/live.ts POST /health {ai, scope, changed, dry}, 409 health.running · dirigent:ZADANI_UIX_091 Dotazy D1 · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ -->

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
| **Zdarzenie datowane po zgonie** | do sprawdzenia | poza: Pochówek, Kremacja, Testament, Postępowanie spadkowe |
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

<!-- zdroj: app:src/validation.ts:493 checkAgePlausibility MIN_PARENT_AGE MAX_PARENT_AGE, :863 checkDateConsistency MAX_LIFESPAN_YEARS CHILD_MARRIAGE_YEARS PARTNER_AGE_GAP_YEARS POSTHUMOUS_FATHER_MONTHS AFTER_DEATH_EVENT_TYPES, :120 checkLifeEvents · monthRange, certainlyBefore · research:src/core/afterdeath.ts AFTER_BY_NATURE · strings.ts treeManager.val* · 3.27.0: app:59a8eed0 src/validation.ts MOTHER_MIN_AGE 16, MOTHER_MAX_AGE 45, FATHER_MIN_AGE 18, FATHER_MAX_AGE 60, checkParentAgeLimits (gender female/male, parentRelTypes biological, jen když není parentYoungerThanChild/parentTooYoung/parentTooOld), ageSpan (< > → null; ~ approxAgeBetween), spanText, MARRIAGE_MIN_YEARS 16 (else za childMarriage), checkRecordedAges SLACK_YEARS 2 (Partnership.ages, deathAge, birthAge), src/dates.ts recordedAgeGap, ageRangeBetween · strings.ts treeManager.valMotherTooYoung16, valMotherTooOld45, valFatherTooYoung18, valFatherTooOld60, valMarriageUnder16, valRecordedAgeMismatch, validationWarnings, countWarnings, summaryErrors · spec 073 §7.6 · CHANGELOG.cs.md 3.27.0 -->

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
    ostatnim połączeniu: „Bez oceny badania – badanie nie działa.” Badania, które oceniać nie umie, się nie wymienia.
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

<!-- zdroj: app:src/ui/duplicate-suggest.ts:22 MAX_SUGGESTIONS, :75 runDuplicateCheck · findSimilarPersons SIMILAR_PERSON_THRESHOLD · strings.ts duplicateSuggest.settingLabel, useExisting -->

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
- **Obsługa:** w wierszu wyniku **To nie błąd** / **To dwie różne osoby**, przez 6 s propozycja **Cofnij**. Lista
  **Oznaczono jako „to nie błąd”: n** pod wynikami (od aplikacji 3.33.0 na końcu **Błędy w danych** w raporcie
  [A5.1](#A5.1)), przy każdym oznaczeniu data lub **Oznaczono w badaniu**, przycisk

  **Przywróć** · terminal: `strom quality list`, `strom quality dismiss possibleDuplicate P… P…`,
  `strom quality dismiss eventAfterDeath P… --subject 1861`, `strom quality undo …`. Oznaczenie zapisuje tylko
  człowiek, nigdy agent.
- **Obowiązuje od:** aplikacja 3.17.0 (badanie 1.22.0)

<!-- zdroj: app:src/validation.ts:1415 qualityFinding (3.27.0: marriageUnder16 rok, recordedAgeMismatch field + rok) · src/ui/table-view/table-bubble.ts · src/quality-dismiss.ts:47 sanitizeQualityDismissed, :152 dismissalFor, :186 dismissBody, mergeResearchMarks, carryOverTreeDecisions, dismissalsWithin · src/quality-bridge.ts:74 dismissReply · src/ui/quality-ui.ts:155 flushQuality, :257 readQualityMarks · src/data.ts:1674 dismissQualityFinding · src/ui/tree-stats.ts:104 DISMISS_TOAST_MS (3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts DISMISS_TOAST_MS, qualityDismissedHtml) · 3.33.0: app:63230199 src/ui/tree-health-errors-ui.ts qualityMarkWhat (houseNumbersOverlap, houseNoLocation: id domu · čísla, houseTitle), app:35ac39dd qualityMarkWhat (marriageOrderClash: pořadí jako klíč) · strings.ts treeManager.notAnError, twoPeople, dismissedRow, sentToResearch, waitingForResearch, appOnly, markedInResearch · research:src/commands/quality.ts PERSON · src/core/afterdeath.ts -->

<a id="A5.8"></a>
## A5.8 Przegląd drzewa → Jakość danych

Sekcja podsumowuje kontrolę i kompletność drzewa. Liczy tak samo jak **Błędy w danych** ([A5.1](#A5.1)), bez
oznaczonych wyników i bez par, które badanie rozróżniło.

| Blok | Co pokazuje |
|---|---|
| **Kontrola drzewa** | „Ostatnio 12.3.2025 · 3 zalecane kroki” albo „Jeszcze nie przeprowadzono”; **Raport ›** (ostatni raport całego drzewa), **Sprawdź drzewo…** ([A5.1.2](#A5.1.2)); tylko drzewo z osobami. Stan kontroli AI badań: „Kontrola AI czeka w kolejce”, „Trwa kontrola AI · 3 z 7” z paskiem albo „2 ustalenia AI czekają na decyzję” ([A5.1.7](#A5.1.7)) |
| **Spójność** | podsumowanie („2 błędy, 1 do sprawdzenia, 3 wskazówki.”), 5 najpoważniejszych błędów i wyników do sprawdzenia, „i jeszcze n…”, wiersz „n wskazówek ›”; przy wyniku przy domu „Dom: Lhota čp. 12” ([A5.10](#A5.10), [S10.11](S10-houses.md#S10.11)), przy numerze bez miejscowości jego dana („Miejsce zamieszkania 1851: čp. 27”) |
| **Kompletność danych** | udział osób z **Data urodzenia**, **Data zgonu (u zmarłych)**, **Miejsce urodzenia**, **Zdjęcie**; poniżej 50 % wyróżnione; „Zawartość drzewa:” (zdjęcia, zdarzenia, źródła, załączniki) |
| **Pewność danych z badania**, **Gdzie brakuje dowodów** | udokumentowanie, zob. [R3.8](R3-verification-and-citation.md#R3.8) i [A3](A3-evidence-in-the-app.md) |
| **Struktura** | liczba związków; niepołączone części albo „Wszystkie osoby są połączone w jedną rodzinę.” |
| **Szybkie działania** | **Błędy w danych ›**, **Usuń osierocone miejsca (n)**, **Podziel na rodziny** |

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
- **Obsługa:** **Przegląd drzewa → Jakość danych**; w menu drzewa także bezpośrednio **Jakość danych**.
  Działania, które zmieniają dane, są możliwe tylko w otwartym drzewie.
- **Obowiązuje od:** aplikacja 3.13.0; wskazówki i oznaczenia 3.17.0; „do sprawdzenia” zamiast „ostrzeżenie” 3.27.0;
  blok **Kontrola drzewa** 3.33.0

<!-- zdroj: app:src/ui/tree-overview.ts:101 TOP_ISSUES, :108 LOW_SHARE, :1882 treeOverviewQualityHtml, :925 selectFocusCards · src/ui/tree-actions.ts:191 overview-quality · strings.ts treeOverview.consistencyTitle, completenessTitle, field*, contentLabel, mediaWarning, structureTitle, allConnected, quickActions, actValidation, actCleanPlaces, actSplitFamilies, cardValidation · 3.33.0: app:988b0f86 src/ui/tree-overview.ts blok check (q.persons === 0 → bez bloku, last = healthReports scope tree, lastRun, stepsCount, notRun, report, checkTree jen st.active, disabledHint), akce health, health-report, validation, validation-leads · strings.ts health.title, lastRun, notRun, report, checkTree, treeOverview.actValidation „Chyby v datech ›“ · app:33725830 src/ui/tree-overview.ts aiRun (st.active, liveSession health.last, !ended, treeId), rowQueued, rowRunning, rowFindings (counts.new) · app:63230199 src/ui/tree-overview.ts consistencyFindingSubject (findingHouse, houseNumberNoTown subject) · ověřeno na app:c10e7295 -->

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
