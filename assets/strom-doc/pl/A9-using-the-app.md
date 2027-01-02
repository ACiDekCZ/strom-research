<a id="A9"></a>
# A9 Obsługa aplikacji

Gdzie co w aplikacji Strom jest, jak nazywają się elementy i co zostaje człowiekowi. Obowiązuje tak samo dla
człowieka, dla czytnika ekranu i dla agenta, który czyta stronę narzędziami przeglądarki. Opisuje aplikację Strom
3.25.0 i badanie 1.29.0; wyszukiwanie w drzewie ([A9.10](#A9.10)) aplikację 3.36.0 i badanie 1.41.0; wpisywanie osób
([A9.11](#A9.11) do [A9.13](#A9.13)) aplikację 3.38.0.

<!-- zdroj: dirigent:spec/063-computer-use-usnadnit K1.1, K1.3, K1.4, K1.5 · test/vysledek-063-pruzkum.md kolo 2 (A1–A7) · app:CHANGELOG.cs.md 3.25.0 -->

<a id="A9.1"></a>
## A9.1 Gdzie co jest

Aplikacja pokazuje otoczenie jednej osoby ([A1.3](A1-the-app-in-brief.md#A1.3)). To, co dotyczy osoby, jest w menu
osoby; to, co dotyczy całego drzewa, jest na pasku narzędzi i w menu **Akcje**.

| Zadanie | Gdzie w aplikacji | Zasada |
|---|---|---|
| znaleźć osobę lub cokolwiek w drzewie | pole **Szukaj w drzewie…** na pasku narzędzi (do aplikacji 3.35.0 **Szukaj osoby...**) | [A9.10](#A9.10), [A4.8](A4-surnames-and-families.md#A4.8) |
| menu osoby | kliknięcie karty osoby albo Enter na karcie; na urządzeniu dotykowym długie naciśnięcie karty otwiera panel wysuwany od dołu z tymi samymi akcjami; w trybie przeglądania szczegół osoby do czytania | [A6.1](A6-views.md#A6.1), [A9.9.1](#A9.9.1) |
| Co wie badanie o osobie | menu osoby → **Badanie → Co wie badanie** | [S3.2](S3-what-the-research-knows.md#S3.2) |
| źródła osoby | menu osoby → **Źródła** | [A3.6](A3-evidence-in-the-app.md#A3.6) |
| źródła drzewa | **Akcje → Źródła** | [A3.1](A3-evidence-in-the-app.md#A3.1) |
| edytować osobę | menu osoby → **Edytuj** | [S2](S2-edits-from-the-app.md), przy śledzeniu [A9.3](#A9.3) |
| widok Mapa i inne widoki | przełącznik widoków na pasku narzędzi; na telefonie, tablecie i w oknie do 1024 px dolny pasek i **Więcej → Widok** | [A6](A6-views.md), [A9.5](#A9.5) |
| całe drzewo w wierszach, eksport CSV i XLSX | **Tabela** w przełączniku widoków; na telefonie, tablecie i w oknie do 1024 px **Tabela** na dolnym pasku | [A6.7](A6-views.md#A6.7) |
| listy osób (stałe, automatyczne, robocze) | **Akcje → Listy…**; na telefonie **Więcej → Listy** | [A11](A11-lists-of-people.md) |
| kadrowanie portretu, zdjęcie pary | edycja osoby → **Wybierz zdjęcie**, **Edytuj kadr**; edycja osoby → **Zarządzaj relacjami** → wiersz **Zdjęcie**; od aplikacji 3.31.0 też **Portret ze zdjęcia…** w nagłówku edycji osoby i na stronie osoby bez portretu, na stronie osoby ⋯ **Zmień portret…** | [A12](A12-portrait-and-couple-photo.md) |
| zwinąć minimapę lub legendę drzewa | uszko nad minimapą; **◯** w legendzie | [A9.6](#A9.6) |
| pełny ekran (telefon i tablet) | **Więcej → Pełny ekran**; na iPhonie w Safari **Więcej → Pełny ekran…** | [A9.5](#A9.5) |
| widok albo Przegląd badania w osobnym oknie (na komputerze) | ⧉ **Otwórz w nowym oknie** obok przełącznika widoków; Ctrl+klik (macOS ⌘+klik) na karcie widoku; ⧉ na pasku Tabeli i w nagłówku Przeglądu | [A6.8](A6-views.md#A6.8), [S4.1.6](S4-research-from-the-app.md#S4.1.6) |
| podkład mapy | **Pokaż mapę** przy powiadomieniu, że podkład wczytuje się z openstreetmap.org | [A9.4](#A9.4) |
| miejsca poza mapą | pasek stanu mapy → **⌖ Znajdź N miejsc na mapie**, **Ustal w badaniu**, **Miejsca**; w badaniu sekcja **Czeka na załatwienie** | [A6.5.2](A6-views.md#A6.5.2), [A6.5.10](A6-views.md#A6.5.10), [R4.5](R4-places.md#R4.5) |
| praca badania | panel badania, **⤢ Otwórz przegląd**; menu **Badanie → Przegląd badania** | [S4.1](S4-research-from-the-app.md#S4.1) |
| co czeka na człowieka | panel, sekcja **Czeka na załatwienie**; menu **Badanie → Czeka na załatwienie** | [S4.4](S4-research-from-the-app.md#S4.4) |
| śledzenie badania | **Śledź na żywo**; koniec **Zakończ śledzenie** | [S1.4](S1-connecting-app-and-research.md#S1.4), [A9.3](#A9.3) |
| wysyłanie zmian do badania | **Badanie → Więcej → Badanie dla tego drzewa… → Wysyłanie zmian** | [S2.2](S2-edits-from-the-app.md#S2.2) |
| zasady i pojęcia | **Akcje → Jak działa Strom** | [A1.7](A1-the-app-in-brief.md#A1.7) |
| powrót do osoby domyślnej drzewa | ⌂ na początku **W centrum**; klawisz H | [A6.1.6](A6-views.md#A6.1.6), [A9.8](#A9.8) |
| działanie, które chwilę trwa | stan na przycisku (kółko i to, co się dzieje); długie działanie w powiadomieniu z postępem | [A9.7](#A9.7) |
| drzewo tylko do odczytu, bez edycji, kontroli i działań badania | **Akcje → Tryb przeglądania**; **Ustawienia › Wyświetlanie drzewa › Tryb przeglądania dla tego drzewa**; na telefonie **Więcej → Tryb przeglądania**; z powrotem **Edytuj** na pasku narzędzi | [A9.9](#A9.9) |

- **Granice:**
  - pozycje badania są tylko przy drzewie z badania; przyciski, które otwierają badanie, tylko na komputerze, na
    którym badanie działa ([S3.2](S3-what-the-research-knows.md#S3.2));
  - aplikacja łączy się z badaniem linkiem z terminala, `strom app` ([S1.2](S1-connecting-app-and-research.md#S1.2)).
- **Obsługa:** jak w tabeli.
- **Obowiązuje od:** aplikacja 3.25.0 (podsumowanie; każde miejsce obowiązuje od wersji w swojej zasadzie); 3.36.0: pole **Szukaj w drzewie…**

<!-- zdroj: app:index.html search input (search.placeholder; od 3.36.0 app:cc8fc500 src/ui/search.ts search.placeholderTree) · src/renderer.ts card.onclick → UI.showContextMenu, klávesy Enter/Space · src/ui/bottom-sheet.ts (dlouhý stisk, menu.sectionView) · SPEC.md Long-press → bottom sheet · strings.ts search.placeholder, mobileMenu.more, menu.sectionView, map.tilesNotice, map.tilesNoticeOk, research.stop · cesty z pravidel A3.1, A3.6, A6, A6.5.2, A11 (od 3.30.0, index.html #actions-lists-row, bottom-sheet.ts sheet-lists), A12 (od 3.30.0, app:88859da2 person-modal.ts, 9a47896e relationships-panel.ts; tlačítka otočení fotky přesunuta do editoru), S1.4, S2.2, S3.2, S4.1, S4.4, A1.7 · okna: A6.8, S4.1.6 (app:4b1373a7 src/windows/window-controls.ts) · dolní lišta a Celá obrazovka: A9.5 (app:4b1373a7, commit bb5e4d12) · akce, která trvá: A9.7 (app:2d01dffd src/ui/busy.ts) · režim prohlížení: A9.9 (app:37a1d381 src/ui/browse-mode-ui.ts, src/ui/person-read-ui.ts) -->

<a id="A9.2"></a>
## A9.2 Elementy mają czytelną nazwę

Każdy element sterujący ma nazwę, którą odczyta czytnik ekranu i narzędzie przeglądarki, które czyta stronę. Wygląd
się przez to nie zmienia.

- **Granice:**
  - przyciski z samą ikoną mają nazwę: powiększenie, filtry, wstecz i dalej, obrót zdjęcia (od aplikacji 3.30.0
    w edytorze kadrowania portretu, [A12.1](A12-portrait-and-couple-photo.md#A12.1)), podgląd, lista przy
    wyszukiwaniu osoby (**Pokaż listę**), powiązany plik, odnośnik do źródła miejsca (**Otwórz źródło**) i inne;
  - zamknięte okna dialogowe i menu nie są odczytywane: nie ma ich w drzewie dostępności ani w tym, co narzędzie
    przeglądarki znajdzie na stronie;
  - panel wysuwany od dołu w trakcie wysuwania nie przyjmuje kliknięcia ani stuknięcia, aby nie trafić w inną pozycję;
  - z ograniczonym ruchem (ustawienie systemu) menu, powiadomienia i panel wysuwany od dołu pokazują się bez animacji;
  - wyszarzona pozycja jest odczytywana razem ze swoim powodem, ale niczego nie uruchamia ([A9.3](#A9.3)).
- **Obsługa:** nic: obowiązuje samo. Ograniczony ruch: ustawienia systemu.
- **Obowiązuje od:** aplikacja 3.25.0

<!-- zdroj: app:commity c641f7b8 (aria-label ikonových prvků, e2e a11y-names), 76f08f6a + 322b08c3 (zavřené dialogy a menu mimo strom přístupnosti, spodní panel inert při vysouvání, prefers-reduced-motion), 4a8b4fed · strings.ts personPicker.showList, places…dSourceOpen · CHANGELOG.cs.md 3.25.0 „Čtečky obrazovky“ · dirigent:test/vysledek-063-pruzkum.md A1–A3 -->

<a id="A9.3"></a>
## A9.3 Edycja podczas śledzenia badania

Drzewo śledzone na żywo jest tylko do odczytu ([S1.4](S1-connecting-app-and-research.md#S1.4)). Aplikacja pokazuje,
dlaczego edycja nie jest możliwa i jak zakończyć śledzenie.

- **Granice:**
  - podczas śledzenia menu osoby pokazuje wyszarzone **Edytuj** z powodem **Podczas śledzenia badania tylko do
    odczytu.**, a tuż pod nim **Zakończ śledzenie**. Obowiązuje na komputerze i na telefonie;
  - **Zakończ śledzenie** w menu osoby kończy śledzenie tak samo jak przycisk w panelu badania;
  - po zakończeniu śledzenia aplikacja od razu raz pyta **Jak wysyłać zmiany do badania?**, gdy przy tym drzewie
    jeszcze nie pytała, a badanie działa i przyjmuje zmiany ([S2.2](S2-edits-from-the-app.md#S2.2)).
- **Obsługa:** aplikacja: menu osoby → **Zakończ śledzenie**; panel badania → **Zakończ śledzenie**.
- **Obowiązuje od:** aplikacja 3.25.0
- **Od aplikacji 3.33.0:** w trybie przeglądania śledzenie trwa dalej, ale bez panelu badania; zamiast menu osoby
  jest szczegół do czytania bez **Edytuj** i **Zakończ śledzenie**. Pod wierszem **Tryb przeglądania** stoi
  **Drzewo śledzi badania.** ([A9.9.1](#A9.9.1)).

<!-- zdroj: app:src/ui/context-menu.ts (edit-following disabled + note, live-stop link), src/ui/bottom-sheet.ts (aria-disabled), src/ui/research-sync-ui.ts researchAskSendModeAfterFollow · strings.ts contextMenu.editFollowing, research.stop, treeSettings.askTitle · commity ffed0d42, cc26c35a, cf0352cd · CHANGELOG.cs.md 3.25.0 „Úpravy během sledování výzkumu“ · dirigent:spec/063-computer-use-usnadnit K1.4 · 3.33.0: app:37371241 src/ui/research-ui.ts (isBrowse → live-panel pryč, syncLiveFollow dál), index.html #actions-browse-follow, context-menu.ts větev isBrowse · dirigent:spec/153 K1.3 -->

<a id="A9.4"></a>
## A9.4 Agent w aplikacji

Agent, który obsługuje aplikację Strom, obsługuje ją narzędziami strony w przeglądarce, tak samo jak czyta ją
czytnik ekranu. Akcje badania idą pewniej poleceniem `strom`. Strom nigdzie nie poleca włączyć sterowania
komputerem ([R12.10](R12-where-the-agent-works.md#R12.10)).

- **Granice:**
  - narzędzia strony ma wbudowana przeglądarka aplikacji Claude i Claude in Chrome. Sterowanie komputerem w aplikacji
    Claude przeglądarkę tylko czyta (zrzut ekranu): klikać i pisać w niej nie można
    ([R12.10](R12-where-the-agent-works.md#R12.10));
  - most do aplikacji Strom zostaje dla agenta zamknięty: agent pracuje ze stroną, nie z mostem
    ([R12.2](R12-where-the-agent-works.md#R12.2));
  - zgoda na podkład mapy (**Pokaż mapę**), pytanie **Jak wysyłać zmiany do badania?** oraz inne wybory i ustawienia
    człowieka zostają człowiekowi.
- **Tylko metodyka:** agent klika element według odnośnika, który dało mu narzędzie wyszukiwania na stronie, nie
  według współrzędnych, i czeka, aż panel wysuwany od dołu się zatrzyma, zanim kliknie ponownie. Akcje badania wykonuje
  poleceniem `strom` w swoim wierszu poleceń; w aplikacji tylko to, czego polecenie nie ma. Wyboru człowieka nie
  klika: mówi, co na człowieka czeka.
- **Obsługa:** nic: obowiązują instrukcje w folderze badania (`AGENTS.md`).
- **Obowiązuje od:** badanie 1.29.0; aplikacja 3.25.0

<!-- zdroj: research:src/agents/files.ts AGENTS.md „## When you have computer use“ (page tools, click by the reference find gives, never by coordinates, wait until a sliding panel has stopped; Claude's computer use only looks at browsers; research through strom; consent or setting left to the person: map's OpenStreetMap, how edits are sent) · CHANGELOG.cs.md 1.29.0 · src/core/browser.ts + src/core/bridgeguard.ts (most odmítnut) · dirigent:test/vysledek-063-pruzkum.md kolo 1 (úrovně), kolo 2 (klik přes ref z find spolehlivý, klik podle souřadnic během vysouvání trefil jinou položku; souhlas Zobrazit mapu nekliknut; místo mimo mapu v Čeká na vyřízení) · spec/063-computer-use-usnadnit K1.2, K1.3, K1.5 -->

<a id="A9.5"></a>
## A9.5 Dolny pasek na telefonie i tablecie

Na telefonie, tablecie i w oknie do 1024 px aplikacja ma zamiast przełącznika widoków dolny pasek. Pozostałe widoki
i akcje są w arkuszu **Więcej**.

- **Dolny pasek:** **Rodzina** | **Potomkowie** | **＋** (dodaj osobę; tylko w drzewie, które można edytować) |
  **Tabela** | **Więcej**. Otwarta Rodzina, Potomkowie lub Tabela jest wyróżniona na pasku; otwarty Wachlarz, Mapa
  lub Oś czasu wyróżnia **Więcej**.
- **Więcej → Widok:** **Wachlarz** | **Mapa** | **Oś czasu**. Na telefonie jest pod nimi wiersz **Wybór**
  ([A6.6.1](A6-views.md#A6.6.1)) w Rodzinie, Potomkach i Wachlarzu każdego drzewa z osobami; nie przy Osi czasu, Mapie
  i Tabeli. Do aplikacji 3.30.0 był tam wybór rodu, tylko gdy drzewo go oferowało.
- **Pełny ekran:** w arkuszu **Więcej** jest **Pełny ekran**, w trybie pełnego ekranu **Zamknij pełny ekran**.
  Paski przeglądarki nie zajmują wtedy miejsca.
  - Oferuje się go tylko tam, gdzie przeglądarka pozwala stronie na pełny ekran, i tylko z dolnym paskiem. Telefon
    trzymany poziomo ma go jako czwarty kafelek w wierszu **Widok**.
  - Na iPhonie lub iPadzie, którego przeglądarka nie pozwala stronie na pełny ekran (Safari na iPhonie), jest zamiast
    niego **Pełny ekran…** z podpowiedzią: Strom dodany do ekranu początkowego (**Udostępnij → Do ekranu
    początkowego**) otwiera się bez pasków przeglądarki, ale ma własną, oddzielną pamięć; drzewo trafia do niej przez
    eksport i import. Aplikacja uruchomiona z ekranu początkowego tego wiersza nie ma.
  - Gdy przeglądarka pełny ekran odrzuci, okno zostaje bez zmian.
- **Od aplikacji 3.33.0:** arkusz **Więcej** ma wiersz **Tryb przeglądania** pod **Cofnij** i **Ponów**. W trybie
  przeglądania **Tryb przeglądania** jest pierwszy, bez **Cofnij**, **Ponów**, **Drzewo:**, badania i importu;
  dolny pasek jest bez **＋** ([A9.9.1](#A9.9.1), [A9.9.2](#A9.9.2)).
- **Obsługa:** dolny pasek; **Więcej → Widok**; **Więcej → Pełny ekran**.
- **Obowiązuje od:** aplikacja 3.28.0 (do 3.27.0 dolny pasek miał **Oś czasu** zamiast **Tabeli**, a Tabela była
  w **Więcej → Widok**)

<!-- zdroj: app:4b1373a7 index.html #bottom-bar (bb-view-family, bb-view-descendants, bottom-bar-fab edit-only, bb-view-table, bb-view-more) · src/ui/misc.ts:530–533 (active: table na liště; fan, map, timeline → Více) · src/breakpoints.ts isTabletOrMobile (≤ 1024 px), isPhoneBar, MQ_PHONE_LANDSCAPE · src/ui/bottom-sheet.ts blok 5 (Pohled: fan, map, timeline; rodRow jen isPhoneBar, ne timeline/map/table; fullscreenRow jen isTabletOrMobile, na šířku čtvrtá dlaždice) · src/ui/fullscreen.ts fullscreenOffer (fullscreenEnabled → enter/exit; iOS a ne standalone → ios-hint; jinak nic), toggleFullscreen (odmítnutí: okno beze změny) · src/file-copy.ts isIosDevice · src/pwa.ts isStandaloneDisplay · strings.ts mobileMenu.fullscreen, fullscreenExit, fullscreenIos, fullscreenIosText, menu.sectionView, viewModeSwitch.* · commit bb5e4d12 (dřív bb-view-timeline a v Pohledu Tabulka) · dirigent:spec/082-tester-3.28 K1.1, K1.3 · prace/1112-app-tester-328-telefon · 3.33.0: app:539a937f src/ui/bottom-sheet.ts browseSheetRow, showMoreMenuSheet (browse), index.html body.browse-mode .bottom-bar-fab · dirigent:spec/153 K2.2 -->

<a id="A9.6"></a>
## A9.6 Minimapę i legendę drzewa można zwinąć

Minimapę i legendę drzewa można zwinąć, aby nie zasłaniały drzewa. Urządzenie zapamiętuje wybór dla wszystkich drzew.
Zwinięcie to nie wyłączenie: czy element w ogóle się pokazuje, nadal decydują ustawienia **Minimapa** i **Legenda
drzewa**.

- **Minimapa** (komputer i tablet, widoki Rodzina i Potomkowie, gdy drzewo jest większe niż okno):
  - na górnej krawędzi bloku z minimapą jest uszko: ⌄ zwija minimapę (**Zwiń minimapę**), zwinięta ma uszko ze
    znakiem minimapy (**Rozwiń minimapę**). Przy myszy uszko widać tylko po najechaniu na blok lub przy fokusie
    klawiatury, na dotyku zawsze;
  - zwinięta minimapa się ukrywa i nie rysuje; przyciski powiększenia zostają na swoim miejscu;
  - domyślnie rozwinięta. Telefon nie ma minimapy.
- **Legenda drzewa:**
  - **◯** zwija legendę do chipu „◯ Legenda”, a chip ją z powrotem rozwija. Przyciskiem jest pierwsza część pigułki
    (po najechaniu zmienia się w ⌄, **Zwiń legendę**), a w panelu ze znakami kart cały nagłówek „◯ Legenda ⌄”;
  - domyślnie rozwinięta. Przeciąganie myszą po legendzie poza przyciskiem dalej przesuwa drzewo;
  - zwinięty chip ma kropkę, gdy widok pokazuje rodzaj znaku karty, którego legenda na tym urządzeniu jeszcze
    rozwinięta nie pokazała; czytnik ekranu czyta „Legenda, nowy znak”. Po rozwinięciu kropka znika;
  - **telefon** (pionowo i poziomo): legenda jest zawsze chipem. Stuknięcie otwiera ją jako panel od dołu (poziomo
    jako panel po prawej) z nagłówkiem „◯ Legenda” i **Gotowe**. Zamyka go **Gotowe**, stuknięcie obok, przeciągnięcie
    w dół (poziomo w prawo) i Esc. Po odświeżeniu strony sam się nie otwiera, a telefon wyboru urządzenia nie czyta
    ani nie zapisuje;
  - od aplikacji 3.30.0 legenda pokazuje obok obwódek płci także **Oznaczenie linii** w wybranym kształcie
    ([A6.1.5](A6-views.md#A6.1.5)).
- **Granice:** bez pamięci przeglądarki (okno prywatne) wybór obowiązuje do zamknięcia strony.
- **Obsługa:** uszko nad minimapą; **◯** w legendzie, chip „◯ Legenda”. Wyłączenie: ustawienia **Minimapa**,
  **Legenda drzewa**.
- **Obowiązuje od:** aplikacja 3.28.0
- **Od aplikacji 3.31.0:** na telefonie (pionowo i poziomo) **Ustawienia** nie mają wiersza **Minimapa**, bo minimapa
  się tam nie pokazuje.

<!-- zdroj: app:f5d56ed3 src/ui/minimap.ts readMinimapOpen (strom-minimap-open, výchozí otevřeno), setMinimapFold (ouško jen když je minimapa nabízená), updateMinimap (isMinimapEnabled, mobil a telefon na šířku bez minimapy, STANDALONE_VIEWS, sbaleno: display none, nic se nekreslí) · src/ui/tree-legend.ts readTreeLegendOpen (strom-tree-legend-open, výchozí otevřeno), readTreeLegendSeen / noteTreeLegendSeen (strom-tree-legend-seen), syncTreeLegendFold (tečka, aria-label title + newMark, telefon vždy čip), openTreeLegendSheet (Hotovo = tour.done, klepnutí vedle, tažení 80 px dolů / doprava na šířku, nečte ani nepíše volbu), paměť bez úložiště · src/ui/misc.ts updateLegendMarks (data-marks: story-own, story-other, action, cross) · src/storage-keys.ts TREE_UI_STORAGE_KEYS · index.html .minimap-toggle (hover / pointer coarse), #tree-legend .tree-legend-toggle, pointer-events · strings.ts minimap.title, collapse, expand, settingLabel; legend.title, collapse, expand, newMark; settings legendLabel · app d78ba58b · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §2 · 3.31.0: app:8bbd45cb index.html #minimap-setting-row skrytý při max-width 640px nebo telefonu na šířku · dirigent:prace/1122-app-mobil-drobnosti -->

<a id="A9.7"></a>
## A9.7 Działanie, które chwilę trwa

Przycisk lub link, którego działanie chwilę trwa, pokazuje, że pracuje, i kończy się jedną wiadomością: udało się
albo dlaczego nie. Drugie kliknięcie w tym czasie niczego ponownie nie uruchamia.

- **Granice:**
  - element blokuje się zaraz po kliknięciu. Drugie kliknięcie, Enter ani spacja niczego ponownie nie uruchamiają.
    Element nie szarzeje, zachowuje kolor i fokus klawiatury i nie zmienia szerokości;
  - stan pokazuje się dopiero po 120 ms, żeby krótkie działania nie migały, i zostaje widoczny co najmniej 300 ms:
    kółko i słowa, co się dzieje. Czasownik zmienia się w rzeczownik odczasownikowy (**Wyślij** → **Wysyłanie…**),
    w przeciwnym razie stoi **Wczytywanie…**; link do terminala mówi **Otwieranie badania…**
    ([S4.5](S4-research-from-the-app.md#S4.5)). Przy ograniczonym ruchu (ustawienie systemu) zamiast kółka stoją trzy
    kropki;
  - link w tekście i pozycja menu zachowują swój tekst, a kółko stoi za nim. Przycisk z samą ikoną (⋯, ✕) ma kółko
    w miejscu ikony, w tej samej wielkości. Działanie z menu, które po kliknięciu się zamyka, zostawia swój stan na
    wierszu, do którego należy (zadanie, linia, materiał); bez takiego wiersza niesie go powiadomienie;
  - lista lub element, który podczas pracy rysuje się na nowo (most jest pytany co sekundę), utrzymuje stan bez
    przerwy: nowy element ma go od razu, więc w międzyczasie nie da się go kliknąć ponownie;
  - powodzenie tam, gdzie wynik nie jest inaczej widoczny, pokazuje na elemencie przez 2 s znak ✓ ze słowem
    (**Zapisano w badaniu**, **Zapisano**);
  - niepowodzenie to zdanie tuż pod elementem ze **Spróbować ponownie**. Gdy element w międzyczasie zniknął
    (zamknięte menu lub okno), to samo mówi powiadomienie; powiadomienie o błędzie samo się nie zamyka i ma ✕. Okno
    przeglądarki z komunikatem nie jest używane. „Nic nie znaleziono” nie jest błędem: stoi neutralne zdanie ze
    **Szukać inaczej** ([A9.7.4](#A9.7.4));
  - każde działanie ma limit czasu według tego, na co czeka: zapytanie do badania 15 s, zapis do badania 30 s,
    wczytanie lub wysłanie drzewa 120 s, otwarcie terminala 10 s, praca nad kolejką 30 s, usługa w internecie 10 s
    na zapytanie; dalsze limity są w [A9.7.4](#A9.7.4). Obliczenie w przeglądarce nie ma limitu;
  - na telefonie i tablecie obowiązuje to samo. Arkusz z menu działań zamyka się od razu po wyborze, a stan niesie
    wiersz.
- **Obsługa:** nic: obowiązuje samo.
- **Obowiązuje od:** aplikacja 3.30.0, w całej aplikacji: linki do terminala, **Wyślij**, przekazanie drzewa badaniu,
  wczytanie wersji z badania, przełączenie drzewa, **Praca nad kolejką…**, **Treść wszystkich zapytań**, przyciski
  w powiadomieniach, pozycje menu, linki i ikony, zapisy do badania ([A9.7.2](#A9.7.2)), obliczenia i pliki
  ([A9.7.3](#A9.7.3)). Do 3.29.0 niektóre miejsca miały własne kółko, inne nic, a pracujący element był
  przyciemniony.
- **Od aplikacji 3.38.0 (badanie 1.43.0):** przy wczytaniu wersji z badania limit 120 s liczy tylko ciszę badania;
  dopóki badanie składa drzewo, wczytanie czeka ([S1.4](S1-connecting-app-and-research.md#S1.4)).

<!-- zdroj: app:2d01dffd, 7b69dba9, 574e7ef9, 6ee5a7f7, f63cc742, 3f841191, 1473151c, d2bdabac, c02df469, 6093a386, 58539c82 src/ui/busy.ts (runBusy: zámek 0 ms aria-disabled, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, BUSY_DONE_MS 2000, šířka v jedné buňce .bl, bez ztlumení, konec věta .busy-msg + retry, prvek pryč → toast, BUSY_TIMEOUTS bridge 15 s, write 30 s, tree 120 s, terminal 10 s, queueWork 30 s, network 10 s, local bez limitu; reducedMotion tři tečky) · strings.ts busy.generic, sending, openingResearch, done.written, done.saved, retry · CHANGELOG.cs.md 3.30.0 „Tlačítka, která čekají“ · app:docs/ZADANI_DEV_tlacitka-cekani.md §1, §10, §13.1 (fáze 0–1) · dirigent:prace/1118-app-tlacitka-a · fáze 2–4: app:79a05311 (00fd19b6..2e1ec36f, 727f2fa7) src/ui/busy.ts trailsSpinner (a, .link, menuitem: kolečko za textem), iconOnly (kolečko místo ikony), rowOf (§4: stav na řádku), toastWhenGone, MutationObserver přenos stavu na překreslený prvek (727f2fa7, dřív kontrola co 400 ms); 00852929 jediné .busy-spin, ztlumení pracujících pryč; ZADANI_DEV §4, §5, §10.1, §11.1 · BUSY_TIMEOUTS.satellite 10 s a busy.mainWindowSilent v kódu jsou, ale žádné místo je nepoužívá: nepopsáno (nález) · dirigent:prace/1118-app-tlacitka-b, 1118-app-tlacitka-n1 -->

<a id="A9.7.1"></a>
### A9.7.1 Długie działanie: postęp w powiadomieniu

Działanie, które trwa dłużej, pokazuje swój postęp w powiadomieniu: co się właśnie dzieje i jak długo to trwa.

- **Granice:**
  - powiadomienie z postępem pokazuje się, gdy działanie trwa dłużej niż 3 s albo gdy element, który je uruchomił,
    zniknął. Ma nazwę, krok („2 z 5”), od 10 s czas („· 12 s”), a po dwukrotności zwykłego czasu, najwcześniej po
    20 s, **Trwa dłużej niż zwykle.** Powodzenie pokazuje przez 4 s podsumowanie ze znakiem ✓;
  - **Anuluj** ma tylko działanie, które naprawdę można anulować. Zapisu do badania anulować nie można. Zamknięcie
    okna nie anuluje działania;
  - przekazanie drzewa badaniu pokazuje kroki (**Zapisywanie kopii zapasowej**, **Tworzenie GEDCOM**, **Badanie
    przejmuje drzewo**, wczytywanie), a okno można zostawić w działaniu przez **Kontynuować w tle**;
  - przełączenie drzewa najpierw wysyła niewysłane zmiany otwartego drzewa do badania (**Przed przełączeniem
    wysyłanie zmian do badania…**), najwyżej 15 s. Gdy do tego czasu nie zostaną wysłane, drzewo się nie przełącza:
    **Przełączenie się nie udało: zmiany nie zostały wysłane w ciągu 15 s. Drzewo pozostało otwarte.** ze
    **Spróbować ponownie**;
  - podczas wczytywania wersji z badania, przekazania i przełączania drzewa zmiany w drzewie czekają: próba zmiany
    niczego nie zmienia, a powiadomienie mówi dlaczego (**Drzewo wczytuje się teraz z badania – zmiany będą możliwe
    po wczytaniu.**, **Drzewo jest teraz przełączane – zmiany będą możliwe potem.**). Przeglądanie i wyszukiwanie
    działają dalej;
  - praca w częściach pokazuje, gdzie jest: książka rodzinna w nowym oknie **Przygotowywanie książki…** z „rozdział
    3 z 12”, a w oknie głównym powiadomienie z postępem; „Utwórz 3 drzewa” przy podziale „Tworzenie drzewa 2 z 3: …”;
    szyfrowanie wszystkich drzew „Szyfrowanie drzewa 2 z 5…”; wczytywanie dużego pliku liczbę już odczytanych osób;
  - postęp partii, wysyłania obrazów, odczytu dokumentu, obrazów źródeł i wyszukiwania miejsc na mapie wygląda tak
    samo: jeden pasek, po prawej „k z n”, działania w prawym dolnym rogu;
  - opuszczenie strony, gdy trwa wysyłanie do badania lub wczytywanie drzewa, przeglądarka najpierw potwierdza. Gdy
    strona zamknęła się w trakcie zapisu, przy następnym otwarciu mówi **Przed zamknięciem trwało wysyłanie do
    badania – wynik nie jest znany.** ze **Sprawdzić**.
- **Obsługa:** aplikacja: **Anuluj**, **Kontynuować w tle**, **Sprawdzić**, **Spróbować ponownie**
  w powiadomieniu.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.44.0 (badanie 1.49.0), przekazanie dużego drzewa:**
  - duże drzewo badanie zapisuje kilka minut. Okno to mówi i można je zamknąć; praca trwa dalej. Po ponownym wczytaniu strony
    aplikacja sama pyta badanie, jak skończyło się przekazanie;
  - gdy badanie podczas przejmowania przestanie odpowiadać, aplikacja mówi, że nie wiadomo jeszcze, czy ma drzewo, i że
    przekazywanie będzie kontynuowane samo, gdy badanie będzie działać;
  - po nieudanym przekazaniu drzewo w aplikacji jest bez zmian i nie jest połączone z badaniem. **Rozpocznij badanie**
    przekazuje je ponownie do tego samego badania, które zostało puste. Puste badanie nigdy nie zastąpi drzewa z osobami.

<!-- zdroj 3.44.0: app:cefbec85b, 3d64b578d, 3a6569cb6 · strings.ts adoptLongNote, adoptBackground · research:5717a36b, b07ed641, e2cd4d24 -->
<!-- zdroj: app:2d01dffd, 3f841191, 1473151c, d2bdabac src/ui/toast.ts showProgressToast (ELAPSED_FROM_MS 10 s, TAKING_LONG_MIN_MS 20 s a 2× usualMs, SUMMARY_MS 4000, cancel jen kde jde) · src/ui/busy.ts BUSY_LONG_TOAST_MS 3000 · src/ui/adopt-progress.ts, research-adopt-ui.ts (kroky adoptBackup, adoptGedcom, adoptTaking, loadingTree; adoptBackground) · src/ui/tree-edit-lock.ts (load, adopt, switch; editsWaitLoad, editsWaitAdopt, editsWaitSwitch) · src/ui/busy-leave.ts (beforeunload při send, adopt, load; strom.busy.pending → unknownAfterLeave + findOut) · strings.ts busy.* · app:docs/ZADANI_DEV_tlacitka-cekani.md §2 · fáze 2–4: app:79a05311 src/ui/tree-switch-busy.ts (TREE_SWITCH_SEND_MS 15 s, beforeSwitchSend, switchNotSent, retry) · src/ui/book-ui.ts (nové okno book-window.ts preparingBook, chapterK, showProgressToast) · src/ui/split-ui.ts, split-families-ui.ts creatingTreeK · src/ui/encryption-ui.ts encryptingK · db6f48cd src/ui/in-parts.ts, import-export.ts (GED po částech, počet osob) · de144a3e jeden pruh .bar + .prog „k z n“ (dávka, snímky k úkolu, čtení dokumentu, obrazy pramenů, dohledání míst) · ZADANI_DEV §2.3, §2.6, §2.8, §3.4, §8 -->

<a id="A9.7.2"></a>
### A9.7.2 Zapis do badania widoczny od razu

Wiersz, przełącznik lub wybór, który zapisuje do badania, pokazuje zmianę od razu. Dopóki badanie jej nie potwierdzi,
widać na nim, że trwa zapisywanie; odmowa cofa zmianę i mówi dlaczego.

- **Granice:**
  - przesunięcie lub zmiana wiersza (pozycja w **Czeka na załatwienie** → **Wysłano** i z powrotem, linia
    przesunięta w kolejności) stoi od razu w nowym miejscu. Do potwierdzenia na końcu wiersza stoją kółko
    i „zapisywanie”; wiersz nie jest przyciemniony. Po potwierdzeniu znak znika, bez ✓;
  - odmowa wraca wiersz na jego miejsce, podbarwia go na 10 s, a w wierszu stoi zdanie z powodem i **Spróbować
    ponownie**. Fokus, który był w wierszu, przechodzi na zdanie. Wiersz, którego w międzyczasie nie widać (przegląd
    zamknięty, sekcja zwinięta), mówi o odmowie powiadomieniem;
  - przełącznik, który zapisuje (rodzaje i wyszukiwanie historii, ustawienia badania dla drzewa, **Badanie
    włączone**), pokazuje nowy stan od razu, z przerywanym obrysem i zablokowany. Po 120 ms stoi pod nim
    **Zapisywanie…** (**Włączanie…**, **Wyłączanie…**), po 5 s **Czeka na badanie**. Odmowa przestawia przełącznik
    z powrotem, a przy nim stoi zdanie „Bez zmian: <powód>” ze **Spróbować ponownie**, bez powiadomienia;
  - **Badanie włączone** czeka na most najwyżej 30 s. Potem przełącznik wraca i stoi **Badanie nie odezwało się
    w ciągu 30 s. Trzeba uruchomić Strom Research.** z poleceniem do terminala i **Spróbować ponownie**
    ([S1.9](S1-connecting-app-and-research.md#S1.9));
  - filtr kolejki przełącza się od razu, a lista pod nim mówi **Wczytywanie zadań…**, dopóki nie przyjdzie
    odpowiedź;
  - **Cofnij** w powiadomieniu: powiadomienie nie znika, pokazuje **Cofanie…**, a potem „Cofnięto.” albo „Nie
    cofnięto: <powód>” ze **Spróbować ponownie**. Drugie kliknięcie w tym czasie niczego nie uruchamia.
- **Obsługa:** nic: obowiązuje samo. **Spróbować ponownie** przy zdaniu.
- **Obowiązuje od:** aplikacja 3.30.0. Do 3.29.0 odmowę mówiło tylko powiadomienie, a przełącznik po cichu odrzucał
  kolejne kliknięcia.

<!-- zdroj: app:79a05311 src/ui/research-waiting-write-ui.ts (startWaitingRows announce savingRow, endWaitingRows: vrácení, podbarvení 10 s, věta v řádku, sayWaitingRowRefused fokus na větu, řádek mimo → showWaitingRefused toast) · src/ui/research-directions-ui.ts, research-overview-ui.ts savingRow · src/ui/switch-pend.ts (data-pend, aria-busy, aria-disabled, BUSY_SHOW_MS 120, PEND_WAIT_MS 5000 waitingResearch, odmítnutí: přepínač zpět + věta role=alert + retry, bez toastu; uživatelé history-kinds-ui, history-manage-ui, history-ui, person-research-ui, research-live-ui, research-offline-ui, research-tree-settings-ui) · src/ui/research-live-ui.ts START_CONFIRM_MS 30 s, researchLiveTimedOut liveSilent + COMMAND_START + retry · src/ui/research-ui.ts queueLoadingStatus (live.queueLoading) · src/ui/toast.ts (reverting, undone, notUndone, SUMMARY_MS 4000, a901c925 akce oddělené) · strings.ts busy.savingRow, saving, turningOn, turningOff, waitingResearch, notChanged, liveSilent, reverting, undone, notUndone · ZADANI_DEV_tlacitka-cekani §4, §6, §7 · dirigent:prace/1118-app-tlacitka-b (díl 1–2b) -->

<a id="A9.7.3"></a>
### A9.7.3 Obliczenia i pliki w aplikacji

To, co liczy tylko przeglądarka (układ drzewa, mapa, kontrola, książka, eksport), i to, co czyta lub zapisuje plik,
pokazuje swój stan jak działanie czekające na badanie. Stan jest narysowany, zanim obliczenie się zacznie, żeby okno
nie wyglądało na zamrożone.

- **Granice:**
  - układ drzewa (**Pokaż w drzewie**, **Następna osoba ›**, wybór, który rysuje drzewo na nowo) i mapa całego
    drzewa zakrywają powierzchnię nakładką **Obliczanie układu…** lub **Obliczanie mapy…**. Nakładka pokazuje się po
    120 ms i zostaje co najmniej 300 ms; szybkie przeliczenia nie migają. **Przegląd drzewa** ma te same czasy;
  - przycisk, który uruchamia dłuższe obliczenie (kontrola drzewa, parowanie przy scalaniu, eksport tabeli, plakat),
    mówi, co robi („Sprawdzanie: 2400 osób…”, „Analizowanie…”). W dużym drzewie stan pokazuje się od razu, bez
    120 ms;
  - dopóki jest otwarte okno systemu do wyboru pliku (import, kopia zapasowa, **Dodaj plik**), nie ma żadnego stanu;
    element jest tylko zablokowany przed drugim otwarciem okna. Odwołany wybór zwalnia element od razu;
  - po wyborze stan niesie nazwę pliku („Wczytywanie rodzina-horakow.ged…”), a potem liczbę osób. Plik, którego nie
    da się odczytać, kończy się zdaniem przy elemencie **Nie można odczytać pliku: to nie jest GEDCOM ani kopia
    zapasowa Strom.** z **Wybrać inny plik**;
  - zapis do pliku najpierw pyta w oknie systemu, gdzie zapisać, a stan pokazuje dopiero potem (**Zapisywanie kopii
    zapasowej…** lub **Zapisywanie pliku…** z liczbą osób i zdjęć). Szyfrowanie i odblokowanie drzewa mają własny
    stan (**Szyfrowanie…**, **Odblokowywanie…**).
- **Obsługa:** nic: obowiązuje samo.
- **Obowiązuje od:** aplikacja 3.30.0. Do 3.29.0 stan obliczenia pokazywały tylko niektóre miejsca, a nieczytelny plik
  zgłaszało okno przeglądarki.

<!-- zdroj: app:79a05311 src/ui/canvas-busy.ts (překryv .canvas-busy, nextPaint, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, layout, mapCalc) · c8f8203e, 0c16ef20 Přehled stromu 120/300 ms, volby vzhledu pod překryvem · src/ui/busy.ts runHeavy (heavy, atOnce 'now') · 71fedb93 Kontrola stromu checkingPeople, fcb108b0 párování merge.analyzing, 095a3499 export tabulky, 24149806 plakát, cea9e4ec odhad knihy · src/ui/file-pick.ts (bez stavu během systémového dialogu, zámek proti dvojímu otevření, zrušení → hned zpět, loadingFile, FileUnreadableError → fileUnreadable + pickOther, bez alertu) · src/ui/encryption-ui.ts exportSaveStep (savingBackup / savingFile + filePeople, filePhotos), encryptingK, unlocking · strings.ts busy.layout, mapCalc, checking, analyzing, loadingFile, fileUnreadable, pickOther, savingBackup, savingFile, encrypting, unlocking · ZADANI_DEV_tlacitka-cekani §8, §9 · dirigent:prace/1118-app-tlacitka-b (díl 4–6b) -->

<a id="A9.7.4"></a>
### A9.7.4 Gdy badanie lub usługa milczy

Miejsca, które dawniej czekały bez końca albo milczały, mają limit. Po nim mówią, co się stało, i oferują
**Spróbować ponownie**.

- **Granice:**
  - lista brakujących obrazów, ocena możliwych duplikatów, odczyt i zapis historii oraz podkłady mapy czekają
    najwyżej 15 s. Ocena mówi wtedy pod nagłówkiem grupy **Badanie nie odpowiedziało – ocena się nie wczytała.**,
    historia „Badanie nie odpowiedziało w ciągu 15 s.”, mapa w swoim rogu **Podkłady mapy się nie wczytały.**,
    wszystko ze **Spróbować ponownie**;
  - wyszukanie miejsca w internecie czeka 10 s na zapytanie i rozróżnia, dlaczego nie przyszła odpowiedź: **Usługa
    jest niedostępna (błąd sieci).**, „Usługa nie odpowiedziała w ciągu 10 s.” albo **Usługa odrzuca teraz kolejne
    zapytania (limit zapytań). Ponowna próba będzie możliwa później.** Wyszukiwanie miejsc na mapie zatrzymuje się
    wtedy ze zdaniem i **Spróbować ponownie**; pozostałe miejsca nie są oznaczone jako nieznalezione;
  - pusty wynik wyszukiwania nie jest błędem: stoi neutralnie, ze **Szukać inaczej**;
  - badanie, które nie działa: **Badanie nie działa. Trzeba uruchomić Strom Research.**; badanie, które zapisuje
    właśnie inne zadanie: **Badanie zapisuje teraz inne zadanie. Ponowna próba będzie możliwa za chwilę.**
- **Obsługa:** aplikacja: **Spróbować ponownie**, **Szukać inaczej**.
- **Obowiązuje od:** aplikacja 3.30.0. Do 3.29.0 lista brakujących obrazów czekała bez limitu, ocena duplikatów bez
  mostu milczała, a wyszukanie miejsca bez odpowiedzi mówiło „nie znaleziono”.

<!-- zdroj: app:79a05311 src/research-images.ts MISSING_LIST_TIMEOUT_MS 15 s (c69425d0, i pro export) · src/quality-bridge.ts, src/ui/duplicate-verdicts-ui.ts (ea76fa71: 15 s, treeManager.verdictsSilent pod hlavičkou skupiny + retry) · src/history-bridge.ts HISTORY_READ_TIMEOUT_MS 15 s, HISTORY_WRITE_TIMEOUT_MS · src/ui/history-manage-ui.ts, history-ui.ts, history-kinds-ui.ts errTimeout · src/ui/map-tiles.ts TILE_TIMEOUT_MS 15 s, tilesFailed · src/geocode.ts GEOCODE_TIMEOUT_MS 10 s, GeocodeFailure network|timeout|limit · src/ui/busy.ts serviceFailText (errNetwork, serviceTimeout, serviceLimit) · src/ui/places-find-ui.ts (věta ve výsledcích, searchOther), src/ui/map-ui.ts (70d3368b: běh se zastaví, zbylá místa ne „nenalezena“) · strings.ts busy.errOffline, errBusy, errTimeout, errNetwork, serviceTimeout, serviceLimit, searchOther, tilesFailed · ZADANI_DEV_tlacitka-cekani §10.2, §10.3 · dirigent:prace/1118-app-tlacitka-b (díl 7) -->

<a id="A9.8"></a>
## A9.8 Skróty klawiszowe

Klawisze okna głównego aplikacji na komputerze. Na Macu obowiązuje ⌘ zamiast Ctrl.

| Klawisz | Co robi | Gdzie i kiedy | Reguła |
|---|---|---|---|
| Esc | zamyka okno dialogowe albo menu na wierzchu | wszędzie | – |
| Alt+← / Alt+→ | poprzednia / następna osoba w centrum | poza Tabelą; w Tabeli skoki po imionach | [A6.7.16](A6-views.md#A6.7.16) |
| Ctrl+F, / | kursor do **Szukaj w drzewie…** (do aplikacji 3.35.0 **Szukaj osoby...**) | / tylko poza polem tekstowym | [A9.10](#A9.10) |
| Ctrl+S | **Zapisz do pliku** | nie przy zablokowanym drzewie i w kopii tylko do odczytu | [S8](S8-where-the-data-are.md) |
| Ctrl+Z; Ctrl+Shift+Z albo Ctrl+Y | **Cofnij**; **Ponów** | poza polem tekstowym | – |
| Delete, Backspace | usunąć osobę w centrum (po potwierdzeniu) | Rodzina i Potomkowie, poza polem tekstowym; nie przy zablokowanej osobie i w drzewie tylko do odczytu | – |
| + albo =; −; 0 | przybliżyć; oddalić; domyślne przybliżenie | poza polem tekstowym | – |
| H | ustawić w centrum osobę domyślną | Rodzina, Potomkowie, Wachlarz; poza polem tekstowym i otwartym menu | [A6.1.6](A6-views.md#A6.1.6) |
| ⌘1 (Mac), Ctrl+1 (Windows, Linux) | to samo co H, także z pola tekstowego | tylko gdy przeglądarka przekaże go aplikacji | [A6.1.6](A6-views.md#A6.1.6) |
| Enter na karcie | edycja osoby | karta z fokusem; w trybie przeglądania i w kopii tylko do odczytu menu osoby | [A9.14](#A9.14) |
| spacja, klawisz menu, Shift+F10 na karcie | menu osoby | karta z fokusem | [A9.14](#A9.14) |
| Shift+Enter w wynikach wyszukiwania | edycja podświetlonej osoby | **Szukaj w drzewie…** | [A9.14](#A9.14) |

- **Granice:**
  - przy otwartym oknie dialogowym obowiązują tylko Esc i klawisze tego okna;
  - ⌘1 / Ctrl+1 w karcie przeglądarki zwykle bierze przeglądarka (pierwsza karta);
  - od aplikacji 3.33.0 w trybie przeglądania Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y oraz Delete lub Backspace na karcie
    niczego nie zmieniają i pokazują **W trybie przeglądania drzewo się nie zmienia.** z **Edytuj**; Ctrl+S we
    własnej aplikacji dalej zapisuje do pliku ([A9.9](#A9.9));
  - Tabela, okna i okna dialogowe mają też własne klawisze, przy swoich regułach (na przykład
    [A6.7.15](A6-views.md#A6.7.15), [A11](A11-lists-of-people.md)).
- **Obsługa:** klawiatura; aplikacja nie ma przeglądu klawiszy, dymek ⌂ podaje jego klawisz.
- **Obowiązuje od:** aplikacja 3.30.0 (przegląd; każdy skrót obowiązuje od wersji w swojej regule, H i ⌘1 / Ctrl+1 od
  3.30.0); 3.36.0: Ctrl+F i / do pola **Szukaj w drzewie…**; 3.38.0: Enter, spacja, klawisz menu i Shift+F10 na
  karcie, Shift+Enter w wynikach wyszukiwania

<!-- zdroj 3.38.0: app:e63f16f7 src/renderer.ts klávesy karty (Enter úprava, Space, ContextMenu, Shift+F10 nabídka; režim prohlížení a kopie jen ke čtení Enter nabídka), strings.ts tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (tužka edit, Shift+Enter) -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/misc.ts:1551, :1589 (toolbarSearchPicker), strings.ts search.placeholderTree, shortcutAriaTree -->
<!-- zdroj: app:401eaca4 src/ui/misc.ts keydown (Esc a dialogStack; dialog otevřený → return; Alt+←/→ goBack/goForward, v Tabulce ne; Ctrl/⌘+F a „/“ toolbarSearchPicker.focusInput; ⌘S / Ctrl+S saveTreeCopy, ne isViewMode/isLocked; defaultFocusKey H a mod1 + defaultFocusKeyHeld; typing → return; Ctrl/⌘+Z, Shift+Z, Y; Delete/Backspace confirmDelete jen family/descendants, ne isReadOnly, ne isPersonLocked; + = − 0 ZoomPan) · app:b6df0770 spec 111 §6, §8 (přehled v aplikaci ne) · 3.33.0: app:33079eb9 src/ui/misc.ts Delete/Backspace isBrowse → guardEdit, performUndo, performRedo guardEdit -->

<a id="A9.9"></a>
## A9.9 Tryb przeglądania

**Tryb przeglądania** pokazuje drzewo jako gotowy rodowód do czytania: bez edycji, kontroli i działań badania. Dane
drzewa się przez to nie zmieniają. Tryb nie jest ochroną danych, tylko prostszym widokiem; osoby żyjące chroni
w wynikach ochrona osób żyjących ([S11](S11-protecting-living-people.md)).

- **Granice:**
  - ukryta edycja: dodanie, edycja, usunięcie i przeciągnięcie osoby, **＋** na kartach i na dolnym pasku, **Cofnij**
    i **Ponów**, edycja domów, źródeł, materiałów i list, import, upuszczenie pliku, scalanie, a w przełączniku drzew
    **Nowe drzewo** i **Zarządzanie drzewami** (zostają tylko drzewa do przełączenia). Formularz edycji osoby się nie
    otwiera; edycja wiersza w Tabeli otwiera szczegół osoby do czytania ([A9.9.1](#A9.9.1));
  - ukryte kontrole i ich oznaczenia: **Kontrola drzewa** nie otwiera się ani klawiszem, ani odnośnikiem
    ([A5](A5-tree-check.md)); karty nie mają oznaczeń stanu danych, blokady, sygnałów ani agenta; **Przegląd drzewa**
    nie ma sekcji **Na czym się skupić** i **Jakość danych**; Tabela nie ma kolumn kontroli ([A9.9.1](#A9.9.1));
  - ukryte działania badania: przycisk i menu **Badanie**, panel badania i każdy przycisk, który coś do badania
    wysyła. To, co drzewo ma już od badania, zostaje widoczne; drzewo, które śledzi badanie na żywo, śledzi je dalej
    ([A9.9.1](#A9.9.1));
  - puste karty „?” (osoby zastępcze) nie rysują się na ekranie. Zostaje tylko osoba w centrum i „?”, od którego
    zwisa pokazane dziecko, aby żadna linia nie została bez końca. Wyniki (księga, strony, eksport) mają je jak
    dotąd;
  - karty mają tę samą wielkość co przy edycji, więc układ drzewa się nie przesuwa;
  - klawisz lub działanie, które zmieniałoby drzewo (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y, Delete i Backspace na osobie,
    upuszczenie pliku), niczego nie zmienia i pokazuje powiadomienie **W trybie przeglądania drzewo się nie
    zmienia.** z przyciskiem **Edytuj**: za pierwszym razem od razu, potem najwyżej raz na 5 s ([A9.8](#A9.8));
  - wyniki zostają: **Eksport…**, **Plakat…**, **Księga rodu**, strony, zapis i druk strony osoby i strony domu,
    wszystko z ochroną osób żyjących jak gdzie indziej ([S11](S11-protecting-living-people.md)). Druk z aplikacji
    jest w trybie przeglądania bez oznaczeń kontroli i agenta;
  - włączenie ani wyłączenie nie jest edycją drzewa: nie zapisuje się w historii **Cofnij** i **Ponów**, a po
    **Edytuj** można przywrócić to, co było wcześniej.
- **Obsługa:** zob. [A9.9.2](#A9.9.2); plik, który sam otwiera się w tym trybie: [A9.9.3](#A9.9.3).
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.36.0:** tryb przeglądania pokazuje wiarygodność danych. Karty mają znak stanu danych (także
  w druku), a jego słowa są w nazwie karty dla czytnika ekranu; podpowiedź stanu czyta się bez działań badania. Znaki
  zamka, sygnałów i agenta zostają ukryte. Znaczniki wiarygodności zostają w **Źródła** osoby i w źródle
  ([A9.9.1](#A9.9.1)), ★ i wiarygodność także przy źródłach strony osoby
  ([A7.6](A7-book-pages-and-export.md#A7.6)).

<!-- zdroj 3.36.0: app:e6a827c5 src/renderer.ts (značka stavu v režimu prohlížení, aria), index.html (tisk), src/ui/status-tip.ts (bez akcí výzkumu), src/ui/person-sources-ui.ts, src/ui/sources.ts (štítky spolehlivosti) · dirigent:spec/166 C11 -->
<!-- zdroj: app:37a1d381 src/ui/browse-mode-ui.ts (guardEdit, noticeBrowseBlocked NOTICE_GAP_MS 5000, syncBrowseState body.browse-mode), src/data.ts isBrowse, isReadOnly (isFrozen || isBrowse), beginMutation odmítá, saveData a sledování výzkumu přes isFrozen; index.html body.browse-mode (edit-only, toolbar-buttons, research-menu-wrap, add-btn, rel-link-icon, lock-icon, card-status-mark, card-signal*, card-agent*, card-done, bottom-bar-fab) · 33079eb9 klávesy a upuštění (misc.ts keydown guardEdit, research-ui.ts initFileDrop) · 1781fd61 src/layout/pipeline/placeholders.ts (bez „?“ kromě fokusu a „?“ s vybraným dítětem), renderer.ts (velikost karet beze změny) · ae207f3a tree-health-dialog-ui.ts (guardEdit check), tree-overview.ts BROWSE_HIDDEN focus, quality · 9f7f3641 src/ui/browse-screens-ui.ts (beforeprint view-mode-print) · tree-management.ts updateTreeSwitcher (jen stromy) · strings.ts viewMode.blocked, viewMode.edit, viewMode.browseDesc · CHANGELOG.cs.md 3.33.0 „Darovat rodokmen a Prohlížení“ · dirigent:spec/153 K1.1–K1.5 -->

<a id="A9.9.1"></a>
### A9.9.1 Co zostaje do czytania

W miejscu edycji są rzeczy do czytania.

| Miejsce | W trybie przeglądania |
|---|---|
| kliknięcie karty, Enter lub spacja na karcie, długie naciśnięcie; **Szczegóły osoby** w Wachlarzu | **szczegół osoby do czytania** zamiast menu osoby: nagłówek jak na stronie osoby (portret lub inicjały, imię, dane), pierwsze jedno lub dwa całe zdania opowieści (najwyżej 220 znaków) z **Czytaj dalej**, rodzice, mąż, żona lub partner i dzieci (kliknięcie imienia ustawia tę osobę w centrum) oraz przycisk **Strona osoby**. Pod nimi **Ustaw w centrum**, **Opowieść**, **Źródła** i **Materiały** z liczbą (tylko gdy osoba jakieś ma), **Ustal pokrewieństwo…**, **Co wie badanie** (tylko gdy badanie coś o osobie prowadzi) i wiersze, które zmieniają tylko widok (rodzice, rodzeństwo, dzieci i inni partnerzy tutaj, wybór). Bez **Edytuj**, **Badanie ›**, archiwów, **Dodaj do listy**, **Podarować rodowód…**, oznaczeń i kontroli osoby. Na komputerze i tablecie pływający panel obok karty, na telefonie arkusz; Esc go zamyka |
| strona osoby ([A7.6](A7-book-pages-and-export.md#A7.6)) | bez **Edytuj**, zmiany portretu i kadru, bez przycisków badania, **Czeka na załatwienie · N ›**, oznaczenia różnicy względem badania i **Kontrola osoby ›**. Sekcja **Dla badaczy** zostaje jako tekst. We własnej aplikacji zostaje **Podarować rodowód…** (prezent to nowy plik, drzewo się nie zmienia). Zapis i druk jak gdzie indziej |
| **Źródła** osoby i drzewa, podgląd źródła | tylko do odczytu: bez edycji, usunięcia i dodania źródła, cytowania, szukania źródła w badaniu, dodania wycinka i materiału, bez obrazów z badania i etykiet wiarygodności; wiersz źródła otwiera podgląd tylko do odczytu. **Źródła** w menu **Akcje** we własnej aplikacji i także w prezencie i pliku HTML ([A9.9.3](#A9.9.3)), tylko gdy drzewo ma jakieś źródło |
| **Opowieść** | do czytania: bez zatwierdzenia szkicu i porównania nowej wersji |
| **Co wie badanie** ([S3.2](S3-what-the-research-knows.md#S3.2)) | sprzeczności z wartościami i źródłami, hipotezy jako tekst i przeszukane źródła; bez rozstrzygnięcia sprzeczności, przekazania agentowi, menu hipotez, oczekiwania i kolejki |
| menu **Akcje** (⋯) | w tej kolejności: **Tryb przeglądania**, **Rocznice**, **Listy…**, **Materiały**, **Źródła**, **Eksport…**, **Dla rodziny ›** (**Podarować rodowód…** tylko we własnej aplikacji, **Księga rodu**, strony, **Plakat…**, **Przelot przez drzewo (TV)…**, [A6.9](A6-views.md#A6.9)), **Przegląd drzewa**, **Jak działa Strom**, **Ustawienia**. Bez **Drzewo:** i **Badanie** |
| Tabela ([A6.7](A6-views.md#A6.7)) | bez kolumn grup **Kontrole** i **Wiarygodność i badanie**, kolumn kompletności i oznaczeń w komórkach; zapisany widok, który je ma, tylko ich nie pokazuje, a po **Edytuj** pokazuje je znowu. Wierszy ani komórek nie można edytować, widoku ani reguły zapisać; kolumny, filtry i sortowanie można zmieniać tylko na tę chwilę. Kliknięcie edycji wiersza otwiera szczegół do czytania |
| **Przegląd drzewa** | nagłówek i sekcje poza **Na czym się skupić** i **Jakość danych** |
| Domy, Materiały, Mapa | **Domy**: ⋯ przy domu oferuje tylko **Strona domu**, bez pytań i działań badania, punktu domu nie można przesunąć, **Zapisz stronę domu** zostaje; **Materiały**: bez dodawania, upuszczania, działań zbiorczych, porządkowania przez agenta i chipów kontroli; **Mapa**: bez wyszukiwania i potwierdzania położeń i bez okna **Miejsca** |
| **Statystyki**, **Rocznice**, **Listy…**, księga i strony | do czytania i eksportu; księga bez porównania opowieści |
| drzewo, które śledzi badanie na żywo ([S1.4](S1-connecting-app-and-research.md#S1.4)) | śledzenie trwa dalej, a drzewo rysuje się na nowo; panel badania i oznaczenia agenta się nie pokazują. W menu **Akcje** (na telefonie w arkuszu **Więcej**) pod **Tryb przeglądania** stoi przygaszone zdanie **Drzewo śledzi badania.** bez działań |
| puste drzewo | tylko **Drzewo jest puste.** i **Edytuj**; bez dodania osoby, importu, przykładu i badania |
| **Ustawienia** | bez ustawień badania (**Badania na tym komputerze**, **Śledzenie badania**, opcje krawędzi badania i odnośników widoku w sekcji **Wyświetlanie drzewa**), **Historia na osi czasu życia**, **Funkcje eksperymentalne**, **Zapisane reguły importu**, **Szyfruj dane**, **Historia zmian** i **Podpowiedzi duplikatów**. Wygląd, język, karty i wachlarz zostają |

- **Granice:** na telefonie we własnej aplikacji arkusz **Więcej** ma w trybie przeglądania na górze wiersz **Tryb
  przeglądania**, potem to, co służy do czytania drzewa (listy, materiały, **Dla rodziny ›**, **Eksport…**,
  **Przegląd drzewa**), **Widok**, **Statystyki** i ustawienia; bez **Cofnij** i **Ponów**, **Drzewo:**, badania
  i importu ([A9.5](#A9.5)).
- **Obsługa:** jak w tabeli.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.36.0:** **Źródła** osoby i podgląd źródła mają znaczniki wiarygodności także w trybie
  przeglądania ([A9.9](#A9.9)). Szczegół osoby do czytania ma partnerów w kolejności małżeństw, dzieci i rodzeństwo
  według urodzenia ([A6.1.7](A6-views.md#A6.1.7)).

<!-- zdroj 3.36.0: app:e6a827c5 · app:57e4ae9d src/ui/person-read-ui.ts (partnersInMarriageOrder, inBirthOrder) · dirigent:spec/166 C11, N5, C17 -->
<!-- zdroj: app:a39839fe src/ui/person-read-ui.ts (showPersonReadDetail, personReadHeadHtml, storyLead STORY_LEAD_MAX 220, familyHtml, detailAsSheet MQ_MOBILE/MQ_PHONE_LANDSCAPE), src/ui/context-menu.ts getPersonMenuActions větev isBrowse (focus, story, sources, materials, relationship, research-knows, inPlace, rodRows), showContextMenu → showPersonReadDetail, bottom-sheet.ts showPersonBottomSheet(read), keyboard-access.ts, fan-view.ts · 73ab67d1 src/person-page.ts ctx.browse (bez differs, waiting, health, researchItems), person-page-ui.ts (Darovat ve vlastní aplikaci) · 73ab67d1, dbc7bdbe src/ui/sources.ts, person-sources-ui.ts (bez Najít pramen, štítků spolehlivosti, citační lišty), čtečka vyprávění bez schválení a porovnání · 37371241 src/ui/person-research-ui.ts (bez akcí), research-actions-ui.ts, research-ui.ts (sledování běží, bez live-panel), index.html #actions-browse-follow, viewMode.follows · ae207f3a + e8557654 src/ui/table-view/table-columns.ts checkColumn (checks, rel, *Comp), columnKept, table-ui.ts (bez Úplnosti, Pokrytí, uložení pravidla; úprava řádku → detail) · 9f7f3641 tree-management.ts syncBrowseActionsMenu (Výročí · Seznamy · Materiály · Prameny) · 2a20cbd5 isSourcesMenuOffered (i soubor v režimu, vw-file-row) · 42682773 sources.ts sourcesReadOnly (isReadOnly: bez tužky, koše, Přidat pramen, obrázků z výzkumu, řádku rozdělení), showAddSourceModal/showEditSourceModal canEditSources, index.html body.browse-mode #research-menu-row, #actions-tree-wrap, #actions-export-reminder; houses-ui.ts, materials-window.ts, map-ui.ts, story-compare-ui.ts · index.html #vw-empty viewMode.empty, body.browse-mode #settings-modal (research-edge-settings, view-links-settings, history-*, settings-group-research-live, -follow, settings-experiments, merge-rules-row, encryption-toggle, audit-log-toggle, suggest-duplicates-toggle) · 539a937f + 8d026704 bottom-sheet.ts showMoreMenuSheet (browse, readTree, sheet-stats, sheet-browse-follow) · strings.ts viewMode.readMore, personPage.menu, contextMenu.*, treeOverview sekce focus, quality, table skupiny checks, rel · dirigent:spec/153 K1.1–K1.4 -->

<a id="A9.9.2"></a>
### A9.9.2 Włączanie i wyłączanie

We własnej aplikacji tryb włącza się dla jednego drzewa, a drzewo go zapamiętuje. Inne drzewo otwiera się w swoim
stanie.

- **Włączenie:** w menu **Akcje** (⋯) pierwszy wiersz **Tryb przeglądania** z opisem „Drzewo tylko do odczytu: bez
  edycji, kontroli i działań badawczych.”; w **Ustawienia › Wyświetlanie drzewa** pierwszy wiersz **Tryb
  przeglądania dla tego drzewa** („Dotyczy drzewa „…”.”); na telefonie w arkuszu **Więcej** wiersz **Tryb
  przeglądania** pod **Cofnij** i **Ponów**. Wszystkie trzy miejsca pokazują ten sam stan. Po włączeniu
  powiadomienie **Tryb przeglądania włączony – edycja, kontrole i działania badawcze są ukryte.**
- **Stan na pasku narzędzi:** etykieta z okiem **Tryb przeglądania**, a obok niej **Edytuj**. Kliknięcie etykiety
  otwiera dymek z opisem i **Edytuj**. Na telefonie na pasku jest tylko oko; dotknięcie otwiera arkusz **Tryb
  przeglądania** z **Edytuj**.
- **Wyłączenie:** **Edytuj** jednym kliknięciem, bez hasła i bez potwierdzenia; także wiersz **Tryb przeglądania**
  w menu **Akcje**, w arkuszu **Więcej** lub w Ustawieniach i **Edytuj** w powiadomieniu. Potem powiadomienie
  **Edycja włączona.**
- **Granice:**
  - nie jest oferowany w drzewie przykładu (etykieta **Przykład**, [S9](S9-trying-the-sample.md)), które ma pokazać
    także edycję;
  - przełącza się tylko w oknie głównym. Widok w osobnym oknie ([A6.8](A6-views.md#A6.8)) przejmuje stan okna
    głównego;
  - w zapisanym HTML bez przełącznika ([A7.7](A7-book-pages-and-export.md#A7.7)) nie jest oferowany; taki plik jest
    tylko do odczytu, dopóki nie zostanie zapisany w przeglądarce (pasek **Plik na razie tylko do odczytu**).
- **Obsługa:** aplikacja: **Akcje › Tryb przeglądania**; **Ustawienia › Wyświetlanie drzewa › Tryb przeglądania dla
  tego drzewa**; telefon: **Więcej › Tryb przeglądania**; pasek narzędzi: **Edytuj**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:37a1d381 src/tree-manager.ts isViewModeTree, setViewModeTree (TreeMetadata.viewMode, mimo historii Zpět), src/ui/browse-mode-ui.ts browseOffered (ne SettingsManager.isReadOnly, ne ukázka treeSampleKind, soubor jen s isBrowseFromFile), setBrowse, leaveBrowse, showBrowseStateBubble (na telefonu showBrowseStateSheet), syncBrowseSettingRow; index.html #actions-browse-row, #view-mode-tree-row, #vw-mode-group, #vw-edit-btn · 539a937f bottom-sheet.ts browseSheetRow (pod Zpět/Znovu, v režimu první), showBrowseStateSheet · src/windows/satellite.ts, window-registry.ts (stav hlavního okna) · strings.ts viewMode.browse, browseDesc, edit, onToast, offToast, settingLabel, settingHint, settingTree, banner, settings.groupTree · dirigent:spec/153 K2.2–K2.4, rozhodnutí 28. 11. -->

<a id="A9.9.3"></a>
### A9.9.3 Prezent i plik HTML w trybie przeglądania

Aplikacja w prezencie ([A7.9](A7-book-pages-and-export.md#A7.9)) otwiera się w trybie przeglądania zawsze, zapisany
HTML ([A7.7](A7-book-pages-and-export.md#A7.7)) tylko z włączonym przełącznikiem **Otwórz w trybie przeglądania**.

- **Powitanie** pliku, który przesyła rodowód: **Uzupełnię, co wiem** (przechodzi do edycji) i główne **Przeglądaj**
  (zostaje w trybie), pod nimi **Zmiany zostaną tylko w tej przeglądarce.**
- **Edytuj** (na pasku narzędzi, w dymku i w powiadomieniu) ma przy pliku podpowiedź **Zmiany zostaną tylko w tej
  przeglądarce.** Zapisuje drzewo w tej przeglądarce jako nowe drzewo bez trybu przeglądania i włącza edycję
  (**Edycja włączona. Zmiany zostaną tylko w tej przeglądarce.**). Gdy drzewo z tego samego pliku jest już
  w przeglądarce, pyta okno zapisanej kopii ([A9.9.5](#A9.9.5)).
- Dymek stanu (na telefonie arkusz) oferuje przy pliku dodatkowo **Zapisz w tej przeglądarce**: drzewo się zapisuje,
  a tryb przeglądania mu zostaje, dopóki obdarowany go nie wyłączy. Zapisane drzewo otworzy się następnym razem
  w swoim stanie. **Przejdź na stromapp.info ↗** otwiera aplikację w internecie.
- **Granice:**
  - przy pliku pasek narzędzi nie pokazuje **Tylko w przeglądarce** ani powiązanego pliku; menu **Akcje** nie ma
    **Podarować rodowód…**; **Źródła** są w nim do odczytu, gdy drzewo ma jakieś źródło ([A9.9.1](#A9.9.1));
  - na telefonie arkusz **Więcej** pliku ma **Statystyki** jako osobny wiersz pod kafelkami widoków;
  - starszy prezent i plik bez przełącznika otwierają się jak dotąd: tylko do odczytu z paskiem **Plik na razie
    tylko do odczytu** i z powitaniem **Tylko podgląd** / **Uzupełnię, co wiem**.
- **Obsługa:** **Eksport… › Aplikacja z danymi (HTML)**: przełącznik **Otwórz w trybie przeglądania** (przy całym
  drzewie, widoku, osobie i przy wszystkich drzewach; nie przy szybkim zapisie). Do aplikacji 3.41.0 jest przy każdym
  otwarciu okna wyłączony, w nowszej włączony; nie jest zapamiętywany. **Podarować rodowód…** przełącznika nie ma;
  w kroku **Podgląd i utworzenie** stoi przy aplikacji „Aplikacja otworzy się w trybie przeglądania; edycję można
  włączyć przyciskiem Edytuj.”
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.37.0:** znaczniki wiarygodności przy danych są także w trybie przeglądania; dymek znacznika jest
  bez akcji. Zapisany HTML i aplikacja z prezentu pokazują znaczniki według pliku, nie według Ustawień obdarowanego;
  chroniona osoba żyjąca nie ma znacznika ([S7.11](S7-reliability-and-verification.md#S7.11),
  [S7.11.2](S7-reliability-and-verification.md#S7.11.2)).
- **Od aplikacji 3.39.0:** z listą osób **Dla obdarowanych** pasek narzędzi ma **Polecamy** (na telefonie wiersz
  **Polecamy obejrzeć (n)** w arkuszu **Więcej**): panel polecanych osób i oprowadzanie po nich
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)). W Prezencie przy osobach stoi pokrewieństwo z obdarowanym. Listy
  robocze w trybie przeglądania nie są widoczne.
- **Od aplikacji 3.40.0:** plik w trybie przeglądania zaczyna się zamiast powitania wprowadzeniem dla obdarowanego
  ([A9.9.4](#A9.9.4)).
- **Aplikacja nowsza niż 3.41.0:** **Polecamy** ma także listy domów i materiałów **Dla obdarowanych**, a przy każdej
  liście **Pokaz slajdów** ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **Aplikacja nowsza niż 3.41.0:** plik z drzewem otwiera się bez pasków:
  - opcja **Otwórz w trybie przeglądania** jest włączona przy każdym otwarciu okna. Szybki zapis jej nie ma, a jego
    plik otwiera się w trybie przeglądania;
  - opcja wyłączona: plik otwiera się od razu do edycji. Drzewo zapisuje się od razu w przeglądarce, a krótki komunikat
    mówi, że zmiany zostaną tylko w niej. Gdy drzewo z tego samego pliku jest już w przeglądarce, pyta okno
    zapisanej kopii ([A9.9.5](#A9.9.5));
  - przejście na stromapp.info jest w dymku trybu przeglądania i w **O aplikacji**. Pasek ma tylko plik z nowszej
    wersji aplikacji;
  - pliki zapisane starszą aplikacją się nie zmieniają.
- **Rocznice w pliku (aplikacja nowsza niż 3.41.0):** w trybie przeglądania raz dziennie po zamknięciu wstępu pokazuje
  się karta **Tego dnia**, a w ⋯ jest liczba dzisiejszych rocznic. Czy przypominane są też zgony, wyznacza przy nowo
  utworzonym prezencie jego autor; przy eksporcie HTML i starszym prezencie ten, kto plik czyta.
- **Rocznice tylko bliskich osób (aplikacja nowsza niż 3.41.0):** **Ustawienia → Powiadomienia → Tylko krewni osoby
  domyślnej i ich partnerzy** (domyślnie wyłączone) zawęża listę **Rocznice**, kartę **Tego dnia**, liczbę w menu
  i rocznice w **Przeglądzie drzewa**. Obowiązuje we własnej aplikacji; plik i prezent tej opcji nie mają i pokazują
  rocznice wszystkich:
  - zostają krewni osoby domyślnej drzewa ([A6.1.1](A6-views.md#A6.1.1)) w dowolnym stopniu pokrewieństwa i ich
    partnerzy; ślub, gdy co najmniej jedno z pary jest krewnym;
  - drzewo bez **Konkretnej osoby** (także z **Ostatnio wyświetlaną**), lub gdy tej osoby nie ma już w drzewie,
    pokazuje rocznice wszystkich, a Ustawienia o tym mówią;
  - pozostałe drzewa na karcie **Tego dnia** kierują się każde swoją osobą domyślną;
  - gdy na liście nic nie zostanie, okno mówi, ile rocznic dalszych osób jest ukrytych, i proponuje **Otwórz
    Ustawienia**.

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts (exportViewMode), strings.ts exportHint, offToastLocal, localOnly, goOnline -->
<!-- zdroj 3.39.0: app:da1e3412, 3b635a9e src/ui/person-list-alert-ui.ts (recommend jen isBrowse), src/gift-alerts.ts relations · strings.ts lists.alert.recommend, recommendRow · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 (režim prohlížení: značky jako v úpravách, bublina bez akcí), app:3ccfe6ca DataManager.fileReliability, app:c87c1c87 DataManager.fileShielded · dirigent:spec/167 §4 -->
<!-- zdroj: app:37a1d381 src/types.ts EmbeddedDataEnvelope.viewMode, src/data.ts handleEmbeddedData browseFromFile, importAllEmbeddedTrees keepBrowse · 539a937f src/export.ts buildFocusAppBlob (viewMode: true vždy), exportApp, exportFocusAsApp, exportAllAsApp viewMode · src/ui/encryption-ui.ts setupExportViewMode (jen html a ne quick, vždy aria-checked false), readExportViewMode · src/ui/import-export.ts · src/ui/gift-tree-ui.ts review.appBrowse (část app) · src/ui/share-ui.ts syncShareWelcomeBrowse · src/ui/app-mode.ts initViewMode (isBrowseFromFile → bez showViewModeBanner), stayWithFile (showExistingExportDialog), importAsNew · src/ui/browse-mode-ui.ts leaveBrowse, saveBrowseFileHere, showBrowseEditHint · index.html body.browse-mode.browse-file (#unsaved-copy-indicator, #file-link-indicator) · 2a20cbd5 tree-management.ts isSourcesMenuOffered + vw-file-row (Prameny i v souboru), bottom-sheet.ts showMoreMenuSheet sheet-stats (viewMode && browse), index.html body.view-mode.browse-file .vw-file-row · strings.ts viewMode.exportSwitch, exportHint, localOnly, offToastLocal, saveHere, goOnline, banner, share.welcomeBrowse, welcomeEdit, welcomeView, giftTree.review.appBrowse, viewMode.existingTitle · dirigent:spec/153 K2.1, K2.3 · app:98710e09 -->

<a id="A9.9.4"></a>
### A9.9.4 Wprowadzenie dla obdarowanego

Plik w trybie przeglądania (aplikacja z Prezentu, zapisany HTML z **Otwórz w trybie przeglądania**) przy pierwszym
otwarciu pokazuje w oknie dawnego powitania wprowadzenie: co drzewo oferuje i od czego zacząć.

- **Zawartość:** na górze polecane listy z oprowadzaniem i **Pokaz slajdów**
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)); potem **Co warto zobaczyć**: mapa (drzewo ma miejsca), oś czasu
  (drzewo ma lata), domy (drzewo ma dom z numerem), wachlarz osoby w centrum i przegląd drzewa z największymi rodami,
  każde z **Podgląd ›**, które zamyka wprowadzenie i otwiera widok; **Jak czytać drzewo** z małymi kartami osoby w
  centrum i jej rodziców; **Co tu można** (**Osoba**, **Wyszukiwanie** z **Podgląd ›**, **Zdjęcia i dokumenty**,
  **Dla rodziny**). Pod przyciskami: jak przesuwa się drzewo, że nic się tu nie zmieni przez pomyłkę i gdzie zostaną
  zmiany, z odnośnikiem do pomocy; w pliku z Prezentu także **Strona startowa paczki ›**.
- **Przyciski:** główny **Przeglądaj**. Z imieniem lub wiadomością darczyńcy wprowadzenie ma nagłówek powitania
  (darczyńca, wiadomość) i dodatkowo **Uzupełnię, co wiem** ([A9.9.3](#A9.9.3)). Odpowiedź, nowsza wersja i drzewo,
  które już jest w przeglądarce, mają dalej swoje okna.
- **Raz:** to, że wprowadzenie było widoczne, przeglądarka pamięta dla pliku (według jego eksportu, inaczej według
  adresu); gdy przeglądarka nie pozwala niczego zapisać, wprowadzenie pokazuje się za każdym razem. Odnośnik z
  `#tour=` prowadzi od razu do oprowadzania, z `#play=` do pokazu, bez wprowadzenia, i nie liczy wprowadzenia jako
  obejrzanego ([A11.11.6](A11-lists-of-people.md#A11.11.6)).
- **Ponownie:** menu **Akcje** (⋯) ma w trybie przeglądania wiersz **Wprowadzenie**, z imieniem lub wiadomością
  darczyńcy **Wprowadzenie i wiadomość**; w pliku jako pierwszy wiersz, we własnej aplikacji zaraz pod przełącznikiem
  trybu przeglądania. Jest też w dymku oka, a na telefonie w arkuszu stanu pod **Edytuj** i w arkuszu **Więcej**
  przy **Polecamy obejrzeć**. Ponownie otwarte wprowadzenie ma **Zamknij** i ×, nigdy **Uzupełnię, co wiem**; po
  zamknięciu fokus wraca tam, skąd je otwarto.
- **Telefon:** wprowadzenie na cały ekran, przyciski obok siebie na dole, wiadomość zwinięta do 4 wierszy z **Cała
  wiadomość**; przycisk Wstecz je zamyka. Poziomo dwie kolumny. Na urządzeniu dotykowym cele mają co najmniej 44 px.
- **Granice:** tylko w trybie przeglądania; w edycji wiersza **Wprowadzenie** w menu nie ma.
- **Obsługa:** plik w trybie przeglądania; **Akcje** (⋯) → **Wprowadzenie** / **Wprowadzenie i wiadomość**; na
  telefonie **Więcej**.
- **Obowiązuje od:** aplikacja 3.40.0

<!-- zdroj: app:06caefdd src/browse-start.ts (model: seznamy, mapa jen s místy, časová osa s roky, domy s domem s číslem, vějíř, přehled; viděno podle exportId, jinak adresy, localStorage, jinak sessionStorage, odmítnuto obojí = pokaždé; tourHashScope), src/ui/browse-start-ui.ts (okno uvítání, Prohlížet hlavní, Doplnit, co vím jen s podpisem nebo vzkazem, Zavřít při znovuotevření, nápověda, coverHome jen na file:), src/ui/share-ui.ts (odpověď, novější verze, existující strom beze změny) · app:679f9aac (⋯ Úvod / Úvod a vzkaz jen v režimu prohlížení, v souboru první řádek, ve vlastní aplikaci pod přepínačem; Více, bublina oka, list stavu; Zavřít a ×, fokus zpět; telefon ≤ 640 celá obrazovka, vzkaz 4 řádky, Zpět zavře; na šířku dva sloupce; 44 px) · test browse-start.test.ts, browse-intro-menu.test.ts · strings.ts browseStart.* (secLook, secRead, secCan, show, personTitle, searchTitle, mediaTitle, familyTitle, help, fullMessage, menuIntro, menuIntroMsg, coverHome), share.welcomeBrowse, welcomeEdit · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/1221-app-darek-pruvodce (ZADANI_DEV_uvod-obdarovaneho.md) -->

<a id="A9.9.5"></a>
### A9.9.5 Plik otwarty ponownie: zapisana kopia

Zmiany w prezencie i w pliku HTML zapisują się w kopii drzewa w przeglądarce, sam plik się nie zmienia. Gdy ten sam plik
zostanie otwarty ponownie, okno **To drzewo jest już zapisane w przeglądarce** pyta, z którym drzewem kontynuować.

- **Kiedy okno się pokazuje:** po otwarciu pliku, z którego w tej przeglądarce jest już zapisane drzewo, i po **Edytuj**
  w nim. Plik z odpowiedzią na własne udostępnione drzewo proponuje zamiast tego scalenie.

| Wybór | Co robi | Zapisana kopia |
|---|---|---|
| **Kontynuuj w zapisanej kopii** (główny) | otwiera drzewo ze wszystkimi zmianami | praca toczy się w niej dalej |
| **Obejrzyj drzewo z pliku** | pokazuje drzewo tak, jak zostało wysłane, tylko do odczytu | bez zmian |
| **Zacznij od nowa z pliku…** | zastępuje kopię drzewem z pliku i otwiera je | wcześniej zapisuje się jej kopia zapasowa |

- **Granice:**
  - zdanie „Kopia została zmieniona …” z datą jest w oknie tylko wtedy, gdy kopia ma coś, co zastąpienie by utraciło: inną
    daną, źródło, zdjęcie, plik, listę albo zapisany widok. Gdy czas zmiany nie jest znany, okno mówi „Kopia różni się od
    pliku.”;
  - zmiana cofnięta, samo oglądanie, wyniki kontroli drzewa ani inny zapis tych samych zdjęć się nie liczą. To, czego nie
    da się porównać (zablokowana kopia, która była już zmieniana), aplikacja uznaje raczej za zmienione;
  - **Zacznij od nowa z pliku…** przy zmienionej kopii najpierw pyta (**Zastąp kopię**), niezmienioną zastępuje od razu.
    Kopia zapasowa **Przed importem** powstaje w obu przypadkach, także przy wyłączonych automatycznych kopiach
    zapasowych: **Zarządzanie drzewami**, menu drzewa, **Kopie zapasowe**
    ([S6.5](S6-tree-from-another-program.md#S6.5));
  - zaszyfrowaną kopię przed otwarciem i zastąpieniem najpierw się odblokowuje;
  - dopóki kopia się nie wczyta, plik zostaje tylko do odczytu. Gdy nie da się jej wczytać, plik pozostaje wyświetlony;
  - Esc i × zamykają okno, plik zostaje otwarty do oglądania, a kopia się nie zmienia.
- **Przykład:** Marie Vlková dostała prezent z rodowodem i uzupełniła w nim datę. Przy następnym otwarciu pliku okno mówi
  „Kopia została zmieniona …”; **Kontynuuj w zapisanej kopii** otwiera drzewo z uzupełnioną datą.
- **Obsługa:** tylko w pliku: okno samo po otwarciu albo **Edytuj**.
- **Obowiązuje od:** aplikacja 3.44.0. Do aplikacji 3.43.0 okno nazywało się **Drzewo już istnieje**, wybory **Pokaż
  zapisaną wersję**, **Pokaż wersję z pliku** i **Zaktualizuj pamięć**, a zmianę mogło zgłaszać także wtedy, gdy nic nie
  zmieniono. Plik zapisany starszą aplikacją zachowuje wcześniejsze okno.

<!-- zdroj: app:4078d9b71 src/stored-copy.ts sameStoredCopy, KEPT_BY_THE_APP, comparable · src/data.ts storedCopyChanged, importFromViewMode update (createSnapshot pre-import vždy), getExistingTreeFromExport · src/ui/app-mode.ts showExistingExportDialog, viewStoredVersion, viewEmbeddedVersion, updateStoredVersion, stayWithFile, initViewMode (ne u odpovědi) · app:3cf058f88 src/data.ts switchToStoredVersion, isLeavingFile · index.html #existing-export-modal · strings.ts viewMode.existingTitle, existingMessage, viewStored, viewEmbedded, startAgain, copyEdited, copyDiffers, startAgainConfirm, startAgainOk · dirigent:prace/1230-app-darek-ulozena-kopie -->

<a id="A9.10"></a>
## A9.10 Wyszukiwanie w drzewie

Pole **Szukaj w drzewie…** na pasku narzędzi (na wąskim pasku **Szukaj…**) szuka we wszystkim, co drzewo ma,
i znalezione pokazuje pod polem w grupach według typu. Osoby szuka jak dotąd według imienia i nazwiska
([A4.8](A4-surnames-and-families.md#A4.8)); wybór osoby w oknach dialogowych zostaje **Szukaj osoby…**.

- **Puste pole** pokazuje „Szuka w osobach, opowieściach, notatkach, domach, źródłach…”, wiersz „Kilka słów =
  wszystkie. "Wyrażenie" w cudzysłowie.” i listę osób jak dotąd.
- **Grupy** idą zawsze w tej kolejności; pusta grupa się nie pokazuje:

  | Grupa | Co przeszukuje |
  |---|---|
  | **Osoby** | imiona i nazwiska (także imię i nazwisko po ślubie, inne formy imienia i nazwiska), urodzenie i zgon (data, miejsce, adres), przyczynę zgonu, dom, otwarte pytanie, REFN, zawód, wydarzenia (własny tytuł, data, miejsce, wartość), małżeństwa (data i miejsce), rolę chrzestnego lub świadka przy cudzym wydarzeniu i ludzi przy własnych wydarzeniach; bez osób zastępczych |
  | **Domy** | tytuł, nazwę, numery (także starszy numer połączonego domu) i „miejscowość numer”, jak wyszukiwanie domów ([S10](S10-houses.md)) |
  | **Opowieści** | tytuł i tekst opowieści osoby lub związku |
  | **Notatki** | notatki osoby, wydarzeń (bez zawodów), związku i jego wydarzeń oraz notatkę autora opowieści |
  | **Związki** | miejsce początku i końca, adres, oboje partnerów i wydarzenia związku |
  | **Źródła** | tytuł, archiwum, sygnaturę, folio, link, notatkę, transkrypcję, odczyt, tekst i autora z GEDCOM oraz podpisy wycinków |
  | **Materiały** | tytuł, nazwę pliku i opis; bez usuniętych |
  | **Hipotezy i sprzeczności** | badanie w drzewie: hipotezy (tytuł, notatka, rozstrzygnięcie, tytuły wersji, numer H…), sprzeczności (tytuł, wartości, rozstrzygnięcie, numer X…), przeszukane i czekające |
  | **Miejsca** | nazwy i inne nazwy miejsca, dlaczego, czego brakuje, nieodnalezione miejsca i tytuł źródła |
  | **Linie i listy** | linie badania i listy osób według nazwy |
  | **W badaniach** | rekordy badania przez most ([S4.7](S4-research-from-the-app.md#S4.7)) |

- **Zapytanie:**
  - wielkość liter ani znaki diakrytyczne nie decydują; ß = ss, ł = l, đ = d, ø = o, æ = ae, œ = oe;
  - słowa dzieli spacja, przecinek i średnik; kilka słów = wszystkie muszą być w jednym obiekcie, w dowolnych
    polach;
  - wyrażenie w cudzysłowie ("…", „…”, “…”) musi stać całe w jednym polu; niezamknięty cudzysłów obowiązuje do końca
    zapytania;
  - numer osoby, hipotezy lub sprzeczności znajduje obiekt według numeru i jako tekst: P12 to to samo co P0012
    (tak samo H…, X…);
  - osoby szuka się od pierwszego znaku według [A4.8](A4-surnames-and-families.md#A4.8), domy od trzech znaków.
    Pozostałe typy dopiero, gdy zapytanie ma słowo z co najmniej trzech liter lub cyfr, wyrażenie w cudzysłowie albo
    numer P…, H… lub X…; do tego czasu pod osobami stoi „Pozostałe typy od 3 znaków”.
- **Osoby:** najpierw osoby znalezione według imienia i nazwiska, jak je sortuje
  [A4.8](A4-surnames-and-families.md#A4.8); za nimi dochodzą osoby, które zapytanie znajduje tylko w innych polach,
  z polem i fragmentem. Gdy drzewo można edytować, mają **Edytuj ›**.
- **Kolejność w grupie:** najpierw znalezione według numeru, potem według tego, ile słów zapytania jest w tytule
  (imieniu i nazwisku), potem alfabetycznie.
- **Fragment:** najwyżej 120 znaków tekstu z pola, w którym stoi zapytanie, od początku słowa mniej więcej jedną
  trzecią długości przed trafieniem, „…” tam, gdzie tekst trwa dalej, trafienia wyróżnione.
- **Lista pod polem:**
  - nagłówek grupy „Osoby · 12”; grupa pokazuje 5 osób, z pozostałych typów po 3. **Pokaż wszystkie (n)** otwiera
    panel **Wyniki wyszukiwania** tylko z tym typem ([A9.10.1](#A9.10.1));
  - gdy zapytanie znajduje tylko osoby, lista jest jak dotąd bez grup (cała, po 50 wierszy);
  - stopka **Wszystkie wyniki (n) ›**, gdy lista coś skróciła lub ukryła;
  - „Trwa dalsze wyszukiwanie…”, dopóki przychodzą kolejne grupy; nic: „Nic nie znaleziono dla „Horák młyn””;
  - czytnik ekranu usłyszy 500 ms po zakończeniu wyszukiwania liczbę: „12 osób · łącznie 20”.
- **Typy:** nad listą chipy **Wszystko** i typy, które zapytanie znalazło (gdy zapytanie jest dość długie i coś
  znalazło albo gdy wybór jest włączony).
  - kliknięcie włącza lub wyłącza typ; wyłączenie ostatniego przywraca **Wszystko**. Wybór obowiązuje dla listy
    i panelu, tylko w pamięci;
  - obowiązuje, dopóki wyszukiwanie się nie zamknie: × w polu, Esc w pustym polu, **Anuluj** na telefonie, usunięte
    zapytanie;
  - przy polu jest znaczek „2 typy” z podpowiedzią „Szukane tylko w: …”;
  - gdy wybór ukryje wszystko: „W wybranych typach nic. W pozostałych: 4” i **Szukaj we wszystkich typach**;
  - bez typu Osoby przycisk filtrów jest wyłączony („Filtry dotyczą osób”).
- **Zakres wyszukiwania** ([A4.8.2](A4-surnames-and-families.md#A4.8.2)) zawęża osoby, związki, opowieści, notatki
  i badanie w drzewie do obiektów osób w zakresie; domy, źródła, materiały, miejsca i listy nie. Pusty wynik
  w zakresie mówi, co jest w całym drzewie („W linii prostej nic. W całym drzewie: 3 osoby, 1 notatka.”), ze
  **Szukaj w całym drzewie**.
- **Granice:**
  - szuka się w tym, co ma otwarte drzewo. Kopia (plik HTML, prezent) niesie ochronę osób żyjących już w swoich
    danych: chroniona osoba nie znajdzie się w niej według niczego, co kopia ukryła
    ([S11.2](S11-protecting-living-people.md#S11.2));
  - w kopii tylko do odczytu i w trybie przeglądania ([A9.9](#A9.9)) wyszukiwanie działa, tylko niczego nie edytuje
    ([A9.10.2](#A9.10.2)); grupy **W badaniach** tam nie ma;
  - indeks wyszukiwania buduje się po zmianie danych przy pierwszym wejściu do pola, po 1000 obiektów (na telefonie
    po 500).
- **Obsługa:** pole **Szukaj w drzewie…** na pasku narzędzi; klawisze / i Ctrl+F ([A9.8](#A9.8)); strzałki i Enter
  na liście. Na telefonie wyszukiwanie zamyka **Anuluj**.
- **Obowiązuje od:** aplikacja 3.36.0
- **Od aplikacji 3.44.0:** podczas pisania od razu pokazują się osoby. Pozostałe wyniki, także domy i badanie, pojawiają się pod
  nimi po krótkiej przerwie w pisaniu; kolejna litera je zatrzymuje. Wiersze, które już są na liście, się nie przesuwają.
  Domy szuka się także według zapytania krótszego niż trzy znaki („nr 9”).

<!-- zdroj 3.44.0: app:4a35bce5c, 46be8629b -->
<!-- zdroj: app:cc8fc500 src/fulltext/fulltext-index.ts (hlavička: pole osob, poznámek, svazků; FT_TYPES pořadí; kopie nese ochranu; dávky 1000/500 isPhoneBar) · src/fulltext/fulltext-query.ts parseQuery, ftQueryReady (FT_MIN_WORD 3, fráze, číslo) · src/fulltext/fulltext-fold.ts foldText (ß, ł, đ, ø, æ, œ) · src/fulltext/fulltext-search.ts matchFtDoc (byNumber), sortScored (číslo, titleScore, collator) · src/fulltext/fulltext-snippet.ts FT_SNIPPET_MAX 120 · src/fulltext/fulltext-choice.ts (paměť volby typů, kdy končí) · src/person-picker.ts renderFt (osoby filterAndSort + připojené z rejstříku, domy findHousesByQuery, FT_NARROWED), drawFt (5 osob, 3 ostatní, Zobrazit vše, Všechny výsledky, Hledá se dál, typesNone, min3, nothing, narrowElsewhere) · src/house-search.ts findHousesByQuery (≥ 3 znaky, nejvýš 5) · src/ui/search.ts (placeholderTree, filtersPersonsOnly :276, cancelSearch → setFtTypes(null)) · src/ui/misc.ts:1551, :1589 (Ctrl+F, /) · strings.ts search.placeholderTree, placeholderShort, shortcutAriaTree, fulltextHint, fulltextSyntax, filtersPersonsOnly, search.ft.* (group, groupHead, more, all, pending, edit, allTypes, typesNone, searchAllTypes, typesBadge, typesBadgeTitle, min3, nothing, narrowElsewhere, resultsSummary), searchScope.searchWhole · commity 236607e3, a17c8a01, d6cb45af, e9c93ef5, 8f94709f, 7cf0694d, 083bcddb, a4775428, ae50c9df, 575bc8d5, 62c535c6 · CHANGELOG.cs.md 3.36.0 „Hledání v celém stromu“ · dirigent:spec/165 §1–§6 -->

<a id="A9.10.1"></a>
### A9.10.1 Panel Wyniki wyszukiwania

**Wszystkie wyniki (n) ›** i **Pokaż wszystkie (n)** otwierają panel **Wyniki wyszukiwania** ze wszystkimi
znalezionymi wierszami.

- Panel ma własne pole z zapytaniem, chipy typów (ten sam wybór co na liście) i podtytuł „„Horák młyn” · 14
  wyników”. Wiersze rysują się po 50. Zakres wyszukiwania z paska obowiązuje i tutaj.
- **Wyniki do listy ›** zapisuje znalezione osoby jako listę osób ([A11.5](A11-lists-of-people.md#A11.5)). Nie ma go
  bez znalezionych osób, gdy typ Osoby nie jest wybrany i gdy list nie można zmieniać.
- Otwarcie wyniku zamyka panel ([A9.10.2](#A9.10.2)); zapytanie zostaje.
- **Obsługa:** **Esc**, **×** lub **Zamknij** wracają kursorem do pola na pasku. Na telefonie panel zajmuje cały
  ekran.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-results-ui.ts showFtResults (panelTitle, panelSub, ft-results-query, FT_PANEL_BATCH 50, toolbarScopeIds), :97 ft-results-tolist (search.toList + ›; skryté bez osob, bez typu person, seznamy jen ke čtení), closeFtResults (focus zpět, ne na telefonu) · strings.ts search.ft.panelTitle, panelSub, search.toList, buttons.close · dirigent:spec/165 §3 -->

<a id="A9.10.2"></a>
### A9.10.2 Dokąd prowadzi wynik

Kliknięcie wyniku (lub Enter) otwiera obiekt tam, gdzie stoi tekst. Lista się zamyka, a zapytanie zostaje, więc
można otworzyć kolejny wynik.

| Wynik | Dokąd prowadzi |
|---|---|
| osoba | ustawia osobę w widoku jak dotąd (wiersz Tabeli, mapa, karta w drzewie) |
| osoba, **Edytuj ›** | edytor osoby z polem, w którym stoi tekst, podświetlonym przez około 2,5 s; małżeństwo otwiera panel relacji, wydarzenie edytor wydarzenia |
| opowieść | okno opowieści z wyróżnionym trafieniem |
| notatka | pole notatki w edytorze właściciela; notatka wydarzenia związku edytor wydarzenia, notatka autora opowieści część **Na czym opiera się tekst** |
| związek | edytor wydarzenia związku lub panel relacji |
| źródło | edytor źródła z podświetlonym polem (transkrypcja rozwinięta) |
| materiał | szczegóły z podświetlonym opisem, inaczej przeglądarka obrazu, inaczej właściciel |
| hipoteza, sprzeczność | **Co wie badanie** przy hipotezie lub sprzeczności |
| miejsce | zarządzanie **Miejsca** |
| linia, lista | okno linii; listy osób |

- **Granice:** gdzie drzewa nie można zmieniać (kopia tylko do odczytu, tryb przeglądania, urządzenie tylko do
  odczytu), nic się nie edytuje: dana osoby otwiera stronę osoby z wyróżnionym trafieniem, źródło jego przeglądarkę.
  Wyróżnienie w oknie trwa, dopóki okno jest otwarte.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-reveal.ts (hlavička: osoba fokus / Upravit na poli, vyprávění markFound, poznámka v editoru vlastníka, pramen editor nebo prohlížeč, materiál, výzkum v Co ví výzkum, místo, linie a seznam; kde strom nejde měnit: stránka osoby, prohlížeč pramene; FT_FLASH_MS 2500) · src/ui/search.ts openFtHit · strings.ts search.ft.edit · dirigent:spec/165 §5 -->

<a id="A9.11"></a>
## A9.11 Dodawanie rodzica, partnera, dziecka lub rodzeństwa

Okno **Dodawanie rodzica**, **Dodawanie partnera**, **Dodawanie dziecka** i **Dodawanie rodzeństwa** (z menu osoby,
z karty i z okna **Relacje: {imię}**) zapisuje nową osobę albo łączy osobę, która już jest w drzewie (**Połącz
z istniejącą osobą**).

- **Zamknięcie z wypełnionymi danymi:** ×, **Anuluj** i Esc pytają jak edycja osoby: **Niezapisane zmiany** („Dane
  osoby mają niezapisane zmiany.”) z **Zostań**, **Odrzuć zmiany** i **Dodaj** (przy łączeniu **Połącz**). Liczy się
  imię, nazwisko, data i miejsce urodzenia i zgonu, zaznaczony zgon i przy łączeniu wybrana osoba; wstępnie wypełniona
  płeć i drugi rodzic nie. Esc przy otwartym pytaniu wraca do okna. Bez wypełnionych danych okno zamyka się od razu.
- **Enter** przechodzi do następnego pola: imię, nazwisko, płeć, data i miejsce urodzenia, data i miejsce zgonu.
  W ostatnim widocznym polu dodaje osobę. Klawiatura telefonu ma na klawiszu Enter „dalej”, w ostatnim polu „gotowe”.
- **Płeć:** przełącznik **Mężczyzna** / **Kobieta** / **Nieznana**. Dopóki nikt go nie wybierze, ustawia się według
  imienia, a obok stoi „odgadnięto z imienia” albo „z imienia nie da się odgadnąć” (imię obu płci, imię spoza listy
  imion aplikacji). Decyduje pierwsze słowo imienia. Własny wybór kończy zgadywanie. Zgaduje się tylko przy ręcznym
  wpisywaniu (okna **Dodawanie…**, edycja nowej osoby), nigdy przy imporcie, w badaniu, w Tabeli ani przy zapisanej
  osobie. Pierwsza osoba drzewa ma pod płcią „Płeć pomoże podpowiedzieć partnera i nazwisko po ślubie.”
- **Wstępnie wypełnione nazwisko i miejsce urodzenia** według rodziny, z notatką pod polem, skąd są:

  | Kto | Nazwisko | Miejsce urodzenia |
  |---|---|---|
  | dziecko | ojca, bez niego matki, w formie dla płci dziecka („po ojcu, forma żeńska”) | miejsce ślubu rodziców, w przeciwnym razie miejsce urodzenia najmłodszego z rodzeństwa |
  | ojciec | dziecka („po dziecku”) | – |
  | rodzeństwo | osoby („po rodzeństwie”) | jak przy dziecku |
  | matka, partner | nie wypełnia się; pole to **Nazwisko rodowe** | – |

  × **Usuń podpowiedź** opróżnia pole na stałe; nadpisana wartość nie jest już wypełniana. Samo wstępne wypełnienie
  nie jest niezapisaną zmianą.
- **Połącz z istniejącą osobą** to odnośnik tekstowy w stopce okna.
- **Dodaj i kolejne dziecko** / **Dodaj i kolejne rodzeństwo** (także Ctrl+Enter, na Macu ⌘+Enter): osoba zapisuje się
  jako osobny krok **Cofnij**, a okno zostaje otwarte z nazwiskiem, miejscem i drugim rodzicem; na górze stoi
  „Dodano: …”. Na telefonie główny przycisk jest na górze, pod nim obok siebie **Dodaj i kolejne dziecko**
  (**Dodaj i kolejne rodzeństwo**), odnośnik **Połącz z istniejącą osobą** i **Anuluj**.
- **Bliźnię poprzedniego dziecka** (tylko **Dodawanie dziecka**) przejmuje datę i miejsce urodzenia poprzedniego
  dziecka: dziecka dodanego w tym samym oknie, w przeciwnym razie ostatnio urodzonego dziecka pary z datą urodzenia.
  Wyłączone przywraca to, co było w polach.
- **Dodawanie partnera:** wiersz **Ślub** (**Data ślubu**, **Miejsce ślubu**) zapisuje się do związku. Gdy osoba ma
  małżeństwa bez końca, okno przy najwyżej dwóch pyta: „Poprzednie małżeństwo: {imię} – jak się skończyło?”
  z opcjami **Śmierć** (wybrane wstępnie według daty śmierci partnera; małżeństwo zostaje, a partner zostaje
  oznaczony jako zmarły), **Rozwód** (związek będzie rozwiedziony) i **Nieznane** (nic się nie zmienia);
  „nieobowiązkowe – bez wyboru nic się nie zmienia”. Kolejne takie małżeństwa: „kolejne małżeństwa bez końca
  w Zarządzaj relacjami”. Całe dodanie to jeden krok **Cofnij** („dodanie partnera {imię}”).
- **Miejsca:** miejsce urodzenia i zgonu proponuje miejsca drzewa. Od aplikacji 3.44.0 są w kolejności alfabetycznej.
- **Połącz z istniejącą osobą** wyszukuje imię, które jest już wpisane, a kursor stoi w wyszukiwaniu.
- **Dodawanie dziecka:** podobna osoba, która jest już dzieckiem osoby, jest zgłaszana nad propozycją podobnych osób:
  „{imię (*rok)} jest już dzieckiem tej pary.”, gdy jest dzieckiem także wybranego drugiego rodzica, w przeciwnym
  razie „{imię (*rok)} jest już dzieckiem osoby {rodzic}.” ([A5.6.2](A5-tree-check.md#A5.6.2)).
- **Data** we wszystkich polach daty (edycja osoby, okno Dodawanie…, wydarzenie, związek, źródło) ma jedną podpowiedź:
  „Dokładnie, rok lub szacunkowo: 15.5.1880 · ok. 1880 · przed 1900 · 1880–1885”, w polu jako przykład „15.5.1880 ·
  ok. 1880 · przed 1900 · 1880–1885”. Nieczytelna data się nie zapisuje.
- **Sprawdzenie daty pod polem** (edycja osoby, **Dodawanie…**, kreator **Dodaj rodzinę**, wydarzenia, związek,
  źródło): po przerwie w pisaniu (ok. 0,6 s) albo przy opuszczeniu pola zamiast podpowiedzi stoi, co jest nie tak:
  „31 lutego nie istnieje (luty ma najwyżej 29 dni).”, „Miesiąc 13 nie istnieje.”, „Zapisu nie da się odczytać; można
  np. 15.5.1880, ok. 1880, przed 1900.” **Zapisz** z takim polem nie otwiera okna: ustawia fokus na pierwszym takim
  polu i rozwija zwiniętą część wokół niego. Data ze znakiem zapytania („1926?”, „5.1926?”) zapisuje się jako ok.
  1926, a pod polem stoi „zostanie zapisane jako ok. 1926”; import GEDCOM się nie zmienia. Na telefonie okno z polem
  daty mieści się nad klawiaturą.
- **Pusty formularz** nikogo nie dodaje (**Dodaj**, **Dodaj i kolejne dziecko** ani Ctrl+Enter, na Macu ⌘+Enter): okno
  zostaje otwarte, nad przyciskami stoi „Nie ma czego dodać – najpierw wpisać przynajmniej imię”, a kursor przechodzi
  do imienia. Zdanie znika, gdy tylko coś zostanie wpisane lub wybrane. Wstępnie wypełnione nazwisko i miejsce, które
  zostały po **Dodaj i kolejne dziecko**, ani odgadnięta płeć nie liczą się jako wypełnienie. Wcześniej pusty
  formularz dodawał osobę bez imienia („?”); drugi rodzic „?” w oknie **Dodawanie dziecka** zostaje.
- **Cofnij po dodaniu rodzica (aplikacja nowsza niż 3.41.0):** para, która powstała tylko przez dodanie rodzica, znika
  w tym samym kroku, w którym traci ostatnie dziecko, także przez **Przenieś…**. Zostaje para z własnymi danymi, para
  wprowadzona przez człowieka lub przejęta z importu i para, której dziecko usunięto z drzewa całkowicie. Puste pary
  powstałe wcześniej znajduje kontrola drzewa ([A5.11.3](A5-tree-check.md#A5.11.3)).
- **Zdjęcie i Dodaj i kontynuuj (aplikacja nowsza niż 3.41.0):**
  - kółko w nagłówku okna wybiera zdjęcie nowej osoby od razu, tak samo jak w oknie **Dodaj osobę** ([A9.14](#A9.14));
  - **Dodaj i kontynuuj** dodaje osobę z relacją jako jeden krok **Cofnij** i otwiera okno jej edycji z wydarzeniami,
    źródłami i załącznikami. Po zamknięciu wraca okno, z którego się dodawało, także z niezapisanymi zmianami. Przy
    łączeniu istniejącej osoby nie jest proponowane.
- **Obsługa:** aplikacja: menu osoby, karta, okno **Relacje: {imię}** › **+ Dodaj …**; w oknie **Dodaj i kolejne
  dziecko**, **Bliźnię poprzedniego dziecka**, **Ślub**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:771806f1 src/ui/gender-guess.ts (ruční zadání: Přidat… a nová osoba; ne import, výzkum, Tabulka, uložená osoba), src/given-name-gender.ts guessGender (první slovo), strings.ts guessed, notGuessed, firstGenderHint · b95f438d src/ui/relation-prefill.ts prefillSurname, prefillBirthPlace (sňatek rodičů, nejmladší sourozenec), clearPrefill, fromFather … fromSiblingNamed · 77ba9a6d src/ui/relation-modal.ts addMore (Ctrl/⌘+Enter, vlastní krok undo, Přidáno), twinSource (přidané v dialogu, jinak naposledy narozené dítě páru s datem), MAX_PREV_UNIONS 2, openMarriages, Sňatek ke svazku, undo addPartner · edc722e4 src/ui/date-field-check.ts (600 ms, opuštění pole, Uložit zaměří a rozbalí, 1926? → kolem), strings.ts dates.noSuchDay, noSuchMonth, unreadable, savedAsAbout · dirigent:spec/178 §2, §3, §5, §11 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:315dc241 src/ui/relation-modal.ts (prázdný formulář: nic nepřidá, dialog zůstane; předvyplnění a odhad pohlaví se nepočítají), strings.ts relationModal.nothingToAdd · dirigent:prace/1211-app-drobnosti-338b5 T3 (důsledek: „?“ rodič/partner prázdným formulářem už ne, „?“ druhý rodič u Přidat dítě dál) -->
<!-- zdroj: app:b49b0497 src/ui/relation-modal.ts hasRelationModalChanges (rel-firstname … rel-deathplace, rel-is-deceased, v propojení relationPicker), requestCloseRelationModal (showUnsavedEditorDialog, linkButton / buttons.add), src/ui/misc.ts (Esc: otevřený dotaz → zůstat) · strings.ts personModal.unsavedMessage, relationships.unsavedTitle, unsavedStay, unsavedDiscard · app:b2717260 (Enter a enterkeyhint next/done, nextVisible) · 63ad717d (places-datalist u místa narození a úmrtí) · 471774be src/ui/relation-modal.ts (relationPicker.search napsaného jména), src/ui/duplicate-suggest.ts alreadyChildNotes, strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · 46671b2b strings.ts personModal.dateHint, placeholders.flexDate, personModal.invalidDate · src/ui/context-menu.ts, relationships-panel.ts, renderer.ts addRelation · strings.ts relationModal.addParent, addPartner, addChild, addSibling, linkExisting · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C2, Z2, Z7, Z9, Z12 -->

<a id="A9.12"></a>
## A9.12 Kreator Dodaj rodzinę

Kreator **Dodaj rodzinę** zapisuje wokół jednej osoby naraz rodziców, partnera, rodzeństwo i dzieci. Nazwisko, które
wiersz proponuje, pochodzi z rodu osoby.

- **Nazwisko, dopóki nikt go nie wpisze:**
  - **Matka** i **Partner** nie mają nazwiska wypełnionego z góry; przy matce i przy partnerce w pustym polu stoi
    **Nazwisko rodowe**;
  - **Ojciec** i **Rodzeństwo** mają nazwisko rodu: nazwisko osoby, u kobiety jego męską formę według reguł drzewa
    (Horáková → Horák, [A4.5](A4-surnames-and-families.md#A4.5));
  - **Dziecko** ma nazwisko ojca: mężczyzny pary (osoba albo partner z wypełnionym nazwiskiem), w przeciwnym razie
    rodu;
  - kobieta dostaje formę żeńską według reguł drzewa (Horák → Horáková); drzewo bez form żeńskich zostawia nazwisko
    bez zmian;
  - zmiana płci w wierszu przelicza formę; wpisanego nazwiska się już nie nadpisuje.
- **Przykład w polach roku:** „Ur., np. ok. 1950”, przy partnerze „Ślub, np. 1975”.
- **Enter** przechodzi do następnego pola; w ostatnim polu dodaje rodzinę.
- **Płeć** to wąski przełącznik **M** / **K** / **?** (całe słowo w dymku i dla czytnika ekranu). U rodzeństwa,
  dziecka i partnera nieznanej płci zgaduje się ją według imienia jak w [A9.11](#A9.11); pod wierszem stoi „płeć
  odgadnięta z imienia”, ewentualnie „ · żeńska forma nazwiska”.
- **Miejsce urodzenia rodzeństwa** i **Miejsce urodzenia dzieci:** jedno pole dla całego nowego rodzeństwa i jedno
  dla wszystkich nowych dzieci, wstępnie wypełnione miejscem urodzenia osoby („jak u osoby {imię}”, × **Usuń
  podpowiedź**); zapisuje się każdej nowej osobie.
- **Skąd nazwisko:** raz pod częścią z osobą: „Nazwiska jak u osoby Josef Horák (kobiety w formie żeńskiej); matka
  i partnerka z nazwiskiem rodowym.” Każde proponowane nazwisko mówi w dymku, czyje jest.
- **Telefon i tablet:** przełącznik płci wypełnia lewą kolumnę, a × wiersza stoi obok jego nagłówka.
- **Obsługa:** aplikacja: **Dodaj rodzinę…** (menu osoby, przycisk na pasku narzędzi).
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:ec41f1f7 src/ui/family-wizard.ts (segment M/Ž/?, guessGender u sourozence, dítěte a partnera neznámého pohlaví, genderGuessed, feminineSurname, placeSiblings, placeChildren s fromPerson a ×, surnameNote, Enter v posledním poli přidá) · strings.ts familyWizard.genderShort, genderGuessed, feminineSurname, placeSiblings, placeChildren, fromPerson, surnameNote · dirigent:spec/178 §2, §4 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:8b537def src/ui/family-wizard.ts wizardFamilySurname (masculineFormIn), wizardSurnameFor (mother, partner ''; child: muž páru), refreshWizardSurnames (birthSurname u matky a partnerky, autoLast, existingId), feminineFormIn · strings.ts familyWizard.birthSurname, roles · 46671b2b strings.ts familyWizard.year, weddingYear · b2717260 src/ui/family-wizard.ts (Enter → další pole, v posledním blur) · strings.ts familyWizard.menu, title, save · dirigent:prace/1210-app-ux-opravy C7, Z7, Z9 -->

<a id="A9.13"></a>
## A9.13 Edycja osoby, relacje i Cofnij

Co edycja osoby i okno **Relacje: {imię}** mówią, zanim coś się zmieni, i jak historia zmian nazywa osoby.

- **Płeć u osoby z partnerem:** zmiana mężczyzna ↔ kobieta w edycji osoby pokazuje przed zapisem „{imię} ma partnera:
  wraz z płcią zmienią się też nazwy relacji (mąż ↔ żona, ojciec ↔ matka).” (więcej partnerów: „ma partnerów (N)”).
- **Miejsce zamieszkania:** pod polem **Miejsce zamieszkania** jest link **+ dom, od kiedy**: otwiera ostatnie
  wydarzenie zamieszkania, w którym zapisuje się dom i datę; bez niego nowe wydarzenie zamieszkania z miejscem z pola.
  U niezapisanej i zablokowanej osoby linku nie ma.
- **Wyznanie:** pole wydarzenia **Wyznanie** proponuje wartości drzewa (najczęstsze pierwsze) i typowe
  (rzymskokatolickie, ewangelicko-augsburskie, ewangelicko-reformowane, greckokatolickie, prawosławne, mojżeszowe),
  najwyżej 8, zawężone tym, co jest wpisane.
- **Pole Wyznanie w edycji osoby** obok zawodu i miejsca zamieszkania zapisuje jedno wydarzenie wyznania (pierwsze
  w czasie); kolejne wydarzenia wyznania podaje pod polem („i jeszcze 2 w wydarzeniach”). Proponuje te same wartości.
  Podpowiedź części: „Zapisuje się jako wydarzenia zawodu, miejsca zamieszkania i wyznania; rzemiosło widać na karcie
  przy szczegółowej gęstości.”
- **Typ wydarzenia** wybiera się z listy z polem **Szukaj typu zdarzenia…**: typ znajduje jego nazwa i słowa jego
  rodzaju we wszystkich językach aplikacji („náboženství”, „faith”, „Konfession”, „wyznanie” znajdą wyznanie);
  słowo, które pasowało, stoi przygaszone obok. Brak: „Żaden typ zdarzenia nie pasuje”. Na ekranie dotykowym zostaje
  wybór systemowy.
- **Przenieś…** (rodzic dziecka) układa kandydatów w grupy: **Partnerzy drugiego rodzica** (partnerzy rodzica, który
  zostaje, ze ślubem „∞ Josef Horák 1886”), **Odpowiedni wiek** (urodzenie 15 do 50 lat przed dzieckiem),
  **Pozostali**, a na końcu przygaszone urodzenie po dziecku. Bez roku urodzenia dziecka wyróżniają się tylko
  partnerzy drugiego rodzica.
- **Przenieś do innej pary…** (w nagłówku **Rodzice** okna relacji) przenosi dziecko do obu osób innej pary: na górze
  „{dziecko} – teraz przy parze {a} + {b}.”, **Wyszukiwanie pary**, **W pobliżu** (inne związki rodziców, związki
  ich rodzeństwa i dziadków), **Pozostałe pary** (według roku ślubu), przy parze „∞ 1886 · 3 dzieci”. Nie proponuje
  pary z samym dzieckiem ani jego potomkiem, z zastępczym „?” ani z zablokowaną osobą. Bez pary „W drzewie nie ma
  innej pary.” **Przenieś** to jeden krok **Cofnij** („przeniesienie {dziecko} od {para} do {para}”), a okno mówi
  „{dziecko}: przeniesienie od pary X do pary Y.”
- **Źródła i załączniki:** źródła całej osoby są w części „Inne źródła dotyczące osoby (poza pojedynczymi danymi)”.
  Pusta część mówi, ile cytatów jest przy danych: „Źródła urodzenia, zgonu i zdarzeń są wyżej, przy tych danych (N).”
- **Zdjęcia i notatki:** podsumowanie zwiniętej części liczy zdjęcie zaraz po wyborze i usunięciu, jeszcze przed
  zapisem.
- **Usunięcie partnera z dziećmi:** dzieci pary zostają przy obojgu rodzicach, a okno mówi to nad przyciskami:
  „Dziecko pary zostaje przy obojgu rodzicach.” / „Dzieci pary (N) zostają przy obojgu rodzicach.” Przy związku ze
  zdjęciem stoi to już w potwierdzeniu. Zablokowana osoba dostaje komunikat w tym samym miejscu.
- **Cofnij i historia zmian** nazywają osobę z rokiem urodzenia słowami jak w tekście: „(* przed 1930)”, „(* ok.
  1957)”, „(*1925–1928)”, okres „od 1871 do 1882”; nie zapisanymi znakami „<1930” czy „1925..1928”. Krok
  **Przenieś…** nazywa całe przepięcie: „przepięcie {dziecko} od {rodzic} do {rodzic}”.
- **Obsługa:** aplikacja: **Edytuj…** (edycja osoby: **Wyznanie**, typ wydarzenia); **Zarządzaj relacjami** (okno
  **Relacje: {imię}**: **Usuń**, **Przenieś…**, **Przenieś do innej pary…**); **Cofnij** (Ctrl/Cmd+Z), **Historia
  zmian**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:1013bcd3 src/ui/person-modal.ts pole Vyznání (religionField, religionMore, originHint), výběr typu události s hledáním (typeSearch, keywords všech jazyků, typeSearchNone; dotyk nativní výběr) · af949e72 src/relink-candidates.ts reassignGrouping (FIT_AGE_MIN 15, FIT_AGE_MAX 50, bornAfter), moveCouples (barred potomci, „?“, zamčení; near: svazky rodičů, sourozenců rodičů, prarodičů; other podle roku), src/data.ts přesun k páru, src/person-picker.ts skupiny · strings.ts relationships.reassignGroups, moveToPair, movePair.*, undo.moveToCouple · dirigent:spec/178 §9, §15 · dirigent:prace/1211-app-178-p3 -->
<!-- zdroj: app:d5a08279, f263f5f9 src/ui/person-modal.ts updateGenderChangeNote (uložená osoba, partneři bez „?“, muž ↔ žena), src/ui/relationships-panel.ts (unionChildrenStay: s fotkou v potvrzení, jinak setRelationshipsNote; removeLocked) · strings.ts personModal.genderChangeNote, relationships.unionChildrenStay, removeLocked · app:092a3005 src/ui/person-modal.ts openResidenceEvent (latestQuickEvent, showAddEventModal s místem; skryté u nové a zamčené), src/ui/person-events.ts renderEventValueOffer (religion, max 8) · strings.ts personModal.residenceMore, events.religionCommon, valueOffer · app:c33a5a9f src/ui/sources.ts (emptyFactsAbove), src/ui/person-modal.ts updatePhotoNotesSummary · strings.ts sources.personOtherTitle, emptyFactsAbove, personModal.sectionSources, sectionPhotoNotes · app:2e1924eb src/dates.ts readableYear, src/data.ts auditPersonName · 61b8b339 src/data.ts reassignParentChild, strings.ts undo.reassignParent · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy O4, Z15, P4, Z9 -->

<a id="A9.14"></a>
## A9.14 Nowo dodana osoba jest pokazana

Osoba, która właśnie przybyła, pokazuje się w drzewie; osoby można otworzyć z klawiatury i z wyszukiwania.

- **Po dodaniu** (okna **Dodawanie…**, kreator **Dodaj rodzinę**, nowa osoba z edycji osoby, zamknięcie **Dodaj
  i kolejne** z ostatnią dodaną osobą) karta nowej osoby na dwie sekundy się rozświetla. Gdy jest poza ekranem, widok
  przesuwa się do niej. Dziadek lub babcia za ustawioną głębokością przodków zwiększa głębokość o jeden. Osoba bez
  krewnych staje się osobą w centrum. Przy ograniczonym ruchu karta się nie rozświetla.
- **Pokaż:** powiadomienie z **Cofnij** po dodaniu ma przed nim **Pokaż**: widok ponownie pokazuje dodane osoby.
- **+ Rodzina:** karta osoby bez rodziców, partnera i dzieci ma na dolnej krawędzi **+ Rodzina**, które otwiera
  kreator **Dodaj rodzinę** ([A9.12](#A9.12)). Na telefonie ma 28 px wysokości i przyjmuje stuknięcie na obszarze
  44 × 44 px.
- **Klawiatura na karcie:** Enter otwiera edycję osoby; spacja, klawisz menu i Shift+F10 menu osoby. W trybie
  przeglądania i w kopii tylko do odczytu Enter otwiera menu. Dymek karty kończy się „Kliknięcie otwiera menu · Enter
  edytuje”.
- **Wyszukiwanie:** każdy wiersz osoby w wynikach **Szukaj w drzewie…** ma ołówek „Edytuj {imię}” (zawsze widoczny; na
  ekranie dotykowym i telefonie 44 px), który od razu otwiera edycję osoby; Shift+Enter na podświetlonym wierszu robi
  to samo ([A9.10](#A9.10)).
- **Nowa osoba za jednym razem (aplikacja nowsza niż 3.41.0):** okno **Dodaj osobę** przyjmuje wszystko naraz:
  - **zdjęcie** można wybrać od razu, także przed imieniem: kliknięciem kółka w nagłówku, przeciągnięciem na nie
    obrazu albo wklejeniem ze schowka, gdy kółko jest zaznaczone;
  - **Zapisz i kontynuuj** (Ctrl+Enter, na Macu ⌘+Enter) zapisuje osobę jako jeden krok **Cofnij**, a to samo okno
    przechodzi do jej edycji: wydarzenia, źródła, załączniki i relacje;
  - **Cofnij** w nagłówku usuwa zapisaną osobę i przywraca wypełniony formularz razem ze zdjęciem, dopóki jej dodanie
    jest ostatnią zmianą;
  - zamknięcie przed zapisaniem pyta, bo odrzuca cały formularz razem ze zdjęciem; po zapisaniu odrzuca tylko zmiany
    od zapisania.
- **Obsługa:** aplikacja: karta, **Pokaż** w powiadomieniu, **+ Rodzina**, ołówek w wynikach wyszukiwania.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:a6e3576e src/ui/reveal.ts (rozsvícení 2 s, posun pohledu, hloubka předků +1, osoba sama fokus, prefers-reduced-motion), undo pill Ukázat (strings.ts undo.show) · e63f16f7, e5b77638 src/renderer.ts klávesy karty, + Rodina (addFamily, 28 px, 44 × 44 px), tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (edit, editTitle, Shift+Enter) · e2e/reveal-new-person.spec.ts · dirigent:spec/178 §12 · dirigent:prace/1211-app-178-p3 -->
