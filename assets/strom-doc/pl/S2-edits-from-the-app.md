<a id="S2"></a>
# S2 Zmiany z aplikacji w badaniu

Co z aplikacji wysyła się do badania, kiedy, co badanie z tym zrobi i czego nie przyjmie. Opisuje aplikację Strom
3.21.2 (i badanie 1.25.2). Jak aplikacja łączy się z badaniem,
opisuje [S1](S1-connecting-app-and-research.md). Co staje się ze zmiany udokumentowanej danej, opisuje
[R5.2](R5-conflicts.md#R5.2).

<a id="S2.1"></a>
## S2.1 Główne jest drzewo w aplikacji

Drzewo w aplikacji i drzewo w badaniu to dwie kopie. Zmiany z aplikacji idą do badania przez wysłanie całego drzewa.
Badanie porównuje, co dało aplikacji, co przyszło i co ma teraz, i zapisuje tylko to, co zmieniło się w aplikacji.
Czego badanie nie zapisze, zostaje w aplikacji i jest widoczne.

- **Granice:**
  - Tego, co badanie w międzyczasie zrobiło samo, nigdy nie traktuje jako zmiany z aplikacji, która by to cofała.
  - Drzewo z innego programu lub starszy eksport bez informacji, z której wersji badania powstał: badanie bierze tylko
    nowe dane, a różnice tylko pokazuje.
  - Jedno wysłanie to w historii badania jeden wpis z jednym źródłem i można je cofnąć ([S2.7](#S2.7)).
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 · app:strings.ts treeSettings.principles -->

<a id="S2.2"></a>
## S2.2 Kiedy zmiany są wysyłane

Każde drzewo z badania ma swój sposób wysyłania. Wybiera się go w oknie **Badanie dla drzewa**, sekcja **Wysyłanie
zmian**.

| Opcja | Co się dzieje |
|---|---|
| **Ręcznie** | wysyła się dopiero przyciskiem **Wyślij**; wcześniej widać **Co zostanie wysłane** |
| **Automatycznie** | zmiany wysyłają się same po chwili spokoju |
| **Tylko wczytywanie z badania (bez wysyłania)** | nic się nie wysyła, z badania tylko się wczytuje |

- **Granice:**
  - Opcja domyślna: **Ręcznie** przy badaniu z agentem, **Automatycznie** przy Archiwum Strom i przy badaniu, które
    czeka na agenta. Drzewo połączone z badaniem przed aplikacją 3.9.0 wysyła automatycznie. Przy takim drzewie i przy
    drzewie otwartym z badania aplikacja raz pyta **Jak wysyłać zmiany do badania?**; dotychczasowy sposób jest
    oznaczony **(dotychczas)**.
  - **Automatycznie** wysyła zmiany po 2 minutach bez kolejnej zmiany, przy przełączeniu na inne drzewo i przy
    opuszczeniu strony. Wysyła tylko do działającego badania i zawsze tylko za jedno drzewo naraz.
  - Drzewo śledzone na żywo jest tylko do odczytu i nic nie wysyła ([S1](S1-connecting-app-and-research.md)).
  - Badanie nie działa: zmiany czekają i wysyłają się po jego uruchomieniu. **Wyślij** potrafi je uruchomić linkiem
    w terminalu.
  - Na odpowiedź badania aplikacja czeka najwyżej 2 minuty. Potem pokazuje „Badanie nie odpowiedziało na czas.”;
    zmiany zostają w aplikacji.
  - Po przełączeniu z **Tylko wczytywanie** pierwsze wysłanie idzie zawsze ręcznie przez **Co zostanie wysłane**.
  - Wysyła się tylko z komputera, na którym działa badanie, a od badania 1.38.0 (aplikacja 3.33.0) także
    z urządzenia z badaniem w aplikacji Strom ([S5.14](S5-phone.md#S5.14)). Aplikacja otwarta w telefonie ze strony
    internetowej zmian nie wysyła ([S5.7](S5-phone.md#S5.7)).
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Wysyłanie zmian**; przycisk **Wyślij**
  (**Wyślij do badania**); **Wyślij teraz**; **Odtąd wysyłanie bez podglądu**
- **Obowiązuje od:** aplikacja 3.9.0 (badanie 1.12.0); wysyłanie przy opuszczeniu strony od aplikacji 3.16.0

<!-- zdroj: app:src/research-sync.ts:43 newTieSendMode · src/types.ts:1735 ResearchLink.sendMode · src/ui/research-sync-ui.ts (v3.21.2) AUTO_QUIET_MS :136, SEND_TIMEOUT_MS :130, pagehide :428, researchAutoSend :1438, researchSendNow · src/ui/research-tree-settings-ui.ts researchSendModeCardsHtml, maybeAskResearchSendMode · strings.ts treeSettings.sending, auto, manual, off, askTitle, askWas, deviceNote · changes.skipPreview · sync.sendNoAnswer, sync.sendWhenRunning · CHANGELOG.cs.md 3.16.0 -->

<a id="S2.2.1"></a>
### S2.2.1 Co zostanie wysłane

Przed ręcznym wysłaniem aplikacja pokazuje listę **Co zostanie wysłane**: zmienione osoby (nowa osoba, usunięta, imię
i nazwisko, urodzenie, zgon, ślub, zdarzenie, chrzestni, świadkowie), zmienione źródła z miejscami, w których są
cytowane, pary, miejsca z nowymi współrzędnymi i warianty nazwisk. Każda grupa ma własną sekcję. Po zapisie pokazuje
w ten sam sposób **Co zostało zapisane** z sekcjami **Zapisano** i **Nie zapisano**.

- **Każde usunięcie z nazwy (aplikacja nowsza niż 3.40.0):** także usunięty plik, dom, lista i widok (sekcje **Domy ·
  N**, **Listy i widoki · N**). Osoba scalona z inną ma „scalono z: …”.
- **Granice:** gdy dokładnej listy nie da się policzyć, drzewo wysyła się takie, jakie jest, a badanie zapisuje tylko
  różnice.
- **Obowiązuje od:** aplikacja 3.14.0
- **Od aplikacji 3.32.0 (badanie 1.37.0):** wysłanie mówi, z której przeglądarki przyszło: trwały losowy identyfikator
  zapisany w tej przeglądarce i czytelna nazwa z przeglądarki i systemu (np. „Chrome · Mac”, nie tłumaczy się, nic
  osobistego). Jedno i drugie idzie tylko z wysłaniem do badania, wyeksportowany plik nigdy go nie niesie. Zmiana
  w historii badania wysłana z innej przeglądarki ma za sobą „z Chrome · Mac”; zwrócone wysłanie z innej przeglądarki
  powie „Wysłano z Chrome · Mac.”. Przeglądarkę bez nazwy zastępuje pierwszych 8 znaków jej identyfikatora. Ze
  starszym badaniem wszystko czyta się jak dotąd.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts againSection, sectionHouses, sectionLists, mergedInto, asksSection · 3.32.0: app:src/device-client.ts (DEVICE_ID_KEY strom-device-id, browserOf, systemOf, deviceNameOf „Chrome · Mac“), src/research-link.ts:5883-5957 1 _STROM_CLIENT / 2 NAME jen při poslání do mostu, src/conflict-devices.ts otherDeviceWords, deviceWords (ID_SHOWN 8), src/ui/research-ui.ts:838-842, src/ui/research-sync-ui.ts:3556-3560 · strings.ts research.fromDevice, research.sentFromDevice · research:3856505e src/core/sync.ts _STROM_CLIENT · spec 094 K2.4 -->
<!-- zdroj: app:strings.ts changes.willSendTitle, changes.kind*, changes.inexact, changes.writtenSection, changes.notWrittenSection · CHANGELOG.cs.md 3.14.0 -->
- **Badanie nowsze niż 1.45.0 (aplikacja nowsza niż 3.40.0):** sekcja **Wcześniej niezapisane, zostanie wysłane
  ponownie · N** pokazuje zmiany, których badanie nie zapisało z wcześniejszego wysłania: osobę, daną i powód. Liczą
  się także do liczby przy przycisku **Wyślij**, a dopóki trwają, aplikacja nie mówi, że wszystko jest zgodne. To, co
  w międzyczasie zmieniono ponownie, ma tylko swój zwykły wiersz. Po zapisie dochodzi sekcja **Czeka na decyzję · N**.

<a id="S2.2.2"></a>
### S2.2.2 Folio, skan i sygnatura z aplikacji

Aplikacja, która przechowuje pola źródła ([A3.9](A3-evidence-in-the-app.md#A3.9)), wysyła badaniu sygnaturę, folio,
skan i dalszą lokalizację w polach. Badanie porównuje je pole po polu i zapisuje zmianę jako zmianę strony źródła.

- **Usunięcie:** folio, skan albo sygnaturę, które człowiek usunie w aplikacji, usuwa też badanie. Przywraca je
  cofnięcie wysłania ([S2.7](#S2.7)).
- **Granice:**
  - starsza aplikacja, która pól nie zna, nie usuwa niczego. Zmiana całej strony ze starszej aplikacji zastępuje
    lokalizację i usuwa podane folio i skan (cofnięcie je przywraca);
  - nie usuwa się wartość, którą plik aplikacji jeszcze wymienia: folio albo skan w stronie (`PAGE`), sygnatura jako
    cała strona albo we własnym wierszu notatki źródła („Sygnatura: …”, w dowolnym języku). Lepiej, żeby została, niż
    żeby usunęło się to, czego aplikacja nie widziała jako pola;
  - sygnatura księgi i numer skanu z zarejestrowanych skanów nie są polami źródła: usunięcie w aplikacji ich nie
    zmienia;
  - przy źródle, które przeczytało badanie, zmiana ani usunięcie nie zapisuje się do źródła; zapisuje się notatka obok
    („folio/strona: usunięto w aplikacji Strom (było fol. 12v)”).
- **Na liście Co zostanie wysłane** ([S2.2.1](#S2.2.1)) zmieniona sygnatura, folio albo skan jest zmianą strony
  źródła.
- **Obowiązuje od:** aplikacja 3.27.0 z badaniem 1.31.0

<!-- zdroj: research:337787ff, 87785596 src/core/sync.ts:3534 SOURCE_EDITS, SOURCE_FIELDS, :3551 removedFields (fieldsKept, entryWords, locatorOverlap, isValue, noteCallNumbers, CALL_NUMBER_LABELS), removedLine (sync.reading.removed) · 4de28f00 (úprava celé PAGE ze starší aplikace nahradí locator a smaže folio/snímek, undo vrátí) · app:c3278633 src/research-changes.ts (změna signatury, folia, snímku jako strana), src/ged-exporter.ts sourceFields · CHANGELOG.cs.md 1.31.0 · dirigent:prace/1111-vyzkum-citace-most-n1, prace/1111-vyzkum-citace-pole · spec 075 U1c B -->

<a id="S2.2.3"></a>
### S2.2.3 Które drzewo zostaje wysłane

Do badania trafia zawsze drzewo, które jest z nim połączone, z własnymi danymi. Przełączenie na inne drzewo niczego
w tym nie zmienia.

- **Przełączenie drzewa:** niewysłane zmiany drzewa, które się opuszcza, odchodzą od razu ([S2.2](#S2.2)). Drzewo,
  na które się przełącza, zostaje wysłane dopiero otwarte, przy najbliższej odpowiedzi mostu. Zmiana zapisana
  w trakcie przełączania zostaje w drzewie, w którym powstała.
- **Kopia bez osób badania:** aplikacja nie wyśle kopii, która prawie nie niesie osób badania: wersja badania,
  z której drzewo wychodzi, ma co najmniej 10 osób z numerem badania, wysłanie niosłoby mniej niż 10 % z nich,
  a mniej niż 10 % wysyłanych osób miałoby taki numer. Nie wyśle jej sama, przyciskiem **Wyślij** ani przy
  opuszczeniu strony; zmiany zostają w aplikacji niewysłane. Wysłanie przyciskiem mówi to komunikatem „Nie wysłano:
  otwarte drzewo prawie nie zawiera osób tego badania i zostałoby tam odczytane jako inne drzewo. Zmiany zostają
  tutaj.“, **Wyślij ponownie** cofniętej wysyłki komunikatem „Nie wysłano ponownie: ta wysyłka nie zawierała osób
  tego drzewa. Zmiany zostają tutaj.“ Wysyłka sama z siebie i opuszczenie strony niczego nie zgłaszają; czekające
  zmiany pokazuje znacznik.
- **Drzewo przykładowe** nigdy nie jest wysyłane do badania ([S1.3.1](S1-connecting-app-and-research.md#S1.3.1)).
- **Od aplikacji 3.32.0:** kopia drzewa z badania w ogóle nie jest wysyłana do badania, nawet przyciskiem. Gdy badanie
  poprosi o zmiany odnośnikiem, wysyłane jest drzewo, które należy do badania
  ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Granice:** od badania 1.34.0 małe inne drzewo pod połączeniem badania odrzuca też samo badanie ([S2.5](#S2.5)).
  Cofnięte wysłanie, które nie niosło osób drzewa, nie jest ponownie proponowane ([S2.7](#S2.7)).
- **Obowiązuje od:** aplikacja 3.29.0

<!-- zdroj: app:7e92c784 src/data.ts switchTree/loadStartupTree (switchSeq, id stromu spolu s daty), getDataFor(treeId), save() páruje id s daty · 92f9e978 DataManager.isSwitchingTo(treeId) (odkládá se jen poslání stromu, na který se přepíná; autoDue při odpovědi mostu) · bbcc2b17 src/research-foreign-send.ts foreignSendCheck (FOREIGN_SEND_MIN_BASE 10, FOREIGN_SEND_SHARE 0.1, čísla REFN P…), src/ui/research-sync-ui.ts (auto, ruční, odchod ze stránky) · 302a2d3d (bez navigator.locks bez zámku) · CHANGELOG.cs.md 3.29.0 „Přepnutí stromu“ · prace/1115-app-prepnuti-stromu, prace/1115-app-odeslani-pred-prepnutim · hláška ručního poslání: app:65e7cba0 strings.ts sync.foreignNotSent, sync.undoneForeignNotSent (jen ručně a Poslat znovu) -->

<a id="S2.2.4"></a>
### S2.2.4 Listy osób, widoki tabeli i kadry portretów w badaniu

Niektóre zapisy ma tylko aplikacja: listy osób ([A11](A11-lists-of-people.md)), zapisane widoki tabeli
([A6.7.7](A6-views.md#A6.7.7)) i kadr portretu z całego zdjęcia ([A12.3](A12-portrait-and-couple-photo.md#A12.3)).
Aplikacja wysyła je z całym drzewem także do badania, które umie je zapisać. Badanie zapisuje je tak, jak przyszły,
i zwraca w każdej kolejnej wersji drzewa. Dlatego ma je też urządzenie, które otwiera drzewo z badania
([S5.18](S5-phone.md#S5.18)).

- **Pilnuje kod:**
  - aplikacja wysyła je tylko badaniu, które mówi, że je zapisuje. Starsze badanie dostaje drzewo jak dotąd, bez nich;
  - badanie zapisuje je oddzielnie od drzewa i ich nie czyta. Agent ich nie widzi: materiały, wyszukiwanie, przegląd
    ani historia badania listy nie wymieniają. Badanie zamienia w nich tylko odwołania do osób i rodzin na numery
    badania. Osoba, której badanie nie znajdzie, wypada z listy; we własnej regule listy zostaje jako brakująca;
  - badanie zwraca je tylko wersji aplikacji, o której wie, że umie je czytać. Plik dla innego programu, plik
    z ochroną osób żyjących i część drzewa nie niosą ich nigdy ([S6.6](S6-tree-from-another-program.md#S6.6));
  - każda lista i każdy widok są scalane osobno: wygrywa nowsza zmiana. Usunięcie to znacznik, który wygrywa jak każda
    inna zmiana. Lista, której w pliku brakuje, nie jest usuwana: starszy plik bez tych zapisów niczego nie odbiera;
  - kadr portretu badanie zwraca dopiero po pierwszym wysłaniu drzewa, które niosło kadry. Do tego czasu aplikacja
    zachowuje własny;
  - badanie nie przyjmuje listy ani widoku, których nie da się odczytać, ani listy lub widoku ponad swój limit:
    256 KiB jednego zapisu, najwyżej 1000 list i 200 widoków na drzewo (także ze znacznikami usunięcia). Taki zapis
    zostaje tylko w aplikacji, a przegląd zmian go wymienia ([S2.5.1](#S2.5.1)).
- **Oznaczenia To nie błąd** ([A5.7](A5-tree-check.md#A5.7)) nie trafiają do pliku drzewa. Badanie dostaje je
  oddzielnie, od badania 1.42.0 także oznaczenia przy domu, które osób nie mają.
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** tak samo wysyłane i zwracane są także listy domów i
  materiałów ([A11.13](A11-lists-of-people.md#A11.13)). Starsze badanie ich nie dostaje.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647 src/ged-lists.ts (hlavička _STROM_LISTS/_VIEWS/_CROPS/_NOTERRS, _STROM_LIST, _STROM_VIEW, _STROM_CROP pod OBJE, MAX_LISTS 1000, MAX_VIEWS 200, MAX_DATA_CHARS, mergeAppItems novější _UPD, _DEL, MISSING_PERSON_ID) · src/research-link.ts APP_RECORDS_FEATURE app.records, researchMediaOut · src/ged-exporter.ts:1274 appRecords jen bez privacy a backTo · src/quality-dismiss.ts QUALITY_HOUSE_FEATURE · research:9e415881 src/core/apprecords.ts (data/app/lists.json, views.json, crops.json; APP_LISTS_MAX 1000, APP_VIEWS_MAX 200, APP_DATA_MAX 256 KiB UTF-8; agent nevidí; _STROM_NOTERR projde, značky jen /quality; app.unreadable, app.tooLarge) · src/core/stromapp.ts appReadsAppRecords (brána APP_READS_APP_RECORDS) · src/gedcom/export.ts:186 · 1d553cdc (_STROM_CROPS Y až po první synchronizaci s výřezy, 168 D1) · src/core/live.ts:710 quality.house · CHANGELOG.cs.md 3.37.0 „Domy, seznamy a výzkum“ · dirigent:spec/168 K1.1, P2, O3–O5 · prace/1206-app-168-u3, 1207-app-168-u4, 1206-vyzkum-168-u2, 1207-vyzkum-168-d1 -->

<a id="S2.3"></a>
## S2.3 Co badanie zrobi z wysłanymi zmianami

Badanie z agentem zapisuje wysłanie od razu. Nowa dana lub osoba z aplikacji jest zawsze **Wskazówka** ze źródłem
„Zmiany w aplikacji Strom”, nigdy Udokumentowane. Zmiana danej udokumentowanej zapisem staje się sprzecznością;
w badaniu nowszym niż 1.46.0 obowiązuje od razu, a pytanie powstaje tylko wyjątkowo. Szczegółowe zasady
są w [R5.2](R5-conflicts.md#R5.2); transkrypcje źródeł z aplikacji
w [R3.5.1](R3-verification-and-citation.md#R3.5.1).

- **Granice:**
  - Z opcją badania `sync.review on` badanie nie zapisuje wysłania od razu. Czeka na słowo człowieka w terminalu
    ([R6](R6-awaiting-action.md)); aplikacja w tym czasie pokazuje **Czeka na potwierdzenie w badaniu.**
  - Po zapisie aplikacja sama wczytuje nową wersję badania, gdy nic by się przez to w aplikacji nie straciło.
  - Sprzeczności powstałe przez wysłanie aplikacja pokazuje komunikatem **Zapisano, N sprzeczności do
    rozstrzygnięcia** z **Pokaż**. Rozstrzyga się w badaniu (**Rozstrzygnij w badaniu**); wartość z aplikacji do tego
    czasu zostaje w aplikacji.
- **Obsługa:** terminal: `strom config set sync.review on|off`, `strom config set sync.edits conflict|user`
  ([R5.2.1](R5-conflicts.md#R5.2.1)). Aplikacja: okno **Badanie dla drzewa** pokazuje, co opcja znaczy
  („Zmiany są zapisywane w badaniu dopiero po potwierdzeniu.”).
- **Obowiązuje od:** badanie 1.5.0; `sync.review` od 1.12.0
- **Od badania 1.32.0:** `strom sync` drzewa z aplikacji (JSON i GEDCOM) zachowuje wspólne wydarzenia, role, własne
  wydarzenia **Chrzestny** i **Świadek ślubu** oraz uczestników wydarzeń ([A10](A10-shared-events.md)), jak przy
  przejęciu drzewa genealogicznego ([R11.3](R11-material-from-the-user.md#R11.3)). Badanie, które przejęło drzewo
  z aplikacji wcześniej, samo się nie poprawi; kolejny `strom sync` z aplikacji uzupełni, czego brakuje:
  - notatkę osoby lub rodziny, którą wcześniejsze przejęcie skróciło do 500 znaków, do pełnej (można cofnąć);
  - brakujące własne wydarzenia chrzestnego i świadka jako nowe dane oraz brakujących uczestników wydarzeń;
  - osobę lub rodzinę, którą przejęcie GEDCOM w badaniu 1.31 pominęło z powodu długiej notatki ze znakiem spoza
    podstawowego zestawu (emoji), zaproponuje jako nową.

  Notatek wydarzeń i notatek uczestników `strom sync` w badaniu 1.32.0 i 1.33.0 nie porównuje, więc ich nie
  uzupełni; aplikacja trzyma je w całości.
- **Od aplikacji 3.28.0:** badanie starsze niż 1.32.0 nie zwraca wspólnych wydarzeń ani własnych wydarzeń
  chrzestnego i świadka. Aplikacja przy wczytaniu nowej wersji takiego badania przejmuje je z poprzedniego stanu
  drzewa: osobę rozpoznaje po numerze w badaniu, wydarzenie po typie, dacie, miejscu i wartości, tylko gdy zgodność
  jest jedna. Wydarzenie, które badanie zmieniło, jest zwykłym wydarzeniem swojej osoby; pozostałe kopie zostają
  połączone.
- **Od badania 1.34.0:** `strom sync` porównuje także notatkę wydarzenia, z pliku GEDCOM i z JSON aplikacji,
  trójstronnie: notatkę, której badanie nie ma, uzupełni;
  notatkę, którą użytkownik od ostatniego przekazania zmienił, poprawi (poprzednia zostaje w historii notatki);
  notatkę zmienioną po obu stronach zostawi do wyboru. Usunięta notatka niczego nie usuwa (od badania 1.44.0 tak, [S2.3.4](#S2.3.4)). Wiersze, które do notatki
  wpisuje eksport (stan, słowa wpisu, wiek), własne wiersze badania i notatka, którą aplikacja daje każdej kopii
  wspólnego wydarzenia, nie liczą się jako zmiana. Zmianę można cofnąć. Sync uruchomiony przez agenta nie zmienia
  notatki użytkownika ani notatki zaimportowanej danej. Nowa dana z aplikacji na razie notatki nie przenosi.
  - **Które wydarzenie:** wydarzenie z pliku łączy się z wydarzeniem badania najpierw po jego numerze w badaniu (E…),
    który niesie plik aplikacji, potem po szczegółach i nazwie. Notatka jednego wydarzenia nigdy nie poprawi innego;
    przy dwóch takich samych wydarzeniach jednej osoby (ten sam typ, dzień i źródło), których nic z tego nie
    rozróżnia, notatka nie jest brana przy żadnym. Drzewo z aplikacji bez zmian nie zmienia żadnej notatki.
  - **Opis nazwanego wydarzenia i służby wojskowej (badanie nowsze niż 1.46.0):** trafia do aplikacji jako wiersz
    notatki wydarzenia. Opis nadpisany w aplikacji zastępuje w badaniu stary, usunięty znika i tam, a wiersz dopisany
    obok niego jest notatką. Gdy opis zmieniło tymczasem także badanie, decyduje człowiek. Opis, którego brakuje w
    pliku, który go nigdy nie niósł, nie jest usuwany.
  - **Notatka uczestnika:** notatki uczestnika wydarzenia (chrzestnego, świadka…) z aplikacji badanie 1.34.0 nie
    bierze; od badania 1.35.0 bierze ją według [S2.3.2](#S2.3.2).
  - **Notatki zapisane do podobnego wydarzenia:** `strom sync` badania starszego niż 1.34.0 mógł zapisać do wydarzenia
    notatkę innego wydarzenia tej samej osoby lub rodziny o tym samym typie, dniu, miejscu i wartości, a do uczestnika
    jego notatkę skróconą przez aplikację 3.28.0. Badanie 1.34.0 naprawia to samo i raz, przy pierwszym uruchomieniu
    nowej wersji albo przy starcie mostu, gdy nikt nie pracuje nad drzewem; jeśli jest co naprawić, najpierw robi kopię
    zapasową badania. Przywraca notatkę taką, jaka była przed wysłaniem, a zapisana zostaje w historii notatki.
    Notatkę wydarzenia zmienioną od tamtego wysłania zostawia tak, jak jest.
    - **Od badania 1.35.0:** na każdą tak zostawioną notatkę czeka zadanie dla człowieka, w **Co czeka** i w
      aplikacji ([R6.2](R6-awaiting-action.md#R6.2), [S4.4](S4-research-from-the-app.md#S4.4)): „Sprawdzić notatkę
      {wydarzenie} ({osoba}): wysyłka z aplikacji Strom wpisała tam notatkę podobnego faktu”. Zadanie podaje notatkę
      przed wysłaniem, co wysyłka zapisała, i notatkę teraz. Wcześniej mówił o tym tylko wiersz w historii.

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 · src/core/config.ts:285 sync.review · src/core/live.ts accepts() :1455 sync.auto write|off|mirror · app:src/ui/research-sync-ui.ts :1-21 · strings.ts sync.statePendingSub, sync.flyConflict, sync.showConflicts, sync.decideInResearch, sync.writtenConflictsSub, treeSettings.effectReview · 1.32.0: research:ac489205 src/core/sync.ts readStromJson (appPersonEvent, appParticipants; fact.new, fact.part, fact.share), research:f8eb2032 note.correct (zkrácená poznámka → celá), research:01125661 (NFD zkrácená poznámka), dirigent:prace/1113-vyzkum-json-intake-drobnosti bod 5 (vynechané osoby 1.31 → nové), postřeh 2 (sync poznámek událostí a účastníků) · 3.28.0: app:80c2ffb9 src/research-link.ts keepEventShares, EVENT_SHARE_FEATURE event.share, eventMatchKey · 1.34.0: research:4cfc233c src/core/sync.ts fact.note, fact.part.note (noteEdits, pick, smazání nic), dirigent:prace/1115-vyzkum-095-cli-drobnosti B1 · párování podle čísla: src/core/sync.ts planSync (byId `2 _STROM_EID`, sure), poznámka účastníka: src/core/stromapp.ts APP_SENDS_PART_NOTES undefined (dirigent:prace/1115-release-vyzkum-1.34.0 Průběh 22:02) · poznámky k podobné události: research:7a556be2 src/core/notefix.ts settleNotes, noteFixes (alike: druh, datum, místo, hodnota; wrongPartNote cut: aplikace před 3.29.0, poznámka > 200 B), applyNoteFixes (noteEdits, marker twin-notes-1), backupBeforeNotes; src/cli/main.ts (první spuštění verze), src/core/live.ts (start mostu) · 1.35.0: research:bb79ee54 askLeftNotes (origin sync:notes-left, waiting, kind other), assets/lang/cs.json notes.left.* · CHANGELOG.cs.md 1.35.0 „Poznámka změněná po odeslání z aplikace“ · dirigent:prace/1116-vyzkum-po-134 bod 2 -->

<a id="S2.3.1"></a>
### S2.3.1 Cytat główny i usunięty cytat z aplikacji

Cytat główny ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)) i cytat usunięty z danej
([A3.2.3](A3-evidence-in-the-app.md#A3.2.3)) badanie przejmuje jako zmianę użytkownika. Każdą można cofnąć
([S2.7](#S2.7)), a historia badania mówi, kto i kiedy.

- **Cytat główny:**
  - cytat oznaczony w aplikacji jest główny także w badaniu ([R3.4.5](R3-verification-and-citation.md#R3.4.5)); inny
    cytat tej samej danej przestaje być główny;
  - usunięcie oznaczenia badanie rozpozna, gdy plik z aplikacji wychodzi z wersji badania, w której cytat główny był,
    a przy cytacie już go nie ma. Przy pliku, któremu badanie nic nie dało, cytat główny bierze się tylko jako
    ustawienie;
  - cytat główny przy cytacie, którego badanie nie ma, badanie najpierw doda, a potem oznaczy. Gdy cytatu nie doda,
    głównego nie ustawi i powie to ([S2.5.1](#S2.5.1));
  - cytatu głównego przy danej, której użytkownik w tym samym wysłaniu zmienił datę lub rodzaj, badanie nie zapisze
    (nie dopasuje danej); wystarczy wysłać go ponownie po kolejnym wczytaniu.
- **Usunięty cytat:**
  - badanie usuwa go z danej i pamięta usunięcie ([R3.4.6](R3-verification-and-citation.md#R3.4.6)). Źródło i jego
    skany zostają. Usunięty cytat główny usuwa także oznaczenie głównego;
  - przy wspólnym wydarzeniu usuwa się raz, z tego jednego wspólnego wydarzenia badania;
  - usuwa się tylko cytat, który dana miała w wersji badania, z której wychodzi plik aplikacji. Cytat tego samego
    źródła, który agent dodał później, zostaje.
- **Granice:**
  - usunięcie badanie bierze tylko z pliku GEDCOM, który aplikacja wysyła przez most, i tylko przy urodzeniu, zgonie,
    wydarzeniach osoby, ślubie, wydarzeniach pary i rozwodzie. O usunięty cytat osoby, imienia i nazwiska lub pary
    badanie nowsze niż 1.45.0 zawsze pyta ([S2.6](#S2.6)), starsze go zachowuje;
  - gdy w pliku brakuje całego źródła, nic się nie usuwa: źródło zostaje w badaniu z cytatami i usuwa się je
    w badaniu;
  - aplikacja, która jeszcze nie wysyła usunięć, niczego nie usuwa; cytat zostaje w badaniu;
  - z pliku JSON aplikacji badanie czyta cytat główny (od wersji danych 21), usunięcia nie;
  - aplikacja proponuje cytat główny tylko przy badaniu, które go przechowuje, a przy badaniu, które usunięć nie
    przejmuje, mówi to ([A3.2.3](A3-evidence-in-the-app.md#A3.2.3)). `_STROM_MAIN` i `1 DATA` › `2 EVEN` badanie
    zapisuje tylko aplikacji, która je czyta ([A2.7](A2-loading-a-family-tree.md#A2.7)).
- Co z tego badanie nie przyjęło, aplikacja wypisuje z nazwy ([S2.5.1](#S2.5.1)).
- **Obowiązuje od:** aplikacja 3.29.0 z badaniem 1.34.0

<!-- zdroj: research:355df0a5 src/core/sync.ts fact.main (op event.main, _STROM_HEAD: zrušení), fact.uncite (jen s HEAD, APP_SENDS_UNCITE, BIRT/DEAT/LifeEvent/MARR/události páru/DIV; cite.notCarried, cite.sourceRemoved, cite.olderApp, fact.noMatch, main.notCarried), :5268 · src/core/stromapp.ts:806-820 APP_READS_MAIN_CITATION, APP_SENDS_UNCITE, APP_DATA_MAIN_CITATION 21 · src/core/live.ts features citations.order, citations.main, citations.remove, sync.notWritten.codes · 4cd81f14 (vrácení) · app:src/citation-gates.ts · ZADANI_VYZKUM_hlavni-citace.md 3.2, 4.1, Upřesnění 3 a 5, V6, V7 · spec 095 K2, K3 -->

<a id="S2.3.2"></a>
### S2.3.2 Notatka uczestnika z aplikacji

Bliższe określenie chrzestnego, świadka lub innego uczestnika wydarzenia (pole **Bliższe określenie (rzemiosło,
„sąsiad”…)**, [A10.5](A10-shared-events.md#A10.5)) zmienione w aplikacji badanie przejmuje jako zmianę użytkownika,
tak jak notatkę wydarzenia ([S2.3](#S2.3)): notatkę, której badanie przy uczestniku nie ma, uzupełni; notatkę, którą
użytkownik od ostatniego przekazania zmienił, poprawi; notatkę zmienioną od tego czasu także w badaniu, albo bez
znanego przekazania, zostawi do wyboru. Zmianę można cofnąć ([S2.7](#S2.7)).

- **Skąd:** z pliku GEDCOM aplikacji 3.29.0 i nowszej oraz z pliku JSON aplikacji z wersją danych 21 i wyższą,
  z pliku i z tego, co aplikacja wysyła wprost przez most. Ze starszej aplikacji albo z pliku, który nie podaje swojej
  wersji, notatka uczestnika nie jest brana.
- **Krótsza notatka:** notatka, która jest tylko początkiem notatki badania, nigdy nie jest przejmowana sama. Drzewo
  zapisane w aplikacji 3.28 niesie dłuższą notatkę uczestnika skróconą także w nowszej aplikacji, a badanie nie
  rozpozna, czy skróciła ją aplikacja, czy użytkownik. Za początek liczy się też cięcie między literą a jej znakiem
  diakrytycznym („sedla” z „sedlák”) i złamany znak na końcu.
  - krótsza niż notatka badania: `strom sync` mówi to wierszem
    `nie przejęta: krótsza niż w badaniu — czy ją przejąć, czeka w „Czeka“`, a zapis zakłada zadanie czekające na
    człowieka „Notatka z aplikacji Strom przy {wydarzenie} ({osoba}), {kto}, jest krótsza niż w badaniu – przejąć
    czy zachować?” z obiema notatkami. Zadanie jest w **Co czeka** i w aplikacji
    ([S4.4](S4-research-from-the-app.md#S4.4)). Aplikacja 3.30.0 ma w **Co zostało zapisane** ([S2.5.1](#S2.5.1))
    wiersz „krótsze bliższe określenie chrzestnego lub świadka nieprzyjęte: badanie pyta w „Czeka na załatwienie”,
    czy je przyjąć”;
  - krótsza tylko niż to, co aplikacja dostała od badania (badanie w międzyczasie notatkę zmieniło): nic się nie
    zapisuje i nikt nie jest pytany.
- **Pyta raz:** to samo drzewo wysłane ponownie nie zakłada nowego zadania, także po decyzji. Cofnięcie wysłania
  ([S2.7](#S2.7)) odrzuca zadanie, które jeszcze czeka.
- **Pytanie to nie zmiana:** `strom sync` liczy pytanie osobno od zmian badania („N zmian względem badania, N pytań
  do rozstrzygnięcia”; gdy jest tylko pytanie, „Plik … niczego w badaniu nie zmienił: N pytanie czeka w „Czeka””).
  To samo drzewo wysłane ponownie, dopóki pytanie czeka, mówi „Pytanie z wcześniejszego wysłania nadal czeka
  w „Czeka”” z numerem zadania.
- **Decyduje człowiek:** **Przejąć krótszą notatkę z aplikacji** zapisuje krótszą notatkę przy uczestniku,
  **Zachować notatkę badania** zostawia notatkę badania; zadanie jest w obu przypadkach wykonane. Agent wykonuje
  decyzję tylko według odpowiedzi człowieka na zadanie ([R6.6](R6-awaiting-action.md#R6.6)). Gdy notatka badania
  zmieniła się od pytania, przejęcie niczego nie zapisuje i mówi to.
- **Granice:** notatka, której plik już nie ma, niczego nie usuwa. Notatka jest brana tylko przy uczestniku w tej
  samej roli i tylko przy wydarzeniu, które badanie łączy pewnie ([S2.3](#S2.3), Które wydarzenie).
- **Obsługa:** terminal: **Co czeka** → zadanie → **Przejąć krótszą notatkę z aplikacji** albo **Zachować notatkę
  badania**; `strom sync note T… take|keep`.
- **Obowiązuje od:** badanie 1.35.0 (aplikacja 3.29.0, dane 21); wiersz w **Co zostało zapisane** od aplikacji 3.30.0

<!-- zdroj: research:bb79ee54 src/core/stromapp.ts APP_SENDS_PART_NOTES "3.29.0", appSendsPartNotes · research:28237d57 APP_DATA_PART_NOTES 21, appDataPartNotes · src/core/sync.ts planSync partNotes, partNoteDiff (add / correct / pick; mine podle role a osoby; given; p.note povinná: odebraná nic; jen sure), cutShort (noteLine, NFD), sentNote (U+FFFD, půlka páru) · research:fb94435f src/core/shorternote.ts SHORTER_ORIGIN sync:note-shorter, shorterAsked (jednou, dropped ne), askShorterNote (waiting, kind other), decideShorterNote (personWrites nebo answers; shorter.changed) · src/commands/sync.ts sync note (person, agentMay s odpovědí) · src/cli/menu-waiting.ts shorterNote (take/keep) · assets/lang/cs.json ui.sync.do.note.shorter, note.shorter.*, ui.wait.a.shorter.* · CHANGELOG.cs.md 1.35.0 „Poznámka účastníka z aplikace Strom“ · app:2c2cec57 strings.ts sync.nw note.shorter, participantNote · dirigent:prace/1116-vyzkum-po-134, 1116-vyzkum-poznamka-kratsi, 1116-vyzkum-app-data-part-notes · research:7a4b3e5c src/commands/sync.ts asksPerson (otázka ≠ změna), ui.sync.title.asks / title.both / done.asks / done.asked, ui.sync.waiting; src/core/sync.ts planSync waiting (shorterWaiting) -->

<a id="S2.3.3"></a>
### S2.3.3 Kolejność małżeństw z aplikacji

Ręczną kolejność małżeństw osoby ([A6.1.7](A6-views.md#A6.1.7)) badanie przy `strom sync` przejmuje jako słowo
użytkownika. Zapisuje ją przy osobie jako kolejność jej rodzin z ręcznym oznaczeniem i według niej układa potem
rodziny osoby w swoich plikach.

- **Skąd:** z pliku GEDCOM aplikacji (wiersze `FAMS` i `_STROM_FAMS_ORDER MANUAL`,
  [A2.7](A2-loading-a-family-tree.md#A2.7)) i z pliku JSON (kolejność związków i oznaczenie ręcznej kolejności).
  Kolejność bez oznaczenia (inny program, starsza aplikacja) niczego nie zmienia; drzewo bez zmiany kolejności
  niczego nie zmienia.
- **Wiersze `strom sync`:**
  - „{n}. {who}: małżeństwa w kolejności ustawionej ręcznie – 1. {partner} · 2. {partner}” → „zapisano jako
    kolejność małżeństw”;
  - bez kopii, którą badanie dało aplikacji, i z własną ręczną kolejnością badania: „tylko po wybraniu (--only)”;
  - „{n}. {who}: małżeństwa znów według dat” → „ręczna kolejność zniesiona (w aplikacji według dat)”. Kolejność
    rodzin zostaje, znika tylko ręczne oznaczenie.
- **Według dat** wraca do badania tylko wtedy, gdy aplikacja zna oznaczenie (plik JSON z wersją danych 28 lub
  wyższą albo aplikacja, którą badanie zna jako taką), kopia od badania miała kolejność ręczną, badanie ma ją ręczną,
  a wysłanie nie jest tylko częścią drzewa. Zapisuje się tylko przy `strom sync` człowieka (terminal lub most
  aplikacji). Agent jej nie zapisze: „nie zapisano: do kolejności według dat wraca tylko użytkownik”.
- **Wyniki badania:** plik GEDCOM zapisuje rodziny osoby (`FAMS`) w jej kolejności. `_STROM_FAMS_ORDER MANUAL` jest
  tylko w pliku dla aplikacji Strom (`output/tree-strom.ged`, `strom export gedcom --for strom`, most), nigdy
  w pliku dla innych programów (`output/tree.ged`). Nazwisko po ostatnim ślubie u osoby z ręczną kolejnością bierze
  się z ostatniego w kolejności ([A4.6.1](A4-surnames-and-families.md#A4.6.1)).
- **Starsze badanie:** badanie bez kolejności małżeństw (most bez funkcji `person.marriageOrder`) kolejności nie
  zna. Aplikacja wtedy przy wczytaniu wersji badania, przy kolejnym wczytaniu i przy rozstrzygnięciu sprzeczności
  zostawia osobie dotychczasową kolejność i oznaczenie: osoby paruje według REFN, małżeństwa według REFN partnera,
  nowe małżeństwa z badania idą za pozostałymi. Z nowszym badaniem decyduje kolejność badania.
- **Granice:** plik drzewa z aplikacji i drzewo JSON przejęte do badania ręczną kolejność zachowują. Cofnąć można
  jak inne wysłanie ([S2.7](#S2.7)): krok `person.order` przywraca poprzedni stan.
- **Obsługa:** aplikacja: **Wyślij** ([S2.2](#S2.2)); terminal: `strom sync`, `strom sync --only <numery>`.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:c738aa1c src/core/sync.ts planSync marriage.order (famsManual, user / pick bez base s vlastním ručním; remove jen knows: strom-json dataVersion ≥ APP_DATA_FAMS_ORDER 28 nebo appKnowsFamsOrder, !partial, b.famsManual, o.famsManual), apply (remove jen person = tree.personWrites, jinak kept; families zůstanou, manual pryč; undo person.order) · src/commands/sync.ts:237 ui.sync.do.order(.dates|.kept), ui.sync.do.pick · assets/lang/cs.json ui.sync.marriage.order, marriage.order.dates, do.order* · src/gedcom/export.ts familiesInOrder, _STROM_FAMS_ORDER jen Strom soubor (appKnowsFamsOrder, liveged.ts unknown true) · src/core/stromapp.ts APP_KNOWS_FAMS_ORDER · research:583fde87, 1d4311d0, d0b1974e (importGedcom fromApp, importStromJson manualOrder; married.ts; live.ts BRIDGE_FEATURES person.marriageOrder) · app:81fd1055 src/research-link.ts keepMarriageOrder (MARRIAGE_ORDER_FEATURE; REFN osob a partnerů; načtení, navazující načtení, rozpor) · spec 152 -->
<a id="S2.3.4"></a>
### S2.3.4 Usunięte i nadpisane w aplikacji: notatki, imiona, opowieści, materiały i źródło

Badanie porównuje wysłane drzewo trójstronnie: ze stanem, który aplikacja ostatnio dostała od badania, i ze stanem
badania teraz. To, co użytkownik w aplikacji usunął albo nadpisał, a badanie od tego czasu nie zmieniło, badanie
zapisze jako zmianę użytkownika. Nic nie jest usuwane na zawsze: poprzednia treść zostaje w historii i można ją
przywrócić.

| Dana | Usunięta w aplikacji | Nadpisana w aplikacji | Przywraca w badaniu |
|---|---|---|---|
| notatka osoby i pary | wycofana z powodem „usunięte w aplikacji Strom”; usunięte tylko niektóre wiersze = poprawka | poprawka na miejscu, nigdy druga notatka obok | `strom note restore` |
| notatka wydarzenia | usunięte wiersze ubywają; żaden wiersz = notatki nie ma | poprawka ([S2.3](#S2.3)) | `strom sync undo` |
| notatka uczestnika | wycofana | poprawka ([S2.3.2](#S2.3.2)) | `strom sync undo` |
| kolejne imię i nazwisko, które podał użytkownik albo przejęte drzewo genealogiczne | wycofane z historią | nowe zapisane, stare wycofane, nigdy dwa imiona i nazwiska | `strom name restore` |
| opowieść osoby albo rodziny | odłożona z powodem | zastępuje opowieść badania, poprzednia odłożona | `strom story restore` |
| notatka materiału | wycofana z powodem | poprawka z historią | `strom note restore` |
| notatka źródła (od badania 1.49.0) | wycofana, gdy badanie jej w międzyczasie nie zmieniło; inaczej tylko zgłoszona | poprawka | `strom sync undo` |
| autor i archiwum źródła | usunięte (archiwum tylko własne archiwum źródła, nie archiwum księgi) | zapisane, poprzednie w historii | `strom sync undo` |

- **Pilnuje kod:**
  - **zmienione po obu stronach:** to, co badanie zmieniło od przekazania, nie zostanie wycofane ani nadpisane.
    Nadpisana notatka (także notatka źródła), opowieść, autor lub archiwum źródła są wtedy wyborem w badaniu;
    o usunięte badanie pyta ([S2.6](#S2.6)); w badaniu można to usunąć także poleceniem (`strom note retract …`, `strom
    name retract …`, `strom story retract …`, `strom input edit I… --title ""`);
  - **bez stanu, z którego wysłanie wychodzi** (starsze badanie, pierwsze wysłanie): nic nie zostanie wycofane, tylko
    zgłoszone; nadpisana opowieść, autor i archiwum źródła są wyborem w badaniu;
  - o imię i nazwisko z aktu, transkrypcję i stronę źródła usunięte w aplikacji badanie pyta: słów aktu wysłanie samo
    nigdy nie wycofa;
  - za zmianę nie liczy się notatka skrócona przez aplikację ani notatka urodzenia, którą aplikacja trzyma w notatce
    osoby. Plik aplikacji, który nie niesie daty żadnego materiału (na przykład wysłany ręcznie przez `strom sync`),
    nie usunie żadnej daty materiału;
  - wysłanie, w którym czegoś brakuje, a badanie tego nie wycofało, nigdy nie powie „nic nowego”: poda liczbę
    niezapisanych zmian z powodem i liczbę pytań. Niezmienione drzewo to 0 zmian bez komunikatu;
  - **synchronizacja uruchomiona przez agenta** nie wycofa ani nie nadpisze notatki wydarzenia, notatki uczestnika ani
    kolejnego imienia i nazwiska użytkownika: o usunięte pyta człowieka, o nadpisanym tylko powie. Opowieść, którą
    przyniesie plik, zapisze jako szkic do zatwierdzenia przez człowieka ([R6.3.2](R6-awaiting-action.md#R6.3.2));
    podgląd powie to z góry („zostanie zapisane jako szkic opowieści – zatwierdzi go użytkownik”).
- **Źródło ma autora:** `strom source add|edit --author "…"` (pusty go usuwa), `strom source show`; eksport niesie go
  jako autora źródła. Z aplikacji badanie czyta go z pola autora albo z wiersza notatki źródła „Autor: …”.
- **W aplikacji:** niezapisana zmiana w **Co zostało zapisane** ([S2.5.1](#S2.5.1)) powie, czego dotyczy:
  **Opowieść**, **Autor źródła**, **Archiwum źródła**, **Dane załącznika (tytuł)** albo **Dane załącznika (data,
  notatka)**.
- **Obsługa:** terminal: `strom note restore`, `strom name restore`, `strom story restore P…`,
  `strom story show P… --history`, `strom person show P…` (opowieść osoby), `strom sync undo I…`. Aplikacja: tylko
  wysłanie.
- **Obowiązuje od:** badanie 1.44.0; pytanie o usunięte w badaniu nowszym niż 1.45.0 (do tego czasu było tylko
  zgłaszane); czego dotyczy niezapisana zmiana, od aplikacji 3.39.0; notatka źródła od badania 1.49.0 z aplikacją
  3.44.0 (**Co zostanie wysłane** i niezapisane zmiany nazywają ją **Notatka źródła**)

<!-- zdroj 1.49.0: research:7ec14315 (source.note; sync undo) · app:635b7cad strings.ts sourceNote · app:docs/ZADANI_VYZKUM_214-ged-citace.md §4 -->
<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 · research:d2c532b8 (hláška místo „nic nového“), 54b21fae, 76d6d840 (poznámka osoby a páru), 2aecce96 (starší kopie bez _STROM_HEAD), 6bbfc776 (poznámka faktu a účastníka, další jméno, přepis a strana pramene), 10f73327 (agentův sync: poznámka faktu, účastníka, jméno uživatele jen sync.origin), f2c08123, 6902b7ed (materiály, datum jen s daty souborů), 1735c17a (vyprávění: story restore|retract, story show --history, person show), 234da68c (autor a archiv pramene, source add|edit --author, AUTH, řádek „Author|Autor:“), f6279a60, fc6a7170 (agentův sync: vyprávění jako koncept, náhled) · src/core/sync.ts storyDiff, notesDiff, mediaGone · assets/lang/cs.json ui.sync.do.story.draft · app:9d01c92f strings.ts sync.nwWhat · CHANGELOG.cs.md 1.44.0 · dirigent:spec/195 -->

<a id="S2.4"></a>
## S2.4 Archiwum Strom i badanie bez agenta

Archiwum Strom i badanie, które czeka na swojego agenta, odzwierciedlają drzewo z aplikacji: obowiązuje słowo
z aplikacji. Zapisują każde wysłanie od razu, nawet gdy włączone jest `sync.review`.

- **Granice:**
  - Zmiana danej udokumentowanej zapisem nie tworzy sprzeczności; dana z zapisu zostaje wycofana z powodem.
    Sprzeczność rodziców i sprzeczność usuniętej osoby powstają także tutaj ([R5.2.1](R5-conflicts.md#R5.2.1)).
  - To, co w aplikacji zostanie usunięte, badanie odkłada z powodem i można to cofnąć.
  - Tego, co Archiwum Strom ma, a czego to okno aplikacji nigdy nie miało, archiwum nie usuwa. Aplikacja podaje to
    przy niezapisanych zmianach: **Archiwum Strom wciąż ją przechowuje: to okno nigdy nie miało tych danych**.
  - Zadania sprawdzenia transkrypcji z aplikacji tu nie powstają, bo nikt nie czyta
    ([R3.5.1](R3-verification-and-citation.md#R3.5.1)).
- **Obowiązuje od:** badanie 1.12.0

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :2283-2287 mirror = actsAsArchive, gone :2355 · app:strings.ts treeSettings.effectArchive, sync.notWrittenKept, sync.archiveBridgeDownSub · spec 002 -->

<a id="S2.5"></a>
## S2.5 Czego badanie nie przyjmie

Badanie może odrzucić wysłanie w całości albo zapisać tylko część. Zmiany, których nie zapisało, zostają w aplikacji
i nic się nie traci.

| Kiedy | Co powie aplikacja |
|---|---|
| drzewo jest większe niż 200 MB | drzewo jest za duże, by wysłać je w ten sposób; można je wyeksportować jako GEDCOM i wczytać w badaniu |
| drzewo należy do innego badania | to drzewo należy do innego badania |
| drzewo nie wygląda na drzewo genealogiczne tego badania | można je wyeksportować i wczytać w badaniu jako inne drzewo |
| drzewo dotarło puste lub nieczytelne | drzewo dotarło puste lub nieczytelne |
| badanie właśnie przejmuje drzewo | badanie właśnie przejmuje to drzewo |
| kopia drzewa nie ma jeszcze numerów osób z badania | **Nie wysłano.** Najpierw wymagane jest **Wczytaj wersję badania** |

- **Granice:**
  - Zapis badanie odkłada, gdy drzewo jest zapieczętowane na innym komputerze (**Przejmij na tym komputerze**), gdy
    pliki w folderze w chmurze nie są jeszcze pobrane albo gdy dysk jest pełny. Zmiany do tego czasu czekają
    niewysłane.
  - Gdy badanie zapisze tylko część, aplikacja pokazuje **Zapisano N, nie zapisano M** i przy każdej niezapisanej
    zmianie powód (na przykład „brak wspólnej podstawy: wybór należy do badania”).
  - Po odrzuceniu automatyczne wysyłanie się zatrzymuje. Samo wyśle się ponownie dopiero po kolejnej zmianie.
- **Obsługa:** aplikacja: **Badanie nie przyjęło zmian** w panelu badania, **Spróbuj ponownie**, **Szczegóły (do
  przekazania)**
- **Obowiązuje od:** aplikacja 3.11.0 (badanie 1.12.0); odłożony zapis od badania 1.20.0
- **Od badania 1.26.0:** duże drzewo genealogiczne (około 1 500 osób i więcej) przejęte w systemie Windows zapisuje
  się w całości. Wcześniej kończyło się błędem gita o zbyt długim poleceniu (ENAMETOOLONG) i nie zapisywało się nic.
- **Od badania 1.34.0:** badanie odrzuca też małe inne drzewo wysłane pod jego połączeniem (na przykład drzewo
  przykładowe), w którym z drzewa badania zostało mniej niż pół osób: z wysłanych osób numer badania ma mniej niż
  10 % (przy 10 i więcej wysłanych) albo żadna (przy 5 i więcej). Nic się nie zapisuje, a zmiany zostają
  w aplikacji. Jeśli to zamierzone, taki plik przyjmie terminal: `strom sync <plik> --force`.

<!-- zdroj: research:src/core/sync.ts (v1.25.2) SYNC_MAX_BYTES :1325, tree.empty :1218, tree.other-research :2038, tree.foreign :2068, tree.no-ids :2345 · src/core/live.ts seal.foreign, tree.not-downloaded, disk.full · app:src/research-write-held.ts · strings.ts sync.refusedCodes, sync.refusedDetails, sync.noIdsToast, sync.held, sync.writtenCount, sync.notWrittenPick, sync.rejectedAutoSub · 1.26.0: research:src/core/git.ts commitAll po částech (commit 0e7238fc) · 1.34.0: research:4a5887dc src/core/sync.ts planSync (jiný strom: poslaných ≥ 10 a s id výzkumu < 10 %, nebo ≥ 5 a žádná; kept < given/2, strangers > 0; --force) · CHANGELOG.cs.md 1.34.0 „Jiný rodokmen pod jménem výzkumu“ · prace/1115-vyzkum-cizi-strom -->

<a id="S2.5.1"></a>
### S2.5.1 Nieprzyjęte zmiany z nazwy

Badanie, które do każdej nieprzyjętej zmiany wysyła powód jako kod, dostaje w aplikacji przy każdej takiej zmianie
własny wiersz z powodem słowami aplikacji.

- **Komunikat:** gdy badanie z wysłania niczego nie przyjęło, ale zmiany nazwało: „Badanie nie przyjęło 3 zmian.
  Zostają tu w aplikacji.” z **Pokaż**. Sekcja wysłania w panelu badania ma nagłówek „Badanie nie przyjęło 3 zmian”.
  Takie wysłanie nigdy nie mówi „nic nowego”.
- **Lista:** **Co zostało zapisane** ([S2.2.1](#S2.2.1)) ma przy każdej nieprzyjętej zmianie wiersz osoba · dana ·
  źródło (osobę i źródło można otworzyć, to, co nieznane, się pomija; „Zmiana”, gdy nie jest znana ani osoba, ani
  źródło) i powód:

| Kiedy | Co powie aplikacja |
|---|---|
| starsza aplikacja, która nie wysyła usunięcia cytatu | cytat zostaje w badaniu: ta wersja aplikacji nie wysyła jeszcze usunięć |
| w pliku brakuje całego źródła | źródło zostaje w badaniu z cytatami; źródło usuwa się w badaniu |
| źródło zniknęło z całej osoby lub rodziny | cytat pozostaje w badaniu; można go tam usunąć |
| cytat główny przy cytacie, którego badanie nie dodało | cytat główny nie ustawiony: badanie nie przyjęło tego cytatu |
| dana się nie dopasowała | badanie nie znalazło tego faktu (zmieniła się data lub rodzaj) |
| badanie w międzyczasie wycofało daną | badanie w międzyczasie wycofało ten fakt; nie wróci już do aplikacji |
| w pliku brakuje osoby, danej, imienia, dziecka lub partnera, a badanie tego nie wycofało ([S2.6](#S2.6)) | usunięto tutaj, w badaniu zostaje: to okno nie miało tej danej albo badanie nie usuwa tego rodzaju |
| osoba scalona w aplikacji z inną | osoba jest tutaj połączona z inną; w badaniu są jeszcze dwie |
| osoba usunięta w międzyczasie gdzie indziej | osoba została w międzyczasie usunięta gdzie indziej; po wczytaniu badania zniknie także tutaj |
| świadkowie pary, której ślubu badanie nie ma | świadkowie niezapisani: badanie nie ma ślubu tej pary |
| w tej sprawie czeka już sprzeczność | w tej sprawie czeka już otwarta sprzeczność |
| późniejsze wysłanie z innego okna | późniejsze wysłanie z innego okna zmieniło fakt; ta kopia jest starsza |
| potwierdzenie danej, którą badanie w międzyczasie zmieniło | potwierdzenie nieprzyjęte: badanie w międzyczasie zmieniło fakt |
| relacja dziecka słowem, którego badanie nie zna | relacja dziecka: badanie nie zna tego słowa |
| grupa form nazwiska, którą badanie w międzyczasie zmieniło | badanie zachowuje swoją grupę form nazwiska (w międzyczasie zmienioną) |
| grupa form nazwiska z ostrzeżeniem | grupa form nazwiska: w badaniu tylko z ostrzeżeniem |
| wartość z importu lub od użytkownika, którą agent tylko zaproponuje | wartość z importu lub od użytkownika: badanie ją tylko proponuje |
| osoba się nie dopasowała | badanie nie dopasowało osoby |
| zapis, który badanie chciało wykonać i który się nie powiódł | zapis w badaniu się nie powiódł |
| kod, którego aplikacja nie zna | nieprzyjęte |

- Zmiany, które badanie chciało zapisać, a zapis się nie powiódł, są na tej samej liście, nie we własnym komunikacie.
  Powody, które aplikacja podawała już wcześniej (czeka na wybór, archiwum ją przechowuje, osoba usunięta, wycofane),
  zostają przy swoich dotychczasowych słowach.
- **Dana, którą badanie w międzyczasie wycofało** (`strom event retract`, [R3.1](R3-verification-and-citation.md#R3.1))
  po wersji, z której wychodzi plik aplikacji: usunięty cytat, cytat główny, nowy cytat, notatka, szczegół ani
  potwierdzenie takiej danej się nie zapiszą i każde z nich ma na liście wiersz z tym powodem. Cytaty wycofanej
  danej zostają w badaniu. Terminal przy `strom sync` pisze „nie zapisano: badanie w międzyczasie wycofało tę daną
  (nie wróci już do aplikacji)”.
- Wiersz nowego cytatu, którego badanie nie przyjęło, podaje wszystkie cytowane źródła, które drzewo ma, także
  źródło nowe w aplikacji.
- To, czego badanie nie zapisało, jest próbowane ponownie z następnym wysłaniem ([S2.2.1](#S2.2.1)), a powód jest
  podawany za każdym razem. Ile usunięć badanie przyjęło, o ile pyta i ile zachowało, mówią **Usunięto w badaniu: N**,
  **Czeka na decyzję: N** i **Pozostawiono w badaniu według wcześniejszej decyzji: N**.
- Późniejszy stan badania uzupełnia tę samą listę bez komunikatu.
- **Czego dotyczy zmiana:** od aplikacji 3.39.0 wiersz nieprzyjętej zmiany wymienia także opowieść, autora źródła,
  archiwum źródła i dane załącznika ([S2.3.4](#S2.3.4)).
- **Lista osób i widok tabeli** ([S2.2.4](#S2.2.4)), których badanie nie przyjęło, mają wiersz „lista osób” albo „widok
  tabeli” · nazwa i powód: „badanie nie mogło tego odczytać; zostaje tylko tutaj w aplikacji” albo „ponad limit badania
  (rozmiar lub liczba list i widoków); zostaje tylko tutaj w aplikacji”. Obowiązuje od aplikacji 3.37.0 z badaniem
  1.42.0.
- **Zapytaj agenta:** aplikacja nowsza niż 3.41.0 ma przy nieprzejętych zmianach odnośnik, który pytanie o nie
  przekazuje agentowi badania ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Granice:** badanie bez kodów zachowuje się jak dotąd: wysłanie, z którego nic nie przyjęło, zgłasza „Badanie nie
  przejęło z tej wysyłki niczego nowego.” Powody przy cytatach (pierwsze trzy wiersze tabeli) badanie wysyła tylko
  aplikacji, która czyta cytat główny; starsza aplikacja ich nie dostanie.
- **Obowiązuje od:** aplikacja 3.29.0 z badaniem 1.34.0; listy osób i widoki tabeli aplikacja 3.37.0 z badaniem
  1.42.0; powody i liczby przy usunięciach aplikacja nowsza niż 3.40.0 z badaniem nowszym niż 1.45.0

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts notWrittenGone, person.merged, witness.noMarriage, cite.notCarried, asksToDecide, goneRemovedN, goneKeptN · app:42743a55 src/ui/research-changes-ui.ts nwAppRecordRow · strings.ts sync.nw.app.unreadable, app.tooLarge, typeList, typeView · research:9e415881, 1d553cdc src/core/apprecords.ts notWritten app.unreadable, app.tooLarge -->
<!-- zdroj: app:1e10a1dd src/ui/research-sync-ui.ts:1985-2005 (SYNC_NW_CODES_FEATURE, notTakenToast, nothingTakenToast), :2849 notTakenTitle · src/ui/research-changes-ui.ts nwReason, NW_TODAY_WHY · strings.ts sync.notTakenToast, notTakenTitle, nw.*, nwUnknown, nothingTakenToast · research:355df0a5 src/core/sync.ts notWritten codes, skipped codes, /status sends[].notWritten (nejvýš 50) · ZADANI_VYZKUM_hlavni-citace.md V4, V5 · spec 095 K3.4 · event.retracted: app:bcf456ee strings.ts sync.nw.event.retracted (notWritten i skipped), src/ui/research-changes-ui.ts nwRowParts more (cites) · research:4a5887dc src/core/sync.ts retractedDiff (code event.retracted: fact.uncite, fact.main, fact.cite s cites, fact.note, fact.detail, fact.confirm), cli/ui.ts + cs/de/pl.json ui.sync.do.event.retracted · prace/1115-vyzkum-095-retract · app:abfaf2ea -->

<a id="S2.6"></a>
## S2.6 Osoba usunięta w aplikacji

To, co usunięto w aplikacji, przechodzi z następnym wysłaniem do badania: osoba, dana, jej szczegół, uczestnik,
dziecko, partner, para, kolejne imię i nazwisko, notatka, opowieść. Badanie to wycofuje i zachowuje w historii
z powodem; nic nie znika na zawsze, a wysłanie można cofnąć (`strom sync undo`). Gdy daną dokumentuje akt albo nie
jest pewne, że usunięcie obowiązuje, badanie pyta. Czego nie wycofało, aplikacja wymienia z powodem
([S2.5.1](#S2.5.1)). Archiwum Strom usunięcie odzwierciedla ([S2.4](#S2.4)).

- **Pilnuje kod:** co badanie robi z usunięciem:
  - **wycofuje samo**, gdy danej nie dokumentuje akt, badanie jej w międzyczasie nie zmieniło, a wysyłające okno
    aplikacji na pewno ją miało (była w wersji, z której wychodzą jego dane);
  - **pyta** w **Czeka na załatwienie** ([R5.6.1](R5-conflicts.md#R5.6.1)), gdy daną dokumentuje akt, gdy badanie ją
    w międzyczasie zmieniło albo gdy nie jest pewne, że okno ją miało. Pyta też o każdą osobę, gdy naraz zniknęło
    więcej niż 10 osób i zarazem więcej niż dziesiąta część drzewa, oraz o każde usunięcie, gdy synchronizację
    uruchomił agent. Transkrypcji i strony źródła ani cytatu osoby, imienia i nazwiska lub pary nigdy nie usuwa bez
    pytania;
  - **tylko zgłasza**, gdy okno danej nigdy nie miało, plik jest tylko częścią drzewa albo wysłanie nie niesie wersji,
    z której wychodzi.
- Osoba scalona w aplikacji z inną nie jest osobą usuniętą; badanie jej nie wycofuje.
- O to samo usunięcie badanie pyta raz. To, co ma zostać, zostaje.
- **Cofnięcie:** usunięcie cofnięte w aplikacji przez **Cofnij** i wysłane z okna, które o usunięciu wie, przywraca
  daną także w badaniu, a czekające pytanie się zamyka. Okno, które o usunięciu nie wie, wycofanej danej nie
  przywraca.
- To, co usunięto wcześniej, a co w badaniu zostało, czeka w jednej pozycji ([R6.1](R6-awaiting-action.md#R6.1)).
- **Granice:** gdy jedno okno aplikacji usunie osobę, a gdzie indziej w międzyczasie zostanie zmieniona, badanie pyta,
  czy osoba zostanie w drzewie ([R5.2](R5-conflicts.md#R5.2), punkt 6). Aplikacja pokazuje jedno pytanie na osobę:
  - **Usunięto w innym oknie:** **Przywróć do drzewa** albo **Zostaw usuniętą**;
  - **Zmieniono gdzie indziej:** **Usuń z drzewa** albo **Zostaw w drzewie**.
  Decyzję potwierdza badanie. Potem aplikacja wczytuje jego wersję.
- **Obowiązuje od:** badanie nowsze niż 1.45.0 z aplikacją nowszą niż 3.40.0. Starsze badanie samo nie usuwa osoby ani
  danej, tylko odnotowuje usunięcie; notatki, kolejne imiona i nazwiska, opowieści, dane materiałów oraz autora
  i archiwum źródła wycofuje od wersji 1.44.0 ([S2.3.4](#S2.3.4)). Pytanie o usuniętą osobę od aplikacji 3.16.0
  (badanie 1.20.0)
- **Od aplikacji 3.32.0:** to samo dotyczy osób z cofniętego scalenia drzew ([A8.12](A8-merging-trees.md#A8.12)).
  Scalenie, które jeszcze nie trafiło do badania, cofa się tylko w aplikacji, a badanie nie dostaje niczego. Scalenie
  już wysłane aplikacja cofa od razu, a to, co usunęła, trafia do badania z następnym wysłaniem według reguł powyżej.
  Całe wysłanie można też cofnąć krokiem w terminalu badania `strom sync undo I…` z **Kopiuj**; gdy aplikacja nie zna
  numeru tego wysłania, odsyła tutaj. Przy badaniu 1.45.0 i starszym ten krok jest potrzebny: do tego czasu badanie przy
  następnej wersji osoby przywróci, a aplikacja zaproponuje ich usunięcie ([A8.13](A8-merging-trees.md#A8.13)).
- **Od badania 1.39.0:** brakujący fakt jest zgłaszany („… już tego w nim nie ma – …“) tylko tam, gdzie aplikacja mogła go wysłać:
  - narodzin i miejsca zamieszkania osoby bez daty, miejsca, wartości, przyczyny, wieku, domu, uczestników i źródła
    (notatka najwyżej ze stanem faktu) aplikacja nie wysyła; ich brak nie jest już zgłaszany. Zgon bez niczego i każdy
    inny pusty fakt aplikacja wysyła, więc ich brak nadal oznacza usunięcie w aplikacji;
  - ukończenie szkoły (GEDCOM `GRAD`), które aplikacja trzyma jako **Wykształcenie**, nie liczy się ani jako nowe
    wykształcenie, ani jako usunięte ukończenie;
  - wartość miejsca zamieszkania pary, którą aplikacja trzyma w notatce, nie liczy się jako notatka zmieniona w aplikacji.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/deleted-things.ts · research:a164e67c, ca288746 src/core/sync.ts bareFact (BARE_DROPPED BIRT, RESI; ne rodina; STATUS_WORDS lead/possible), planned fact.gone !bareFact, kindOf GRAD → EDUC, snapshotOfTree coupleResi · assets/lang/cs.json ui.sync.fact.gone · test/cli/sync-bare-facts.test.ts · CHANGELOG.md 1.39.0 „Sending the tree from the Strom app“ · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 „What the app no longer has is only reported“, gone :2355 · app:src/ui/research-removed-ui.ts :1-14 · strings.ts sync.notWrittenReport, conflict.person.* · CHANGELOG.cs.md 3.16.0 · 3.32.0: app:debf50cc src/ui/merge-history-ui.ts (resSent, resUndoStep / resUndoHelp), undoResearchStep (jen záznam I\d+), src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · strings.ts mergeWizard.resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy · research:src/commands/sync.ts:627 sync undo · spec 134 K9.3 -->

<a id="S2.6.1"></a>
### S2.6.1 Źródło usunięte w aplikacji

Źródło, które człowiek usunie w aplikacji przy drzewie z badania, które aplikacja edytuje (nie śledzi), badanie
wycofa przy następnym zapisie zmian ([R3.10](R3-verification-and-citation.md#R3.10)): cytaty przechowuje się
w źródle, a `strom source restore` je przywraca. Drzewo śledzone usuwa źródło od razu w badaniu
([A3.1.2](A3-evidence-in-the-app.md#A3.1.2)).

- **Co aplikacja pokazuje przy usuwaniu:**
  - badanie, które umie usuwać źródła, z działającym mostem: okno **Usunąć źródło?** z podglądem z badania jak przy
    drzewie śledzonym. Źródło usuwa się tylko w aplikacji i można je przywrócić przez **Cofnij**;
  - badanie, które to umie, bez mostu: dotychczasowe potwierdzenie i zdanie „Badanie wycofa źródło przy następnym
    zapisie zmian.”;
  - badanie, które tego nie umie: dotychczasowe potwierdzenie i zdanie „Badanie zachowa źródło; wróci przy
    następnym wczytaniu.”;
  - gdy aplikacja badania nie zna, dotychczasowe potwierdzenie.
- Plik dla badania wymienia usunięte źródła: tylko źródła badania, których w pliku brakuje, najwyżej 50. Źródła
  przywróconego przez **Cofnij** się nie wymienia.
- **Pilnuje kod:** badanie wycofa źródło tylko wtedy, gdy:
  - zapis uruchomił człowiek, nie agent;
  - plik jest całym drzewem, które badanie dało aplikacji, i zawiera stan badania, z którego powstał;
  - nikt w pliku źródła nie cytuje;
  - badanie ma źródło i jeszcze go nie wycofało.

  Inaczej nie usuwa niczego. Usunięte źródło już nie wróci z późniejszym plikiem z aplikacji ani importem.
- **Zmiany** i **Co zostało zapisane:**
  - wiersz **Usunięte źródło**; gdy wysłanie czeka w badaniu na potwierdzenie, z uwagą „czeka w badaniu na
    potwierdzenie”;
  - nieprzyjęte usunięcie z powodem: „źródło niewycofane: plik jest tylko częścią drzewa”, „… w drzewie jest nadal
    cytowane”, „… nie ma go w badaniu”, „… jest już wycofane”, „… plik nie zawiera stanu badania, z którego
    powstał”, „… zapisu nie uruchomił człowiek”;
  - cytowanie źródła, które badanie już wycofało, się nie zapisuje („źródło jest wycofane w badaniu; cytowanie go nie
    zostanie zapisane”). Przy takim wierszu jest **Przywróć źródło w badaniu** (przez most), bez mostu zdanie
    „źródło można przywrócić w badaniu”.
- **Obsługa:** aplikacja: **Źródła** → kosz przy źródle, potem **Wyślij** ([S2.2](#S2.2)).
- **Obowiązuje od:** aplikacja 3.31.0 z badaniem 1.36.0

<!-- zdroj: app:810319cb src/source-retract.ts sourceRetractEditModeIn (preview / plain / old / unknown), ResearchLink.deletedSources, deletedSourcesToSend (_STROM_SOURCE_DELETED, jen chybějící, max 50, zapomene se po Zpět a po odvolání) · src/ui/research-changes-ui.ts (sourceDeleted, reviewWait při sent.state pending, nwSourceRow, restoreTail now/later) · strings.ts sources.retract.editMode, editModeOld, changes.sourceDeleted, reviewWait, restoreSource, restoreLater, sync.notWritten source.retract-skipped:*, source.retracted · research:e6bbfb40 src/core/sync.ts sourcesDeleted, plan source.retract (notPerson, noHead, partial, stillCited, unknown, retracted), withholdDeleted (spec 117 J6) · SPEC.md 1120-app-117-smazani · spec 117 K1.4, §4 -->

<a id="S2.7"></a>
## S2.7 Cofnięcie wysłania

Wysłanie można w badaniu cofnąć. Zmiany w aplikacji przy tym zostają; z badania odchodzą tylko zmiany tego wysłania.

- **Granice:**
  - Z aplikacji można cofnąć ostatnie wysłanie do 7 dni. Potwierdza się to w terminalu badania.
  - Po cofnięciu aplikacja nic więcej nie wysyła, dopóki nie zostanie wybrane: **Wyślij ponownie** albo pozostawienie
    cofnięcia opcją **Wczytaj wersję badania** (zastępuje zmiany z aplikacji, kopia zapasowa zostaje).
  - Wczytanie wersji badania można cofnąć opcją **Przywróć stan sprzed wczytania**.
- **Obsługa:** aplikacja: **Badanie → Więcej → Cofnij ostatnie wysłanie** · terminal: `strom sync undo`
- **Obowiązuje od:** aplikacja 3.4.0, badanie 1.0.0
- **Od badania 1.26.0:** cofnąć wysłanie (`strom sync undo`) i odrzucić wysłane drzewo, które czeka (`strom sync
  discard`), może tylko człowiek; agentowi badanie odmawia. Zmiany w aplikacji po odrzuceniu zostają i można je
  wysłać ponownie.
- **Od aplikacji 3.29.0:** cofnięte wysłanie, które nie niosło osób tego drzewa (zapis badania o wysłaniu wymienia
  inne drzewo aplikacji albo wysłana wersja prawie nie wymienia jego osób), nie jest ponownie proponowane ani
  wysyłane. Panel badania mówi „Ta wysyłka nie zawierała osób tego drzewa, dlatego nie zostanie wysłana ponownie.
  Wczytanie wersji badania zachowa cofnięcie.” a jego główną akcją jest **Wczytaj wersję badania**. Gdzie
  aplikacja nie może tego rozpoznać, wybór zostaje jak dotąd.

<!-- zdroj: app:src/ui/research-actions-ui.ts (v3.21.2) :448 researchActionUndoSend, UNDO_MAX_AGE_MS :152 · src/research-link.ts:73 sync-undo terminal · strings.ts research.undoSend, sync.undoneSub, sync.sendAgain, sync.loadVersion, sync.againNothing, sync.restoreBeforeLoad · research:src/core/sync.ts :19 strom sync undo · 1.26.0: src/commands/sync.ts:503 sync discard (person), sync undo (person) (commit 942c56f9) · 3.29.0: app:bbcc2b17 src/ui/research-changes-ui.ts researchUndoneForeign (záznam poslání jmenuje jiný strom aplikace, nebo uložená verze poslání skoro nejmenuje osoby druhé uložené verze), strings.ts sync.undoneForeignSub -->

<a id="S2.7.1"></a>
### S2.7.1 Wczytać wersję badania?

Zanim wersja badania zastąpi drzewo w aplikacji, aplikacja pyta **Wczytać wersję badania?** i pokazuje, co się
w aplikacji zmieni albo zniknie.

- **Lista:** wiersz na każdą wartość: osoba · dana · **tutaj → z badania**. Pierwsze 8 wierszy, pozostałe pod „i N
  więcej”. Pod listą, co z badania przybędzie („Z badania przybędzie: + 2 osoby, 3 dane”), oraz „Przed wczytaniem
  zapisywana jest kopia zapasowa; można ją przywrócić.”
- **Notatka wiersz po wierszu:** gdy notatkę mają obie wersje, wspólne wiersze zostają zwykłe, usunięte są
  przekreślone, a dodane lub zmienione wyróżnione (zmieniony wiersz: stary przekreślony, potem nowy). Akapit, który
  badanie tylko dodało, niczego nie przekreśla. Spacje na końcu wiersza i końce wierszy z Windows nie są zmianą.
  Notatka tylko po jednej stronie ma dalej **tutaj → z badania**. Wczytują się te same dane co dotąd.
- **Dodany numer skanu lub folio:** źródło, do którego lokalizacji wersja badania dodaje tylko numer skanu lub folio
  (tutaj go brakowało, lokalizacja jest poza tym ta sama), nie daje wiersza przy żadnym ze swoich cytatów. Pod listą
  jest tylko zdanie „Przy 3 źródłach przybył numer skanu.” (przy folio „Przy 3 źródłach przybyło folio.”) i nie liczy
  się ono jako zmiana. Zmieniona lokalizacja, zmieniony numer skanu i jego usunięcie dalej dają wiersz.
- **Granice:** przy drzewie, które z badania tylko wczytuje ([S2.2](#S2.2)), i gdy z ostatniego wysłania coś się nie
  zapisało, okno mówi, że wczytanie nadpisze te zmiany; przyciski to **Wczytaj i nadpisz** i **Otwórz jako kopię**.
- **Obsługa:** aplikacja: **Wczytaj wersję badania**
- **Obowiązuje od:** aplikacja 3.9.0; notatka wiersz po wierszu od 3.29.0; dodany numer skanu lub folio od 3.31.0
- **Od aplikacji 3.32.0:** spis ludności osoby, który badanie zapisało jako własne wydarzenie „Spis ludności”
  (z badaniem 1.37.0 przychodzi jako spis ludności, [R9.12.3](R9-archives.md#R9.12.3)), jest czytany jako spis
  ludności, który ma drzewo ([A10.7](A10-shared-events.md#A10.7)). Lista nie pokazuje go już przekreślonego, a ta sama
  wersja wczytuje się bez pytania.
- **Od aplikacji 3.44.0:** niewysłana zmiana notatki źródła zostaje przy wczytaniu wersji badania. Gdy ten sam wiersz
  zmieniły obie strony, zostają oba brzmienia.

<!-- zdroj: app:src/ui/research-load-ui.ts askResearchLoad (ROWS_SHOWN 8, overwrite: sendMode off nebo nezapsané z posledního poslání → loadOverwrite + research.openCopy), src/ui/research-ui.ts:2377 · 03352a9c src/line-diff.ts diffLines (LCS po řádcích, mezery na konci a CRLF nejsou změna), research-load-ui.ts notes · strings.ts sync.loadTitle, loadColChange, loadMore, loadAdded, loadBackupNote, loadOverwrite, loadOverNotWritten · CHANGELOG.cs.md 3.29.0 „Načíst verzi výzkumu?“ · v3.9.0 (loadColChange) · 3.31.0: app:2e68d373 src/research-changes.ts placeNumberAdded, pageMoved, diffValues numbersAdded; src/ui/research-load-ui.ts (věta pod seznamem, nepočítá se); strings.ts sync.loadImageNumbers, loadFolioNumbers · CHANGELOG.cs.md 3.31.0 „Načtení verze výzkumu“ · 3.32.0: app:1319a508 src/ged-parser.ts (EVEN / TYPE Sčítání lidu → census), src/research-changes.ts pairEvents · dirigent:K052 -->
- **Od aplikacji nowszej niż 3.40.0:** okno wymienia też to, co usunięto tylko tutaj: „Usunięte tutaj, pozostawione
  w badaniu: wczytanie je przywróci.”
