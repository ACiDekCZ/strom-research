<a id="S1"></a>
# S1 Połączenie aplikacji i badania

Jak aplikacja Strom łączy się z badaniem na tym samym komputerze, jakie rodzaje drzew z tego powstają i co się dzieje,
gdy połączenie nie działa. Opisuje aplikację Strom 3.21.2 (i badanie 1.25.2). Zmiany z nowszej wersji mają przy sobie jej numer. Co dzieje się ze zmianami po połączeniu, opisuje [S2](S2-edits-from-the-app.md), telefon i inne urządzenia
[S5](S5-phone.md).

<a id="S1.1"></a>
## S1.1 Most badania działa tylko na tym komputerze

Aplikacja rozmawia z badaniem przez most: mały serwer, który badanie uruchamia na tym komputerze. Most nasłuchuje
tylko na adresie `127.0.0.1`, na losowym porcie, a każdy jego adres niesie tajny klucz. Dane drzewa nie idą przez most
nigdzie indziej.

- **Granice:**
  - Most przyjmuje zapytanie tylko ze strony aplikacji Strom na stromapp.info lub z adresu lokalnego. Jeśli jego
    klucz przyjdzie z obcej strony, badanie od razu wymienia klucz, a to zapytanie nie dostaje odpowiedzi.
  - Most działa, dopóki człowiek go nie wyłączy (`strom live stop`, w aplikacji przełącznik **Badanie włączone**,
    [S1.9](#S1.9)), albo do wyłączenia komputera. Sam kończy się po bezczynności
    (`live.idleMinutes`, w aplikacji **Po 2 godzinach bez pracy**; od badania 1.40.0 domyślnie, do 1.39.0 tylko gdy
    człowiek tak wybrał): gdy przez ten czas nikt o nic go nie pyta i nikt
    przy tym nie pracuje w drzewie. Regularne zapytanie aplikacji o stan nie utrzymuje mostu przy życiu.
  - Most kończy się sam także wtedy, gdy jego badanie zniknie z folderu i brakuje go też przy następnej kontroli co
    najmniej 10 s później. Dysk niedostępny tylko przez chwilę mostu nie kończy. Drugi most tego samego badania,
    uruchomiony obok działającego, od razu się kończy.
  - Gdy most uruchomi się ponownie sam (aktualizacja, bezczynność, awaria), zachowuje adres: ten sam port, jeśli jest
    wolny, i ten sam klucz. Aplikacja łączy się wtedy bez nowego linku.
  - `strom live stop` porzuca klucz: aplikację połączy wtedy ponownie dopiero `strom app`. Jeśli port zajmuje inny
    program, most bierze inny port, a aplikacja potrzebuje nowego linku.
  - Zapis most odrzuca, gdy drzewo jest zapieczętowane na innym komputerze, gdy pliki drzewa w folderze w chmurze nie
    są jeszcze pobrane i gdy dysk jest pełny. Zmiany czekają wtedy w aplikacji ([S2](S2-edits-from-the-app.md)).
- **Obsługa:** terminal: `strom live` (czy most działa?), `strom live start`, `strom live stop` (`--forget` zapomina
  też port), `strom config set live.idleMinutes <minuty>` (0: nigdy sam; domyślnie od badania 1.40.0 120, do 1.39.0 0). Zapis przebiegu jest w folderze
  badania w `.strom/live.log`.
- **Obowiązuje od:** badanie 1.0.0. Ten sam adres po ponownym uruchomieniu od 1.8.0, `live.idleMinutes` od 1.25.0.
- **Od badania 1.29.0:** most nie kończy się już sam po bezczynności (domyślne `live.idleMinutes` 0); wcześniej
  kończył się sam po dwóch godzinach. Wartość zapisana przez człowieka zostaje.
- **Od badania 1.30.0:** most, którego badanie zniknęło, kończy się dopiero po drugiej kontroli co najmniej 10 s
  później (wcześniej od razu); drugi most tego samego badania od razu się kończy.
- **Od badania 1.31.0:** także po aktualizacji zostaje przy badaniu jeden most. Most działający obok mostu badania
  (tego, który wskazuje `.strom/live.json`) kończy się sam przy najbliższej kontroli (co 10 s). Most, któremu
  aktualizacja usunęła strom, z którego działa, też się kończy i zapisuje to w `.strom/live.log`. Nowy most, który się
  kończy, bo badanie trzyma inny most, kończy też most, który go uruchomił do przekazania, chyba że to most badania.
  Przekazanie mostu nowszemu strom jest szybsze: stary most odpowiada, podczas gdy nowy strom jest sprawdzany.
- **Od badania 1.40.0:**
  - most bez zapisanej wartości `live.idleMinutes` znów kończy się sam po 2 godzinach bez pracy (domyślnie 120).
    Zapisana wartość obowiązuje dalej, także 0 (nigdy sam);
  - most w spoczynku prawie nie obciąża komputera: na zapytanie aplikacji o stan odpowiada z gotowego, dopóki nie
    przyjdzie commit albo nie zmieni się obserwowany plik badania; git pyta tylko po zmianie plików gałęzi i raz na
    30 s. Raz na 10 minut zapisuje do `.strom/live.log` wiersz z kosztem (udział procesora, ile razy liczył stan);
  - zadanie zapisane chwilę po commicie jest w kolejce aplikacji już przy następnym zapytaniu (wcześniej dopiero po
    następnym commicie), a decyzje człowieka o wynikach kontroli drzewa pokazują się w aplikacji od razu.
- **Od aplikacji 3.35.0:** gdy wszystkie okna aplikacji są ukryte dłużej niż 5 minut, połączenie z mostem odpoczywa
  ([S1.4](#S1.4)).

<!-- zdroj: research:src/core/live.ts (v1.25.2) header :1-80, token crypto.randomBytes :1702, leaked :1809, :1995, LIVE_IDLE_MS / live.idleMinutes :1705, config.ts DEFAULT_LIVE_IDLE_MINUTES = 0 (od 1.29.0; 1.40.0: 120), live-last.json :518, seal.foreign / tree.not-downloaded / disk.full · src/commands/start.ts live · src/core/config.ts live.idleMinutes · research:94d75934 src/core/live.ts GONE_MS 10_000 (researchGone: dvě kontroly aspoň 10 s od sebe), otherBridge (most téhož stromu už běží → konec) · CHANGELOG.cs.md 1.30.0 · research:0c6f2205 src/core/live.ts OWNER_MS 10_000 (most mimo live.json skončí), kód stromu smazaný aktualizací (dvě kontroly GONE_MS, live.log), EXIT.locked → konec mostu, který spustil předání (STROM_LIVE_REPLACES), kromě mostu z live.json · 0239e6c3 předání: starý most odpovídá během ověření nového · CHANGELOG.cs.md 1.31.0 -->
<!-- zdroj: 1.40.0: research:1.40.0 src/core/config.ts DEFAULT_LIVE_IDLE_MINUTES 120, live.idleMinutes (uložená hodnota i 0 platí) · src/core/headwatch.ts (git po změně souborů větve, pojistka 30 s) · src/core/live.ts /status z hotového do commitu nebo změny sledovaného souboru (statusWatch: .strom/reads, quality/, quality/audit.json…), řádek ceny v live.log po 10 min · K063 N1 (razítka složek záznamů ke commitu), N2 (quality/audit.json) · CHANGELOG.cs.md 1.40.0 „Aplikace Strom a zařízení“ · research:2b4d34a7 (N1, N2) · dirigent:prace/1202-vyzkum-k063-live-klid -->

<a id="S1.2"></a>
## S1.2 Badanie otwiera się w aplikacji linkiem z terminala

Badanie otwiera się w aplikacji poleceniem `strom app`. Badanie uruchamia most i otwiera w przeglądarce aplikację
z linkiem do swojego drzewa. Za pierwszym razem w aplikacji powstaje nowe drzewo, następnym razem aktualizuje się to
samo.

- **Granice:**
  - Jeśli w drzewie pracuje agent (albo z opcją `--live`), aplikacja od razu śledzi drzewo na żywo ([S1.4](#S1.4)).
    W przeciwnym razie wczytuje drzewo jeden raz.
  - Aplikacja przyjmuje tylko link do `127.0.0.1` lub `localhost`. Inny link ignoruje z komunikatem „Link wskazywał
    na plik, którego nie ma na tym komputerze, dlatego został zignorowany.”
  - Drzewo z badania już jest w aplikacji i od ostatniego wczytania nie zmieniło się w aplikacji: aktualizuje się.
    Zmieniło się: aplikacja pyta, czy je **Zaktualizuj**, czy **Otwórz jako kopię**. Przed aktualizacją zapisuje się
    kopia zapasowa. **Otwórz jako kopię** robi z badania nowe drzewo, które przyjmuje dalsze aktualizacje; drzewo
    ze zmianami zostaje, jakie jest, od aplikacji 3.32.0 jako kopia bez badania ([S1.10](#S1.10)).
  - Safari nie pozwala stronie internetowej łączyć się z programem na tym komputerze. `strom app` dlatego nigdy nie
    otwiera Safari. Bez odpowiedniej przeglądarki plik przejmuje zainstalowana aplikacja albo można przeciągnąć do
    okna aplikacji plik `output/tree-strom.ged` z folderu badania.
  - Chrome i Edge za pierwszym razem pytają o zezwolenie na dostęp do urządzeń w sieci lokalnej. Bez niego aplikacja
    nie dotrze do badania ([S1.5](#S1.5)).
- **Obsługa:** terminal: `strom app`, `strom app --live`. Aplikacja: **Badanie → Więcej → Badanie dla tego
  drzewa…**
- **Obowiązuje od:** aplikacja 3.0.0, badanie 1.0.0
- **Od badania 1.30.0:** na macOS badanie przekazuje adres dla aplikacji zainstalowanej z przeglądarki opartej na
  Chromium (Chrome, Edge…) przeglądarce, która już działa, tak jak przekazałoby go jej własne drugie uruchomienie. Nie
  uruchamia się żaden inny program, a w Docku nie przybywa ikona przeglądarki. Gdy przeglądarka nie działa lub nie
  odpowie w ciągu 5 s, badanie uruchomi ją jak dotąd.

<!-- zdroj: research:a4a2f6c0 src/core/chromium.ts openWebApp (darwin: handToRunning SingletonSocket, jinak launch), handToRunning (ACK, timeout 5000), singletonMessage · dirigent:prace/1109-vyzkum-dock-chrome/karta.md Výsledek (živě Chrome, Edge, Canary) · research:src/commands/start.ts (v1.25.2) app, liveAppUrl / importAppUrl, Safari · app:src/research-link.ts:584 parseLoopbackUrl, :747 decideResearchOpen · src/ui/research-ui.ts:1088 initExternalOpen, :1350 importResearchFromUrl · src/local-network.ts · strings.ts research.notLocal, research.editedMessage, research.safariBlocked -->

<a id="S1.2.1"></a>
### S1.2.1 Linki, które aplikacja przyjmuje

| Link | Co zrobi aplikacja |
|---|---|
| `?live=` | otworzy drzewo i śledzi je na żywo |
| `?import-url=` | wczyta drzewo z mostu jeden raz |
| `?send=` | wyśle zmiany na adres, który podało badanie uruchomione z aplikacji do wysłania |
| `?research=install` | otworzy instalację badania (link wysłany z telefonu) |
| `?tree=…&research=…&person=…` | otworzy drzewo badania na podanej osobie |
| `?tree=…&research=…&show=waiting` | otworzy **Czeka na załatwienie** badania drzewa (przy śledzeniu w **Przeglądzie badania**) |
| `?tree=…&research=…&show=waiting&task=T…` | to samo dla jednego zadania: jego pozycja otworzy się ze szczegółami ([S4.4](S4-research-from-the-app.md#S4.4)) |

Parametry aplikacja po przetworzeniu usuwa z adresu. Po odświeżeniu strony w trakcie śledzenia śledzenie wznawia się
po cichu.

- **Od aplikacji 3.39.0:** odnośnik z `&task=T…` otworzy pozycję zadania ze szczegółami i przewinie ją w pole
  widzenia: w **Przeglądzie badania**, gdzie przegląd potrafi ją pokazać (śledzenie, otwarty przegląd, odpowiadający
  most), inaczej w panelu z wyróżnioną pozycją. Zadanie, które już nie czeka: „Zadanie T… już nie czeka na
  załatwienie.” i sekcja otworzy się jak bez `task`. Numer innej postaci aplikacja pomija. `show=waiting` działa od
  aplikacji 3.21.0.

<!-- zdroj: app:src/ui/research-ui.ts initExternalOpen :1088, rememberedLiveBridge · src/deep-link.ts · src/research-install.ts -->
<!-- zdroj: app:e8d812de src/deep-link.ts (show=waiting, v3.21.0) · app:4d689f7c src/deep-link.ts DEEP_LINK_PARAMS task, parseDeepLink (researchTaskRef, jiný tvar vynechán), src/ui/research-follow-ui.ts openDeepLinkTask (waitingItemReach answered → taskNotWaiting; sledovaný nebo overviewDrawsResearch → showOverviewWaitingItem, jinak showPersonWaiting) · strings.ts deepLink.taskNotWaiting -->

<a id="S1.3"></a>
## S1.3 Rodzaje drzew w aplikacji

Drzewo w aplikacji jest albo własne, albo należy do badania na tym komputerze. Drzewo z badania niesie w pliku numer
badania i wersję, z której powstało. Dzięki temu aplikacja wie, dokąd je odesłać.

| Rodzaj | W przełączniku drzew | Co to jest |
|---|---|---|
| Własne drzewo | bez oznaczenia | drzewo tylko w aplikacji, bez badania |
| Badanie | **Badanie** | drzewo, w którym pracuje agent badania |
| Archiwum Strom | **Archiwum** | drzewo, które badanie trzyma ze źródłami na dysku, bez agenta |
| Badanie czeka na agenta | **Archiwum** | badanie, które jeszcze nie ma agenta; aplikacja traktuje je jak archiwum |
| Kopia | bez oznaczenia | kopia drzewa z badania (**Otwórz jako kopię**, kopia całego drzewa, drugi import); z badania się nie aktualizuje, a od aplikacji 3.32.0 jest bez badania ([S1.10](#S1.10)) |

- **Granice:** czy drzewo jest badaniem, czy archiwum, rozstrzyga badanie, nie aplikacja. Przełączyć można tylko
  w badaniu.
- **Obsługa:** aplikacja: przełącznik drzew. Terminal: menu badania.
- **Obowiązuje od:** aplikacja 3.12.0 (nazwa Archiwum Strom), oznaczenia w przełączniku od 3.16.0

<!-- zdroj: app:src/research-link.ts _STROM_TREE, _STROM_HEAD · src/types.ts:1695 ResearchLink (copy, mode) · src/research-others.ts researchAgentless · src/ui/research-sync-ui.ts researchKindOf :654, researchAgentAway · strings.ts treeSwitcher.kindArchive, kindResearch · spec 002 · CHANGELOG.cs.md 3.12.0, 3.16.0 -->

<a id="S1.3.1"></a>
### S1.3.1 Drzewo przykładowe

Drzewo przykładowe służy do wypróbowania aplikacji. Nigdy nie zostaje połączone z badaniem i nic z niego nie jest
wysyłane do badania.

- **Badanie przodków** w drzewie przykładowym niczego nie ustawia i mówi: „Drzewo przykładowe służy do wypróbowania
  aplikacji i nigdy nie zostaje połączone z badaniem. Badanie zaczyna się od prawdziwego drzewa rodzinnego.”
- Otwarcie drzewa przykładowego kończy śledzenie otwartego badania tak samo jak przełączenie na inne drzewo
  ([S1.4](#S1.4)).
- **Granice:** drzewo przykładowe ze starszej wersji aplikacji aplikacja rozpoznaje po zawartości i przy otwarciu
  lub imporcie je oznacza. Przykład, który już jest połączony z badaniem, nie zostaje oznaczony i zostaje
  połączony.
- **Obsługa:** aplikacja: **Wypróbuj drzewo przykładowe**
- **Obowiązuje od:** aplikacja 3.29.0
- **Od aplikacji 3.33.0:** wybór nazywa się **Wypróbuj mały przykład** (**Nowe drzewo** i link przy pustym drzewie),
  a drzewo ma etykietę **Przykład**. Przykład z badaniami ze strony albo z pliku to inne drzewo
  ([S9](S9-trying-the-sample.md)).

<!-- zdroj: app:bbcc2b17 src/types.ts TreeMetadata.demo · src/demo-sample.ts (starší ukázka podle obsahu; propojená se neoznačí) · src/tree-manager.ts, src/ui/import-export.ts (označení při otevření a importu) · src/ui/research-promo-ui.ts showResearchInfoDialog (demo → demo.noResearch, nic se nenastaví) · src/ui/research-adopt-ui.ts (nikdy ukázka) · src/ui/research-follow-ui.ts researchFollowBeforeSwitch(null) · strings.ts demo.tryDemo, demo.noResearch, research.menuItem · 3.33.0: index.html demo.tryDemoSmall, src/tree-row.ts treeSampleKind (demo) · CHANGELOG.cs.md 3.29.0 „Přepnutí stromu“ · prace/1115-app-prepnuti-stromu -->

<a id="S1.4"></a>
## S1.4 Śledzenie na żywo

Przy śledzeniu na żywo zmiany z badania przychodzą do aplikacji same. Śledzone drzewo jest w tym czasie tylko do
odczytu, aby zmiana w aplikacji nie spotkała się z pracą agenta.

- **Granice:**
  - Na żywo śledzi się zawsze tylko jedno drzewo. Śledzenie innego drzewa kończy poprzednie.
  - Przełączenie na drzewo, w którym pracuje agent, zaczyna je śledzić bez pytania. Niewysłane zmiany otwartego
    drzewa wysyłają się wcześniej.
  - Śledzenie kończy się, gdy agent przestaje pracować albo gdy badanie staje się archiwum. Drzewo można wtedy znów
    edytować.
  - Gdy automatyczne śledzenie się nie uda, aplikacja milczy, a drzewo zostaje takie, jakie było.
- **Obsługa:** aplikacja: **Śledź na żywo** · terminal: `strom app --live`
- **Obowiązuje od:** aplikacja 3.0.0; przełączenie na drzewo z agentem od 3.13.1
- **Od aplikacji 3.26.0 z badaniem 1.30.0:**
  - badanie ma drzewo dla aplikacji zbudowane dla każdego stanu i zachowuje je także po ponownym uruchomieniu mostu;
  - aplikacja od razu pokazuje drzewo w ostatnio zbudowanej postaci. Gdy badanie w międzyczasie poszło dalej, panel
    badania pokazuje „Przygotowywanie nowszej wersji…”, a nowsza wersja sama zastępuje drzewo, gdy tylko jest gotowa;
  - gdy badanie od ostatniego wczytania się nie zmieniło, a drzewo w aplikacji jest wciąż dokładnie tym wczytanym,
    aplikacja nie pobiera go ani nie wczytuje ponownie;
  - podczas śledzenia badanie ogłasza zmianę, gdy jej drzewo jest gotowe.
- **Od aplikacji 3.33.0:** drzewo w trybie przeglądania jest śledzone dalej i rysuje się na nowo; panel badania się
  nie pokazuje ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Od aplikacji 3.35.0 (połączenie odpoczywa):**
  - gdy główne okno aplikacji i wszystkie jej inne okna (Przegląd badania, sekcje przeglądu, widoki w oknie) nie są
    widoczne dłużej niż 5 minut, aplikacja zamyka połączenie z mostem i nie łączy się ponownie. Śledzenie trwa przy
    tym dalej, a panel nic nie mówi. 5 minut liczy się od chwili, gdy ostatnio było widać którekolwiek okno; zamknięte
    okno liczy się do chwili zamknięcia;
  - gdy tylko któreś okno znów jest widoczne, połączenie od razu wraca, a aplikacja uzupełnia, co się w międzyczasie
    stało (nowy stan drzewa, kto pracuje, dziennik);
  - krótsze ukrycie niczego nie zmienia. Dotyczy tylko mostu na tym komputerze; połączenie przez urządzenie
    ([S5](S5-phone.md)) bez zmian.
- **Od aplikacji 3.38.0 (badanie 1.43.0):** wczytanie wersji z badania czeka, dopóki badanie składa drzewo dla
  aplikacji (duże badanie może potrzebować więcej niż 2 minut):
  - limit 120 s liczy tylko ciszę: aplikacja pyta o stan składania co 5 s, a każda otrzymana część pliku liczy się
    jako odpowiedź. Po 120 s ciszy aplikacja sama pyta jeszcze raz; potem mówi „Badanie nie odezwało się przez 120 s,
    także przy drugiej próbie.” ze **Spróbuj ponownie**;
  - w tym czasie powiadomienie i stan przycisku mówią „Badanie wciąż składa drzewo”;
  - dotyczy ręcznego wczytania, wczytania po wysłaniu, śledzenia na żywo, linku, który otwiera śledzenie (cisza
    badania dostaje **Spróbuj ponownie**, nie pytanie przeglądarki o sieć lokalną), **Śledź na żywo** w powiadomieniu
    „Połączono ponownie”, osobnego okna Przeglądu i **Spróbuj ponownie** przy zdjęciach badania. Wcześniej każde z nich
    kończyło się po stałych 120 s, nawet gdy badanie pracowało;
  - stan składania badanie podaje tylko aplikacji na tym komputerze; urządzenie ([S5](S5-phone.md)) czeka jak
    wcześniej. Badanie 1.43.0 przygotowuje też szybciej pierwszy stan i drzewo dla aplikacji po uruchomieniu mostu.

<!-- zdroj: app:2428dc13, 8ddd9c39, 444a719c src/research-tree-file.ts (ged.building: GET ged.state každých 5 s, každá část souboru se počítá; ticho 120 s, druhý pokus, treeSilent), src/ui/research-ui.ts (načtení ručně, po odeslání, sledování, ?live=, Znovu připojeno, okno Přehledu, Zkusit znovu fotek) · strings.ts research.treeBuilding, treeSilent · research:717ae0b5, 18f707ee src/core/live.ts BRIDGE_FEATURES ged.building, GET ged.state (jen počítač), rychlejší první /status a strom pro aplikaci · K071 -->
<!-- zdroj: app:src/ui/research-ui.ts startLiveFollow :2376 (opts.auto), researchReconnectOnly · strings.ts live.followLive, live.followingTree, live.followStarted, live.followMoved, live.liveEndedArchive, live.liveEndedNoAgent · CHANGELOG.cs.md 3.13.1 · spec 011 · app:669c08f0 src/research-tree-file.ts (ged.stale → tree.ged?stale=1, treeFileState preparing; ged.etag → If-None-Match jen u stromu přesně z toho souboru, 304 = strom zůstává), src/ui/research-ui.ts livePreparing, strings.ts research.newerPreparing · research:94d75934 src/core/liveged.ts (strom pro aplikaci jednou pro stav a variantu, na disku i po restartu mostu), src/core/live.ts (change až s hotovým stromem; ETag u tree.ged) · CHANGELOG.cs.md 1.30.0 · režim prohlížení: app:37371241 src/ui/research-ui.ts (isBrowse → live-panel pryč, syncLiveFollow dál), live-follow-ui.ts liveFollowButton, src/data.ts (ukládání zdroje přes isFrozen) -->
<!-- zdroj: 3.35.0: app:967d1ba9 src/ui/research-ui.ts HIDDEN_PARK_MS 5 min, parkLive, liveHiddenBack (connectLiveEvents, hello a /log doplní), parksWhenHidden (jen most na tomto počítači) · app:2f3dc11b src/windows/satellite.ts SEEN_SAY_MS 30 s, window-bus.ts seen, window-registry.ts dropEntry, research-ui.ts liveSeenCheck, watchSatellitesSeen · e2e/live-hidden-park.spec.ts, live-hidden-park-windows.spec.ts · CHANGELOG.cs.md 3.35.0 „Přehled výzkumu“ · K063 -->

<a id="S1.4.1"></a>
### S1.4.1 Drzewo od razu, zdjęcia dochodzą

Drzewo otwarte przez **Śledź na żywo** pokazuje się od razu, ze zdjęciami, które aplikacja już ma. Pozostałe portrety,
zdjęcia par, załączniki i kadry źródeł przychodzą z badania potem, w tle. Imiona, relacje i karty można przeglądać od
razu.

- **Kolejność:** najpierw zdjęcia kart na ekranie, potem wokół centrum. Przesunięcie lub przybliżenie drzewa zmienia
  kolejność. Pierwsza partia ma 30 zdjęć, kolejne po 500, najwyżej 2 zapytania naraz. Każde zdjęcie przed wstawieniem
  do drzewa jest sprawdzane według swojego odcisku.
- **Zdjęcie w drodze:** karta pokazuje inicjały pod spokojną, powoli pulsującą zasłoną; karta ze starszym zdjęciem
  pokazuje je pod zasłoną, dopóki nie przyjdzie nowe. Podpowiedź mówi „Wczytywanie zdjęcia…” albo „Wczytywanie nowego
  zdjęcia…”. Zdjęcie, które przyjdzie, płynnie pojawia się na miejscu; drzewo nie jest z jego powodu przerysowywane.
  - Taką samą zasłonę mają okno osoby, strona osoby i strony rodziny w oknie aplikacji, okno **Materiały**, pliki
    i materiał osoby, podglądy źródeł i kadrów oraz zdjęcie pary w Tabeli. Pokaz slajdów, zmiany z badania i konflikt
    przy scalaniu pokazują inicjały, dopóki portret nie przyjdzie.
- **Zdjęcie, które nie przyszło:** karta wygląda jak karta bez zdjęcia; podpowiedź „Zdjęcie nie zostało wczytane.”
  Kafelek na listach pokazuje przekreślony obrazek, od 64 px z napisem **Nie wczytano**. Okno osoby i strona osoby
  mają przy zdjęciu **Spróbować ponownie**.
- **Wskaźnik Zdjęcia k / n:** pojawia się, gdy zdjęcia wczytują się dłużej niż 400 ms, i liczy zdjęcia całego drzewa
  („Zdjęcia 846 / 860”, z „· nie wczytano: 3”) z paskiem postępu. Na komputerze stoi u góry, w oknie do szerokości
  1024 px na dole nad komunikatami. Kliknięcie pokazuje szczegóły: „Pozostało N · nie wczytano: M” i co można w tym
  czasie robić z drzewem: przy śledzeniu na żywo „Drzewo można w tym czasie przeglądać.” (drzewo jest tylko do
  odczytu, [S1.4](#S1.4)), w przeciwnym razie „Drzewo można w tym czasie edytować.” Gdy przyjdą wszystkie, pokazuje
  przez 2 s ✓ i znika.
- **Niektóre się nie wczytały:** wskaźnik znika i zostaje jeden komunikat „Niektóre zdjęcia nie zostały wczytane (N).”
  z powodem („Badanie nie działa. Trzeba uruchomić Strom Research.”, „Badanie nie odpowiedziało w ciągu 60 s.” albo
  „Badanie nie ma tych zdjęć.”) i **Spróbować ponownie**. To wczyta niewczytane zdjęcia jeszcze raz, a wskaźnik liczy
  znowu całe drzewo.
- **Pilnuje kod:** zdjęcie w drodze nigdy nie usunie ani nie nadpisze zapisanego zdjęcia.
  - Zapisanie drzewa przed przyjściem zdjęć zostawia przy portrecie i zdjęciu pary dotychczasowe zdjęcie (albo
    żadne). Zdjęcia, które jeszcze nie przyszły, aplikacja zapamiętuje przy drzewie i pobiera je przy następnym
    połączeniu z badaniem.
  - Okno osoby zapisuje zdjęcie tylko wtedy, gdy zostało w oknie zmienione. Zdjęcie, które przyjdzie przy otwartym
    oknie, uzupełni się w nim.
  - **Cofnij**, **Ponów**, porzucone okno, codzienna kopia zapasowa i kolejne okna zachowują zdjęcia, które już
    przyszły.
  - **Edytuj kadr** portretu lub zdjęcia pary czeka na zdjęcie: „Kadr można edytować po wczytaniu zdjęcia.”
  - Przyjście zdjęcia nie jest zmianą drzewa: nie da się go cofnąć jako kroku, a drzewo zgodne z badaniem zgodne
    zostaje.
  - Zdjęć, które nie przyszły, badanie nie traktuje jako usuniętych: do ich przyjścia zapisy drzewa tylko dodają
    ([S8.5](S8-where-the-data-are.md#S8.5)).
- **Granice:**
  - tylko przy otwarciu drzewa przez **Śledź na żywo**. Nowsza wersja podczas śledzenia, przejęcie drzewa i inne
    wczytania wersji z badania przynoszą zdjęcia razem z drzewem jak dotąd;
  - badanie do 1.29 wysyła drzewo ze zdjęciami w pliku: drzewo pokaże się dopiero z nimi;
  - inne drzewo otwarte w trakcie wczytywania przerywa wczytywanie i wskaźnik znika. Zdjęcie trafia tylko do drzewa
    i wczytania, dla którego było pobierane;
  - kolejne okna aplikacji ([A6.8](A6-views.md#A6.8)) nie mają stanów wczytywania i pokazują drzewo bez zasłony;
  - przy zaszyfrowanym drzewie pliki i kadry źródeł, które nie przyszły do zamknięcia strony, przyjdą dopiero
    z następną wersją z badania;
  - na telefonie trzymanym poziomo rozwinięty panel badania zwija się przy wskaźniku
    ([S4.1](S4-research-from-the-app.md#S4.1)).
- **Obsługa:** aplikacja: **Śledź na żywo**; wskaźnik **Zdjęcia k / n** (kliknięcie: szczegóły, Esc je zamyka);
  komunikat → **Spróbować ponownie**; okno osoby i strona osoby → **Spróbować ponownie**.
- **Obowiązuje od:** aplikacja 3.31.0, badanie 1.30.0

<!-- zdroj: dirigent:spec/116-fotky-nacitat-pozdeji K1.2–K1.6, K2.1 · prace/1119-app-116-fotky (Výsledek, odchylky) · app:45dd3426 src/image-loads.ts (ImageLoadQueue, IMAGE_FIRST_BATCH 30, takePendingImages, write jen do současného stromu a načtení, bez kroku zpět), src/research-image-refs.ts IMAGE_BATCH 500, IMAGE_CONCURRENCY 2, IMAGE_ANSWER_MS 60 s · src/ui/research-ui.ts startLiveFollow (ged.imagesByHash → later, priority TreeRenderer.imagePriority: na obrazovce, pak kolem středu; setPendingImages I1; researchResumePendingImages) · research:33ac2e38 (1.30.0) src/core/live.ts ged.imagesByHash · app:95e68ac7 (K1.5 I1–I7: TreeMetadata.pendingImages, notes(records) bez záznamů u šifrovaného stromu) · 87b9ec30 src/ui/image-slot.ts (data-img-state loading/refresh/failed, IMG_PULSE_MS, TILE_NOTE_MIN_PX 64) · ad9e82a0 src/ui/person-modal.ts renderPhotoState, photoModel · 05cf608c, e188236f (další místa) · 4afeb434, b1bcb476 src/ui/image-load-chip.ts CHIP_SHOW_MS 400, BUSY_DONE_MS, detailNote(readOnly), failedReasonText (offline → timeout → missing), treeSwitched · 4afeb434 src/image-loads.ts abort (strom už není současný) · strings.ts photos.loading, loadingNew, failed, failedNew, tileFailed, recropWait, chipLabel, chipFailed, detailLeft, detailEditable, detailViewOnly, someFailed, whyMissing · busy.errOffline, errTimeout, retry · a2feee6b (≤ 1024 dole nad oznámením) · 7be40d24 src/ui/landscape-panel-fold.ts · CHANGELOG.cs.md 3.31.0 -->

<a id="S1.4.2"></a>
### S1.4.2 Wydruki i pliki czekają na zdjęcia

Wydruk lub plik zamówiony w chwili, gdy zdjęcia drzewa jeszcze przychodzą ([S1.4.1](#S1.4.1)), czeka na nie i powstaje
dopiero z nimi. Bez zdjęć powstaje tylko na wyraźny wybór.

- **Które:** drukowanie plakatu, obraz PNG i wektor SVG, strona osoby, strony rodziny, księga rodu, kopia danych
  (**Zapisz do pliku**, zapis do połączonego pliku, plik do udostępnienia, **Eksportuj** kopię) i eksport GEDCOM. Plik
  CSV nie ma zdjęć i nie czeka.
- **Czekanie:** przycisk lub wiersz mówi „Oczekiwanie na zdjęcia · k z n”, a drugie kliknięcie niczego nie uruchamia.
  Komunikat z nazwą wyniku („Drukowanie plakatu”, „Księga rodu”…) liczy zdjęcia z paskiem i ma **Anuluj**. Wskaźnik
  **Zdjęcia k / n** w tym czasie się chowa.
- **Gdy niektóre nie przyszły:** jeden komunikat „Niektóre zdjęcia nie zostały wczytane (N).” z powodem i trzema
  wyborami: **Spróbować ponownie**, **Kontynuuj bez N zdjęć** (wynik z danych, jakie są) i **Anuluj**.
- **Pilnuje kod:** wynik nigdy nie zawiera zasłony ani znaku niewczytanego zdjęcia. Druk przed otwarciem drukowania
  wczyta i narysuje także obrazy, które strona wczytuje dopiero przy przewijaniu.
- **Obsługa:** aplikacja: wydruk lub plik jak zawsze; w komunikacie **Anuluj**; w ostrzeżeniu **Spróbować ponownie**,
  **Kontynuuj bez N zdjęć**, **Anuluj**.
- **Obowiązuje od:** aplikacja 3.31.0

<!-- zdroj: dirigent:spec/116-fotky-nacitat-pozdeji K1.7 · app:9d326239 src/ui/output-images.ts imagesBeforeOutput, waitingLine, someFailedText, toastImagesView (retry, without, cancel; suspendImageLoadChip), imagesReadyForPrint · src/image-loads.ts awaitTreeImages · volající: src/ui/export-image-ui.ts (poster, png, svg), person-page-ui.ts (personPage, familyPages), book-ui.ts (book, familyPages), file-copy-ui.ts, file-access-ui.ts, share-ui.ts (backup), encryption-ui.ts (backup, gedcom; csv ne) · src/ui/fan-view.ts (live false: fotka nebo nic) · strings.ts photos.waiting, continueWithout, out.*, busy.kOfN, buttons.cancel · CHANGELOG.cs.md 3.31.0 -->

<a id="S1.5"></a>
## S1.5 Gdy badanie nie działa albo połączenie się nie udaje

Gdy aplikacja nie zastanie badania, drzewo w aplikacji się nie zmienia, a zmiany w nim czekają. Co dokładnie się
stało, aplikacja pokazuje w oknie **Nie udało się połączyć z badaniem**.

| Przyczyna | Co pokaże aplikacja | Co pomoże |
|---|---|---|
| przeglądarka nie dopuszcza strony do urządzeń w sieci lokalnej | **… blokuje połączenie** (nazwa przeglądarki) | zezwolić na **Aplikacje na urządzeniu** (Brave: **Dostęp do localhost**) w ustawieniach witryny |
| przeglądarka dopiero pyta | **Przeglądarka czeka na zezwolenie** | odpowiedzieć na pytanie przeglądarki |
| most nie działa | **Badanie nie odpowiada** | uruchomić badanie; pod nowym adresem połączy je `strom app --live` |
| pod adresem odpowiada inny most (zmieniony klucz, inne drzewo) | **Badanie odrzuciło połączenie** | `strom app --live` |
| Safari | **Safari nie połączy się z badaniem** | otworzyć link w Chrome lub Edge (**Kopiuj link**) |

- **Granice:**
  - Okno zawsze mówi, że nic się nie zmieniło i drzewo zostaje takie, jakie było. **Spróbuj ponownie** ponawia
    połączenie.
  - Drzewo z badania można edytować także wtedy, gdy badanie nie działa. Zmiany wyślą się, gdy badanie znów się
    połączy.
  - Most działa, ale nie odpowiada: pomaga `strom live stop` i ponowne uruchomienie.
- **Obsługa:** aplikacja: **Spróbuj ponownie**, **Zamknij**, **Jak zezwolić** · terminal: `strom app --live`,
  `strom live stop`
- **Obowiązuje od:** aplikacja 3.9.0

<!-- zdroj: app:src/ui/research-ui.ts:1406 showResearchConnectFailed (denied, prompt, down, refused, safari) · src/local-network.ts · strings.ts sync.stateBlocked, sync.blockedSub, sync.settingApps, sync.settingBrave, sync.bridgeDownSub, sync.notRespondingSub, sync.addressRefusedSub, researchOthers.offPanel -->

<a id="S1.5.1"></a>
### S1.5.1 Zapis aplikacji, gdy badanie zapisuje inny

Zapis z aplikacji (na przykład wyszukiwanie osób na zdjęciu, materiał, decyzja tutaj), który przyjdzie, gdy badanie
zapisuje inny zapis aplikacji (wysłanie zmian, przejęcie drzewa, zapis osoby), czeka na niego i zapisuje się, gdy
przyjdzie jego kolej. Wcześniej badanie od razu odrzucało go jako zajęte.

- **Kolejność:** czekające zapisy stoją w jednej kolejce w takiej kolejności, w jakiej przyszły. Przepuszczany jest
  zawsze tylko pierwszy, i to dopiero gdy badanie niczego nie trzyma; zapis, który przyjdzie, gdy inny już czeka,
  staje za nim. Decyzje tutaj stoją w tej samej kolejce.
- **Jak długo:** najwyżej 10 s, przy materiale i decyzji tutaj 20 s, czyli w granicach, w których aplikacja czeka na
  odpowiedź. Dopiero potem badanie odpowiada jak dotąd, że jest zajęte, a aplikacja mówi to własnymi słowami.
- **Aplikacja odeszła:** gdy aplikacja w trakcie czekania przestanie czekać (zamknięta strona, jej własny limit
  czasu), zapis się nie zapisze.
- **Dziennik mostu:** każde czekanie ma wiersz w `.strom/live.log` („… waits for its turn …”), tak samo jak zapis,
  który się nie zapisał („… was not written: the app stopped waiting …”).
- **Granice:** czeka się tylko na inny zapis aplikacji. Gdy badanie trzyma agent lub inne polecenie `strom`, most
  odpowiada jak dotąd. Postać odpowiedzi się nie zmienia, aplikacja nie musi niczego ustawiać.
- **Obsługa:** nic; dzieje się samo.
- **Obowiązuje od:** badanie 1.45.0

<!-- zdroj: research:dcde1b11, 0ae8b0c2, 5ce7dd7f src/core/live.ts writeFor (APP_WAIT_MS 10 s, APP_WAIT_LONG_MS 20 s materiál, othersWrite: writing, adopting, personWriting; holdingKind strom/compact = busy jako dřív) · research:5b6bd0a2 src/core/live.ts turns, waitTurn, nextTurns (FIFO, první jen když nic nedrží, gone → nezapsáno, po čase busy), HereBridge.turn; src/core/live-here.ts HERE_WAIT_MS 20 s, gone („was not written: the app stopped waiting“) · test waiting-writes.test.ts, decide-here.test.ts · CHANGELOG.cs.md 1.45.0 „Odpovědi“ · dirigent:prace/1221-research-drobnosti, 1221-research-drobnosti-n1 -->

<a id="S1.6"></a>
## S1.6 Starsze i nowsze wersje

Aplikacja i badanie wydawane są osobno. Badanie mówi aplikacji w stanie, co potrafi, a aplikacja według tego włącza
tylko to, co badanie przyjmie. Badanie z kolei według wersji aplikacji wybiera, co jej wyśle.

- **Granice:**
  - **Starsze badanie** (bez automatycznego wysyłania albo bez tytułów): aplikacja pokazuje **Badanie ma starszą
    wersję (v)** z propozycją **Zaktualizuj badanie**. Zmiany wysyła się wtedy tylko ręcznie: aplikacja uruchamia
    badanie w terminalu, a ono je pobiera. Tytuły do aktualizacji zostają tylko w aplikacji.
  - **Dostępna nowa wersja badania:** aplikacja pokazuje **Nowa wersja Strom Research …** z przyciskiem
    **Zaktualizuj**. To, co właśnie działa, kończy się na obecnej wersji.
  - **Badanie zapisane przez nowszą wersję programu `strom`:** starszy program go nie otworzy ani do niego nie
    zapisze.
  - **Drzewo zapisane przez nowszą wersję aplikacji:** w aplikacji jest tylko do odczytu, dopóki aplikacja się nie
    zaktualizuje.
- **Obsługa:** aplikacja: **Zaktualizuj badanie**, **Sprawdź ponownie** · terminal: `strom update`
- **Obowiązuje od:** aplikacja 3.9.0 (badanie 1.12.0); drzewo tylko do odczytu od aplikacji 3.19.0
- **Od aplikacji 3.22.0:** linie z aplikacji i panel bez połączenia włączają się tylko z badaniem 1.26.0
  ([S4](S4-research-from-the-app.md)).
- **Od badania 1.39.0:** `strom update` w chwili, gdy w badaniu trwa praca na poprzedniej wersji (samodzielna praca
  `strom run` lub rozmowa uruchomiona przez strom), mówi przy każdym takim badaniu jednym zdaniem, co tam trwa i na
  której wersji to trwa, dopóki nie zostanie uruchomione ponownie. Ta wersja zostaje zainstalowana, dopóki praca się
  nie skończy; następna aktualizacja po jej końcu ją usuwa. Rozmowa, której strom nie uruchomił, działa już na nowej
  wersji i nie jest wymieniana.

<!-- zdroj: research:5161f853 src/commands/setup.ts (update: work [{tree, versions, sessions, runs, conversations}] v --json, jen práce na jiné verzi než nainstalované) · assets/lang/cs.json (věta po aktualizaci) · test/cli/channel-switch.test.ts (složka běhu zůstává, po konci běhu ji další update odebere) · CHANGELOG.md 1.39.0 „Installing, and strom update while a run goes on“ -->
<!-- zdroj: app:src/ui/research-update-ui.ts · strings.ts researchUpdate.line, researchUpdate.titlesLine, research.updateAvailable, research.updateBusyHint, storage.newerReadOnly · research:src/core/live.ts (v1.25.2) status locked :1516, :2810, appVersionOf :1492 · CHANGELOG.cs.md 3.19.0 -->

<a id="S1.7"></a>
## S1.7 Kilka badań na jednym komputerze

Każde drzewo z badania ma własny most. Aplikacja pyta też mosty drzew, które akurat nie są otwarte, i ich stan
pokazuje w przełączniku drzew.

- **Granice:**
  - Oznaczenia przy drzewie w przełączniku: **na żywo** (jest śledzone), **działa** lub **N linie** (agent
    pracuje), **czeka N** (sprawy do załatwienia), **nie działa**.
  - Pyta zawsze tylko jeden most naraz i tylko wtedy, gdy strona jest widoczna: pierwszy raz po 3 sekundach, potem co
    minutę. Na odpowiedź czeka najwyżej 1,5 sekundy.
  - Niedziałające badanie łączy się ponownie przez otwarcie drzewa z badania (`strom app`).
- **Obsługa:** aplikacja: przełącznik drzew; panel badania, wiersz **Gdzie indziej**
- **Obowiązuje od:** aplikacja 3.13.1

<!-- zdroj: research:aa9c7c45 src/cli/context.ts follow, src/cli/menu.ts goTo, src/commands/trees.ts stillHere, pack.ts · app:src/research-others.ts ResearchTreeKind, OTHER_BRIDGES_TIMINGS · src/ui/research-others-ui.ts · strings.ts researchOthers.otherTreeLabel, researchOthers.offReconnect · CHANGELOG.cs.md 3.13.1 -->
- **Badanie nowsze niż 1.45.0, terminal:**
  - menu `strom` i czat z niego działają dalej w drzewie, które w menu założono, wybrano, przeniesiono lub
    rozpakowano, niezależnie od folderu, w którym uruchomiono `strom`. Menu otwarte właśnie dla jednego drzewa
    (`--tree`, `STROM_TREE`) zostaje przy nim i mówi to;
  - polecenie pracuje z drzewem według `--tree`, potem `STROM_TREE`, potem folderu, w którym je uruchomiono, a dopiero
    potem według wyboru `strom trees use`. Gdy w folderze obowiązuje inne drzewo niż wybrane, założone lub
    rozpakowane, `strom trees use`, `strom init` i `strom unpack` to mówią i podają, jak pracować nad tym drugim.

<a id="S1.8"></a>
## S1.8 Dane zostają na komputerze

Aplikacja trzyma drzewa w pamięci przeglądarki na tym urządzeniu. Badanie trzyma swoje drzewo w swoim folderze na
dysku. Między nimi drzewo przechodzi tylko przez most na tym komputerze ([S1.1](#S1.1)).

- **Granice:**
  - Każda przeglądarka ma własną pamięć. Drzewa otwartego w Chrome nie ma w Edge.
  - Drzewo w aplikacji i drzewo w badaniu to dwie kopie. Główne jest drzewo w aplikacji, badanie ma własną kopię,
    a to, czego badanie nie zapisze, jest w aplikacji zawsze widoczne ([S2](S2-edits-from-the-app.md)).
  - Od badania 1.35.0 badanie ma też portrety, zdjęcia par i załączniki drzewa. Co jest gdzie zapisane i co jest
    tylko w przeglądarce, opisuje [S8](S8-where-the-data-are.md).
- **Obowiązuje od:** aplikacja 3.0.0

<!-- zdroj: app:src/storage.ts strom-db, strom-originals · strings.ts treeSettings.principles · research:src/core/live.ts 127.0.0.1 · S8: dirigent:spec/108-kde-se-co-uklada, research:c9a4b614 CHANGELOG.cs.md 1.35.0 -->

<a id="S1.9"></a>
## S1.9 Badanie włączone: przełącznik mostu przy drzewie

Każde drzewo z badania na tym komputerze ma w aplikacji przełącznik **Badanie włączone**. Pokazuje rzeczywisty stan
mostu: włączony, gdy most odpowiada, w przeciwnym razie wyłączony. Włączony most działa do wyłączenia przełącznikiem
lub `strom live stop`, do wyłączenia komputera albo według ustawienia **Wyłączanie badania po bezczynności**.

- **Granice:**
  - Wyłączenie kończy most jak `strom live stop`, tylko że most zachowuje adres (port i klucz). Wyłączony most
    zostaje wyłączony: nowa praca w drzewie go nie przywróci. Drzewo w aplikacji zostaje i można je dalej edytować
    ([S1.5](#S1.5)). Pod przełącznikiem: „Wyłączone. Pozostanie wyłączone, dopóki nie zostanie włączone ponownie.”
  - Most wyłączony z powodu bezczynności wraca sam z nową pracą w drzewie, pod tym samym adresem. Pod przełącznikiem:
    „Wyłączyło się po czasie bez pracy. Nowa praca w drzewie włączy je ponownie.”
  - Włączenie wysyła badaniu link, który uruchamia tylko most pod jego ostatnim adresem, bez okna. Gdy nic się nie
    stanie albo badania nie da się włączyć z aplikacji, aplikacja pokazuje polecenie `strom live start` (do
    uruchomienia w terminalu, w folderze drzewa) z przyciskiem **Kopiuj**. Starsze badanie, którego nie da się wyłączyć
    z aplikacji, tak samo pokazuje polecenie `strom live stop`.
  - Przełącznik w tym czasie pokazuje nowy stan i **Włączanie…** (**Wyłączanie…**). Gdy most nie odpowie w ciągu
    30 s, przełącznik wraca, a przy nim stoi **Badanie nie odezwało się w ciągu 30 s. Trzeba uruchomić Strom
    Research.** z poleceniem i **Spróbować ponownie** ([A9.7.2](A9-using-the-app.md#A9.7.2)).
  - Po wyłączeniu lub ponownym uruchomieniu komputera most nie działa i sam się nie uruchomi. Włącza go człowiek:
    w panelu badania **Włącz** albo `strom live start`.
  - **Wyłączanie badania po bezczynności** ma dwie opcje: **Do wyłączenia komputera** i **Po 2 godzinach
    bez pracy**. Bez zapisanego wyboru obowiązuje od badania 1.40.0 **Po 2 godzinach bez pracy**, do 1.39.0 **Do
    wyłączenia komputera**. Obowiązuje dla wszystkich drzew na tym komputerze i przechowuje je badanie (`live.idleMinutes` 0 lub
    120). Działające mosty przejmują je w ciągu minuty. Wartość ustawiona w terminalu pokazuje się jako **Własna
    wartość (N min)**. Gdy nie działa żadne badanie, które przyjmuje ten wybór, aplikacja zamiast opcji pokazuje
    polecenia do terminala.
  - Na telefonie i tablecie przełącznika nie ma (badanie działa na komputerze). Kopia drzewa z badania ma
    w Zarządzaniu drzewami przełącznik wyłączony; jego włączenie otwiera **Badanie dla kopii drzewa**
    ([S1.10.1](#S1.10.1)).
- **Od aplikacji 3.37.0 i badania 1.42.0:** badanie włącza także znacznik **Badanie wyłączone · Włącz** przy oknach,
  którym brakuje badania ([S1.11](#S1.11)). Po `strom live stop` z terminala most uruchomiony z aplikacji wstaje pod
  nowym adresem, a ten przychodzi oknem aplikacji ([S1.11.3](#S1.11.3)).
- **Obsługa:** aplikacja: przełącznik **Badanie włączone** w panelu badania (drzewo nieśledzone na żywo i po
  zakończeniu śledzenia) i w **Zarządzanie drzewami** przy wierszu drzewa; panel badania, gdy badanie nie działa:
  **Włącz**; **Ustawienia** → **Badania na tym komputerze** → **Wyłączanie badania po bezczynności**. Terminal:
  `strom live start`, `strom live stop`, `strom config set live.idleMinutes 0` (do wyłączenia komputera) lub `120`
  (po 2 godzinach bez pracy).
- **Obowiązuje od:** aplikacja 3.25.0, badanie 1.29.0. Stan na przełączniku i zdanie po 30 s od aplikacji 3.30.0.

<!-- zdroj: research:src/core/live.ts liveWrite (POST <token>/live {idleMinutes 0…10080} → strom config set live.idleMinutes; {do: stop} → konec stopped, adresa zůstává), liveState (/status live idleMinutes, idleChoices), IDLE_READ_MS 60 s, reviveLive + endedIdle (zpět s prací jen konec idle; bez slova: zpět s menu, prací, aktualizací), stop SIGTERM → signal · src/core/config.ts DEFAULT_LIVE_IDLE_MINUTES 0 (1.40.0: 120), LIVE_IDLE_AFTER_MINUTES 120, LIVE_IDLE_CHOICES, LIVE_IDLE_MAX_MINUTES · src/core/links.ts LINK_LIVE_DOS start · src/commands/links.ts startBridge (bez okna) · app:src/ui/research-live-ui.ts researchLiveState (onComputer, link.copy, features live.stop / live.start), fillResearchLiveSlot, fillResearchLiveStart, renderResearchLiveSettings (LIVE_IDLE_FOREVER, LIVE_IDLE_TWO_HOURS, idleCustom), COMMAND_START / COMMAND_STOP · src/ui/research-ui.ts researchLiveSlot (panel po skončení sledování, idle, start) · src/ui/tree-management.ts researchLiveSlotHtml · strings.ts researchLive.* · index.html settings-group-research-live · spec 064 K1.1–K2.3 · 3.30.0: app:cd35804c src/ui/research-live-ui.ts START_CONFIRM_MS 30 s, researchLiveTimedOut (liveSilent, COMMAND_START, retry) · src/ui/switch-pend.ts (turningOn, turningOff) -->

<a id="S1.10"></a>
## S1.10 Jedno badanie, jedno drzewo: kopia bez badania

Do jednego badania zapisuje tylko jedno drzewo w aplikacji: to, które powstało razem z badaniem albo je przejęło.
Każda kopia drzewa z badania jest drzewem bez badania. Nic nie wysyła do badania: ani sama, ani przyciskiem, ani przy
pierwszym zapisie plików.

- **Co jest kopią:** **Kopia całego drzewa** (dawniej **Duplikuj**, [A14.3](A14-trees-and-structure.md#A14.3)),
  dotychczasowe drzewo po **Otwórz jako kopię** przy drzewie z badania (nowe drzewo z badania przyjmuje jego
  aktualizacje, drzewo ze zmianami zostaje, jakie jest, jako kopia; [S1.2](#S1.2)), drugie wczytanie pliku JSON tego
  samego badania, scalenie do nowego drzewa ([A8.10](A8-merging-trees.md#A8.10)) oraz drzewa przywrócone jako nowe
  z kopii zapasowej wszystkich drzew.
- **Jak kopia się pokazuje:** w Zarządzaniu drzewami i w pierwszym kroku kreatora scalania „kopia drzewa „{nazwa}” ·
  bez badania”, z wyłączonym przełącznikiem **Badanie włączone**. Działań badania nie ma; ⋯ oferuje tylko **Włącz
  badanie…**.
- **Wysłanie zmian na prośbę badania:** odnośnik, którym badanie prosi o zmiany, wysyła zawsze tylko drzewo, które
  należy do badania. Pytania, które drzewo wysłać, już nie ma.
- **Granice:** kopia kopii nosi nazwę tej kopii. Nowe drzewo z wyboru i drzewa z podziału też są bez badania
  ([A14](A14-trees-and-structure.md#A14)).
- **Obsługa:** Zarządzanie drzewami ([A14.1](A14-trees-and-structure.md#A14.1)).
- **Obowiązuje od:** aplikacja 3.32.0. Wcześniej kopia zostawała połączona z badaniem oryginału, tylko się z niego nie
  aktualizowała.

<!-- zdroj: app:7d4236f8 (134 bod 11, 13: kopie stromu výzkumu nic nezapisuje do výzkumu originálu) · src/tree-manager.ts canSendToResearch (isResearchOwner), duplicateTree copyOf · src/research-owner.ts · src/ui/research-ui.ts sendChangesToResearch (?send= jen vlastník, „Only the research's owner is sent“) · f3c66503 (sloučení do nového stromu a obnovená záloha = kopie bez výzkumu) · src/tree-row.ts treeOriginLine · strings.ts research.copyOf, structure.turnOnResearch · dirigent:prace/_drobnosti/doc.md 134 bod 11+13 -->

<a id="S1.10.1"></a>
### S1.10.1 Badanie dla kopii drzewa

Kopia może dostać własne, nowe badanie albo przejąć badanie oryginału. Jedno i drugie oferuje okno **Badanie dla kopii
drzewa**: „„{kopia}” to kopia drzewa „{oryginał}”. Do jednego badania zapisuje tylko jedno drzewo, więc kopia dostanie
własne, nowe badanie.”

- **Załóż nowe badanie:** pole **Folder nowego badania** ma wstępnie wpisaną nazwę kopii (ze ścieżką, w której badanie
  na tym komputerze zakłada badania, gdy badanie ją poda). Dalej zakładanie badania przebiega jak przy **Rozpocznij
  badanie** ([S4](S4-research-from-the-app.md)). Do nowego badania nie trafiają numery osób i źródeł innego badania;
  kopia dostaje numery nowego badania.
- **Przejmij badanie drzewa „{oryginał}”…:** tylko gdy oryginał ma badanie; okno mówi wtedy też „Badanie „{numer}”
  zostaje przy drzewie „{oryginał}”.” Przejęcie potwierdza się ostrzeżeniem: „Drzewo „{oryginał}” zostanie odłączone od
  badania „{numer}” i przestanie do niego zapisywać. Zapisywać będzie tylko kopia.” i „Oryginał pozostanie drzewem bez
  badania.”, przycisk **Przejmij badanie**. Przejęcie odbywa się tylko w aplikacji; do badania nic nie jest wysyłane.
- **Granice:** okno jest tylko na komputerze, na którym można założyć badanie z aplikacji; nie przy drzewie
  przykładowym.
- **Obsługa:** Zarządzanie drzewami, przełącznik przy kopii; ⋯ przy kopii → **Włącz badanie…**.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:023879dd src/ui/research-adopt-ui.ts showCopyResearchDialog (složka = název kopie, treesRoot, copyResearchStays a Převzít jen u vlastníka originálu, is-danger potvrzení), src/research-owner.ts transferResearchTie (jen v aplikaci), src/research-link.ts (bez REFN P…/S… jiného výzkumu, K5.4) · a236a31e (název složky i přes soubor v Safari, cesta výzkumů) · strings.ts structure.copyResearch*, createResearch, takeOver* · spec 139 K5.1–K5.4 -->

<a id="S1.10.2"></a>
### S1.10.2 Jednorazowe odłączenie drzew, które dzieliły badanie

Drzewa, które przed aplikacją 3.32.0 dzieliły jedno badanie (starsze kopie albo dwa drzewa tego samego badania), przy
pierwszym uruchomieniu nowej wersji jeden raz się rozdzielają. Badanie zatrzymuje jedno drzewo, pozostałe są kopiami
bez badania.

- **Które drzewo zostaje:** drzewo, które nie jest kopią; z kilku takich najstarsze. Jeśli wszystkie są kopiami,
  najstarsza kopia zostaje, jaka jest, i nadal nic nie zapisuje do badania.
- **Pozostałe:** przed odłączeniem dostają kopię zapasową **Przed dostosowaniem danych do nowej wersji**
  ([S6.5](S6-tree-from-another-program.md#S6.5)); dane zostają bez zmian. Zablokowane zaszyfrowane drzewo nie jest
  czytane ani kopiowane; zmienia się tylko jego wpis w Zarządzaniu drzewami.
- **Przy pierwszym otwarciu** odłączonego drzewa pokazuje się jeden raz okno **Kopia bez badania**: „Drzewo „{nazwa}”
  było kopią połączoną z badaniem drzewa „{oryginał}”. Połączenie zostało usunięte, aby do badania zapisywało tylko
  jedno drzewo. Własne badanie można rozpocząć w Zarządzaniu drzewami.” Gdy kopia wysłała wcześniej zmiany do badania:
  - jeśli czekają w badaniu: „Wcześniej kopia wysłała zmiany do tego badania ({data}). Czekają w badaniu i można je tam
    odrzucić.”;
  - jeśli są zapisane: „…Badanie cofa je jednym krokiem w swoim terminalu:” i polecenie `strom sync undo I0042`
    z **Kopiuj**; przy znanym materiale także **Cofnij w badaniu**, inaczej `I…` i „I… oznacza numer tej wysyłki
    w badaniu (pokazuje go strom input list).” ([S2.6](S2-edits-from-the-app.md#S2.6)).

  Okno ma **Zamknij** i, gdzie to możliwe, **Rozpocznij badanie**.
- **Granice:** naprawa odbywa się raz; starszy rejestr drzew przywrócony z powrotem jest przeglądany ponownie.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:e4e3eeea src/tree-manager.ts repairSharedResearchTies (researchTiesRepaired, planSharedTieRepair, backupBeforeTieRepair 'pre-migration' bez čtení zamčeného šifrovaného, detachAsCopy, researchDetached) · src/research-owner.ts planSharedTieRepair (keeper: bez copyOf, nejstarší; jinak nejstarší kopie) · src/ui/research-detached-ui.ts showResearchDetached (jednou, sentAfterCopy pending/undo step, adoptTree) · strings.ts research.detached*, undoStep*, backups label pre-migration · dirigent:prace/_drobnosti/doc.md 134 bod 13 -->

<a id="S1.11"></a>
## S1.11 Znacznik Badanie wyłączone

Gdzie badanie zmienia to, co okno pokazuje, a badanie teraz nie działa, przy nagłówku okna lub sekcji stoi mały
znacznik **Badanie wyłączone · Włącz**. Mówi, że brakuje części z badania, bo badanie nie działa; obok niego (albo
w tekście po najechaniu) jest jedno zdanie, czego dokładnie brakuje. Na komputerze z badaniem kliknięcie **Włącz**
włącza je, a okno uzupełnia się na miejscu, bez ponownego otwierania.

- **Granice:**
  - znacznik jest tylko przy drzewie z badania. Nie ma go drzewo bez badania, kopia drzewa z badania ([S1.10](#S1.10)),
    Archiwum Strom, tryb przeglądania ani drzewo przykładowe, ani kolejne okna aplikacji (znacznik niesie okno
    główne);
  - dopóki aplikacja nie zna odpowiedzi mostu (przy starcie), znacznik się nie pokazuje; przy wyłączaniu także nie;
  - badanie wyłączone ręcznie i badanie wyłączone po bezczynności ([S1.9](#S1.9)) mają ten sam znacznik;
  - **Włącz** używa tego samego linku bez okna co przełącznik **Badanie włączone** i dzieli z nim stan: znacznik
    w tym czasie mówi **Włącza się…**, po 5 s **Czeka na badanie**;
  - gdy badanie nie odpowie w ciągu 30 s, znacznik mówi **Badanie się nie włączyło · Jeszcze raz**, a pod nim stoi
    wiersz „Jeśli nic się nie stanie, w terminalu, w folderze drzewa:” z poleceniem `strom live start` i **Kopiuj**;
  - po włączeniu znacznik znika, jego miejsce zostaje wolne do zamknięcia okna (treść nie podskoczy), a czytnik
    ekranu mówi „Badanie włączone.”;
  - wyniki (książka, strony rodzinne, HTML, Prezent, eksport), Archiwum Strom i terminal znacznika nie mają.
    Przegląd badania i panel badania mają własne **Włącz** ([S4.1](S4-research-from-the-app.md#S4.1)).
- **Obsługa:** aplikacja: znacznik **Badanie wyłączone · Włącz** przy nagłówku okna; przełącznik **Badanie włączone**
  ([S1.9](#S1.9)). Terminal: `strom live start`.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:6598fd29, 27abb3b9, bb85891d src/research-badge.ts researchBadgeKind (bez výzkumu, kopie, archiv, viewMode, bridgeless → žádná; answer null → žádná; pending starting/stopping; notStarted → failed; canStart → off/old) · src/ui/research-live-ui.ts researchLiveBadgeSlotHtml, startResearchLive (týž odkaz jako přepínač, START_CONFIRM_MS 30 s), researchCameUp (okna se doplní), rezervované místo, badgeAnnounce · strings.ts researchLive.badgeOff, badgeOn, badgeFailed, badgeRetry, startIfNothing, badgeAnnounce, busy.waitingResearch · CHANGELOG.cs.md 3.37.0 „Úkol pro agenta a vypnutý výzkum na první pohled“ · dirigent:spec/172 K1–K3, U4; ZADANI_UIX_vyzkum-vypnuty inventura K1.1, M1–M6 -->

<a id="S1.11.1"></a>
### S1.11.1 Gdzie jest znacznik i co mówi

Każde miejsce ma własne zdanie, czego z badania brakuje. Po włączeniu okno uzupełnia się samo.

| Okno lub sekcja | Zdanie przy znaczniku |
|---|---|
| **Domy** | „Które domy są zbadane, pokaże badanie, gdy będzie działać.” Chip zbadanych domów jest wyszarzony. |
| strona domu | „Wynik badania domu i jego warstwy pokaże badanie, gdy będzie działać.” |
| mapa, warstwa domów | „Punkty domów z badania i ich stan pokaże badanie, gdy będzie działać.” |
| **Miejsca…** (okno, dymek i menu miejsca) | „Stany miejsc i wyszukiwanie uzupełni badanie, gdy będzie działać.” |
| pasek miejsc na mapie | „Wyszukać miejsca w badaniu można, gdy będzie działać.” |
| **Historia miejsc** | „Nowości w historii, zadania i ustawienia wyszukiwania pokaże badanie, gdy będzie działać.” Nagłówek mówi tylko „Stan na …”. |
| karta osoby, historia miejsc | „Historię miejsc osoby uzupełni badanie, gdy będzie działać.” Tylko gdy kopii historii w urządzeniu brakuje albo jest starsza. |
| kontrola drzewa (wybór i raport) | „Własne kontrole badania wykonają się, gdy badanie będzie działać.” Po włączeniu wykonają się tylko kontrole badania, nie cała kontrola od nowa. |
| **Możliwy duplikat osoby** ([A5.6](A5-tree-check.md#A5.6)) | „Ocenę par uzupełni badanie, gdy będzie działać.” |
| wyszukiwanie w drzewie | „Wyszukiwanie tylko w drzewie.” (tekst po najechaniu „Wyszukiwanie tylko w drzewie; badanie jest wyłączone.”). Po włączeniu przybywa grupa **W badaniu**. |
| **Materiały** (okno i sekcja osoby) | „Świeża lista z badania i jej edycja będą możliwe, gdy badanie będzie działać.” i „Stan z ….” |
| źródła, obrazy z badania | „Brakujące obrazy zostaną wczytane, gdy badanie będzie działać.” Tylko gdy obrazy czekają. |
| warianty nazwisk, propozycje z badania | „Propozycje z badania przyjdą, gdy będzie działać; teraz widać tylko zapisane.” |
| **Tabela**, kolumny badania | „Kolumny badania pokazują wartości z ostatniego okresu, gdy badanie działało.” |
| **Badanie dla tego drzewa…** | „Zmiany ustawień i wartości na żywo będą dostępne, gdy badanie zacznie działać.” |
| **Poprawki drzewa** | „Poprawki można uruchomić, gdy badanie zacznie działać.” **Otwórz w badaniu** i **Cofnij w badaniu** się nie pokazują. |
| **Odczyt dokumentu** | „Dokument można wysłać do badania, gdy będzie działać.” Strony można wstawić wcześniej. |
| portret ze zdjęcia | „Zdjęcia z badania są dostępne, gdy badanie będzie działać.” Tylko gdy zdjęcia są tylko w badaniu. |

- **Granice:**
  - znacznik zastąpił wcześniejsze zdania „Badanie nie działa · stan z …” (Materiały), „Badanie teraz nie działa.”
    (nagłówki) i przycisk **Uruchom badanie** przy portrecie ze zdjęcia; w oknie zostało tylko to, co czeka (np.
    „Stan z …”);
  - wyszukiwanie: pasek wyszukiwania pokazuje znacznik dopiero od 3 znaków zapytania;
  - na komputerze w wąskim oknie (do 640 px) obowiązuje to samo co w szerokim.
- **Obsługa:** aplikacja: znacznik przy nagłówku okna lub sekcji
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:bb85891d, d1f7500d, ce0951d3, 2223d1e2 strings.ts houses.researchOffWhy, house.researchOffWhy, mapLayerOffWhy, placesManager.researchOffWhy, map.barOffWhy, history.manageOffWhy, statusAsOf, stateOffline, treeHealth.researchOffWhy, duplicates.verdictsOffWhy, fulltext.treeOnly, researchOff, materials.researchOffWhy, staleAsOf, researchImages.researchOffWhy, surnameSuggest.researchOffWhy, table.res.offWhy, researchTreeSettings.offWhy, researchFixes.offWhy, readDocument.researchOffWhy, portrait.researchOffWhy · src/ui/portrait-picker-ui.ts:387 (researchOnly > 0) · src/ui/tree-health-ui.ts:610 · dirigent:spec/172 K1.1–K2.3; ZADANI_UIX_vyzkum-vypnuty inventura (19 míst), M1, M3, M4, M6 -->

<a id="S1.11.2"></a>
### S1.11.2 Telefon, inny komputer i badanie bez włączania z aplikacji

Gdzie badania nie da się włączyć z tego miejsca, znacznik mówi dlaczego i niczego nie oferuje.

| Gdzie | Znacznik |
|---|---|
| badanie, które nie umie włączenia z aplikacji | **Badanie wyłączone · Jak włączyć**: rozwija wiersz z poleceniem `strom live start` i **Kopiuj** |
| komputer bez adresu mostu tego badania | **Badanie jest na innym komputerze**; rozwija „Włączyć można tylko na komputerze z badaniem.” |
| sparowany telefon lub tablet, badanie na komputerze nie działa | **Badanie na komputerze {komputer} jest wyłączone** |
| sparowany telefon lub tablet, komputer nie odpowiada | „komputer {komputer} niedostępny” |
| przeglądarka nie zezwoliła na dostęp do programów na komputerze | **Stan badania niewidoczny** („Stan badań nie jest widoczny: przeglądarka nie zezwoliła na dostęp do programów na tym komputerze.”) |
| telefon lub tablet bez sparowania | **Dane badania są na komputerze z badaniem** |

- **Granice:** wyszukiwanie na telefonie, na innym komputerze i na urządzeniu nie ma wiersza o badaniu. Na
  sparowanym urządzeniu znacznik pokazuje się dopiero po połączeniu z komputerem ([S5.12](S5-phone.md#S5.12)).
- **Obsługa:** aplikacja: znacznik; terminal na komputerze z badaniem: `strom live start`
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:src/research-badge.ts researchBadgeKind (old: canStart false; elsewhere: !bridgeStored; deviceOff, deviceDown, denied, unpaired: !here) · strings.ts researchLive.badgeHow, badgeElsewhere, badgeElsewhereWhy, badgeDeviceOff, badgeDenied, badgeUnpaired, device.downShort, otherResearch.blockedSwitcher · dirigent:spec/172 K3, M2 -->

<a id="S1.11.3"></a>
### S1.11.3 Włączenie po `strom live stop`

`strom live stop` celowo porzuca adres mostu: jeśli link z kluczem wyciekł, po zatrzymaniu przestaje obowiązywać.
Włączenie z aplikacji (znacznik lub przełącznik) dlatego starego adresu nie przywraca. Badanie uruchamia most pod
**nowym** adresem i przekazuje go aplikacji oknem, tak samo jak `strom app --live`; okno przekazuje adres oknu
głównemu i włączenie się w nim kończy.

- **Granice:**
  - adres, który obowiązuje dalej (koniec po bezczynności, wyłączenie przełącznikiem w aplikacji), się nie zmienia:
    most wstaje pod starym adresem i żadne okno się nie otwiera;
  - nowy adres przejmuje też znacznik lub przełącznik, który czeka na włączenie, wcześniej niż po 30 s.
- **Obsługa:** aplikacja: **Włącz** przy znaczniku, przełącznik **Badanie włączone**. Terminal: `strom live stop`,
  `strom live start`, `strom app --live`.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: research:72ea02ae src/commands/links.ts:495 (liveAddressKept false → app --live, window: true) · src/core/live.ts · CHANGELOG.cs.md 1.42.0 „Zapnutí z aplikace Strom“ · app:7161805e e2e research-live-switch.spec.ts (okno s ?live= předá adresu, čekající přepínač ji převezme) · odpověď výzkumu k 173 „K 172: Zapnout po strom live stop“ -->
